#!/usr/bin/env node
// Is everything the hifth.app sign-up list needs still in place?
//
//   node .claude/skills/deploy-site/scripts/list-ready.mjs                 one line per check
//   node .claude/skills/deploy-site/scripts/list-ready.mjs --session-start for the SessionStart hook:
//        silent when all is in place; otherwise says what is missing, the step that fixes it,
//        and tells the session to ask the owner once. Always exits 0 in that mode.
//
// What it checks, in the order of "Opening the list, in order" (deploy-site skill):
//   the watch-only mail record, Resend's sending pointer and signing key (public DNS),
//   the list's saved settings by name (read from .env.encrypted, never decrypted),
//   and the database door (one call with the site's public key, read from .env).
// It prints names and states only, never a value. A check that could not run says so.
// Runs on the laptop's bare node (v18) as well as Node 22.
import { readFileSync, existsSync } from "node:fs";
import { resolveTxt, resolveCname, resolveMx } from "node:dns/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const STEPS = "the deploy-site skill, \"Opening the list, in order\"";
const NAMES = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "LIST_KEY", "TURNSTILE_SECRET"];

export const CHECKS = [
  { id: "dmarc", what: "the watch-only mail record at _dmarc.hifth.app", fix: "make hifth-app-site ARGS=\"--account <id> --dmarc\" (the owner, in their own terminal)" },
  { id: "resend-sending", what: "Resend's sending pointer at send.news.hifth.app", fix: "Resend → Domains → news.hifth.app → Auto configure (Cloudflare), then Verify" },
  { id: "resend-signing", what: "Resend's signing key at resend._domainkey.news.hifth.app", fix: "Resend → Domains → news.hifth.app → Auto configure (Cloudflare), then Verify" },
  { id: "list-settings", what: `the list's saved settings (${NAMES.join(", ")})`, fix: "the secrets skill; each is saved with make env-set NAME=<name>" },
  { id: "resend-key", what: "the saved Resend sending key RESEND_API_KEY", fix: "Resend → API Keys → Create (Sending access, news.hifth.app), then pbpaste | make env-set NAME=RESEND_API_KEY in the owner's own terminal" },
  { id: "door", what: "the database door serving the list's functions", fix: "the manage-database skill, \"Re-save the web door's settings\"" },
];

/** Names saved in a dotenvx file, read from the left of each `=`; values are never looked at. */
export function savedNames(text) {
  const names = new Set();
  for (const line of text.split("\n")) {
    const m = /^\s*([A-Z_][A-Z0-9_]*)\s*=/.exec(line);
    if (m) names.add(m[1]);
  }
  return names;
}

/** Turns check results into report lines. results: { [id]: { state: ok|missing|unknown, why? } } */
export function judge(results, { sessionStart }) {
  const bad = CHECKS.filter((c) => results[c.id]?.state !== "ok");
  if (sessionStart) {
    if (!bad.length) return { ok: true, lines: [] };
    const lines = ["hifth.app sign-up list: not everything it needs is in place."];
    for (const c of bad) {
      const r = results[c.id] ?? { state: "unknown", why: "not run" };
      const head = r.state === "unknown" ? `could not check ${c.what} (${r.why ?? "no reason given"})` : `missing: ${c.what}`;
      lines.push(`  - ${head}. Fix: ${c.fix}.`);
    }
    lines.push(`  The steps, in order: ${STEPS}.`);
    lines.push("Ask the owner with AskUserQuestion at the start of this session: fix it now, or not this session (the list stays closed, or the check stays blind, until it is done).");
    return { ok: false, lines };
  }
  const lines = CHECKS.map((c) => {
    const r = results[c.id] ?? { state: "unknown", why: "not run" };
    const result = r.state === "ok" ? "ok" : r.state === "missing" ? "missing" : "unknown";
    const msg = r.state === "ok" ? c.what : r.state === "missing" ? `${c.what}; fix: ${c.fix}` : `could not check ${c.what}: ${r.why}`;
    return `ev=list_ready check=${c.id} result=${result} msg="${msg.replace(/"/g, "'")}"`;
  });
  return { ok: !bad.length, lines };
}

