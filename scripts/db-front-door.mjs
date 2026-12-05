#!/usr/bin/env node
// Knocks on the database's public door the way an outsider would: plain web calls to Supabase's
// web interface (the same addresses its JavaScript library calls), carrying only the public key
// that hifth.app's pages hold. It passes only when the web interface serves the sign-up
// functions' own section and no other, the key reaches exactly the functions in
// supabase/web-callable.json, each of those answers "not allowed" to a wrong list key, and every
// table we have refuses it.
//
//   node scripts/db-front-door.mjs            the local copy (supabase start first); also tries writes
//   make db-front-door-live                   the live project, read-only (also run by
//                                             make qul-store-check); it loads SUPABASE_URL and
//                                             SUPABASE_PUBLISHABLE_KEY, never printed
//
// A door that could not be tried is a failure, never a pass: the four functions must be seen
// answering, so a web interface that is off, or a wrong address, turns this red.
// Nothing is printed that came with the key or the address; a 20-letter project id is blanked.

import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
export const blank = (text) => String(text).replace(/\b[a-z]{20}\b/g, "<ref>");

// How each allowed function is called with a wrong list key. A new function in
// web-callable.json without a line here fails the run (callsMissing), so none goes untried.
export const WRONG_KEY_CALLS = {
  "notify_api.notify_add(text,text,text,text)": { p_key: "wrong", p_email: "door-test@example.invalid", p_lang: "en", p_confirm: "door-test" },
  "notify_api.notify_confirm(text,text)": { p_key: "wrong", p_code: "door-test" },
  "notify_api.notify_leave(text,text)": { p_key: "wrong", p_code: "door-test" },
  "notify_api.notify_tidy(text)": { p_key: "wrong" },
};

// Sections the web interface must never serve, besides those of our own tables.
const NEVER_SERVED = ["public", "graphql_public", "auth", "storage", "extensions"];

/** "notify_api.notify_add(text,…)" → { schema: "notify_api", name: "notify_add" }. */
export function splitSig(sig) {
  const m = /^([a-z_0-9]+)\.([a-z_0-9]+)\(/i.exec(sig);
  if (!m) throw new Error(`supabase/web-callable.json: "${sig}" is not schema.name(args); write it as notify_api.notify_add(text,…)`);
  return { schema: m[1], name: m[2] };
}

/** The sections the web interface should serve: the ones the allowed functions live in. */
export function servedSchemas(webCallable) {
  return [...new Set(Object.keys(webCallable.anon ?? {}).map((sig) => splitSig(sig).schema))].sort();
}

/** The sections that must answer "not served": every table's section and the usual ones. */
export function unservedSchemas(webCallable, tables) {
  const served = servedSchemas(webCallable);
  return [...new Set([...NEVER_SERVED, ...tables.map((t) => t.split(".")[0])])].filter((s) => !served.includes(s)).sort();
}

/** The addresses the public key should see in one section's listing: "/" and one per allowed function there. */
export function expectedPaths(webCallable, schema = servedSchemas(webCallable)[0]) {
  const names = Object.keys(webCallable.anon ?? {})
    .map(splitSig)
    .filter((f) => f.schema === schema)
    .map((f) => `/rpc/${f.name}`);
  return ["/", ...names].sort();
}

export function callsMissing(webCallable) {
  return Object.keys(webCallable.anon ?? {}).filter((sig) => !WRONG_KEY_CALLS[sig]);
}

/** Every table the migrations create, as schema.name. A new table is tried without editing this file. */
export function tablesIn(sqlTexts) {
  const found = new Set();
  for (const sql of sqlTexts)
    for (const m of sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([a-z_]+)\.([a-z_0-9]+)/gi)) found.add(`${m[1]}.${m[2]}`.toLowerCase());
  return [...found].sort();
}

/** The root listing must name exactly the expected addresses: no table, no other function. */
export function judgeListing(status, body, expected) {
  if (status !== 200) return `the web interface's listing did not answer (status ${status}); is it switched on?`;
  const paths = Object.keys(body?.paths ?? {}).sort();
  const extra = paths.filter((p) => !expected.includes(p));
  const missing = expected.filter((p) => !paths.includes(p));
  if (extra.length) return `the public key can see ${extra.join(", ")}, which supabase/web-callable.json does not allow`;
  if (missing.length) return `the public key cannot see ${missing.join(", ")}, which the sign-up form needs`;
  return null;
}

/**
 * A section that is not ours to serve must answer "not served" (406, code PGRST106) when asked
 * for a made-up table in it. A served section answers "no such table" (PGRST205) or a listing.
 */
