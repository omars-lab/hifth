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

/*
 * A reader who kept a juz for offline use gets a changed data file too.
 *
 * Read in the code 2026-12-22 and then run here: the app answers a file from a kept juz before
 * it asks anyone, and nothing brought a kept data file up to date afterwards. So a correction
 * made after a reader kept a juz never reached that juz. And every kept juz holds the page
 * index, so one kept juz held the page index of the whole mus'haf at the day it was kept.
 *
 * A read-time refresh would not be enough: a kept juz is for pages the reader has not opened
 * yet. So the test changes the data file of a page the reader never opens, and looks at the
 * bytes the kept juz holds after the next visit. It does not look at the screen.
 *
 * The kept juz is made to look like one kept by an earlier version of the app, which is what
 * every juz kept before this change is. The app brings a kept juz up to date once per version,
 * because data files only change with an upload, and each upload is a new version.
 */

const KEPT = "hifth-pack-v1";

/** The app in English, so the test presses the buttons by the words a design page uses. */
const inEnglish = (context: BrowserContext) => context.addInitScript(() => window.localStorage.setItem("hifth.lang.v1", "en"));

/** Keep the juz the reader is standing in (2:255 is in juz 3), the way a reader does, and wait until it is whole. */
async function keepThisJuz(page: Page): Promise<void> {
  await page.getByRole("button", { name: /what you have opened/ }).click();
  const sheet = page.getByRole("dialog", { name: "What you have opened" });
  await sheet.getByRole("radio", { name: "Map", exact: true }).click();
  await sheet.getByRole("radio", { name: "Juz" }).click();
  await sheet.getByRole("button", { name: "Keep juz 3 here" }).click();
  await expect(sheet.locator("[data-health]")).toHaveAttribute("data-health", "whole", { timeout: 90_000 });
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
}

/** The paths of every file the kept juz holds. */
const keptPaths = (page: Page): Promise<string[]> =>
  page.evaluate(async (name) => (await (await caches.open(name)).keys()).map((r) => new URL(r.url).pathname), KEPT);

/** The bytes the kept juz holds for one file, as text. */
const keptCopy = (page: Page, path: string): Promise<string | null> =>
  page.evaluate(async ([name, file]) => (await (await caches.open(name!)).match(file!))?.text() ?? null, [KEPT, path]);

/** Make every kept juz look like one kept by a version of the app from before this change: its record names no version. */
const asKeptByAnEarlierVersion = (page: Page): Promise<void> =>
  page.evaluate(
    () =>
      new Promise<void>((done, fail) => {
        const open = indexedDB.open("hifth.packs.v1");
        open.onerror = () => fail(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction(["packs"], "readwrite");
          const store = tx.objectStore("packs");
          const all = store.getAll();
          all.onsuccess = () => {
            for (const record of all.result as Record<string, unknown>[]) {
              delete record.build;
              store.put(record);
            }
          };
          tx.oncomplete = () => {
            open.result.close();
            done();
          };
          tx.onerror = () => fail(tx.error);
        };
      }),
  );

/** The version of the app the kept juz says it was last brought up to, or null when its record names none. */
const keptVersion = (page: Page): Promise<string | null> =>
  page.evaluate(
    () =>
      new Promise<string | null>((done, fail) => {
        const open = indexedDB.open("hifth.packs.v1");
        open.onerror = () => fail(open.error);
        open.onsuccess = () => {
          const all = open.result.transaction(["packs"], "readonly").objectStore("packs").getAll();
          all.onsuccess = () => {
            open.result.close();
            done(((all.result as { build?: string }[])[0]?.build as string | undefined) ?? null);
          };
          all.onerror = () => fail(all.error);
        };
      }),
  );

/** The app waits two seconds after it draws before it asks about a kept juz. This is past that, with room. */
const PAST_THE_WAIT = 4_500;

