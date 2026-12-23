import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PackPlan } from "@hifth/core";
import { PACK_CACHE } from "./packs.js";
import {
  letterShardUrl,
  loadLetterShard,
  loadManifest,
  manifestUrl,
  loadMarkShard,
  loadPageSvg,
  loadShard,
  loadWordShard,
  markShardUrl,
  packUrls,
  pageUrl,
  shardUrl,
  wordShardUrl,
} from "./assets.js";

/*
 * Two things are asserted here and nothing else: that a pinned file is served
 * without the network, and that `packUrls` names the same addresses the loaders
 * ask for.
 *
 * The second is the one that would otherwise fail silently. `planPack` returns
 * page and surah *numbers* on purpose, so the translation to URLs happens once,
 * here — and if the pin wrote `assets/page/…` while the loader read
 * `assets/pages/…`, everything would look healthy online, the pack would report
 * itself whole, and the reader would meet 21 blank leaves in aeroplane mode. So
 * the pinning side and the reading side are checked against each other rather
 * than each against a literal string.
 */

const EDITION = "hafs-kfqc";
const SVG = "<svg><g id='verse-2048'/></svg>";

const pinned = new Map<string, Response>();

beforeEach(() => {
  pinned.clear();
  vi.stubGlobal("caches", {
    open: async (name: string) => {
      if (name !== PACK_CACHE) throw new Error(`unexpected cache: ${name}`);
      return { match: async (url: string) => pinned.get(url) };
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** A network that is not there — the only honest fixture for "offline". */
function offline(): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    }),
  );
}

describe("the pack is read before the network", () => {
  it("serves a pinned page with no network at all", async () => {
    pinned.set(pageUrl(EDITION, 582), new Response(SVG));
    offline();
    expect(await loadPageSvg(EDITION, 582)).toBe(SVG);
  });

  it("serves a pinned shard with no network at all", async () => {
    pinned.set(shardUrl(EDITION, 78), new Response(JSON.stringify({ surah: 78, ayahs: [] })));
    offline();
    expect(await loadShard(EDITION, 78)).toMatchObject({ surah: 78 });
  });

  it("still reaches the network for a page no pack holds", async () => {
    const fetched = vi.fn(async () => new Response(SVG));
    vi.stubGlobal("fetch", fetched);
    expect(await loadPageSvg(EDITION, 1)).toBe(SVG);
    expect(fetched).toHaveBeenCalledWith(pageUrl(EDITION, 1));
  });

  it("does not go to the network when the pack answers", async () => {
    pinned.set(pageUrl(EDITION, 582), new Response(SVG));
    const fetched = vi.fn(async () => new Response(SVG));
    vi.stubGlobal("fetch", fetched);
    await loadPageSvg(EDITION, 582);
    expect(fetched).not.toHaveBeenCalled();
  });
});

describe("what counts as an answer to a look-alike file", () => {
  // The app asks again only for a request that got no answer (App.tsx,
  // `ensureShard`), so the loader has to tell the two apart: `null` is "the
  // site answered, and has no such file", a rejection is "no answer".
  it("a page sent in the file's place is an answer: no look-alikes", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<!doctype html><title>made-up page</title>")));
    await expect(loadShard(EDITION, 2)).resolves.toBeNull();
  });

  it("a file the site says it does not have is an answer: no look-alikes", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("no such file", { status: 404 })));
    await expect(loadShard(EDITION, 2)).resolves.toBeNull();
  });

  it("a download cut off part-way is no answer, so it is a failure", async () => {
    const cutOff = () =>
      new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(new TextEncoder().encode('{"surah": 2, "ayahs": ['));
            controller.error(new TypeError("the connection dropped"));
          },
        }),
      );
    vi.stubGlobal("fetch", vi.fn(async () => cutOff()));
    await expect(loadShard(EDITION, 2)).rejects.toThrow("the connection dropped");
  });

  it("a request that never reaches the site is a failure", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("offline"))));
    await expect(loadShard(EDITION, 2)).rejects.toThrow("offline");
  });
});

