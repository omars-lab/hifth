// jsdom has no IndexedDB, so without this the revision store would report itself
// unsupported and every wiring assertion below would pass by recording nothing.
import "fake-indexeddb/auto";
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll, afterEach } from "vitest";
import { render, screen, waitFor, act, within } from "@testing-library/preact";
import { App } from "./App";
import { LangProvider } from "./i18n";
import { forgetRecord, readRecord } from "./revision-store";
import { ROOT_SOURCE_KEY, rememberRootSource } from "./root-source";

const MANIFEST = {
  edition: "hafs-kfqc",
  editionLabel: "test",
  pages: [
    {
      edition: "hafs-kfqc",
      page: 7,
      viewBox: "0 0 345 550",
      polygons: [
        { elementId: "verse-1", number: 2041, surah: 2, ayah: 41, key: "quran/hafs-kfqc/2:41" },
        // The hop target, vendored so a hop actually lands — which is what makes
        // "a hop credits the source, not the destination" testable at all.
        { elementId: "verse-2", number: 2047, surah: 2, ayah: 47, key: "quran/hafs-kfqc/2:47" },
      ],
    },
  ],
};

// A minimal adjacency shard for surah 2 so the rail has something to bucket.
// 2:41 → 2:47 (same-surah loop, page 7).
const ADJ_SHARD = {
  "41": {
    edges: [
      {
        type: "mutashabih",
        to: "quran/hafs-kfqc/2:47",
        page: 7,
        dir: { dSurah: 0, dPage: 0 },
        note: "test edge",
      },
    ],
    ext: [],
  },
};

// Fixture page carries one clickable polygon whose id matches the manifest, plus
// a glyph path that must NOT be selectable.
const PAGE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 345 550">' +
  '<path class="glyph" d="M0 0h1"/>' +
  '<polygon id="verse-1" class="ayahPolygon" points="0,0 10,0 10,10 0,10"/>' +
  '<polygon id="verse-2" class="ayahPolygon" points="0,20 10,20 10,30 0,30"/>' +
  "</svg>";

// Root files for the root-source case only (made-up roots, no text): today's
// carry one root on 2:41, our own table's draft carries two.
let rootFiles = false;
let draftHere = true;
const TODAY_ROOTS = { "41": [{ r: "a b c", b: 0, n: 1, w: [1] }] };
const DRAFT_ROOTS = {
  "41": [
    { r: "d e f", b: 1, n: 1, w: [1] },
    { r: "g h i", b: 2, n: 1, w: [2] },
  ],
};

// beforeAll/afterAll, deliberately, and not beforeEach/afterEach — and at file
// scope, so the second describe below runs against the same network.
//
// The app's loading chain is longer than any one assertion: a manifest fetch
// resolves, that sets state, an effect runs, and only then is the selection's
// adjacency shard requested. A test that has already asserted what it came to
// assert returns while that chain is still in flight. Tearing the stub down
// per-test therefore removed the network from underneath a fetch the app had
// every right to make, and it hit Node's real `fetch` with a root-relative
// URL — `TypeError: Failed to parse URL from /assets/adj/hafs-kfqc/2.json`.
//
// It surfaced as an *unhandled rejection*, not a failed assertion, so the
// suite reported 89/89 passing and `make ci` failed only when the machine was
// busy enough for the continuation to land after teardown. A file-scoped stub
// is also the more honest model: the network does not cease to exist because
// a test stopped looking at it.
//
// If you are tempted to move these back: vitest.setup.ts now installs a fetch
// that throws by name, so the same mistake fails loudly instead of silently —
// but it still only fails on the runs that lose the race. The lifecycle is the
// fix; the guard only makes the diagnosis take minutes instead of an evening.
beforeAll(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      if (url.includes("manifest.json")) {
        return Promise.resolve(new Response(JSON.stringify(MANIFEST)));
      }
      if (url.includes("/adj/")) {
        return Promise.resolve(new Response(JSON.stringify(ADJ_SHARD)));
      }
      if (rootFiles && draftHere && url.endsWith("/private/own-roots/hafs-kfqc/report.json")) {
        return Promise.resolve(new Response("{}"));
      }
      if (rootFiles && url.endsWith("/private/own-roots/hafs-kfqc/ayah/2.json")) {
        return Promise.resolve(new Response(JSON.stringify(DRAFT_ROOTS)));
      }
      if (rootFiles && url.endsWith("/assets/roots/hafs-kfqc/ayah/2.json")) {
        return Promise.resolve(new Response(JSON.stringify(TODAY_ROOTS)));
      }
      return Promise.resolve(
        new Response(PAGE_SVG, { headers: { "content-type": "image/svg+xml" } }),
      );
    }),
  );
});
afterAll(() => vi.unstubAllGlobals());

