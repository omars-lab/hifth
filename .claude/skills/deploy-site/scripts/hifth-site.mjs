#!/usr/bin/env node
/**
 * Set up any Hifth site from its settings file (apps/<name>/site.json), and check what it would upload.
 *
 *   setup <name> [--make]   say whether the site's parts are in place on hifth's Cloudflare
 *                           account: the project, its address, the address record, its own
 *                           database, and who may sign in. With --make, add what is missing.
 *                           Never replaces a record, a database or a setting that is there.
 *   check <name>            put together the folder an upload would send and build its server
 *                           code, on this laptop. Sends nothing.
 *
 * Run through make (site-setup SITE=<name>, site-check SITE=<name>). Setup needs the saved keys.
 * Who may sign in is never added by this script: that is a list of people, so it is the owner's.
 * Uploading waits for the first site the owner says yes to; until then `check` is the last step.
 * Nothing here prints a value.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { sharedBetweenSites, siteProblems } from "../../../../packages/site-kit/lib/site.mjs";
import { ask, askZone, errorsOf } from "./site-setup.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const ZONE = "hifth.app";

/** A site's project, its address and the address record: each checked, each added only with make. */
export async function setUpAddress({ host, project: name, what, by, env = process.env, fetch = globalThis.fetch, say = console.log, make = false }) {
  const missing = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"].filter((k) => !env[k]);
  if (missing.length) {
    say(`✗ ${missing.join(" and ")} not loaded. Run this through ${by}, which loads the saved keys.`);
    return false;
  }
  const base = `/pages/projects/${name}`;
  let complete = true;

  const project = await ask(fetch, env, base);
  if (project.ok) say(`  project "${name}": there`);
  else if (project.status !== 404) {
    say(`✗ Could not look for the project "${name}" (${project.status}, ${errorsOf(project.body)}).`);
    return false;
  } else if (!make) {
    say(`  project "${name}": no project yet (run again with --make)`);
    complete = false;
  } else {
    const made = await ask(fetch, env, "/pages/projects", "POST", { name, production_branch: "main" });
    if (!made.ok) {
      say(`✗ Cloudflare would not make the project "${name}" (${made.status}, ${errorsOf(made.body)}). The saved key may not be allowed to; that is the owner's to widen or do by hand.`);
      return false;
    }
    say(`  project "${name}": made`);
  }
  if (!complete) {
    say(`  ${host}: waits on the project`);
    return false;
  }

  const domains = await ask(fetch, env, `${base}/domains`);
  if (!domains.ok) {
    say(`✗ Could not look at the project's addresses (${domains.status}, ${errorsOf(domains.body)}).`);
    return false;
  }
  const mine = (domains.body.result ?? []).find((d) => d.name === host);
  if (mine) say(`  ${host}: attached, ${mine.status}`);
  else if (!make) {
    say(`  ${host}: not attached (run again with --make)`);
    complete = false;
  } else {
    const made = await ask(fetch, env, `${base}/domains`, "POST", { name: host });
    if (!made.ok) {
      say(`✗ Cloudflare would not attach ${host} (${made.status}, ${errorsOf(made.body)}).`);
      return false;
    }
    say(`  ${host}: attached, ${made.body.result?.status ?? "status unknown"} (active once Cloudflare has checked it)`);
  }

  const zones = await askZone(fetch, env, `/zones?name=${ZONE}&account.id=${env.CLOUDFLARE_ACCOUNT_ID}`);
  const zone = zones.ok ? zones.body.result?.[0] : null;
  if (!zone) {
    say(`✗ Could not find ${ZONE}'s zone on this account (${zones.status}, ${errorsOf(zones.body)}).`);
    return false;
  }
  const recs = await askZone(fetch, env, `/zones/${zone.id}/dns_records?name=${host}`);
  if (!recs.ok) {
    say(`✗ Could not read ${host}'s records (${recs.status}, ${errorsOf(recs.body)}).`);
    return false;
  }
  const target = `${name}.pages.dev`;
  const address = (recs.body.result ?? []).filter((r) => r.name === host && ["A", "AAAA", "CNAME"].includes(r.type));
  if (address.some((r) => r.type === "CNAME" && r.content === target)) say(`  ${host} points at ${target}`);
  else if (address.length) {
    for (const r of address) say(`✗ ${host} already has ${r.type} → ${r.content}; left alone. Remove it by hand if it is not wanted, then run again.`);
    return false;
  } else if (!make) {
    say(`  ${host}: no address record (run again with --make)`);
    complete = false;
  } else {
    const made = await askZone(fetch, env, `/zones/${zone.id}/dns_records`, "POST", {
      type: "CNAME", name: host, content: target, proxied: true, comment: what,
    });
    if (!made.ok) {
      say(`✗ Cloudflare would not add CNAME ${host} → ${target} (${made.status}, ${errorsOf(made.body)}).`);
      return false;
    }
    say(`  ${host} now points at ${target} (proxied)`);
  }
  return complete;
}

