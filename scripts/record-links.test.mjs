// A design-site link in a record the owner works from must lead to a page that is checked in.
//
// The design site serves docs/ at the same path, so a link whose file is not in the tree
// answers "no page here". Found 2026-12-23: a waiting-list row linked the page of a note
// that had never been built into one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./code-pointers.mjs";

const SITE = "https://design.hifth.app/";
// The front door is made at publish time, so it has no file here.
const MADE_AT_PUBLISH = new Set(["docs/", "docs/published.txt"]);

/** The design-site links in a text, each as its path on the site. */
export function designLinks(text) {
  const out = new Set();
  for (const m of text.matchAll(/https:\/\/design\.hifth\.app\/([A-Za-z0-9/._#-]*)/g)) {
    out.add(m[1].replace(/#.*$/, "").replace(/[.,;]+$/, ""));
  }
  return [...out];
}

const goals = readdirSync(join(ROOT, ".claude", "goals")).map((f) => join(".claude", "goals", f));
const RECORDS = ["docs/raid.md", "docs/issues.json", "docs/decisions.json", ".claude/loop/goals.md", ...goals];

test("a link's path is read without its trailing full stop or its #part", () => {
  assert.deepEqual(designLinks("see https://design.hifth.app/docs/design/a.html; and https://design.hifth.app/docs/b.html#two."), ["docs/design/a.html", "docs/b.html"]);
});

test("every design-site link in the records leads to a page that is checked in", () => {
  const dead = [];
  for (const file of RECORDS) {
    if (!existsSync(join(ROOT, file))) continue;
    for (const path of designLinks(readFileSync(join(ROOT, file), "utf8"))) {
      if (!path || MADE_AT_PUBLISH.has(path)) continue;
      if (!existsSync(join(ROOT, path))) dead.push(`${file} links ${SITE}${path}, and no such file is checked in`);
    }
  }
  assert.deepEqual(dead, [], "build the note into a page (node scripts/build-design-note.mjs --note … --title …), or fix the link");
});
