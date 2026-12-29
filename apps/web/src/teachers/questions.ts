/*
 * The questions this reader asked a teacher, kept on the device so an answer shows on its verse
 * with no word to any server.
 *
 * The site is asked for answers only when the reader opens something of their teacher's: My
 * teachers, a question on a verse, or the Ask button. Never when the app starts or a page turns,
 * since that would tell the site when they read, which never leaves the device.
 */
import { useEffect, useState } from "react";
import { myQuestions, sawAnswer, type Question } from "./teach-site";

const KEY = "hifth.teacher.questions.v1";
const listeners = new Set<() => void>();

function read(): readonly Question[] {
  try {
    const held: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(held) ? (held as Question[]) : [];
  } catch {
    return [];
  }
}
let now: readonly Question[] = read();

function keep(questions: readonly Question[]): void {
  now = questions;
  try {
    if (questions.length === 0) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(questions));
  } catch {
    // Storage is full or off: they show until the app closes, and the site still has them.
  }
  for (const tell of listeners) tell();
}

/** Ask the site for the questions and their answers. Throws a TeachTrouble. */
export const lookForAnswers = async (): Promise<void> => keep(await myQuestions());

/** Off this device at once, for what the site has just deleted, whether or not it can be asked again now. */
export const drop = (gone: (q: Question) => boolean): void => keep(now.filter((q) => !gone(q)));

/** The reader has the answer in front of them. Failing only means it is marked new once more. */
export async function markSeen(questions: readonly Question[]): Promise<void> {
  const fresh = questions.filter(isNew);
  if (fresh.length === 0) return;
  const ids = new Set(fresh.map((q) => q.id));
  keep(now.map((q) => (ids.has(q.id) ? { ...q, seen_at: 1 } : q)));
  await Promise.allSettled(fresh.map((q) => sawAnswer(q.id)));
}

export const isNew = (q: Question): boolean => q.answer !== null && q.seen_at === null;

/** The questions held on this device, drawn again when they change. */
export function useQuestions(): readonly Question[] {
  const [questions, set] = useState(now);
  useEffect(() => {
    const tell = () => set(now);
    listeners.add(tell);
    tell();
    return () => void listeners.delete(tell);
  }, []);
  return questions;
}

/** For tests: as if the app had just started. */
export function startAgain(): void {
  now = read();
}
