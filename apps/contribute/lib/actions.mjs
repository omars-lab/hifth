// What people can do on contribute.hifth.app. The base's door (packages/site-kit) has already
// asked who they are and whether their role may; each action here asks trust.mjs the rest, and
// hands back its changes with a log line. The log holds ids and codes, never anyone's words.

import { fingerprint } from "@hifth/core";
import { checkReferences } from "@hifth/core/references-check";
import { refuse } from "@hifth/site-kit";
import { HOW_OBTAINED, SETTINGS, linked, lookAgain, mayCheck, mayEndRole, mayMakeTrusted, mayVouch, reviewDue } from "./trust.mjs";

const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";
/** "r-" and 8 random letters or digits: an id never says who or what it is for. */
export const newId = (kind) => `${kind}-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => LETTERS[n % LETTERS.length]).join("")}`;
const day = (at) => new Date(at * 1000).toISOString().slice(0, 10);
const rows = async (statement) => (await statement.all()).results;
const line = (value, most = 1000) => (typeof value === "string" && value.trim() && value.trim().length <= most ? value.trim() : null);
const STATES_SHOWN = { waiting: "waiting", returned: "returned", checked: "checked", rechecking: "being checked again", withdrawn: "withdrawn" };

/** Who vouched for whom, and who declared a tie: what "linked" is worked out from. */
export async function linksIn(db) {
  return {
    vouches: await rows(db.prepare(`SELECT v.by_id AS "by", a.person_id AS "for" FROM vouches v JOIN applications a ON a.id = v.application_id WHERE a.person_id IS NOT NULL`)),
    ties: await rows(db.prepare("SELECT a_id AS a, b_id AS b, at FROM ties")),
  };
}

/** An admin or an adviser stands as such; a contributor stands as new or trusted. */
async function standingOf(db, who) {
  if (who.role !== "contributor") return { id: who.id, standing: who.role, agreed: true, vouchingPaused: false };
  const row = await db.prepare("SELECT standing, agreed_at, vouching_paused FROM contributors WHERE person_id = ?").bind(who.id).first();
  return { id: who.id, standing: row?.standing ?? "new", agreed: !!row?.agreed_at, vouchingPaused: !!row?.vouching_paused };
}
const NOT_YET = refuse(403, "This opens once you are trusted.");
const RULES_FIRST = refuse(409, "Read and accept the rules first, on your profile page.");

const works = async (db) => (await rows(db.prepare("SELECT record FROM works ORDER BY id"))).map((w) => JSON.parse(w.record));

/** How a contributor got it, as the app's own record says it. A teller's name is never carried over. */
function chainOf(giver, how, via) {
  if (how === "from-another-work") return [{ by: giver, way: "index", via }];
  if (how === "a-tool-suggested-it") return [{ by: giver, way: "tool", via }];
  if (how === "told-by-someone") return [{ by: giver, way: "person" }];
  return [{ by: giver, way: "opened", via }];
}

/** The checks of many references, in one question: the online database allows few in one visit. */
async function checksOf(db, where, ...values) {
  const all = await rows(db.prepare(`SELECT c.* FROM checks c JOIN verse_references r ON r.id = c.reference_id WHERE ${where} ORDER BY c.at, c.id`).bind(...values));
  return Map.groupBy(all, (c) => c.reference_id);
}
async function fullRecord(db, row, checks) {
  checks ??= (await checksOf(db, "r.id = ?", row.id)).get(row.id) ?? [];
  return {
    ...JSON.parse(row.record),
    id: row.id,
    added: { on: day(row.given_at), chain: chainOf(row.giver_id, row.how, row.via) },
    checks: checks.map((c) => ({ by: c.by_id, on: day(c.at), saw: c.saw, seen: c.seen, verdict: c.verdict, ...(c.reason ? { reason: c.reason } : {}), ...(c.none_fits ? { noneFits: true } : {}) })),
  };
}

const PERSON = (id, at) => ({ id, name: "someone", since: day(at), status: "active" });
/** The faults in one reference and its work, by the app's own rules. */
async function faultsIn(db, reference, now, extraWorks = []) {
  const people = [...new Set([...reference.added.chain, ...reference.checks].map((x) => x.by))].map((id) => PERSON(id, now));
  const faults = await checkReferences({ works: [...(await works(db)), ...extraWorks], references: [reference], contributors: people, imports: [] }, { today: day(now) });
  return [...new Set(faults.map((f) => f.say))];
}

/** Which wording of a reference someone has in front of them, so a check is never of another. */
async function versionOf(row) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(row.record));
  return Array.from(new Uint8Array(hash).slice(0, 8), (n) => n.toString(16).padStart(2, "0")).join("");
}

/** The references still live on these verses, as the app's rules read them. */
const liveOn = async (db, verses) =>
  (await rows(
    db.prepare(`SELECT r.* FROM verse_references r WHERE r.verse IN (SELECT value FROM json_each(?)) AND r.state <> 'withdrawn'
      AND (r.state <> 'returned' OR EXISTS (SELECT 1 FROM checks c WHERE c.reference_id = r.id AND c.verdict = 'confirmed'))`).bind(JSON.stringify(verses)),
  )).map((r) => ({ ...JSON.parse(r.record), id: r.id, added: { on: day(r.given_at), chain: chainOf(r.giver_id, r.how, r.via) }, checks: [] }));

/** Whether a reference that is still live already says the same: the app's own rule 47. */
async function alreadyGiven(db, reference, now) {
  const others = (await liveOn(db, [reference.verse])).filter((r) => r.work === reference.work && r.id !== reference.id);
  if (others.length === 0) return false;
  const faults = await checkReferences({ works: await works(db), references: [...others, reference], contributors: [], imports: [] }, { today: day(now) });
  return faults.some((f) => f.rule === 47 && f.where === `reference ${reference.id}`);
}

