/**
 * After a release, look at the live site the way a reader's browser does.
 *
 *   PAGES      must answer, and must carry no sign of a development feature.
 *   the app    must carry the commit just released, so its source-code offer names the
 *              source it was really built from. The commit sits in the main script or in a
 *              script the main one names.
 *   links file Apple's file naming which links open the app must answer 200, as JSON, with
 *              no redirect, and pass the same check the release folder does.
 *   DEV_PATHS  addresses that only mean something on this laptop. Each must answer with an
 *              error, or with the same page the host gives an address that cannot exist,
 *              never with real content.
 *
 * Measured with Cloudflare's local Pages server on 2026-11-11: with no 404.html the host
 * answers every unknown address 200 with the front page, and it ignores a
 * "/read/* /read/index.html 200" rule as an endless loop. So the site ships a 404.html and no
 * rules file, and this look compares against addresses that cannot exist rather than assume
 * a 404. Write-up: docs/issues/hifth-app-unknown-addresses.md.
 *
 * Tests: live.test.mjs. Called by release-hifth-app.mjs verify.
 */
import { markersIn, refusesOutsideScripts } from "./shipped.mjs";
import { APP_LINKS_FILE, appLinksProblems } from "./app-links.mjs";

const PAGES = ["/", "/privacy.html", "/sources.html", "/support.html", "/read/"];

export const DEV_PATHS = [
  "/read/pitch/",
  "/read/docs/",
  "/read/sw.js.map",
  "/intent/",
  "/.intent/picture/index.html",
  "/dev-fixtures/qul-page-1.json",
  "/read/dev-fixtures/qul-page-1.json",
  "/@vite/client",
  "/functions/api/notify.js",
  "/.env",
];

/**
 * verifyLive, after waiting for the upload to reach the live site. Right after an upload,
 * Cloudflare can serve the old app for a minute (the first check on 2026-11-30 failed that way
 * and passed a minute later), so while the only sign is the old commit, wait and look again,
 * up to `tries` times, then judge once on the last look.
 * @param {string} base
 * @param {{commit: string, fetch?: typeof fetch, tries?: number, pause?: number, sleep?: (ms: number) => Promise<unknown>}} opts
 */
