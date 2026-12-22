/**
 * After a release, look at the live site the way a reader's browser does.
 *
 * The front page, the privacy page and the app must answer, and the app must carry the
 * commit just released. Every development address must answer with an error, or the same way as an
 * address that cannot exist, never with what it serves on this laptop. The tests hand verifyLive a
 * made-up network: a map from address to answer. Written before live.mjs and seen failing.
 *
 * Run with: pnpm test:scripts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEV_PATHS, verifyLive, verifyLiveSettled } from "./live.mjs";
import { APP_LINKS_FILE, appSiteAssociation } from "./app-links.mjs";

const LINKS = `/${APP_LINKS_FILE}`;
const INDEX = "/read/assets/manifest.json";
const MADE_UP_TEAM = "Q9Z8Y7X6W5";

const BASE = "https://hifth.app";
const HEAD = "0123456789abcdef0123456789abcdef01234567";
const SHELL = '<!doctype html><script type="module" src="./assets/index-abc.js"></script>';

/** A site that answers the way a good release does: real pages, and the app for any /read/ path. */
function goodSite() {
  return {
    "/": [200, '<h1>Hifth</h1><a href="/read/">Open Hifth in your browser</a>'],
    "/privacy.html": [200, "<p>Write to us.</p>"],
    "/sources.html": [200, "<p>Where the pages come from.</p>"],
    "/support.html": [200, "<p>Help with Hifth.</p>"],
    "/read/": [200, SHELL],
    // Like the real build: the commit sits in a script the main one loads later, not in the
    // main script itself (seen in the 2026-11-11 build: rarely-used-*.js).
    "/read/assets/index-abc.js": [200, 'const s=()=>import("./rarely-used-xyz.js");'],
    "/read/assets/rarely-used-xyz.js": [200, `const c="${HEAD}";`],
    [LINKS]: [200, appSiteAssociation(MADE_UP_TEAM), "application/json"],
    // The page index: a data file that keeps its address, so browsers must ask each time.
    [INDEX]: [200, '{"made":"up"}', "application/json", "no-transform, no-cache"],
  };
}

/**
 * A made-up fetch: a listed address answers as listed, and any other address gets `unknown`:
 * a plain 404 by default, or, the way Cloudflare Pages answers when a site has no 404 page,
 * the front page with a 200 (measured with wrangler pages dev, 2026-11-11).
 */
function network(site, unknown = () => [404, "Not found"]) {
  const asked = [];
  const fetch = async (url) => {
    const path = new URL(url).pathname;
    asked.push(path);
    const hit = site[path] ?? unknown(site, path);
    const type = hit[2] ?? "text/html; charset=utf-8";
    const sent = { "content-type": type, "cache-control": hit[3] ?? null };
    return { status: hit[0], headers: { get: (name) => sent[name.toLowerCase()] ?? null }, text: async () => hit[1] };
  };
  return { fetch, asked };
}

// Apple fetches the links file itself and follows no redirect, so the live site must answer it
// directly, as JSON, with the right words (launch item 9).
test("Apple's links file missing from the live site is reported", async () => {
  const site = goodSite();
  delete site[LINKS];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.deepEqual(problems.map((p) => p.path), [LINKS]);
  assert.match(problems[0].why, /404/);
});

test("Apple's links file sent on to another address is reported, since Apple follows no redirect", async () => {
  const site = goodSite();
  site[LINKS] = [301, "", "text/html"];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.deepEqual(problems.map((p) => p.path), [LINKS]);
  assert.match(problems[0].why, /redirect|sent on/);
});

test("Apple's links file served as a web page instead of JSON is reported", async () => {
  const site = goodSite();
  site[LINKS] = [200, appSiteAssociation(MADE_UP_TEAM), "application/octet-stream"];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.deepEqual(problems.map((p) => p.path), [LINKS]);
  assert.match(problems[0].why, /JSON/);
});

