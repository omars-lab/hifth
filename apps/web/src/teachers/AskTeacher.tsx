import { useState } from "react";
import account from "../components/Account.module.css";
import styles from "./MyTeachers.module.css";
import { lookForAnswers } from "./questions";
import { TROUBLE } from "./trouble";
import { askTeacher, myTeachers, TeachTrouble, type MyTeacher, type Trouble } from "./teach-site";
import { useTeacherWords } from "./words";

/**
 * "Ask my teacher", in the box a note is typed in. The first press sends nothing of what was
 * typed: it says what would go and to whom, and the second press, which names the teacher, sends it.
 */
export function AskTeacher({ verse, word, words }: { verse: string; word: number | null; words: string }): JSX.Element | null {
  const w = useTeacherWords();
  const [teachers, setTeachers] = useState<readonly MyTeacher[] | null>(null);
  const [to, setTo] = useState("");
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const [asked, setAsked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const typed = words.trim();
  if (!w || (typed === "" && asked === null)) return null;

  const run = async (what: () => Promise<void>) => {
    setBusy(true);
    setTrouble(null);
    try {
      await what();
    } catch (e) {
      setTrouble(e instanceof TeachTrouble ? e.why : "failed");
    }
    setBusy(false);
  };
  const teacher = teachers?.find((x) => x.join === to);

  return (
    <div className={account.account} data-ask-teacher>
      {asked !== null ? (
        <p className={account.line} role="status">{w.tchAsked({ name: asked })}</p>
      ) : teachers === null ? (
        <div className={account.actions}>
          <button
            type="button"
            className={account.quiet}
            disabled={busy}
            onClick={() =>
              void run(async () => {
                const mine = (await myTeachers()).filter((x) => x.accepted_at !== null);
                setTeachers(mine);
                setTo(mine[0]?.join ?? "");
              })
            }
          >
            {w.tchAsk}
          </button>
        </div>
      ) : !teacher ? (
        <p className={account.body} role="status">{w.tchAskNone}</p>
      ) : (
        <>
          {teachers.length > 1 && (
            <label className={account.code}>
              <span className={account.codeLabel}>{w.tchAskWho}</span>
              <select className={account.box} value={to} onChange={(e) => setTo(e.currentTarget.value)}>
                {teachers.map((x) => <option key={x.join} value={x.join}>{x.name}</option>)}
              </select>
            </label>
          )}
          <p className={account.ask}>{word === null ? w.tchAskGoesVerse({ name: teacher.name }) : w.tchAskGoes({ name: teacher.name })}</p>
          <div className={account.actions}>
            <button
              type="button"
              className={account.danger}
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await askTeacher({ join: teacher.join, verse, ...(word === null ? {} : { word }), asks: typed });
                  setAsked(teacher.name);
                  await lookForAnswers().catch(() => undefined);
                })
              }
            >
              {w.tchSend({ name: teacher.name })}
            </button>
            <button type="button" className={account.quiet} disabled={busy} onClick={() => setTeachers(null)}>{w.tchCancel}</button>
          </div>
        </>
      )}
      {trouble !== null && <p className={`${account.line} ${styles.trouble}`} role="alert">{w[TROUBLE[trouble]]}</p>}
    </div>
  );
}
