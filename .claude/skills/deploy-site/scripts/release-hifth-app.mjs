#!/usr/bin/env node
/**
 * Release hifth.app: the front page at the root, the web app under /read/.
 *
 *   check     make a clean copy of main as GitHub has it, build the site there (make site,
 *             with its gates), put the release folder together, and refuse it if it holds
 *             anything but the bare minimum (shipped.mjs). The copy has no ignored files and
 *             no uncommitted work, so the private pitch folder can never ride along, and the
 *             app's source-code offer names the very commit it was built from.
 *             --no-build checks the last build on this laptop instead, as a look only.
 *   publish   check, keep the live release's app files beside the new ones (carry-previous.mjs),
 *             then upload the folder to the hifth.app Cloudflare Pages project, then
 *             verify. --no-carry skips the keeping, for the very first upload only. Must run inside dotenvx (make hifth-app-publish does), and refuses
 *             unless the new account's token and ID are both loaded. Without them wrangler
 *             would quietly use its own login, which is a different Cloudflare account.
 *   verify    look at the live site (live.mjs). --url to look somewhere else, --commit to
 *             expect a commit other than HEAD.
 *
 * Nothing here prints a key or the account ID. Owner, 2026-11-11: "a cli to help with
 * releasing our site / ensuring the bare minimum is deployed (in prod, no dev functionality)".
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_SCRIPTS_GAP, appListsCollectedData, auditShipped, inlineScriptHashes, readFolder } from "./shipped.mjs";
import { verifyLiveSettled } from "./live.mjs";
import { carryPrevious, fetchBytes } from "./carry-previous.mjs";
import { APP_LINKS_FILE, appSiteAssociation, signingTeam } from "./app-links.mjs";
import { addDevDesigns, commitDates } from "./dev-designs.mjs";
import { addDevSidebar, copyFeaturesPage, findFeaturesPage } from "./dev-sidebar.mjs";
import { current } from "../../release-app/scripts/app-version.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "..", "..", "..", "..");
const LANDING = join(REPO, "apps", "landing");
const APP_DIST = join(REPO, "apps", "web", "dist");
const OUT = join(LANDING, "dist");
const PROJECT = process.env.HIFTH_APP_PAGES_PROJECT || "hifth-app";
const SITE = "https://hifth.app";

/** Front-page files: pages, styles, scripts and pictures at the top of apps/landing. */
const LANDING_FILE = /^(_headers|_redirects|app-status\.json|[\w-]+\.(html|css|js|png|svg|ico|webp))$/;
/** Front-page folders copied whole, each with the kinds of file it may hold. */
const LANDING_DIRS = { ar: /^(index|privacy|sources|support)\.html$/, shots: /^[\w-]+\.(png|jpg|webp)$/, fonts: /^[\w.-]+\.(woff2|txt)$/ };
/** What every app build writes and the site never needs, and Finder's folder notes. */
const APP_SKIP = (rel) =>
  rel === "docs" || rel === "_headers" || rel === "_redirects" || extname(rel) === ".map" || basename(rel) === ".DS_Store";

/**
 * Empty the release folder. Finder writes a .DS_Store into a folder it has open, and can do so
 * mid-delete, which fails the delete with "directory not empty" (2026-11-14). So the old folder
 * is moved aside first and deleted there; if that delete loses the same race, the leftover sits
 * in the system temp folder, not in the build. Moving fails only across disks, and then the
 * folder is deleted where it is.
 */
