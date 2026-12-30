/**
 * Where the tilawa coach's recordings live: `private/tilawa/` of the MAIN
 * checkout, whichever working copy asks. A second working copy is removed when
 * its pull request merges, and git removes ignored files with it without a
 * word, so a recording or a person's answer kept there would be lost.
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export function privateTilawa(from = dirname(fileURLToPath(import.meta.url))) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));
  const common = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: from, env, encoding: "utf8" }).trim();
  return join(dirname(common), "private", "tilawa");
}