/** The site's own database, made if missing, and joined to the project under the name DB. */
async function setUpDatabase({ database, project, env, fetch, say, make }) {
  const found = await ask(fetch, env, `/d1/database?name=${database}`);
  if (!found.ok) {
    say(`✗ Could not look for the database "${database}" (${found.status}, ${errorsOf(found.body)}).`);
    return false;
  }
  // The search also gives names that only begin the same.
  let id = (found.body.result ?? []).find((d) => d.name === database)?.uuid;
  if (id) say(`  database "${database}": there`);
  else if (!make) {
    say(`  database "${database}": not made yet (run again with --make)`);
    return false;
  } else {
    const made = await ask(fetch, env, "/d1/database", "POST", { name: database });
    if (!made.ok) {
      say(`✗ Cloudflare would not make the database "${database}" (${made.status}, ${errorsOf(made.body)}).`);
      return false;
    }
    id = made.body.result.uuid;
    say(`  database "${database}": made, empty`);
  }
  const there = await ask(fetch, env, `/pages/projects/${project}`);
  if (!there.ok) {
    say(`✗ Could not read the project "${project}" (${there.status}, ${errorsOf(there.body)}).`);
    return false;
  }
  const joined = there.body.result?.deployment_configs?.production?.d1_databases?.DB?.id;
  if (joined === id) {
    say("  the site is joined to its database");
    return true;
  }
  if (joined) {
    say(`✗ the project "${project}" is joined to another database; left alone. Look at it by hand before running this again.`);
    return false;
  }
  if (!make) {
    say("  the site is not joined to its database (run again with --make)");
    return false;
  }
  const done = await ask(fetch, env, `/pages/projects/${project}`, "PATCH", { deployment_configs: { production: { d1_databases: { DB: { id } } } } });
  if (!done.ok) {
    say(`✗ Cloudflare would not join the site to its database (${done.status}, ${errorsOf(done.body)}).`);
    return false;
  }
  say("  the site is now joined to its database");
  return true;
}

/** Only says: letting people in is the owner's. Without both settings the site refuses everyone. */
async function checkSignIn({ site, project, env, fetch, say }) {
  if (site.signIn === "own") {
    say(`✗ sign-in: ${site.name} has no way to sign in online yet, only the made-up people on the laptop. Choose one before it goes live.`);
    return false;
  }
  const apps = await ask(fetch, env, "/access/apps");
  if (!apps.ok) {
    say(`✗ Could not read who may sign in (${apps.status}, ${errorsOf(apps.body)}). The saved key may not be allowed to.`);
    return false;
  }
  const rule = (apps.body.result ?? []).some((a) => a.domain === site.host);
  say(rule ? `  sign-in: Cloudflare asks for a code at ${site.host}` : `  sign-in: no rule for ${site.host} yet; the owner makes it, with the people it lets in`);
  const there = await ask(fetch, env, `/pages/projects/${project}`);
  const set = Object.keys(there.body?.result?.deployment_configs?.production?.env_vars ?? {});
  const missing = ["ACCESS_TEAM", "ACCESS_AUD"].filter((k) => !set.includes(k));
  if (missing.length) say(`  sign-in: ${missing.join(" and ")} not set on the project; until then the site refuses everyone`);
  return rule && missing.length === 0;
}