function clearAway(out) {
  if (!existsSync(out)) return;
  const aside = join(mkdtempSync(join(tmpdir(), "hifth-old-dist-")), "dist");
  try {
    renameSync(out, aside);
  } catch {
    rmSync(out, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    return;
  }
  try {
    rmSync(aside, { recursive: true, force: true });
  } catch {
    // Still being written into; the system clears its temp folder.
  }
}

/**
 * Put the release folder together from the front page and the app's build. Given the signing
 * team, it also writes the file that tells Apple which hifth.app links open the app
 * (app-links.mjs). With no team it writes none, and the folder check says the file is missing,
 * so a release cannot go up without it.
 */
export function assemble({ landing = LANDING, app = APP_DIST, out = OUT, team = null, sitekey = null } = {}) {
  if (sitekey != null && !SITE_KEY_SHAPE.test(sitekey)) throw new Error("the spam check's site key is not shaped like one; nothing was put together");
  clearAway(out);
  mkdirSync(join(out, "read"), { recursive: true });
  for (const name of readdirSync(landing)) {
    const full = join(landing, name);
    if (statSync(full).isFile() && LANDING_FILE.test(name) && !/\.test\./.test(name)) {
      cpSync(full, join(out, name));
    }
  }
  for (const [dir, kind] of Object.entries(LANDING_DIRS)) {
    if (!existsSync(join(landing, dir))) continue;
    for (const name of readdirSync(join(landing, dir))) {
      if (!kind.test(name)) continue;
      mkdirSync(join(out, dir), { recursive: true });
      cpSync(join(landing, dir, name), join(out, dir, name));
    }
  }
  cpSync(app, join(out, "read"), {
    recursive: true,
    filter: (src) => src === app || !APP_SKIP(src.slice(app.length + 1)),
  });
  fillAppScriptRule(out);
  if (sitekey) stampSiteKey(out, sitekey);
  if (team) {
    mkdirSync(dirname(join(out, APP_LINKS_FILE)), { recursive: true });
    writeFileSync(join(out, APP_LINKS_FILE), appSiteAssociation(team));
  }
  return out;
}

/** A Turnstile site key: letters, digits, _ and -, nothing that could end the attribute. */
const SITE_KEY_SHAPE = /^[0-9A-Za-z_-]{10,64}$/;
/** Cloudflare's published test site keys (always pass, always block, always ask). */
const TEST_SITE_KEY = /data-sitekey="[123]x0{20}[A-Z]{2}"/g;
const FORM_PAGES = ["index.html", join("ar", "index.html")];

/**
 * Put the spam check's real site key into the release copy of the front page, in both
 * languages. The repo's pages keep Cloudflare's test key, because the real widget answers only on
 * hifth.app and the form has to work on this laptop too (decision ⑤ in the site record). The
 * key is public: it sits in the page for every reader to see. It is saved on the laptop as
 * HIFTH_APP_TURNSTILE_SITEKEY by make hifth-app-turnstile ARGS=--make.
 */
function stampSiteKey(out, sitekey) {
  for (const page of FORM_PAGES) {
    const path = join(out, page);
    if (!existsSync(path)) continue;
    writeFileSync(path, readFileSync(path, "utf8").replace(TEST_SITE_KEY, `data-sitekey="${sitekey}"`));
  }
}

/**
 * Write the fingerprints of the scripts in the app's page into the gap its script rule leaves
 * (apps/landing/_headers, under /read/). They change with every build, so the checked-in file
 * cannot hold them. Only the release folder's copy is changed; the check refuses a folder
 * whose gap is still there, or whose page runs a script the rule does not name.
 */
function fillAppScriptRule(out) {
  const headers = join(out, "_headers");
  const page = join(out, "read", "index.html");
  if (!existsSync(headers) || !existsSync(page)) return;
  const text = readFileSync(headers, "utf8");
  if (!text.includes(APP_SCRIPTS_GAP)) return;
  writeFileSync(headers, text.replaceAll(APP_SCRIPTS_GAP, inlineScriptHashes(readFileSync(page, "utf8")).join(" ")));
}

/**
 * What is wrong with the site's Cloudflare settings (apps/landing/wrangler.toml), which the
 * upload reads. The email list lives on Supabase and the form reaches it through Pages
 * secrets, so this file holds no Supabase address or key: a Supabase project's address in a
 * checked-in file is one this repo keeps out of sight. The one Cloudflare database it may name
 * is the sign-in server's accounts (made 2026-11-18, sign-in step 9); any other database block
 * is a leftover that would put up a form the code no longer uses.
 */
export const ALLOWED_DATABASES = ["ACCOUNTS"];

export function configProblems(text) {
  const path = "apps/landing/wrangler.toml";
  if (typeof text !== "string") return [{ path, why: "the site's Cloudflare settings are missing" }];
  const lines = text.split("\n").filter((l) => !/^\s*#/.test(l)).join("\n");
  const problems = [];
  for (const block of lines.split(/\[\[\s*d1_databases\s*\]\]/).slice(1)) {
    const own = block.split(/^\s*\[/m)[0];
    const binding = own.match(/^\s*binding\s*=\s*"([^"]*)"/m)?.[1];
    if (!ALLOWED_DATABASES.includes(binding)) {
      problems.push({
        path,
        why: binding
          ? `names a Cloudflare database "${binding}"; only the accounts database belongs here (the email list is on Supabase), so take the block out`
          : "names a Cloudflare database with no binding name; only the accounts database belongs here, so take the block out",
      });
    }
  }
  if (/supabase\.co|SUPABASE_|LIST_KEY|TURNSTILE_SECRET|RESEND_API_KEY/i.test(lines)) {
    problems.push({ path, why: "holds a Supabase address or one of the form's secret settings; those go in as Pages secrets, never in this file" });
  }
  return problems;
}

function readConfig(landing = LANDING) {
  try {
    return readFileSync(join(landing, "wrangler.toml"), "utf8");
  } catch {
    return null;
  }
}

function git(...args) {
  const r = spawnSync("git", ["-C", REPO, ...args], { encoding: "utf8" });
  return { ok: r.status === 0, out: (r.stdout ?? "").trim() };
}

/** This process's environment without git's own variables, so git acts on the paths it is given. */
const gitFreeEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));

