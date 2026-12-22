import { test, expect } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

/*
 * A returning reader gets a changed data file, whatever their browser was told to keep.
 *
 * Found 2026-12-22, after an upload of hifth.app. The site had told browsers that every file
 * under the app's assets folder never changes for a year. A data file (the page index, the
 * look-alike links, the letter lines, the marks) keeps its address when its content changes,
 * and 373 of them changed in that upload. The app asked for them with a plain request, so a
 * returning reader's browser answered from its own copy and never asked the site.
 *
 * The app's own test server sends no such header, so this test brings its own: it serves the
 * built app with the header hifth.app sent that day, then changes the page index in place, as
 * an upload does. The app must ask the site again and get the new file. The offline worker is
 * blocked so the browser's own copy is the only one in play.
 *
 * Runs in Chromium (the android project) and Firefox, where the fault was seen on the build
 * before the fix: the returning browser asked the site nothing. Not on the iPhone project:
 * the test WebKit keeps no copy between two visits here (it downloaded the file again with no
 * fingerprint), so it can show neither the fault nor the fix. A real Safari was not tried.
 */

const DIST = fileURLToPath(new URL("../dist/", import.meta.url));
const INDEX = "/assets/manifest.json";
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
};

test.use({ serviceWorkers: "block" });

test("a returning reader's browser asks the site again for a data file it was told to keep for a year", async ({ context }) => {
  /** Added to the page index to change its bytes the way an upload would; still the same JSON. */
  let added = "";
  const asked: { withFingerprint: boolean; status: number }[] = [];

  const server = createServer(async (req, res) => {
    const path = new URL(req.url ?? "/", "http://site").pathname;
    const file = path.endsWith("/") ? `${path}index.html` : path;
    try {
      let body = await readFile(join(DIST, normalize(file)));
      if (file === INDEX) body = Buffer.concat([body, Buffer.from(added)]);
      const fingerprint = `"${createHash("sha1").update(body).digest("hex")}"`;
      const same = req.headers["if-none-match"] === fingerprint;
      if (file === INDEX) asked.push({ withFingerprint: Boolean(req.headers["if-none-match"]), status: same ? 304 : 200 });
      res.writeHead(same ? 304 : 200, {
        "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
        ETag: fingerprint,
        // What hifth.app sent for every file under assets until 2026-12-22.
        "Cache-Control": file.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
      });
      res.end(same ? undefined : body);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("not found");
    }
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const site = `http://127.0.0.1:${(server.address() as AddressInfo).port}/#/hafs-kfqc/2:255`;

  /** Open the app as a new visit in the same browser, and wait until its requests have settled. */
  const visit = async () => {
    const before = asked.length;
    const page = await context.newPage();
    await page.goto(site);
    await page.waitForLoadState("networkidle");
    await page.close();
    return asked.slice(before);
  };

  try {
    // The first visit downloads the page index, and the browser is told to keep it for a year.
    expect(await visit()).toEqual([{ withFingerprint: false, status: 200 }]);

    // An upload changes the file at the same address. The reader comes back.
    added = "\n";
    expect(await visit(), "the app asked the site again, and got the changed file").toEqual([{ withFingerprint: true, status: 200 }]);

    // A later visit with nothing changed still asks, and is answered "not changed": no download.
    expect(await visit(), "the app asked again, and the site said: not changed").toEqual([{ withFingerprint: true, status: 304 }]);
  } finally {
    await new Promise((done) => server.close(done));
  }
});
