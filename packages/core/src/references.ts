/**
 * References: where a verse is discussed outside the mus'haf ("this verse is explained in this
 * tafseer, this printing, pages 212 to 215"), who gave each one and who opened the pages.
 *
 * A reference points and never copies: it holds the place and one line in the contributor's own
 * words. The format and the reason for each part are in docs/research/verse-references/checked.md;
 * the rules that hold a set together are in references-check.ts, which the app never loads.
 */

export type Day = string;            // "2027-01-10"
export type VerseRef = string;       // "quran/hafs-kfqc/2:48", or with words "...#w3-7" (keys.ts)
export type WorkId = string;         // "example-lamp"
export type PrintingId = string;     // "example-lamp.first": work id, dot, short name
export type RecordingId = string;    // "example-talk.site": the same form
export type ContributorId = string;  // "c-" and 8 random letters or digits, never a name
export type ReferenceId = string;    // "r-" and 8 random letters or digits
export type ImportId = string;       // "i-" and 8 random letters or digits

/* ---- Work: what someone wrote or said ---- */

export interface Work {
  readonly id: WorkId;
  readonly kind: "tafsir" | "book" | "chapter" | "article" | "post" | "lecture";
  /** Tafsir only. "verse": it follows the mus'haf. "other": by theme. */
  readonly order?: "verse" | "other";
  /** As printed, in its own script. */
  readonly title: string;
  readonly lang: string;
  readonly titleEn?: string;
  readonly titleAr?: string;
  /** Other spellings, for search and for spotting doubles. */
  readonly otherTitles?: readonly string[];
  readonly by: readonly {
    readonly name: string;
    readonly role: "author" | "editor" | "translator" | "speaker";
  }[];
  /** A translation or a shortened version is its own work. */
  readonly basedOn?: { readonly work: WorkId; readonly how: "translation" | "abridgement" };
  /** Chapter only: the book it is in. Its pages use that book's printings. */
  readonly partOf?: { readonly work: WorkId; readonly label: string };
  readonly published?: string; // "2021" or "2021-04-02"
  readonly doi?: string;
  readonly links?: readonly Link[];
  readonly printings?: readonly Printing[];
  readonly recordings?: readonly Recording[];
  /** This record was a double. Use that one. */
  readonly mergedInto?: WorkId;
}

export interface Link {
  readonly url: string;
  readonly seen: Day;          // the last day it worked
  readonly archived?: string;
  readonly gone?: Day;         // the day it was found dead
}

/**
 * One set of page numbers, on paper. NOT the mus'haf: that is `edition`.
 * A reprint whose pages match is the same Printing. A re-set text is a new one.
 */
export interface Printing {
  readonly id: PrintingId;
  readonly publisher?: string;
  readonly place?: string;
  /** Article only: where it appeared, and its own page range. */
  readonly journal?: {
    readonly title: string; readonly volume?: string; readonly issue?: string;
    readonly from?: string; readonly to?: string;
  };
  /** null: the book gives no date. */
  readonly year: { readonly ah?: number; readonly ce?: number } | null;
  readonly statement?: string; // "2nd edition", as printed
  readonly editors?: readonly string[];
  readonly volumes?: number;   // absent means one
  /** Absent: none recorded. It does not mean the book has none. */
  readonly isbn?: readonly { readonly value: string; readonly covers?: string }[];
  /** Same pages, another publisher. Only after someone compared them. */
  readonly reissues?: readonly { readonly publisher: string; readonly place?: string; readonly ce?: number }[];
  readonly describedFrom: "title-page" | "catalogue" | "website";
  readonly links?: readonly Link[];
  readonly remark?: string;
}

export interface Recording {
  readonly id: RecordingId;
  readonly length: number;     // seconds
  readonly links: readonly Link[];
}

/* ---- Reference: this verse, in this work, at this place ---- */

export type Relation = "story" | "explains" | "cites" | "discusses";

export interface Reference {
  readonly id: ReferenceId;
  readonly verse: VerseRef;
  readonly through?: VerseRef; // last verse of a range, same surah
  readonly work: WorkId;
  readonly relation: Relation;
  readonly at: Place;
  /** One line, the contributor's own words. At least one of the two. */
  readonly note?: string;      // English
  readonly noteAr?: string;
  readonly added: Added;
  readonly checks: readonly Check[]; // empty: nobody has checked it
  readonly withdrawn?: Withdrawn;
}

export interface Place {
  /** The verses the passage sits under in the book. May differ from `verse`. */
  readonly under?: { readonly verse: VerseRef; readonly through?: VerseRef };
  readonly section?: string;   // a chapter or heading, by name only
  readonly spots?: readonly Spot[];
  readonly whole?: true;       // the whole work is about the verse
}

export type Spot =
  | { readonly printing: PrintingId; readonly volume?: string; readonly from: string; readonly to?: string }
  | { readonly recording: RecordingId; readonly start: number; readonly end: number };

/** Who gave it, and how it reached them. The credit goes to `chain[0].by`. */
export interface Added {
  readonly on: Day;
  readonly chain: readonly [Step, ...Step[]];
  readonly enteredBy?: ContributorId; // who typed it or ran the import, if another person
  readonly import?: { readonly id: ImportId; readonly row: number; readonly asGiven?: string };
}

