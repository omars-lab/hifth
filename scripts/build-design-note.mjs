#!/usr/bin/env node
/**
 * Render a design note in docs/ (Markdown, written for the docs vault) to the
 * HTML page beside it, which is what the site serves.
 *
 * The note is the record; the page is made from the note and nothing else, so
 * the two cannot say different things. Edit the note, then run this.
 *
 * Each ```mermaid block is drawn to an inline SVG at build time in a headless
 * browser, because the site blocks every outside script. Lines in a drawing
 * show what they carry: a solid line is drawn with travelling dashes (still
 * under "reduce motion"), a thick line is the highlighted path, a dotted line
 * stays still. Each Obsidian callout becomes a plain highlighted box, and a
 * folded one ("> [!note]- Title") a part the reader opens.
 *
 * Usage: node scripts/build-design-note.mjs --note docs/design/<name>.md --title "<tab title>"
 *        node scripts/build-design-note.mjs --note docs/research/<name>.md --title "<tab title>"
 *        node scripts/build-design-note.mjs --note docs/issues/fixed/<name>.md --title "<the question>"
 *        node scripts/build-design-note.mjs --all     every page built before, again
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { ROOT } from "./code-pointers.mjs";

const { values } = parseArgs({ options: { note: { type: "string" }, title: { type: "string" }, all: { type: "boolean" } } });
// --all: build every page this script has built before again (design, research and fixed faults), each from
// its own note and with the title it already has. For after a change to how pages are drawn.
if (values.all) {
  // The design notes, and the research notes that have a page (the checked research a
  // decision page links to), and the pages of fixed faults.
  const pages = ["design", "research", "issues/fixed"].flatMap((folder) =>
    readdirSync(join(ROOT, "docs", folder)).filter((f) => f.endsWith(".html")).sort().map((f) => join("docs", folder, f)),
  );
  let failed = 0;
  for (const file of pages) {
    const page = readFileSync(join(ROOT, file), "utf8");
    if (!page.includes("Built by scripts/build-design-note.mjs")) continue;
    const note = file.replace(/\.html$/, ".md");
    const title = page.match(/<title>([^<]*)<\/title>/)?.[1];
    if (!existsSync(join(ROOT, note)) || !title) {
      console.error(`  ${file}: ${title ? "its note is gone" : "it has no title"}; not built`);
      failed += 1;
      continue;
    }
    const unescaped = title.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
    const run = spawnSync(process.execPath, [fileURLToPath(import.meta.url), "--note", note, "--title", unescaped], { stdio: "inherit" });
    if (run.status !== 0) failed += 1;
  }
  process.exit(failed ? 1 : 0);
}
if (!values.note?.endsWith(".md") || !values.title) {
  console.error('usage: node scripts/build-design-note.mjs --note docs/design/<name>.md --title "<tab title>"   (or --all)');
  process.exit(2);
}
const SRC = join(ROOT, values.note);
const OUT = SRC.replace(/\.md$/, ".html");
const name = relative(join(ROOT, "docs"), SRC);

// marked comes with Mermaid; Playwright lives with the app's tests.
const rootRequire = createRequire(join(ROOT, "package.json"));
const mermaidJs = rootRequire.resolve("mermaid/dist/mermaid.min.js");
const { marked } = await import(createRequire(rootRequire.resolve("mermaid/package.json")).resolve("marked"));
const { chromium } = createRequire(join(ROOT, "apps", "web", "package.json"))("@playwright/test");

/**
 * A diagram may shrink to fit the column, and is never wider than 560 px, but it never grows
 * past the size it was drawn at: a small one once filled the column at one and a half times
 * its size. Mermaid writes the drawn width on the picture itself; this caps it there. It also
 * never shrinks below six tenths of that size, where its words stop being readable: on a
 * narrow screen it slides inside its own box. That floor wins over the 560 px cap: a diagram
 * drawn wider than about 930 px is wider than the cap, rather than its words smaller than 9.6 px.
 */
