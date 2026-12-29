import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { LeafSide } from "@hifth/core";
import account from "../components/Account.module.css";
import { leafStyle, useOverLeaf } from "../components/over-leaf";
import frame from "../components/RootLens.module.css";
import { useShortBand, useSideCover, type CardSpan } from "../components/short-band";
import { useT } from "../i18n";
import type { Catalog } from "../messages/teachers/catalog.gen";
import { spokenName } from "../spoken-name";
import styles from "./MyTeachers.module.css";
import { drop, isNew, lookForAnswers, markSeen, useQuestions } from "./questions";
import { Halfway, TROUBLE } from "./trouble";
import { block, report, takeBackQuestion, TeachTrouble, type Question, type Trouble } from "./teach-site";
import { useTeacherWords } from "./words";

/** Two speech bubbles, one answering the other, on the tool icons' 24-unit grid. */
function AnswerIcon(): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4h12v8H8l-3 3v-3H3zM19 9h2v8h-2v3l-3-3H9v-1" />
    </svg>
  );
}

/** The button among a verse's tools, for a verse the reader asked their teacher about. */
export function TeacherAnswersTrigger({ verseKey, onOpen }: { verseKey: string; onOpen: () => void }): JSX.Element | null {
  const { t } = useT();
  const w = useTeacherWords();
  const here = useQuestions().filter((q) => q.verse === verseKey);
  if (!w || here.length === 0) return null;
  const fresh = here.some(isNew);
  const verse = t.ayahLabel(verseKey) ?? verseKey;
  return (
    <button type="button" aria-label={spokenName(fresh ? w.tchOpenNew({ verse }) : w.tchOpen({ verse }), w.tchCaption, t.sep)} onClick={onOpen} data-teacher-answers>
      <span className={styles.icon} aria-hidden="true" data-new={fresh ? "" : undefined}><AnswerIcon /></span>
      <span data-caption="">{w.tchCaption}</span>
    </button>
  );
}

/**
 * What the reader asked their teacher about a verse, and the answers. It stands where the verse's
 * other lists stand. Opening it is one of the few times the site is asked for answers (questions.ts).
 * Reporting and blocking are beside each answer, since that is where they are needed.
 */
export function TeacherAnswers({ verseKey, side = null, onClose, onCover, onSide }: { verseKey: string; side?: LeafSide | null; onClose: () => void; onCover?: (top: number | null) => void; onSide?: (span: CardSpan | null) => void }): JSX.Element | null {
  const { t, dir } = useT();
  const w = useTeacherWords();
  const here = useQuestions().filter((q) => q.verse === verseKey);
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const working = useRef(false);
  const pressed = useRef(false);
  const beside = side !== null;
  const ready = w !== null;
  const sheet = useRef<HTMLDivElement>(null);
  const place = useOverLeaf(ready, side);
  const band = useShortBand(ready, beside, sheet, onCover);
  useSideCover(ready, beside, sheet, onSide);

  const run = async (what: () => Promise<unknown>, done: string | null): Promise<boolean> => {
    // One press, one thing done; a second press while the first is on its way does nothing.
    if (working.current) return false;
    working.current = pressed.current = true;
    setTrouble(null);
    setSaid(null);
    try {
      await what();
      // It is done. Questions that can't be read again now must not say that nothing was.
      const fresh = await lookForAnswers().then(() => true, () => false);
      setSaid(done !== null && !fresh ? `${done} ${w?.tchStale ?? ""}` : done);
      return true;
    } catch (e) {
      if (e instanceof Halfway) setSaid(e.message);
      else setTrouble(e instanceof TeachTrouble ? e.why : "failed");
      return false;
    } finally {
      working.current = false;
      // What was pressed may be gone with its question; the keyboard stays in the panel.
      setTimeout(() => document.activeElement === document.body && sheet.current?.focus());
    }
  };
  useEffect(() => {
    let here = true;
    pressed.current = false;
    lookForAnswers().catch((e: unknown) => here && !pressed.current && setTrouble(e instanceof TeachTrouble ? e.why : "failed"));
    return () => void (here = false);
  }, [verseKey]);
  // Shown is seen: the mark on the button goes once the answer has been on the screen.
  const fresh = here.filter(isNew).map((q) => q.id).join(" ");
  useEffect(() => {
    if (ready && fresh) void markSeen(here);
  }, [ready, fresh]);
  // Takes the keyboard as it appears and gives it back as it goes.
  useLayoutEffect(() => {
    if (!ready) return;
    const opener = document.activeElement as HTMLElement | null;
    sheet.current?.focus();
    return () => opener?.focus?.();
  }, [ready]);
  if (!w) return null;

  return (
    <div
      ref={sheet}
      className={frame.sheet}
      style={leafStyle(place, "content")}
      data-over-leaf={place ? "" : undefined}
      data-band={band ? "" : undefined}
      data-panel="teacher-answers"
      data-side={side ?? undefined}
      role="dialog"
      aria-modal={false}
      aria-label={w.tchOpen({ verse: t.ayahLabel(verseKey) ?? verseKey })}
      dir={dir}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        onClose();
      }}
    >
      {side ? null : <div className={frame.grip} aria-hidden="true" />}
      <header className={frame.head}>
        <span className={frame.glyph}><AnswerIcon /></span>
        <h2 className={frame.title}>{w.tchCaption}</h2>
        <button type="button" className={frame.close} onClick={onClose} aria-label={t.close}>✕</button>
      </header>
      {here.length === 0 && <p className={frame.empty}>{w.tchNoQuestions}</p>}
      <ul className={frame.list}>
        {here.map((q) => <Asked key={q.id} q={q} w={w} run={run} />)}
      </ul>
      {(said ?? trouble) !== null && <p className={account.line} role="status">{trouble ? w[TROUBLE[trouble]] : said}</p>}
    </div>
  );
}

