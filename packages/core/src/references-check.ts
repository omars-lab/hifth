/**
 * The rules a set of references must keep, numbered as in docs/research/verse-references/checked.md.
 * Each fault says which record, which rule, and what to do about it. Every fault is listed, not
 * only the first. The build and contribute.hifth.app both ask here, so they cannot disagree.
 */
import { parseAyahKey, parseWordKey } from "./keys.js";
import { AYAH_COUNTS } from "./quran-meta.js";
import { checkState, fingerprint } from "./references.js";
import type { Place, Reference, ReferenceSet, ReferenceShard, ShownPerson, ShownReference, ShownWork, Work } from "./references.js";

export interface Fault {
  /** The record: "reference r-7k2m9x4q". */
  readonly where: string;
  readonly rule: number;
  readonly say: string;
}

export interface CheckOptions {
  /** The day of the run, "2027-01-10". Nothing may be dated after it. */
  readonly today: string;
  /** What a word number is on the printed page. Left out, word numbers are not looked up. */
  readonly wordAt?: (surah: number, ayah: number, word: number) => "word" | "pause" | "none";
  /** The set as it was before: nothing may vanish from it, and only checks not in it count as new. */
  readonly before?: ReferenceSet;
  /** Verse counts with a checked table to hafs-kfqc. */
  readonly tables?: readonly string[];
}

export const NOTE_MOST = 200;
export const SECTION_MOST = 120;
const VOWELLED_RUN = 3;

/* ---- The shape of each record: rules 1 to 4, 7 and 8 ---- */

type Kind = (value: unknown) => string | null;
type Shape = Readonly<Record<string, readonly [need: "must" | "may", kind: Kind | Shape | readonly [Shape | Kind]]>>;

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const text: Kind = (x) => (typeof x === "string" && x.trim() !== "" ? null : "text");
const number: Kind = (x) => (typeof x === "number" && Number.isFinite(x) ? null : "a number");
const whole: Kind = (x) => (Number.isInteger(x) && (x as number) > 0 ? null : "a whole number above 0");
const yes: Kind = (x) => (x === true ? null : "true");
const nameOrNull: Kind = (x) => (x === null ? null : text(x));

class Closed {
  constructor(readonly list: readonly string[]) {}
}
class IdForm {
  constructor(readonly type: string, readonly form: RegExp, readonly example: string) {}
}
const DAY = Symbol("day");
const URL_ = Symbol("url");
const special = new WeakMap<Kind, Closed | IdForm | typeof DAY | typeof URL_>();
const marked = (what: Closed | IdForm | typeof DAY | typeof URL_): Kind => {
  const kind: Kind = (x) => text(x);
  special.set(kind, what);
  return kind;
};
const oneOf = (...list: string[]) => marked(new Closed(list));
const id = (type: string, form: RegExp, example: string) => marked(new IdForm(type, form, example));
const day = marked(DAY);
const url = marked(URL_);

const workId = id("work", /^[a-z0-9]+(-[a-z0-9]+)*$/, "example-lamp");
const partId = (type: string) => id(type, /^[a-z0-9]+(-[a-z0-9]+)*\.[a-z0-9]+(-[a-z0-9]+)*$/, "example-lamp.first");
const personId = id("contributor", /^c-[a-z0-9]{8}$/, "c-4n8t2w6b");
const referenceId = id("reference", /^r-[a-z0-9]{8}$/, "r-7k2m9x4q");
const importId = id("import", /^i-[a-z0-9]{8}$/, "i-3f6p8s2d");