function keepOwnSize(svg) {
  const capped = svg.replace(/^(<svg\b[^>]*?style=")max-width:\s*([\d.]+)px;/, (_, start, px) => `${start}max-width: min(${px}px, 560px); min-width: ${Math.round(0.6 * px)}px;`);
  if (capped === svg) throw new Error("a diagram carries no drawn width, so its size cannot be capped");
  return capped;
}

let md = readFileSync(SRC, "utf8");

// A link to another note points at that note's page, when it has one. The site serves
// pages only, so a link to a note with no page keeps its words and loses the link.
const noPage = new Set();
// A line may end with a marker of its own from the notes app (" ^95t7gc"), there so that
// another note can point at it. It is not for a reader of the page.
md = md.replace(/ \^[a-z0-9]{6}$/gm, "");

// A link's words may wrap onto the next line of the note (never across a blank line).
md = md.replace(/\[((?:[^\]\n]|\n(?!\n))+)\]\(([\w./-]+)\.md(#[^)]*)?\)/g, (_, text, path, hash = "") => {
  if (existsSync(join(dirname(SRC), `${path}.html`))) return `[${text}](${path}.html${hash})`;
  noPage.add(`${path}.md`);
  return text;
});
if (noPage.size) console.log(`  linked notes with no page (shown as plain words): ${[...noPage].join(", ")}`);

const diagrams = [];
md = md.replace(/```mermaid\n([\s\S]*?)```/g, (_, src) => {
  diagrams.push(src);
  return `\n<div data-diagram="${diagrams.length - 1}"></div>\n`;
});

// Every boxed section becomes a box. "> [!kind]- Title" (with the dash) is one the
// reader opens: closed on the page until pressed.
md = md.replace(/^> \[!(\w+)\](-?) (.*)\n((?:>.*\n)*)/gm, (_, kind, folded, title, body) => {
  // In the vault each line of a box is a line of its own; keep that on the page.
  const inner = body.replace(/^> ?/gm, "").replace(/^(?![|!#]|[-*] |\d+\. )(.+)\n(?=\S)/gm, "$1\n\n");
  return folded
    ? `<details class="callout ${kind}"><summary>${marked.parseInline(title)}</summary>\n\n${inner}\n</details>\n`
    : `<aside class="callout ${kind}"><p class="callout-title">${title}</p>\n\n${inner}\n</aside>\n`;
});

let html = marked.parse(md, { gfm: true });

if (diagrams.length) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent("<!doctype html><body></body>");
    await page.addScriptTag({ path: mermaidJs });
    await page.evaluate(() =>
      globalThis.mermaid.initialize({
        startOnLoad: false,
        theme: "neutral",
        securityLevel: "strict",
        fontFamily: "ui-sans-serif, system-ui, sans-serif",
        flowchart: { curve: "basis", padding: 12, wrappingWidth: 180 },
      }),
    );
    for (const [i, src] of diagrams.entries()) {
      const svg = await page.evaluate(
        async ([id, text]) => (await globalThis.mermaid.render(id, text)).svg,
        [`note-diagram-${i}`, src],
      );
      html = html.replace(
        new RegExp(`<div data-diagram="${i}"></div>`),
        `<figure class="diagram">${keepOwnSize(svg.replace(/(\d\.\d)\d+/g, "$1"))}</figure>`,
      );
    }
  } finally {
    await browser.close();
  }
}

const heading = md.match(/^# (.*)$/m)?.[1] ?? values.title;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const out = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(values.title)}</title>
<meta name="description" content="${esc(heading)}">
<!-- Built by scripts/build-design-note.mjs from ${name}. Do not edit by hand. -->
<style>
:root { --bg: #fbfaf7; --ink: #1f2328; --muted: #5b636d; --line: #d9dcd3; --tip: #eef6ee; --tip-edge: #3d8b55; --code: #f0efe9; --link: #1f5fa8; --hafiz: #fff3c4; --flow: #4b5563; --marks: #b4690e; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #161c25; --ink: #e6ebf2; --muted: #9aa7b8; --line: #2e3846; --tip: #17271d; --tip-edge: #5fbf7a; --code: #1d2531; --link: #8cb8f0; --hafiz: #3a3214; } }
:root[data-theme="dark"] { --bg: #161c25; --ink: #e6ebf2; --muted: #9aa7b8; --line: #2e3846; --tip: #17271d; --tip-edge: #5fbf7a; --code: #1d2531; --link: #8cb8f0; --hafiz: #3a3214; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.55 ui-sans-serif, system-ui, -apple-system, sans-serif; }
main { max-width: 60rem; margin: 0 auto; padding: 24px 16px 64px; }
h1 { font-size: 1.6rem; line-height: 1.25; }
h2 { font-size: 1.25rem; margin-top: 2.2rem; border-top: 1px solid var(--line); padding-top: 1.2rem; }
h3 { font-size: 1.05rem; margin-top: 1.8rem; }
a { color: var(--link); overflow-wrap: anywhere; }
code { background: var(--code); padding: 0 4px; border-radius: 4px; font-size: 0.9em; overflow-wrap: anywhere; }
.callout { background: var(--tip); border-left: 4px solid var(--tip-edge); padding: 4px 16px; border-radius: 6px; }
.callout-title { font-weight: 700; margin-bottom: 0; }
.callout + .callout, p + .callout, table + .callout { margin-top: 14px; }
details.callout > summary { font-weight: 700; cursor: pointer; padding: 8px 0; }
.callout.important, .callout.warning { background: var(--hafiz); border-left-color: var(--marks); }
img { max-width: 100%; height: auto; }
pre { overflow-x: auto; max-width: 100%; }
code.language-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.table-wrap { overflow-x: auto; margin: 1rem 0; }
table { border-collapse: collapse; width: 100%; font-size: 0.92rem; }
th, td { border: 1px solid var(--line); padding: 6px 8px; vertical-align: top; text-align: left; }
th { background: var(--code); }
thead:not(:has(th:not(:empty))) { display: none; }
table:has(thead th:nth-child(5)) { min-width: 35rem; }
table:has(thead th:nth-child(6)) { min-width: 42rem; }
table:has(thead th:nth-child(7)) { min-width: 49rem; }
tr:has(td:first-child strong:only-child) td { background: var(--hafiz); }
.diagram { margin: 1rem 0; padding: 12px; background: #ffffff; border-radius: 8px; overflow-x: auto; }
.diagram svg { display: block; margin: 0 auto; width: 100%; height: auto; }
.diagram svg .flowchart-link.edge-pattern-solid { stroke: var(--flow) !important; stroke-dasharray: 8 5 !important; animation: note-flow 0.9s linear infinite; }
.diagram svg .flowchart-link.edge-thickness-thick { stroke: var(--marks) !important; stroke-width: 3.5px !important; }
.diagram svg .flowchart-link.edge-pattern-dotted { stroke-dasharray: 2 6 !important; stroke-linecap: round; animation: none; }
@keyframes note-flow { to { stroke-dashoffset: -13; } }
@media (prefers-reduced-motion: reduce) { .diagram svg .flowchart-link { animation: none !important; } }
</style>
</head>
<body>
<main>
${html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, "</table></div>")}
</main>
</body>
</html>
`;

writeFileSync(OUT, out, "utf8");
console.log(`  page → ${relative(ROOT, OUT)}`);
