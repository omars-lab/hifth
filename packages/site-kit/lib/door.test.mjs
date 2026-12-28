import { test } from "node:test";
import assert from "node:assert/strict";
import { refuse } from "./door.mjs";
import { laptopSignIn } from "./access.mjs";
import { openSite } from "./door.mjs";
import { sharedBetweenSites, siteProblems } from "./site.mjs";
import { localD1, madeUpSite, safetyTests } from "../testing/index.mjs";

/* The base, tried with a made-up site that keeps a list of birds. */
const site = { name: "birds", host: "birds.hifth.app", database: "hifth-birds", signIn: "access", roles: { keeper: ["see", "rename"], visitor: ["see"] } };
const rename = (over = {}) => ({
  may: "rename",
  change: true,
  run: async ({ db, body }) => ({
    changes: [db.prepare("UPDATE people SET name = ? WHERE id = 'visitor'").bind(body.name)],
    log: { about: "person:visitor", detail: { field: "name" } },
    body: { ok: true },
    ...over,
  }),
});
const actions = { list: { may: "see", run: async ({ db }) => ({ body: (await db.prepare("SELECT id FROM people").all()).results }) }, rename: rename() };

safetyTests({ site, actions });

test("a change and its log line are kept together, naming who made it", async () => {
  const { ask, rows } = await madeUpSite({ site, actions, clock: () => 77 });
  assert.equal((await ask("rename", { as: "keeper@example.org", body: { name: "Wren" } })).status, 200);
  assert.equal(rows("people").find((p) => p.id === "visitor").name, "Wren");
  const [line] = rows("change_log");
  assert.deepEqual([line.person_id, line.action, line.about, line.at], ["keeper", "rename", "person:visitor", 77]);
});

test("a change with no log line, or whose log line fails, is not kept", async () => {
  const silent = await madeUpSite({ site, actions: { ...actions, rename: rename({ log: undefined }) } });
  await assert.rejects(silent.ask("rename", { as: "keeper@example.org", body: { name: "Wren" } }), /log line/);
  assert.notEqual(silent.rows("people").find((p) => p.id === "visitor").name, "Wren");

  const failing = await madeUpSite({ site, actions });
  await failing.db.prepare("DROP TABLE change_log").run();
  await assert.rejects(failing.ask("rename", { as: "keeper@example.org", body: { name: "Wren" } }));
  assert.notEqual(failing.rows("people").find((p) => p.id === "visitor").name, "Wren");
});

test("the log can't be edited or emptied", async () => {
  const { ask, db } = await madeUpSite({ site, actions });
  await ask("rename", { as: "keeper@example.org", body: { name: "Wren" } });
  await assert.rejects(db.prepare("UPDATE change_log SET person_id = 'visitor'").run(), /never edited/);
  await assert.rejects(db.prepare("DELETE FROM change_log").run(), /never removed/);
});

test("someone who left can be forgotten, and the log still joins up", async () => {
  const { ask, db, rows } = await madeUpSite({ site, actions });
  await ask("rename", { as: "keeper@example.org", body: { name: "Wren" } });
  await assert.rejects(db.prepare("UPDATE people SET name = NULL, email = NULL WHERE id = 'keeper'").run(), /CHECK/);
  await db.prepare("UPDATE people SET name = NULL, email = NULL, status = 'left' WHERE id = 'keeper'").run();
  assert.equal(rows("change_log")[0].person_id, "keeper");
  assert.ok(!JSON.stringify([rows("people"), rows("change_log")]).includes("keeper@example.org"));
  assert.equal((await ask("list", { as: "keeper@example.org" })).status, 403);
});

test("an action that only reads can't change anything", async () => {
  const sly = { may: "see", run: async ({ db }) => ({ changes: [db.prepare("DELETE FROM people")], body: {} }) };
  const { ask, rows } = await madeUpSite({ site, actions: { sly } });
  await assert.rejects(ask("sly", { as: "keeper@example.org" }), /only reads/);
  assert.equal(rows("people").length, 2);
});

