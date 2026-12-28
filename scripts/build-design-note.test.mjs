// Pages made by build-design-note.mjs: every table's headings sit over their own column.
//
// A table whose first heading is blank (a row-label column) once rendered with its
// headings shifted one column left, because the page hid every empty heading cell.
// Only a heading row that is blank all the way across may be hidden.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "./code-pointers.mjs";

// Firefox too: the owner reads in it, and the rule that hides a blank heading row needs :has().
const { chromium, firefox } = createRequire(join(ROOT, "apps", "web", "package.json"))("@playwright/test");

const DESIGN = join(ROOT, "docs", "design");
// Research notes get pages from the same builder (the checked research a decision page links
// to), so they are held to the same checks. Each name is written from the design folder, so
// every join(DESIGN, file) below finds it. A research page was 533 px wider than a phone's
// screen in Chrome, from web addresses that would not wrap, and no check read that folder
// (2026-12-23).
const builtIn = (folder) =>
  readdirSync(join(DESIGN, folder))
    .filter((f) => f.endsWith(".html"))
    .map((f) => join(folder, f))
    .filter((f) => readFileSync(join(DESIGN, f), "utf8").includes("Built by scripts/build-design-note.mjs"));
const built = [...builtIn("."), ...builtIn(join("..", "research"))];

test("the builder has pages to check", () => {
  assert.ok(built.length > 0);
});

// A note may hold several boxed sections ("> [!tip] …", "> [!important] …"). Only the
// first used to become a box; the rest reached the page as a quote that began with the
// raw marker, "[!important] For a hafiz" (found 2026-12-21 on four pages).
test("no page shows a boxed section's raw marker", () => {
  for (const file of built)
    assert.doesNotMatch(readFileSync(join(DESIGN, file), "utf8"), /\[!\w+\]/, `${file}: a raw "[!…]" marker is on the page`);
});

// The site serves pages, not notes. A link to a note that has no page of its own once
// went out as a link to its ".md" address, which answers "not found" (2026-12-21: seven
// such links on three pages). The words stay; the link goes.
test("no page links to a note the site does not serve", () => {
  for (const file of built) {
    const dead = [...readFileSync(join(DESIGN, file), "utf8").matchAll(/href="([^"#:]*\.md)[#"]/g)].map((m) => m[1]);
    assert.deepEqual([...new Set(dead)], [], `${file}: links to notes with no page`);
  }
});

// The notes app lets a line carry a marker of its own (" ^95t7gc") so another note can
// point at it. It means nothing on a page, and once showed at the end of two pages' titles
// (2026-12-21).
test("no page shows a line's own marker from the notes app", () => {
  for (const file of built) {
    const shown = readFileSync(join(DESIGN, file), "utf8").match(/ \^[a-z0-9]{6}</g) ?? [];
    assert.deepEqual(shown, [], `${file}: a line's marker is on the page`);
  }
});

// "> [!note]- Title" is a box the reader opens. On the page it is closed until pressed.
test("a folded boxed section becomes a part the reader opens", () => {
  const withFold = built.filter((f) => /^> \[!\w+\]- /m.test(readFileSync(join(DESIGN, f.replace(/\.html$/, ".md")), "utf8")));
  assert.ok(withFold.length > 0, "no built note has a folded section to check");
  for (const file of withFold) {
    const html = readFileSync(join(DESIGN, file), "utf8");
    assert.match(html, /<details class="callout \w+"><summary>/, `${file}: the folded section is not a part that opens`);
  }
});

// In the vault each line of a box stands alone. On the page they once ran together
// into one long paragraph (seen 2026-12-21 on the short version of two pages).
test("each line of a boxed section is a paragraph of its own", () => {
  const html = readFileSync(join(DESIGN, "left-out-features.html"), "utf8");
  const box = html.slice(html.indexOf('<aside class="callout tip">'), html.indexOf("</aside>"));
  assert.ok((box.match(/<p>/g) ?? []).length >= 4, "the short version's lines ran together");
});

for (const engine of [chromium, firefox])
test(`each visible table heading sits over its own column (${engine.name()})`, async () => {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    for (const file of built) {
      await page.goto(pathToFileURL(join(DESIGN, file)).href);
      const shifted = await page.evaluate(() =>
        [...globalThis.document.querySelectorAll("table")].flatMap((table, t) => {
          const heads = [...table.querySelectorAll("thead th")];
          const row = table.querySelector("tbody tr");
          const blank = heads.every((th) => !th.textContent.trim());
          if (blank) return table.querySelector("thead").offsetHeight ? [`table ${t + 1}, blank heading row shows`] : [];
          if (!row) return [];
          const cells = [...row.children];
          return heads
            .map((th, i) => [th.getBoundingClientRect().left, cells[i]?.getBoundingClientRect().left, i])
            .filter(([a, b]) => b === undefined || Math.abs(a - b) > 1)
            .map(([, , i]) => `table ${t + 1}, heading ${i + 1}`);
        }),
      );
      assert.deepEqual(shifted, [], `${file}: headings out of line`);
    }
  } finally {
    await browser.close();
  }
});

// A long unbroken word in code type once pushed a page wider than a phone, so the whole
// page slid sideways (2026-12-21, the database page). Tables scroll inside their own box.
// A picture given a fixed width in the note, and a block of code, did the same on the Jump
// tool's page the day it was first built: a picture never runs wider than its column, and a
// code block scrolls inside its own box.
test("no page is wider than a phone's screen", async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (const file of built) {
      await page.goto(pathToFileURL(join(DESIGN, file)).href);
      const over = await page.evaluate(() => globalThis.document.documentElement.scrollWidth - globalThis.innerWidth);
      assert.ok(over <= 1, `${file}: ${over} px wider than the screen`);
    }
  } finally {
    await browser.close();
  }
});