export function judgeUnserved(status, body) {
  if (status === 406 && body?.code === "PGRST106") return null;
  if (status === 200 || body?.code === "PGRST205" || body?.code === "42P01")
    return "the web interface serves it; only the sign-up functions' own section should be";
  return `it answered ${status} (${body?.code ?? "no code"}) instead of "not served"`;
}

/**
 * The first allowed function, called with a wrong key, shows whether the door is there at all.
 * Anything but "reached" stops the run with this one line, rather than twenty that share a cause.
 */
export function judgeDoorOpen(status, body) {
  if (status >= 200 && status < 300) return null; // reached; the wrong-key check says what is wrong
  if ((status === 401 || status === 403) && body?.code === "42501") return null;
  if (status === 406 && body?.code === "PGRST106")
    return "the web interface is on but does not serve notify_api: add it to the exposed sections in the project's settings (supabase/config.toml [api] schemas locally)";
  if (body?.code === "PGRST202")
    return "the door serves notify_api but the function is missing: push the database change that adds it (supabase db push)";
  if (body?.code === "PGRST002")
    return `the web interface is on but cannot read the database's layout (status ${status}, PGRST002): wait a minute and run this again; if it stays, read why in the door's own log with make db-door-log (a section it serves may be missing, or it may still be running old settings)`;
  const said = body?.code ? ` (${body.code}: ${body.message ?? "no message"})` : "";
  return `the web interface looks switched off or unreachable (status ${status})${said}: switch it on in the project's settings, serving notify_api only, then run this again`;
}

/**
 * Hosted projects refuse the root listing to the public key ("Access to schema is forbidden";
 * Supabase changelog 42949, April 2026). That hides more, not less, so it is not a problem; the
 * wrong-key calls then prove the functions are reachable.
 */
export function listingRefusedToPublic(status, body) {
  if (status !== 401 && status !== 403) return false;
  // Two wordings seen: April 2026's, and "Secret API key required" (live, 2026-12-05).
  return /access to schema is forbidden|only allowed using a secret api key|secret api key required|only secret api keys can be used/i.test(`${body?.message ?? ""} ${body?.hint ?? ""}`);
}

/** A table read with the public key must be refused. A 200, even with no rows, means the door is open. */
export function judgeRead(status) {
  if (status === 200 || status === 206) return "the public key can read it (an empty answer still means the door is open)";
  if ([401, 403, 404, 406].includes(status)) return null;
  return `unexpected answer ${status}; it neither refused nor answered clearly`;
}

/** A write with the public key must be refused (tried on the local copy only). */
export function judgeWrite(status) {
  if (status >= 200 && status < 300) return "the public key could write to it";
  if ([401, 403, 404, 405, 406].includes(status)) return null;
  return `unexpected answer ${status} to a write`;
}

/**
 * An allowed function called with a wrong list key must be reached and must say "not allowed"
 * (Postgres code 42501, which the web interface sends as 401 or 403). A 404 means the function
 * cannot be reached, which breaks the sign-up form; a 2xx means it ran without the key.
 */
export function judgeWrongKey(status, body) {
  if (status >= 200 && status < 300) return "it ran with a wrong list key";
  if (status === 404) return "it cannot be reached through the web interface, so the sign-up form would fail";
  if ((status === 401 || status === 403) && body?.code === "42501") return null;
  return `it answered ${status} (${body?.code ?? "no code"}) instead of "not allowed"`;
}

/** The GraphQL door must be off or show none of our tables. */
export function judgeGraphql(status, body, tables) {
  const text = JSON.stringify(body ?? {});
  if (/pg_graphql extension is not enabled/i.test(text)) return null;
  if (status === 404) return null;
  if (status === 406 && body?.code === "PGRST106") return null; // its section is not served
  const types = (body?.data?.__schema?.types ?? []).map((t) => String(t.name).toLowerCase());
  if (status === 200 && body?.data) {
    const seen = tables.map((t) => t.split(".")[1]).filter((name) => types.some((ty) => ty === name || ty === name.replace(/_(\w)/g, (_, c) => c)));
    return seen.length ? `GraphQL shows ${seen.join(", ")} to the public key` : null;
  }
  return `GraphQL answered ${status} in a way this test does not know; look at it by hand`;
}

// --- talking to the door --------------------------------------------------------------------

function target(live) {
  if (live) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return { problem: "SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are not set. Run it as: make db-front-door-live (the secrets skill says how to save them)" };
    return { url: url.replace(/\/+$/, ""), key };
  }
  const res = spawnSync("supabase", ["--workdir", process.env.SUPABASE_WORKDIR ?? ROOT, "status", "-o", "json"], { encoding: "utf8" });
  const line = String(res.stdout ?? "").slice(String(res.stdout ?? "").indexOf("{"));
  try {
    const st = JSON.parse(line);
    return { url: String(st.API_URL).replace(/\/+$/, ""), key: st.PUBLISHABLE_KEY ?? st.ANON_KEY };
  } catch {
    return { problem: "hifth's local copy is not running. Run: supabase start" };
  }
}

