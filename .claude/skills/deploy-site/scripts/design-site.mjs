#!/usr/bin/env node
/**
 * The design pages' own site, on hifth's Cloudflare account (owner, 2026-12-09: "own site on
 * hifth's account"). hifth.app leaves design pages out on purpose, so they go up here instead,
 * from this laptop, at the same paths they have in the repository: docs/design/x.html in the
 * tree is https://design.hifth.app/docs/design/x.html. The address lives in scripts/site.mjs
 * (DESIGN_SITE), and is repeated here only as the host to set up.
 *
 *   setup [--make]   say whether the project, its address and the address record are in place;
 *                    with --make, add whichever is missing (never replaces another record)
 *   publish [--commit SHA]
 *                    clean copy of origin/main's tip (or a committed SHA, to check a change
 *                    live before it merges) → the pages plus the app files they link to
 *                    (stage-docs --standalone) → upload → the live check
 *   verify           every page answers on the live site
 *
 * Run through make (design-site-setup, design-site-publish, design-site-verify), which loads the
 * saved keys; without them wrangler would use its own login, a different Cloudflare account.
 * Nothing here prints a value. Log lines carry ev=… so a run can be followed.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ask, askZone, errorsOf } from "./site-setup.mjs";
import { cleanCopy } from "./release-hifth-app.mjs";

export const DESIGN_HOST = "design.hifth.app";
export const DESIGN_PROJECT = process.env.HIFTH_DESIGN_PAGES_PROJECT || "hifth-design";
const ZONE = "hifth.app";
const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "..", "..", "..", "..");

const log = (ev, fields = "") => console.error(`${new Date().toISOString()} pid=${process.pid} ev=${ev}${fields ? ` ${fields}` : ""}`);

/** The project, its address and the address record: each checked, each added only with make. */
export async function setupDesignSite({ env = process.env, fetch = globalThis.fetch, say = console.log, make = false } = {}) {
  const missing = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"].filter((k) => !env[k]);
  if (missing.length) {
    say(`✗ ${missing.join(" and ")} not loaded. Run this through make design-site-setup, which loads the saved keys.`);
    return false;
  }
  const base = `/pages/projects/${DESIGN_PROJECT}`;
  let complete = true;

  const project = await ask(fetch, env, base);
  if (project.ok) say(`  project "${DESIGN_PROJECT}": there`);
  else if (project.status !== 404) {
    say(`✗ Could not look for the project "${DESIGN_PROJECT}" (${project.status}, ${errorsOf(project.body)}).`);
    return false;
  } else if (!make) {
    say(`  project "${DESIGN_PROJECT}": no project yet (run again with --make)`);
    complete = false;
  } else {
    const made = await ask(fetch, env, "/pages/projects", "POST", { name: DESIGN_PROJECT, production_branch: "main" });
    if (!made.ok) {
      say(`✗ Cloudflare would not make the project "${DESIGN_PROJECT}" (${made.status}, ${errorsOf(made.body)}). The saved key may not be allowed to; that is the owner's to widen or do by hand.`);
      return false;
    }
    say(`  project "${DESIGN_PROJECT}": made`);
  }
  if (!complete) {
    say(`  ${DESIGN_HOST}: waits on the project`);
    return false;
  }

  const domains = await ask(fetch, env, `${base}/domains`);
  if (!domains.ok) {
    say(`✗ Could not look at the project's addresses (${domains.status}, ${errorsOf(domains.body)}).`);
    return false;
  }
  const mine = (domains.body.result ?? []).find((d) => d.name === DESIGN_HOST);
  if (mine) say(`  ${DESIGN_HOST}: attached, ${mine.status}`);
  else if (!make) {
    say(`  ${DESIGN_HOST}: not attached (run again with --make)`);
    complete = false;
  } else {
    const made = await ask(fetch, env, `${base}/domains`, "POST", { name: DESIGN_HOST });
    if (!made.ok) {
      say(`✗ Cloudflare would not attach ${DESIGN_HOST} (${made.status}, ${errorsOf(made.body)}).`);
      return false;
    }
    say(`  ${DESIGN_HOST}: attached, ${made.body.result?.status ?? "status unknown"} (active once Cloudflare has checked it)`);
  }

  const zones = await askZone(fetch, env, `/zones?name=${ZONE}&account.id=${env.CLOUDFLARE_ACCOUNT_ID}`);
  const zone = zones.ok ? zones.body.result?.[0] : null;
  if (!zone) {
    say(`✗ Could not find ${ZONE}'s zone on this account (${zones.status}, ${errorsOf(zones.body)}).`);
    return false;
  }
  const recs = await askZone(fetch, env, `/zones/${zone.id}/dns_records?name=${DESIGN_HOST}`);
  if (!recs.ok) {
    say(`✗ Could not read ${DESIGN_HOST}'s records (${recs.status}, ${errorsOf(recs.body)}).`);
    return false;
  }
  const target = `${DESIGN_PROJECT}.pages.dev`;
  const address = (recs.body.result ?? []).filter((r) => r.name === DESIGN_HOST && ["A", "AAAA", "CNAME"].includes(r.type));
  if (address.some((r) => r.type === "CNAME" && r.content === target)) say(`  ${DESIGN_HOST} points at ${target}`);
  else if (address.length) {
    for (const r of address) say(`✗ ${DESIGN_HOST} already has ${r.type} → ${r.content}; left alone. Remove it by hand if it is not wanted, then run again.`);
    return false;
  } else if (!make) {
    say(`  ${DESIGN_HOST}: no address record (run again with --make)`);
    complete = false;
  } else {
    const made = await askZone(fetch, env, `/zones/${zone.id}/dns_records`, "POST", {
      type: "CNAME", name: DESIGN_HOST, content: target, proxied: true, comment: "Hifth design pages (Pages)",
    });
    if (!made.ok) {
      say(`✗ Cloudflare would not add CNAME ${DESIGN_HOST} → ${target} (${made.status}, ${errorsOf(made.body)}).`);
      return false;
    }
    say(`  ${DESIGN_HOST} now points at ${target} (proxied)`);
  }
  return complete;
}