test("a refusal keeps nothing and says why; bad messages are turned away", async () => {
  const picky = { ...rename(), run: async () => refuse(409, "Someone else changed it.") };
  const { ask, rows } = await madeUpSite({ site, actions: { rename: picky } });
  assert.deepEqual([(await ask("rename", { as: "keeper@example.org" })).status, rows("change_log").length], [409, 0]);
  assert.equal((await ask("rename", { as: "keeper@example.org", headers: { "content-type": "text/plain" } })).status, 415);
  assert.equal((await ask("rename", { as: "keeper@example.org", body: { name: "x".repeat(600_000) } })).status, 413);
  assert.equal((await ask("nothing", { as: "keeper@example.org" })).status, 404);
  assert.equal((await ask("constructor", { as: "keeper@example.org" })).status, 404);
});

test("the laptop's made-up people work on the laptop only, and only when switched on", async () => {
  const signIn = laptopSignIn();
  const from = (url) => new Request(url, { headers: { cookie: "made-up-person=keeper%40example.org" } });
  assert.deepEqual(await signIn(from("http://localhost:8799/"), { MADE_UP_PEOPLE: "on" }), { ok: true, email: "keeper@example.org" });
  assert.equal((await signIn(from("http://localhost:8799/"), {})).ok, false);
  for (const host of ["birds.hifth.app", "birds.pages.dev", "localhost.example.org"]) assert.equal((await signIn(from(`https://${host}/`), { MADE_UP_PEOPLE: "on" })).ok, false, host);
});

test("wrong settings stop the site from opening, and two sites can't share a database", () => {
  assert.ok(siteProblems({}).length >= 5);
  const signIn = async () => ({ ok: false });
  assert.throws(() => openSite({ site, signIn, actions: { x: { may: "fly", run: async () => ({}) } } }), /no role may "fly"/);
  assert.deepEqual(sharedBetweenSites([site, { ...site, name: "fish", host: "fish.hifth.app" }]), ["fish and birds share one database (hifth-birds)"]);
  assert.ok(localD1().db);
});

test("a private look-up is sent like a change, leaves no log line, and can't change anything", async () => {
  const one = { may: "see", asks: true, run: async ({ body }) => ({ body: { about: body.about } }) };
  const { ask, rows, answer, env, origin } = await madeUpSite({ site, actions: { ...actions, one } });
  assert.deepEqual((await ask("one", { as: "visitor@example.org", body: { about: "wren" } })).body, { about: "wren" });
  assert.equal(rows("change_log").length, 0);
  assert.equal((await answer(new Request(`${origin}/api/one?about=wren`), env, "one")).status, 405);
  const sly = { ...one, run: async ({ db }) => ({ changes: [db.prepare("DELETE FROM people")] }) };
  const other = await madeUpSite({ site, actions: { sly } });
  await assert.rejects(other.ask("sly", { as: "visitor@example.org" }), /only reads/);
});

test("the app at a named address can ask what is marked for it, and nothing else", async () => {
  const app = "https://hifth.app";
  const named = { ...site, askedFrom: [app] };
  const { ask } = await madeUpSite({ site: named, actions: { ...actions, fromTheApp: { ...rename(), fromApp: true } } });
  const as = { as: "keeper@example.org", body: { name: "Wren" }, headers: { origin: app } };
  const yes = await ask("fromTheApp", as);
  assert.deepEqual([yes.status, yes.headers.get("access-control-allow-origin")], [200, app]);
  assert.equal((await ask("rename", as)).status, 403);
  assert.equal((await ask("list", { ...as, body: undefined })).headers.get("access-control-allow-origin"), null);
  assert.deepEqual(siteProblems({ ...site, askedFrom: ["https://hifth.app.example"] }).length, 1);
});
