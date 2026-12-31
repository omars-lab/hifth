import assert from "node:assert/strict";
import { test } from "node:test";
import { ROOT } from "./code-pointers.mjs";
import { outsideTheRepo } from "./lib/outside-the-repo.mjs";

test("the repo and every folder in it are inside; a neighbour with a longer name is not", () => {
  assert.equal(outsideTheRepo(ROOT), false);
  assert.equal(outsideTheRepo(`${ROOT}docs/design/journeys`), false);
  assert.equal(outsideTheRepo(`${ROOT.replace(/\/$/, "")}-copy`), true);
  assert.equal(outsideTheRepo("/tmp"), true);
});