/** Every page of the site, as paths from its root: docs/ and each .html file under it. */
export function sitePages(folder) {
  const out = ["docs/"];
  const walk = (rel) => {
    for (const name of readdirSync(join(folder, rel)).sort()) {
      const r = posix.join(rel, name);
      if (statSync(join(folder, r)).isDirectory()) walk(r);
      else if (name.endsWith(".html") && r !== "docs/index.html") out.push(r);
    }
  };
  walk("docs");
  return out;
}

/**
 * Every page answers on the live site, and none carries Cloudflare's counting script. Right
 * after an upload a new page can take a few seconds to be served, so the upload passes `tries`:
 * a page that did not answer is asked again after a wait, and only those pages. One ask is the
 * default, for the check run by hand.
 */
export async function verifyDesignSite({ pages, site = `https://${DESIGN_HOST}`, fetch = globalThis.fetch, say = console.log, tries = 1, wait = (ms) => new Promise((r) => setTimeout(r, ms)), pause = 5000 } = {}) {
  let bad = [];
  let left = pages;
  for (let n = 1; n <= tries && left.length; n += 1) {
    if (n > 1) {
      log("design_site_ask_again", `try=${n} of=${tries} pages=${left.length} wait_ms=${pause}`);
      await wait(pause);
    }
    bad = [];
    const still = [];
    for (const p of left) {
      const r = await fetch(`${site}/${p}`, { redirect: "follow" });
      if (!r.ok) {
        bad.push(`${p} (${r.status})`);
        still.push(p);
      }
      // Cloudflare adds its counting script unless the page says no-transform (_headers).
      // Asking again would not change that, so it fails at once.
      else if ((await r.text()).includes("cloudflareinsights")) bad.push(`${p} (carries Cloudflare's counting script)`);
    }
    if (bad.length > still.length) break;
    left = still;
  }
  if (bad.length) {
    say(`✗ ${bad.length} of ${pages.length} page(s) do not answer cleanly on ${site}:`);
    for (const b of bad) say(`    ${b}`);
    return false;
  }
  say(`✓ all ${pages.length} design pages answer on ${site}`);
  return true;
}

/**
 * What the site is built from: a change to any of these on main changes design.hifth.app. docs/
 * holds the pages, the staging script and its own imports draw them, and the app pictures the
 * pages link to are copied from apps/web/public/assets. A test holds this list to the imports.
 */
export const SITE_INPUTS = [
  "docs",
  "scripts/stage-docs.mjs",
  "scripts/screen-icon.mjs",
  "scripts/code-pointers.mjs",
  "scripts/decisions.mjs",
  "scripts/site.mjs",
  "apps/web/public/assets",
];
export const STAMP_PATH = "docs/published.txt";

/** The file each upload leaves on the site: the commit it was built from. */
export function stampText(commit) {
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`the upload stamp needs a full commit id, not "${commit}"`);
  return `${commit}\n`;
}

/**
 * Is the live site behind main? Reads the commit the last upload left at docs/published.txt and
 * counts commits on origin/main since then that touch the site's inputs. Says nothing when it is
 * current; otherwise one line with the count and the command. Never guesses: a missing stamp or a
 * commit this copy does not know is said as such.
 */