afterEach(() => {
  // The hash router writes location.hash as the view changes; jsdom shares one
  // window across tests, so clear it or the next cold-open restores stale state.
  window.history.replaceState(null, "", window.location.pathname);
});

describe("App shell", () => {
  it("renders the Arabic brand mark and RTL direction", () => {
    render(<App />);
    expect(screen.getByText("حفظ")).toBeInTheDocument();
    expect(document.querySelector('[dir="rtl"]')).toBeInTheDocument();
  });

  it("renders an English wordmark when the chrome is English", () => {
    // The wordmark follows the UI language. It was pinned to «حفظ، مِلاحة
    // للحُفّاظ» in both languages; this reverses that, because the wordmark is
    // chrome and only the mus'haf and the verse text stay Arabic. This is the
    // regression that runs on every push — the English path's home is the phone
    // e2e project (`lang.spec.ts`), which is not exercised until mobile testing
    // is stood up, so the jsdom shell carries the assertion in the meantime.
    //
    // Wrapped in a real `LangProvider`, unlike the row above: a bare `<App/>`
    // takes the context's hard-wired Arabic default (see i18n.tsx — deliberately
    // Arabic so the pre-existing unit tests never depended on jsdom's
    // `navigator.language`). The provider is where the language actually comes
    // from, and `detectLang` reads the stored choice first.
    localStorage.setItem("hifth.lang.v1", "en");
    try {
      render(
        <LangProvider>
          <App />
        </LangProvider>,
      );
      expect(screen.getByText("Hifth")).toBeInTheDocument();
      expect(screen.getByText("Navigation for huffaz")).toBeInTheDocument();
      // Not the Arabic wordmark wearing an English chrome.
      expect(screen.queryByText("حفظ")).not.toBeInTheDocument();
    } finally {
      localStorage.removeItem("hifth.lang.v1");
    }
  });

  it("shows the starting page number (7), in the chrome's own digits", () => {
    render(<App />);
    expect(screen.getByText("٧")).toBeInTheDocument();
  });

  it("mounts the page SVG with an accessible role and overlay group", async () => {
    const { container } = render(<App />);
    await waitFor(() => {
      const svg = container.querySelector("svg[role='group']");
      expect(svg).not.toBeNull();
    });
    expect(container.querySelector("#hifth-overlay")).not.toBeNull();
  });

  it("prompts to select an ayah when nothing is selected", async () => {
    // jsdom has no touch screen, so the notice speaks to a mouse.
    const { container } = render(<App />);
    await waitFor(() => {
      expect(container.querySelector("[data-tool-tip='select']")).toHaveTextContent(/انقر/);
    });
  });

  it("selects the tapped ayah: shows its label and draws the selection highlight", async () => {
    const { container } = render(<App />);
    const poly = await waitFor(() => {
      const p = container.querySelector<SVGElement>("#verse-1");
      expect(p).not.toBeNull();
      return p!;
    });

    // The tap fires the highlighter's pointerup listener, which flows out
    // through onSelect into a React setState — wrap it so React can flush.
    act(() => {
      poly.dispatchEvent(new Event("pointerup", { bubbles: true }));
    });

    // Footer now shows the surah name + ayah ref in Arabic-Indic digits, and
    // the verse drawer rises under the same name.
    await waitFor(() => {
      expect(within(screen.getByRole("contentinfo")).getByText(/البقرة، ٢:٤١/)).toBeInTheDocument();
    });
    expect(screen.getByRole("region", { name: /البقرة، ٢:٤١/ })).toBeInTheDocument();
    // And the highlighter drew a selection clone into the overlay.
    expect(container.querySelector("#hifth-overlay .hl-sel")).not.toBeNull();
  });

  it("never puts a middle dot beside Arabic, on screen or in a spoken label", async () => {
    // The dot «·» is the same small mark as the Arabic zero «٠», so «البقرة · ٢:٤١»
    // can read as a stray digit. The strings test covers the catalog; this one
    // covers what the app glues together itself, with a verse open so the
    // footer, the drawer and the rail all have something to say.
    const { container } = render(<App />);
    const poly = await waitFor(() => {
      const p = container.querySelector<SVGElement>("#verse-1");
      expect(p).not.toBeNull();
      return p!;
    });
    act(() => {
      poly.dispatchEvent(new Event("pointerup", { bubbles: true }));
    });
    await waitFor(() => {
      expect(screen.getByRole("region", { name: /البقرة، ٢:٤١/ })).toBeInTheDocument();
    });
    const besideArabic = /[\u0600-\u06FF]\s*·|·\s*[\u0600-\u06FF]/;
    const said = [...document.querySelectorAll("*")].flatMap((el) =>
      ["aria-label", "title", "placeholder", "aria-description"]
        .map((name) => el.getAttribute(name))
        .filter((value): value is string => value !== null),
    );
    const shown = (document.body.textContent ?? "").split(/\n/);
    expect([...said, ...shown].filter((text) => besideArabic.test(text))).toEqual([]);
  });

  it("surfaces a hop rail chip for a selected ayah that has edges", async () => {
    const { container } = render(<App />);
    const poly = await waitFor(() => {
      const p = container.querySelector<SVGElement>("#verse-1");
      expect(p).not.toBeNull();
      return p!;
    });

    act(() => {
      poly.dispatchEvent(new Event("pointerup", { bubbles: true }));
    });

    // 2:41 has one same-surah mutashabih → a loop chip appears on the rail.
    await waitFor(() => {
      expect(screen.getByRole("group", { name: "روابط الآية" })).toBeInTheDocument();
    });
  });
});

