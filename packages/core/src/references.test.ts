import { describe, expect, it } from "vitest";
import { checkState, fingerprint, referencesOn, type Reference, type ReferenceSet } from "./references.js";
import { checkReferences, packForReaders, readyForReaders, type CheckOptions } from "./references-check.js";

/* Everything here is made up: no such person, book, publisher or page exists. */
const V = (s: string) => `quran/hafs-kfqc/${s}`;
type Loose = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const good = (): Loose => ({
  works: [
    { id: "example-lamp", kind: "tafsir", order: "verse", title: "The Example Lamp", lang: "en", by: [{ name: "Author Example", role: "author" }],
      links: [{ url: "https://example.org/lamp", seen: "2027-01-01" }],
      printings: [
        { id: "example-lamp.first", publisher: "Example House", year: { ah: 1420, ce: 2000 }, volumes: 10, isbn: [{ value: "9780000000002" }], describedFrom: "title-page" },
        { id: "example-lamp.second", year: null, volumes: 8, describedFrom: "catalogue" },
      ] },
    { id: "example-talk", kind: "lecture", title: "An Example Talk", lang: "en", by: [{ name: "Speaker Example", role: "speaker" }], recordings: [{ id: "example-talk.site", length: 5400, links: [{ url: "https://example.org/talk", seen: "2027-01-01" }] }] },
    { id: "example-essays", kind: "book", title: "Example Essays", lang: "en", by: [{ name: "Editor Example", role: "editor" }], printings: [{ id: "example-essays.first", year: { ce: 2010 }, describedFrom: "title-page" }] },
    { id: "example-essay-3", kind: "chapter", title: "An Example Essay", lang: "en", by: [{ name: "Author Example", role: "author" }], partOf: { work: "example-essays", label: "3" } },
  ],
  references: [
    { id: "r-7k2m9x4q", verse: V("2:48"), through: V("2:49"), work: "example-lamp", relation: "explains",
      at: { under: { verse: V("2:47"), through: V("2:49") }, spots: [{ printing: "example-lamp.first", volume: "1", from: "212", to: "215" }] },
      note: "Sets out who can speak for whom on that day, and answers two objections.",
      added: { on: "2027-01-10", chain: [{ by: "c-4n8t2w6b", way: "opened", via: "example-lamp.first" }] },
      checks: [{ by: "c-9h3v7d5k", on: "2027-01-12", saw: "example-lamp.first", seen: "2a975c537405", verdict: "confirmed" }] },
    { id: "r-talkaaaa", verse: V("2:255"), work: "example-talk", relation: "cites", at: { spots: [{ recording: "example-talk.site", start: 720, end: 1080 }] }, note: "Brings it in on patience.",
      added: { on: "2027-01-10", chain: [{ by: "c-4n8t2w6b", way: "person" }, { by: "c-9h3v7d5k", way: "index", via: "An example index" }], import: { id: "i-3f6p8s2d", row: 4 } }, checks: [] },
    { id: "r-essayaaa", verse: V("2:30#w3-4"), work: "example-essay-3", relation: "discusses", at: { spots: [{ printing: "example-essays.first", from: "xii" }] }, noteAr: "عن معنى الكلمة",
      added: { on: "2027-01-10", chain: [{ by: "c-4n8t2w6b", way: "not-said" }] }, checks: [] },
  ],
  contributors: [
    { id: "c-4n8t2w6b", name: "Reader Example", since: "2027-01-01", status: "active" },
    { id: "c-9h3v7d5k", name: "Checker Example", since: "2027-01-01", status: "active" },
  ],
  imports: [{ id: "i-3f6p8s2d", compiledBy: "c-4n8t2w6b", runBy: "c-9h3v7d5k", on: "2027-01-10", format: "spreadsheet", numbering: "hafs-kfqc", rows: 9 }],
});
const wordAt: CheckOptions["wordAt"] = (_s, _a, n) => (n === 5 ? "pause" : n <= 20 ? "word" : "none");
const run = (set: Loose, over: Partial<CheckOptions> = {}) => checkReferences(set as unknown as ReferenceSet, { today: "2027-02-01", wordAt, ...over });
const rulesOf = async (set: Loose, over?: Partial<CheckOptions>) => [...new Set((await run(set, over)).map((f) => f.rule))];

