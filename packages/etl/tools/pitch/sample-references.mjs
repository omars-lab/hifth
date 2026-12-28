#!/usr/bin/env node
/**
 * The sample the private pitch build and the laptop's dev server show under "Discussed in".
 *
 *   node packages/etl/tools/pitch/sample-references.mjs
 *
 * Every person, book, printing and page here is made up, and each name says so ("Sample ..."), so
 * nobody in the room takes a line for a real scholar's word or a real book's page. It goes through
 * the same rules and the same writer as real references, into the ignored assets/private/ folder.
 */
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fingerprint } from "@hifth/core";
import { writeReferences } from "../../scripts/lib/references.mjs";

const ASSETS = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../apps/web/public/assets");
const V = (s) => `quran/hafs-kfqc/${s}`;
const DAY = "2026-12-28";

const contributors = [
  ["c-sample01", "Sample Contributor One"],
  ["c-sample02", "Sample Contributor Two"],
  ["c-sample03", "Sample Contributor Three"],
].map(([id, name]) => ({ id, name, since: DAY, status: "active" }));

const seen = DAY;
const works = [
  { id: "sample-lamp", kind: "tafsir", order: "verse", title: "The Sample Lamp", titleAr: "المصباح (مثال)", lang: "en", by: [{ name: "Sample Author", role: "author" }],
    printings: [{ id: "sample-lamp.first", publisher: "Sample House", year: { ah: 1420, ce: 2000 }, volumes: 10, describedFrom: "title-page" }] },
  { id: "sample-stories", kind: "book", title: "Sample Stories and Where They Are Told", titleAr: "قصص ومواضعها (مثال)", lang: "en", by: [{ name: "Another Sample Author", role: "author" }],
    printings: [{ id: "sample-stories.first", publisher: "Sample Press", year: { ce: 2015 }, describedFrom: "title-page" }] },
  { id: "sample-post", kind: "post", title: "A Sample Post on One Verse", titleAr: "منشور عن آية (مثال)", lang: "en", by: [{ name: "Sample Writer", role: "author" }], links: [{ url: "https://example.org/sample-post", seen }] },
  { id: "sample-talk", kind: "lecture", title: "A Sample Evening Talk", titleAr: "درس مسائي (مثال)", lang: "en", by: [{ name: "Sample Speaker", role: "speaker" }],
    recordings: [{ id: "sample-talk.site", length: 5400, links: [{ url: "https://example.org/sample-talk", seen }] }] },
];

const page = (printing, from, to, volume) => ({ printing, ...(volume && { volume }), from, to });
const rows = [
  ["1:1", undefined, "sample-lamp", "explains", { under: { verse: V("1:1") }, spots: [page("sample-lamp.first", "3", "21", "1")] }, 0, 1, "Sample note: what beginning with a name asks of the reader.", "ملاحظة مثال: ما يعنيه البدء بالاسم."],
  ["1:5", undefined, "sample-post", "explains", { whole: true }, 1, 2, "Sample note: why the verse turns to speak to God directly.", "ملاحظة مثال: سبب الالتفات إلى الخطاب."],
  ["2:30", "2:39", "sample-stories", "story", { section: "The first people", spots: [page("sample-stories.first", "10", "15")] }, 1, 0, "Sample note: tells the story in order and compares its other tellings.", "ملاحظة مثال: يسرد القصة مرتبة ويقارن مواضعها."],
  ["2:30", undefined, "sample-lamp", "explains", { under: { verse: V("2:30") }, spots: [page("sample-lamp.first", "212", "215", "1")] }, 0, 2, "Sample note: what the word for a successor covers.", "ملاحظة مثال: معنى كلمة الخليفة."],
  ["2:255", undefined, "sample-lamp", "explains", { under: { verse: V("2:255") }, spots: [page("sample-lamp.first", "88", "97", "3")] }, 0, 1, "Sample note: takes the verse sentence by sentence.", "ملاحظة مثال: يتناول الآية جملة جملة."],
  ["2:255", undefined, "sample-talk", "cites", { spots: [{ recording: "sample-talk.site", start: 720, end: 1080 }] }, 2, 0, "Sample note: brings it in while speaking about sleep.", "ملاحظة مثال: يستشهد بها في حديثه عن النوم."],
];
const opened = (work) => work.printings?.[0].id ?? work.recordings?.[0].id ?? work.links[0].url;
const references = [];
for (const [i, [verse, through, workId, relation, at, by, checker, note, noteAr]] of rows.entries()) {
  const saw = opened(works.find((w) => w.id === workId));
  const ref = { id: `r-sample0${i + 1}`, verse: V(verse), ...(through && { through: V(through) }), work: workId, relation, at, note, noteAr,
    added: { on: DAY, chain: [{ by: contributors[by].id, way: "opened", via: saw }] }, checks: [] };
  ref.checks.push({ by: contributors[checker].id, on: DAY, saw, seen: await fingerprint(ref, saw), verdict: "confirmed" });
  references.push(ref);
}

const done = await writeReferences({
  set: { works, references, contributors, imports: [] },
  name: "the sample",
  out: join(ASSETS, "private/references"),
  wordsDir: join(ASSETS, "words/hafs-kfqc"),
  today: DAY,
});
console.log(`Sample written: ${done.references} made-up references in ${done.shards} surahs, in assets/private/references.`);
