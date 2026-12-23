// The script that compares the apps' pictures with the saved ones
// (native/scripts/golden-diff.sh) reads a count of differing pixels from
// ImageMagick. On 2026-12-23 ImageMagick 7.1.2 gave a count with a decimal
// point ("92693.9") for two pairs, and the script called it "sizes differ or
// compare failed": a wrong reason, on a day the reason mattered. These run the
// script with stand-in tools that print what the real ones printed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../native/scripts/golden-diff.sh", import.meta.url));

/** Run the script on one made-up pair, with a `compare` that prints `says` and a picture of a million pixels. */
function run(says, { saved = true, size = "1000 1000" } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "golden-diff-"));
  const bin = join(dir, "bin");
  for (const d of ["bin", "current", "baseline", "diff"]) mkdirSync(join(dir, d));
  writeFileSync(join(dir, "current", "a-made-up-picture.png"), "not a real picture");
  if (saved) writeFileSync(join(dir, "baseline", "a-made-up-picture.png"), "not a real picture");
  writeFileSync(join(bin, "magick"), `#!/bin/sh\necho '${size}'\n`);
  writeFileSync(join(bin, "compare"), `#!/bin/sh\necho '${says}' >&2\nexit 1\n`);
  for (const tool of ["magick", "compare"]) chmodSync(join(bin, tool), 0o755);
  const r = spawnSync("sh", [script, join(dir, "current"), join(dir, "baseline"), join(dir, "diff")], {
    encoding: "utf8",
    env: { PATH: `${bin}:/usr/bin:/bin` },
  });
  return { status: r.status, said: r.stdout + r.stderr };
}

test("a count with a decimal point is read as a count: the pair differs, by how much, and why", () => {
  const r = run("92693.9 (0.0652759)");
  assert.equal(r.status, 1);
  assert.match(r.said, /✗ a-made-up-picture\.png: 92694 of 1000000 pixels differ \(0\.09269 > 0\.005\)/);
  assert.doesNotMatch(r.said, /sizes differ/);
});

test("a whole count over the allowance fails the same way", () => {
  const r = run("148219 (0.104377)");
  assert.equal(r.status, 1);
  assert.match(r.said, /148219 of 1000000 pixels differ \(0\.14822 > 0\.005\)/);
});

test("a count of a million or more, which ImageMagick writes with an exponent, is still a count", () => {
  const r = run("1.23457e+06 (0.87)", { size: "1032 1376" });
  assert.equal(r.status, 1);
  assert.match(r.said, /1234570 of 1420032 pixels differ \(0\.86940 > 0\.005\)/);
  assert.doesNotMatch(r.said, /sizes differ/);
});

test("the picture's size is written as a whole number, not rounded to six figures", () => {
  // An iPad picture is 1032 by 1376; the script once printed "1.42003e+06" and divided by that.
  const r = run("148219 (0.104377)", { size: "1032 1376" });
  assert.match(r.said, /148219 of 1420032 pixels differ \(0\.10438 > 0\.005\)/);
});

test("a few pixels inside the allowance pass, with or without a decimal point", () => {
  for (const says of ["120 (0.00012)", "120.4 (0.00012)"]) {
    const r = run(says);
    assert.equal(r.status, 0, says);
    assert.match(r.said, /✓ a-made-up-picture\.png \(120 pixels differ\)/);
  }
});

test("words where the count should be are still a failure of the comparing itself", () => {
  const r = run("compare: image widths or heights differ");
  assert.equal(r.status, 1);
  assert.match(r.said, /sizes differ or compare failed/);
});

test("a picture with nothing saved to compare against fails, and says so", () => {
  const r = run("0 (0)", { saved: false });
  assert.equal(r.status, 1);
  assert.match(r.said, /no baseline/);
});
