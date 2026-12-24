import { afterEach, describe, expect, it, vi } from "vitest";
import type { TajweedLetterShape } from "@hifth/core";
import { CHOICES, CSS, LAYER_CLASS, drawLetters, mountTajweedLetters, ruleFamilies, statusOf } from "./overlay";

// Made-up shapes on a made-up page: one letter with an outline, one rule that
// sits on a sign only, one word that cannot be cut, and one rule the colour
// table does not know.
const box = { x: 10, y: 20, width: 30, height: 10 };
const square = [[40, 20], [40, 30], [30, 30], [30, 20]] as const;
const shape = (over: Partial<TajweedLetterShape>): TajweedLetterShape => ({
  rule: "madd_2",
  ayah: "9:9",
  word: 1,
  letter: 0,
  signOnly: false,
  outline: square,
  box,
  ...over,
});
const shapes = [
  shape({}),
  shape({ rule: "ghunnah", letter: 1, signOnly: true }),
  shape({ rule: "qalqalah", word: 2, outline: null }),
  shape({ rule: "not_a_rule", word: 3 }),
];
const families = new Map([["madd_2", "madd"], ["ghunnah", "ghunnah"], ["qalqalah", "qalqalah"]]);
const familyOf = (rule: string) => families.get(rule) ?? null;

function page(): SVGSVGElement {
  const host = document.createElement("div");
  host.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg"><g id="ink"></g><path class="ayahPolygon"></path><g id="marks"></g></svg>';
  return host.querySelector("svg") as unknown as SVGSVGElement;
}

describe("drawLetters", () => {
  it("draws one path per shape whose rule has a colour family, and says how many", () => {
    const svg = page();
    expect(drawLetters(svg, 7, shapes, familyOf)).toBe(3);
    const paths = [...svg.querySelectorAll(`.${LAYER_CLASS}-ink path`)];
    expect(paths.map((p) => `${p.getAttribute("data-family")} ${p.getAttribute("data-at")}`)).toEqual([
      "madd 9:9#1.0",
      "ghunnah 9:9#1.1",
      "qalqalah 9:9#2.0",
    ]);
  });

  it("puts the wash under the print's ink and the ink colours straight over it, both under the verse shapes and the reader's marks", () => {
    const svg = page();
    drawLetters(svg, 7, shapes, familyOf);
    expect([...svg.children].map((c) => c.getAttribute("class") ?? c.getAttribute("id"))).toEqual([
      `${LAYER_CLASS} ${LAYER_CLASS}-wash`,
      "ink",
      `${LAYER_CLASS} ${LAYER_CLASS}-ink`,
      "ayahPolygon",
      "marks",
    ]);
  });

  it("draws every shape in both layers, so either look has all of them", () => {
    const svg = page();
    drawLetters(svg, 7, shapes, familyOf);
    const at = (layer: string) => [...svg.querySelectorAll(`.${LAYER_CLASS}-${layer} path`)].map((p) => p.getAttribute("data-at"));
    expect(at("wash")).toEqual(at("ink"));
    expect(at("wash")).toHaveLength(3);
  });

  it("lets only the print's ink take the ink colours: a mask made of this page's own ink, by the page's number", () => {
    const svg = page();
    drawLetters(svg, 7, shapes, familyOf);
    const mask = svg.querySelector("mask")!;
    const use = mask.querySelector("use")!;
    const ink = svg.querySelector("#ink")!;
    expect(mask.getAttribute("id")).toBe("tjl-mask-7");
    expect(mask.getAttribute("style")).toContain("mask-type: alpha");
    expect(use.getAttribute("href")).toBe(`#${ink.getAttribute("id")}`);
    expect(svg.querySelector(`.${LAYER_CLASS}-ink > g`)!.getAttribute("mask")).toBe("url(#tjl-mask-7)");
    // The wash is not masked: it sits under the ink.
    expect(svg.querySelector(`.${LAYER_CLASS}-wash [mask]`)).toBeNull();
  });

  it("names an ink group that has no name of its own after the page, since every page's drawing reuses the same names", () => {
    const host = document.createElement("div");
    host.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg"><g transform="scale(1)"></g></svg>';
    const svg = host.querySelector("svg") as unknown as SVGSVGElement;
    drawLetters(svg, 89, shapes, familyOf);
    expect(svg.querySelector("g[transform]")!.getAttribute("id")).toBe("tjl-print-89");
    expect(svg.querySelector("mask use")!.getAttribute("href")).toBe("#tjl-print-89");
  });

  it("marks a rule that sits on a sign only, and a word that cannot be cut, so each can be hidden", () => {
    const svg = page();
    drawLetters(svg, 7, shapes, familyOf);
    const [letter, sign, whole] = [...svg.querySelectorAll(`.${LAYER_CLASS}-ink path`)];
    expect([letter!.hasAttribute("data-sign"), letter!.hasAttribute("data-whole")]).toEqual([false, false]);
    expect([sign!.hasAttribute("data-sign"), sign!.hasAttribute("data-whole")]).toEqual([true, false]);
    expect([whole!.hasAttribute("data-sign"), whole!.hasAttribute("data-whole")]).toEqual([false, true]);
  });

  it("draws a letter's own outline, and the whole word's box (with the letter pad) when there is none", () => {
    const svg = page();
    drawLetters(svg, 7, shapes, familyOf);
    const [letter, , whole] = [...svg.querySelectorAll(`.${LAYER_CLASS}-ink path`)];
    expect(letter!.getAttribute("d")).toBe("M40 20L40 30L30 30L30 20Z");
    expect(whole!.getAttribute("d")).toBe("M42.5 17.5L42.5 32.5L7.5 32.5L7.5 17.5Z");
  });

  it("does not draw a page twice", () => {
    const svg = page();
    drawLetters(svg, 7, shapes, familyOf);
    expect(drawLetters(svg, 7, shapes, familyOf)).toBe(0);
    expect(svg.querySelectorAll(`.${LAYER_CLASS}`)).toHaveLength(2);
  });
});

