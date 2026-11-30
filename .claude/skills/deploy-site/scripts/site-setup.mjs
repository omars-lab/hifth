#!/usr/bin/env node
/**
 * Set up hifth.app's Cloudflare project before its first upload, with the saved keys.
 *
 *   --account <id>        required: the account the owner named. The saved account id must be
 *                         this one, or nothing is called (and the saved id is not printed)
 *   --attach              attach hifth.app to the project, unless it already is
 *   --send NAME[,NAME…]   send these saved settings to the project as secrets (only the names in
 *                         SENDABLE, and only ones saved in the keys file)
 *
 * With neither it only says which of SENDABLE are set on the project and how hifth.app stands.
 *
 * Nothing here prints a value: no setting, no token, no saved account id. Only names, "set" or
 * "not set", the domain's status, and Cloudflare's own error codes. Must run inside dotenvx
 * (make hifth-app-site does), so it uses the saved Cloudflare keys.
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const API = "https://api.cloudflare.com/client/v4";
const DOMAIN = "hifth.app";

/** The site's settings this may send. Each one is saved in the keys file before it is sent. */
export const SENDABLE = ["TURNSTILE_SECRET", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "LIST_KEY"];

const errorsOf = (body) => (body?.errors ?? []).map((e) => `${e.code}: ${e.message}`).join("; ") || "no reason given";

async function ask(fetch, env, path, method = "GET", body) {
  const r = await fetch(`${API}/accounts/${env.CLOUDFLARE_ACCOUNT_ID}${path}`, {
    method,
    headers: { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  let json = null;
  try {
    json = await r.json();
  } catch {
    json = null;
  }
  return { ok: r.ok && json?.success === true, body: json, status: r.status };
}

/** The whole job, with the network and the printing handed in, so it can be tested. */
export async function siteSetup({
  env = process.env,
  project = env.HIFTH_APP_PAGES_PROJECT || "hifth-app",
  fetch = globalThis.fetch,
  say = console.log,
  account,
  attach = false,
  send = [],
} = {}) {
  const missing = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"].filter((k) => !env[k]);
  if (missing.length) {
    say(`✗ ${missing.join(" and ")} not loaded. Run this through make hifth-app-site, which loads the saved keys.`);
    return false;
  }
  if (!account || env.CLOUDFLARE_ACCOUNT_ID !== account) {
    say(`✗ The saved account id is not the account given with --account (${account ?? "none given"}). Nothing was changed. Check which account holds hifth.app before going on.`);
    return false;
  }
  for (const name of send) {
    if (!SENDABLE.includes(name)) {
      say(`✗ ${name} is not one the site takes from here (${SENDABLE.join(", ")}). Nothing was sent.`);
      return false;
    }
    if (!env[name]) {
      say(`✗ ${name} is not saved in the keys file, so there is nothing to send. The owner saves it: make env-set NAME=${name}. Nothing was sent.`);
      return false;
    }
  }
  const base = `/pages/projects/${project}`;
  let ok = true;

  const domains = await ask(fetch, env, `${base}/domains`);
  if (!domains.ok) {
    say(`✗ Could not look at the project's domains (${domains.status}, ${errorsOf(domains.body)}).`);
    return false;
  }
  const mine = (domains.body.result ?? []).find((d) => d.name === DOMAIN);
  if (mine) {
    say(`  ${DOMAIN}: already attached, ${mine.status}`);
    // A domain can stay pending for good (no address record, say); Cloudflare's own words say why.
    if (mine.status !== "active") {
      const v = mine.verification_data ?? {};
      const c = mine.validation_data ?? {};
      say(`    check of the domain: ${[v.status ?? "unknown", v.error_message].filter(Boolean).join(", ")}`);
      say(`    certificate: ${c.status ?? "unknown"}${c.method ? ` (${c.method})` : ""}${c.error_message ? `, ${c.error_message}` : ""}`);
    }
  }
  else if (!attach) say(`  ${DOMAIN}: not attached (run again with --attach)`);
  else {
    const made = await ask(fetch, env, `${base}/domains`, "POST", { name: DOMAIN });
    if (!made.ok) {
      say(`✗ Cloudflare would not attach ${DOMAIN} (${made.status}, ${errorsOf(made.body)}).`);
      ok = false;
    } else say(`  ${DOMAIN}: attached, ${made.body.result?.status ?? "status unknown"} (it turns active once Cloudflare has checked the domain)`);
  }

  if (send.length) {
    const env_vars = Object.fromEntries(send.map((n) => [n, { type: "secret_text", value: env[n] }]));
    const sent = await ask(fetch, env, base, "PATCH", { deployment_configs: { production: { env_vars } } });
    if (!sent.ok) {
      say(`✗ Cloudflare refused the settings (${sent.status}, ${errorsOf(sent.body)}).`);
      return false;
    }
    say(`  Sent ${send.join(", ")} to "${project}" as secrets. The live site uses them from its next upload.`);
  }

  const got = await ask(fetch, env, base);
  if (!got.ok) {
    say(`✗ Cloudflare would not show the settings of "${project}" (${got.status}, ${errorsOf(got.body)}).`);
    return false;
  }
  const vars = got.body.result?.deployment_configs?.production?.env_vars ?? {};
  for (const name of SENDABLE) say(`  ${name}: ${vars[name] != null ? "set" : "not set"}`);
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(dirname(process.argv[1]), process.argv[1])) {
  const args = process.argv.slice(2);
  const value = (flag) => {
    const at = args.indexOf(flag);
    return at === -1 ? undefined : args[at + 1];
  };
  const sendList = value("--send");
  const ok = await siteSetup({
    account: value("--account"),
    attach: args.includes("--attach"),
    send: sendList ? sendList.split(",").filter(Boolean) : [],
  });
  process.exit(ok ? 0 : 1);
}
