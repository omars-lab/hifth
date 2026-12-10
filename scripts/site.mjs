/**
 * Where every page under docs/ is public: the design pages' own site, at the
 * same path each page has in this repository (stage-docs.mjs --standalone,
 * sent up by make design-site-publish). Since 2026-12-09 (owner: "own site on
 * hifth's account"); before that the pages rode along with the app on
 * blog.bytesofpurpose.com/hifth, which still carries a copy until GitHub's
 * publish job goes off (laptop-publish).
 *
 * One constant, imported rather than retyped. The decision gate derives each
 * open decision's public address from it and refuses a row that says anything
 * else, so the address a reader is sent cannot drift from the page it names.
 *
 * The app's own side of this is `SOURCE_REPO` in apps/web/src/provenance.ts —
 * TypeScript, which these dependency-free scripts cannot import, so it is
 * parsed out of that file by `sourceRepo()` below rather than written twice.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./code-pointers.mjs";

/** The design pages' site, with no trailing slash. Cloudflare Pages project hifth-design. */
export const DESIGN_SITE = "https://design.hifth.app";

/** The public address of a repository path — `docs/design/x.html` and the like. */
export function publicUrl(repoPath) {
  return `${DESIGN_SITE}/${repoPath.replace(/^\/+/, "")}`;
}

/** `SOURCE_REPO` as provenance.ts declares it — read, never retyped. */
export function sourceRepo() {
  const src = readFileSync(join(ROOT, "apps/web/src/provenance.ts"), "utf8");
  const m = src.match(/SOURCE_REPO\s*=\s*"([^"]+)"/);
  if (!m)
    throw new Error(
      "apps/web/src/provenance.ts no longer declares SOURCE_REPO as a string literal",
    );
  return m[1];
}