export type Step =
  | { readonly by: ContributorId; readonly way: "opened"; readonly via: PrintingId | RecordingId | string }
  | { readonly by: ContributorId; readonly way: "index" | "tool"; readonly via: string }
  | { readonly by: ContributorId; readonly way: "person" }    // the next step is that person
  | { readonly by: ContributorId; readonly way: "not-said" }; // an imported list that does not tell us

export interface Check {
  readonly by: ContributorId;
  readonly on: Day;
  /** What the checker opened: a printing, a recording, or a web address. */
  readonly saw: PrintingId | RecordingId | string;
  /** Fingerprint of the reference as it stood. See below. */
  readonly seen: string;
  readonly verdict: "confirmed" | "disputed";
  readonly reason?: string;    // needed for "disputed"
  readonly noneFits?: true;    // needed to confirm a "discusses"
}

export interface Withdrawn {
  readonly on: Day;
  /** Left out where it would say whose judgement it was: the repo is public. */
  readonly by?: ContributorId;
  readonly why: "wrong-verse" | "wrong-place" | "copied-text" | "double" | "asked" | "other";
  readonly instead?: ReferenceId; // needed for "double"
  readonly remark?: string;       // needed for "other"
}

/* ---- Contributor and Import ---- */

export interface Contributor {
  readonly id: ContributorId;
  /** The name they chose to show. null: they asked for it to be removed. */
  readonly name: string | null;
  readonly link?: string;
  readonly since: Day;
  readonly status: "active" | "left" | "stopped";
  readonly statusOn?: Day;     // needed unless "active"
}

export interface Import {
  readonly id: ImportId;
  readonly compiledBy: ContributorId;
  readonly runBy: ContributorId;
  readonly on: Day;
  readonly format: "spreadsheet" | "csl-json" | "bibtex" | "ris";
  /** Whose verse numbers the list uses. */
  readonly numbering: string;  // an EditionId
  readonly rows: number;
}

/* ---- Reading them ---- */

/** Everything the build and the contribute site hold, before any of it is trimmed for the app. */
export interface ReferenceSet {
  readonly works: readonly Work[];
  readonly references: readonly Reference[];
  readonly contributors: readonly Contributor[];
  readonly imports: readonly Import[];
}

const orNull = <T>(x: T | undefined): T | null => x ?? null;

/** What a checker who opened `saw` had in front of them: the parts of a reference their check vouches for. */
function whatWasSeen(ref: Reference, saw: string): unknown[] {
  const { at } = ref;
  const spots = (at.spots ?? []).flatMap((s): unknown[] =>
    "printing" in s
      ? s.printing === saw ? [["p", s.printing, orNull(s.volume), s.from, orNull(s.to)]] : []
      : s.recording === saw ? [["t", s.recording, s.start, s.end]] : [],
  );
  return [
    ref.verse,
    orNull(ref.through),
    ref.work,
    ref.relation,
    at.under ? [at.under.verse, orNull(at.under.through)] : null,
    orNull(at.section),
    at.whole ?? false,
    spots,
    orNull(ref.note),
    orNull(ref.noteAr),
  ];
}

/**
 * The mark a check carries of the reference it saw: a later change to what was checked gives another
 * mark, and the check stops counting. It catches slips; it is no lock against someone editing files.
 */
export async function fingerprint(ref: Reference, saw: string): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(whatWasSeen(ref, saw)));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 12);
}

export type CheckState = "unchecked" | "checked" | "disputed";

/** Whether a reference stands as checked now: each person's latest check that still matches it. */
export async function checkState(ref: Reference): Promise<CheckState> {
  const latest = new Map<ContributorId, Check>();
  for (const check of ref.checks) {
    if (check.seen !== (await fingerprint(ref, check.saw))) continue;
    const before = latest.get(check.by);
    if (!before || check.on >= before.on) latest.set(check.by, check);
  }
  const verdicts = [...latest.values()].map((c) => c.verdict);
  if (verdicts.includes("disputed")) return "disputed";
  return verdicts.includes("confirmed") ? "checked" : "unchecked";
}

/* ---- What the app is sent ---- */

/** One place in a work, with its printing or recording already looked up. */
export interface ShownReference {
  readonly id: ReferenceId;
  readonly verse: VerseRef;
  readonly through?: VerseRef;
  readonly work: WorkId;
  readonly relation: Relation;
  readonly at: Place;
  readonly note?: string;
  readonly noteAr?: string;
  /** Who gave it, and who opened the pages. */
  readonly by: ContributorId;
  readonly checkedBy: readonly ContributorId[];
}

/** One surah's file: the references whose first verse is in it. */
export interface ReferenceShard {
  readonly surah: number;
  readonly references: readonly ShownReference[];
}
export type ShownWork = Pick<Work, "id" | "kind" | "title" | "titleEn" | "titleAr" | "lang" | "by" | "partOf" | "links" | "printings" | "recordings">;
export type ShownPerson = Pick<Contributor, "id" | "name" | "link"> & {
  /** How many references they gave, by work; and how many of other people's they checked. */
  readonly gave: readonly { readonly work: WorkId; readonly count: number }[];
  readonly checked: number;
};

/** The references that speak of this verse: named on it, on words of it, or over a range it is in. */
export function referencesOn(shard: ReferenceShard, surah: number, ayah: number): ShownReference[] {
  if (shard.surah !== surah) return [];
  const ayahOf = (key: string): number => Number(/:(\d+)/.exec(key)?.[1]);
  return shard.references.filter((r) => ayahOf(r.verse) <= ayah && ayah <= ayahOf(r.through ?? r.verse));
}