async function call(t, path, { method = "GET", headers = {}, body } = {}) {
  const res = await fetch(`${t.url}${path}`, {
    method,
    headers: { apikey: t.key, "Content-Type": "application/json", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null; // not JSON: the judges then go by the status alone
  }
  return { status: res.status, body: json };
}

export async function main(argv = process.argv.slice(2)) {
  const live = argv.includes("--live");
  const where = live ? "live" : "local";
  const say = (check, problem) => {
    const line = `ev=door where=${where} check=${check} result=${problem ? "problem" : "ok"}${problem ? ` msg="${blank(problem)}"` : ""}`;
    (problem ? console.error : console.log)(line);
    return problem ? 1 : 0;
  };

  const webCallable = JSON.parse(readFileSync(join(ROOT, "supabase/web-callable.json"), "utf8"));
  const migrations = join(ROOT, "supabase/migrations");
  const tables = tablesIn(readdirSync(migrations).filter((f) => f.endsWith(".sql")).map((f) => readFileSync(join(migrations, f), "utf8")));
  let failures = 0;

  const missing = callsMissing(webCallable);
  if (missing.length) failures += say("every-function-tried", `no wrong-key call is written for ${missing.join(", ")}; add one to WRONG_KEY_CALLS`);

  const t = target(live);
  if (t.problem) {
    say("reach", t.problem);
    return 1;
  }

  try {
    // Is the door there at all? If not, one line that names the fix, and stop.
    const [firstSig, firstArgs] = Object.entries(WRONG_KEY_CALLS).find(([sig]) => webCallable.anon?.[sig]) ?? [];
    if (firstSig) {
      const { schema, name } = splitSig(firstSig);
      const probe = await call(t, `/rest/v1/rpc/${name}`, { method: "POST", headers: { "Content-Profile": schema }, body: firstArgs });
      const off = judgeDoorOpen(probe.status, probe.body);
      if (off) {
        say("door", off);
        return 1;
      }
    }

    // Each served section lists exactly its allowed functions and no table. A hosted project
    // may refuse the listing to the public key altogether, which hides more, so it passes.
    for (const schema of servedSchemas(webCallable)) {
      const root = await call(t, "/rest/v1/", { headers: { Accept: "application/openapi+json", "Accept-Profile": schema } });
      if (listingRefusedToPublic(root.status, root.body)) {
        console.log(`ev=door where=${where} check=listing:${schema} result=ok msg="the listing is refused to the public key, as Supabase does on hosted projects; the wrong-key calls below prove the functions are reachable"`);
        continue;
      }
      failures += say(`listing:${schema}`, judgeListing(root.status, root.body, expectedPaths(webCallable, schema)));
    }

    // Every other section is not served at all: a made-up table in it must answer "not served",
    // which needs no listing, so it reads the same on the local copy and the hosted project.
    for (const schema of unservedSchemas(webCallable, tables)) {
      const probe = await call(t, "/rest/v1/door_test_no_such_table?limit=1", { headers: { "Accept-Profile": schema } });
      failures += say(`not-served:${schema}`, judgeUnserved(probe.status, probe.body));
    }

    for (const table of tables) {
      const [schema, name] = table.split(".");
      const read = await call(t, `/rest/v1/${name}?select=*&limit=1`, { headers: { "Accept-Profile": schema } });
      failures += say(`read:${table}`, judgeRead(read.status));
      if (!live) {
        const write = await call(t, `/rest/v1/${name}`, { method: "POST", headers: { "Content-Profile": schema, Prefer: "return=minimal" }, body: {} });
        failures += say(`write:${table}`, judgeWrite(write.status));
      }
    }

    for (const [sig, args] of Object.entries(WRONG_KEY_CALLS)) {
      if (!webCallable.anon?.[sig]) continue;
      const { schema, name } = splitSig(sig);
      const res = await call(t, `/rest/v1/rpc/${name}`, { method: "POST", headers: { "Content-Profile": schema }, body: args });
      failures += say(`wrong-key:${name}`, judgeWrongKey(res.status, res.body));
    }

    const gql = await call(t, "/graphql/v1", { method: "POST", body: { query: "{__schema{types{name}}}" } });
    failures += say("graphql", judgeGraphql(gql.status, gql.body, tables));
  } catch (err) {
    say("reach", `the web interface could not be reached (${err.cause?.code ?? err.message}); is it running and switched on?`);
    return 1;
  }

  console.log(`ev=door_done where=${where} tables=${tables.length} problems=${failures}`);
  return failures ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = await main();
