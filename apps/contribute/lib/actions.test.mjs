import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { checkReferences } from "@hifth/core/references-check";
import { madeUpSite, safetyTests } from "@hifth/site-kit/testing";
import { actions, readyForTheRepo } from "./actions.mjs";

/* Every person, book and page here is made up. */
const site = JSON.parse(readFileSync(new URL("../site.json", import.meta.url), "utf8"));
const migrations = [fileURLToPath(new URL("../migrations/", import.meta.url))];
safetyTests({ site, actions, migrations });

const DAY = 86_400;
const WORK = { id: "example-lamp", kind: "tafsir", order: "verse", title: "The Example Lamp", lang: "en", by: [{ name: "Author Example", role: "author" }], printings: [{ id: "example-lamp.first", year: { ce: 2000 }, publisher: "Example House", describedFrom: "title-page" }] };
const reference = (ayah, over = {}) => ({ verse: `quran/hafs-kfqc/2:${ayah}`, work: "example-lamp", relation: "explains", at: { under: { verse: `quran/hafs-kfqc/2:${ayah}` }, spots: [{ printing: "example-lamp.first", from: "10", to: "15" }] }, note: "What the first word covers.", ...over });

/** A site with two admins, an adviser, and as many contributors as a test asks for. */
async function open() {
  let now = 1_800_000_000;
  const s = await madeUpSite({ site, actions, migrations, clock: () => now });
  await s.db.prepare("INSERT INTO people (id, email, name, role, created_at) VALUES ('c-admin222', 'admin-2@example.org', 'Second admin', 'admin', 1)").run();
  const as = (who, name, body) => s.ask(name, { as: `${who}@example.org`, body });
  const ok = async (who, name, body) => {
    const r = await as(who, name, body);
    assert.equal(r.status, 200, `${who} ${name}: ${r.body.say}`);
    return r.body;
  };
  /** Someone new, let in by an admin, who has accepted the rules. */
  const person = async (name, { by = "admin", showName = false } = {}) => {
    const { person: id } = await ok(by, "invite", { name, email: `${name}@example.org`, subject: "Tafseer", reason: "Known to us." });
    await ok(name, "accept-rules", { stated: "Studied for years.", agree: true, showName });
    return id;
  };
  const trust = (id) => s.db.prepare("UPDATE contributors SET standing = 'trusted' WHERE person_id = ?").bind(id).run();
  const works = { sent: false };
  const give = async (who, ayah, over) => {
    const body = { reference: reference(ayah, over), how: "opened-this-edition", via: "example-lamp.first", ...(works.sent ? {} : { newWork: WORK }) };
    works.sent = true;
    return (await ok(who, "give", body)).id;
  };
  /** A check of the reference as it stands now, sent the way the page sends it. */
  const check = async (who, id, over = {}) => {
    const shown = (await as(who, "to-check")).body.references?.find((r) => r.id === id);
    return as(who, "check", { id, version: shown?.version, saw: "example-lamp.first", verdict: "confirmed", ...over });
  };
  const yes = async (who, id) => assert.equal((await check(who, id)).status, 200);
  const no = async (who, id, over = {}) => assert.equal((await check(who, id, { verdict: "disputed", reason: "Other pages.", ...over })).status, 200);
  const state = (id) => s.rows("verse_references").find((r) => r.id === id).state;
  return { ...s, as, ok, person, trust, give, check, yes, no, state, later: (days) => (now += days * DAY) };
}

test("a reference goes from giver to a second person to the repo, by the app's own rules", async () => {
  const s = await open();
  await s.person("sam", { showName: true });
  const id = await s.give("sam", 30);
  assert.deepEqual((await readyForTheRepo(s.db)).references, []);
  await s.yes("admin-2", id);
  const set = await readyForTheRepo(s.db);
  assert.deepEqual(await checkReferences(set, { today: "2027-02-01" }), []);
  assert.deepEqual(set.contributors.map((c) => c.name).sort(), ["sam", null].sort());
  assert.equal(set.references[0].checks.length, 1);
});

