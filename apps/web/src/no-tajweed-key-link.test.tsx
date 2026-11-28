import "fake-indexeddb/auto";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/preact";

/*
 * A link can ask for the tajweed colour key (`?open=key`). In a store build
 * made without the colours (app-store-launch ㊲, `NO_TAJWEED=1`), that link
 * must not open a key to colours the build does not have. The same link opens
 * the key when the colours are in, so the test cannot pass by the link being
 * ignored altogether.
 */
const build = vi.hoisted(() => ({ tajweed: true }));
vi.mock("./tajweed-in-build", () => ({
  get TAJWEED() {
    return build.tajweed;
  },
  TAJWEED_CREDIT: "https://github.com/cpfair/quran-tajweed",
}));

const { App } = await import("./App");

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

// File-scoped, as App.test.tsx explains: the app's loading chain outlives one test.
beforeAll(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      if (url.includes("manifest.json")) return Promise.resolve(new Response(JSON.stringify(MANIFEST)));
      if (url.includes("/adj/")) return Promise.resolve(new Response("{}"));
      return Promise.resolve(new Response(PAGE_SVG, { headers: { "content-type": "image/svg+xml" } }));
    }),
  );
});
afterAll(() => vi.unstubAllGlobals());
afterEach(() => window.history.replaceState(null, "", window.location.pathname));

const KEY = "مفتاح ألوان التجويد";

async function openFromLink() {
  window.history.replaceState(null, "", "#/hafs-kfqc/2:41?open=key");
  const { container } = render(<App />);
  await waitFor(() => expect(container.querySelector("#verse-1")).not.toBeNull());
  await act(async () => {
    await new Promise((r) => setTimeout(r, 50));
  });
}

describe("a link asking for the tajweed key", () => {
  it("opens the key when the build has the colours", async () => {
    build.tajweed = true;
    await openFromLink();
    await waitFor(() => expect(screen.getByRole("dialog", { name: KEY })).toBeInTheDocument());
  });

  it("opens nothing in a build without them", async () => {
    build.tajweed = false;
    await openFromLink();
    expect(screen.queryByRole("dialog", { name: KEY })).not.toBeInTheDocument();
  });
});
