#!/usr/bin/env node
/**
 * Puts the email list's daily tidy (apps/landing/tidy/) live on hifth.app's Cloudflare account:
 * uploads the Worker, then sends its three settings as secrets, each value piped to wrangler on
 * standard input so it is never printed. Run through `make hifth-app-tidy-live`, which loads the
 * saved keys with dotenvx.
 *
 * Refuses unless the new account's token and id are both loaded, because without them wrangler
 * falls back to its own login, which is the other Cloudflare account. Prints setting names and
 * set or failed only; wrangler's own lines are passed on with any 32-character hex id masked.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const TIDY = join(ROOT, "apps/landing/tidy");
export const SECRETS = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "LIST_KEY"];

/** The names that must be loaded before anything is sent, in the order they are reported. */
export function missing(env) {
  return ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID", ...SECRETS].filter((n) => !env[n]);
}

/** wrangler's output with any account or object id masked, so nothing id-shaped reaches a log. */
export function mask(text) {
  return String(text).replace(/\b[0-9a-f]{32}\b/gi, "<id>");
}

function wrangler(args, input) {
  const r = spawnSync("wrangler", args, { cwd: TIDY, input, encoding: "utf8", env: process.env });
  const out = mask(`${r.stdout ?? ""}${r.stderr ?? ""}`).trim();
  return { ok: r.status === 0, out };
}

/**
 * Cloudflare will not schedule a Worker's timer until the account has a workers.dev name
 * (error 10063, met 2026-12-05). The tidy itself stays off that name (workers_dev = false in
 * its wrangler.toml); the account only needs one to exist. Gives it SUBDOMAIN when it has none.
 */
export const SUBDOMAIN = "hifth-app";

export async function ensureSubdomain(env, fetchImpl = fetch) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/workers/subdomain`;
  const headers = { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" };
  const now = await (await fetchImpl(url, { headers })).json();
  if (now.success && now.result?.subdomain) return { made: false, name: now.result.subdomain };
  const codes = (now.errors ?? []).map((e) => e.code);
  if (!codes.includes(10007)) throw new Error(`could not read the account's workers.dev name (Cloudflare codes: ${codes.join(",") || "none"})`);
  const put = await (await fetchImpl(url, { method: "PUT", headers, body: JSON.stringify({ subdomain: SUBDOMAIN }) })).json();
  if (!put.success) throw new Error(`could not give the account the workers.dev name ${SUBDOMAIN} (Cloudflare codes: ${(put.errors ?? []).map((e) => e.code).join(",") || "none"})`);
  return { made: true, name: put.result?.subdomain ?? SUBDOMAIN };
}

async function main() {
  const gone = missing(process.env);
  if (gone.length) {
    console.error(`✗ ${gone.join(", ")} not loaded. Run this through make hifth-app-tidy-live, which loads the saved keys. Without the token and id, wrangler would use its own login, a different Cloudflare account.`);
    console.error("ev=tidy_live_refused reason=keys_not_loaded");
    process.exit(2);
  }
  try {
    const sub = await ensureSubdomain(process.env);
    console.log(sub.made ? `✓ the account now has the workers.dev name ${sub.name} (the tidy stays off it)` : "✓ the account already has a workers.dev name");
  } catch (e) {
    console.error(`✗ ${e.message}`);
    console.error("ev=tidy_live_failed step=subdomain");
    process.exit(1);
  }
  const deploy = wrangler(["deploy"]);
  if (!deploy.ok) {
    console.error(deploy.out);
    console.error("ev=tidy_live_failed step=deploy");
    process.exit(1);
  }
  console.log("✓ the tidy Worker is uploaded, with its daily timer");
  for (const name of SECRETS) {
    const r = wrangler(["secret", "put", name], process.env[name]);
    if (!r.ok) {
      console.error(r.out);
      console.error(`ev=tidy_live_failed step=secret name=${name}`);
      process.exit(1);
    }
    console.log(`✓ ${name} set`);
  }
  console.log("ev=tidy_live_ok. The first run is at 04:17 UTC; its log line should read ev=tidy_ok removed=N.");
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
