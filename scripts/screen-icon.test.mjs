/**
 * The front door of the design pages puts a small drawn phone before each decision, with the
 * part of the screen the decision changes filled in (owner, 2026-12-10). One tag per decision
 * row, from a short fixed list, draws it; this checks the list and the drawing.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { SCREENS, screenIcon, screenProblem } from "./screen-icon.mjs";

test("every part of every device has a plain label and draws one picture with that label", () => {
  for (const [device, { zones }] of Object.entries(SCREENS)) {
    for (const [zone, { label }] of Object.entries(zones)) {
      assert.ok(label && !/[_`/]/.test(label), `${device} ${zone}: ${label}`);
      const svg = screenIcon({ device, zone });
      assert.equal((svg.match(/<svg/g) ?? []).length, 1);
      assert.match(svg, /role="img"/);
      assert.ok(svg.includes(`aria-label="${label}"`), `${device} ${zone}`);
      assert.match(svg, /<title>/);
    }
  }
});

test("the filled part differs from one part of the phone to the next", () => {
  const drawn = Object.keys(SCREENS.phone.zones).map((zone) => screenIcon({ device: "phone", zone }));
  assert.equal(new Set(drawn).size, drawn.length);
});

test("the drawing takes its colours from the page, so it follows light and dark", () => {
  const svg = screenIcon({ device: "phone", zone: "tray" });
  assert.match(svg, /var\(--accent\)/);
  assert.doesNotMatch(svg, /#[0-9a-f]{3,6}/i);
});

test("a missing or unknown tag is named, a known one passes", () => {
  assert.equal(screenProblem({ device: "phone", zone: "verse" }), null);
  assert.match(screenProblem(undefined), /says which part of the screen it changes/);
  assert.match(screenProblem({ device: "phone", zone: "elbow" }), /no drawing for phone "elbow"/);
  assert.match(screenProblem({ device: "toaster", zone: "verse" }), /no drawing for toaster/);
});