/** A data file of page 60: in juz 3, and far from page 42, where the reader stands. */
const ofAPageNeverOpened = (paths: string[]): string => {
  const [file] = paths.filter((p) => /\/60\.json$/.test(p)).sort();
  if (!file) throw new Error(`the kept juz holds no data file for page 60: ${paths.length} files`);
  return file;
};

const changedFile = async (path: string): Promise<string> => `${await readFile(join(DIST, normalize(path)), "utf8")}\n`;

test.describe("a reader who kept a juz, with no offline worker", () => {
  test.use({ serviceWorkers: "block" });

  test("the kept juz is brought up to date: the page index, and the data file of a page never opened", async ({ context }) => {
    const site = await serveWithTheOldHeader();
    await inEnglish(context);

    try {
      // Visit 1: the reader keeps juz 3.
      let page = await visit(context, site.url);
      await keepThisJuz(page);
      const unopened = ofAPageNeverOpened(await keptPaths(page));
      expect(site.asked(unopened), "only the keeping asked for it: the reader never opened that page").toHaveLength(1);
      await asKeptByAnEarlierVersion(page);
      await page.close();

      // An upload changes both files at the same addresses. The reader comes back, online, and opens neither page.
      site.change(INDEX);
      site.change(unopened);
      const before = site.asked(unopened).length;
      page = await visit(context, site.url);

      await expect.poll(() => keptCopy(page, unopened), { message: `the kept juz holds the changed ${unopened}` }).toBe(await changedFile(unopened));
      await expect.poll(() => keptCopy(page, INDEX), { message: "the kept juz holds the changed page index" }).toBe(await changedFile(INDEX));
      expect(site.asked(unopened).slice(before), "the site was asked past the browser's own copy").toContainEqual({ withFingerprint: true, status: 200 });
      await expect.poll(() => keptVersion(page), { message: "the kept juz records the version it was brought up to" }).toBeTruthy();
      await page.close();

      // The visit after that asks nothing more for the kept juz: it is at this version already.
      const settled = site.asked(unopened).length;
      page = await visit(context, site.url);
      await page.waitForTimeout(PAST_THE_WAIT);
      expect(site.asked(unopened), "a kept juz is brought up to date once per version, not on every visit").toHaveLength(settled);
      await page.close();
    } finally {
      await site.close();
    }
  });
});

test.describe("a reader who kept a juz, with the offline worker", () => {
  test.use({ serviceWorkers: "allow" });

  test("the kept juz is brought up to date past the worker: the data file of a page never opened", async ({ context, browserName }) => {
    test.skip(browserName !== "chromium", "the offline worker is tested in Chromium only (offline.spec.ts says why)");
    const site = await serveWithTheOldHeader();
    await inEnglish(context);

    try {
      // Visit 1: the worker installs and takes the page over.
      let page = await visit(context, site.url);
      await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active !== null && navigator.serviceWorker.controller !== null);
      await page.close();

      // Visit 2: under the worker, the reader keeps juz 3.
      page = await visit(context, site.url);
      await keepThisJuz(page);
      const unopened = ofAPageNeverOpened(await keptPaths(page));
      await asKeptByAnEarlierVersion(page);
      await page.close();

      // An upload changes the file at the same address. The reader comes back, online.
      // (The page index is not looked at here: it comes with the worker, and a stand-in site
      // that changes a file in place does not hand out a new worker.)
      site.change(unopened);
      const before = site.asked(unopened).length;
      page = await visit(context, site.url);

      await expect.poll(() => keptCopy(page, unopened), { message: `the kept juz holds the changed ${unopened}` }).toBe(await changedFile(unopened));
      expect(site.asked(unopened).slice(before), "the site was asked, not the worker's store").toContainEqual({ withFingerprint: true, status: 200 });
      expect(await page.evaluate(async (path) => Boolean(await (await caches.open("hifth-data")).match(path)), unopened), "and the worker's own store took no second copy").toBe(false);
      await page.close();
    } finally {
      await site.close();
    }
  });
});