function Asked({ q, w, run }: { q: Question; w: Catalog; run: (what: () => Promise<unknown>, done: string | null) => Promise<boolean> }): JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <li className={styles.teacher}>
      <p className={account.body} dir="auto">{q.asks}</p>
      {q.answer === null ? (
        <p className={account.body}>{w.tchNoAnswer({ name: q.teacher })}</p>
      ) : (
        <div className={account.line}>
          <p className={account.signedIn}><bdi>{q.teacher}</bdi></p>
          <p className={styles.answer} dir="auto">{q.answer}</p>
        </div>
      )}
      {open ? (
        <TellUs join={q.join} question={q.id} name={q.teacher} w={w} run={run} onClose={() => setOpen(false)} />
      ) : (
        <div className={account.actions}>
          <button type="button" className={account.quiet} onClick={() => void run(() => takeBackQuestion(q.id).then(() => drop((x) => x.id === q.id)), w.tchQuestionGone)}>{w.tchQuestionBack}</button>
          <button type="button" className={account.quiet} onClick={() => setOpen(true)}>{w.tchReport}</button>
        </div>
      )}
    </li>
  );
}

/** Report to a person at Hifth, or block. Said before either press: what we see, and what blocking ends. */
export function TellUs({ join, question, name, w, run, onClose }: { join: string; question?: string; name: string; w: Catalog; run: (what: () => Promise<unknown>, done: string | null) => Promise<boolean>; onClose: () => void }): JSX.Element {
  const [reason, setReason] = useState("");
  // A report that was refused no longer stands in the way: the next press blocks without it.
  const [refused, setRefused] = useState(false);
  const typed = reason.trim() !== "";
  const both = typed && !refused;
  const blockThem = async () => {
    // What they typed is not lost, and the button says that it goes too. First, because blocking deletes the question it is about.
    if (both) {
      try {
        await report(join, reason, question);
      } catch (e) {
        const why = e instanceof TeachTrouble ? e.why : "failed";
        if (why === "ended") throw e;
        setRefused(true);
        throw new Halfway(`${w[TROUBLE[why]]} ${w.tchNotBlocked({ name })}`);
      }
      setReason("");
    }
    await block(join).catch((e: unknown) => {
      throw both ? new Halfway(w.tchSentNotBlocked({ name })) : e;
    });
    drop((x) => x.join === join);
  };
  return (
    <form
      className={styles.ask}
      onSubmit={(e) => {
        e.preventDefault();
        if (typed) void run(() => report(join, reason, question), w.tchReported).then((ok) => ok && onClose());
      }}
    >
      <label className={account.code}>
        <span className={account.codeLabel}>{w.tchReason}</span>
        <span className={account.body}>{question ? w.tchReportSees : w.tchReportSeesReason}</span>
        <textarea className={account.box} rows={2} dir="auto" value={reason} onInput={(e) => {
          setReason(e.currentTarget.value);
          setRefused(false);
        }} />
      </label>
      <div className={account.actions}>
        <button type="submit" className={account.danger}>{w.tchReportSend}</button>
        <button type="button" className={account.quiet} onClick={onClose}>{w.tchCancel}</button>
      </div>
      <p className={account.body}>{w.tchBlockMeans({ name })}</p>
      <div className={account.actions}>
        <button type="button" className={account.quiet} onClick={() => void run(blockThem, w.tchBlocked({ name }))}>{both ? w.tchReportBlock({ name }) : w.tchBlock({ name })}</button>
      </div>
    </form>
  );
}
