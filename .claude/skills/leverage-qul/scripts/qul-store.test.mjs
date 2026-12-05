/**
 * The store's move-and-check script (.claude/skills/leverage-qul/scripts/qul-store.mjs), tested offline: the parts that
 * decide whether two stores match and whether a store is closed, plus the settings file it
 * holds the live project to.
 *
 * The settings check was earned the hard way on 2026-11-13: `supabase config push` asks
 * "[Y/n]" and takes an empty answer as yes, so a preview run with no input pushed the file's
 * local defaults live (email confirmation off, sign-ups on). The file now keeps sign-ups off,
 * and the Data API either off or showing only the mailing list's functions (since 2026-11-28),
 * and this test fails if it ever stops saying so.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  TABLES,
  compareFingerprints,
  LIST_FUNCTIONS,
  LIST_SCHEMA,
  configDiffProblems,
  sslEnforced,
  configProblems,
  fingerprintSql,
  folder,
  parseQueryOutput,
  postureProblems,
  postureSql,
  queryFailure,
  readLoginRights,
  readQueryArgs,
} from "./qul-store.mjs";

const CONFIG = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "supabase", "config.toml");

test("the fingerprint query covers every table, ordered by its key, and returns no row text", () => {
  const sql = fingerprintSql();
  for (const { name, key } of TABLES) {
    assert.match(sql, new RegExp(`from public\\.${name} r`));
    assert.ok(sql.includes(`order by ${key}`), `${name} ordered by ${key}`);
  }
  // Only the name, a count and a hash come back.
  assert.doesNotMatch(sql, /select \*/);
});

test("query output is read whether it is wrapped with a boundary or a bare array", () => {
  const wrapped = 'Initialising login role...\n{"boundary":"x","rows":[{"t":"a","n":1}],"warning":"w"}';
  assert.deepEqual(parseQueryOutput(wrapped), [{ t: "a", n: 1 }]);
  assert.deepEqual(parseQueryOutput('[{"t":"b"}]'), [{ t: "b" }]);
  assert.throws(() => parseQueryOutput("nothing here"));
});

const fp = (n, h) => TABLES.map(({ name }) => ({ t: name, n, h }));

test("two stores match only when every table has the same count and the same rows", () => {
  assert.deepEqual(compareFingerprints(fp(3, "aa"), fp(3, "aa")), []);
  assert.equal(compareFingerprints(fp(3, "aa"), fp(2, "aa")).length, TABLES.length);
  const sameCountDifferentRows = compareFingerprints(fp(3, "aa"), fp(3, "bb"));
  assert.match(sameCountDifferentRows[0], /same row count \(3\) but the rows differ/);
  assert.match(compareFingerprints(fp(3, "aa"), fp(3, "aa").slice(1))[0], /missing on the new store/);
});

// What `supabase config diff --output-format json` prints (version 3.4), with a made-up reference.
const diff = (changes) =>
  "Target: project hifth.app (abcdefghijklmnopqrst) · production\n" +
  JSON.stringify({ schema_version: 1, target: { project_ref: "abcdefghijklmnopqrst" }, changes, masked: [] });
const SAME = diff([]);

test("a closed store has no posture problems", () => {
  const rows = [{ check_name: "sign-ups", found: 0 }, { check_name: "tables without row rules", found: "0" }];
  assert.deepEqual(postureProblems({ rows, sslText: "SSL is being enforced.", configText: SAME }), []);
});

test("each way a store can drift open is reported", () => {
  const rows = [{ check_name: "rights the public roles hold on tables", found: "4" }];
  const problems = postureProblems({
    rows,
    sslText: "SSL is *NOT* being enforced.",
    configText: diff([{ path: ["auth", "enable_signup"], class: "update", declared: true, local: false, remote: true }]),
  });
  assert.deepEqual(problems, [
    "rights the public roles hold on tables: 4",
    "unencrypted connections are allowed",
    "live setting auth.enable_signup is true, supabase/config.toml says false",
  ]);
});

