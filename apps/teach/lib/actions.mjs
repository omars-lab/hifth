// What people do on teach.hifth.app. The door (site-kit) has already checked who is asking and
// their role; here each action checks that the record is theirs. The rule under all of it: a
// teacher sees only what a student sent them, and only until the student stops.

import { refuse } from "@hifth/site-kit";
import { AYAH_COUNTS } from "@hifth/core";
import { copyProblem, hasContact, isVerse, isWord } from "./copy.mjs";

const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";
const random = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => LETTERS[b % LETTERS.length]).join("");
export const newId = (kind) => `${kind}-${random(12)}`;
const line = (x, most = 1000) => (typeof x === "string" ? x.trim().slice(0, most) : "");
const rows = async (q) => (await q.all()).results;

/** Unanswered questions one student may have with one teacher. */
export const MOST_WAITING = 20;
const NO_CONTACT = refuse(422, "Leave out links, mail addresses and phone numbers. Write it here instead.");
/** As long as a note in the app may be, so what was typed there always fits. Longer is refused, never cut. */
export const MOST_ASKED = 2000;
export const MOST_ANSWERED = 4000;
const tooLong = (most) => refuse(413, `This is longer than ${most} letters. Make it shorter. Nothing was sent.`);

const GONE = refuse(404, "That is not here, or it has ended.");

/** An accepted, open join this person is one side of. `side` is "student_id" or "teacher_id". */
const openJoin = (db, side, who, id) =>
  db.prepare(`SELECT j.* FROM joins j JOIN people s ON s.id = j.student_id JOIN people t ON t.id = j.teacher_id WHERE j.id = ? AND j.${side} = ? AND j.ended_at IS NULL AND j.accepted_at IS NOT NULL AND s.status = 'active' AND t.status = 'active'`).bind(String(id), who.id).first();

/** Ending a join takes the copy and the questions with it: nothing is left for the teacher to open. */
const ending = (db, id, now) => [
  db.prepare("DELETE FROM shared WHERE join_id = ?").bind(id),
  db.prepare("DELETE FROM questions WHERE join_id = ?").bind(id),
  db.prepare("UPDATE joins SET ended_at = ? WHERE id = ? AND ended_at IS NULL").bind(now, id),
];
/** A copy or a question is written only while its join is open, asked in the same step as the write. */
const STILL_OPEN = "SELECT 1 FROM joins WHERE id = ? AND ended_at IS NULL AND accepted_at IS NOT NULL";
const ENDED = refuse(404, "This teacher has not accepted yet, or it has ended. Nothing was sent.");
const unlessEnded = (body) => ([written]) => (written.meta.changes === 0 ? ENDED : body);
const blocked = (db, a, b) => db.prepare("SELECT 1 FROM blocks WHERE (by_id = ?1 AND who_id = ?2) OR (by_id = ?2 AND who_id = ?1)").bind(a, b).first();

/** Leave, block or report, the same for both sides. */
const forEitherSide = (may, fromApp, mine, theirs) => ({
  leave: {
    may, fromApp, change: true,
    async run({ who, db, body, now }) {
      const join = await db.prepare(`SELECT id FROM joins WHERE id = ? AND ${mine} = ? AND ended_at IS NULL`).bind(String(body.join), who.id).first();
      return join ? { changes: ending(db, join.id, now), log: { about: `join:${join.id}` } } : GONE;
    },
  },
  block: {
    may, fromApp, change: true,
    async run({ who, db, body, now }) {
      const join = await db.prepare(`SELECT id, ${theirs} AS other FROM joins WHERE id = ? AND ${mine} = ?`).bind(String(body.join), who.id).first();
      if (!join) return GONE;
      return { changes: [db.prepare("INSERT OR IGNORE INTO blocks (by_id, who_id, at) VALUES (?, ?, ?)").bind(who.id, join.other, now), ...ending(db, join.id, now)], log: { about: `person:${join.other}`, detail: { join: join.id } } };
    },
  },
  report: {
    may, fromApp, change: true,
    async run({ who, db, body, now }) {
      const join = await db.prepare(`SELECT id, ${theirs} AS other FROM joins WHERE id = ? AND ${mine} = ?`).bind(String(body.join), who.id).first();
      if (!join) return GONE;
      const reason = line(body.reason, Infinity);
      if (!reason) return refuse(400, "Say what happened.");
      if (reason.length > MOST_ASKED) return tooLong(MOST_ASKED);
      const q = body.question ? await db.prepare("SELECT asks, answer FROM questions WHERE id = ? AND join_id = ?").bind(String(body.question), join.id).first() : null;
      const id = newId("p");
      return {
        changes: [db.prepare("INSERT INTO reports (id, by_id, about_id, reason, words, at) VALUES (?, ?, ?, ?, ?, ?)").bind(id, who.id, join.other, reason, q ? JSON.stringify(q) : null, now)],
        log: { about: `person:${join.other}`, detail: { report: id } },
        body: { say: "Thank you. A person at Hifth will read this." },
      };
    },
  },
});
const named = (prefix, set) => Object.fromEntries(Object.entries(set).map(([k, v]) => [`${prefix}-${k}`, v]));