/*
 * The revision record's whole claim is about *which* taps count. `recordLook`
 * and `rollUp` are tested on their own; what cannot be tested there is whether
 * App.tsx calls them from the three places it must not — and those three are the
 * difference between a record of revision and a record of app usage.
 */
describe("the revision record — which taps become a look", () => {
  beforeEach(async () => {
    await forgetRecord();
  });

  /** Fire the highlighter's pointerup on a polygon, letting React flush. */
  const tap = async (container: Element, id: string) => {
    const poly = await waitFor(() => {
      const p = container.querySelector<SVGElement>(`#${id}`);
      expect(p).not.toBeNull();
      return p!;
    });
    act(() => {
      poly.dispatchEvent(new Event("pointerup", { bubbles: true }));
    });
    // The write is fired and forgotten inside the handler; give it its turn.
    await act(async () => {
      await Promise.resolve();
    });
  };

  it("records a deliberate tap, on the page it was read on", async () => {
    const { container } = render(<App />);
    await tap(container, "verse-1");

    await waitFor(async () => {
      const { events } = await readRecord();
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({ key: "quran/hafs-kfqc/2:41", page: 7 });
      expect(events[0]!.endKey).toBeUndefined();
    });
  });

  it("does not record the second tap that dismisses a selection", async () => {
    // `handleSelect` fires on toggle-off too. That tap means "dismiss", and
    // counting it would double the score of every ayah someone thought better
    // of — the ayahs a hafiz is least sure about, scored highest.
    const { container } = render(<App />);
    await tap(container, "verse-1");
    await waitFor(() => expect(container.querySelector(".hl-sel")).not.toBeNull());
    await tap(container, "verse-1");

    // The selection really did clear — otherwise this asserts nothing.
    await waitFor(() => expect(container.querySelector(".hl-sel")).toBeNull());
    const { events } = await readRecord();
    expect(events).toHaveLength(1);
  });

  it("credits the source of a hop, never the ayah the app moved them to", async () => {
    // Recording the destination would draw a heatmap of wherever the corpus
    // happens to point, which is a picture of the data, not of the reader.
    const { container } = render(<App />);
    await tap(container, "verse-1");

    const rail = await screen.findByRole("group", { name: "روابط الآية" });
    const chip = within(rail).getAllByRole("button")[0]!;
    act(() => chip.click());
    const hop = await screen.findByRole("button", { name: /انتقل إلى/ });
    act(() => hop.click());
    await act(async () => {
      await Promise.resolve();
    });

    // The hop landed — asserted on the live region, which says it once, rather
    // than on the page text, where the trail bead says it too.
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(/انتقلت إلى البقرة، ٢:٤٧/);
    });
    // …and the record still holds only the ayah the reader chose.
    const { events } = await readRecord();
    expect(events.map((e) => e.key)).toEqual(["quran/hafs-kfqc/2:41"]);
  });

  it("records a passage arrived at by a share link as nothing at all", async () => {
    // Someone else chose that ayah. A link opened from a group chat is not
    // evidence that this reader revised anything.
    window.history.replaceState(null, "", "#/hafs-kfqc/2:41");
    const { container } = render(<App />);
    await waitFor(() => {
      expect(container.querySelector("#verse-1")).not.toBeNull();
    });
    await act(async () => {
      await Promise.resolve();
    });

    const { events } = await readRecord();
    expect(events).toHaveLength(0);
  });
});

