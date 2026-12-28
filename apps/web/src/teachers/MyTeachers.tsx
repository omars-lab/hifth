import { useEffect, useId, useRef, useState } from "react";
import { teacherCopy, type SentMistake, type TeacherCopy } from "@hifth/core/teacher-copy";
import account from "../components/Account.module.css";
import { longDay } from "../format";
import { localDay, useT } from "../i18n";
import type { Catalog } from "../messages/teachers/catalog.gen";
import styles from "./MyTeachers.module.css";
import { isNew, lookForAnswers, useQuestions } from "./questions";
import { join, leave, myTeachers, share, takeBack, TeachTrouble, whoseCode, type MyTeacher, type Trouble } from "./teach-site";
import { TellUs } from "./TeacherAnswers";
import { TROUBLE } from "./trouble";
import { useTeacherWords } from "./words";

type Marks = Parameters<typeof teacherCopy>;
const WHAT = { word: "tchWhatWord", sign: "tchWhatSign", letter: "tchWhatLetter", rule: "tchWhatRule" } as const satisfies Record<NonNullable<SentMistake["what"]>, keyof Catalog>;

/**
 * "My teachers", in the info panel: who can see what of the reader's, since when, and the way to
 * stop (docs/design/books-and-references.md ⑤).
 *
 * The reader decides who sees their data. So a code shows a name before anyone is joined; sending
 * takes two presses, and between them stand the teacher's name, how much goes and, for whoever
 * wants it, every line of it; notes wait for a tick of their own; and what a teacher holds is said
 * beside the button that takes it back. Nothing is asked of the site until the section is drawn.
 */
export function MyTeachers({
  notes,
  jumps,
  sectionClass,
  headingClass,
}: {
  notes: Marks[0];
  jumps: Marks[1];
  sectionClass?: string | undefined;
  headingClass?: string | undefined;
}): JSX.Element | null {
  const w = useTeacherWords();
  const id = useId();
  const [teachers, setTeachers] = useState<readonly MyTeacher[] | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const [busy, setBusy] = useState(false);
  const working = useRef(false);

  const load = () => Promise.all([myTeachers(), lookForAnswers()]).then(([mine]) => setTeachers(mine), (e: unknown) => setTrouble(e instanceof TeachTrouble ? e.why : "failed"));
  useEffect(() => void load(), []);
  if (!w) return null;

  /** One press, one thing done; a second press while the first is on its way does nothing. */
  const press = async (what: () => Promise<unknown>, done: string | null): Promise<boolean> => {
    if (working.current) return false;
    working.current = true;
    setBusy(true);
    setSaid(null);
    setTrouble(null);
    try {
      await what();
      await load();
      setSaid(done);
      return true;
    } catch (e) {
      setTrouble(e instanceof TeachTrouble ? e.why : "failed");
      return false;
    } finally {
      working.current = false;
      setBusy(false);
    }
  };

  return (
    <section className={sectionClass} aria-labelledby={`${id}-title`} data-my-teachers>
      <h3 className={headingClass} id={`${id}-title`}>{w.tchTitle}</h3>
      <div className={account.account}>
        <p className={account.body}>{w.tchLede}</p>
        {teachers?.length === 0 && <p className={account.body}>{w.tchNone}</p>}
        {teachers !== null && teachers.length > 0 && (
          <ul className={styles.list}>
            {teachers.map((teacher) => (
              <Teacher key={teacher.join} teacher={teacher} notes={notes} jumps={jumps} busy={busy} press={press} w={w} />
            ))}
          </ul>
        )}
        {teachers !== null && <Questions w={w} />}
        {teachers !== null && <AddTeacher busy={busy} press={press} w={w} />}
        <p className={said || trouble ? account.line : styles.quietLine} role="status">{trouble ? w[TROUBLE[trouble]] : said}</p>
      </div>
    </section>
  );
}

type Press = (what: () => Promise<unknown>, done: string | null) => Promise<boolean>;

