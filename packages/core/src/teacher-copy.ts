/**
 * What a hafiz sends a teacher: where they slip, and which verses they mix up
 * (docs/design/sharing-between-readers.md).
 *
 * Each row is built field by field from the marks, never copied whole, so what
 * the app adds to a mark later can't ride along. No time of reading, no device,
 * no id and no page position is in it (owner, 2026-11-12). teach.hifth.app
 * refuses a copy that holds anything else (apps/teach/lib/copy.mjs).
 *
 * It sends nothing. The app does, when the reader presses the button that says
 * what goes and to whom.
 */
import type { Confusion } from "./confusions.js";
import type { MistakeKind, Note } from "./notes.js";

export interface SentMistake {
  readonly verse: string;
  readonly word?: number;
  readonly what?: MistakeKind;
  /** The reader's own words about it: only with their separate yes. */
  readonly note?: string;
}
export interface SentJump {
  readonly from: string;
  readonly to: string;
  readonly times: number;
}
export interface TeacherCopy {
  readonly mistakes: readonly SentMistake[];
  readonly jumps: readonly SentJump[];
}

/** The longest note a copy carries; the rest of a longer one stays on the device. */
export const SENT_NOTE_MOST = 500;

const inOrder = (a: string, b: string): number => a.localeCompare(b, "en", { numeric: true });

export function teacherCopy(
  notes: readonly Note[],
  jumps: readonly Confusion[],
  { withNotes }: { withNotes: boolean },
): TeacherCopy {
  const mistakes = notes
    .filter((n) => n.kind === "correction")
    .map((n): SentMistake => {
      const said = withNotes ? n.text.trim().slice(0, SENT_NOTE_MOST) : "";
      return {
        verse: n.key,
        ...(n.word === null ? {} : { word: n.word }),
        ...(n.what ? { what: n.what } : {}),
        ...(said ? { note: said } : {}),
      };
    })
    // In the mus'haf's order: the order they were made in would say when.
    .sort((a, b) => inOrder(a.verse, b.verse) || (a.word ?? 0) - (b.word ?? 0));

  const mixed = new Map<string, SentJump>();
  for (const j of jumps) {
    // One the reader has beaten or put away is not a place they slip.
    if (!j.to || j.to.key === j.from.key || j.state === "beaten" || j.state === "dismissed") continue;
    const id = `${j.from.key} ${j.to.key}`;
    mixed.set(id, { from: j.from.key, to: j.to.key, times: (mixed.get(id)?.times ?? 0) + Math.max(1, j.times.length) });
  }
  return { mistakes, jumps: [...mixed.values()].sort((a, b) => inOrder(a.from, b.from) || inOrder(a.to, b.to)) };
}
