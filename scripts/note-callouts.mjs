/**
 * A design note's Obsidian callouts ("> [!tip] Title" then "> lines") as highlighted boxes,
 * for scripts/build-note-pages.mjs. Every callout in the note, not only the first.
 */
export function calloutsToBoxes(md) {
  return md.replace(/^> \[!(\w+)\] (.*)\n((?:>.*\n)*)/gm, (_, kind, title, body) => {
    const inner = body.replace(/^> ?/gm, "");
    return `<aside class="callout ${kind}"><p class="callout-title">${title}</p>\n\n${inner}\n</aside>\n`;
  });
}