const FIELDS = ["verse", "through", "work", "relation", "at", "note", "noteAr"];
/** Reads a sent reference: only its own fields, so nobody can send their own checks or credit. */
async function readReference(db, who, body, now, id) {
  const sent = body.reference;
  if (!sent || typeof sent !== "object") return refuse(400, "Fill in the reference.");
  if (!Object.hasOwn(HOW_OBTAINED, body.how ?? "")) return refuse(400, "Say how you got it.");
  const via = line(body.via, 200);
  if (!via) return refuse(400, HOW_OBTAINED[body.how].names ? "Name where it came from." : "Say which printing, recording or address you opened.");
  const record = Object.fromEntries(FIELDS.filter((f) => sent[f] !== undefined).map((f) => [f, sent[f]]));
  const work = body.newWork && typeof body.newWork === "object" ? body.newWork : null;
  if (work && (await db.prepare("SELECT 1 FROM works WHERE id = ?").bind(String(work.id)).first())) return refuse(409, "That work is already here. Choose it from the list.");
  const reference = { ...record, id, added: { on: day(now), chain: chainOf(who.id, body.how, via) }, checks: [] };
  const faults = await faultsIn(db, reference, now, work ? [work] : []);
  if (faults.length) return refuse(422, faults.join(" "));
  if (await alreadyGiven(db, reference, now)) return refuse(409, "Someone has already given this one, with the same pages. Nothing more is needed.");
  return { record, how: body.how, via, work };
}
/** At most this many rows of a sheet at once: each one is a person's evening of checking. */
export const MOST_ROWS = 100;

/**
 * Reads the rows of a sheet: one answer per row, what is wrong with it or nothing. Every row is a
 * reference of its own, by the same rules as one typed in, and is checked by a person like any other.
 */
async function readSheet(db, who, body, now) {
  if (!Array.isArray(body.rows) || body.rows.length === 0) return refuse(400, "Send at least one row.");
  if (body.rows.length > MOST_ROWS) return refuse(413, `Send at most ${MOST_ROWS} rows at once.`);
  if (!Object.hasOwn(HOW_OBTAINED, body.how ?? "")) return refuse(400, "Say how you got them.");
  const via = line(body.via, 200);
  if (!via) return refuse(400, "Say where they came from.");
  const read = body.rows.map((sent) => ({
    id: newId("r"),
    record: Object.fromEntries(FIELDS.filter((f) => sent?.[f] !== undefined).map((f) => [f, sent[f]])),
  }));
  const known = await works(db);
  // Those already here come first, so a row that says the same as one of them is the one named.
  const others = await liveOn(db, read.map((r) => r.record.verse).filter((v) => typeof v === "string"));
  const faults = await checkReferences(
    { works: known, references: [...others, ...read.map((r) => ({ ...r.record, id: r.id, added: { on: day(now), chain: chainOf(who.id, body.how, via) }, checks: [] }))], contributors: [PERSON(who.id, now)], imports: [] },
    { today: day(now) },
  );
  for (const r of read) {
    const mine = faults.filter((f) => f.where === `reference ${r.id}`);
    // Rule 47 in our own words, because the app's name record ids, which nobody here has seen.
    const twin = mine.find((f) => f.rule === 47);
    const inSheet = twin && read.some((o) => o !== r && twin.say.includes(` ${o.id}.`));
    r.wrong = inSheet ? "Another row of this sheet gives the same place. Keep one, with the note you want." : twin ? "This place is here already." : [...new Set(mine.map((f) => f.say))].join(" ");
  }
  return { read, how: body.how, via };
}

const addWork = (db, work, who, now) => (work ? [db.prepare("INSERT INTO works (id, record, added_by, at) VALUES (?, ?, ?, ?)").bind(work.id, JSON.stringify(work), who.id, now)] : []);

/**
 * The review that is now due for a person, as a change to make; none if one is open already or
 * nothing calls for it. `extra` is what this very action adds, which the tables don't hold yet.
 */
async function reviewNow(db, person, now, { report, error } = {}) {
  // Someone whose role is over can't answer, and there is nothing left to decide about them.
  if ((await db.prepare("SELECT status FROM people WHERE id = ?").bind(person).first("status")) !== "active") return null;
  if (await db.prepare("SELECT 1 FROM reviews WHERE person_id = ? AND closed_at IS NULL").bind(person).first()) return null;
  // What an earlier review already looked at doesn't open another.
  const since = (await db.prepare("SELECT MAX(closed_at) AS at FROM reviews WHERE person_id = ?").bind(person).first("at")) ?? 0;
  const reports = await rows(db.prepare(`SELECT p.by_id AS "by", p.reference_id AS reference, p.reason, p.at, p.found, p.invention FROM reports p JOIN verse_references r ON r.id = p.reference_id WHERE r.giver_id = ? AND p.at > ?`).bind(person, since));
  const errors = await rows(db.prepare("SELECT c.reference_id AS reference, c.serious, c.at FROM checks c JOIN verse_references r ON r.id = c.reference_id WHERE r.giver_id = ? AND c.verdict = 'disputed' AND c.at > ?").bind(person, since));
  const because = reviewDue(
    {
      person,
      now,
      reports: [...reports, ...(report ? [report] : [])].map((r) => ({ ...r, from: "contributor", proof: r.invention ? "invention" : null })),
      errors: [...errors, ...(error ? [error] : [])],
    },
    await linksIn(db),
  );
  if (because.length === 0) return null;
  const id = newId("v");
  return { id, change: db.prepare("INSERT INTO reviews (id, person_id, because, opened_at) VALUES (?, ?, ?, ?)").bind(id, person, because.join("; "), now) };
}

const openReview = (db, id) => db.prepare("SELECT * FROM reviews WHERE id = ? AND closed_at IS NULL").bind(String(id)).first();
const NO_REVIEW = refuse(404, "There is no open review with that number.");

/**
 * The links that count for a review. A tie the person declared after it opened is left out, or
 * they could tie themselves to everyone who decides and nobody would be left.
 */
const linksFor = (review, links) => ({ ...links, ties: links.ties.filter((t) => !(t.a === review.person_id && t.at >= review.opened_at)) });
/** Nobody decides on someone they are linked to, or let in. */
const freeToDecide = (who, review, invitedBy, links) => who.id !== review.person_id && who.id !== invitedBy && !linked(who.id, review.person_id, linksFor(review, links));
async function mayDecideOn(db, who, review) {
  const invitedBy = await db.prepare("SELECT invited_by FROM contributors WHERE person_id = ?").bind(review.person_id).first("invited_by");
  return freeToDecide(who, review, invitedBy, await linksIn(db));
}
/** Whether any report in this review says the reference was made up on purpose. */
const claimsInvention = async (db, review) =>
  !!(await db.prepare("SELECT 1 FROM reports p JOIN verse_references r ON r.id = p.reference_id WHERE r.giver_id = ? AND p.invention = 1 AND p.at > COALESCE((SELECT MAX(closed_at) FROM reviews WHERE person_id = ?), 0)").bind(review.person_id, review.person_id).first());

