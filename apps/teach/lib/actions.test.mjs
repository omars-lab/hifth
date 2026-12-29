import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { teacherCopy } from "@hifth/core/teacher-copy";
import { sharedBetweenSites } from "@hifth/site-kit";
import { madeUpSite, safetyTests } from "@hifth/site-kit/testing";
import { actions, MOST_WAITING } from "./actions.mjs";

/* Everyone here is made up. */
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const site = read("../site.json");
const migrations = [fileURLToPath(new URL("../migrations/", import.meta.url))];
safetyTests({ site, actions, migrations });

const V = (s) => `quran/hafs-kfqc/${s}`;
const COPY = { mistakes: [{ verse: V("2:30"), word: 4, what: "word" }, { verse: V("2:31") }], jumps: [{ from: V("2:58"), to: V("7:161"), times: 3 }] };

async function open() {
  const s = await madeUpSite({ site, actions, migrations });
  for (const [id, role] of [["student-2", "student"], ["teacher-2", "teacher"]]) await s.db.prepare("INSERT INTO people (id, email, name, role, created_at) VALUES (?, ?, ?, ?, 1)").bind(id, `${id}@example.org`, `Made-up ${id}`, role).run();
  const as = (who, name, body) => s.ask(name, { as: `${who}@example.org`, body });
  const ok = async (who, name, body) => {
    const r = await as(who, name, body);
    assert.equal(r.status, 200, `${who} ${name}: ${r.body.say}`);
    return r.body;
  };
  const register = async (who) => {
    await ok(who, "apply", { stated: "Teaches memorising at a made-up school." });
    await ok("admin", "approve-teacher", { person: who });
    return (await ok(who, "my-page")).me.code;
  };
  const joined = async (student, teacher, code) => {
    const { join } = await ok(student, "join", { code });
    await ok(teacher, "accept", { join });
    return join;
  };
  return { ...s, as, ok, register, joined };
}

test("no two sites share a name, an address or a database", () => assert.deepEqual(sharedBetweenSites([site, read("../../contribute/site.json")]), []));

test("a teacher has no code until an admin says yes", async () => {
  const s = await open();
  await s.ok("teacher", "apply", { stated: "Teaches." });
  assert.equal((await s.ok("teacher", "my-page")).me.code, null);
  assert.equal((await s.as("student", "join", { code: "" })).status, 404);
  assert.equal((await s.as("teacher", "approve-teacher", { person: "teacher" })).status, 403);
});

test("the student sees whose code it is before joining, and nothing goes before the teacher accepts", async () => {
  const s = await open();
  const code = await s.register("teacher");
  assert.equal((await s.ok("student", "look-up-code", { code: code.toUpperCase() })).name, "Made-up teacher");
  const { join } = await s.ok("student", "join", { code });
  assert.equal((await s.as("student", "share", { join, copy: COPY })).status, 404);
  assert.equal(s.rows("shared").length, 0);
  assert.equal((await s.as("teacher", "student", { join })).status, 404);
});

test("the teacher sees what was sent, the student sees who has it, and stopping empties the teacher's view", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  assert.equal((await s.ok("teacher", "student", { join })).copy, null);
  await s.ok("student", "share", { join, copy: COPY });
  assert.deepEqual((await s.ok("teacher", "student", { join })).copy, COPY);
  assert.deepEqual((await s.ok("student", "my-teachers")).teachers[0].has, { mistakes: 2, jumps: 1, notes: 0 });
  await s.ok("student", "stop-sharing", { join });
  assert.equal((await s.ok("teacher", "student", { join })).copy, null);
  await s.ok("student", "share", { join, copy: COPY });
  await s.ok("student", "ask", { join, verse: V("2:30"), asks: "Is this a stop?" });
  await s.ok("student", "student-leave", { join });
  assert.equal((await s.as("teacher", "student", { join })).status, 404);
  assert.deepEqual([s.rows("shared").length, s.rows("questions").length], [0, 0]);
});

test("a time of reading, a device, or a field nobody listed is refused, and nothing is kept", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const bad = [
    { mistakes: [{ verse: V("2:30"), at: 1 }] },
    { mistakes: [{ verse: V("2:30"), createdAt: 1 }] },
    { jumps: [{ from: V("2:58"), to: V("7:161"), times: [{ at: 1, device: "x" }] }] },
    { revision: [] },
    { mistakes: [{ verse: "2:30" }] },
    { mistakes: [{ word: 3 }] },
    { mistakes: [{ verse: V("2:287") }] },
  ];
  for (const copy of bad) assert.equal((await s.as("student", "share", { join, copy })).status, 400, JSON.stringify(copy));
  assert.equal(s.rows("shared").length, 0);
});

