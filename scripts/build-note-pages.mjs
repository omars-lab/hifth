#!/usr/bin/env node
/**
 * Render each decision note in NOTES (docs/design/<name>.md) to the page beside it,
 * docs/design/<name>.html.
 *
 * The note is the record, written for the docs vault. The site serves only HTML, so an open
 * decision needs a page a stranger can open: this is that page, made from the note and nothing
 * else, so the two cannot say different things. Edit the note, then run this. A new note page is
 * one more line in NOTES.
 *
 * A note's Mermaid diagrams are drawn to inline SVG here, at build time, in a headless browser
 * (the same way scripts/render-diagrams.mjs draws the field guide's), because the site blocks
 * every outside script. The note's first Obsidian callout becomes a plain highlighted box.
 *
 * Usage: node scripts/build-note-pages.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { ROOT } from "./code-pointers.mjs";

/** Each note, with the short name its browser tab shows. */
const NOTES = [
  { name: "hifth-app-mailing-list", tab: "Hifth notify list" },
  { name: "notify-list-data-door", tab: "Notify list database door" },
];

// marked comes with Mermaid; Playwright lives with the app's tests.
const rootRequire = createRequire(join(ROOT, "package.json"));
const mermaidJs = rootRequire.resolve("mermaid/dist/mermaid.min.js");
const { marked } = await import(createRequire(rootRequire.resolve("mermaid/package.json")).resolve("marked"));
const { chromium } = createRequire(join(ROOT, "apps", "web", "package.json"))("@playwright/test");

/** The note's diagrams, drawn in a headless browser; [] when it has none. */
async function drawDiagrams(sources, prefix) {
  if (!sources.length) return [];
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
        flowchart: { curve: "basis", padding: 12 },
      }),
    );
    const out = [];
    for (const [i, src] of sources.entries()) {
      out.push(
        await page.evaluate(async ([id, text]) => (await globalThis.mermaid.render(id, text)).svg, [`${prefix}-${i}`, src]),
      );
    }
    return out;
  } finally {
    await browser.close();
  }
}

async function build({ name, tab }) {
  const src = `${name}.md`;
  let md = readFileSync(join(ROOT, "docs", "design", src), "utf8");

  // The diagrams: pull each ```mermaid block out, draw it, put a marker back.
  const diagrams = [];
  md = md.replace(/```mermaid\n([\s\S]*?)```/g, (_, text) => {
    diagrams.push(text);
    return `\n<div data-diagram="${diagrams.length - 1}"></div>\n`;
  });

  // The callout: "> [!tip] Title" then "> lines" becomes a highlighted box.
  md = md.replace(/^> \[!(\w+)\] (.*)\n((?:>.*\n)*)/m, (_, kind, title, body) => {
    const inner = body.replace(/^> ?/gm, "");
    return `<aside class="callout ${kind}"><p class="callout-title">${title}</p>\n\n${inner}\n</aside>\n`;
  });

  let html = marked.parse(md, { gfm: true });
  // The mailing list's diagrams keep their old ids, so its page rebuilds byte for byte.
  const prefix = name === "hifth-app-mailing-list" ? "mail-diagram" : `${name}-diagram`;
  for (const [i, svg] of (await drawDiagrams(diagrams, prefix)).entries()) {
    html = html.replace(
      new RegExp(`<div data-diagram="${i}"></div>`),
      `<figure class="diagram">${svg.replace(/(\d\.\d)\d+/g, "$1")}</figure>`,
    );
  }

  const title = md.match(/^# (.*)$/m)?.[1] ?? tab;
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${tab}</title>
<meta name="description" content="${title.replace(/"/g, "&quot;")}">
<!-- Built by scripts/build-note-pages.mjs from ${src}. Do not edit by hand. -->
<style>
:root { --bg: #fbfaf7; --ink: #1f2328; --muted: #5b636d; --line: #d9dcd3; --tip: #eef6ee; --tip-edge: #3d8b55; --code: #f0efe9; --link: #1f5fa8; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #161c25; --ink: #e6ebf2; --muted: #9aa7b8; --line: #2e3846; --tip: #17271d; --tip-edge: #5fbf7a; --code: #1d2531; --link: #8cb8f0; } }
:root[data-theme="dark"] { --bg: #161c25; --ink: #e6ebf2; --muted: #9aa7b8; --line: #2e3846; --tip: #17271d; --tip-edge: #5fbf7a; --code: #1d2531; --link: #8cb8f0; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.55 ui-sans-serif, system-ui, -apple-system, sans-serif; }
main { max-width: 60rem; margin: 0 auto; padding: 24px 16px 64px; }
h1 { font-size: 1.6rem; line-height: 1.25; }
h2 { font-size: 1.25rem; margin-top: 2.2rem; border-top: 1px solid var(--line); padding-top: 1.2rem; }
h3 { font-size: 1.05rem; margin-top: 1.6rem; }
a { color: var(--link); }
code { background: var(--code); padding: 0 4px; border-radius: 4px; font-size: 0.9em; }
.callout { background: var(--tip); border-left: 4px solid var(--tip-edge); padding: 4px 16px; border-radius: 6px; }
.callout-title { font-weight: 700; margin-bottom: 0; }
.table-wrap { overflow-x: auto; margin: 1rem 0; }
table { border-collapse: collapse; width: 100%; font-size: 0.92rem; }
th, td { border: 1px solid var(--line); padding: 6px 8px; vertical-align: top; text-align: left; }
th { background: var(--code); }
.diagram { margin: 1rem 0; padding: 12px; background: #ffffff; border-radius: 8px; overflow-x: auto; }
.diagram svg { display: block; margin: 0 auto; width: 100%; max-width: 520px !important; height: auto; }
</style>
</head>
<body>
<main>
${html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, "</table></div>")}
</main>
</body>
</html>
`;
  writeFileSync(join(ROOT, "docs", "design", `${name}.html`), page, "utf8");
  console.log(`  page → docs/design/${name}.html`);
}

for (const note of NOTES) await build(note);