/**
 * A fresh copy of `commit` in a scratch folder, made from this repo's own objects. Git leaves
 * out every file it ignores, so the private pitch folder never reaches the copy, and nothing
 * uncommitted does either. GitHub's publish proved the same by building from a fresh clone;
 * since 2026-11-17 the laptop publishes (docs/design/laptop-publish.md), so this keeps it.
 */
export function cleanCopy({ repo = REPO, commit, into = mkdtempSync(join(tmpdir(), "hifth-release-copy-")) }) {
  const dir = join(into, "hifth");
  const env = gitFreeEnv();
  const run = (...args) => {
    const r = spawnSync("git", args, { env, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`could not make a clean copy of ${commit.slice(0, 12)}: ${(r.stderr || "").trim()}`);
  };
  run("clone", "--quiet", "--no-checkout", repo, dir);
  run("-C", dir, "checkout", "--quiet", "--detach", commit);
  return dir;
}

/** The tip of main as GitHub has it, fetched now; a release is only ever that commit. */
function releasedCommit() {
  git("fetch", "--quiet", "origin", "main");
  return git("rev-parse", "origin/main").out;
}

function say(problems, heading) {
  if (problems.length === 0) return;
  console.log(`\n${heading}`);
  for (const p of problems) console.log(`  ✗ ${p.path} — ${p.why}`);
}

/**
 * Where the release is built. A release builds a clean copy of main's tip (cleanCopy), with its
 * own installed packages, so the working tree, its private pitch folder and anything not yet
 * merged never reach the site. A look on this laptop builds the working tree as it is.
 */
function buildIn({ release }) {
  if (!release) return { root: REPO, commit: git("rev-parse", "HEAD").out };
  const commit = releasedCommit();
  console.log(`Making a clean copy of main (${commit.slice(0, 8)}), with nothing ignored or uncommitted in it…`);
  const root = cleanCopy({ commit });
  console.log("Installing its packages (pnpm install --frozen-lockfile)…");
  const install = spawnSync("pnpm", ["install", "--frozen-lockfile", "--prefer-offline", "--silent"], { cwd: root, stdio: "inherit" });
  return install.status === 0 ? { root, commit } : { root: null, commit };
}

function check({ build, release = true }) {
  // --no-build looks at the last build on this laptop, so it is never a release.
  const { root, commit } = buildIn({ release: release && build });
  if (!root) {
    console.log("\n✗ the clean copy's packages would not install; nothing was put together.");
    return { ok: false };
  }
  const landing = join(root, "apps", "landing");
  const app = join(root, "apps", "web", "dist");
  const out = join(landing, "dist");
  const configIssues = release ? configProblems(readConfig(landing)) : [];
  if (build) {
    console.log("Building the site and running its checks (make site)…");
    const r = spawnSync("make", ["-C", root, "site"], { stdio: "inherit" });
    if (r.status !== 0) {
      console.log("\n✗ make site failed; nothing was put together.");
      return { ok: false };
    }
  } else if (!existsSync(join(app, "index.html"))) {
    console.log("✗ there is no app build yet; run without --no-build.");
    return { ok: false };
  }
  // The team id is read here, from this laptop's signing setup, and only ever written into the
  // folder; nothing prints it. A look on this laptop goes on without it, saying so once.
  const team = signingTeam({ script: join(root, "native", "scripts", "signing-team.sh") });
  // The spam check's real site key is public but lives only in the saved keys, so a look on
  // this laptop outside dotenvx keeps the test key and the check below says so.
  const sitekey = process.env.HIFTH_APP_TURNSTILE_SITEKEY || null;
  assemble({ landing, app, out, team, sitekey });
  if (!sitekey) console.log("  No HIFTH_APP_TURNSTILE_SITEKEY loaded, so the front page keeps the spam check's test key (make hifth-app-turnstile ARGS=--make saves the real one).");
  const { files, bytes } = readFolder(out);
  const { version: shipping } = current(readFileSync(join(root, "native", "project.yml"), "utf8"));
  const appCollects = appListsCollectedData(readFileSync(join(root, "native", "Hifth", "Resources", "PrivacyInfo.xcprivacy"), "utf8"));
  let { problems } = auditShipped(files, { commit, shipping, appCollects });
  if (!team) {
    if (release) {
      console.log("\nThis laptop has no Apple signing team, so the file that tells Apple which links open the app could not be written.");
    } else {
      problems = problems.filter((p) => p.path !== APP_LINKS_FILE);
      console.log("  No Apple signing team on this laptop, so the file that tells Apple which links open the app was left out of this look.");
    }
  }
  say(problems, "The release folder holds something it must not:");
  say(configIssues, "This commit cannot be released yet:");
  const ok = problems.length === 0 && configIssues.length === 0;
  const mb = (bytes / 1e6).toFixed(1);
  console.log(
    ok
      ? `\n✓ ready: ${files.length} files, ${mb} MB, commit ${commit.slice(0, 8)}, in ${out}/`
      : `\n✗ not ready (${files.length} files, ${mb} MB looked at).`,
  );
  return { ok, out, landing, commit };
}

async function verify({ url = SITE, commit = git("rev-parse", "HEAD").out } = {}) {
  console.log(`\nLooking at ${url} as a reader's browser would…`);
  const problems = await verifyLiveSettled(url, { commit });
  say(problems, "The live site is not right:");
  if (problems.length === 0) {
    console.log(`✓ live: the front page, the privacy and sources pages and the app answer, the app carries commit ${commit.slice(0, 8)}, and no development address serves anything.`);
    console.log(`  Look at it yourself: ${url}/  ${url}/read/`);
  }
  return problems.length === 0;
}

/**
 * Check, carry the live release's app files over (carry-previous.mjs), then upload. Returns the
 * commit that went up, or null. `carry: false` (--no-carry) is for the very first upload only,
 * when there is no live release; any other time it would break the pages readers have open.
 */
async function publish({ carry = true } = {}) {
  const missing = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"].filter((k) => !process.env[k]);
  if (missing.length) {
    console.log(`✗ ${missing.join(" and ")} not loaded. Run this through make hifth-app-publish, which loads the saved keys. Without them wrangler would use its own login, a different Cloudflare account.`);
    return null;
  }
  const { ok, out, landing, commit } = check({ build: true });
  if (!ok) return null;
  if (carry) {
    const kept = await carryPrevious({ out, site: SITE, get: fetchBytes });
    if (kept.problem) {
      console.log(`\n✗ ${kept.problem}. Not uploading: the pages readers have open would ask for files that are gone. Check the live site, then publish again.`);
      return null;
    }
    console.log(kept.none
      ? "  Last release's app files: none live yet, so nothing to keep"
      : `  Last release's app files kept for pages still open: ${kept.carried.length}`);
  } else {
    console.log("  Last release's app files: not kept (--no-carry, for the very first upload only)");
  }
  console.log(`\nUploading to the Cloudflare Pages project "${PROJECT}"…`);
  // Run from the clean copy's front-page folder, so its settings and its form's code go up too.
  const r = spawnSync(
    "wrangler",
    ["pages", "deploy", out, "--project-name", PROJECT, "--branch", "main", "--commit-hash", commit, "--commit-dirty=false"],
    { cwd: landing, stdio: "inherit" },
  );
  if (r.status !== 0) {
    console.log("\n✗ the upload failed; the live site is unchanged.");
    return null;
  }
  return commit;
}

/** Cloudflare's published test secret for the spam check: every answer passes, and says it came from example.com. */
export const TEST_TURNSTILE_SECRET = "1x0000000000000000000000000000000AA";

/**
 * The made-up site key the local list accepts (supabase/seed.sql stores its hash). It is not a
 * secret: it only opens a copy of the list on this laptop.
 */
export const LOCAL_LIST_KEY = "local-list-key-made-up-not-secret";

/**
 * The local list's address and public key, from `supabase status -o json`, or null when the
 * answer is not one. Only a list on this laptop is accepted, so serve can never be pointed at
 * the real one.
 */
export function localListFrom(statusJson) {
  let j;
  try {
    j = JSON.parse(statusJson);
  } catch {
    return null;
  }
  const url = j?.API_URL;
  const key = j?.PUBLISHABLE_KEY || j?.ANON_KEY;
  if (typeof url !== "string" || typeof key !== "string" || !key) return null;
  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    return null;
  }
  if (host !== "127.0.0.1" && host !== "localhost") return null;
  return { url, key };
}