const LINK: Shape = { url: ["must", url], seen: ["must", day], archived: ["may", url], gone: ["may", day] };
const JOURNAL: Shape = { title: ["must", text], volume: ["may", text], issue: ["may", text], from: ["may", text], to: ["may", text] };
const PRINTING: Shape = {
  id: ["must", partId("printing")],
  publisher: ["may", text],
  place: ["may", text],
  journal: ["may", JOURNAL],
  year: ["must", (x) => (x === null || isObject(x) ? null : "null or a year")],
  statement: ["may", text],
  editors: ["may", [text]],
  volumes: ["may", whole],
  isbn: ["may", [{ value: ["must", text], covers: ["may", text] }]],
  reissues: ["may", [{ publisher: ["must", text], place: ["may", text], ce: ["may", whole] }]],
  describedFrom: ["must", oneOf("title-page", "catalogue", "website")],
  links: ["may", [LINK]],
  remark: ["may", text],
};
const RECORDING: Shape = { id: ["must", partId("recording")], length: ["must", number], links: ["must", [LINK]] };
const WORK: Shape = {
  id: ["must", workId],
  kind: ["must", oneOf("tafsir", "book", "chapter", "article", "post", "lecture")],
  order: ["may", oneOf("verse", "other")],
  title: ["must", text],
  lang: ["must", text],
  titleEn: ["may", text],
  titleAr: ["may", text],
  otherTitles: ["may", [text]],
  by: ["must", [{ name: ["must", text], role: ["must", oneOf("author", "editor", "translator", "speaker")] }]],
  basedOn: ["may", { work: ["must", workId], how: ["must", oneOf("translation", "abridgement")] }],
  partOf: ["may", { work: ["must", workId], label: ["must", text] }],
  published: ["may", text],
  doi: ["may", text],
  links: ["may", [LINK]],
  printings: ["may", [PRINTING]],
  recordings: ["may", [RECORDING]],
  mergedInto: ["may", workId],
};
const REFERENCE: Shape = {
  id: ["must", referenceId],
  verse: ["must", text],
  through: ["may", text],
  work: ["must", workId],
  relation: ["must", oneOf("story", "explains", "cites", "discusses")],
  at: ["must", { under: ["may", { verse: ["must", text], through: ["may", text] }], section: ["may", text], spots: ["may", [(x) => (isObject(x) ? null : "a place")]], whole: ["may", yes] }],
  note: ["may", text],
  noteAr: ["may", text],
  added: ["must", {
    on: ["must", day],
    chain: ["must", [{ by: ["must", personId], way: ["must", oneOf("opened", "index", "tool", "person", "not-said")], via: ["may", text] }]],
    enteredBy: ["may", personId],
    import: ["may", { id: ["must", importId], row: ["must", whole], asGiven: ["may", text] }],
  }],
  checks: ["must", [{ by: ["must", personId], on: ["must", day], saw: ["must", text], seen: ["must", text], verdict: ["must", oneOf("confirmed", "disputed")], reason: ["may", text], noneFits: ["may", yes] }]],
  withdrawn: ["may", { on: ["must", day], by: ["may", personId], why: ["must", oneOf("wrong-verse", "wrong-place", "copied-text", "double", "asked", "other")], instead: ["may", referenceId], remark: ["may", text] }],
};
const PAGE_SPOT: Shape = { printing: ["must", partId("printing")], volume: ["may", text], from: ["must", text], to: ["may", text] };
const TIME_SPOT: Shape = { recording: ["must", partId("recording")], start: ["must", number], end: ["must", number] };
const CONTRIBUTOR: Shape = { id: ["must", personId], name: ["must", nameOrNull], link: ["may", url], since: ["must", day], status: ["must", oneOf("active", "left", "stopped")], statusOn: ["may", day] };
const IMPORT: Shape = { id: ["must", importId], compiledBy: ["must", personId], runBy: ["must", personId], on: ["must", day], format: ["must", oneOf("spreadsheet", "csl-json", "bibtex", "ris")], numbering: ["must", text], rows: ["must", whole] };

function realPastDay(value: string, today: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value > today) return false;
  const at = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === value;
}

type Say = (rule: number, say: string) => void;