test("a live setting our file does not name is not drift; one it names is", () => {
  const configText = diff([
    { path: ["db", "ssl_enforcement", "enabled"], class: "remote_only", declared: false, local: null, remote: true },
    { path: ["db", "pooler", "max_client_conn"], class: "update", declared: true, local: 100, remote: 200 },
  ]);
  assert.deepEqual(configDiffProblems(configText), [
    "live setting db.pooler.max_client_conn is 200, supabase/config.toml says 100",
  ]);
});

test("a setting whose value is text is named but its value is not printed", () => {
  const configText = diff([{ path: ["auth", "site_url"], class: "update", declared: true, local: "a", remote: "b" }]);
  assert.deepEqual(configDiffProblems(configText), ["live setting auth.site_url differs from supabase/config.toml"]);
});

test("a settings preview that cannot be read fails the check instead of passing it", () => {
  assert.deepEqual(configDiffProblems("Remote API config is up to date."), [
    "the live settings could not be compared with supabase/config.toml (the preview printed no JSON)",
  ]);
});

test("the checked-in settings keep sign-ups off, and the Data API off or showing only the list's functions", () => {
  assert.deepEqual(configProblems(readFileSync(CONFIG, "utf8")), []);
});

test("the Data API may be on only when it shows the list's schema and nothing else", () => {
  const auth = [
    "[auth]",
    "enable_signup = false",
    "enable_anonymous_sign_ins = false",
    "[auth.email]",
    "enabled = false",
    "enable_confirmations = true",
  ].join("\n");
  const withApi = (lines) => ["[api]", ...lines, auth].join("\n");
  assert.deepEqual(configProblems(withApi(["enabled = false", 'schemas = ["public", "graphql_public"]'])), []);
  assert.deepEqual(configProblems(withApi(["enabled = true", 'schemas = ["notify_api"]'])), []);
  for (const schemas of ['["public", "graphql_public"]', '["notify_api", "public"]', '["public"]', "[]"]) {
    const problems = configProblems(withApi(["enabled = true", `schemas = ${schemas}`]));
    assert.equal(problems.length, 1, schemas);
    assert.match(problems[0], /\[api\] schemas should be \["notify_api"\]/);
  }
  assert.equal(configProblems(withApi(["enabled = true"])).length, 1, "no schemas line means Supabase's default, public");
});

test("the store check counts anything in the list's schema beyond its four functions", () => {
  const sql = postureSql();
  assert.match(sql, /tables or views in the list''s schema/);
  assert.match(sql, /functions in the list''s schema beyond its four/);
  assert.equal(LIST_SCHEMA, "notify_api");
  for (const f of LIST_FUNCTIONS) assert.ok(sql.includes(`'${f}'`), `${f} is one of the four`);
  // A right for a signed-in visitor is caught by the web-callable.json check: none is listed.
  assert.deepEqual(Object.keys(WEB_CALLABLE.authenticated ?? {}), []);
});

test("the settings check catches the defaults Supabase writes into a new settings file", () => {
  const defaults = [
    "[api]",
    "enabled = true",
    "[auth]",
    "enable_signup = true",
    "enable_anonymous_sign_ins = false",
    "[auth.email]",
    "enabled = true",
    "enable_confirmations = false",
    "[auth.sms]",
    "enable_signup = false",
  ].join("\n");
  const problems = configProblems(defaults);
  assert.equal(problems.length, 4);
  assert.match(problems.join("\n"), /\[api\] schemas should be \["notify_api"\]/);
  assert.match(problems.join("\n"), /\[auth\.email\] enable_confirmations should be true/);
  assert.match(problems.join("\n"), /\[auth\.email\] enabled should be false/);
});