// A table of five or six columns once shrank to fit a phone, so each cell held one word
// to a line and the last column still ran off the edge (2026-12-22, the calendar's four
// looks). A table that wide keeps columns a reader can read and scrolls inside its own box.
test("a table of five or more columns keeps columns wide enough to read on a phone", async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (const file of built) {
      await page.goto(pathToFileURL(join(DESIGN, file)).href);
      const thin = await page.evaluate(() =>
        [...globalThis.document.querySelectorAll("table")].flatMap((table, t) => {
          const columns = table.querySelectorAll("thead th").length;
          if (columns < 5) return [];
          const each = Math.round(table.offsetWidth / columns);
          return each >= 100 ? [] : [`table ${t + 1}: ${columns} columns of about ${each} px`];
        }),
      );
      assert.deepEqual(thin, [], `${file}: ${thin.join("; ")}`);
    }
  } finally {
    await browser.close();
  }
});

// A block of plain words (a draft the owner copies: a store listing, an email) once sat in a
// box that scrolled sideways, one line of it 951 characters long (2026-12-22, the store
// listing's page). A block of code still scrolls inside its own box; a block of plain words
// wraps, so it can be read and copied without scrolling.
test("a block of plain words wraps inside its box", async () => {
  const withWords = built.filter((f) => readFileSync(join(DESIGN, f), "utf8").includes('<code class="language-text">'));
  assert.ok(withWords.length > 0, "no built page has a block of plain words to check");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (const file of withWords) {
      await page.goto(pathToFileURL(join(DESIGN, file)).href);
      const scrolls = await page.evaluate(() =>
        [...globalThis.document.querySelectorAll("pre")]
          .filter((pre) => pre.querySelector("code.language-text"))
          .map((pre, i) => [i + 1, pre.scrollWidth - pre.clientWidth])
          .filter(([, over]) => over > 1)
          .map(([i, over]) => `block ${i} runs ${over} px past its box`),
      );
      assert.deepEqual(scrolls, [], `${file}: ${scrolls.join("; ")}`);
    }
  } finally {
    await browser.close();
  }
});

// A small diagram once filled the whole column: three boxes drawn one and a half times their
// own size, most of a phone's screen tall (2026-12-22, the cache question on the hifth.app
// page). A diagram may shrink to fit the column, never grow past the size it was drawn at.
test("no diagram is drawn larger than its own size", async () => {
  const browser = await chromium.launch();
  try {
    let seen = 0;
    for (const width of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      for (const file of built) {
        await page.goto(pathToFileURL(join(DESIGN, file)).href);
        const grown = await page.evaluate(() =>
          [...globalThis.document.querySelectorAll(".diagram svg")].map((svg) => ({
            id: svg.id,
            drawn: Math.round(svg.getBoundingClientRect().width),
            own: Math.round(svg.viewBox.baseVal.width),
          })),
        );
        seen += grown.length;
        for (const d of grown) assert.ok(d.drawn <= d.own + 1, `${file} at ${width}: ${d.id} is ${d.drawn} px wide, drawn at ${d.own}`);
      }
      await page.close();
    }
    assert.ok(seen > 0, "no page with a diagram was checked");
  } finally {
    await browser.close();
  }
});

// A wide diagram once shrank to a third of its size on a phone, its words too small to read
// (2026-12-22, the five steps on the permission emails page). A diagram keeps at least six
// tenths of its size and slides inside its own box. Until 2026-12-27 the 560 px cap won over
// that floor, so a diagram drawn wider than about 930 px still drew its words under 9.6 px
// (12 of 56 diagrams, down to 5.9 px): the floor now wins.
test("no diagram shrinks on a phone until its words cannot be read", async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    let wide = 0;
    for (const file of built) {
      await page.goto(pathToFileURL(join(DESIGN, file)).href);
      const drawn = await page.evaluate(() =>
        [...globalThis.document.querySelectorAll(".diagram svg")].map((svg) => ({
          id: svg.id,
          drawn: Math.round(svg.getBoundingClientRect().width),
          own: Math.round(svg.viewBox.baseVal.width),
          slides: ["auto", "scroll"].includes(globalThis.getComputedStyle(svg.closest("figure")).overflowX),
        })),
      );
      for (const d of drawn) {
        const least = 0.6 * d.own;
        if (least > 560) wide += 1;
        assert.ok(d.drawn >= least - 2, `${file}: ${d.id} is ${d.drawn} px wide, drawn at ${d.own}`);
        assert.ok(d.slides, `${file}: ${d.id} sits in a box that cannot slide`);
      }
    }
    assert.ok(wide > 0, "no diagram drawn wider than the cap allows was checked");
  } finally {
    await browser.close();
  }
});