function checkShape(value: unknown, shape: Shape, path: string, today: string, say: Say): void {
  if (!isObject(value)) return say(2, `"${path || "record"}" is missing or is not a record.`);
  const at = (field: string) => (path ? `${path}.${field}` : field);
  for (const field of Object.keys(value)) if (!Object.hasOwn(shape, field)) say(1, `Unknown field "${at(field)}". Remove it or fix the spelling.`);
  for (const [field, [need, kind]] of Object.entries(shape)) {
    const got = value[field];
    if (got === undefined) {
      if (need === "must") say(2, `"${at(field)}" is missing or is not ${typeof kind === "function" ? "filled in" : Array.isArray(kind) ? "a list" : "a record"}.`);
      continue;
    }
    checkValue(got, kind, at(field), today, say);
  }
}

function checkValue(got: unknown, kind: Kind | Shape | readonly [Shape | Kind], path: string, today: string, say: Say): void {
  if (Array.isArray(kind)) {
    if (!Array.isArray(got)) return say(2, `"${path}" is missing or is not a list.`);
    got.forEach((x, i) => checkValue(x, kind[0] as Shape | Kind, `${path}[${i}]`, today, say));
    return;
  }
  if (typeof kind !== "function") return checkShape(got, kind as Shape, path, today, say);
  const wrong = kind(got);
  if (wrong) return say(2, `"${path}" is missing or is not ${wrong}.`);
  const what = special.get(kind);
  const field = path.replace(/^.*\./, "").replace(/\[\d+\]$/, "");
  if (what instanceof Closed && !what.list.includes(got as string)) say(3, `"${String(got)}" is not a ${field}. Use one of: ${what.list.join(", ")}.`);
  if (what instanceof IdForm && !what.form.test(got as string)) say(4, `"${String(got)}" is not a valid ${what.type} id. It should look like ${what.example}.`);
  if (what === DAY && !realPastDay(got as string, today)) say(7, `"${String(got)}" is not a past date like 2027-01-10.`);
  if (what === URL_ && !/^https:\/\/[^\s]+$/.test(got as string)) say(8, `"${String(got)}" must start with https://.`);
}

/* ---- Small readers ---- */

export function isbnIsRight(value: string): boolean {
  const s = value.replace(/[- ]/g, "").toUpperCase();
  if (/^\d{9}[\dX]$/.test(s)) return [...s].reduce((n, c, i) => n + (c === "X" ? 10 : Number(c)) * (10 - i), 0) % 11 === 0;
  if (/^97[89]\d{10}$/.test(s)) return [...s].reduce((n, c, i) => n + Number(c) * (i % 2 ? 3 : 1), 0) % 10 === 0;
  return false;
}