test("the old email sign-up name no longer counts as off (version 3 renamed it)", () => {
  const old = ["[api]", "enabled = false", "[auth]", "enable_signup = false", "enable_anonymous_sign_ins = false",
    "[auth.email]", "enable_signup = false", "enable_confirmations = true"].join("\n");
  assert.deepEqual(configProblems(old), ["[auth.email] enabled should be false: email sign-ups must stay off"]);
});

test("every building script that talks to the store asks for an encrypted connection", () => {
  // The store refuses unencrypted connections; the scripts ask for encryption too, so a store
  // whose setting drifted back would still not be spoken to in the clear. Each gets psql's
  // settings from psqlEnv, which asks for encryption for anything but this laptop
  // (packages/etl/scripts/lib/psql.test.mjs holds that).
  const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
  for (const name of ["qul-page-fixture.mjs", "qul-page-fixtures-all.mjs", "ingest-qul-supabase.mjs"]) {
    const src = readFileSync(join(ROOT, "packages", "etl", "scripts", name), "utf8");
    const calls = src.split("execFileSync(findPsql()").slice(1);
    assert.ok(calls.length > 0, `${name} still calls psql`);
    for (const call of calls) {
      assert.match(call.slice(0, 400), /env: (?:psqlEnv\(DB\.address\)|PSQL_ENV),/, `${name} runs psql with psqlEnv's settings`);
    }
    if (!src.includes("env: psqlEnv(")) assert.match(src, /const PSQL_ENV = psqlEnv\(/, `${name} builds PSQL_ENV from psqlEnv`);
  }
});

// The live check asks the project the same questions supabase/tests/catalogue.test.sql asks the
// local copy: our three schemas, the secret key as well as the website's two, and the
// website's functions read from the one list in supabase/web-callable.json.
const WEB_CALLABLE = JSON.parse(readFileSync(join(dirname(CONFIG), "web-callable.json"), "utf8"));

test("the posture check covers our three schemas and every key, the secret one too", () => {
  const sql = postureSql();
  assert.match(sql, /in \('public', 'notify', 'notify_api'\)/);
  assert.doesNotMatch(sql, /in \('public', 'notify'\)/, "no check left looking at two schemas only");
  for (const role of ["anon", "authenticated", "service_role"]) assert.ok(sql.includes(`'${role}'`), `${role} is checked`);
  for (const check of ["not held to their row rules", "the secret key can run", "no fixed search path", "owned by someone other than"]) {
    assert.ok(sql.includes(check), `checks ${check}`);
  }
  assert.doesNotMatch(sql, /select \*/);
});

test("the posture check takes the website's functions from web-callable.json", () => {
  const sql = postureSql();
  for (const name of Object.keys(WEB_CALLABLE.anon)) assert.ok(sql.includes(`('anon', '${name}')`), `${name} allowed`);
  const madeUp = postureSql({ anon: { "public.made_up(text)": "x" }, authenticated: {} });
  assert.ok(madeUp.includes("('anon', 'public.made_up(text)')"));
  assert.ok(!madeUp.includes("('anon', 'notify_api.notify_add"), "only the list given is allowed");
});

test("a folder given as ~/... is read from the home folder", async () => {
  const { homedir } = await import("node:os");
  assert.equal(folder("~/.supabase/workdirs/x"), join(homedir(), ".supabase", "workdirs", "x"));
  assert.equal(folder("/tmp/a~b"), "/tmp/a~b");
});

// Version 3.4 of the Supabase command line (2026-12-02) refuses any statement against the live
// project from an agent unless it says --read-only; the posture check died before asking a thing.
test("the store's questions to the live project are read-only, so they need no confirmation", () => {
  const args = readQueryArgs("select 1");
  assert.deepEqual(args, ["db", "query", "--remote", "--read-only", "--output-format", "json", "select 1"]);
});

// Found 2026-12-03: the command line prints JSON only when it notices an agent is running it
// (Claude Code sets AI_AGENT); in the owner's own terminal or a background job it printed a text
// table, and the check failed with "exit unknown". So the format is asked for, never inferred.
test("the store's questions ask for JSON outright, so the check works outside an agent too", () => {
  const args = readQueryArgs("select 1");
  assert.equal(args[args.indexOf("--output-format") + 1], "json");
});

// The command line's refusal quotes the project's reference, which never reaches a chat or a log.
test("a refused question fails with one short line that names the fix, not the project", () => {
  const ref = "abcdefghijklmnopqrst";
  const err = Object.assign(new Error("Command failed: supabase ... select 1"), {
    status: 1,
    stdout: JSON.stringify({
      target: { kind: "linked", project_ref: ref },
      _tag: "Error",
      error: { code: "HostedMutationConsentRequiredError", message: `Confirmation required (target: ${ref}).` },
    }),
    stderr: `Target: project hifth.app (${ref}) · production\n`,
  });
  const line = queryFailure(err);
  assert.ok(!line.includes(ref), "the reference is left out");
  assert.ok(!line.includes("\n"), "one line");
  assert.match(line, /HostedMutationConsentRequiredError/);
  assert.match(line, /supabase --version|--read-only/);
});

test("a failure the command line did not explain still fails, with its exit status", () => {
  const line = queryFailure(Object.assign(new Error("boom"), { status: 7, stdout: "", stderr: "" }));
  assert.match(line, /exit 7/);
});

// Version 3.4 answers an agent in JSON, not the sentence; the check read "NO" while live refused
// unencrypted connections (2026-12-02).
test("the encryption setting is read from the command line's JSON reply as well as its sentence", () => {
  const json = (on) => `Target: x\n{"currentConfig":{"database":${on}},"appliedSuccessfully":true}`;
  assert.equal(sslEnforced(json(true)), true);
  assert.equal(sslEnforced(json(false)), false);
  assert.equal(sslEnforced("SSL is being enforced."), true);
  assert.equal(sslEnforced("SSL is *NOT* being enforced."), false);
  assert.equal(sslEnforced("something else"), false);
  assert.deepEqual(postureProblems({ rows: [], sslText: json(true), configText: SAME }), []);
});

const LOGINS_TEST = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "supabase", "tests", "logins.test.sql");