test("notes go only when the student ticks them", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const copy = { mistakes: [{ verse: V("2:30"), note: "I always rush here." }] };
  assert.equal((await s.as("student", "share", { join, copy })).status, 400);
  assert.equal((await s.ok("student", "share", { join, copy, notes: true })).sent.notes, 1);
});

test("one teacher can't open, answer or end another's student, nor one student another's join", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  await s.register("teacher-2");
  await s.ok("student", "share", { join, copy: COPY });
  const { id } = await s.ok("student", "ask", { join, verse: V("2:30"), asks: "Why?" });
  for (const [who, name, body] of [["teacher-2", "student", { join }], ["teacher-2", "answer", { id, answer: "Because." }], ["teacher-2", "teacher-leave", { join }], ["teacher-2", "teacher-block", { join }], ["teacher-2", "accept", { join }], ["student-2", "share", { join, copy: COPY }], ["student-2", "stop-sharing", { join }], ["student-2", "student-leave", { join }], ["student-2", "ask", { join, verse: V("2:30"), asks: "?" }], ["student-2", "saw-answer", { id }]]) {
    assert.equal((await s.as(who, name, body)).status, 404, `${who} ${name}`);
  }
  assert.equal((await s.ok("student-2", "my-questions")).questions.length, 0);
  assert.equal(s.rows("shared").length, 1);
});

test("a question is answered on its verse, and the student sees a new answer once", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const { id } = await s.ok("student", "ask", { join, verse: V("2:30"), word: 4, asks: "Is this a stop?" });
  assert.equal((await s.ok("teacher", "my-page")).students[0].waiting, 1);
  await s.ok("teacher", "answer", { id, answer: "Yes, a light one." });
  const [q] = (await s.ok("student", "my-questions")).questions;
  assert.deepEqual([q.verse, q.word, q.answer, q.seen_at], [V("2:30"), 4, "Yes, a light one.", null]);
  await s.ok("student", "saw-answer", { id });
  assert.ok((await s.ok("student", "my-questions")).questions[0].seen_at);
});

test("someone blocked can't write or join again, from either side", async () => {
  const s = await open();
  const code = await s.register("teacher");
  const join = await s.joined("student", "teacher", code);
  const { id } = await s.ok("student", "ask", { join, verse: V("2:30"), asks: "Why?" });
  await s.ok("student", "student-block", { join });
  assert.equal((await s.as("teacher", "answer", { id, answer: "Because." })).status, 404);
  assert.equal((await s.as("student", "join", { code })).status, 404);
  const other = await s.joined("student-2", "teacher", code);
  await s.ok("teacher", "teacher-block", { join: other });
  assert.equal((await s.as("student-2", "look-up-code", { code })).status, 404);
});

test("a report keeps the words for an admin after the join ends, and closing it wipes them", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const { id } = await s.ok("student", "ask", { join, verse: V("2:30"), asks: "Why?" });
  await s.ok("teacher", "answer", { id, answer: "Something unkind." });
  await s.ok("student", "student-report", { join, question: id, reason: "This was unkind." });
  await s.ok("student", "student-block", { join });
  const [r] = (await s.ok("admin", "to-decide")).reports;
  assert.match(r.words, /unkind/);
  await s.ok("admin", "close-report", { id: r.id });
  assert.equal(s.rows("reports")[0].words, null);
});

test("ending a teacher empties everything their students sent, and their code stops working", async () => {
  const s = await open();
  const code = await s.register("teacher");
  const join = await s.joined("student", "teacher", code);
  await s.ok("student", "share", { join, copy: COPY });
  await s.ok("admin", "end-teacher", { person: "teacher" });
  assert.equal(s.rows("shared").length, 0);
  assert.equal((await s.as("teacher", "my-page")).status, 403);
  assert.equal((await s.as("student-2", "join", { code })).status, 404);
});

test("mistakes in common name the verse and how many, never who", async () => {
  const s = await open();
  const code = await s.register("teacher");
  for (const who of ["student", "student-2"]) await s.ok(who, "share", { join: await s.joined(who, "teacher", code), copy: COPY });
  assert.deepEqual((await s.ok("teacher", "mistakes-in-common")).verses, [{ verse: V("2:30"), students: 2 }, { verse: V("2:31"), students: 2 }]);
});

test("the log holds no words of anyone's, and no verse", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  await s.ok("student", "share", { join, copy: COPY });
  await s.ok("student", "ask", { join, verse: V("2:30"), asks: "A private question" });
  assert.ok(!/private|quran|Made-up/.test(JSON.stringify(s.rows("change_log"))));
});

