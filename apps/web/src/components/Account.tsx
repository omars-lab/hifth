import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useAccountWords, type AccountWords } from "../account-words";
import { askApp } from "../ask-app";
import {
  accountState,
  deleteAccount,
  devSignIn,
  developerState,
  forgetInvite,
  inviteKept,
  signIn,
  signOut,
  type AccountState,
  type DeveloperState,
} from "../account";
import { copyHeld, copyState, dropCopy, keepCopy, type CopyState } from "../marks-copy";
import styles from "./Account.module.css";

/** This device's marks file, and how to load one back (the page's "Save to a file" and "Load a file"). */
export type CopyMarks = { file: () => string; load: (marksFile: string) => void };

/**
 * The account section of the info panel (sign-in step 16,
 * docs/design/sign-in.md).
 *
 * The app is the one that knows whether anyone is signed in, so this asks it
 * when the section is drawn and again after every press, and draws only what
 * it answered. Until it answers, and wherever sign-in is not offered (a
 * browser, a store build before hifth.app switches sign-in on), it draws
 * nothing at all.
 *
 * The reader decides who sees their data. So the sentence saying what leaves
 * the device and who sees it sits right above the sign-in button, a signed-in
 * reader sees what hifth.app keeps with "sign out" and "delete my account"
 * beside it, and deleting asks once more inside the section, saying what goes
 * and what stays.
 *
 * An invite code a tester types is read from the box and the box emptied in
 * the same breath: it is handed to the app and kept in no state, no storage
 * and no message here.
 *
 * Signed in, and where the app offers it, the section also offers "Keep a copy
 * of my marks on hifth.app" (sign-in step 21c).
 *
 * Where the app offers it, a reader who is signed out also sees a box for a
 * developer's key (sign-in question ㉓), which signs the device in to one
 * shared test account. The key is read and the box emptied in one breath, as
 * an invite code is; signed in that way, the section says the account and any
 * copy of marks on it are shared, and "delete" is refused. The sentence above the button
 * says what goes, that the copy is not locked and who could read it; the
 * section says when a copy was last kept and offers to delete it. What comes
 * back is loaded the way a saved file is, so the reader hears what it brought.
 */

type Ask = typeof askApp;
type Line = keyof Pick<
  AccountWords,
  | "accountInviteRefused"
  | "accountTooMany"
  | "accountOffline"
  | "accountFailed"
  | "accountSignOutFailed"
  | "accountDeletedCut"
  | "accountDeletedLeft"
  | "accountDeleteSignedOut"
  | "accountDeleteOffline"
  | "accountDeleteFailed"
  | "accountDeleteShared"
  | "accountDevRefused"
  | "accountCopyDone"
  | "accountCopyBusy"
  | "accountCopyTooBig"
  | "accountCopySignedOut"
  | "accountCopyFailed"
  | "accountCopyDropped"
  | "accountCopyDropSignedOut"
  | "accountCopyDropFailed"
>;