test("nobody checks their own, and the admin who let someone in doesn't check them", async () => {
  const s = await open();
  await s.trust(await s.person("sam"));
  const id = await s.give("sam", 30);
  for (const who of ["sam", "admin"]) assert.equal((await s.check(who, id)).status, 403, who);
  assert.equal(s.state(id), "waiting");
});

test("a checker never sees who gave it, and a sent check or credit is ignored", async () => {
  const s = await open();
  const sam = await s.person("sam");
  await s.give("sam", 30, { added: { by: "c-someone1" }, checks: [{ by: "c-someone1" }] });
  const seen = JSON.stringify(await s.ok("admin-2", "to-check"));
  assert.ok(!seen.includes(sam) && !seen.includes("sam") && !seen.includes("c-someone1"));
});

test("a wrong page is sent back with a reason, mended, and checked again", async () => {
  const s = await open();
  await s.person("sam");
  const id = await s.give("sam", 30);
  assert.equal((await s.check("admin-2", id, { verdict: "disputed" })).status, 400);
  await s.no("admin-2", id, { reason: "Those pages are about 2:31." });
  const [mine] = (await s.ok("sam", "my-references")).references;
  assert.deepEqual([mine.state, mine.reason], ["returned", "Those pages are about 2:31."]);
  await s.ok("sam", "mend", { id, reference: reference(31), how: "opened-this-edition", via: "example-lamp.first" });
  await s.yes("admin-2", id);
  assert.equal(s.state(id), "checked");
  assert.deepEqual(await checkReferences(await readyForTheRepo(s.db), { today: "2027-02-01" }), []);
});

test("the app's own rules refuse a bad reference, in words that name the fix", async () => {
  const s = await open();
  await s.person("sam");
  const bad = await s.as("sam", "give", { reference: reference(287), how: "opened-this-edition", via: "example-lamp.first", newWork: WORK });
  assert.equal(bad.status, 422);
  assert.match(bad.body.say, /not a verse/);
  assert.equal(s.rows("works").length, 0);
});

test("a vouch opens an application and lets nobody in; the voucher can't decide it", async () => {
  const s = await open();
  await s.person("sam");
  const vouch = { name: "Noor", email: "noor@example.org", subject: "Tafseer", basis: "taught-them", says: "I taught them." };
  assert.equal((await s.as("sam", "vouch", vouch)).status, 403, "new contributors can't vouch");
  await s.ok("admin", "vouch", vouch);
  assert.equal((await s.as("noor", "me")).status, 403);
  const [app] = (await s.ok("admin-2", "people")).applications;
  assert.equal((await s.as("admin", "decide-application", { id: app.id, answer: "yes", reason: "Good." })).status, 403);
  await s.ok("admin-2", "decide-application", { id: app.id, answer: "yes", reason: "Confirmed with the school." });
  assert.equal((await s.ok("noor", "me")).details.standing, "new");
  assert.equal((await s.as("noor", "give", {})).status, 409, "the rules come first");
});

test("trust takes ten checked references and a yes from another admin", async () => {
  const s = await open();
  const sam = await s.person("sam");
  for (let i = 1; i <= 9; i++) await s.yes("admin-2", await s.give("sam", i));
  assert.match((await s.as("admin-2", "make-trusted", { person: sam })).body.say, /9 checked/);
  await s.yes("admin-2", await s.give("sam", 10));
  assert.equal((await s.as("admin", "make-trusted", { person: sam })).status, 403);
  await s.ok("admin-2", "make-trusted", { person: sam });
  assert.equal((await s.ok("sam", "me")).details.standing, "trusted");
});

