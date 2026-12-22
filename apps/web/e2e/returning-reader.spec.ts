import { test, expect, type BrowserContext, type Page } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { PAGE_NUMBER, pageNumber } from "./page-number";

/*
 * A returning reader gets a changed data file, whatever their browser was told to keep.
 *
 * Found 2026-12-22, after an upload of hifth.app. The site had told browsers that every file
 * under the app's assets folder never changes for a year. A data file (the page index, the
 * look-alike links, the letter lines, the marks) keeps its address when its content changes,
 * and 373 of them changed in that upload. The app asked for them with a plain request, so a
 * returning reader's browser answered from its own copy and never asked the site.
 *
 * The app's own test server sends no such header, so these tests bring their own: it serves
 * the built app with the header hifth.app sent that day, and can change a data file in place,
 * as an upload does.
 *
 * Two readers:
 *  - one with no offline worker, so the browser's own copy is the only one in play. Runs in
 *    Chromium (the android project) and Firefox, where the fault was seen on the build before
 *    the fix: the returning browser asked the site nothing.
 *  - one who has the offline worker, as most returning readers of hifth.app do. The worker
 *    answers a data file from its own store first and refreshes it behind. That refresh passes
 *    the page's request on as it was given, so "check with the server first" has to reach the
 *    site through it. Chromium only, like the offline tests (offline.spec.ts says why).
 *
 * Not on the iPhone project: the test WebKit keeps no copy between two visits here (it
 * downloaded the file again with no fingerprint), so it can show neither the fault nor the
 * fix. A real Safari was not tried.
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

type Ask = { withFingerprint: boolean; status: number };

/** The built app, served with the header hifth.app sent for every file under assets until 2026-12-22. */
async function serveWithTheOldHeader() {
  /** Data files changed since the server started: each gains one line end, so it is the same JSON with new bytes. */
  const changed = new Set<string>();
  const asks = new Map<string, Ask[]>();

  const server = createServer(async (req, res) => {
    const path = new URL(req.url ?? "/", "http://site").pathname;
    const file = path.endsWith("/") ? `${path}index.html` : path;
    try {
      let body = await readFile(join(DIST, normalize(file)));
      if (changed.has(file)) body = Buffer.concat([body, Buffer.from("\n")]);
      const fingerprint = `"${createHash("sha1").update(body).digest("hex")}"`;
      const same = req.headers["if-none-match"] === fingerprint;
      if (file.endsWith(".json")) {
        asks.set(file, [...(asks.get(file) ?? []), { withFingerprint: Boolean(req.headers["if-none-match"]), status: same ? 304 : 200 }]);
      }
      res.writeHead(same ? 304 : 200, {
        "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
        ETag: fingerprint,
        "Cache-Control": file.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
      });
      res.end(same ? undefined : body);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("not found");
    }
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/#/hafs-kfqc/2:255`,
    /** Every time the site was asked for this file, in order. */
    asked: (file: string): Ask[] => asks.get(file) ?? [],
    /** Change the file at the same address, as an upload does. */
    change: (file: string) => void changed.add(file),
    /** A browser keeps its connections open; closing them first means the server always stops. */
    close: () =>
      new Promise<void>((done) => {
        server.closeAllConnections();
        server.close(() => done());
      }),
  };
}

/**
 * Open the app as a new visit in the same browser. The page number in the bar is the sign the
 * page index was read, from wherever it came: the app cannot name the verse's page without it.
 * (Waiting for the network to fall quiet instead once hung a whole test, 2026-12-22.)
 */
async function visit(context: BrowserContext, url: string): Promise<Page> {
  const page = await context.newPage();
  await page.goto(url);
  await expect(page.locator(PAGE_NUMBER)).toHaveText(pageNumber(42));
  return page;
}

test.describe("with no offline worker", () => {
  test.use({ serviceWorkers: "block" });

  test("a returning reader's browser asks the site again for a data file it was told to keep for a year", async ({ context }) => {
    const site = await serveWithTheOldHeader();
    /** One visit, and what the site was asked for the page index during it. */
    const visitAndCount = async () => {
      const before = site.asked(INDEX).length;
      await (await visit(context, site.url)).close();
      return site.asked(INDEX).slice(before);
    };

    try {
      // The first visit downloads the page index, and the browser is told to keep it for a year.
      expect(await visitAndCount()).toEqual([{ withFingerprint: false, status: 200 }]);

      // An upload changes the file at the same address. The reader comes back.
      site.change(INDEX);
      expect(await visitAndCount(), "the app asked the site again, and got the changed file").toEqual([{ withFingerprint: true, status: 200 }]);

      // A later visit with nothing changed still asks, and is answered "not changed": no download.
      expect(await visitAndCount(), "the app asked again, and the site said: not changed").toEqual([{ withFingerprint: true, status: 304 }]);
    } finally {
      await site.close();
    }
  });
});

test.describe("with the offline worker", () => {
  test.use({ serviceWorkers: "allow" });

  /** The data files the worker holds in its own store, as paths. The page index is not among them: it comes with the worker. */
  const workerHolds = (page: Page): Promise<string[]> =>
    page.evaluate(async () => (await (await caches.open("hifth-data")).keys()).map((r) => new URL(r.url).pathname));

  test("the worker's refresh reaches the site, and its store then holds the changed data file", async ({ context, browserName }) => {
    test.skip(browserName !== "chromium", "the offline worker is tested in Chromium only (offline.spec.ts says why)");
    const site = await serveWithTheOldHeader();

    try {
      // Visit 1: the worker installs and takes the page over.
      let page = await visit(context, site.url);
      await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active !== null && navigator.serviceWorker.controller !== null);
      await page.close();

      // Visit 2: under the worker. A data file the app asks for goes into the worker's store.
      page = await visit(context, site.url);
      await expect.poll(() => workerHolds(page), { message: "the worker stored a data file" }).not.toEqual([]);
      const [watched] = await workerHolds(page);
      await page.close();

      // An upload changes that file at the same address. The reader comes back.
      site.change(watched!);
      const before = site.asked(watched!).length;
      page = await visit(context, site.url);

      // The worker answers from its store, then refreshes behind: that refresh must reach the site.
      await expect
        .poll(() => site.asked(watched!).slice(before), { message: `the worker's refresh asked the site for ${watched}, with the fingerprint, and got the changed file` })
        .toContainEqual({ withFingerprint: true, status: 200 });

      // Its store now holds the changed file, so the visit after this one uses it.
      const changedFile = `${await readFile(join(DIST, normalize(watched!)), "utf8")}\n`;
      await expect
        .poll(() => page.evaluate(async (path) => (await (await caches.open("hifth-data")).match(path))?.text() ?? null, watched!), {
          message: "the worker's store holds the changed file",
        })
        .toBe(changedFile);
      await page.close();
    } finally {
      await site.close();
    }
  });
});