describe("which root files the same-root panel reads", () => {
  afterEach(() => {
    rootFiles = false;
    draftHere = true;
    localStorage.removeItem(ROOT_SOURCE_KEY);
  });

  const selectFirstVerse = async (container: Element) => {
    const poly = await waitFor(() => {
      const p = container.querySelector<SVGElement>("#verse-1");
      expect(p).not.toBeNull();
      return p!;
    });
    act(() => {
      poly.dispatchEvent(new Event("pointerup", { bubbles: true }));
    });
  };
  const rootCount = () =>
    screen.queryByRole("button", { name: /^الجذور نفسها، (\S+)$/ })?.getAttribute("aria-label");

  it("reads the draft where it is on this copy and the device picked it, and starts afresh on a switch back", async () => {
    rootFiles = true;
    localStorage.setItem(ROOT_SOURCE_KEY, "draft");
    const { container } = render(<App />);
    await selectFirstVerse(container);
    await waitFor(() => expect(rootCount()).toMatch(/٢|2/));
    act(() => rememberRootSource("today"));
    await waitFor(() => expect(rootCount()).toMatch(/١|1/));
  });

  it("reads today's files when the draft is not on this copy, whatever the device picked", async () => {
    localStorage.setItem(ROOT_SOURCE_KEY, "draft");
    rootFiles = true;
    draftHere = false;
    const fetched = vi.mocked(fetch);
    fetched.mockClear();
    const { container } = render(<App />);
    await selectFirstVerse(container);
    await waitFor(() => expect(rootCount()).toMatch(/١|1/));
    expect(fetched.mock.calls.some(([u]) => String(u).includes("/private/own-roots/hafs-kfqc/ayah/"))).toBe(
      false,
    );
  });
});