test("three separate reports open a review by themselves; the person sees the reasons and no names", async () => {
  const s = await open();
  await s.person("sam");
  const ids = [];
  for (const ayah of [1, 2, 3]) {
    ids.push(await s.give("sam", ayah));
    await s.yes("admin-2", ids.at(-1));
  }
  const reporters = ["ali", "noor", "zayd"];
  for (const r of reporters) await s.person(r);
  for (const [i, r] of reporters.entries()) {
    assert.equal(s.rows("reviews").length, 0);
    await s.ok(r, "report", { id: ids[i], reason: `Reason ${i}: other pages.`, basis: "opened-the-pages" });
    assert.equal(s.state(ids[i]), "rechecking");
  }
  assert.equal(s.rows("reviews").length, 1);
  const { review } = await s.ok("sam", "me");
  assert.equal(review.said.length, 3);
  const told = JSON.stringify(review);
  for (const p of s.rows("people").filter((p) => reporters.includes(p.name))) assert.ok(!told.includes(p.id) && !told.includes(p.name));
  // It opened a look, not a verdict: sam can still work, and readers see nothing of the three.
  await s.give("sam", 4);
  assert.ok((await readyForTheRepo(s.db)).references.every((r) => r.checks.length === 0));
});

test("friends of one voucher are one source, so their reports open no review", async () => {
  const s = await open();
  await s.person("sam");
  await s.trust(await s.person("root"));
  const friends = ["f1", "f2", "f3"];
  for (const [i, f] of friends.entries()) {
    const id = await s.give("sam", i + 1);
    await s.yes("admin-2", id);
    await s.ok("root", "vouch", { name: f, email: `${f}@example.org`, subject: "Tafseer", basis: "taught-them", says: "Mine." });
    const [app] = (await s.ok("admin", "people")).applications;
    await s.ok("admin", "decide-application", { id: app.id, answer: "yes", reason: "Fine." });
    await s.ok(f, "accept-rules", { stated: "Studied.", agree: true });
    await s.ok(f, "report", { id, reason: "Not right.", basis: "opened-the-pages" });
  }
  assert.equal(s.rows("reviews").length, 0);
});

/** Sam, with one checked reference and an open review after a claim of invention. */
async function inReview() {
  const s = await open();
  const sam = await s.person("sam");
  const id = await s.give("sam", 1);
  await s.yes("admin-2", id);
  await s.person("ali");
  await s.trust(await s.person("third"));
  await s.ok("ali", "report", { id, reason: "No such page exists.", basis: "opened-the-pages", invention: true });
  return { s, sam, id, review: s.rows("reviews")[0].id };
}

test("a hold is a person's decision, stops only new work, and not by the one who let them in", async () => {
  const { s, review } = await inReview();
  assert.equal((await s.as("admin", "hold", { id: review, reason: "Wait." })).status, 403);
  await s.ok("admin-2", "hold", { id: review, reason: "Wait for the answer." });
  const waiting = await s.give("sam", 5);
  const list = async () => (await s.ok("admin-2", "to-check")).references.map((r) => r.id);
  assert.ok(!(await list()).includes(waiting));
  for (const who of ["admin-2", "adviser"]) await s.ok(who, "clear-review", { id: review, reason: "The pages are there." });
  assert.ok((await list()).includes(waiting));
});

test("a role ends only after an answer or the time for one, with two free people", async () => {
  const { s, sam, id, review } = await inReview();
  // The report was tested and the pages were there; the claim about the person is still open.
  await s.yes("third", id);
  const end = (who) => s.as(who, "agree-to-end", { id: review, reason: "Shown to be made up." });
  s.later(15);
  assert.match((await end("admin-2")).body.say, /told first/, "a review nobody told them of gives no time to answer");
  await s.ok("sam", "saw-review", { id: review });
  assert.match((await end("admin-2")).body.say, /still have time/);
  s.later(15);
  assert.equal((await end("admin")).status, 403, "the admin who let them in steps aside");
  assert.deepEqual((await end("admin-2")).body, { ended: false });
  assert.equal((await end("admin-2")).status, 409, "one person is not two");
  assert.deepEqual((await end("adviser")).body, { ended: true });
  assert.equal(s.rows("people").find((p) => p.id === sam).status, "ended");
  assert.equal(s.state(id), "rechecking");
  assert.equal((await s.as("sam", "me")).status, 403);
});