/**
 * What `wrangler pages dev` is run with to serve the release folder on this laptop, form and
 * all. With a local list, the form signs up against it and "sends" the confirm email by
 * writing its link to this server's log; without one, the form says the list is not open yet.
 */
export function serveArgs(port, list = null) {
  const args = [
    "pages", "dev", "dist", "--ip", "127.0.0.1", "--port", String(port),
    "--binding", `TURNSTILE_SECRET=${TEST_TURNSTILE_SECRET}`,
    "--binding", "TURNSTILE_HOSTNAMES=localhost,127.0.0.1,example.com",
  ];
  if (list) {
    args.push(
      "--binding", `SUPABASE_URL=${list.url}`,
      "--binding", `SUPABASE_PUBLISHABLE_KEY=${list.key}`,
      "--binding", `LIST_KEY=${LOCAL_LIST_KEY}`,
      "--binding", "MAIL_SENDER=dev-log",
    );
  }
  return args;
}

const wrangler = (args) => spawnSync("wrangler", args, { cwd: LANDING, stdio: "inherit" }).status === 0;

/**
 * The site's headers with the front pages' script rule left out, for the copy on this laptop
 * only. The side bar and the comment button are written into each page as they are served, and
 * that rule refuses any script written into a page, which is the point of it on the live site.
 * Every other header stays. A release never uses this: publish rebuilds the folder from scratch.
 */