/** Every site's settings, checked alone and against each other. */
export function readSites(repo = REPO) {
  const sites = readdirSync(join(repo, "apps"))
    .filter((n) => existsSync(join(repo, "apps", n, "site.json")))
    .map((n) => ({ folder: n, ...JSON.parse(readFileSync(join(repo, "apps", n, "site.json"), "utf8")) }));
  const problems = [...sites.flatMap((s) => [...siteProblems(s), ...(s.name === s.folder ? [] : [`name: call it "${s.folder}", like its folder`])].map((p) => `apps/${s.folder}/site.json: ${p}`)), ...sharedBetweenSites(sites)];
  return { sites, problems };
}

export const projectOf = (site) => `hifth-${site.name}`;

export async function setUpSite(site, { env = process.env, fetch = globalThis.fetch, say = console.log, make = false } = {}) {
  const project = projectOf(site);
  const by = `make site-setup SITE=${site.name}`;
  // Before its database and sign-in are in, the site refuses everyone, so an early address opens nothing.
  const address = await setUpAddress({ host: site.host, project, what: `Hifth ${site.name} site (Pages)`, by, env, fetch, say, make });
  if (!env.CLOUDFLARE_API_TOKEN || !env.CLOUDFLARE_ACCOUNT_ID) return false;
  const database = await setUpDatabase({ database: site.database, project, env, fetch, say, make });
  const signIn = await checkSignIn({ site, project, env, fetch, say });
  const all = address && database && signIn;
  say(all ? `✓ ${site.host} has every part` : `  ${site.host} is not ready: see the lines above`);
  return all;
}

/** The folder an upload would send: the site's pages and the shared page parts beside them. */
export function putTogether(site, out, repo = REPO) {
  const home = join(repo, "apps", site.name);
  cpSync(join(home, "public"), out, { recursive: true });
  cpSync(join(repo, "packages/site-kit/browser"), out, { recursive: true, force: false, errorOnExist: true });
  const missing = [];
  for (const page of readdirSync(out).filter((f) => f.endsWith(".html")))
    for (const [, path] of readFileSync(join(out, page), "utf8").matchAll(/(?:src|href)="\/([^"#?]+)"/g)) if (!existsSync(join(out, path))) missing.push(`${page} asks for /${path}, which would not be uploaded`);
  // A script a page's script brings in, "/rows.js" or "./rows.js", is asked for by no page.
  for (const file of readdirSync(out).filter((f) => f.endsWith(".js")))
    for (const [, path] of readFileSync(join(out, file), "utf8").matchAll(/(?:\bfrom|\bimport)\s*\(?\s*["']\.?\/([^"'#?]+)["']/g)) if (!existsSync(join(out, path))) missing.push(`${file} brings in /${path}, which would not be uploaded`);
  if (!existsSync(join(out, "_headers"))) missing.push("public/_headers is missing: it holds the page rules that keep other sites' scripts out");
  return missing;
}

function checkSite(site, say = console.log) {
  const out = mkdtempSync(join(tmpdir(), `hifth-${site.name}-`));
  try {
    const missing = putTogether(site, out);
    for (const m of missing) say(`✗ ${m}`);
    const server = join(REPO, "apps", site.name, "functions");
    if (!existsSync(server)) {
      say(`✗ apps/${site.name}/functions is missing: it runs on the laptop only until it has a way to sign in online`);
      return false;
    }
    const built = spawnSync("wrangler", ["pages", "functions", "build", server, "--outdir", join(out, "server")], { cwd: join(REPO, "apps", site.name), encoding: "utf8" });
    if (built.status !== 0) say(`✗ the server code does not build:\n${(built.stderr || built.error?.message || "").slice(-1500)}`);
    const ok = missing.length === 0 && built.status === 0;
    if (ok) say(`✓ ${site.name}: its pages and server code are complete. Nothing was sent.`);
    return ok;
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

async function main([cmd, name, ...rest]) {
  const { sites, problems } = readSites();
  if (problems.length) {
    for (const p of problems) console.log(`✗ ${p}`);
    return false;
  }
  const site = sites.find((s) => s.name === name);
  if (!["setup", "check"].includes(cmd) || !site) {
    console.log(`usage: make site-setup SITE=<name> [ARGS=--make] | make site-check SITE=<name>. The sites: ${sites.map((s) => s.name).join(", ")}`);
    return false;
  }
  return cmd === "setup" ? setUpSite(site, { make: rest.includes("--make") }) : checkSite(site);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exit((await main(process.argv.slice(2))) ? 0 : 1);