test("the log has a line for every change, and holds nobody's name, email or words", async () => {
  const { s } = await inReview();
  const log = JSON.stringify(s.rows("change_log"));
  assert.ok(s.rows("change_log").length >= 7);
  for (const word of ["example.org", "sam", "No such page", "Studied"]) assert.ok(!log.includes(word), word);
});

test("the public file never says who reported, who is under review or who was ended, nor a hidden name", async () => {
  const { s, id, review } = await inReview();
  await s.ok("admin-2", "told-them", { id: review, how: "By telephone, with the reasons." });
  s.later(15);
  for (const who of ["admin-2", "adviser"]) await s.ok(who, "agree-to-end", { id: review, reason: "Shown to be made up." });
  const set = await s.ok("admin", "for-the-app");
  assert.deepEqual(set.references.map((r) => [r.id, r.checks]), [[id, []]]);
  assert.ok(!/ended|stopped|made up|No such page|"sam"|"ali"/.test(JSON.stringify(set)));
  assert.deepEqual(await checkReferences(set, { today: "2027-02-01" }), []);
});

test("a sheet is looked over first, then every row becomes a reference of its own", async () => {
  const s = await open();
  const sam = await s.person("sam");
  await s.give("sam", 30);
  const sheet = (...ayahs) => ({ rows: ayahs.map((a) => reference(a)), how: "saw-a-scan", via: "example-lamp.first" });
  const before = s.rows("verse_references").length;
  const { wrong } = await s.ok("sam", "look-over", sheet(31, 30, 287, 31));
  assert.equal(wrong[0], null);
  assert.match(wrong[1], /here already/);
  assert.ok(wrong[2], "2:287 is not a verse");
  assert.match(wrong[3], /Another row of this sheet/, "the same row twice");
  assert.equal(s.rows("verse_references").length, before, "looking keeps nothing");

  assert.equal((await s.as("sam", "give-many", sheet(31, 287))).status, 422);
  assert.equal(s.rows("verse_references").length, before, "one wrong row: none is kept");
  assert.equal((await s.ok("sam", "give-many", sheet(31, 32))).given, 2);
  const given = s.rows("verse_references").slice(before);
  assert.deepEqual(given.map((r) => [r.giver_id, r.how, r.state]), [[sam, "saw-a-scan", "waiting"], [sam, "saw-a-scan", "waiting"]]);
  assert.deepEqual(JSON.parse(s.rows("change_log").at(-1).detail).references, given.map((r) => r.id));
});

test("a sheet can't bring its own checks or credit, nor more rows than a person can check", async () => {
  const s = await open();
  await s.person("sam");
  await s.give("sam", 30);
  const row = { ...reference(31), added: { by: "c-someone1" }, checks: [{ by: "c-someone1" }] };
  await s.ok("sam", "give-many", { rows: [row], how: "opened-this-edition", via: "example-lamp.first" });
  assert.doesNotMatch(s.rows("verse_references").at(-1).record, /c-someone1/);
  assert.equal((await s.as("sam", "give-many", { rows: Array(101).fill(reference(32)), how: "opened-this-edition", via: "example-lamp.first" })).status, 413);
});

test("a withdrawn reference stays in the file, says so, and gives nobody's words", async () => {
  const s = await open();
  await s.person("sam");
  await s.person("ali");
  const id = await s.give("sam", 1);
  await s.yes("admin-2", id);
  await s.ok("ali", "report", { id, reason: "Wrong volume.", basis: "opened-the-pages" });
  await s.trust(await s.person("third", { showName: true }));
  await s.no("third", id, { reason: "It is volume two." });
  const set = await readyForTheRepo(s.db);
  assert.equal(set.references[0].withdrawn.why, "wrong-place");
  assert.ok(!JSON.stringify(set).includes("volume"));
  const third = s.rows("people").find((p) => p.name === "third").id;
  assert.ok(!JSON.stringify(set).includes(third), "nor whose judgement it was");
  assert.deepEqual(await checkReferences(set, { today: "2027-02-01" }), []);
});

