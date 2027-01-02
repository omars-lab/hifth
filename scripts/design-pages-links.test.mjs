/**
 * The design pages are copied onto a site of their own, and only the files a page names in an
 * href or src attribute go with them (stage-docs rewrites those and the design site copies them).
 * A picture address built inside a page's own script is invisible to that step, so it 404s on
 * every site the page is published to. This holds every checked-in design page to it.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { ROOT } from "./code-pointers.mjs";

function pages(dir = "docs") {
  const out = [];
  for (const name of readdirSync(join(ROOT, dir)).sort()) {
    const rel = posix.join(dir, name);
    if (statSync(join(ROOT, rel)).isDirectory()) out.push(...pages(rel));
    else if (name.endsWith(".html") && !name.endsWith(".artifact.html")) out.push(rel);
  }
  return out;
}

test("no design page names an app file outside an href or src attribute", () => {
  const bad = [];
  for (const page of pages()) {
    const html = readFileSync(join(ROOT, page), "utf8").replace(/\b(?:href|src)="[^"]*"/g, "");
    if (html.includes("apps/web/public/")) bad.push(page);
  }
  assert.deepEqual(bad, [], "these pages build an app file's address in script, so the design site cannot carry the file");
});

test("the design site, staged on its own, carries every file its pages link to", async () => {
  const { mkdtempSync, existsSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { spawnSync } = await import("node:child_process");
  const out = mkdtempSync(join(tmpdir(), "hifth-design-site-"));
  try {
    const r = spawnSync(process.execPath, ["scripts/stage-docs.mjs", "--out", out, "--standalone"], { cwd: ROOT, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr || r.stdout);
    const missing = [];
    const walk = (dir) => {
      for (const name of readdirSync(join(out, dir))) {
        const rel = posix.join(dir, name);
        if (statSync(join(out, rel)).isDirectory()) walk(rel);
        else if (name.endsWith(".html")) {
          const html = readFileSync(join(out, rel), "utf8");
          for (const [, url] of html.matchAll(/\b(?:href|src)="([^"#?]+)[^"]*"/g)) {
            if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(url)) continue;
            const target = posix.normalize(posix.join(posix.dirname(rel), url));
            if (target.startsWith("..") || !existsSync(join(out, target))) missing.push(`${rel} → ${url}`);
          }
        }
      }
    };
    walk(".");
    assert.deepEqual(missing.slice(0, 20), [], `${missing.length} link(s) lead nowhere on the design site`);
    assert.match(readFileSync(join(out, "docs/index.html"), "utf8"), /href="https:\/\/hifth\.app\/read\/"/, "the front door's way back leads to the app");
    // Each decision opens with a small drawn phone, the part it changes filled in, and the
    // same words spoken for a reader who cannot see it (owner, 2026-12-10).
    const door = readFileSync(join(out, "docs/index.html"), "utf8");
    const rows = door.split('<ul class="decisions">').slice(1).map((ul) => ul.split("</ul>")[0]).join("").split(/<li[ >]/).slice(1);
    assert.ok(rows.length >= 40, `${rows.length} decision rows`);
    const bare = rows.filter((r) => !/<svg class="screen"[^>]*role="img" aria-label="[^"]+"/.test(r));
    assert.deepEqual(bare.map((r) => r.slice(0, 120)), [], "a decision row with no drawing of the screen");
    // The Issues section: every page of a fixed fault is on the front door, newest first, with its
    // picture before and its picture after (owner, 2027-01-01).
    const fixed = pages("docs/issues/fixed");
    assert.ok(fixed.length >= 4, `${fixed.length} pages of fixed faults`);
    const issues = door.split('<ul class="issues">')[1]?.split("</ul>")[0] ?? "";
    for (const page of fixed) {
      const row = issues.split(/<li[ >]/).find((r) => r.includes(`href="${page.slice("docs/".length)}"`));
      assert.ok(row, `${page} is not in the Issues section`);
      assert.match(row, /<img [^>]*src="[^"]*\/before\.\w+"[^>]*alt="Before: [^"]+"/, `${page} shows no picture before`);
      assert.match(row, /<img [^>]*src="[^"]*\/after\.\w+"[^>]*alt="After: [^"]+"/, `${page} shows no picture after`);
    }
    const dates = [...issues.matchAll(/Fixed (\d{4}-\d\d-\d\d)/g)].map((m) => m[1]);
    assert.equal(dates.length, fixed.length, "a fixed fault with no date");
    assert.deepEqual(dates, [...dates].sort().reverse(), "newest first");
    // Without no-transform Cloudflare rewrites each page to add its visitor-counting script,
    // which hifth's privacy page promises we do not run (seen live on 2026-12-09).
    assert.match(readFileSync(join(out, "_headers"), "utf8"), /^\/\*\n(?: {2}.*\n)* {2}Cache-Control: [^\n]*no-transform/m);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
