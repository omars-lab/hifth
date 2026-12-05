import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  WRONG_KEY_CALLS,
  blank,
  callsMissing,
  expectedPaths,
  judgeDoorOpen,
  judgeGraphql,
  judgeListing,
  judgeRead,
  judgeUnserved,
  judgeWrite,
  judgeWrongKey,
  listingRefusedToPublic,
  servedSchemas,
  splitSig,
  tablesIn,
  unservedSchemas,
} from "./db-front-door.mjs";

const webCallable = JSON.parse(readFileSync(new URL("../supabase/web-callable.json", import.meta.url), "utf8"));
const expected = expectedPaths(webCallable);

test("the public key should see the root and exactly the allowed functions", () => {
  assert.deepEqual(expected, ["/", "/rpc/notify_add", "/rpc/notify_confirm", "/rpc/notify_leave", "/rpc/notify_tidy"]);
});

test("only the sign-up functions' own section is served; the library's and the list's tables are not", () => {
  assert.deepEqual(servedSchemas(webCallable), ["notify_api"]);
  const unserved = unservedSchemas(webCallable, ["notify.people", "public.qul_words"]);
  for (const s of ["public", "notify", "graphql_public"]) assert.ok(unserved.includes(s), s);
  assert.ok(!unserved.includes("notify_api"));
});

test("a function written without its section is refused, with the fix", () => {
  assert.deepEqual(splitSig("notify_api.notify_add(text,text)"), { schema: "notify_api", name: "notify_add" });
  assert.throws(() => splitSig("notify_add(text)"), /write it as notify_api\.notify_add/);
});

test("a section that should not be served must answer not served", () => {
  assert.equal(judgeUnserved(406, { code: "PGRST106" }), null);
  assert.match(judgeUnserved(200, { paths: {} }), /serves it/);
  assert.match(judgeUnserved(503, { code: "PGRST002" }), /instead of "not served"/);
});

test("every allowed function has a wrong-key call written for it", () => {
  assert.deepEqual(callsMissing(webCallable), []);
  assert.deepEqual(callsMissing({ anon: { "notify_api.notify_new(text)": "x" } }), ["notify_api.notify_new(text)"]);
  for (const args of Object.values(WRONG_KEY_CALLS)) assert.equal(args.p_key, "wrong");
});

test("a table in the listing, or a missing function, fails the listing", () => {
  const paths = (list) => ({ paths: Object.fromEntries(list.map((p) => [p, {}])) });
  assert.equal(judgeListing(200, paths(expected), expected), null);
  assert.match(judgeListing(200, paths([...expected, "/qul_words"]), expected), /can see \/qul_words/);
  assert.match(judgeListing(200, paths(expected.filter((p) => p !== "/rpc/notify_add")), expected), /cannot see \/rpc\/notify_add/);
});

test("a listing that did not answer is a failure, not a pass", () => {
  assert.match(judgeListing(404, null, expected), /did not answer/);
  assert.match(judgeListing(401, { message: "no" }, expected), /did not answer/);
});

test("a table read that answers at all, even empty, is an open door", () => {
  assert.match(judgeRead(200), /can read it/);
  assert.match(judgeRead(206), /can read it/);
  for (const shut of [401, 403, 404, 406]) assert.equal(judgeRead(shut), null);
  assert.match(judgeRead(500), /unexpected/);
});

test("a write that lands is an open door", () => {
  assert.match(judgeWrite(201), /could write/);
  assert.match(judgeWrite(204), /could write/);
  for (const shut of [401, 403, 404, 405]) assert.equal(judgeWrite(shut), null);
});

test("an allowed function must be reached and must say not allowed to a wrong key", () => {
  assert.equal(judgeWrongKey(401, { code: "42501" }), null);
  assert.equal(judgeWrongKey(403, { code: "42501" }), null);
  assert.match(judgeWrongKey(204, null), /ran with a wrong list key/);
  assert.match(judgeWrongKey(404, { code: "PGRST202" }), /cannot be reached/);
  assert.match(judgeWrongKey(400, { code: "22023" }), /instead of "not allowed"/);
});

