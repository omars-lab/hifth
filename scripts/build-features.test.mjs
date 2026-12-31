import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { BUILDS, FEATURES, NOT_FEATURES, PAGE, page, wrongIn } from "./build-features.mjs";

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");

/** A made-up built folder carrying exactly the features named. */
function built(ids, t) {
  const dir = mkdtempSync(join(tmpdir(), "hifth-builds-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, "assets"));
  const on = FEATURES.filter((f) => ids.includes(f.id));
  writeFileSync(join(dir, "assets/index.js"), on.flatMap((f) => f.code).join(" "));
  // A map holds the source, comments and all, and is never run: it must not count.
  writeFileSync(join(dir, "assets/index.js.map"), FEATURES.flatMap((f) => f.code).join(" "));
  for (const path of on.flatMap((f) => f.data)) {
    mkdirSync(join(dir, path), { recursive: true });
    writeFileSync(join(dir, path, "made-up.json"), "{}");
  }
  return dir;
}
const carried = (build) => FEATURES.filter((f) => f.on(BUILDS[build].env)).map((f) => f.id);

for (const build of Object.keys(BUILDS)) {
  test(`the ${build} build passes with its own features, and fails with any other's`, (t) => {
    assert.deepEqual(wrongIn(built(carried(build), t), build), []);
    for (const f of FEATURES.filter((x) => !carried(build).includes(x.id) && x.code.length)) {
      const wrong = wrongIn(built([...carried(build), f.id], t), build);
      assert.ok(wrong.some((w) => w.startsWith(f.name)), `${f.id} got into ${build} unseen`);
    }
  });
  test(`the ${build} build fails when a feature it should carry is gone`, (t) => {
    for (const id of carried(build)) {
      const wrong = wrongIn(built(carried(build).filter((x) => x !== id), t), build);
      assert.ok(wrong.length > 0, `${id} left ${build} unseen`);
    }
  });
}

test("a left-out feature's files alone are enough to fail, with none of its code", (t) => {
  const dir = built(carried("store"), t);
  mkdirSync(join(dir, "assets/skins"), { recursive: true });
  writeFileSync(join(dir, "assets/skins/1.json"), "{}");
  assert.match(wrongIn(dir, "store").join("\n"), /its files are in assets\/skins/);
});

test("every switch the build knows is in the table, or named as no feature", () => {
  const define = read("apps/web/vite.config.ts").match(/\n {2}define: \{[\s\S]*?\n {2}\},/)[0];
  const switches = new Set(define.match(/\b__[A-Z_]+__(?=:)/g));
  const listed = new Set([...NOT_FEATURES, ...FEATURES.map((f) => f.constant).filter(Boolean)]);
  assert.deepEqual([...switches].sort(), [...listed].sort());
});

test("the store build is made with the settings the table says", () => {
  const native = read("native/Makefile.native");
  const line = native.split("\n").find((l) => l.includes("VITE_NO_RECITATION=1") && l.includes("vite build"));
  for (const name of Object.keys(BUILDS.store.env)) assert.ok(line.includes(`${name}=1`), `${name} is not on the store build's line`);
  assert.match(read(".claude/skills/release-app/SKILL.md"), /make app-web FLAVOUR=public NO_TAJWEED=1/);
});

test("the page says what the switches say", () => {
  assert.equal(read(PAGE), page());
});
