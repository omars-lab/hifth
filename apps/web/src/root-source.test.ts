import { afterEach, describe, expect, it, vi } from "vitest";
import { ROOT_SOURCE_KEY, rememberRootSource, rootFolder, savedRootSource } from "./root-source";
import { draftRootsHere, loadRootAyahShard, loadRootBucket } from "./assets";

/*
 * The "same root" panel can read our own root table's draft files instead of
 * today's (docs/design/own-root-table.md, step 5), for a scholar's look before
 * any reader sees them. Today's files stay the default, and the draft files
 * live in the private folder that public builds drop.
 */

afterEach(() => {
  localStorage.removeItem(ROOT_SOURCE_KEY);
  vi.unstubAllGlobals();
});

describe("which root files the panel reads", () => {
  it("is today's files until the device picks the draft", () => {
    expect(savedRootSource()).toBe("today");
    rememberRootSource("draft");
    expect(savedRootSource()).toBe("draft");
  });

  it("falls back to today's files on a value it does not know", () => {
    localStorage.setItem(ROOT_SOURCE_KEY, "corpus");
    expect(savedRootSource()).toBe("today");
  });

  it("keeps the draft in the private folder public builds drop", () => {
    expect(rootFolder("today")).toBe("roots");
    expect(rootFolder("draft")).toBe("private/own-roots");
  });
});

describe("the root loaders follow the chosen folder", () => {
  const asked: string[] = [];
  const stubFetch = (ok: boolean) => {
    asked.length = 0;
    vi.stubGlobal("caches", { open: async () => ({ match: async () => undefined }) });
    vi.stubGlobal("fetch", async (url: string) => {
      asked.push(url);
      return ok ? new Response("{}") : new Response("", { status: 404 });
    });
  };

  it("reads today's folder unless told otherwise", async () => {
    stubFetch(true);
    await loadRootAyahShard("ed", 2);
    await loadRootBucket("ed", 7);
    expect(asked).toEqual(["/assets/roots/ed/ayah/2.json", "/assets/roots/ed/root/7.json"]);
  });

  it("reads the draft folder when asked", async () => {
    stubFetch(true);
    await loadRootAyahShard("ed", 2, "draft");
    await loadRootBucket("ed", 7, "draft");
    expect(asked).toEqual([
      "/assets/private/own-roots/ed/ayah/2.json",
      "/assets/private/own-roots/ed/root/7.json",
    ]);
  });

  it("says the draft is here only when its report answers", async () => {
    stubFetch(true);
    expect(await draftRootsHere("ed")).toBe(true);
    expect(asked).toEqual(["/assets/private/own-roots/ed/report.json"]);
    stubFetch(false);
    expect(await draftRootsHere("ed")).toBe(false);
  });
});