test("the site takes exactly what the app makes, with every kind of mistake in it", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const note = (over) => ({ id: "n", key: V("2:30"), page: 6, word: 4, x: 1, y: 2, onHarakah: false, kind: "correction", text: "x".repeat(900), createdAt: 1, updatedAt: 1, ...over });
  const notes = [note({ word: null }), ...["word", "sign", "letter", "rule"].map((what) => note({ what }))];
  const jumps = [{ id: "j", from: { key: V("2:58") }, to: { key: V("7:161") }, times: [{ at: 1, device: "x" }], kind: "slip", state: "every-pass", createdAt: 1, updatedAt: 1 }];
  const copy = teacherCopy(notes, jumps, { withNotes: true });
  assert.deepEqual((await s.ok("student", "share", { join, copy, notes: true })).sent, { mistakes: 5, jumps: 1, notes: 5 });
});

test("neither side can send a link, a mail address or a phone number, and a verse is not one", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const ask = (asks) => s.as("student", "ask", { join, verse: V("2:30"), asks });
  const bad = ["see https://example.org", "www.example.org", "example.com has it", "me@example.org", "call 555 010 0199 22", "٠١٢٣٤٥٦٧٨٩"];
  for (const words of bad) assert.equal((await ask(words)).status, 422, words);
  assert.equal(s.rows("questions").length, 0);
  assert.equal((await ask("Is 2:255 like 3:2, and 20:111?")).status, 200);
  const [{ id }] = s.rows("questions");
  for (const answer of bad) assert.equal((await s.as("teacher", "answer", { id, answer })).status, 422, answer);
});

test("a student takes a question back, and can't bury a teacher in them", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const ids = [];
  for (let i = 0; i < MOST_WAITING; i++) ids.push((await s.ok("student", "ask", { join, verse: V("2:30"), asks: `Question ${i}` })).id);
  assert.equal((await s.as("student", "ask", { join, verse: V("2:30"), asks: "One more" })).status, 429);
  assert.equal((await s.as("student-2", "take-back-question", { id: ids[0] })).status, 404);
  await s.ok("student", "take-back-question", { id: ids[0] });
  assert.equal((await s.ok("teacher", "student", { join })).questions.length, MOST_WAITING - 1);
  await s.ok("student", "ask", { join, verse: V("2:30"), asks: "One more" });
});

test("a copy or a question that crosses with the end of the join is not kept", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const who = { id: "student" }, now = 1_800_000_000;
  for (const [name, body] of [["share", { join, copy: COPY }], ["ask", { join, verse: V("2:30"), asks: "Is this a stop?" }]]) {
    // Read while it was open; the teacher ends it before the write.
    const done = await actions[name].run({ who, db: s.db, body, now });
    await s.db.prepare("UPDATE joins SET ended_at = 5 WHERE id = ?").bind(join).run();
    assert.equal(done.after(await s.db.batch(done.changes)).refused, 404, name);
    await s.db.prepare("UPDATE joins SET ended_at = NULL WHERE id = ?").bind(join).run();
  }
  assert.deepEqual([s.rows("shared").length, s.rows("questions").length], [0, 0]);
  await s.ok("student", "share", { join, copy: COPY });
});

test("a report on one question keeps its words, even after a block deletes it", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const { id } = await s.ok("student", "ask", { join, verse: V("2:30"), asks: "Something unkind." });
  await s.ok("teacher", "teacher-report", { join, question: id, reason: "Not a question." });
  await s.ok("teacher", "teacher-block", { join });
  assert.equal(s.rows("questions").length, 0);
  assert.match(s.rows("reports")[0].words, /Something unkind/);
});

test("a question as long as a note may be goes whole, and a longer one is refused, never cut", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  const ask = (n) => s.as("student", "ask", { join, verse: V("2:30"), asks: "a ".repeat(n / 2 - 1) + "ab" });
  assert.equal((await ask(2000)).status, 200);
  assert.equal(s.rows("questions")[0].asks.length, 2000);
  assert.equal((await ask(2002)).status, 413);
  assert.equal((await s.as("teacher", "answer", { id: s.rows("questions")[0].id, answer: "b".repeat(4001) })).status, 413);
  assert.equal(s.rows("questions")[0].answer, null);
});

test("a long report goes whole or is refused, never cut", async () => {
  const s = await open();
  const join = await s.joined("student", "teacher", await s.register("teacher"));
  assert.equal((await s.as("student", "student-report", { join, reason: "a".repeat(2001) })).status, 413);
  assert.equal(s.rows("reports").length, 0);
  assert.equal((await s.as("student", "student-report", { join, reason: "a".repeat(2000) })).status, 200);
  assert.equal(s.rows("reports")[0].reason.length, 2000);
});