interface Spot { surah: number; ayah: number; words: { from: number; to: number } | null }
/** The people who read these faults know a verse as 2:287, not by its key. */
const plain = (key: string): string => key.replace(/^quran\/hafs-kfqc\//, "");

function readVerse(key: string): Spot | null {
  const word = parseWordKey(key);
  const got = word ?? parseAyahKey(key);
  if (!got || got.edition !== "hafs-kfqc") return null;
  const count = AYAH_COUNTS[got.surah - 1];
  if (count === undefined || got.ayah < 1 || got.ayah > count) return null;
  return { surah: got.surah, ayah: got.ayah, words: word ? { from: word.from, to: word.to } : null };
}

/**
 * Whether some text holds a run of fully vowelled Arabic words, the mark of copied scripture. The
 * letters, signs and share are scripts/gate-scripture.mjs's own: the mus'haf's spelling writes many
 * of its signs, its sukun among them, with the small high marks (U+06D6 to U+06ED).
 */
export function holdsVowelledRun(value: string): boolean {
  let run = 0;
  for (const word of value.normalize("NFC").split(/\s+/)) {
    const letters = word.match(/[\u0621-\u063F\u0641-\u064A\u0671-\u06D3]/g)?.length ?? 0;
    const signs = word.match(/[\u064B-\u0655\u0670\u06D6-\u06ED]/g)?.length ?? 0;
    run = letters >= 2 && signs / letters >= 0.5 ? run + 1 : 0;
    if (run >= VOWELLED_RUN) return true;
  }
  return false;
}

function* textsOf(value: unknown, path = ""): Generator<[string, string]> {
  if (typeof value === "string") yield [path, value];
  else if (Array.isArray(value)) for (const x of value) yield* textsOf(x, path);
  else if (isObject(value)) for (const [k, v] of Object.entries(value)) yield* textsOf(v, k);
}
const oneLine = (s: string, most: number) => !/[\r\n]/.test(s) && [...s].length <= most;
const isNumber = (s: string) => /^\d+$/.test(s);

/* ---- The whole set ---- */

export async function checkReferences(set: ReferenceSet, { today, wordAt, before, tables = [] }: CheckOptions): Promise<Fault[]> {
  const faults: Fault[] = [];
  const sayFor = (where: string): Say => (rule, say) => void faults.push({ where, rule, say });
  const shaped = <T extends { id: string }>(type: string, list: readonly T[], shape: Shape): T[] =>
    list.filter((record) => {
      const mark = faults.length;
      checkShape(record, shape, "", today, sayFor(`${type} ${isObject(record) ? String(record.id) : "?"}`));
      // The rules below read a record's parts, so they wait until its shape is right.
      return !faults.slice(mark).some((f) => f.rule === 2);
    });
  const works = shaped("work", set.works, WORK);
  const references = shaped("reference", set.references, REFERENCE).filter((ref) => {
    const mark = faults.length;
    (ref.at.spots ?? []).forEach((s, i) => checkShape(s, "recording" in s ? TIME_SPOT : PAGE_SPOT, `at.spots[${i}]`, today, sayFor(`reference ${ref.id}`)));
    if (ref.added.chain.length === 0) sayFor(`reference ${ref.id}`)(2, '"added.chain" is missing or is not a list with at least one step.');
    return !faults.slice(mark).some((f) => f.rule === 2);
  });
  const people = shaped("contributor", set.contributors, CONTRIBUTOR);
  const imports = shaped("import", set.imports, IMPORT);

  // Rule 5: every id is used once, printings and recordings included.
  const seen = new Set<string>();
  const parts = works.flatMap((w) => [...(w.printings ?? []), ...(w.recordings ?? [])]);
  for (const { id: one } of [...works, ...parts, ...references, ...people, ...imports]) {
    if (seen.has(one)) sayFor(one)(5, `The id ${one} is used twice. Give the newer record a new id.`);
    seen.add(one);
  }

  const workOf = new Map(works.map((w) => [w.id, w]));
  const personOf = new Map(people.map((p) => [p.id, p]));
  const referenceOf = new Map(references.map((r) => [r.id, r]));
  const importOf = new Map(imports.map((i) => [i.id, i]));
  const there = (map: ReadonlyMap<string, unknown>, type: string, one: string, say: Say): boolean => {
    if (map.has(one)) return true;
    say(6, `There is no ${type} "${one}". Add it first, or fix the id.`);
    return false;
  };
  /** The work whose pages a place in `w` uses: a chapter's are its book's. */
  const holder = (w: Work): Work => (w.partOf && workOf.get(w.partOf.work)) || w;

  for (const w of works) checkWork(w, sayFor(`work ${w.id}`));
  for (const p of people) {
    const say = sayFor(`contributor ${p.id}`);
    if ((p.status !== "active" && !p.statusOn) || (p.name === null && p.link)) say(41, "Give the date the status changed, and remove the link if the name is removed.");
    // A long number in an address is an id (an ORCID page is sixteen digits), unless the address is one that rings a phone.
    const email = /[^\s@]+@[^\s@]+\.[^\s@]+/;
    const phone = /(?:\+|\b00)?\d(?:[\s().-]?\d){7,}/.test(p.name ?? "") || /^https:\/\/(?:wa\.me|(?:api|chat)\.whatsapp\.com)\//i.test(p.link ?? "");
    if (phone || email.test(p.name ?? "") || email.test(p.link ?? "")) say(42, "Contributor records are public. Remove the email or phone number.");
  }
  for (const i of imports) {
    const say = sayFor(`import ${i.id}`);
    there(personOf, "contributor", i.compiledBy, say);
    there(personOf, "contributor", i.runBy, say);
    if (i.numbering !== "hafs-kfqc" && !tables.includes(i.numbering)) say(43, `There is no checked table from ${i.numbering} to hafs-kfqc. The import stops. Do not assume the numbers match.`);
  }

  const oldChecks = new Map((before?.references ?? []).map((r) => [r.id, new Set(r.checks.map((c) => JSON.stringify(c)))]));
  for (const ref of references) await checkReference(ref, sayFor(`reference ${ref.id}`));

  // Rule 47: two live references that say the same thing.
  const same = new Map<string, string>();
  for (const ref of references.filter((r) => !r.withdrawn)) {
    const key = JSON.stringify([ref.verse, ref.through ?? null, ref.work, ref.relation, placeKey(ref.at)]);
    const other = same.get(key);
    if (other !== undefined && other !== ref.id) sayFor(`reference ${ref.id}`)(47, `${ref.id} says the same as ${other}. Add a check to that one instead.`);
    else same.set(key, ref.id);
  }

  // Rule 46: nothing that was there has vanished.
  if (before) {
    const was = [...before.works, ...before.works.flatMap((w) => [...(w.printings ?? []), ...(w.recordings ?? [])]), ...before.references, ...before.contributors, ...before.imports];
    const now = new Set([...set.works, ...set.works.flatMap((w) => [...(w.printings ?? []), ...(w.recordings ?? [])]), ...set.references, ...set.contributors, ...set.imports].map((r) => r.id));
    for (const { id: one } of was) if (!now.has(one)) sayFor(one)(46, `${one} is in the repo but not in the pull. Withdraw it instead of deleting it.`);
  }
  return faults;

  function checkWork(w: Work, say: Say): void {
    if ((w.kind === "tafsir") !== (w.order !== undefined)) say(9, 'A tafsir needs "order": "verse" or "other". Other works do not have it.');
    if (w.printings && !["tafsir", "book", "article"].includes(w.kind)) say(10, `A ${w.kind} cannot have printings.`);
    if (w.recordings && w.kind !== "lecture") say(10, `A ${w.kind} cannot have recordings.`);
    const book = w.partOf ? workOf.get(w.partOf.work) : undefined;
    if (w.partOf) there(workOf, "work", w.partOf.work, say);
    if ((w.kind === "chapter") !== (w.partOf !== undefined) || (book && !["book", "tafsir"].includes(book.kind))) say(11, 'A chapter must name the book it is in. Other works do not have "partOf".');
    for (const part of [...(w.printings ?? []), ...(w.recordings ?? [])]) if (!part.id.startsWith(`${w.id}.`)) say(12, `${part.id} must start with "${w.id}.".`);
    if (w.mergedInto) there(workOf, "work", w.mergedInto, say);
    if (w.basedOn) there(workOf, "work", w.basedOn.work, say);
    const loops = (field: string, next: (x: Work) => string | undefined) => {
      const passed = new Set([w.id]);
      for (let to = next(w); to !== undefined; ) {
        if (passed.has(to)) return to === w.id ? say(13, `${w.id} leads back to itself through "${field}".`) : undefined;
        passed.add(to);
        const step = workOf.get(to);
        to = step && next(step);
      }
    };
    loops("mergedInto", (x) => x.mergedInto);
    loops("basedOn", (x) => x.basedOn?.work);
    for (const p of w.printings ?? []) {
      const { year } = p;
      if (year !== null && (Object.keys(year).some((k) => k !== "ah" && k !== "ce") || (year.ah === undefined && year.ce === undefined) || Object.values(year).some((n) => !Number.isInteger(n) || n < 1))) say(14, 'Give the year as "ah", "ce" or both. Use null if the book has no date.');
      for (const { value } of p.isbn ?? []) if (!isbnIsRight(value)) say(15, `${value} is not a valid ISBN. Check it against the book, or leave it out.`);
    }
    if (w.doi !== undefined && !/^10\.\d{4,}\/\S+$/.test(w.doi)) say(16, "Write the DOI alone, starting with 10.");
    if (w.kind === "post" && !w.links?.length) say(17, `${w.id} needs a web address.`);
    for (const r of w.recordings ?? []) if (r.links.length === 0) say(17, `${r.id} needs a web address.`);
    for (const [field, value] of textsOf(w)) if (holdsVowelledRun(value)) say(31, `The ${field} holds a run of vowelled Arabic. Do not copy the verse or the book. Say it in your own words.`);
  }

  function checkRange(verse: string, through: string | undefined, wordsMay: boolean, say: Say): void {
    const from = readVerse(verse);
    const to = through === undefined ? null : readVerse(through);
    if (!from) say(18, `${plain(verse)} is not a verse in this mus'haf.`);
    if (through !== undefined && !to) say(18, `${plain(through)} is not a verse in this mus'haf.`);
    if (from && to && (from.surah !== to.surah || to.ayah <= from.ayah)) say(19, `The range ${verse} to ${through} must go forward inside one surah. For two surahs, add two references.`);
    if ((from?.words || to?.words) && (through !== undefined || !wordsMay)) say(20, 'Words can be named on one verse only. Remove "through" or the words.');
    else if (from?.words && wordAt) {
      for (const n of new Set([from.words.from, from.words.to])) if (wordAt(from.surah, from.ayah, n) !== "word") say(21, `${verse} has no word ${n}, or ${n} is a pause mark.`);
    }
  }

  async function checkReference(ref: Reference, say: Say): Promise<void> {
    checkRange(ref.verse, ref.through, true, say);
    if (ref.at.under) checkRange(ref.at.under.verse, ref.at.under.through, false, say);
    const work = there(workOf, "work", ref.work, say) ? workOf.get(ref.work)! : null;
    const { at, added } = ref;
    if (!at.under && !at.section && !at.spots?.length && !at.whole) say(22, "Say where: a verse heading, a section, pages, a time, or the whole work.");
    if (work?.kind === "tafsir" && work.order === "verse" && !at.under && !at.section && !at.whole) say(23, "This tafsir follows the verses. Name the verse the passage sits under, or the section.");
    const book = work && holder(work);
    for (const s of at.spots ?? []) {
      const one = "printing" in s ? s.printing : s.recording;
      const printing = "printing" in s ? book?.printings?.find((p) => p.id === one) : undefined;
      const recording = "recording" in s ? work?.recordings?.find((r) => r.id === one) : undefined;
      if (work && !printing && !recording) say(24, `${one} is not a ${"printing" in s ? "printing" : "recording"} of ${work.id}. Pages of a shorter or translated version belong to that version.`);
      if ("printing" in s) {
        const n = printing?.volumes ?? 1;
        if (printing && n > 1 && (s.volume === undefined || (isNumber(s.volume) && (Number(s.volume) < 1 || Number(s.volume) > n)))) say(25, `${one} has ${n} volumes. Give a volume from 1 to ${n}.`);
        if (s.to !== undefined && isNumber(s.from) && isNumber(s.to) && Number(s.to) < Number(s.from)) say(26, `The pages ${s.from} to ${s.to} go backwards. Write 386 to 388, not 386 to 8.`);
      } else if (recording && !(s.start >= 0 && s.start < s.end && s.end <= recording.length)) say(27, `The time ${s.start} to ${s.end} does not fit a recording of ${recording.length} seconds.`);
    }
    if (at.section !== undefined && !oneLine(at.section, SECTION_MOST)) say(28, `Give the section's name only, in one line of ${SECTION_MOST} characters or fewer.`);
    if (!ref.note && !ref.noteAr && ref.withdrawn?.why !== "copied-text") say(29, "Add one line in your own words.");
    for (const note of [ref.note, ref.noteAr]) if (note !== undefined && !oneLine(note, NOTE_MOST)) say(30, `Keep the note to one line of ${NOTE_MOST} characters or fewer. This one has ${[...note].length}.`);
    for (const [field, value] of textsOf(ref)) if (holdsVowelledRun(value)) say(31, `The ${field} holds a run of vowelled Arabic. Do not copy the verse or the book. Say it in your own words.`);

    const mayOpen = new Set(work && book ? [...(book.printings ?? []), ...(work.recordings ?? [])].map((x) => x.id as string).concat([work, book, ...(book.printings ?? []), ...(work.recordings ?? [])].flatMap((x) => (x.links ?? []).map((l) => l.url))) : []);
    const canOpen = (value: string) => {
      if (work && !mayOpen.has(value)) say(34, `${value} is not something you can open for ${work.id}. Add the printing or the address first.`);
    };
    added.chain.forEach((step, i) => {
      there(personOf, "contributor", step.by, say);
      if (step.way !== "person" && i < added.chain.length - 1) say(32, `The chain goes on after "${step.way}". Only "person" can have a step after it.`);
      const via = "via" in step ? step.via : undefined;
      if (["opened", "index", "tool"].includes(step.way) ? via === undefined : via !== undefined) say(2, `"added.chain[${i}].via" names what was opened or searched. "${step.way}" ${via === undefined ? "needs it" : "does not have it"}.`);
      if (step.way === "opened" && via !== undefined) canOpen(via);
    });
    const givers = added.chain.map((s) => s.by);
    for (const one of new Set(givers.filter((x, i) => givers.indexOf(x) !== i))) say(33, `${one} appears twice in the chain.`);
    if (added.enteredBy) there(personOf, "contributor", added.enteredBy, say);
    if (added.import && there(importOf, "import", added.import.id, say)) {
      const from = importOf.get(added.import.id)!;
      if (added.import.row > from.rows || givers[0] !== from.compiledBy) say(44, `Row ${added.import.row} does not fit import ${from.id}.`);
    }

    const old = oldChecks.get(ref.id);
    for (const check of ref.checks) {
      const isNew = !old?.has(JSON.stringify(check));
      // Without the set as it was, no check can be told to be new. One that still fits the reference
      // counts for readers, so it must name pages that are there (37); one that no longer fits
      // counts for nothing, and is let pass (45).
      const matches = check.seen === (await fingerprint(ref, check.saw));
      there(personOf, "contributor", check.by, say);
      canOpen(check.saw);
      if (givers.includes(check.by)) say(35, `${check.by} gave this reference and cannot also check it.`);
      if (check.on < added.on) say(36, "This check is older than the reference.");
      if ((before ? isNew : matches) && at.spots?.length && !at.spots.some((s) => ("printing" in s ? s.printing : s.recording) === check.saw)) say(37, `The check names ${check.saw}, but the reference gives no pages in it. Add those pages first.`);
      if (check.verdict === "disputed" && !(check.reason && oneLine(check.reason, NOTE_MOST))) say(38, "Say in one line what is wrong.");
      if (check.verdict === "confirmed" && ref.relation === "discusses" && matches && !check.noneFits) say(39, 'Before you confirm "discusses", ask the three questions. If none fits, set "noneFits": true.');
      if (before && isNew && !matches) say(45, `This check was made on a different version of ${ref.id}. Ask the checker to look again.`);
    }
    if (ref.withdrawn) {
      const { why, instead, remark, by } = ref.withdrawn;
      if (by !== undefined) there(personOf, "contributor", by, say);
      const other = instead === undefined ? undefined : referenceOf.get(instead);
      if ((why === "double" && (!other || other.withdrawn || other.id === ref.id)) || (why === "other" && !remark)) say(40, "Name the reference to use instead, or say why in one line.");
    }
  }
}

const placeKey = (at: Place) => [at.under?.verse ?? null, at.under?.through ?? null, at.section ?? null, at.whole ?? false, (at.spots ?? []).map((s) => ("printing" in s ? [s.printing, s.volume ?? null, s.from, s.to ?? null] : [s.recording, s.start, s.end]))];

/** Only what readers may see: live references that stand as checked. */
export async function readyForReaders(references: readonly Reference[]): Promise<Reference[]> {
  const out: Reference[] = [];
  for (const ref of references) if (!ref.withdrawn && (await checkState(ref)) === "checked") out.push(ref);
  return out;
}

export interface ReaderPack {
  readonly shards: readonly ReferenceShard[];
  readonly works: readonly ShownWork[];
  readonly people: readonly ShownPerson[];
}

const pick = <T extends object, K extends keyof T>(from: T, ...keys: K[]): Pick<T, K> =>
  Object.fromEntries(keys.filter((k) => from[k] !== undefined).map((k) => [k, from[k]])) as Pick<T, K>;
const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * What the app is sent: checked references only, the works they point into and the people they
 * credit. How a reference was obtained, the checks' own words and anything withdrawn stay behind.
 * The same set always gives the same pack, whatever order its records are in.
 */
export async function packForReaders(set: ReferenceSet): Promise<ReaderPack> {
  const works = new Map(set.works.map((w) => [w.id, w]));
  /** Follow a merged double to the work that stands. */
  const standing = (one: string): string => {
    const to = works.get(one)?.mergedInto;
    return to === undefined ? one : standing(to);
  };
  const shards = new Map<number, ShownReference[]>();
  const usedWorks = new Set<string>();
  const usedPeople = new Set<string>();
  for (const ref of await readyForReaders(set.references)) {
    const counts = await Promise.all(ref.checks.map(async (c) => c.verdict === "confirmed" && c.seen === (await fingerprint(ref, c.saw))));
    const checkedBy = [...new Set(ref.checks.filter((_, i) => counts[i]).map((c) => c.by))].sort();
    const by = ref.added.chain[0].by;
    const work = standing(ref.work);
    // Its pages may be in the double's printings, so the double's record goes along too.
    for (const one of [work, ref.work]) {
      usedWorks.add(one);
      const book = works.get(one)?.partOf?.work;
      if (book) usedWorks.add(book);
    }
    for (const one of [by, ...checkedBy]) usedPeople.add(one);
    const surah = readVerse(ref.verse)!.surah;
    const shown = { ...pick(ref, "id", "verse", "through"), work, ...pick(ref, "relation", "at", "note", "noteAr"), by, checkedBy };
    shards.set(surah, [...(shards.get(surah) ?? []), shown]);
  }
  const ayah = (r: ShownReference) => readVerse(r.verse)!.ayah;
  const all = [...shards.values()].flat();
  return {
    shards: [...shards].sort(([a], [b]) => a - b).map(([surah, references]) => ({ surah, references: references.sort((a, b) => ayah(a) - ayah(b) || byId(a, b)) })),
    works: set.works.filter((w) => usedWorks.has(w.id)).map((w) => pick(w, "id", "kind", "title", "titleEn", "titleAr", "lang", "by", "partOf", "links", "printings", "recordings")).sort(byId),
    people: set.contributors.filter((p) => usedPeople.has(p.id)).map((p) => {
      const mine = all.filter((r) => r.by === p.id);
      const gave = [...new Set(mine.map((r) => r.work))].sort().map((work) => ({ work, count: mine.filter((r) => r.work === work).length }));
      return { ...pick(p, "id", "name", "link"), gave, checked: all.filter((r) => r.checkedBy.includes(p.id)).length };
    }).sort(byId),
  };
}
