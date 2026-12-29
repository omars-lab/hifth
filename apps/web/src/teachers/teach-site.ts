/*
 * The one place the app talks to the teachers' site. `scripts/gate-revision-privacy.mjs` holds the
 * list of who may use it, and who may build what is sent.
 *
 * On the owner's laptop the site is `make teach`; a reader is one of its made-up students.
 */
import type { TeacherCopy } from "@hifth/core/teacher-copy";

const SITE = (import.meta.env.VITE_TEACH_SITE as string | undefined) ?? "http://localhost:7441";

export interface Has {
  readonly mistakes: number;
  readonly jumps: number;
  readonly notes: number;
}
export interface MyTeacher {
  readonly join: string;
  readonly name: string;
  readonly stated: string;
  readonly accepted_at: number | null;
  /** In seconds, as the site keeps time. */
  readonly sent_at: number | null;
  /** What the teacher can see of mine now; null when it is nothing. */
  readonly has: Has | null;
}

/** Why the site did not do it. The app says each in the reader's language. */
export type Trouble = "signed-out" | "no-code" | "already" | "ended" | "offline" | "failed";
export class TeachTrouble extends Error {
  constructor(readonly why: Trouble) {
    super(why);
  }
}

async function ask<T>(name: string, body?: unknown, refused: Partial<Record<number, Trouble>> = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${SITE}/api/${name}`, {
      credentials: "include",
      ...(body === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new TeachTrouble("offline");
  }
  if (response.ok) return (await response.json()) as T;
  throw new TeachTrouble(refused[response.status] ?? (response.status === 401 || response.status === 403 ? "signed-out" : "failed"));
}

export const myTeachers = async (): Promise<readonly MyTeacher[]> => (await ask<{ teachers: MyTeacher[] }>("my-teachers")).teachers;
/** Whose code it is. Sends the code and nothing else. */
export const whoseCode = (code: string): Promise<{ name: string; stated: string }> => ask("look-up-code", { code }, { 404: "no-code" });
export const join = (code: string): Promise<unknown> => ask("join", { code }, { 404: "no-code", 409: "already" });
/** Called from the Send button alone. */
export const share = (id: string, copy: TeacherCopy, notes: boolean): Promise<unknown> => ask("share", { join: id, copy, notes }, { 404: "ended" });
export const takeBack = (id: string): Promise<unknown> => ask("stop-sharing", { join: id }, { 404: "ended" });
export const leave = (id: string): Promise<unknown> => ask("student-leave", { join: id }, { 404: "ended" });