export const actions = {
  me: { may: "see-own", run: async ({ who, may }) => ({ body: { name: who.name, may: ["learn", "teach", "run-teachers"].filter(may), ayahCounts: AYAH_COUNTS } }) },

  /* ---- The student, from the app ---- */

  /** Who has what of mine, and since when. */
  "my-teachers": {
    may: "learn", fromApp: true,
    async run({ who, db }) {
      return { body: { teachers: await rows(db.prepare("SELECT j.id AS \"join\", p.name, t.stated, j.asked_at, j.accepted_at, s.sent_at, s.copy FROM joins j JOIN people p ON p.id = j.teacher_id JOIN teachers t ON t.person_id = j.teacher_id LEFT JOIN shared s ON s.join_id = j.id WHERE j.student_id = ? AND j.ended_at IS NULL ORDER BY j.asked_at, j.id").bind(who.id)).then((list) => list.map(({ copy, ...r }) => ({ ...r, has: copy ? count(JSON.parse(copy)) : null }))) } };
    },
  },
  /** Whose code is this? Asked before joining, so the student sees a name before anything is sent. */
  "look-up-code": {
    may: "learn", fromApp: true, asks: true,
    async run({ who, db, body }) {
      const t = await byCode(db, body.code);
      if (!t || (await blocked(db, who.id, t.id))) return NO_CODE;
      return { body: { name: t.name, stated: t.stated } };
    },
  },
  join: {
    may: "learn", fromApp: true, change: true,
    async run({ who, db, body, now }) {
      const t = await byCode(db, body.code);
      if (!t || (await blocked(db, who.id, t.id))) return NO_CODE;
      if (await db.prepare("SELECT 1 FROM joins WHERE student_id = ? AND teacher_id = ? AND ended_at IS NULL").bind(who.id, t.id).first()) return refuse(409, "You have already asked this teacher.");
      const id = newId("j");
      return { changes: [db.prepare("INSERT INTO joins (id, student_id, teacher_id, asked_at) VALUES (?, ?, ?, ?)").bind(id, who.id, t.id, now)], log: { about: `join:${id}` }, body: { join: id } };
    },
  },
  share: {
    may: "learn", fromApp: true, change: true,
    async run({ who, db, body, now }) {
      const join = await openJoin(db, "student_id", who, body.join);
      if (!join) return ENDED;
      const problem = copyProblem(body.copy, { notes: body.notes === true });
      if (problem) return refuse(400, `${problem} Nothing was sent.`);
      return {
        changes: [db.prepare(`INSERT INTO shared (join_id, copy, sent_at) SELECT ?, ?, ? WHERE EXISTS (${STILL_OPEN}) ON CONFLICT (join_id) DO UPDATE SET copy = excluded.copy, sent_at = excluded.sent_at`).bind(join.id, JSON.stringify(body.copy), now, join.id)],
        log: { about: `join:${join.id}` },
        after: unlessEnded({ sent: count(body.copy) }),
      };
    },
  },
  /** Take the copy back and stay with the teacher. */
  "stop-sharing": {
    may: "learn", fromApp: true, change: true,
    async run({ who, db, body }) {
      const join = await db.prepare("SELECT id FROM joins WHERE id = ? AND student_id = ? AND ended_at IS NULL").bind(String(body.join), who.id).first();
      return join ? { changes: [db.prepare("DELETE FROM shared WHERE join_id = ?").bind(join.id)], log: { about: `join:${join.id}` } } : GONE;
    },
  },
  ask: {
    may: "learn", fromApp: true, change: true,
    async run({ who, db, body, now }) {
      const join = await openJoin(db, "student_id", who, body.join);
      if (!join) return ENDED;
      const asks = line(body.asks, Infinity);
      if (!asks || !isVerse(body.verse) || (body.word !== undefined && !isWord(body.word))) return refuse(400, "Write your question on a verse.");
      if (asks.length > MOST_ASKED) return tooLong(MOST_ASKED);
      if (hasContact(asks)) return NO_CONTACT;
      const { n } = await db.prepare("SELECT COUNT(*) AS n FROM questions WHERE join_id = ? AND answer IS NULL").bind(join.id).first();
      if (n >= MOST_WAITING) return refuse(429, "Your teacher has many of your questions to answer first. Take one back, or wait.");
      const id = newId("q");
      return { changes: [db.prepare(`INSERT INTO questions (id, join_id, verse, word, asks, asked_at) SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (${STILL_OPEN})`).bind(id, join.id, body.verse, body.word ?? null, asks, now, join.id)], log: { about: `question:${id}` }, after: unlessEnded({ id }) };
    },
  },
  "take-back-question": {
    may: "learn", fromApp: true, change: true,
    async run({ who, db, body }) {
      const q = await db.prepare("SELECT q.id FROM questions q JOIN joins j ON j.id = q.join_id WHERE q.id = ? AND j.student_id = ?").bind(String(body.id), who.id).first();
      return q ? { changes: [db.prepare("DELETE FROM questions WHERE id = ?").bind(q.id)], log: { about: `question:${q.id}` } } : GONE;
    },
  },
  "my-questions": {
    may: "learn", fromApp: true,
    run: async ({ who, db }) => ({ body: { questions: await rows(db.prepare("SELECT q.id, q.join_id AS \"join\", p.name AS teacher, q.verse, q.word, q.asks, q.answer, q.seen_at FROM questions q JOIN joins j ON j.id = q.join_id JOIN people p ON p.id = j.teacher_id WHERE j.student_id = ? ORDER BY q.asked_at, q.id").bind(who.id)) } }),
  },
  "saw-answer": {
    may: "learn", fromApp: true, change: true,
    async run({ who, db, body, now }) {
      const q = await db.prepare("SELECT q.id FROM questions q JOIN joins j ON j.id = q.join_id WHERE q.id = ? AND j.student_id = ? AND q.answer IS NOT NULL").bind(String(body.id), who.id).first();
      return q ? { changes: [db.prepare("UPDATE questions SET seen_at = ? WHERE id = ?").bind(now, q.id)], log: { about: `question:${q.id}` } } : GONE;
    },
  },
  ...named("student", forEitherSide("learn", true, "student_id", "teacher_id")),

  /* ---- The teacher ---- */

  "my-page": {
    may: "teach",
    async run({ who, db }) {
      const me = await db.prepare("SELECT stated, code, approved_at FROM teachers WHERE person_id = ?").bind(who.id).first();
      const students = await rows(db.prepare("SELECT j.id AS \"join\", p.name, j.asked_at, j.accepted_at, s.sent_at, (SELECT COUNT(*) FROM questions q WHERE q.join_id = j.id AND q.answer IS NULL) AS waiting FROM joins j JOIN people p ON p.id = j.student_id LEFT JOIN shared s ON s.join_id = j.id WHERE j.teacher_id = ? AND j.ended_at IS NULL AND p.status = 'active' ORDER BY p.name, j.id").bind(who.id));
      return { body: { name: who.name, me, students } };
    },
  },
  apply: {
    may: "apply", change: true,
    async run({ who, db, body }) {
      const stated = line(body.stated);
      if (!stated) return refuse(400, "Say what you teach, and where.");
      if (await db.prepare("SELECT 1 FROM teachers WHERE person_id = ?").bind(who.id).first()) return refuse(409, "You have already applied.");
      return { changes: [db.prepare("INSERT INTO teachers (person_id, stated) VALUES (?, ?)").bind(who.id, stated)], log: { about: `person:${who.id}` } };
    },
  },
  accept: {
    may: "teach", change: true,
    async run({ who, db, body, now }) {
      const join = await db.prepare("SELECT j.id FROM joins j JOIN teachers t ON t.person_id = j.teacher_id WHERE j.id = ? AND j.teacher_id = ? AND j.ended_at IS NULL AND j.accepted_at IS NULL AND t.approved_at IS NOT NULL").bind(String(body.join), who.id).first();
      return join ? { changes: [db.prepare("UPDATE joins SET accepted_at = ? WHERE id = ?").bind(now, join.id)], log: { about: `join:${join.id}` } } : GONE;
    },
  },
  student: {
    may: "teach", asks: true,
    async run({ who, db, body }) {
      const join = await openJoin(db, "teacher_id", who, body.join);
      if (!join) return GONE;
      const s = await db.prepare("SELECT p.name, s.copy, s.sent_at FROM people p LEFT JOIN shared s ON s.join_id = ? WHERE p.id = ?").bind(join.id, join.student_id).first();
      const questions = await rows(db.prepare("SELECT id, verse, word, asks, answer FROM questions WHERE join_id = ? ORDER BY asked_at, id").bind(join.id));
      return { body: { name: s.name, sent_at: s.sent_at, copy: s.copy ? JSON.parse(s.copy) : null, questions } };
    },
  },
  /** Verses two or more of my students have a mistake on. Never who. */
  "mistakes-in-common": {
    may: "teach",
    async run({ who, db }) {
      const copies = await rows(db.prepare("SELECT s.copy FROM shared s JOIN joins j ON j.id = s.join_id JOIN people p ON p.id = j.student_id WHERE j.teacher_id = ? AND j.ended_at IS NULL AND p.status = 'active'").bind(who.id));
      const students = new Map();
      for (const { copy } of copies) for (const v of new Set((JSON.parse(copy).mistakes ?? []).map((m) => m.verse))) students.set(v, (students.get(v) ?? 0) + 1);
      return { body: { verses: [...students].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 50).map(([verse, n]) => ({ verse, students: n })) } };
    },
  },
  answer: {
    may: "teach", change: true,
    async run({ who, db, body, now }) {
      const q = await db.prepare("SELECT id, join_id FROM questions WHERE id = ?").bind(String(body.id)).first();
      if (!q || !(await openJoin(db, "teacher_id", who, q.join_id))) return GONE;
      const answer = line(body.answer, Infinity);
      if (!answer) return refuse(400, "Write an answer.");
      if (answer.length > MOST_ANSWERED) return tooLong(MOST_ANSWERED);
      if (hasContact(answer)) return NO_CONTACT;
      return { changes: [db.prepare("UPDATE questions SET answer = ?, answered_at = ?, seen_at = NULL WHERE id = ?").bind(answer, now, q.id)], log: { about: `question:${q.id}` } };
    },
  },
  ...named("teacher", forEitherSide("teach", false, "teacher_id", "student_id")),

  /* ---- The admin. Sees teachers and reports, never a student's copy. ---- */

  "to-decide": {
    may: "run-teachers",
    run: async ({ db }) => ({
      body: {
        teachers: await rows(db.prepare("SELECT p.id, p.name, p.status, t.stated, t.approved_at FROM teachers t JOIN people p ON p.id = t.person_id ORDER BY t.approved_at IS NOT NULL, p.name, p.id")),
        reports: await rows(db.prepare("SELECT r.id, b.name AS \"by\", a.name AS about, a.role, r.reason, r.words, r.at FROM reports r JOIN people b ON b.id = r.by_id JOIN people a ON a.id = r.about_id WHERE r.closed_at IS NULL ORDER BY r.at")),
      },
    }),
  },
  "approve-teacher": {
    may: "run-teachers", change: true,
    async run({ who, db, body, now }) {
      const t = await db.prepare("SELECT person_id FROM teachers WHERE person_id = ? AND approved_at IS NULL").bind(String(body.person)).first();
      if (!t) return GONE;
      return { changes: [db.prepare("UPDATE teachers SET approved_by = ?, approved_at = ?, code = ? WHERE person_id = ?").bind(who.id, now, random(8), t.person_id)], log: { about: `person:${t.person_id}` } };
    },
  },
  /** Ends every join the teacher has, so their students' copies go at once. */
  "end-teacher": {
    may: "run-teachers", change: true,
    async run({ db, body, now }) {
      const t = await db.prepare("SELECT t.person_id FROM teachers t JOIN people p ON p.id = t.person_id WHERE t.person_id = ? AND p.status <> 'ended'").bind(String(body.person)).first();
      if (!t) return GONE;
      const joins = await rows(db.prepare("SELECT id FROM joins WHERE teacher_id = ? AND ended_at IS NULL").bind(t.person_id));
      return { changes: [...joins.flatMap((j) => ending(db, j.id, now)), db.prepare("UPDATE people SET status = 'ended' WHERE id = ?").bind(t.person_id)], log: { about: `person:${t.person_id}`, detail: { joins: joins.length } } };
    },
  },
  "close-report": {
    may: "run-teachers", change: true,
    async run({ db, body, now }) {
      const r = await db.prepare("SELECT id FROM reports WHERE id = ? AND closed_at IS NULL").bind(String(body.id)).first();
      return r ? { changes: [db.prepare("UPDATE reports SET closed_at = ?, words = NULL WHERE id = ?").bind(now, r.id)], log: { about: `report:${r.id}` } } : GONE;
    },
  },
};

const NO_CODE = refuse(404, "No registered teacher has that code. Check it with your teacher.");
const byCode = (db, code) => db.prepare("SELECT p.id, p.name, t.stated FROM teachers t JOIN people p ON p.id = t.person_id WHERE t.code = ? AND p.status = 'active'").bind(line(code, 20).toLowerCase()).first();
const count = (copy) => ({ mistakes: copy.mistakes?.length ?? 0, jumps: copy.jumps?.length ?? 0, notes: (copy.mistakes ?? []).filter((m) => m.note).length });