function Teacher({ teacher, notes, jumps, busy, press, w }: { teacher: MyTeacher; notes: Marks[0]; jumps: Marks[1]; busy: boolean; press: Press; w: Catalog }): JSX.Element {
  const { t, lang } = useT();
  const [open, setOpen] = useState<"send" | "leave" | "report" | null>(null);
  const [withNotes, setWithNotes] = useState(false);
  const { name, has } = teacher;
  const copy = teacherCopy(notes, jumps, { withNotes });
  const written = teacherCopy(notes, jumps, { withNotes: true }).mistakes.filter((m) => m.note).length;
  const amount = (n: { mistakes: number; jumps: number }) => ({ mistakes: n.mistakes, mistakesText: t.num(n.mistakes), jumps: n.jumps, jumpsText: t.num(n.jumps) });
  const empty = copy.mistakes.length + copy.jumps.length === 0;
  const close = () => {
    setOpen(null);
    setWithNotes(false);
  };

  return (
    <li className={styles.teacher}>
      <p className={account.signedIn}><bdi>{name}</bdi></p>
      <p className={account.body}><bdi>{teacher.stated}</bdi></p>
      <p className={account.body}>
        {teacher.accepted_at === null
          ? w.tchWaiting
          : has && teacher.sent_at !== null
            ? w.tchHas({ ...amount(has), day: longDay(localDay(teacher.sent_at * 1000), lang) })
            : w.tchHasNone}
        {has && has.notes > 0 && ` ${w.tchHasNotes({ n: has.notes, nText: t.num(has.notes) })}`}
      </p>

      {open === "send" ? (
        <div className={styles.ask}>
          {empty ? (
            <p className={account.ask}>{w.tchNothing}</p>
          ) : (
            <>
              <p className={account.ask}>{w.tchGoes({ name, ...amount({ mistakes: copy.mistakes.length, jumps: copy.jumps.length }) })} {has && w.tchReplaces}</p>
              <p className={account.body}>{w.tchNever}</p>
              {written > 0 && (
                <label className={styles.tick}>
                  <input type="checkbox" checked={withNotes} onChange={(e) => setWithNotes(e.currentTarget.checked)} />
                  <span>{w.tchNotes({ nText: t.num(written) })}</span>
                </label>
              )}
              <details className={styles.exact}>
                <summary>{w.tchSee}</summary>
                <Exactly copy={copy} w={w} />
              </details>
            </>
          )}
          <div className={account.actions}>
            {!empty && (
              <button type="button" className={account.danger} disabled={busy} onClick={() => void press(() => share(teacher.join, copy, withNotes), w.tchSent({ name })).then((ok) => ok && close())}>
                {w.tchSend({ name })}
              </button>
            )}
            <button type="button" className={account.quiet} disabled={busy} onClick={close}>{w.tchCancel}</button>
          </div>
        </div>
      ) : open === "report" ? (
        <TellUs join={teacher.join} name={name} w={w} run={press} onClose={close} />
      ) : open === "leave" ? (
        <div className={styles.ask}>
          <p className={account.ask}>{w.tchLeaveAsk({ name })}</p>
          <div className={account.actions}>
            <button type="button" className={account.danger} disabled={busy} onClick={() => void press(() => leave(teacher.join), w.tchLeft({ name })).then((ok) => ok && close())}>{w.tchLeaveYes}</button>
            <button type="button" className={account.quiet} disabled={busy} onClick={close}>{w.tchCancel}</button>
          </div>
        </div>
      ) : (
        <div className={account.actions}>
          {teacher.accepted_at !== null && <button type="button" className={account.quiet} disabled={busy} onClick={() => setOpen("send")}>{has ? w.tchShareAgain : w.tchShare}</button>}
          {has && <button type="button" className={account.quiet} disabled={busy} onClick={() => void press(() => takeBack(teacher.join), w.tchTaken({ name }))}>{w.tchBack}</button>}
          <button type="button" className={account.quiet} disabled={busy} onClick={() => setOpen("leave")}>{w.tchLeave}</button>
          <button type="button" className={account.quiet} disabled={busy} onClick={() => setOpen("report")}>{w.tchReport}</button>
        </div>
      )}
    </li>
  );
}

/** Each question, leading to its verse, where the answer is. */
function Questions({ w }: { w: Catalog }): JSX.Element | null {
  const { t } = useT();
  const questions = useQuestions();
  if (questions.length === 0) return null;
  return (
    <div>
      <p className={account.signedIn}>{w.tchAnswers}</p>
      <ul className={styles.lines}>
        {questions.map((q) => (
          <li key={q.id}>
            <a href={`#/${q.verse.replace(/^quran\//, "")}`}>{t.ayahLabel(q.verse) ?? q.verse}</a>
            {isNew(q) && <strong> · {w.tchNew}</strong>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every line that goes, as the reader reads it. Drawn from the copy itself, so it can't say less than is sent. */
function Exactly({ copy, w }: { copy: TeacherCopy; w: Catalog }): JSX.Element {
  const { t } = useT();
  const verse = (key: string) => t.ayahLabel(key) ?? key;
  return (
    <ul className={styles.lines}>
      {copy.mistakes.map((m, i) => (
        <li key={i}>
          {verse(m.verse)}
          {m.what && ` · ${w[WHAT[m.what]]}`}
          {m.note && <span className={styles.note} dir="auto">{m.note}</span>}
        </li>
      ))}
      {copy.jumps.map((j) => (
        <li key={`${j.from} ${j.to}`}>{w.tchPair({ from: verse(j.from), to: verse(j.to) })}</li>
      ))}
    </ul>
  );
}

function AddTeacher({ busy, press, w }: { busy: boolean; press: Press; w: Catalog }): JSX.Element {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [found, setFound] = useState<{ name: string; stated: string } | null>(null);
  const close = () => {
    setOpen(false);
    setCode("");
    setFound(null);
  };
  if (!open) {
    return (
      <div className={account.actions}>
        <button type="button" className={account.quiet} disabled={busy} onClick={() => setOpen(true)}>{w.tchAdd}</button>
      </div>
    );
  }
  return (
    <form
      className={styles.ask}
      onSubmit={(e) => {
        e.preventDefault();
        if (found) void press(() => join(code), w.tchJoined).then((ok) => ok && close());
        else if (code.trim()) void press(async () => setFound(await whoseCode(code)), null);
      }}
    >
      {found ? (
        <>
          <p className={account.ask}>{w.tchWhose({ name: found.name })}</p>
          <p className={account.body}><bdi>{found.stated}</bdi></p>
          <p className={account.body}>{w.tchRegistered}</p>
          <p className={account.body}>{w.tchJoinGoes({ name: found.name })}</p>
        </>
      ) : (
        <label className={account.code}>
          <span className={account.codeLabel}>{w.tchCodeLabel}</span>
          <input className={account.box} type="text" dir="ltr" value={code} onInput={(e) => setCode(e.currentTarget.value)} autoComplete="off" autoCapitalize="off" autoCorrect="off" />
        </label>
      )}
      <div className={account.actions}>
        <button type="submit" className={account.danger} disabled={busy}>{found ? w.tchJoin : w.tchLook}</button>
        <button type="button" className={account.quiet} disabled={busy} onClick={close}>{w.tchCancel}</button>
      </div>
    </form>
  );
}
