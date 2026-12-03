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