export function withoutScriptRule(headersText) {
  return headersText.split("\n").filter((line) => !/^\s+Content-Security-Policy:/i.test(line)).join("\n");
}

/**
 * hifth.app on this laptop, first half: the same folder a release would upload,
 * checked, with the developer side bar added. The second half,
 * `serve`, only starts the server, so the comment server can start it behind
 * itself without waiting on a build.
 */
function prepare({ build }) {
  const { ok, out } = check({ build, release: false });
  if (!out) return false;
  // What would stop a release (the test key, the placeholder address) is what a
  // local look needs, so it is listed above and served anyway.
  if (!ok) console.log("  (served anyway: those stop a release, not a look on this laptop)");
  // Added after the check, so the check saw the folder as it would go up. publish rebuilds
  // the folder from scratch, and the check refuses both if they ever ride along.
  const designs = addDevDesigns({
    out,
    builtDocs: join(APP_DIST, "docs"),
    notes: join(REPO, "docs", "design"),
    dates: commitDates(REPO, "docs/design"),
  });
  const hub = findFeaturesPage({ repo: REPO });
  const features = hub ? copyFeaturesPage({ from: hub.dir, out }) : null;
  const pages = addDevSidebar({ out, designs, features });
  const headers = join(out, "_headers");
  writeFileSync(headers, withoutScriptRule(readFileSync(headers, "utf8")));
  console.log(`  Side bar, on this laptop only: ${pages.length} pages carry it; ${designs.length} design pages and notes (/docs/design/)`);
  console.log("  Script rule left out of the headers here, so the side bar and comment button run (make hifth-app-check serves it whole)");
  console.log(hub
    ? `  Features page: copied from ${relative(REPO, hub.dir) || "."}${hub.takenAt ? `, pictures taken ${hub.takenAt}` : ""} (/dev-hub/)`
    : "  Features page: none built yet in any worktree; run make feature-links, then serve again");
  return true;
}