describe("a set of references", () => {
  it("passes when every record is right", async () => {
    expect(await run(good())).toEqual([]);
  });

  // One change per line, and the rule that must notice it.
  const spoil: Array<[rule: number, what: string, change: (s: Loose) => void]> = [
    [1, "an unknown field", (s) => (s.references[0].page = 3)],
    [2, "a missing field", (s) => delete s.works[0].title],
    [2, "an empty chain", (s) => (s.references[0].added.chain = [])],
    [2, "an opened step that does not say what", (s) => delete s.references[0].added.chain[0].via],
    [3, "a relation that is not one of the four", (s) => (s.references[0].relation = "mentions")],
    [4, "an id made from a name", (s) => (s.contributors[1].id = "checker-example")],
    [5, "an id used twice", (s) => s.references.push({ ...s.references[1], at: { whole: true } })],
    [6, "a work that is not there", (s) => (s.references[1].work = "no-such-work")],
    [7, "a date after the run", (s) => (s.contributors[0].since = "2027-03-01")],
    [7, "a day that does not exist", (s) => (s.contributors[0].since = "2026-02-30")],
    [8, "an address without https", (s) => (s.works[0].links[0].url = "http://example.org/lamp")],
    [9, "a tafsir with no order", (s) => delete s.works[0].order],
    [10, "a lecture with printings", (s) => (s.works[1].printings = [])],
    [11, "a chapter with no book", (s) => delete s.works[3].partOf],
    [12, "a printing named after another work", (s) => (s.works[2].printings[0].id = "example-lamp.third")],
    [13, "two works merged into each other", (s) => ((s.works[0].mergedInto = "example-essays"), (s.works[2].mergedInto = "example-lamp"))],
    [14, "a year with nothing in it", (s) => (s.works[0].printings[0].year = {})],
    [15, "an ISBN with a wrong digit", (s) => (s.works[0].printings[0].isbn[0].value = "9780000000003")],
    [16, "a DOI written as an address", (s) => (s.works[3].doi = "https://doi.org/10.1000/x")],
    [17, "a recording with no address", (s) => (s.works[1].recordings[0].links = [])],
    [18, "a verse past the end of its surah", (s) => (s.references[1].verse = V("2:287"))],
    [18, "another numbering", (s) => (s.references[1].verse = "quran/warsh/2:254")],
    [19, "a range that goes backwards", (s) => (s.references[0].through = V("2:47"))],
    [19, "a range over two surahs", (s) => (s.references[0].through = V("3:1"))],
    [20, "words with a range", (s) => (s.references[2].through = V("2:31"))],
    [21, "a word that is a pause mark", (s) => (s.references[2].verse = V("2:30#w3-5"))],
    [22, "no place at all", (s) => (s.references[1].at = {})],
    [23, "pages alone in a tafsir that follows the verses", (s) => delete s.references[0].at.under],
    [24, "a printing of another work", (s) => (s.references[0].at.spots[0].printing = "example-essays.first")],
    [25, "a volume the printing does not have", (s) => (s.references[0].at.spots[0].volume = "11")],
    [26, "pages shortened to 386 to 8", (s) => (s.references[0].at.spots[0].to = "15")],
    [27, "a time past the end", (s) => (s.references[1].at.spots[0].end = 9000)],
    [28, "a section that is a paragraph", (s) => (s.references[1].at.section = "x".repeat(121))],
    [29, "no note", (s) => delete s.references[1].note],
    [30, "a note that is too long", (s) => (s.references[1].note = "x".repeat(201))],
    [30, "a note of two lines", (s) => (s.references[1].note = "one\ntwo")],
    [31, "a run of vowelled Arabic", (s) => (s.references[2].noteAr = Array(3).fill("بَبَبَ").join(" "))],
    [32, "a chain that goes on after an index", (s) => s.references[1].added.chain.reverse()],
    [33, "the same person twice in a chain", (s) => (s.references[1].added.chain[1].by = "c-4n8t2w6b")],
    [34, "opening something that is not in the record", (s) => (s.references[0].added.chain[0].via = "example-lamp.ninth")],
    [35, "checking your own", (s) => (s.references[0].checks[0].by = "c-4n8t2w6b")],
    [36, "a check older than the reference", (s) => (s.references[0].checks[0].on = "2027-01-09")],
    [38, "a dispute with no reason", (s) => (s.references[0].checks[0].verdict = "disputed")],
    [40, "a double that names nothing", (s) => (s.references[1].withdrawn = { on: "2027-01-20", by: "c-9h3v7d5k", why: "double" })],
    [41, "someone who left, with no date", (s) => (s.contributors[0].status = "left")],
    [42, "an email in a public record", (s) => (s.contributors[0].name = "reader@example.org")],
    [42, "a phone number in a public record", (s) => (s.contributors[0].name = "Reader +1 555 010 0199")],
    [42, "an address that rings a phone", (s) => (s.contributors[0].link = "https://wa.me/15550100199")],
    [31, "a run in the mus'haf's own spelling", (s) => (s.references[2].noteAr = Array(3).fill("بۡبَبۡ").join(" "))],
    [43, "a count with no checked table", (s) => (s.imports[0].numbering = "warsh")],
    [44, "a row past the end of the list", (s) => (s.references[1].added.import.row = 10)],
    [47, "the same reference given twice", (s) => s.references.push({ ...s.references[1], id: "r-againaaa" })],
  ];
  it.each(spoil)("rule %i notices %s", async (rule, _what, change) => {
    const set = good();
    change(set);
    expect(await rulesOf(set)).toContain(rule);
  });

  it("a profile address with a long number in it is not a phone number", async () => {
    const set = good();
    set.contributors[0].link = "https://orcid.org/0000-0000-0000-0000";
    expect(await run(set)).toEqual([]);
  });

  it("rule 37 stops a new check with no pages given, and lets an old one stand when the pages move", async () => {
    const before = good();
    const set = good();
    set.references[0].checks.push({ ...set.references[0].checks[0], saw: "example-lamp.second", seen: await fingerprint(set.references[0] as never, "example-lamp.second") });
    expect(await rulesOf(set, { before: before as unknown as ReferenceSet })).toContain(37);
    // The build has no earlier set to compare with, and readers would see "Pages checked by" from it.
    expect(await rulesOf(set)).toContain(37);
    // The pages are corrected to another printing: the check is kept, and just stops counting.
    const moved = good();
    moved.references[0].at.spots[0].printing = "example-lamp.second";
    expect(await rulesOf(moved)).not.toContain(37);
    expect(await rulesOf(moved, { before: before as unknown as ReferenceSet })).not.toContain(37);
  });

  it("rule 39 asks for the three questions before a loose reference is confirmed", async () => {
    const set = good();
    const ref = set.references[2];
    const check = { by: "c-9h3v7d5k", on: "2027-01-12", saw: "example-essays.first", seen: await fingerprint(ref as Reference, "example-essays.first"), verdict: "confirmed" };
    ref.checks = [check];
    expect(await rulesOf(set)).toEqual([39]);
    ref.checks = [{ ...check, noneFits: true }];
    expect(await run(set)).toEqual([]);
  });

  it("rules 45 and 46 compare with the set as it was", async () => {
    const before = good() as unknown as ReferenceSet;
    const edited = good();
    edited.references[0].note = "Another line.";
    // The old check was made before the edit: it stays, and only stops counting.
    expect(await rulesOf(edited, { before })).toEqual([]);
    edited.references[0].checks.push({ ...edited.references[0].checks[0], on: "2027-01-13" });
    expect(await rulesOf(edited, { before })).toEqual([45]);
    const fewer = good();
    fewer.references.pop();
    fewer.works[0].printings.pop();
    expect((await run(fewer, { before })).filter((f) => f.rule === 46).map((f) => f.where)).toEqual(["example-lamp.second", "r-essayaaa"]);
  });

  it("lists every fault at once, each naming its record", async () => {
    const set = good();
    set.references[1].note = "x".repeat(201);
    set.works[1].title = 7;
    const faults = await run(set);
    expect(faults.some((f) => f.where === "work example-talk" && f.rule === 2)).toBe(true);
    expect(faults.some((f) => f.where === "reference r-talkaaaa" && f.rule === 30)).toBe(true);
  });
});