describe("the pill's choices and the styles that carry them out", () => {
  it("has a rule in the styles for every value that hides or changes something", () => {
    for (const choice of CHOICES) {
      const acts = choice.values.filter((v) => CSS.includes(`[${choice.attr}="${v}"]`));
      // The value with no rule of its own is the one that leaves things as drawn.
      expect(choice.values.length - acts.length).toBeLessThanOrEqual(1);
    }
  });

  it("with the pill on \"verse\" no style of this module shows the letters or hides the verse wash", () => {
    expect(CSS).not.toContain('[data-tjl-look="verse"]');
    expect(CSS).toContain(`.${LAYER_CLASS} { display: none;`);
  });

  it("shows the ink layer for the ink look and the wash layer for the wash look, never both", () => {
    expect(CSS).toContain(`[data-tjl-look="ink"] svg.skin-tajweed .${LAYER_CLASS}-ink`);
    expect(CSS).toContain(`[data-tjl-look="wash"] svg.skin-tajweed .${LAYER_CLASS}-wash`);
    expect(CSS).not.toContain(`[data-tjl-look="ink"] svg.skin-tajweed .${LAYER_CLASS}-wash`);
    expect(CSS).not.toContain("mix-blend-mode");
  });
});

describe("the pill", () => {
  it("starts folded to one line, so it does not cover the page on a phone, and opens to its choices", () => {
    mountTajweedLetters();
    const pill = document.querySelector(".tjl-pill")!;
    expect(pill.tagName).toBe("DETAILS");
    expect((pill as HTMLDetailsElement).open).toBe(false);
    expect(pill.querySelector("summary")!.textContent).toBe("tajweed on the letter");
    expect(pill.querySelectorAll("button")).toHaveLength(CHOICES.reduce((n, c) => n + c.values.length, 0));
  });

  it("sets each choice's first value on the page at the start, and a press changes it", () => {
    mountTajweedLetters();
    const root = document.documentElement;
    expect(CHOICES.map((c) => root.getAttribute(c.attr))).toEqual(["ink", "letter", "word"]);
    const wash = [...document.querySelectorAll<HTMLButtonElement>(".tjl-pill button")].find((b) => b.dataset.value === "wash")!;
    wash.click();
    expect(root.getAttribute("data-tjl-look")).toBe("wash");
    expect(wash.getAttribute("aria-pressed")).toBe("true");
  });

  it("sits at the top on a narrow screen, clear of the bars at the foot of a phone", () => {
    expect(CSS).toMatch(/@media \(max-width: 600px\) \{\s*\.tjl-pill \{[^}]*top: \d+px;[^}]*bottom: auto;/);
  });

  it("is mounted once however often it is asked for", () => {
    mountTajweedLetters();
    mountTajweedLetters();
    expect(document.querySelectorAll(".tjl-pill")).toHaveLength(1);
  });
});

describe("the panel's status line", () => {
  it("says where to go while no page has letters drawn", () => {
    expect(statusOf([])).toBe("open page 7, 89 or 355 with the tajweed colours on");
  });

  it("names the pages that have letters drawn, in order, each once, and never a page without trial data", () => {
    expect(statusOf([355, 7, 7])).toBe("letters drawn on page 7, 355");
  });
});

describe("the colour family of each rule", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("is asked for again after a fetch that failed, and kept once it has come", async () => {
    const answer = { ok: true, json: () => Promise.resolve({ rules: [{ id: "madd_2", family: "madd" }] }) };
    const fetch = vi.fn().mockRejectedValueOnce(new Error("dropped")).mockResolvedValue(answer);
    vi.stubGlobal("fetch", fetch);
    expect((await ruleFamilies()).size).toBe(0);
    expect((await ruleFamilies()).get("madd_2")).toBe("madd");
    await ruleFamilies();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});