/** New work waits while its giver's review holds it: the same words for the list and for a check. */
const HELD = "r.state = 'waiting' AND EXISTS (SELECT 1 FROM reviews v WHERE v.person_id = r.giver_id AND v.closed_at IS NULL AND v.held_at IS NOT NULL)";
/** For those being checked again: who reported each and who confirmed it before. */
async function questionsOn(db) {
  const all = await rows(
    db.prepare(`SELECT p.reference_id AS reference, p.by_id AS "by" FROM reports p JOIN verse_references r ON r.id = p.reference_id WHERE r.state = 'rechecking' AND p.found IS NULL
      UNION SELECT c.reference_id, c.by_id FROM checks c JOIN verse_references r ON r.id = c.reference_id WHERE r.state = 'rechecking' AND c.verdict = 'confirmed'`),
  );
  return (id) => all.filter((q) => q.reference === id).map((q) => q.by);
}
const STEP_ASIDE = refuse(403, "You are linked to this person or let them in, so someone else has to decide.");

export const actions = {
  me: {
    may: "see-own",
    async run({ who, db, may, now }) {
      const details = await db.prepare("SELECT subject, standing, stated, confirmed, link, show_name, agreed_at FROM contributors WHERE person_id = ?").bind(who.id).first();
      const review = await db.prepare("SELECT id, because, opened_at, told_at, held_at, held_because, answer FROM reviews WHERE person_id = ? AND closed_at IS NULL").bind(who.id).first();
      // Told what was said and about which reference; never by whom.
      const said = review ? await rows(db.prepare("SELECT p.reference_id AS reference, p.reason FROM reports p JOIN verse_references r ON r.id = p.reference_id WHERE r.giver_id = ? ORDER BY p.at").bind(who.id)) : [];
      return {
        body: {
          id: who.id, name: who.name, role: who.role, details,
          review: review && { ...review, said, answerBy: (review.told_at ?? now) + SETTINGS.timeToAnswer },
          may: ["give", "report", "comment", "vouch", "check", "agree", "run-people", "run-works"].filter((a) => may(a)),
        },
      };
    },
  },

  "accept-rules": {
    may: "see-own", change: true,
    async run({ who, db, body, now }) {
      const stated = line(body.stated);
      if (!stated) return refuse(400, "Say what you studied, and with whom.");
      if (body.agree !== true) return refuse(400, "Tick the box to accept the rules.");
      const link = body.link ? line(body.link, 300) : null;
      if (link && !/^https:\/\/\S+$/.test(link)) return refuse(400, "Your link must start with https://.");
      if (who.role !== "contributor") return refuse(409, "Only contributors have a profile here.");
      // The app's own rules for a public record, here, or one profile would stop everyone's work.
      const faults = await checkReferences({ works: [], references: [], contributors: [{ ...PERSON(who.id, now), name: who.name, ...(link ? { link } : {}) }], imports: [] }, { today: day(now) });
      if (faults.length) return refuse(422, faults.map((f) => f.say).join(" "));
      return {
        changes: [db.prepare("UPDATE contributors SET stated = ?, link = ?, show_name = ?, agreed_at = COALESCE(agreed_at, ?) WHERE person_id = ?").bind(stated, link, body.showName === true ? 1 : 0, now, who.id)],
        log: { about: `person:${who.id}`, detail: { showName: body.showName === true } },
      };
    },
  },

  works: { may: "give", run: async ({ db }) => ({ body: { works: await works(db) } }) },

  "my-references": {
    may: "give",
    async run({ who, db }) {
      const mine = await rows(db.prepare("SELECT * FROM verse_references WHERE giver_id = ? ORDER BY given_at DESC, id").bind(who.id));
      const disputes = await checksOf(db, "r.giver_id = ? AND c.verdict = 'disputed'", who.id);
      const list = mine.map((r) => {
        const last = disputes.get(r.id)?.at(-1).reason;
        return { id: r.id, ...JSON.parse(r.record), how: r.how, via: r.via, state: STATES_SHOWN[r.state], ...(["returned", "withdrawn"].includes(r.state) && last ? { reason: last } : {}) };
      });
      return { body: { references: list } };
    },
  },

  give: {
    may: "give", change: true,
    async run({ who, db, body, now }) {
      if (!(await standingOf(db, who)).agreed) return RULES_FIRST;
      const id = newId("r");
      const read = await readReference(db, who, body, now, id);
      if (read.refused) return read;
      return {
        changes: [
          ...addWork(db, read.work, who, now),
          db.prepare("INSERT INTO verse_references (id, giver_id, work_id, verse, record, how, via, given_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(id, who.id, read.record.work, read.record.verse, JSON.stringify(read.record), read.how, read.via, now),
        ],
        log: { about: `reference:${id}`, detail: { how: read.how } },
        body: { id },
      };
    },
  },

  /** Before anything is kept: which rows of a sheet are right, and what is wrong with the others. */
  "look-over": {
    may: "give", asks: true,
    async run({ who, db, body, now }) {
      if (!(await standingOf(db, who)).agreed) return RULES_FIRST;
      const sheet = await readSheet(db, who, body, now);
      return sheet.refused ? sheet : { body: { wrong: sheet.read.map((r) => r.wrong || null) } };
    },
  },

  /** All of them or none, so nobody has to work out which half of a sheet went in. */
  "give-many": {
    may: "give", change: true,
    async run({ who, db, body, now }) {
      if (!(await standingOf(db, who)).agreed) return RULES_FIRST;
      const sheet = await readSheet(db, who, body, now);
      if (sheet.refused) return sheet;
      const bad = sheet.read.findIndex((r) => r.wrong);
      if (bad !== -1) return refuse(422, `Nothing was kept. The first wrong one is number ${bad + 1}: ${sheet.read[bad].wrong}`);
      return {
        changes: sheet.read.map((r) => db.prepare("INSERT INTO verse_references (id, giver_id, work_id, verse, record, how, via, given_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(r.id, who.id, r.record.work, r.record.verse, JSON.stringify(r.record), sheet.how, sheet.via, now)),
        log: { about: `person:${who.id}`, detail: { how: sheet.how, references: sheet.read.map((r) => r.id) } },
        body: { given: sheet.read.length },
      };
    },
  },

  mend: {
    may: "give", change: true,
    async run({ who, db, body, now }) {
      const row = await db.prepare("SELECT * FROM verse_references WHERE id = ? AND giver_id = ?").bind(String(body.id), who.id).first();
      if (!row) return refuse(404, "That is not one of yours.");
      if (!["returned", "withdrawn"].includes(row.state)) return refuse(409, "Only one that was sent back can be mended.");
      const read = await readReference(db, who, body, now, row.id);
      if (read.refused) return read;
      return {
        changes: [
          ...addWork(db, read.work, who, now),
          db.prepare("UPDATE verse_references SET record = ?, work_id = ?, verse = ?, how = ?, via = ?, state = 'waiting' WHERE id = ?").bind(JSON.stringify(read.record), read.record.work, read.record.verse, read.how, read.via, row.id),
        ],
        // The record as it was, so the change can be dated and followed.
        log: { about: `reference:${row.id}`, detail: { was: await fingerprint(await fullRecord(db, row), row.via) } },
      };
    },
  },

  "to-check": {
    may: "check",
    async run({ who, db }) {
      const checker = await standingOf(db, who);
      const links = await linksIn(db);
      const waiting = await rows(
        db.prepare(`SELECT r.*, c.invited_by FROM verse_references r LEFT JOIN contributors c ON c.person_id = r.giver_id
          WHERE r.state IN ('waiting', 'rechecking') AND NOT (${HELD})
          ORDER BY r.state = 'waiting', r.given_at, r.id`),
      );
      const questions = await questionsOn(db);
      // The giver's name is not sent, not even as an id.
      const mine = waiting.filter((r) => mayCheck({ checker, giver: r.giver_id, invitedBy: r.invited_by, questions: questions(r.id) }, links).ok);
      const list = await Promise.all(mine.map(async (r) => ({ id: r.id, ...JSON.parse(r.record), version: await versionOf(r), again: r.state === "rechecking" })));
      return { body: { references: list, works: await works(db) } };
    },
  },

  check: {
    may: "check", change: true,
    async run({ who, db, body, now }) {
      const row = await db.prepare(`SELECT r.*, c.invited_by, (${HELD}) AS held FROM verse_references r LEFT JOIN contributors c ON c.person_id = r.giver_id WHERE r.id = ?`).bind(String(body.id)).first();
      if (!row || !["waiting", "rechecking"].includes(row.state)) return refuse(404, "That one is not waiting to be checked.");
      const allowed = mayCheck({ checker: await standingOf(db, who), giver: row.giver_id, invitedBy: row.invited_by, questions: (await questionsOn(db))(row.id) }, await linksIn(db));
      if (!allowed.ok) return refuse(403, allowed.say);
      if (row.held) return refuse(409, "This one has to wait. Open the Check page again for the next.");
      if (body.version !== (await versionOf(row))) return refuse(409, "This one was changed after you opened it. Open the Check page again and look at it as it is now.");
      const saw = line(body.saw, 300);
      if (!saw) return refuse(400, "Say which copy you opened.");
      if (!["confirmed", "disputed"].includes(body.verdict)) return refuse(400, "Say whether the pages match.");
      const right = body.verdict === "confirmed";
      const reason = line(body.reason, 200);
      if (!right && !reason) return refuse(400, "Say in one line what is wrong.");
      const record = await fullRecord(db, row);
      const seen = await fingerprint(record, saw);
      const check = { by: who.id, on: day(now), saw, seen, verdict: body.verdict, ...(reason ? { reason } : {}), ...(body.noneFits === true ? { noneFits: true } : {}) };
      const faults = await faultsIn(db, { ...record, checks: [check] }, now);
      if (faults.length) return refuse(422, faults.join(" "));
      const serious = !right && body.serious === true;
      const id = newId("k");
      const again = row.state === "rechecking";
      const review = serious ? await reviewNow(db, row.giver_id, now, { error: { reference: row.id, serious: 1, at: now } }) : null;
      return {
        changes: [
          db.prepare("INSERT INTO checks (id, reference_id, by_id, saw, seen, verdict, reason, none_fits, serious, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(id, row.id, who.id, saw, seen, body.verdict, reason, body.noneFits === true ? 1 : 0, serious ? 1 : 0, now),
          db.prepare("UPDATE verse_references SET state = ? WHERE id = ?").bind(right ? "checked" : again ? "withdrawn" : "returned", row.id),
          // The pages settle the reports that asked for this check.
          ...(again ? [db.prepare("UPDATE reports SET found = ? WHERE reference_id = ? AND found IS NULL").bind(right ? "wrong" : "right", row.id)] : []),
          ...(review ? [review.change] : []),
        ],
        log: { about: `reference:${row.id}`, detail: { check: id, verdict: body.verdict, serious, ...(review ? { review: review.id } : {}) } },
      };
    },
  },

  report: {
    may: "report", change: true,
    async run({ who, db, body, now }) {
      if (!(await standingOf(db, who)).agreed) return RULES_FIRST;
      const row = await db.prepare("SELECT id, giver_id, state FROM verse_references WHERE id = ?").bind(String(body.id)).first();
      if (!row || !["checked", "rechecking"].includes(row.state)) return refuse(404, "Only a reference that readers can see is reported.");
      if (row.giver_id === who.id) return refuse(409, "This one is yours. Ask an admin to withdraw it.");
      const reason = line(body.reason);
      if (!reason) return refuse(400, "Say what is wrong and how to check it.");
      if (!["opened-the-pages", "was-told", "sees-a-pattern"].includes(body.basis)) return refuse(400, "Did you open the pages, were you told, or do you see a pattern?");
      if (await db.prepare("SELECT 1 FROM reports WHERE reference_id = ? AND by_id = ? AND found IS NULL").bind(row.id, who.id).first()) return refuse(409, "You have already reported this one.");
      const id = newId("p");
      const invention = body.invention === true ? 1 : 0;
      const review = await reviewNow(db, row.giver_id, now, { report: { by: who.id, reference: row.id, reason, at: now, found: null, invention } });
      return {
        changes: [
          db.prepare("INSERT INTO reports (id, reference_id, by_id, reason, basis, invention, at) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(id, row.id, who.id, reason, body.basis, invention, now),
          db.prepare("UPDATE verse_references SET state = 'rechecking' WHERE id = ?").bind(row.id),
          ...(review ? [review.change] : []),
        ],
        log: { about: `reference:${row.id}`, detail: { report: id, ...(review ? { review: review.id } : {}) } },
        body: { say: "Thank you. Someone will open the pages again." },
      };
    },
  },

  /** What readers can see now, to look through and report. Who gave each is not sent. */
  "for-readers": {
    may: "report",
    async run({ who, db }) {
      const list = await rows(db.prepare("SELECT id, record, giver_id FROM verse_references WHERE state = 'checked' ORDER BY id"));
      return { body: { references: list.map((r) => ({ id: r.id, ...JSON.parse(r.record), mine: r.giver_id === who.id })), works: await works(db) } };
    },
  },

  /** Colleagues, by what they say of their own training. Only someone trusted looks and comments. */
  colleagues: {
    may: "comment",
    async run({ who, db }) {
      if ((await standingOf(db, who)).standing === "new") return NOT_YET;
      return { body: { people: await rows(db.prepare("SELECT p.id, p.name, c.subject, c.stated FROM people p JOIN contributors c ON c.person_id = p.id WHERE p.status = 'active' AND c.agreed_at IS NOT NULL AND p.id <> ? ORDER BY p.name, p.id").bind(who.id)) } };
    },
  },
  comment: {
    may: "comment", change: true,
    async run({ who, db, body, now }) {
      if ((await standingOf(db, who)).standing === "new") return NOT_YET;
      const says = line(body.says);
      if (!says) return refuse(400, "Write what you know, and how you know it.");
      const person = await db.prepare("SELECT person_id FROM contributors WHERE person_id = ?").bind(String(body.person)).first("person_id");
      if (!person || person === who.id) return refuse(404, "Choose a colleague from the list.");
      const id = newId("m");
      return { changes: [db.prepare("INSERT INTO comments (id, person_id, by_id, says, at) VALUES (?, ?, ?, ?, ?)").bind(id, person, who.id, says, now)], log: { about: `person:${person}`, detail: { comment: id } } };
    },
  },

  vouch: {
    may: "vouch", change: true,
    async run({ who, db, body, now }) {
      const email = line(body.email, 254)?.toLowerCase();
      const [name, subject, says] = [line(body.name, 120), line(body.subject, 120), line(body.says)];
      if (!email?.includes("@") || !name || !subject || !says) return refuse(400, "Give their name, their email, the subject, and how you know them.");
      if (!["taught-them", "worked-with-them", "know-their-work"].includes(body.basis)) return refuse(400, "Say whether you taught them, worked with them, or know their published work.");
      const known = await db.prepare("SELECT id FROM people WHERE email = ?").bind(email).first("id");
      const allowed = mayVouch({ voucher: await standingOf(db, who), person: known ?? null });
      if (!allowed.ok) return refuse(403, allowed.say);
      if (known) return refuse(409, "They are already here.");
      const open = await db.prepare("SELECT id FROM applications WHERE email = ? AND answer IS NULL").bind(email).first("id");
      if (open && (await db.prepare("SELECT 1 FROM vouches WHERE application_id = ? AND by_id = ?").bind(open, who.id).first())) return refuse(409, "You have already vouched for them.");
      const id = open ?? newId("a");
      return {
        changes: [
          ...(open ? [] : [db.prepare("INSERT INTO applications (id, name, email, subject, opened_at) VALUES (?, ?, ?, ?, ?)").bind(id, name, email, subject, now)]),
          db.prepare("INSERT INTO vouches (application_id, by_id, basis, says, at) VALUES (?, ?, ?, ?, ?)").bind(id, who.id, body.basis, says, now),
        ],
        log: { about: `application:${id}`, detail: { basis: body.basis } },
        body: { say: "Thank you. An admin will decide." },
      };
    },
  },

  "declare-tie": {
    may: "see-own", change: true,
    async run({ who, db, body, now }) {
      const other = await db.prepare("SELECT id FROM people WHERE id = ?").bind(String(body.person)).first("id");
      if (!other || other === who.id) return refuse(404, "Choose the person from the list.");
      return { changes: [db.prepare("INSERT OR IGNORE INTO ties (a_id, b_id, at) VALUES (?, ?, ?)").bind(who.id, other, now)], log: { about: `person:${who.id}`, detail: { tie: other } } };
    },
  },
  /** A tie declared by mistake, or to keep someone from deciding. Only someone outside it takes it away. */
  "remove-tie": {
    may: "run-people", change: true,
    async run({ who, db, body }) {
      const [a, b] = [String(body.a), String(body.b)];
      if (!line(body.reason)) return refuse(400, "Write down why.");
      if ([a, b].includes(who.id)) return refuse(403, "This tie is your own, so another admin has to take it away.");
      if (!(await db.prepare("SELECT 1 FROM ties WHERE a_id = ? AND b_id = ?").bind(a, b).first())) return refuse(404, "There is no such tie.");
      return { changes: [db.prepare("DELETE FROM ties WHERE a_id = ? AND b_id = ?").bind(a, b)], log: { about: `person:${a}`, detail: { tieRemoved: b } } };
    },
  },
  names: { may: "see-own", run: async ({ db }) => ({ body: { people: await rows(db.prepare("SELECT id, name FROM people WHERE status = 'active' ORDER BY name, id")) } }) },

  people: {
    may: "run-people",
    async run({ db }) {
      return {
        body: {
          people: await rows(db.prepare(`SELECT p.id, p.name, p.role, p.status, c.subject, c.standing, c.stated, c.confirmed, c.invited_by, c.agreed_at, c.vouching_paused,
            (SELECT COUNT(*) FROM verse_references r WHERE r.giver_id = p.id) AS given, (SELECT COUNT(*) FROM verse_references r WHERE r.giver_id = p.id AND r.state = 'checked') AS checked
            FROM people p LEFT JOIN contributors c ON c.person_id = p.id ORDER BY p.name, p.id`)),
          applications: await rows(db.prepare("SELECT id, name, email, subject, opened_at FROM applications WHERE answer IS NULL ORDER BY opened_at")),
          vouches: await rows(db.prepare(`SELECT v.application_id AS application, a.person_id AS person, v.by_id AS "by", v.basis, v.says FROM vouches v JOIN applications a ON a.id = v.application_id ORDER BY v.at`)),
          ties: await rows(db.prepare("SELECT a_id AS a, b_id AS b FROM ties ORDER BY at")),
          comments: await rows(db.prepare('SELECT person_id AS person, by_id AS "by", says FROM comments ORDER BY at')),
        },
      };
    },
  },

  /** An admin's own invitation: how the first contributors come in, with no voucher. */
  invite: {
    may: "run-people", change: true,
    async run({ who, db, body, now }) {
      const email = line(body.email, 254)?.toLowerCase();
      const [name, subject, reason] = [line(body.name, 120), line(body.subject, 120), line(body.reason)];
      if (!email?.includes("@") || !name || !subject || !reason) return refuse(400, "Give their name, their email, the subject, and why you invite them.");
      if (await db.prepare("SELECT 1 FROM people WHERE email = ?").bind(email).first()) return refuse(409, "They are already here.");
      if (await db.prepare("SELECT 1 FROM applications WHERE email = ? AND answer IS NULL").bind(email).first()) return refuse(409, "Someone has vouched for them already. Decide on that application instead, so the vouch stays with them.");
      return letIn(db, who, now, { id: newId("a"), name, email, subject, opened: true }, reason);
    },
  },

  "decide-application": {
    may: "run-people", change: true,
    async run({ who, db, body, now }) {
      const app = await db.prepare("SELECT * FROM applications WHERE id = ? AND answer IS NULL").bind(String(body.id)).first();
      if (!app) return refuse(404, "That application is not open.");
      const reason = line(body.reason);
      if (!reason || !["yes", "no"].includes(body.answer)) return refuse(400, "Say yes or no, and write down why.");
      if (await db.prepare("SELECT 1 FROM vouches WHERE application_id = ? AND by_id = ?").bind(app.id, who.id).first()) return refuse(403, "You vouched for this person, so another admin has to decide.");
      if (body.answer === "yes" && (await db.prepare("SELECT 1 FROM people WHERE email = ?").bind(app.email).first())) return refuse(409, "Someone with this email is already here. Say no to this application, and write that down as the reason.");
      if (body.answer === "yes") return letIn(db, who, now, app, reason);
      return {
        changes: [db.prepare("UPDATE applications SET answer = 'no', reason = ?, decided_by = ?, decided_at = ? WHERE id = ?").bind(reason, who.id, now, app.id)],
        log: { about: `application:${app.id}`, detail: { answer: "no" } },
      };
    },
  },

  "confirm-credentials": {
    may: "run-people", change: true,
    async run({ who, db, body }) {
      const confirmed = line(body.confirmed);
      if (!confirmed) return refuse(400, "Say what you confirmed, with whom, and how.");
      if (!(await db.prepare("SELECT 1 FROM contributors WHERE person_id = ?").bind(String(body.person)).first())) return refuse(404, "There is no such contributor.");
      if (linked(who.id, body.person, await linksIn(db))) return STEP_ASIDE;
      return { changes: [db.prepare("UPDATE contributors SET confirmed = ? WHERE person_id = ?").bind(confirmed, body.person)], log: { about: `person:${body.person}` } };
    },
  },

  "make-trusted": {
    may: "run-people", change: true,
    async run({ who, db, body }) {
      const person = await db.prepare("SELECT c.* FROM contributors c JOIN people p ON p.id = c.person_id WHERE c.person_id = ? AND p.status = 'active' AND c.standing = 'new'").bind(String(body.person)).first();
      if (!person) return refuse(404, "There is no new contributor with that number.");
      const count = (sql) => db.prepare(sql).bind(person.person_id).first("n");
      const checked = await count("SELECT COUNT(*) AS n FROM verse_references WHERE giver_id = ? AND state = 'checked'");
      const openQuestions = (await count("SELECT COUNT(*) AS n FROM verse_references WHERE giver_id = ? AND state = 'rechecking'")) + (await count("SELECT COUNT(*) AS n FROM reviews WHERE person_id = ? AND closed_at IS NULL"));
      const allowed = mayMakeTrusted({ admin: { id: who.id, standing: "admin" }, person: person.person_id, checked, openQuestions, invitedBy: person.invited_by }, await linksIn(db));
      if (!allowed.ok) return refuse(403, allowed.say);
      return { changes: [db.prepare("UPDATE contributors SET standing = 'trusted', trusted_by = ? WHERE person_id = ?").bind(who.id, person.person_id)], log: { about: `person:${person.person_id}`, detail: { checked } } };
    },
  },

  /** After a role was ended, the vouchers wait while an admin looks at the others they brought in. This ends the wait. */
  "resume-vouching": {
    may: "run-people", change: true,
    async run({ who, db, body }) {
      const person = await db.prepare("SELECT person_id FROM contributors WHERE person_id = ? AND vouching_paused = 1").bind(String(body.person)).first("person_id");
      if (!person) return refuse(404, "Their vouching is not paused.");
      if (!line(body.reason)) return refuse(400, "Say what you looked at.");
      if (linked(who.id, person, await linksIn(db))) return STEP_ASIDE;
      return { changes: [db.prepare("UPDATE contributors SET vouching_paused = 0 WHERE person_id = ?").bind(person)], log: { about: `person:${person}`, detail: { vouching: "resumed" } } };
    },
  },

  /** The person's own page sends this as it shows them the review: they have now been told. */
  "saw-review": {
    may: "see-own", change: true,
    async run({ who, db, body, now }) {
      const review = await openReview(db, body.id);
      if (!review || review.person_id !== who.id) return NO_REVIEW;
      return { changes: [db.prepare("UPDATE reviews SET told_at = COALESCE(told_at, ?), told_how = COALESCE(told_how, 'saw it here') WHERE id = ?").bind(now, review.id)], log: { about: `review:${review.id}` } };
    },
  },
  /** Someone who doesn't come to the site is told another way, and an admin writes down how. */
  "told-them": {
    may: "run-people", change: true,
    async run({ who, db, body, now }) {
      const review = await openReview(db, body.id);
      const how = line(body.how);
      if (!review || review.person_id === who.id) return NO_REVIEW;
      if (!how) return refuse(400, "Say how you told them, and that you gave the reasons.");
      if (review.told_at) return refuse(409, "They have been told already.");
      return { changes: [db.prepare("UPDATE reviews SET told_at = ?, told_how = ? WHERE id = ?").bind(now, how, review.id)], log: { about: `review:${review.id}` } };
    },
  },

  "answer-review": {
    may: "see-own", change: true,
    async run({ who, db, body, now }) {
      const review = await openReview(db, body.id);
      if (!review || review.person_id !== who.id) return NO_REVIEW;
      const answer = line(body.answer, 5000);
      if (!answer) return refuse(400, "Write your answer.");
      return { changes: [db.prepare("UPDATE reviews SET answer = ?, answered_at = ?, told_at = COALESCE(told_at, ?) WHERE id = ?").bind(answer, now, now, review.id)], log: { about: `review:${review.id}` } };
    },
  },

  /**
   * The open reviews, for the people who decide. Only an admin is told who reported, and never one
   * who has to step aside. Nobody finds their own here: what they are told is on their own page.
   */
  reviews: {
    may: "agree",
    async run({ who, db, may }) {
      const open = await rows(db.prepare("SELECT v.id, v.person_id AS person, p.name, v.because, v.opened_at, v.told_at, v.held_at, v.held_because, v.answer, c.invited_by, (SELECT COUNT(*) FROM yeses_to_clear y WHERE y.review_id = v.id) AS yesesToClear, (SELECT COUNT(*) FROM yeses_to_end y WHERE y.review_id = v.id) AS yeses, (SELECT MAX(closed_at) FROM reviews o WHERE o.person_id = v.person_id) AS last_closed FROM reviews v JOIN people p ON p.id = v.person_id LEFT JOIN contributors c ON c.person_id = v.person_id WHERE v.closed_at IS NULL AND v.person_id <> ? ORDER BY v.opened_at").bind(who.id));
      // Asked once for all of them: a page that asks for each review by itself stops opening when there are many.
      const said = await rows(db.prepare("SELECT r.giver_id AS giver, p.at, p.reference_id AS reference, r.verse, p.reason, p.basis, p.invention, p.found, w.name AS reporter FROM reports p JOIN verse_references r ON r.id = p.reference_id JOIN people w ON w.id = p.by_id WHERE r.giver_id IN (SELECT person_id FROM reviews WHERE closed_at IS NULL) ORDER BY p.at"));
      const links = await linksIn(db);
      const list = [];
      for (const { invited_by, last_closed, ...v } of open) {
        const about = said.filter((r) => r.giver === v.person);
        const reports = about.map(({ giver: _giver, at: _at, ...r }) => r);
        const review = { person_id: v.person, opened_at: v.opened_at };
        const stepAside = !freeToDecide(who, review, invited_by, links);
        list.push({
          ...v,
          reports: reports.map(({ reporter, ...r }) => (may("run-people") && !stepAside ? { ...r, reporter } : r)),
          takesTwoToClear: about.some((r) => r.invention === 1 && r.at > (last_closed ?? 0)),
          answerBy: v.told_at && v.told_at + SETTINGS.timeToAnswer,
          stepAside,
        });
      }
      return { body: { reviews: list } };
    },
  },

  /** The file `make contribute-pull` reads. */
  "for-the-app": { may: "run-works", run: async ({ db, now }) => ({ body: { savedAt: new Date(now * 1000).toISOString(), ...(await readyForTheRepo(db)) } }) },

  /** New work waits. A person starts this, with a reason; no count of reports can. */
  hold: {
    may: "run-people", change: true,
    async run({ who, db, body, now }) {
      const review = await openReview(db, body.id);
      const reason = line(body.reason);
      if (!review) return NO_REVIEW;
      if (!reason) return refuse(400, "Write down why their new work has to wait.");
      if (!(await mayDecideOn(db, who, review))) return STEP_ASIDE;
      return { changes: [db.prepare("UPDATE reviews SET held_at = ?, held_because = ? WHERE id = ?").bind(now, reason, review.id)], log: { about: `review:${review.id}` } };
    },
  },

  /** The doubt is gone, and why. After a claim of invention it takes two, and the adviser may be one. */
  "clear-review": {
    may: "agree", change: true,
    async run({ who, db, body, now, may }) {
      const review = await openReview(db, body.id);
      const reason = line(body.reason);
      if (!review) return NO_REVIEW;
      if (!reason) return refuse(400, "Write down why the doubt is gone.");
      if (!(await mayDecideOn(db, who, review))) return STEP_ASIDE;
      const takesTwo = await claimsInvention(db, review);
      if (!takesTwo && !may("run-people")) return refuse(403, "An admin decides this one.");
      const facts = linksFor(review, await linksIn(db));
      const earlier = await rows(db.prepare("SELECT by_id FROM yeses_to_clear WHERE review_id = ?").bind(review.id));
      if (earlier.some((y) => y.by_id === who.id)) return refuse(409, "You have already agreed. It takes one more person.");
      // A yes from someone who has since tied themselves to the person no longer counts.
      const free = earlier.filter((y) => !linked(y.by_id, review.person_id, facts)).length + 1;
      const clears = free >= (takesTwo ? SETTINGS.peopleToClearInvention : 1);
      return {
        changes: [
          db.prepare("INSERT INTO yeses_to_clear (review_id, by_id, reason, at) VALUES (?, ?, ?, ?)").bind(review.id, who.id, reason, now),
          ...(clears ? [db.prepare("UPDATE reviews SET closed_at = ?, outcome = 'cleared' WHERE id = ?").bind(now, review.id)] : []),
        ],
        log: { about: `review:${review.id}`, detail: { clears } },
        body: { cleared: clears },
      };
    },
  },

  /** One of the two yeses that end a role. The second one ends it, and sends the work back to be checked. */
  "agree-to-end": {
    may: "agree", change: true,
    async run({ who, db, body, now }) {
      const review = await openReview(db, body.id);
      const reason = line(body.reason);
      if (!review) return NO_REVIEW;
      if (!reason) return refuse(400, "Write down why.");
      if (!(await mayDecideOn(db, who, review))) return STEP_ASIDE;
      const earlier = await rows(db.prepare("SELECT y.by_id AS id, p.role AS standing FROM yeses_to_end y JOIN people p ON p.id = y.by_id WHERE y.review_id = ?").bind(review.id));
      if (earlier.some((y) => y.id === who.id)) return refuse(409, "You have already agreed. It takes one more person.");
      const invitedBy = await db.prepare("SELECT invited_by FROM contributors WHERE person_id = ?").bind(review.person_id).first("invited_by");
      const yeses = [...earlier, { id: who.id, standing: who.role }];
      const facts = linksFor(review, await linksIn(db));
      // The person's time to answer comes before the first yes, not only before the last.
      const told = mayEndRole({ person: review.person_id, yeses, invitedBy, toldAt: review.told_at, answered: !!review.answered_at, now }, facts, { ...SETTINGS, peopleToEndARole: 1 });
      if (!told.ok) return refuse(409, told.say);
      const ends = mayEndRole({ person: review.person_id, yeses, invitedBy, toldAt: review.told_at, answered: !!review.answered_at, now }, facts).ok;
      const given = ends ? await rows(db.prepare("SELECT id FROM verse_references WHERE giver_id = ? AND state = 'checked'").bind(review.person_id)) : [];
      return {
        changes: [
          db.prepare("INSERT INTO yeses_to_end (review_id, by_id, reason, at) VALUES (?, ?, ?, ?)").bind(review.id, who.id, reason, now),
          ...(ends
            ? [
                db.prepare("UPDATE reviews SET closed_at = ?, outcome = 'ended' WHERE id = ?").bind(now, review.id),
                db.prepare("UPDATE people SET status = 'ended' WHERE id = ?").bind(review.person_id),
                db.prepare("UPDATE verse_references SET state = 'rechecking' WHERE id IN (SELECT value FROM json_each(?))").bind(JSON.stringify(lookAgain({ cause: "invention", references: given }))),
                // The voucher is not guilty; their vouching waits while an admin looks at others they brought in.
                db.prepare("UPDATE contributors SET vouching_paused = 1 WHERE person_id IN (SELECT v.by_id FROM vouches v JOIN applications a ON a.id = v.application_id WHERE a.person_id = ?)").bind(review.person_id),
              ]
            : []),
        ],
        log: { about: `review:${review.id}`, detail: { ends, lookAgain: given.length } },
        body: { ended: ends },
      };
    },
  },
};

function letIn(db, who, now, app, reason) {
  const id = newId("c");
  return {
    changes: [
      db.prepare("INSERT INTO people (id, email, name, role, status, created_at) VALUES (?, ?, ?, 'contributor', 'active', ?)").bind(id, app.email, app.name, now),
      db.prepare("INSERT INTO contributors (person_id, subject, invited_by) VALUES (?, ?, ?)").bind(id, app.subject, who.id),
      app.opened === true
        ? db.prepare("INSERT INTO applications (id, name, email, subject, opened_at, decided_at, decided_by, answer, reason, person_id) VALUES (?, ?, ?, ?, ?, ?, ?, 'yes', ?, ?)").bind(app.id, app.name, app.email, app.subject, now, now, who.id, reason, id)
        : db.prepare("UPDATE applications SET answer = 'yes', reason = ?, decided_by = ?, decided_at = ?, person_id = ? WHERE id = ?").bind(reason, who.id, now, id, app.id),
    ],
    log: { about: `application:${app.id}`, detail: { answer: "yes", person: id } },
    body: { person: id },
  };
}

/**
 * Everything that has passed a check, in the repo's own format, for `make contribute-pull`. The
 * repo is public, so this says no more than readers may know:
 *   - one that is being checked again keeps its record and loses its checks, so the app drops it;
 *   - one that was withdrawn says so, and not whose words decided it;
 *   - everyone who ever gave or confirmed one of these is listed, nameless once their name may no
 *     longer show, so the next pull takes a name away as well as adding it;
 *   - a name goes only where its owner said yes and some of their work stands as checked, and
 *     everyone is "active": who is under review, ended or gone is never written there.
 */
export async function readyForTheRepo(db) {
  const passed = await rows(db.prepare("SELECT * FROM verse_references r WHERE EXISTS (SELECT 1 FROM checks c WHERE c.reference_id = r.id AND c.verdict = 'confirmed') ORDER BY id"));
  const checksFor = await checksOf(db, "EXISTS (SELECT 1 FROM checks x WHERE x.reference_id = r.id AND x.verdict = 'confirmed')");
  const references = [];
  const named = new Set();
  const standing = new Set();
  for (const row of passed) {
    const full = await fullRecord(db, row, checksFor.get(row.id));
    for (const id of [row.giver_id, ...full.checks.filter((c) => c.verdict === "confirmed").map((c) => c.by)]) named.add(id);
    const last = full.checks.at(-1);
    const checks = row.state === "checked" ? full.checks.filter((c) => c.verdict === "confirmed" && c.on >= last.on).slice(-1) : [];
    for (const id of checks.length ? [row.giver_id, ...checks.map((c) => c.by)] : []) standing.add(id);
    references.push({ ...full, checks, ...(row.state === "withdrawn" ? { withdrawn: { on: last.on, why: "wrong-place" } } : {}) });
  }
  const people = await rows(db.prepare("SELECT p.id, p.name, p.created_at, c.show_name, c.link FROM people p LEFT JOIN contributors c ON c.person_id = p.id ORDER BY p.id"));
  const used = new Set(references.map((r) => r.work));
  const all = await works(db);
  for (const w of all) if (used.has(w.id)) for (const other of [w.partOf?.work, w.basedOn?.work, w.mergedInto]) if (other) used.add(other);
  return {
    works: all.filter((w) => used.has(w.id)),
    references,
    contributors: people.filter((p) => named.has(p.id)).map((p) => {
      const shown = p.show_name && standing.has(p.id);
      return { id: p.id, name: shown ? p.name : null, ...(shown && p.link ? { link: p.link } : {}), since: day(p.created_at), status: "active" };
    }),
    imports: [],
  };
}