test("the adviser sees the reasons without the reporters; an admin sees both", async () => {
  const { s } = await inReview();
  const [forAdviser] = (await s.ok("adviser", "reviews")).reviews;
  assert.equal(forAdviser.reports[0].reason, "No such page exists.");
  assert.ok(!JSON.stringify(forAdviser).includes("ali"));
  assert.equal((await s.ok("admin-2", "reviews")).reviews[0].reports[0].reporter, "ali");
  assert.equal((await s.ok("admin", "reviews")).reviews[0].stepAside, true);
});

test("only someone trusted comments on a colleague's training, and it changes nothing by itself", async () => {
  const s = await open();
  const [sam, ali] = [await s.person("sam"), await s.person("ali")];
  assert.equal((await s.as("ali", "comment", { person: sam, says: "I know the school." })).status, 403);
  await s.trust(ali);
  assert.equal((await s.as("ali", "comment", { person: ali, says: "I am good." })).status, 404);
  await s.ok("ali", "comment", { person: sam, says: "I know the school." });
  const people = await s.ok("admin", "people");
  assert.equal(people.comments[0].says, "I know the school.");
  assert.equal(people.people.find((p) => p.id === sam).confirmed, null);
});

test("a check is of the wording on the checker's page, not of one mended meanwhile", async () => {
  const s = await open();
  await s.person("sam");
  await s.trust(await s.person("third"));
  const id = await s.give("sam", 30);
  const old = (await s.ok("third", "to-check")).references[0].version;
  await s.no("admin-2", id);
  await s.ok("sam", "mend", { id, reference: reference(30, { at: { under: { verse: "quran/hafs-kfqc/2:30" }, spots: [{ printing: "example-lamp.first", from: "90", to: "95" }] } }), how: "opened-this-edition", via: "example-lamp.first" });
  assert.equal((await s.check("third", id, { version: old })).status, 409);
  assert.equal(s.state(id), "waiting");
  await s.yes("third", id);
});

test("whoever reported it, or confirmed it before, does not settle the report", async () => {
  const s = await open();
  await s.person("sam");
  for (const who of ["third", "fourth"]) await s.trust(await s.person(who));
  const id = await s.give("sam", 1);
  await s.yes("third", id);
  await s.ok("fourth", "report", { id, reason: "Other pages.", basis: "opened-the-pages" });
  const version = (await s.ok("admin-2", "to-check")).references[0].version;
  for (const who of ["third", "fourth"]) {
    assert.deepEqual((await s.ok(who, "to-check")).references, [], who);
    assert.equal((await s.check(who, id, { version })).status, 403, who);
  }
  await s.yes("admin-2", id);
});

test("a hold stops a check that was already open", async () => {
  const { s, review } = await inReview();
  const id = await s.give("sam", 5);
  const { version } = (await s.ok("third", "to-check")).references.find((r) => r.id === id);
  await s.ok("admin-2", "hold", { id: review, reason: "Wait." });
  assert.equal((await s.check("third", id, { version })).status, 409);
  assert.equal(s.state(id), "waiting");
});

test("ties declared after a review opened keep nobody from deciding, and an admin outside one can remove it", async () => {
  const { s, sam, review } = await inReview();
  s.later(1);
  const everyone = s.rows("people").filter((p) => p.id !== sam);
  for (const p of everyone) await s.ok("sam", "declare-tie", { person: p.id });
  await s.ok("admin-2", "hold", { id: review, reason: "Wait." });
  // One the other side declared still counts.
  await s.ok("adviser", "declare-tie", { person: sam });
  assert.equal((await s.as("adviser", "clear-review", { id: review, reason: "Fine." })).status, 403);
  const tie = { a: sam, b: "c-admin222", reason: "Not a real tie." };
  assert.equal((await s.as("admin-2", "remove-tie", tie)).status, 403);
  await s.ok("admin", "remove-tie", tie);
  assert.ok(!s.rows("ties").some((t) => t.a_id === sam && t.b_id === "c-admin222"));
});

