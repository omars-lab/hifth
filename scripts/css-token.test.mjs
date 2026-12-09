import { test } from "node:test";
import assert from "node:assert/strict";
import { cssToken } from "./css-token.mjs";

// The options-page builders read the app's colours from its stylesheet. A colour can name
// another one (--ink-range: var(--pen-green)) since the four pens came in; reading it raw
// stopped four builders on 2026-12-09.
const css = ":root {\n  --pen-green: #9bd9b5;\n  --ink-range: var(--pen-green);\n  --loop-a: var(--loop-b);\n  --loop-b: var(--loop-a);\n}";

test("a plain colour is read as written", () => {
  assert.equal(cssToken(css, "pen-green"), "#9bd9b5");
});

test("a colour that names another is followed to its value", () => {
  assert.equal(cssToken(css, "ink-range"), "#9bd9b5");
});

test("a missing or circular colour fails loud", () => {
  assert.throws(() => cssToken(css, "nope"), /--nope/);
  assert.throws(() => cssToken(css, "loop-a"), /loop/);
});