describe("a check is tied to what it saw", () => {
  const ref = () => good().references[0] as Reference & Loose;
  it("gives the fingerprint worked out by hand in the format's own example", async () => {
    expect(await fingerprint(ref(), "example-lamp.first")).toBe("2a975c537405");
    expect(await checkState(ref())).toBe("checked");
  });
  it("stops counting when the note, the verse or the pages it saw change", async () => {
    for (const over of [{ note: "Another line." }, { verse: V("2:47") }, { at: { ...ref().at, spots: [{ printing: "example-lamp.first", volume: "1", from: "213" }] } }, { relation: "story" as const }]) {
      expect(await checkState({ ...ref(), ...over })).toBe("unchecked");
    }
  });
  it("still counts when pages of another printing are added", async () => {
    const at = { ...ref().at, spots: [...ref().at.spots!, { printing: "example-lamp.second", volume: "1", from: "9" }] };
    expect(await checkState({ ...ref(), at })).toBe("checked");
  });
  it("takes each person's latest word, and one standing dispute is enough", async () => {
    const [first] = ref().checks;
    const dispute = { ...first!, on: "2027-01-20", verdict: "disputed" as const, reason: "The pages are about another verse." };
    expect(await checkState({ ...ref(), checks: [first!, dispute] })).toBe("disputed");
    expect(await checkState({ ...ref(), checks: [dispute, { ...first!, on: "2027-01-25" }] })).toBe("checked");
    expect(await checkState({ ...ref(), checks: [first!, { ...dispute, by: "c-another1" }] })).toBe("disputed");
  });
  it("gives readers only what is checked and not withdrawn", async () => {
    const refs = good().references as Reference[];
    expect((await readyForReaders(refs)).map((r) => r.id)).toEqual(["r-7k2m9x4q"]);
    expect(await readyForReaders([{ ...refs[0]!, withdrawn: { on: "2027-02-01", by: "c-9h3v7d5k", why: "asked" } }])).toEqual([]);
  });
});

