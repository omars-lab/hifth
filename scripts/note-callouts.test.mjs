// The design notes' highlighted boxes ("> [!tip] Title" in the note) must each become a box on
// the page. The builder once drew only the first, so a note with two showed the raw "[!tip]".
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { calloutsToBoxes } from "./note-callouts.mjs";
import { ROOT } from "./code-pointers.mjs";

test("every callout in a note becomes a box, not only the first", () => {
  const md = [
    "# A made-up note",
    "",
    "> [!note] First box",
    "> one line",
    "",
    "Some text.",
    "",
    "> [!tip] Second box",
    "> two lines",
    "> of text",
    "",
  ].join("\n");
  const out = calloutsToBoxes(md);
  assert.equal((out.match(/<aside class="callout /g) ?? []).length, 2);
  assert.ok(!out.includes("[!"), "a raw callout marker was left in the note");
  assert.ok(out.includes('<p class="callout-title">Second box</p>'));
  assert.ok(out.includes("two lines\nof text"));
});

test("a plain quote is left alone", () => {
  const md = "> just a quote\n> on two lines\n";
  assert.equal(calloutsToBoxes(md), md);
});

// Each diagram keeps its own drawn width, so the words in every diagram are one size. A forced
// width once scaled each diagram differently. A long link must wrap, or a phone scrolls sideways.
test("built note pages keep diagrams at their drawn size and wrap long links", () => {
  const dir = join(ROOT, "docs", "design");
  const built = readdirSync(dir).filter((f) => f.endsWith(".html"))
    .filter((f) => readFileSync(join(dir, f), "utf8").includes("Built by scripts/build-note-pages.mjs"));
  for (const f of built) {
    const html = readFileSync(join(dir, f), "utf8");
    const rule = html.match(/\.diagram svg \{([^}]*)\}/)?.[1] ?? "";
    assert.ok(!/width/.test(rule), `${f} forces a width on its diagrams ("${rule.trim()}"); words would differ in size`);
    assert.ok(/a \{[^}]*overflow-wrap: anywhere/.test(html), `${f} lets a long link push the page wider than a phone`);
    // A diagram wider than the column (60rem less 16px each side and the box's 12px) is shrunk
    // to fit, so its words come out smaller than the others'. Shorten its labels or boxes.
    for (const [, w] of html.matchAll(/<svg[^>]*viewBox="[-\d.]+ [-\d.]+ ([\d.]+) /g)) {
      assert.ok(Number(w) <= 904, `${f} has a diagram ${Math.round(w)} wide, more than the 904 the page gives it; its words would shrink`);
    }
  }
});

// A note page leads with a picture and keeps its unfolded part short; the rest sits in folds.
// The mail-sender page once ran to 3,700 words before anything was folded (owner, 2026-12-03:
// "way too wordy … what words can we remove that the picture explains?").
const SHORT_PART_WORDS = 600;

/** The note's part before its first fold, without its diagrams' source. */
export function shortPart(md) {
  const before = md.split("<details>")[0];
  return { hasDiagram: /```mermaid\n/.test(before), words: before.replace(/```mermaid\n[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length };
}

test("the short part counts words outside diagrams, up to the first fold", () => {
  const md = "# Q\n\n```mermaid\nflowchart LR\n  A --> B\n```\n\none two three\n\n<details><summary>more</summary>\n\nfour five\n</details>\n";
  assert.deepEqual(shortPart(md), { hasDiagram: true, words: 5 });
  assert.equal(shortPart("# Q\n\nonly words\n").hasDiagram, false);
});

test("every note page leads with a diagram and keeps its unfolded part short", () => {
  const dir = join(ROOT, "docs", "design");
  const notes = readdirSync(dir).filter((f) => f.endsWith(".html"))
    .map((f) => readFileSync(join(dir, f), "utf8").match(/Built by scripts\/build-note-pages\.mjs from (\S+\.md)/)?.[1])
    .filter(Boolean);
  assert.ok(notes.length > 0, "found no page built from a note");
  for (const note of notes) {
    const { hasDiagram, words } = shortPart(readFileSync(join(dir, note), "utf8"));
    assert.ok(hasDiagram, `${note} has no diagram before its first fold; lead with the picture`);
    assert.ok(words <= SHORT_PART_WORDS, `${note} has ${words} words before its first fold (at most ${SHORT_PART_WORDS}); fold the detail under <details>`);
  }
});

test("no built note page shows a raw callout marker", () => {
  const dir = join(ROOT, "docs", "design");
  const built = readdirSync(dir).filter((f) => f.endsWith(".html"))
    .filter((f) => readFileSync(join(dir, f), "utf8").includes("Built by scripts/build-note-pages.mjs"));
  assert.ok(built.length > 0, "found no page built from a note");
  for (const f of built) {
    const html = readFileSync(join(dir, f), "utf8");
    assert.ok(!/\[!\w+\]/.test(html), `${f} shows a raw "[!…]" callout marker; run node scripts/build-note-pages.mjs`);
  }
});