test("GraphQL passes when it is off or shows none of our tables", () => {
  const tables = ["public.qul_words", "notify.people"];
  assert.equal(judgeGraphql(200, { errors: [{ message: "pg_graphql extension is not enabled." }] }, tables), null);
  assert.equal(judgeGraphql(406, { code: "PGRST106" }, tables), null);
  assert.equal(judgeGraphql(200, { data: { __schema: { types: [{ name: "Query" }] } } }, tables), null);
  assert.match(judgeGraphql(200, { data: { __schema: { types: [{ name: "qul_words" }] } } }, tables), /shows qul_words/);
  assert.match(judgeGraphql(200, { data: { __schema: { types: [{ name: "People" }] } } }, tables), /shows people/);
  assert.match(judgeGraphql(500, { message: "?" }, tables), /does not know/);
});

test("the tables come from the migrations, so a new one is tried without editing the test", () => {
  const sql = ["create table notify.people (id int);", "CREATE TABLE IF NOT EXISTS public.qul_words (x int);", "create table public.new_thing ();"];
  assert.deepEqual(tablesIn(sql), ["notify.people", "public.new_thing", "public.qul_words"]);
});

test("a 20-letter project id is blanked in anything printed", () => {
  assert.equal(blank("project abcdefghijklmnopqrst said no"), "project <ref> said no");
});

test("a door that is off or does not serve the list's section stops the run with one line", () => {
  assert.equal(judgeDoorOpen(401, { code: "42501" }), null);
  assert.equal(judgeDoorOpen(403, { code: "42501" }), null);
  assert.equal(judgeDoorOpen(204, null), null, "a function that runs is reached; the wrong-key check reports it");
  assert.match(judgeDoorOpen(406, { code: "PGRST106" }), /does not serve notify_api/);
  assert.match(judgeDoorOpen(404, { code: "PGRST202" }), /function is missing/);
  assert.match(judgeDoorOpen(503, null), /switched off/);
  assert.match(judgeDoorOpen(404, null), /switched off/);
  // A door that is on but cannot read the database's layout answers 503 with its own code; it must
  // not be told to "switch it on", which it already is.
  assert.match(judgeDoorOpen(503, { code: "PGRST002", message: "Could not query the database for the schema cache. Retrying." }), /cannot read the database's layout/);
  assert.doesNotMatch(judgeDoorOpen(503, { code: "PGRST002" }), /switched off/);
  assert.match(judgeDoorOpen(503, { code: "PGRST002" }), /make db-door-log/, "the door's own log says why; the line names the command that reads it");
  // Any other refusal names the code and the door's own words, so the line says what it met.
  assert.match(judgeDoorOpen(500, { code: "PGRST999", message: "something new" }), /PGRST999.*something new/);
});

test("the hosted project's refusal of the listing to the public key is told apart from a door that is off", () => {
  const refused = { message: "Access to schema is forbidden", hint: "Accessing the schema via the Data API is only allowed using a secret API key." };
  assert.equal(listingRefusedToPublic(401, refused), true);
  assert.equal(listingRefusedToPublic(403, refused), true);
  assert.equal(listingRefusedToPublic(503, null), false);
  assert.equal(listingRefusedToPublic(406, { code: "PGRST106", message: "Invalid schema: public" }), false);
  assert.equal(listingRefusedToPublic(200, { paths: {} }), false);
});

test("the listing refused in Supabase's wording of 2026-12-05 counts as refused too", () => {
  // Seen live on 2026-12-05: a 401 with no code, only this message and hint.
  const refused = { message: "Secret API key required", hint: "Only secret API keys can be used for this endpoint." };
  assert.equal(listingRefusedToPublic(401, refused), true);
  assert.equal(listingRefusedToPublic(401, { message: "Invalid API key" }), false);
});

test("a served section is caught by its no-such-table answer, which needs no listing", () => {
  assert.equal(judgeUnserved(406, { code: "PGRST106" }), null);
  assert.match(judgeUnserved(404, { code: "PGRST205" }), /serves it/);
  assert.match(judgeUnserved(200, []), /serves it/);
  assert.match(judgeUnserved(503, null), /instead of "not served"/);
});