export function Account({
  ask = askApp,
  sectionClass,
  headingClass,
  marks,
  onLede,
}: {
  ask?: Ask;
  sectionClass?: string | undefined;
  headingClass?: string | undefined;
  /** Where this device's marks come from and go back to; without it, no copy is offered. */
  marks?: CopyMarks | undefined;
  /**
   * The panel's line about Hifth says "No account, no server". While an account
   * is offered that is not true, so the section hands the panel the line to say
   * in its place, and null once sign-in is no longer offered.
   */
  onLede?: ((lede: string | null) => void) | undefined;
}): JSX.Element | null {
  const [state, setState] = useState<AccountState | null>(null);
  const [kept, setKept] = useState(false);
  const [developer, setDeveloper] = useState<DeveloperState>("off");
  // Nothing is said about the marks until hifth.app has answered.
  const [copy, setCopy] = useState<CopyState>({ kind: "off-unknown" });
  const [busy, setBusy] = useState(false);
  const [wantsCode, setWantsCode] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [line, setLine] = useState<Line | null>(null);
  // The words come in their own small download (account-words.ts), fetched
  // only once the app says there is something to draw.
  const t = useAccountWords(state !== null && (state !== "off" || line !== null));
  const lede = state !== null && state !== "off" && t !== null ? t.accountLede : null;
  useEffect(() => onLede?.(lede), [lede, onLede]);
  const box = useRef<HTMLInputElement | null>(null);
  const devBox = useRef<HTMLInputElement | null>(null);
  const shown = useRef(true);
  /** Which look is the newest. An older one still waiting on hifth.app writes nothing. */
  const looks = useRef(0);
  const id = useId();
  const offersCopy = marks !== undefined;

  const look = useCallback(async () => {
    const mine = ++looks.current;
    const stale = () => !shown.current || mine !== looks.current;
    const now = await accountState(ask);
    const keeps = now === "off" ? false : await inviteKept(ask);
    const dev = now === "off" ? "off" : await developerState(ask);
    if (stale()) return;
    setState(now);
    setKept(keeps);
    setDeveloper(dev);
    if (now !== "signed-in") {
      setCopy({ kind: "off-unknown" });
      return;
    }
    // The question about the copy goes to hifth.app and can be slow, so the section is drawn
    // first: signing out and deleting the account never wait for it. Where the page has no
    // marks to send it offers no keeping, but a copy may still be there.
    const held = offersCopy ? await copyState(ask) : await copyHeld(ask);
    if (stale()) return;
    if (held.kind !== "signed-out") {
      setCopy(held);
      return;
    }
    // hifth.app no longer knows this sign-in, and the app has dropped it: ask the app again.
    // That is not "no copy", so if the app still says signed in, nothing is claimed.
    const again = await accountState(ask);
    if (stale()) return;
    setState(again);
    setCopy({ kind: "off-unknown" });
  }, [ask, offersCopy]);

  useEffect(() => {
    shown.current = true;
    void look();
    return () => {
      shown.current = false;
    };
  }, [look]);

  /** One press at a time; afterwards the app is asked again what it holds. */
  const press = (work: () => Promise<Line | null>) => {
    if (busy) return;
    setBusy(true);
    setLine(null);
    void (async () => {
      let said: Line | null = null;
      try {
        said = await work();
      } finally {
        await look();
        if (shown.current) {
          setLine(said);
          setBusy(false);
        }
      }
    })();
  };

  const onSignIn = () => {
    // Read the box and empty it at once, so the code is nowhere on the page
    // while the app is asked, whatever the app then answers.
    const typed = box.current?.value ?? "";
    if (box.current) box.current.value = "";
    press(async () => {
      switch (await signIn(typed, ask)) {
        case "signed-in":
          setWantsCode(false);
          return null;
        case "invite":
          setWantsCode(true);
          return null;
        case "invite-refused":
          setWantsCode(true);
          return "accountInviteRefused";
        case "too-many":
          return "accountTooMany";
        case "offline":
          return "accountOffline";
        case "failed":
          return "accountFailed";
        default:
          return null;
      }
    });
  };

  const onDevSignIn = () => {
    // As with an invite code: read the box and empty it before the app is asked.
    const typed = devBox.current?.value ?? "";
    if (devBox.current) devBox.current.value = "";
    press(async () => {
      switch (await devSignIn(typed, ask)) {
        case "signed-in":
        case "nothing":
          return null;
        case "refused":
          return "accountDevRefused";
        case "too-many":
          return "accountTooMany";
        case "offline":
          return "accountOffline";
        default:
          return "accountFailed";
      }
    });
  };

  const onSignOut = () => press(async () => ((await signOut(ask)) ? null : "accountSignOutFailed"));

  const onDelete = () => {
    setConfirming(false);
    press(async () => {
      switch (await deleteAccount(ask)) {
        case "deleted-cut":
          return "accountDeletedCut";
        case "deleted-left":
          return "accountDeletedLeft";
        case "signed-out":
          return "accountDeleteSignedOut";
        case "offline":
          return "accountDeleteOffline";
        case "shared":
          return "accountDeleteShared";
        default:
          return "accountDeleteFailed";
      }
    });
  };

  const onForget = () =>
    press(async () => {
      await forgetInvite(ask);
      return null;
    });

  const onKeepCopy = () => {
    if (!marks) return;
    const file = marks.file();
    press(async () => {
      const out = await keepCopy(file, ask);
      switch (out.kind) {
        case "kept":
          marks.load(out.marks);
          return "accountCopyDone";
        case "busy":
          return "accountCopyBusy";
        case "too-big":
          return "accountCopyTooBig";
        case "signed-out":
          return "accountCopySignedOut";
        case "offline":
          return "accountOffline";
        case "off":
          // The copy stopped being offered; the next look hides it.
          return null;
        default:
          return "accountCopyFailed";
      }
    });
  };

  const onDropCopy = () => {
    setDropping(false);
    press(async () => {
      switch (await dropCopy(ask)) {
        case "dropped":
          return "accountCopyDropped";
        case "signed-out":
          return "accountCopyDropSignedOut";
        case "offline":
          return "accountDeleteOffline";
        default:
          return "accountCopyDropFailed";
      }
    });
  };

  if (state === null) return null;
  // A reader who just deleted their account is told so even where sign-in is
  // then no longer offered.
  if (state === "off" && line === null) return null;
  if (t === null) return null;

  const leaves = `${id}-leaves`;
  const copyLeaves = `${id}-copy-leaves`;
  /** "Delete the copy on hifth.app", and the question it asks first. Drawn while keeping is offered and after it is pulled back. */
  const dropButton = (
    <button
      type="button"
      className={styles.quiet}
      disabled={busy}
      onClick={() => {
        setLine(null);
        setDropping(true);
      }}
    >
      {t.accountCopyDrop}
    </button>
  );
  const dropAsk = (
    <div className={styles.confirm}>
      <p className={styles.ask}>{t.accountCopyDropAsk}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.danger} disabled={busy} onClick={onDropCopy}>
          {t.accountCopyDropYes}
        </button>
        <button type="button" className={styles.quiet} disabled={busy} onClick={() => setDropping(false)}>
          {t.accountCopyDropNo}
        </button>
      </div>
    </div>
  );

  return (
    <section className={sectionClass} aria-labelledby={`${id}-title`} data-account={state}>
      <h3 className={headingClass} id={`${id}-title`}>
        {t.accountTitle}
      </h3>
      <div className={styles.account}>
        {state === "signed-out" && (
          <>
            <p className={styles.body}>{t.accountOptional}</p>
            <p className={styles.body} id={leaves}>
              {t.accountLeaves}
            </p>
            {wantsCode && (
              <label className={styles.code}>
                <span className={styles.codeLabel}>{t.accountInviteLabel}</span>
                <span className={styles.body}>{t.accountInviteHelp}</span>
                <input
                  ref={(el) => {
                    box.current = el;
                    // Written as the attribute itself: a code must never reach a
                    // spelling service, and Preact drops the attribute where a
                    // browser has no spellcheck property to set.
                    el?.setAttribute("spellcheck", "false");
                  }}
                  className={styles.box}
                  type="text"
                  dir="ltr"
                  aria-label={t.accountInviteLabel}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  disabled={busy}
                />
              </label>
            )}
            <div className={styles.actions}>
              <AppleSignInButton title={t.accountSignIn} describedBy={leaves} disabled={busy} onPress={onSignIn} />
            </div>
            {developer === "offered" && (
              <div className={styles.copy}>
                <label className={styles.code}>
                  <span className={styles.codeLabel}>{t.accountDevLabel}</span>
                  <span className={styles.body}>{t.accountDevHelp}</span>
                  <input
                    ref={(el) => {
                      devBox.current = el;
                      el?.setAttribute("spellcheck", "false");
                    }}
                    className={styles.box}
                    type="password"
                    dir="ltr"
                    aria-label={t.accountDevLabel}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    disabled={busy}
                  />
                </label>
                <div className={styles.actions}>
                  <button type="button" className={styles.quiet} disabled={busy} onClick={onDevSignIn}>
                    {t.accountDevSignIn}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {state === "signed-in" && (
          <>
            <p className={styles.signedIn}>{t.accountSignedIn}</p>
            {developer === "signed-in" && <p className={styles.body}>{t.accountDevSignedIn}</p>}
            {/* What hifth.app keeps, then whether that includes a copy of the marks.
                While the app cannot say, nothing is claimed either way. */}
            <p className={styles.body}>
              <span>{t.accountHeld}</span>{" "}
              {copy.kind === "kept" || copy.kind === "held-off" ? (
                <span>{t.accountCopyKept(copy.savedAt)}</span>
              ) : copy.kind === "unknown" || copy.kind === "off-unknown" ? null : (
                <span>{t.accountHeldNoMarks}</span>
              )}
            </p>
            {/* Keeping is not offered, and a copy is still there: the way to delete it, and nothing else. */}
            {copy.kind === "held-off" && (
              <div className={styles.copy}>
                {dropping ? (
                  dropAsk
                ) : (
                  <div className={styles.actions}>{dropButton}</div>
                )}
              </div>
            )}
            {offersCopy && (copy.kind === "none" || copy.kind === "kept" || copy.kind === "unknown") && (
              <div className={styles.copy}>
                <p className={styles.body} id={copyLeaves}>
                  {t.accountCopyLeaves}
                </p>
                {dropping ? (
                  dropAsk
                ) : (
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.quiet}
                      aria-describedby={copyLeaves}
                      disabled={busy}
                      onClick={onKeepCopy}
                    >
                      {t.accountCopyKeep}
                    </button>
                    {copy.kind === "kept" && dropButton}
                  </div>
                )}
              </div>
            )}
            {confirming ? (
              <div className={styles.confirm}>
                <p className={styles.ask}>{t.accountDeleteAsk}</p>
                <div className={styles.actions}>
                  <button type="button" className={styles.danger} disabled={busy} onClick={onDelete}>
                    {t.accountDeleteYes}
                  </button>
                  <button type="button" className={styles.quiet} disabled={busy} onClick={() => setConfirming(false)}>
                    {t.accountDeleteNo}
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.actions}>
                <button type="button" className={styles.quiet} disabled={busy} onClick={onSignOut}>
                  {t.accountSignOut}
                </button>
                <button
                  type="button"
                  className={styles.quiet}
                  disabled={busy}
                  onClick={() => {
                    setLine(null);
                    setConfirming(true);
                  }}
                >
                  {t.accountDelete}
                </button>
              </div>
            )}
          </>
        )}

        {line !== null && (
          <p className={styles.line} role="status">
            {t[line]}
          </p>
        )}

        {kept && state !== "off" && (
          <div className={styles.kept}>
            <p className={styles.body}>{t.accountInviteKept}</p>
            <button type="button" className={styles.quiet} disabled={busy} onClick={onForget}>
              {t.accountForgetInvite}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * The button that opens Apple's own sign-in panel. Apple's rules for a button
 * an app draws itself (Human Interface Guidelines, "Sign in with Apple", read
 * 2026-11-18): the title is one of Apple's three, here "Sign in with Apple" in
 * Apple's own wording for each language; black or white only; rectangular; at
 * least 140 by 30 points. It carries no logo: Apple allows only its own logo
 * artwork, never one we draw, and that artwork is not in this repo (an owner
 * question on the sign-in page). It is its own piece so it can be swapped for
 * one that carries the artwork.
 */
export function AppleSignInButton({
  title,
  describedBy,
  disabled,
  onPress,
}: {
  title: string;
  describedBy: string;
  disabled: boolean;
  onPress: () => void;
}): JSX.Element {
  return (
    <button type="button" className={styles.apple} aria-describedby={describedBy} disabled={disabled} onClick={onPress}>
      {title}
    </button>
  );
}
