import "fake-indexeddb/auto";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/preact";
import type { AdjacencyShard } from "@hifth/core";
import type * as RootsInBuild from "./roots-in-build";

/*
 * The "same root" panel is switched off in every build until our own root
 * table has been checked and swapped in (owner, 2026-12-15; the plan to bring
 * it back is in docs/design/own-root-table.md). Off means: no ⬡ button, no
 * root files asked for, and a link asking for the panel (`?open=roots`) opens
 * its verse and nothing more. The same link and verse show the button when the
 * switch is on, so the test cannot pass by the verse never being selected.
 * Nor does the list of sources in settings credit the word-root corpus, whose
 * data such a build does not carry (seen credited in the iPhone app, 2026-12-23).
 */
const build = vi.hoisted(() => ({ roots: true }));
vi.mock("./roots-in-build", async (importOriginal) => {
  const real = await importOriginal<typeof RootsInBuild>();
  return {
    ...real,
    get ROOTS() {
      return build.roots;
    },
    // The build's own rule for the panel's hand-written links, read from the stand-in switch.
    withoutRootLinks: (shard: AdjacencyShard) => real.withoutRootLinks(shard, build.roots),
  };
});

const { App } = await import("./App");
const { Colophon } = await import("./components/Colophon");

const MANIFEST = {
  edition: "hafs-kfqc",
  editionLabel: "test",
  pages: [
    {
      edition: "hafs-kfqc",
      page: 7,
      viewBox: "0 0 345 550",
      polygons: [{ elementId: "verse-1", number: 2041, surah: 2, ayah: 41, key: "quran/hafs-kfqc/2:41" }],
    },
  ],
};
const PAGE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 345 550">' +
  '<polygon id="verse-1" class="ayahPolygon" points="0,0 10,0 10,10 0,10"/></svg>';
// Made-up roots, no text: one root on 2:41.
const ROOT_FILE = { "41": [{ r: "a b c", b: 0, n: 1, w: [1] }] };

beforeAll(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      if (url.includes("manifest.json")) return Promise.resolve(new Response(JSON.stringify(MANIFEST)));
      if (url.includes("/adj/")) return Promise.resolve(new Response("{}"));
      if (url.endsWith("/assets/roots/hafs-kfqc/ayah/2.json")) {
        return Promise.resolve(new Response(JSON.stringify(ROOT_FILE)));
      }
      return Promise.resolve(new Response(PAGE_SVG, { headers: { "content-type": "image/svg+xml" } }));
    }),
  );
});
afterAll(() => vi.unstubAllGlobals());
afterEach(() => window.history.replaceState(null, "", window.location.pathname));

// `hidden`: the open panel is a modal, which hides the page's buttons from the
// accessibility tree, the ⬡ button among them.
const rootsButton = () => screen.queryByRole("button", { name: /^الجذور نفسها/, hidden: true });
const askedForRoots = () => vi.mocked(fetch).mock.calls.some(([u]) => String(u).includes("/roots/"));

async function openFromLink(query = "") {
  vi.mocked(fetch).mockClear();
  window.history.replaceState(null, "", `#/hafs-kfqc/2:41${query}`);
  const { container } = render(<App />);
  await waitFor(() => expect(container.querySelector("#verse-1")).not.toBeNull());
  await act(async () => {
    await new Promise((r) => setTimeout(r, 50));
  });
}

describe("the same-root panel's build switch", () => {
  it("shows the button on a verse with roots, when the build has it", async () => {
    build.roots = true;
    await openFromLink();
    await waitFor(() => expect(rootsButton()).toBeInTheDocument());
    expect(askedForRoots()).toBe(true);
  });

  it("opens the panel from a link asking for it, when the build has it", async () => {
    build.roots = true;
    await openFromLink("?open=roots");
    await waitFor(() => expect(screen.getByRole("dialog")).toBeInTheDocument());
  });

  it("shows no button and asks for no root files, when it does not", async () => {
    build.roots = false;
    await openFromLink();
    expect(rootsButton()).not.toBeInTheDocument();
    expect(askedForRoots()).toBe(false);
  });

  it("only opens the verse from a link asking for the panel, when it does not", async () => {
    build.roots = false;
    await openFromLink("?open=roots");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(askedForRoots()).toBe(false);
  });

  const creditLinks = () => {
    const { container } = render(<Colophon open onClose={() => {}} fisheye onToggleFisheye={() => {}} />);
    return [...container.querySelectorAll("li[data-credit]")].map((li) => li.getAttribute("data-credit"));
  };

  it("credits the word-root corpus in settings, when the build has the panel", () => {
    build.roots = true;
    expect(creditLinks()).toContain("http://corpus.quran.com");
  });

  it("does not credit data it does not carry, and keeps every other credit, when it does not", () => {
    build.roots = true;
    const all = creditLinks();
    build.roots = false;
    const shown = creditLinks();
    expect(shown).not.toContain("http://corpus.quran.com");
    expect(shown).toEqual(all.filter((href) => href !== "http://corpus.quran.com"));
    expect(shown).toContain("https://tanzil.net");
  });
});