/**
 * hifth.app on this laptop, second half: Cloudflare's own local server on the
 * prepared folder, with the spam check's always-pass test keys and, when a local
 * Supabase is running, the sign-up list on it. Nothing here reaches Cloudflare or
 * the real list. SUPABASE_WORKDIR names the folder to ask `supabase status` in,
 * for a local copy run from somewhere other than this repo (other servers on the
 * laptop can hold Supabase's usual ports).
 */
function serve({ port }) {
  if (!existsSync(OUT)) {
    console.log("✗ nothing to serve yet: run prepare first.");
    return false;
  }
  const workdir = process.env.SUPABASE_WORKDIR || REPO;
  const status = spawnSync("supabase", ["--workdir", workdir, "status", "-o", "json"], { encoding: "utf8" });
  const list = status.status === 0 ? localListFrom(status.stdout) : null;
  console.log(list
    ? `  Sign-up list: the local copy at ${list.url}; confirm links are written to this log`
    : "  Sign-up list: no local Supabase running, so the form says the list is not open yet (supabase start, then serve again)");
  return wrangler(serveArgs(port, list));
}

async function main(argv) {
  const [command, ...rest] = argv;
  const flag = (name) => {
    const i = rest.indexOf(name);
    return i >= 0 ? rest[i + 1] : undefined;
  };
  if (command === "check") return check({ build: !rest.includes("--no-build") }).ok;
  if (command === "prepare") return prepare({ build: !rest.includes("--no-build") });
  if (command === "serve") return serve({ port: flag("--port") ?? "7124" });
  if (command === "verify") return verify({ url: flag("--url"), commit: flag("--commit") });
  if (command === "publish") {
    const commit = await publish({ carry: !rest.includes("--no-carry") });
    return commit !== null && (await verify({ commit }));
  }
  console.log("usage: release-hifth-app.mjs check [--no-build] | prepare [--no-build] | serve [--port N] | publish [--no-carry] | verify [--url URL] [--commit SHA]");
  return false;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit((await main(process.argv.slice(2))) ? 0 : 1);
}