test("an admin under review sees neither their review nor who reported them", async () => {
  const s = await open();
  await s.person("ali");
  await s.trust(await s.person("third"));
  const id = await s.give("admin-2", 1);
  await s.yes("third", id);
  await s.ok("ali", "report", { id, reason: "No such page.", basis: "opened-the-pages", invention: true });
  assert.deepEqual((await s.ok("admin-2", "reviews")).reviews, []);
  const mine = JSON.stringify((await s.ok("admin-2", "me")).review);
  assert.ok(mine.includes("No such page.") && !mine.includes("ali"));
  // Someone who has to step aside is told no names either.
  await s.ok("admin", "declare-tie", { person: "c-admin222" });
  const [seen] = (await s.ok("admin", "reviews")).reviews;
  assert.deepEqual([seen.stepAside, "reporter" in seen.reports[0]], [true, false]);
});

test("clearing takes a reason, and two people after a claim of invention", async () => {
  const { s, review } = await inReview();
  assert.equal((await s.as("admin-2", "clear-review", { id: review })).status, 400);
  assert.deepEqual(await s.ok("admin-2", "clear-review", { id: review, reason: "The page is there." }), { cleared: false });
  assert.equal((await s.as("admin-2", "clear-review", { id: review, reason: "Again." })).status, 409);
  assert.deepEqual(await s.ok("adviser", "clear-review", { id: review, reason: "I looked too." }), { cleared: true });
  assert.equal(s.rows("reviews")[0].outcome, "cleared");
});

test("the same reference is not given twice, so the pull is never stopped by a pair", async () => {
  const s = await open();
  for (const who of ["sam", "ali"]) await s.person(who);
  const id = await s.give("sam", 30);
  const again = { reference: reference(30, { note: "Other words." }), how: "opened-this-edition", via: "example-lamp.first" };
  assert.match((await s.as("ali", "give", again)).body.say, /already given/);
  // One that was sent back does not stand in the way; then the mended one is the double.
  await s.no("admin-2", id);
  await s.ok("ali", "give", again);
  assert.equal((await s.as("sam", "mend", { id, ...again })).status, 409);
});

test("a name leaves the public file when it may no longer show", async () => {
  const s = await open();
  await s.person("sam");
  await s.person("ali");
  const third = await s.person("third", { showName: true });
  await s.trust(third);
  const id = await s.give("sam", 1);
  await s.yes("third", id);
  const shown = async () => (await readyForTheRepo(s.db)).contributors.find((c) => c.id === third);
  assert.equal((await shown()).name, "third");
  await s.ok("ali", "report", { id, reason: "Other pages.", basis: "opened-the-pages" });
  assert.equal((await shown()).name, null, "listed with no name, so the next pull takes the old one away");
});

test("someone vouched for is let in by that application, and a paused voucher is freed by an admin", async () => {
  const s = await open();
  const root = await s.person("root");
  await s.trust(root);
  await s.ok("root", "vouch", { name: "Noor", email: "noor@example.org", subject: "Tafseer", basis: "taught-them", says: "Mine." });
  assert.equal((await s.as("admin", "invite", { name: "Noor", email: "noor@example.org", subject: "Tafseer", reason: "Known." })).status, 409);
  await s.db.prepare("UPDATE contributors SET vouching_paused = 1 WHERE person_id = ?").bind(root).run();
  const vouch = (email) => s.as("root", "vouch", { name: "Zayd", email, subject: "Tafseer", basis: "taught-them", says: "Mine." });
  assert.equal((await vouch("zayd@example.org")).status, 403);
  assert.equal((await s.as("admin", "resume-vouching", { person: root })).status, 400);
  await s.ok("admin", "resume-vouching", { person: root, reason: "The others are fine." });
  assert.equal((await vouch("zayd@example.org")).status, 200);
});

