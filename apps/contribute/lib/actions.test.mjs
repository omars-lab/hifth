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
  const yes = (who, id) => ok(who, "check", { id, saw: "example-lamp.first", verdict: "confirmed" });
  const state = (id) => s.rows("verse_references").find((r) => r.id === id).state;
  return { ...s, as, ok, person, trust, give, yes, state, later: (days) => (now += days * DAY) };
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
  for (const who of ["sam", "admin"]) assert.equal((await s.as(who, "check", { id, saw: "example-lamp.first", verdict: "confirmed" })).status, 403, who);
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
  assert.equal((await s.as("admin-2", "check", { id, saw: "example-lamp.first", verdict: "disputed" })).status, 400);
  await s.ok("admin-2", "check", { id, saw: "example-lamp.first", verdict: "disputed", reason: "Those pages are about 2:31." });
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
  await s.ok("admin-2", "clear-review", { id: review });
  assert.ok((await list()).includes(waiting));
});

test("a role ends only after an answer or the time for one, with two free people", async () => {
  const { s, sam, id, review } = await inReview();
  // The report was tested and the pages were there; the claim about the person is still open.
  await s.yes("admin-2", id);
  const end = (who) => s.as(who, "agree-to-end", { id: review, reason: "Shown to be made up." });
  assert.equal((await end("admin-2")).status, 409);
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
  assert.match(wrong[3], /here already/, "the same row twice");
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
  await s.ok("admin-2", "check", { id, saw: "example-lamp.first", verdict: "disputed", reason: "It is volume two." });
  const set = await readyForTheRepo(s.db);
  assert.equal(set.references[0].withdrawn.why, "wrong-place");
  assert.ok(!JSON.stringify(set).includes("volume"));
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
