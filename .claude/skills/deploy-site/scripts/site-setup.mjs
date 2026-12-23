#!/usr/bin/env node
/**
 * Set up hifth.app's Cloudflare project before its first upload, with the saved keys.
 *
 *   --account <id>        optional: the saved account id (CLOUDFLARE_ACCOUNT_ID) is used anyway.
 *                         Given, it must match the saved one, or nothing is called (and the saved
 *                         id is not printed). Not needed: the saved token only reaches hifth.app's
 *                         account, and every call names the hifth-app project or hifth.app's zone.
 *   --attach              attach hifth.app to the project, unless it already is
 *   --point               point hifth.app's own address at the project (a proxied CNAME in place of
 *                         its old A/AAAA/CNAME records; mail and other names untouched)
 *   --no-counting         stop Cloudflare adding its visitor-counting script (Web Analytics) to
 *                         hifth.app's pages (the automatic install is turned off, nothing deleted)
 *   --dmarc               add the watch-only mail record at _dmarc.hifth.app (p=none, reports to
 *                         hello@hifth.app); never a second one, and SPF and MX are left alone
 *   --spf-tidy            take the old registrar's forwarding out of hifth.app's sender list (SPF),
 *                         keeping the rest; one record edited in place, never a second
 *   --google-verify LINE  add Google Postmaster Tools' site-check line (google-site-verification=…,
 *                         or just the token) to hifth.app; only adds, never a second copy
 *   --cache               read only: how long Cloudflare tells browsers to keep a file from
 *                         hifth.app, and how many cache rules and page rules the domain has.
 *                         These decide what a visitor still gets from before an upload. Changes
 *                         nothing; changing one is a live change and the owner's yes.
 *   --limits              read only: the domain's limit rules (how often one caller may ask an
 *                         address before Cloudflare turns them away), and whether the address
 *                         that starts a sign-in is covered as the deploy steps ask. Changes
 *                         nothing; adding or changing the rule is the owner's.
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
export const SENDABLE = ["TURNSTILE_SECRET", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "LIST_KEY", "RESEND_API_KEY"];

export const errorsOf = (body) => (body?.errors ?? []).map((e) => `${e.code}: ${e.message}`).join("; ") || "no reason given";

export async function ask(fetch, env, path, method = "GET", body) {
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

/** A call on the hifth.app zone (DNS lives under the zone, not the account). */
export async function askZone(fetch, env, path, method = "GET", body) {
  const r = await fetch(`${API}${path}`, {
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

/**
 * Point hifth.app's own address at the project: one proxied CNAME to <project>.pages.dev in place
 * of the old address records. Only A, AAAA and CNAME records on hifth.app itself are replaced;
 * mail (MX), TXT and every other name are left alone. The old records are printed before they are
 * removed, so they can be put back by hand.
 */
async function pointDomain({ env, project, fetch, say }) {
  const target = `${project}.pages.dev`;
  const zones = await askZone(fetch, env, `/zones?name=${DOMAIN}&account.id=${env.CLOUDFLARE_ACCOUNT_ID}`);
  const zone = zones.ok ? zones.body.result?.[0] : null;
  if (!zone) {
    say(`✗ Could not find ${DOMAIN}'s zone on this account (${zones.status}, ${errorsOf(zones.body)}). Nothing was changed.`);
    return false;
  }
  const recs = await askZone(fetch, env, `/zones/${zone.id}/dns_records?name=${DOMAIN}`);
  if (!recs.ok) {
    say(`✗ Could not read ${DOMAIN}'s address records (${recs.status}, ${errorsOf(recs.body)}). Nothing was changed.`);
    return false;
  }
  const address = (recs.body.result ?? []).filter((r) => r.name === DOMAIN && ["A", "AAAA", "CNAME"].includes(r.type));
  if (address.length === 1 && address[0].type === "CNAME" && address[0].content === target) {
    say(`  ${DOMAIN} already points at ${target}`);
    return true;
  }
  for (const r of address) say(`  old record, removing: ${r.type} ${DOMAIN} → ${r.content}${r.proxied ? " (proxied)" : ""}`);
  // Make the new record first where a CNAME can sit beside nothing; Cloudflare refuses a CNAME
  // next to A records, so the old ones go first and the new one follows straight after.
  for (const r of address) {
    const gone = await askZone(fetch, env, `/zones/${zone.id}/dns_records/${r.id}`, "DELETE");
    if (!gone.ok) {
      say(`✗ Cloudflare would not remove ${r.type} → ${r.content} (${gone.status}, ${errorsOf(gone.body)}). Stopped here.`);
      return false;
    }
  }
  const made = await askZone(fetch, env, `/zones/${zone.id}/dns_records`, "POST", {
    type: "CNAME", name: DOMAIN, content: target, proxied: true, comment: "hifth.app site (Pages)",
  });
  if (!made.ok) {
    say(`✗ Cloudflare would not add CNAME ${DOMAIN} → ${target} (${made.status}, ${errorsOf(made.body)}). The old records are gone; put them back from the lines above.`);
    return false;
  }
  say(`  ${DOMAIN} now points at ${target} (proxied). Mail and other records were left alone.`);
  return true;
}

/** The watch-only mail record: receivers report to hello@hifth.app and act on nothing (p=none). */
export const DMARC_NAME = `_dmarc.${DOMAIN}`;
export const DMARC_RECORD = `v=DMARC1; p=none; rua=mailto:hello@${DOMAIN}`;

/**
 * Add the watch-only DMARC record at _dmarc.hifth.app. Two DMARC records make receivers ignore
 * both, so an existing one is never replaced or doubled: the same one is left alone, a different
 * one is shown and nothing is changed. SPF, MX and the address records are not touched.
 */
async function addDmarc({ env, fetch, say }) {
  const zones = await askZone(fetch, env, `/zones?name=${DOMAIN}&account.id=${env.CLOUDFLARE_ACCOUNT_ID}`);
  const zone = zones.ok ? zones.body.result?.[0] : null;
  if (!zone) {
    say(`✗ Could not find ${DOMAIN}'s zone on this account (${zones.status}, ${errorsOf(zones.body)}). Nothing was changed.`);
    return false;
  }
  const recs = await askZone(fetch, env, `/zones/${zone.id}/dns_records?type=TXT&name=${DMARC_NAME}`);
  if (!recs.ok) {
    say(`✗ Could not read ${DMARC_NAME} (${recs.status}, ${errorsOf(recs.body)}). Nothing was changed.`);
    return false;
  }
  // Cloudflare may hand TXT content back wrapped in quotes; compare without them.
  const unquote = (s) => String(s ?? "").trim().replace(/^"(.*)"$/s, "$1").trim();
  const there = (recs.body.result ?? []).filter((r) => r.name === DMARC_NAME && /^v=DMARC1/i.test(unquote(r.content)));
  if (there.length === 1 && unquote(there[0].content) === DMARC_RECORD) {
    say(`  ${DMARC_NAME}: the watch-only record is already there`);
    return true;
  }
  if (there.length) {
    for (const r of there) say(`  ${DMARC_NAME} already holds: ${unquote(r.content)}`);
    say(`✗ ${DMARC_NAME} already has a DMARC record that is not the watch-only one, and a second would make receivers ignore both. Nothing was changed; edit or remove it by hand in Cloudflare first.`);
    return false;
  }
  const made = await askZone(fetch, env, `/zones/${zone.id}/dns_records`, "POST", {
    type: "TXT", name: DMARC_NAME, content: DMARC_RECORD, comment: "hifth.app mail: watch only, reports to hello@",
  });
  if (!made.ok) {
    say(`✗ Cloudflare would not add ${DMARC_NAME} (${made.status}, ${errorsOf(made.body)}).`);
    return false;
  }
  say(`  ${DMARC_NAME}: added "${DMARC_RECORD}". Reports reach hello@${DOMAIN} within a day or two; no mail is refused.`);
  return true;
}

/** The old registrar's mail forwarding. hifth.app's mail is iCloud, so it sends nothing for us. */
export const SPF_LEFTOVER = "include:spf.efwd.registrar-servers.com";

/**
 * Take the old registrar's forwarding out of hifth.app's sender list (its SPF record), keeping
 * every other part. The one record is edited in place; none is added or removed. No sender list,
 * or two (receivers then ignore both), is shown and nothing is changed.
 */
async function tidySpf({ env, fetch, say }) {
  const zones = await askZone(fetch, env, `/zones?name=${DOMAIN}&account.id=${env.CLOUDFLARE_ACCOUNT_ID}`);
  const zone = zones.ok ? zones.body.result?.[0] : null;
  if (!zone) {
    say(`✗ Could not find ${DOMAIN}'s zone on this account (${zones.status}, ${errorsOf(zones.body)}). Nothing was changed.`);
    return false;
  }
  const recs = await askZone(fetch, env, `/zones/${zone.id}/dns_records?type=TXT&name=${DOMAIN}`);
  if (!recs.ok) {
    say(`✗ Could not read ${DOMAIN}'s text records (${recs.status}, ${errorsOf(recs.body)}). Nothing was changed.`);
    return false;
  }
  const unquote = (s) => String(s ?? "").trim().replace(/^"(.*)"$/s, "$1").trim();
  const spf = (recs.body.result ?? []).filter((r) => r.name === DOMAIN && /^v=spf1(\s|$)/i.test(unquote(r.content)));
  if (spf.length !== 1) {
    for (const r of spf) say(`  ${DOMAIN} sender list: ${unquote(r.content)}`);
    say(`✗ ${DOMAIN} has ${spf.length} sender lists (SPF), not one. Nothing was changed; fix it by hand in Cloudflare first.`);
    return false;
  }
  const was = unquote(spf[0].content);
  const parts = was.split(/\s+/);
  if (!parts.includes(SPF_LEFTOVER)) {
    say(`  ${DOMAIN} sender list: the old forwarding is already gone (${was})`);
    return true;
  }
  const now = parts.filter((p) => p !== SPF_LEFTOVER).join(" ");
  const put = await askZone(fetch, env, `/zones/${zone.id}/dns_records/${spf[0].id}`, "PATCH", { content: now });
  if (!put.ok) {
    say(`✗ Cloudflare would not change ${DOMAIN}'s sender list (${put.status}, ${errorsOf(put.body)}). Nothing was changed.`);
    return false;
  }
  say(`  ${DOMAIN} sender list (SPF) was: ${was}`);
  say(`  ${DOMAIN} sender list (SPF) now: ${now}`);
  return true;
}

/** Google's site-check line, as Postmaster Tools hands it out. The token is letters, digits, - and _. */
const GOOGLE_LINE = /^google-site-verification=[A-Za-z0-9_-]{20,}$/;

/**
 * Add the line Google Postmaster Tools gives out to hifth.app's text records, so Google can see we
 * own the domain and show how our mail is treated. It only adds; a record already the same is left
 * alone, and nothing is edited or removed. A line not in Google's shape is refused before any call.
 */
async function addGoogleVerify({ env, fetch, say, given }) {
  const raw = String(given ?? "").trim().replace(/^"(.*)"$/s, "$1").trim();
  const line = raw.startsWith("google-site-verification=") ? raw : `google-site-verification=${raw}`;
  if (!GOOGLE_LINE.test(line)) {
    say(`✗ That is not the line Google gives out (google-site-verification= then letters, digits, - or _). Nothing was changed.`);
    return false;
  }
  const zones = await askZone(fetch, env, `/zones?name=${DOMAIN}&account.id=${env.CLOUDFLARE_ACCOUNT_ID}`);
  const zone = zones.ok ? zones.body.result?.[0] : null;
  if (!zone) {
    say(`✗ Could not find ${DOMAIN}'s zone on this account (${zones.status}, ${errorsOf(zones.body)}). Nothing was changed.`);
    return false;
  }
  const recs = await askZone(fetch, env, `/zones/${zone.id}/dns_records?type=TXT&name=${DOMAIN}`);
  if (!recs.ok) {
    say(`✗ Could not read ${DOMAIN}'s text records (${recs.status}, ${errorsOf(recs.body)}). Nothing was changed.`);
    return false;
  }
  const unquote = (s) => String(s ?? "").trim().replace(/^"(.*)"$/s, "$1").trim();
  if ((recs.body.result ?? []).some((r) => r.name === DOMAIN && unquote(r.content) === line)) {
    say(`  ${DOMAIN}: Google's site-check line is already there; press Verify in Postmaster Tools`);
    return true;
  }
  const made = await askZone(fetch, env, `/zones/${zone.id}/dns_records`, "POST", {
    type: "TXT", name: DOMAIN, content: line, comment: "Google Postmaster Tools: proves we own hifth.app",
  });
  if (!made.ok) {
    say(`✗ Cloudflare would not add Google's line (${made.status}, ${errorsOf(made.body)}).`);
    return false;
  }
  say(`  ${DOMAIN}: added Google's site-check line. Press Verify in Postmaster Tools (it can take a few minutes to be seen).`);
  return true;
}

/**
 * Stop Cloudflare adding its visitor-counting script (Web Analytics) to hifth.app's pages. The
 * site's script rule blocks it anyway, so it only ever logged an error; and the privacy page
 * promises no counting. Turning off the automatic install is undone by turning it back on in
 * Cloudflare's Web Analytics page; nothing is deleted. Other sites on the account are left alone.
 */
async function stopCounting({ env, fetch, say }) {
  const list = await ask(fetch, env, `/rum/site_info/list`);
  if (!list.ok) {
    say(`✗ Could not read Cloudflare's visitor-counting sites (${list.status}, ${errorsOf(list.body)}). Nothing was changed.`);
    return false;
  }
  const mine = (list.body.result ?? []).filter((s) => s.host === DOMAIN);
  if (!mine.length) {
    // Cloudflare turns counting on for a proxied domain by default without listing it. Its
    // documented opt-out: add the domain with the automatic install off, which collects nothing.
    const zones = await askZone(fetch, env, `/zones?name=${DOMAIN}&account.id=${env.CLOUDFLARE_ACCOUNT_ID}`);
    const zone = zones.ok ? zones.body.result?.[0] : null;
    if (!zone) {
      say(`✗ Could not find ${DOMAIN}'s zone on this account (${zones.status}, ${errorsOf(zones.body)}). Nothing was changed.`);
      return false;
    }
    const made = await ask(fetch, env, `/rum/site_info`, "POST", { auto_install: false, host: DOMAIN, zone_tag: zone.id });
    if (!made.ok) {
      say(`✗ Cloudflare would not record ${DOMAIN} as not counted (${made.status}, ${errorsOf(made.body)}).`);
      return false;
    }
    say(`  ${DOMAIN}: Cloudflare's counting script is now off (opted out of the default); it is no longer added to the pages`);
    return true;
  }
  let ok = true;
  for (const s of mine) {
    if (s.auto_install === false) {
      say(`  ${DOMAIN}: Cloudflare's counting script is already off`);
      continue;
    }
    const put = await ask(fetch, env, `/rum/site_info/${s.site_tag}`, "PUT", {
      auto_install: false, host: DOMAIN, zone_tag: s.ruleset?.zone_tag ?? s.zone_tag,
    });
    if (!put.ok) {
      say(`✗ Cloudflare would not turn off its counting script on ${DOMAIN} (${put.status}, ${errorsOf(put.body)}).`);
      ok = false;
    } else say(`  ${DOMAIN}: Cloudflare's counting script is now off; it is no longer added to the pages`);
  }
  return ok;
}

/**
 * Read only: what the domain's own cache does with a file from hifth.app. Three things can keep
 * a visitor on a file from before an upload, and each is a setting of the domain, not of the
 * site's header file:
 *   - the browser time: Cloudflare rewrites a shorter "keep this" time in a cached file's header
 *     up to this many seconds (0 means it leaves the site's own headers alone);
 *   - cache rules and the older page rules, which can hold a file at Cloudflare itself.
 * Source: Cloudflare's "Set Browser Cache TTL" and "Serving Pages" pages, read 2026-12-22.
 */
async function lookAtCache({ env, fetch, say }) {
  const zones = await askZone(fetch, env, `/zones?name=${DOMAIN}&account.id=${env.CLOUDFLARE_ACCOUNT_ID}`);
  const zone = zones.ok ? zones.body.result?.[0] : null;
  if (!zone) {
    say(`✗ Could not find ${DOMAIN}'s zone on this account (${zones.status}, ${errorsOf(zones.body)}). The cache settings were not read.`);
    return false;
  }
  let ok = true;
  const ttl = await askZone(fetch, env, `/zones/${zone.id}/settings/browser_cache_ttl`);
  if (!ttl.ok) {
    say(`✗ ${DOMAIN}: the browser time was not read (${ttl.status}, ${errorsOf(ttl.body)}). The saved key may lack Zone Settings: Read.`);
    ok = false;
  } else {
    const seconds = Number(ttl.body.result?.value);
    if (seconds === 0) say(`  ${DOMAIN}: browsers are told what the site's own headers say (Cloudflare changes nothing)`);
    else {
      const hours = seconds / 3600;
      const span = Number.isInteger(hours) ? `${hours} hour${hours === 1 ? "" : "s"}` : `${seconds} seconds`;
      say(`  ${DOMAIN}: browsers are told to keep a cached file at least ${span}, even when the site's own header says less`);
    }
  }
  const count = (n, one) => (n === 0 ? `no ${one}` : `${n} ${one}${n === 1 ? "" : "s"}`);
  const rules = await askZone(fetch, env, `/zones/${zone.id}/rulesets/phases/http_request_cache_settings/entrypoint`);
  // No rule set at all answers "not found": that is the plain state of a domain with no cache rule.
  if (rules.ok || rules.status === 404) say(`  ${DOMAIN}: ${count(rules.ok ? (rules.body.result?.rules ?? []).length : 0, "cache rule")}`);
  else {
    say(`✗ ${DOMAIN}: the cache rules were not read (${rules.status}, ${errorsOf(rules.body)}).`);
    ok = false;
  }
  const pages = await askZone(fetch, env, `/zones/${zone.id}/pagerules`);
  if (pages.ok) say(`  ${DOMAIN}: ${count((pages.body.result ?? []).length, "page rule")}`);
  else {
    say(`✗ ${DOMAIN}: the page rules were not read (${pages.status}, ${errorsOf(pages.body)}).`);
    ok = false;
  }
  return ok;
}

/** The address that starts a sign-in, and the rule the deploy steps (step 5) ask the owner to add for it. */
const SIGN_IN_START = "/api/sign-in/word";
const ASKED_LIMIT = { requests: 2, period: 10, wait: 10, action: "block" };

/**
 * Read only: the domain's limit rules. Cloudflare's free plan gives one, and the deploy steps
 * ask for it on the address that starts a sign-in, so that one caller asking over and over is
 * turned away before our code runs. Nothing in the repo could say whether it was added
 * (2026-12-23). Prints each rule's state, the one address it names and its numbers; never a
 * rule's id. A rule written any other way than "this one address" is said to be unreadable
 * here, not guessed at.
 * Source: Cloudflare's "Create a rate limiting rule via API" and "Rate limiting parameters"
 * pages, read 2026-12-23: the rules live in the zone's http_ratelimit phase, the field names
 * below are theirs, and a domain with no rule set answers 404. No real answer has been read
 * yet: the first run, 2026-12-23, was refused (403), so the shape rests on those pages.
 */
async function lookAtLimits({ env, fetch, say }) {
  const zones = await askZone(fetch, env, `/zones?name=${DOMAIN}&account.id=${env.CLOUDFLARE_ACCOUNT_ID}`);
  const zone = zones.ok ? zones.body.result?.[0] : null;
  if (!zone) {
    say(`✗ Could not find ${DOMAIN}'s zone on this account (${zones.status}, ${errorsOf(zones.body)}). The limit rules were not read.`);
    return false;
  }
  const got = await askZone(fetch, env, `/zones/${zone.id}/rulesets/phases/http_ratelimit/entrypoint`);
  // No rule set at all answers "not found": that is the plain state of a domain with no limit rule.
  if (!got.ok && got.status !== 404) {
    say(`✗ ${DOMAIN}: the limit rules were not read (${got.status}, ${errorsOf(got.body)}). If the saved key is not allowed to read them, the deploy-site skill's sign-in steps say what the owner does.`);
    return false;
  }
  const rules = got.ok ? (got.body.result?.rules ?? []) : [];
  say(`  ${DOMAIN}: ${rules.length === 0 ? "no limit rule" : `${rules.length} limit rule${rules.length === 1 ? "" : "s"}`}`);
  let covered = "no";
  for (const rule of rules) {
    const path = String(rule.expression ?? "").match(/^\(?\s*http\.request\.uri\.path eq "([^"]+)"\s*\)?$/)?.[1];
    const limit = rule.ratelimit ?? {};
    const state = rule.enabled === false ? "off" : "on";
    if (!path) {
      say(`    ${state}: a rule this look cannot read as one address`);
      if (state === "on" && covered === "no") covered = "unknown";
      continue;
    }
    say(`    ${state}: ${path}, ${limit.requests_per_period} requests in ${limit.period} seconds, then ${rule.action} for ${limit.mitigation_timeout} seconds`);
    if (state === "on" && path === SIGN_IN_START) {
      const asked =
        limit.requests_per_period === ASKED_LIMIT.requests &&
        limit.period === ASKED_LIMIT.period &&
        limit.mitigation_timeout === ASKED_LIMIT.wait &&
        rule.action === ASKED_LIMIT.action;
      covered = asked ? "as asked" : "other numbers";
    }
  }
  if (covered === "as asked") say(`  ${SIGN_IN_START} is covered as the deploy steps ask`);
  else if (covered === "other numbers") say(`  ${SIGN_IN_START} is covered, but not with the numbers the deploy steps ask for (${ASKED_LIMIT.requests} requests in ${ASKED_LIMIT.period} seconds, then ${ASKED_LIMIT.action} for ${ASKED_LIMIT.wait} seconds)`);
  else if (covered === "unknown") say(`  ${SIGN_IN_START}: not known whether it is covered; read the rule on Cloudflare's Security rules page`);
  else say(`  ${SIGN_IN_START} is not covered: a caller asking over and over reaches our code every time (the deploy steps, step 5, say how the owner adds the rule)`);
  return true;
}

/** The whole job, with the network and the printing handed in, so it can be tested. */
export async function siteSetup({
  env = process.env,
  project = env.HIFTH_APP_PAGES_PROJECT || "hifth-app",
  fetch = globalThis.fetch,
  say = console.log,
  account,
  attach = false,
  point = false,
  noCounting = false,
  dmarc = false,
  spfTidy = false,
  googleVerify,
  cache = false,
  limits = false,
  send = [],
} = {}) {
  const missing = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"].filter((k) => !env[k]);
  if (missing.length) {
    say(`✗ ${missing.join(" and ")} not loaded. Run this through make hifth-app-site, which loads the saved keys.`);
    return false;
  }
  if (account && env.CLOUDFLARE_ACCOUNT_ID !== account) {
    say(`✗ The saved account id is not the account given with --account (${account}). Nothing was changed. Check which account holds hifth.app before going on.`);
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

  if (point) ok = (await pointDomain({ env, project, fetch, say })) && ok;
  if (noCounting) ok = (await stopCounting({ env, fetch, say })) && ok;
  if (dmarc) ok = (await addDmarc({ env, fetch, say })) && ok;
  if (spfTidy) ok = (await tidySpf({ env, fetch, say })) && ok;
  if (googleVerify !== undefined) ok = (await addGoogleVerify({ env, fetch, say, given: googleVerify })) && ok;
  if (cache) ok = (await lookAtCache({ env, fetch, say })) && ok;
  if (limits) ok = (await lookAtLimits({ env, fetch, say })) && ok;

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
    point: args.includes("--point"),
    noCounting: args.includes("--no-counting"),
    dmarc: args.includes("--dmarc"),
    spfTidy: args.includes("--spf-tidy"),
    googleVerify: value("--google-verify"),
    cache: args.includes("--cache"),
    limits: args.includes("--limits"),
    send: sendList ? sendList.split(",").filter(Boolean) : [],
  });
  process.exit(ok ? 0 : 1);
}