describe("what the app is sent", () => {
  it("is checked references with their credit, and nothing about how they were obtained", async () => {
    const pack = await packForReaders(good() as unknown as ReferenceSet);
    expect(pack.shards.map((s) => [s.surah, s.references.map((r) => r.id)])).toEqual([[2, ["r-7k2m9x4q"]]]);
    expect(pack.shards[0]!.references[0]).toMatchObject({ by: "c-4n8t2w6b", checkedBy: ["c-9h3v7d5k"] });
    expect(pack.works.map((w) => w.id)).toEqual(["example-lamp"]);
    expect(pack.people.map((p) => [p.id, p.gave, p.checked])).toEqual([["c-4n8t2w6b", [{ work: "example-lamp", count: 1 }], 0], ["c-9h3v7d5k", [], 1]]);
    expect(JSON.stringify(pack)).not.toMatch(/chain|opened|verdict|seen"?:"2a/);
  });
  it("is the same whatever order the records come in", async () => {
    const turned = good();
    for (const list of Object.values(turned)) (list as unknown[]).reverse();
    expect(JSON.stringify(await packForReaders(turned as unknown as ReferenceSet))).toBe(JSON.stringify(await packForReaders(good() as unknown as ReferenceSet)));
  });
  it("follows a merged double to the work that stands", async () => {
    const set = good();
    set.works.push({ ...set.works[0], id: "example-light", printings: undefined });
    set.works[0].mergedInto = "example-light";
    const pack = await packForReaders(set as unknown as ReferenceSet);
    expect(pack.shards[0]!.references[0]!.work).toBe("example-light");
    expect(pack.works.map((w) => w.id)).toEqual(["example-lamp", "example-light"]);
  });
  it("finds a reference from every verse in its range, and from no other", async () => {
    const [shard] = (await packForReaders(good() as unknown as ReferenceSet)).shards;
    expect([47, 48, 49, 50].map((a) => referencesOn(shard!, 2, a).length)).toEqual([0, 1, 1, 0]);
    expect(referencesOn(shard!, 3, 48)).toEqual([]);
  });
});