describe("packUrls", () => {
  const plan: PackPlan = { juz: 30, pages: [582, 583], surahs: [78, 79], absentAyahs: 0 };

  it("names exactly the addresses the loaders will ask for", async () => {
    for (const url of packUrls(EDITION, plan)) pinned.set(url, new Response(SVG));
    offline();
    // If the pin and the read disagreed by one character, these would throw.
    await expect(loadPageSvg(EDITION, 582)).resolves.toBe(SVG);
    await expect(loadPageSvg(EDITION, 583)).resolves.toBe(SVG);
    for (const surah of plan.surahs) {
      pinned.set(shardUrl(EDITION, surah), new Response("{}"));
      await expect(loadShard(EDITION, surah)).resolves.toEqual({});
    }
  });

  it("carries the manifest, without which a pinned page is only a picture", async () => {
    expect(packUrls(EDITION, plan).some((u) => u.endsWith("assets/manifest.json"))).toBe(true);
  });

  it("puts the paper before the hops, so the pages arrive first", () => {
    const urls = packUrls(EDITION, plan);
    const lastPage = urls.lastIndexOf(pageUrl(EDITION, 583));
    const firstShard = urls.indexOf(shardUrl(EDITION, 78));
    expect(lastPage).toBeLessThan(firstShard);
  });

  it("carries each page's words, marks and letters, so the tools work on a pinned page", async () => {
    const urls = packUrls(EDITION, plan);
    for (const page of plan.pages) {
      for (const url of [wordShardUrl(EDITION, page), markShardUrl(EDITION, page), letterShardUrl(EDITION, page)]) {
        expect(urls).toContain(url);
        pinned.set(url, new Response(`{"page":${page}}`));
      }
    }
    offline();
    await expect(loadWordShard(EDITION, 582)).resolves.toEqual({ page: 582 });
    await expect(loadMarkShard(EDITION, 582)).resolves.toEqual({ page: 582 });
    await expect(loadLetterShard(EDITION, 583)).resolves.toEqual({ page: 583 });
  });

  it("brings the tools' data after the hops, so reading is never held up for it", () => {
    const urls = packUrls(EDITION, plan);
    expect(urls.indexOf(shardUrl(EDITION, 79))).toBeLessThan(urls.indexOf(wordShardUrl(EDITION, 582)));
  });
});

/*
 * Found 2026-12-22, after an upload of hifth.app. The site had told browsers that every data
 * file never changes for a year, and a data file keeps its address when its content changes
 * (373 letter files changed in that upload). A plain fetch is answered from the browser's own
 * copy, so a returning reader kept the old file, and the offline worker's refresh could not
 * get past it either. So a data file is asked for with "check with the server first"; the
 * server answers "not changed" when it has not. A page of the print is left as it was: its
 * content never changes, and it is the large file.
 */
describe("a data file is asked for past the browser's own copy", () => {
  const cases: [string, string, () => Promise<unknown>][] = [
    ["the page index", manifestUrl(), () => loadManifest()],
    ["a surah's look-alike links", shardUrl(EDITION, 2), () => loadShard(EDITION, 2)],
    ["a page's word boxes", wordShardUrl(EDITION, 7), () => loadWordShard(EDITION, 7)],
    ["a page's marks", markShardUrl(EDITION, 7), () => loadMarkShard(EDITION, 7)],
    ["a page's letter lines", letterShardUrl(EDITION, 7), () => loadLetterShard(EDITION, 7)],
  ];
  it.each(cases)("%s", async (_what, url, load) => {
    const fetched = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", fetched);
    await load().catch(() => undefined);
    expect(fetched).toHaveBeenCalledWith(url, { cache: "no-cache" });
  });

  it("a page of the print is still asked for plainly", async () => {
    const fetched = vi.fn(async () => new Response(SVG));
    vi.stubGlobal("fetch", fetched);
    await loadPageSvg(EDITION, 3);
    expect(fetched).toHaveBeenCalledWith(pageUrl(EDITION, 3));
  });
});