test("Apple's links file with the wrong words is reported, without repeating the team id", async () => {
  const site = goodSite();
  site[LINKS] = [200, JSON.stringify({ applinks: { details: [{ appIDs: [`${MADE_UP_TEAM}.other.app`], components: [] }] } }), "application/json"];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.ok(problems.length > 0);
  assert.ok(problems.every((p) => p.path === LINKS && !p.why.includes(MADE_UP_TEAM)));
});

test("a good release passes, and every development address was asked", async () => {
  const net = network(goodSite());
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: net.fetch });
  assert.deepEqual(problems, []);
  for (const path of DEV_PATHS) assert.ok(net.asked.includes(path), `never asked ${path}`);
});

test("a page that does not answer is reported", async () => {
  const site = goodSite();
  site["/privacy.html"] = [404, "Not found"];
  site["/sources.html"] = [404, "Not found"];
  site["/support.html"] = [404, "Not found"];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.deepEqual(problems.map((p) => p.path), ["/privacy.html", "/sources.html", "/support.html"]);
});

test("an app built from another commit is reported", async () => {
  const problems = await verifyLive(BASE, { commit: "f".repeat(40), fetch: network(goodSite()).fetch });
  assert.equal(problems.length, 1);
  assert.equal(problems[0].path, "/read/assets/index-abc.js");
  assert.match(problems[0].why, /commit/);
});

test("a pitch build or a debug copy that went up is reported", async () => {
  const site = goodSite();
  site["/read/pitch/"] = [200, "<html>the pitch</html>"];
  site["/read/sw.js.map"] = [200, '{"version":3,"sources":[]}'];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.deepEqual(problems.map((p) => p.path).sort(), ["/read/pitch/", "/read/sw.js.map"]);
});

test("a development feature in the live front page is reported", async () => {
  const site = goodSite();
  site["/"] = [200, '<script type="module" src="/@vite/client"></script><a href="/read/">Open</a>'];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.deepEqual(problems.map((p) => p.path), ["/"]);
  assert.match(problems[0].why, /live reload/);
});

test("a site that cannot be reached says so instead of passing", async () => {
  const fetch = async () => {
    throw new Error("getaddrinfo ENOTFOUND hifth.app");
  };
  const problems = await verifyLive(BASE, { commit: HEAD, fetch });
  assert.ok(problems.length > 0);
  assert.match(problems[0].why, /could not reach/);
});

test("a host that answers every unknown address with the front page still passes a good release", async () => {
  const frontPage = (site) => [200, site["/"][1]];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(goodSite(), frontPage).fetch });
  assert.deepEqual(problems, []);
});

test("on that host, a pitch build that went up is still reported", async () => {
  const site = goodSite();
  site["/read/pitch/"] = [200, "<html>the pitch</html>"];
  const frontPage = (s) => [200, s["/"][1]];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site, frontPage).fetch });
  assert.deepEqual(problems.map((p) => p.path), ["/read/pitch/"]);
});

test("a development address that answers with the app's own page is reported", async () => {
  const site = goodSite();
  site["/read/docs/"] = site["/read/"];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.deepEqual(problems.map((p) => p.path), ["/read/docs/"]);
});

// Cloudflare adds its visitor-counting script to a proxied page unless the page says no
// (hifth-app-cloudflare-beacon, found on the first live look, 2026-11-30). The privacy page
// promises no counting, so a live page carrying it is a fault, even though the script rule blocks it.
test("a live page carrying Cloudflare's counting script is reported", async () => {
  const site = goodSite();
  site["/privacy.html"] = [200, '<p>Write to us.</p><script defer src="https://static.cloudflareinsights.com/beacon.min.js/v1" data-cf-beacon="{}"></script>'];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.ok(problems.some((p) => p.path === "/privacy.html" && /counting script/.test(p.why)), JSON.stringify(problems));
});

test("the pages are fetched as a browser asks for them, since Cloudflare adds its script only then", async () => {
  const seen = [];
  const { fetch } = network(goodSite());
  await verifyLive(BASE, { commit: HEAD, fetch: async (url, init = {}) => (seen.push(init.headers ?? {}), fetch(url, init)) });
  assert.ok(seen.some((h) => /text\/html/.test(h.Accept ?? "") && /Mozilla/.test(h["User-Agent"] ?? "")));
});