export async function designSiteBehind({ site = `https://${DESIGN_HOST}`, fetch = globalThis.fetch, git: run = gitOrNull, say = console.log } = {}) {
  const publish = "make design-site-publish";
  let stamp = "";
  try {
    const r = await fetch(`${site}/${STAMP_PATH}`, { redirect: "follow", signal: AbortSignal.timeout(5000) });
    if (r.ok) stamp = (await r.text()).trim();
  } catch (e) {
    say(`design.hifth.app: could not read which commit is live (${e.name}); nothing checked.`);
    return { behind: null };
  }
  if (!/^[0-9a-f]{40}$/.test(stamp)) {
    say(`design.hifth.app does not say which commit it was built from yet; ${publish} from main adds it.`);
    return { behind: null };
  }
  if (run(["cat-file", "-t", stamp]) !== "commit") {
    say(`design.hifth.app was built from ${stamp.slice(0, 12)}, which this copy does not have; git fetch, then ask again.`);
    return { behind: null };
  }
  const behind = Number(run(["rev-list", "--count", `${stamp}..origin/main`, "--", ...SITE_INPUTS]) ?? NaN);
  if (!Number.isFinite(behind)) {
    say("design.hifth.app: could not count the changes on main since the last upload; nothing checked.");
    return { behind: null };
  }
  if (behind > 0) say(`design.hifth.app is ${behind} change(s) behind main (last upload ${stamp.slice(0, 12)}). The standing rule after a merge that touches docs/: run ${publish}.`);
  return { behind };
}

function gitOrNull(args) {
  const r = spawnSync("git", ["-C", REPO, ...args], { encoding: "utf8", timeout: 10000 });
  return r.status === 0 ? r.stdout.trim() : null;
}

function git(...args) {
  const r = spawnSync("git", ["-C", REPO, ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${(r.stderr || "").trim()}`);
  return r.stdout.trim();
}

/** Build from a clean copy of a commit (origin/main's tip by default), so nothing uncommitted or ignored rides along. */
function assemble(given) {
  if (!given) git("fetch", "--quiet", "origin", "main");
  const commit = git("rev-parse", "--verify", `${given || "origin/main"}^{commit}`);
  log("design_site_copy_start", `commit=${commit.slice(0, 12)}`);
  const copy = cleanCopy({ commit, into: mkdtempSync(join(tmpdir(), "hifth-design-copy-")) });
  const out = join(copy, "design-site");
  const r = spawnSync(process.execPath, ["scripts/stage-docs.mjs", "--out", out, "--standalone"], { cwd: copy, stdio: "inherit" });
  log("design_site_staged", `status=${r.status}`);
  if (r.status !== 0) throw new Error("staging the design pages failed; see the lines above");
  writeFileSync(join(out, STAMP_PATH), stampText(commit));
  return { out, commit };
}

async function publish(given) {
  const missing = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"].filter((k) => !process.env[k]);
  if (missing.length) {
    console.log(`✗ ${missing.join(" and ")} not loaded. Run this through make design-site-publish, which loads the saved keys.`);
    return false;
  }
  const { out, commit } = assemble(given);
  log("design_site_upload_start", `project=${DESIGN_PROJECT}`);
  const r = spawnSync("wrangler", ["pages", "deploy", out, "--project-name", DESIGN_PROJECT, "--branch", "main", "--commit-hash", commit, "--commit-dirty=false"], { cwd: tmpdir(), stdio: "inherit" });
  log("design_site_upload_done", `status=${r.status}`);
  if (r.status !== 0) {
    console.log("✗ the upload failed; the live design site is unchanged.");
    return false;
  }
  // The upload has only just ended: a page not served yet gets four asks, five seconds apart.
  return verifyDesignSite({ pages: sitePages(out), tries: 4 });
}

async function main(argv) {
  const [cmd, ...rest] = argv;
  if (cmd === "setup") return setupDesignSite({ make: rest.includes("--make") });
  const at = rest.indexOf("--commit");
  if (cmd === "publish") return publish(at === -1 ? undefined : rest[at + 1]);
  if (cmd === "verify") {
    const { out } = assemble();
    return verifyDesignSite({ pages: sitePages(out) });
  }
  if (cmd === "behind") {
    // At session start: catch up with GitHub first (a merge made there is not here yet), never
    // fail the session, and stay silent when the site is current.
    gitOrNull(["fetch", "--quiet", "origin", "main"]);
    const { behind } = await designSiteBehind({});
    if (!rest.includes("--session-start") && behind === 0) console.log("✓ design.hifth.app is built from main's latest page change");
    return rest.includes("--session-start") || behind === 0;
  }
  console.log("usage: design-site.mjs setup [--make] | publish | verify | behind [--session-start]");
  return false;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exit((await main(process.argv.slice(2))) ? 0 : 1);
}