async function dns(fn, ...args) {
  try {
    return { value: await fn(...args) };
  } catch (error) {
    if (error.code === "ENOTFOUND" || error.code === "ENODATA") return { value: null };
    return { error: error.code ?? error.message };
  }
}

function plainSetting(text, name) {
  const m = new RegExp(`^\\s*${name}\\s*=\\s*(.*)$`, "m").exec(text);
  if (!m) return null;
  return m[1].trim().replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
}

async function run(root) {
  const results = {};
  const dmarc = await dns(resolveTxt, "_dmarc.hifth.app");
  results.dmarc = dmarc.error ? { state: "unknown", why: `DNS: ${dmarc.error}` }
    : { state: (dmarc.value ?? []).some((r) => r.join("").startsWith("v=DMARC1")) ? "ok" : "missing" };

  const cname = await dns(resolveCname, "send.news.hifth.app");
  const mx = cname.value?.length ? cname : await dns(resolveMx, "send.news.hifth.app");
  results["resend-sending"] = mx.error ? { state: "unknown", why: `DNS: ${mx.error}` } : { state: mx.value?.length ? "ok" : "missing" };

  const dkim = await dns(resolveTxt, "resend._domainkey.news.hifth.app");
  results["resend-signing"] = dkim.error ? { state: "unknown", why: `DNS: ${dkim.error}` }
    : { state: (dkim.value ?? []).some((r) => r.join("").includes("p=")) ? "ok" : "missing" };

  const encPath = resolve(root, ".env.encrypted");
  if (!existsSync(encPath)) {
    results["list-settings"] = results["resend-key"] = { state: "unknown", why: "no .env.encrypted here" };
  } else {
    const names = savedNames(readFileSync(encPath, "utf8"));
    results["list-settings"] = { state: NAMES.every((n) => names.has(n)) ? "ok" : "missing" };
    results["resend-key"] = { state: names.has("RESEND_API_KEY") ? "ok" : "missing" };
  }

  const plainPath = resolve(root, ".env");
  const plain = existsSync(plainPath) ? readFileSync(plainPath, "utf8") : "";
  const url = plainSetting(plain, "SUPABASE_URL");
  const key = plainSetting(plain, "SUPABASE_PUBLISHABLE_KEY");
  if (!url || !key || url.startsWith("encrypted:") || key.startsWith("encrypted:")) {
    results.door = { state: "unknown", why: "no plain settings here; make env-bootstrap" };
  } else {
    try {
      const res = await fetch(`${url.replace(/\/+$/, "")}/rest/v1/rpc/hifth_list_ready_no_such_function`, {
        method: "POST",
        headers: { apikey: key, "content-type": "application/json" },
        body: "{}",
        signal: AbortSignal.timeout(8000),
      });
      const body = await res.json().catch(() => ({}));
      results.door = res.status === 404 && body.code === "PGRST202" ? { state: "ok" }
        : { state: "missing", why: `answered ${res.status} ${body.code ?? ""}`.trim() };
    } catch (error) {
      results.door = { state: "unknown", why: `could not reach it (${error.name})` };
    }
  }
  return results;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sessionStart = process.argv.includes("--session-start");
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  run(root)
    .then((results) => {
      const { ok, lines } = judge(results, { sessionStart });
      for (const l of lines) console.log(l);
      process.exit(sessionStart || ok ? 0 : 1);
    })
    .catch((error) => {
      console.log(`hifth.app sign-up list: the readiness check could not run (${error.message}). Run node .claude/skills/deploy-site/scripts/list-ready.mjs to see why.`);
      process.exit(sessionStart ? 0 : 2);
    });
}