test("no second review opens about someone whose role is over", async () => {
  const { s, sam, review } = await inReview();
  for (const ayah of [2, 3]) await s.yes("admin-2", await s.give("sam", ayah));
  await s.ok("sam", "saw-review", { id: review });
  s.later(15);
  for (const who of ["admin-2", "adviser"]) await s.ok(who, "agree-to-end", { id: review, reason: "Made up." });
  s.later(1);
  for (const r of s.rows("verse_references").filter((r) => r.giver_id === sam)) await s.no("third", r.id, { serious: true });
  assert.equal(s.rows("reviews").length, 1);
});

test("a profile the public record would refuse is refused at once", async () => {
  const s = await open();
  await s.person("sam");
  const save = (link) => s.as("sam", "accept-rules", { stated: "Studied.", agree: true, link });
  assert.equal((await save("https://example.org/sam@example.org")).status, 422);
  assert.equal((await save("https://example.org/sam")).status, 200);
});

test("many references cost few questions: the online database allows fifty in one visit", async () => {
  const s = await open();
  await s.person("sam");
  for (let i = 1; i <= 12; i++) await s.yes("admin-2", await s.give("sam", i));
  let asked = 0;
  const counting = { ...s.db, prepare: (sql) => (asked++, s.db.prepare(sql)) };
  assert.equal((await readyForTheRepo(counting)).references.length, 12);
  assert.ok(asked <= 6, `${asked} questions`);
  asked = 0;
  await actions["my-references"].run({ who: { id: s.rows("people").find((p) => p.name === "sam").id }, db: counting });
  assert.ok(asked <= 3, `${asked} questions`);
});

test("the page of open reviews costs the same however many there are", async () => {
  const { s, sam } = await inReview();
  for (let i = 1; i <= 9; i++) {
    const id = await s.person(`other-${i}`);
    await s.db.prepare("INSERT INTO reviews (id, person_id, because, opened_at) VALUES (?, ?, 'Made up for this test.', 5)").bind(`v-${i}`, id).run();
  }
  let asked = 0;
  const counting = { ...s.db, prepare: (sql) => (asked++, s.db.prepare(sql)) };
  const who = s.rows("people").find((p) => p.email.startsWith("admin-2@"));
  const { reviews } = (await actions.reviews.run({ who, db: counting, may: () => true })).body;
  assert.equal(reviews.length, 10);
  assert.ok(asked <= 6, `${asked} questions`);
  // Each one shows its own reports and no one else's.
  const of = (person) => reviews.find((v) => v.person === person);
  const samId = typeof sam === "string" ? sam : s.rows("people").find((p) => p.name === "sam").id;
  assert.deepEqual([of(samId).reports.length, of(samId).takesTwoToClear], [1, true]);
  assert.ok(reviews.filter((v) => v.person !== samId).every((v) => v.reports.length === 0 && !v.takesTwoToClear));
});

test("in a sheet, another heading or another relation is another reference, and one sent back can be given again", async () => {
  const s = await open();
  await s.person("sam");
  const at = (over) => ({ ...reference(31), ...over });
  const headed = (section) => at({ at: { under: reference(31).at?.under ?? { verse: reference(31).verse }, section } });
  const rows = [headed("Chapter one"), headed("Chapter five"), headed("Chapter one"), at({ relation: "explains" }), at({ relation: "cites" })];
  const { wrong } = await s.ok("sam", "look-over", { rows, how: "saw-a-scan", via: "example-lamp.first" });
  assert.deepEqual(wrong.map((w) => /Another row/.test(w ?? "")), [false, false, true, false, false], JSON.stringify(wrong));
  const id = await s.give("sam", 31);
  const sheet = { rows: [reference(31)], how: "saw-a-scan", via: "example-lamp.first" };
  assert.match((await s.ok("sam", "look-over", sheet)).wrong[0], /here already/);
  await s.db.prepare("UPDATE verse_references SET state = 'returned' WHERE id = ?").bind(id).run();
  assert.equal((await s.ok("sam", "look-over", sheet)).wrong[0], null);
});
