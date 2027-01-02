// A misspelt choice must stop the build, not quietly build the files that ship.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BUILD = join(dirname(fileURLToPath(import.meta.url)), "..", "packages", "etl", "scripts", "build-letters.mjs");

for (const [flag, value] of [["--hung", "nek"], ["--spelling", "prnt"]]) {
  test(`build-letters refuses ${flag} ${value} and writes nothing`, () => {
    const out = mkdtempSync(join(tmpdir(), "letters-"));
    try {
      const run = spawnSync(process.execPath, [BUILD, "--pages", "1-1", flag, value, "--out", out], { encoding: "utf8" });
      assert.notEqual(run.status, 0);
      assert.match(run.stderr, new RegExp(`${flag} is .* not "${value}"`));
      assert.deepEqual(readdirSync(out), []);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });
}
