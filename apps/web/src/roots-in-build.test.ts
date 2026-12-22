import { describe, expect, it } from "vitest";
import type { AdjacencyShard, Edge } from "@hifth/core";
import { withoutRootLinks } from "./roots-in-build";

/*
 * Found 2026-12-21, looking at the build made for the first store release: sweeping a passage
 * opened a list with two rows that named a root, one of them saying "word-level links are coming
 * in a later update". The "same root" panel is off in that build, and its button and its files
 * are gone, but the six hand-written "same root" links ride inside the look-alike files, and the
 * passage's list showed whatever those files held. A build without the panel now drops those
 * links as each file is loaded, so no list can show them.
 */
const edge = (type: Edge["type"], to: string): Edge => ({ type, to, page: 7, dir: "same" }) as unknown as Edge;
const shard: AdjacencyShard = {
  "40": { edges: [edge("mutashabih", "hafs-kfqc:2:47"), edge("shared-root", "hafs-kfqc:2:47#w3")], ext: [] },
  "41": { edges: [edge("mutashabih", "hafs-kfqc:2:42")], ext: [], more: [edge("shared-root", "hafs-kfqc:2:122")] },
};

describe("a build without the same-root panel", () => {
  it("drops the same-root links from a look-alike file, and keeps every other link", () => {
    const out = withoutRootLinks(shard, false);
    expect(out["40"]!.edges.map((e) => e.type)).toEqual(["mutashabih"]);
    expect(out["41"]!.edges.map((e) => e.type)).toEqual(["mutashabih"]);
    expect(out["41"]!.more ?? []).toEqual([]);
    // The file as loaded is not changed: the same object feeds a build with the panel.
    expect(shard["40"]!.edges).toHaveLength(2);
  });

  it("leaves the file as it is in a build with the panel", () => {
    expect(withoutRootLinks(shard, true)).toBe(shard);
  });
});
