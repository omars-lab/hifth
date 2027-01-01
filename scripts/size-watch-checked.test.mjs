/**
 * The unit tests' stand-in browser has no ResizeObserver, so a component that makes one without
 * checking crashes the first unit test that reaches it: the bookmark label did, on a busy laptop
 * (docs/design/build-and-test.md ⑩). Every use in the app checks first, on the same line or a few
 * lines above it in the same effect.
 *
 * Run with the other script tests: pnpm test:scripts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./code-pointers.mjs";

const LOOK_BACK = 3;

/** The line numbers in `text` that make a ResizeObserver with no check near above. */
export function unchecked(text) {
  const lines = text.split("\n");
  return lines.flatMap((line, i) => {
    if (!line.includes("new ResizeObserver(")) return [];
    const near = lines.slice(Math.max(0, i - LOOK_BACK), i + 1).join("\n");
    return near.includes("typeof ResizeObserver") ? [] : [i + 1];
  });
}

test("a use with no check is found, and a checked one is not", () => {
  assert.deepEqual(unchecked("measure();\nconst ro = new ResizeObserver(measure);"), [2]);
  assert.deepEqual(unchecked('const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(f);'), []);
  assert.deepEqual(unchecked('if (typeof ResizeObserver === "undefined") return;\nconst ro = new ResizeObserver(f);'), []);
});

test("every ResizeObserver the app makes is checked for first", () => {
  const src = join(ROOT, "apps/web/src");
  const files = readdirSync(src, { recursive: true }).filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f));
  assert.ok(files.length > 50, "the app's source was not found");
  const bad = files.flatMap((f) => unchecked(readFileSync(join(src, f), "utf8")).map((n) => `apps/web/src/${f}:${n}`));
  assert.deepEqual(bad, [], 'check first: typeof ResizeObserver === "undefined" ? null : new ResizeObserver(…)');
});