test("the 'no page here' page carrying Cloudflare's counting script is reported, since it has no script rule to block it", async () => {
  const site = goodSite();
  const unknown = () => [404, '<h1>No page here</h1><script src="https://static.cloudflareinsights.com/beacon.min.js/v1"></script>'];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site, unknown).fetch });
  assert.ok(problems.some((p) => /no-such-page/.test(p.path) && /counting script/.test(p.why)), JSON.stringify(problems));
});

// Cloudflare answers an unknown address with its own Cache-Control (no-store), so the
// no-transform rule never reaches the "no page here" page and Cloudflare still adds its script
// there (measured on hifth.app, 2026-11-30). The page carries its own script rule in a meta
// tag instead, so the browser refuses the added script. That page is fine; one without is not.
test("the 'no page here' page passes when its own script rule refuses Cloudflare's counting script", async () => {
  const rule = `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'">`;
  const unknown = () => [404, `<head>${rule}</head><h1>No page here</h1><script src="https://static.cloudflareinsights.com/beacon.min.js/v1"></script>`];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(goodSite(), unknown).fetch });
  assert.deepEqual(problems.filter((p) => /no-such-page/.test(p.path)), []);
});

test("a script rule that lets Cloudflare's script in does not count as blocking it", async () => {
  const rule = `<meta http-equiv="Content-Security-Policy" content="script-src 'self' https://static.cloudflareinsights.com">`;
  const unknown = () => [404, `<head>${rule}</head><script src="https://static.cloudflareinsights.com/beacon.min.js/v1"></script>`];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(goodSite(), unknown).fetch });
  assert.ok(problems.some((p) => /no-such-page/.test(p.path) && /404\.html/.test(p.why)), JSON.stringify(problems));
});

// Right after an upload, Cloudflare can serve the old app for a minute; the first release check
// on 2026-11-30 failed that way and passed a minute later. So the check waits, a bounded number
// of times, for the live app to carry the commit, then judges everything once.
test("the release check waits for the live app to carry the commit before judging", async () => {
  const site = goodSite();
  site["/read/assets/rarely-used-xyz.js"] = [200, 'const c="old";'];
  const waits = [];
  const sleep = async (ms) => {
    waits.push(ms);
    site["/read/assets/rarely-used-xyz.js"] = [200, `const c="${HEAD}";`];
  };
  const problems = await verifyLiveSettled(BASE, { commit: HEAD, fetch: network(site).fetch, sleep, tries: 5, pause: 1 });
  assert.deepEqual(problems, []);
  assert.equal(waits.length, 1);
});

test("the release check gives up after its tries and reports the old app", async () => {
  const site = goodSite();
  site["/read/assets/rarely-used-xyz.js"] = [200, 'const c="old";'];
  const waits = [];
  const problems = await verifyLiveSettled(BASE, { commit: HEAD, fetch: network(site).fetch, sleep: async (ms) => waits.push(ms), tries: 3, pause: 1 });
  assert.equal(waits.length, 2);
  assert.ok(problems.some((p) => /does not carry commit/.test(p.why)));
});

// Found 2026-12-22 after an upload: hifth.app told browsers every data file never changes for a
// year, though each keeps its address when its content changes. The release check reads the
// header file; this looks at what the live host really sends for one such file.
test("a live data file that browsers are told never changes is reported", async () => {
  const site = goodSite();
  site[INDEX] = [200, '{"made":"up"}', "application/json", "no-transform, public, max-age=31536000, immutable"];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.deepEqual(problems.map((p) => p.path), [INDEX]);
  assert.match(problems[0].why, /never changes/);
  // Named, so the put-back tool can tell this known fault of an older release from a bad put-back.
  assert.equal(problems[0].kind, "data-file-unchanging");
});

test("a live site with no page index is reported, since the app cannot start without it", async () => {
  const site = goodSite();
  delete site[INDEX];
  const problems = await verifyLive(BASE, { commit: HEAD, fetch: network(site).fetch });
  assert.deepEqual(problems.map((p) => p.path), [INDEX]);
  assert.match(problems[0].why, /404/);
});