test("the tool logins' rights file says the same as the local database test, so live and local are held to one list", () => {
  const rights = readLoginRights();
  const sql = readFileSync(LOGINS_TEST, "utf8");
  const quoted = [...sql.matchAll(/\('([a-z_]+(?: [a-z_.]+)+)'\)/g)].map((m) => m[1]);
  assert.deepEqual(quoted.filter((q) => q.split(" ").length === 3).sort(), [...rights.tables].sort(), "table rights");
  assert.deepEqual(quoted.filter((q) => q.split(" ").length === 2).sort(), [...rights.functions].sort(), "function rights");
  const skip = /rolbypassrls[\s\S]*?\$\$ values ([^$]+)\$\$/.exec(sql)[1];
  assert.deepEqual([...skip.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]).sort(), [...rights.skipRowRules].sort(), "who skips row rules");
  for (const login of rights.logins) assert.ok(sql.includes(login), `${login} is in the local test`);
});

test("the posture check compares every tool login's live rights with the rights file, both ways", () => {
  const sql = postureSql();
  for (const line of [...readLoginRights().tables, ...readLoginRights().functions]) assert.ok(sql.includes(`('${line}')`), `${line} expected`);
  for (const check of ["rights beyond supabase/login-rights.json", "rights supabase/login-rights.json gives that the live project lacks", "logins that skip row rules beyond supabase/login-rights.json"]) {
    assert.ok(sql.includes(check), `checks ${check}`);
  }
  const fewer = postureSql(undefined, { logins: ["qul_reader"], tables: ["qul_reader select public.qul_words"], functions: [], skipRowRules: ["qul_reader"] });
  assert.ok(!fewer.includes("qul_loader insert"), "only the rights given are allowed");
  assert.match(sql, /cli_login_/, "the command line's own short-lived login is not counted as a tool");
});