export async function verifyLiveSettled(base, { commit, fetch, tries = 8, pause = 15000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  for (let attempt = 1; ; attempt++) {
    const problems = await verifyLive(base, { commit, fetch });
    const oldApp = problems.some((p) => /does not carry commit/.test(p.why));
    if (!oldApp || attempt >= tries) return problems;
    console.log(`ev=live_wait attempt=${attempt} tries=${tries} msg="the live app is still the old one; looking again in ${Math.round(pause / 1000)}s"`);
    await sleep(pause);
  }
}

/**
 * @param {string} base  the site's address, such as https://hifth.app
 * @param {{commit: string, fetch?: typeof fetch}} opts
 * @returns {Promise<{path: string, why: string}[]>}
 */
export async function verifyLive(base, { commit, fetch = globalThis.fetch }) {
  const problems = [];
  // Asked for as a browser asks: Cloudflare adds its counting script only to a page a browser
  // asks for, so a plain fetch would never see it (measured on hifth.app, 2026-11-30).
  const headers = { Accept: "text/html,application/xhtml+xml", "User-Agent": "Mozilla/5.0 (Macintosh) hifth-release-check" };
  const get = async (path) => {
    try {
      const res = await fetch(new URL(path, base).href, { redirect: "follow", headers });
      return { status: res.status, body: await res.text() };
    } catch (error) {
      problems.push({ path, why: `could not reach it (${error.message})` });
      return null;
    }
  };

  const bodies = {};
  for (const path of PAGES) {
    const res = await get(path);
    if (!res) return problems;
    bodies[path] = res.body;
    if (res.status !== 200) {
      problems.push({ path, why: `answered ${res.status}, not 200` });
      continue;
    }
    for (const why of markersIn(res.body)) problems.push({ path, why });
    if (res.body.includes("cloudflareinsights.com")) {
      problems.push({ path, why: "Cloudflare added its visitor-counting script; the privacy page promises no counting. Each page's Cache-Control must say no-transform (apps/landing/_headers)" });
    }
  }

  const src = /src="(\.?\/?(?:read\/)?assets\/index-[\w-]+\.js)"/.exec(bodies["/read/"] ?? "")?.[1];
  if (!src) {
    problems.push({ path: "/read/", why: "the app's page names no main script, so it cannot start" });
  } else {
    const path = new URL(src, new URL("/read/", base)).pathname;
    const res = await get(path);
    // The build puts the commit in a script the main one loads later (rarely-used-*.js in the
    // 2026-11-11 build), so look in each script the main one names, one step down.
    let carries = res?.body.includes(commit) ?? true;
    if (res && !carries) {
      for (const name of new Set(res.body.match(/\.\/[\w-]+\.js/g) ?? [])) {
        const more = await get(new URL(name, new URL(path, base)).pathname);
        if (more?.body.includes(commit)) {
          carries = true;
          break;
        }
      }
    }
    if (res && !carries) {
      problems.push({ path, why: `the live app does not carry commit ${commit.slice(0, 8)}; the release did not take, or a cache still serves the old one` });
    }
  }

  // Apple's links file (app-links.mjs). Apple's servers fetch it themselves and follow no
  // redirect, so it must answer directly, as JSON, with the right words; a problem never
  // repeats the team id the file names.
  const links = `/${APP_LINKS_FILE}`;
  try {
    const res = await fetch(new URL(links, base).href, { redirect: "manual" });
    const type = res.headers?.get?.("content-type") ?? "";
    if (res.status >= 300 && res.status < 400) {
      problems.push({ path: links, why: `answered ${res.status}, a redirect; Apple follows none, so no hifth.app link would open the app` });
    } else if (res.status !== 200) {
      problems.push({ path: links, why: `answered ${res.status}, not 200, so no hifth.app link would open the app` });
    } else if (!/^application\/json\b/i.test(type)) {
      problems.push({ path: links, why: "is not served as JSON (apps/landing/_headers sets that); Apple may not read it" });
    } else {
      for (const why of appLinksProblems(await res.text())) problems.push({ path: links, why });
    }
  } catch (error) {
    problems.push({ path: links, why: `could not reach it (${error.message})` });
  }

  // The page index stands for every data file: each keeps its address when its content
  // changes, so the host must not tell browsers it never changes. The release check reads the
  // header file; this reads what the host really sends (found 2026-12-22: a year, for all of
  // them, and a returning reader kept old files).
  const index = "/read/assets/manifest.json";
  try {
    const res = await fetch(new URL(index, base).href, { redirect: "follow" });
    const cache = res.headers?.get?.("cache-control") ?? "";
    if (res.status !== 200) {
      problems.push({ path: index, why: `answered ${res.status}, not 200; the app cannot start without its page index` });
    } else if (/\bimmutable\b/i.test(cache) || Number(/max-age=(\d+)/i.exec(cache)?.[1] ?? 0) > 86400) {
      // Named: every release from before 2026-12-22 has this, and a put-back to one must not
      // read as failed for it (put-back.mjs, judgeLook).
      problems.push({ path: index, kind: "data-file-unchanging", why: "browsers are told this data file never changes, and it keeps its address when its content changes, so a returning reader keeps the old one; the site's header file must give data files no-cache (apps/landing/_headers)" });
    }
  } catch (error) {
    problems.push({ path: index, why: `could not reach it (${error.message})` });
  }

  // What the host answers for an address that cannot exist, at the top and under /read/. A
  // development address that answers the same way is serving nothing, whatever the host does
  // with unknown addresses (Cloudflare Pages without a 404 page answers 200 with the front
  // page; measured with wrangler pages dev, 2026-11-11).
  const nothing = new Set();
  for (const path of ["/no-such-page-hifth-release-check", "/read/no-such-page-hifth-release-check"]) {
    const res = await get(path);
    if (res) nothing.add(res.body);
    // Cloudflare answers unknown addresses with its own Cache-Control, so no-transform never
    // reaches this page and its script is still added (2026-11-30). The page's own script rule
    // must refuse it.
    if (res?.body.includes("cloudflareinsights.com") && !refusesOutsideScripts(res.body)) {
      problems.push({ path, why: "Cloudflare added its visitor-counting script to the 'no page here' page and nothing refuses it; apps/landing/404.html must carry its own script rule (a Content-Security-Policy meta tag that lets no other site's script in), since Cloudflare overrides that page's Cache-Control" });
    }
  }
  for (const path of DEV_PATHS) {
    const res = await get(path);
    if (!res || res.status >= 400 || nothing.has(res.body)) continue;
    problems.push({ path, why: `answered ${res.status} with real content; only this laptop should serve it` });
  }
  return problems;
}
