/**
 * Where this build's source lives — the GPL §6 offer, as data.
 *
 * Its own module, free of React and CSS, for the same reason `coach.ts` is: the
 * e2e tier asserts on the link the app renders, and a spec that retypes the URL
 * proves only that two strings were typed the same way twice. Importing it
 * makes a wrong repo a compile error.
 *
 * Nothing here is decoration. Publishing a static site conveys the program (the
 * browser receives the JS, and `assets/roots/**` is a GPL-covered derivative of
 * the Quranic Arabic Corpus), so the reader is owed the Corresponding Source
 * for *the build they are running*. That is why the link carries a commit and
 * not a branch.
 */

/** Injected by Vite at build time — see `sourceCommit()` in `vite.config.ts`. */
declare const __SOURCE_COMMIT__: string;

export const SOURCE_REPO = "https://github.com/omars-lab/hifth";

/**
 * The public copy of each release's source, for when this repo goes private (owner,
 * 2026-11-17; docs/design/laptop-publish.md). It holds one commit per release, tagged
 * `release-<first 12 of the commit>` by `release-source.mjs` in the deploy-site skill, and none
 * of this repo's history. Empty until that repo exists and holds the live release: while it
 * is empty the link names the commit in SOURCE_REPO, as it always has. Setting it is the
 * switch, and the source-offer check reads this line to follow it.
 */
export const SOURCE_COPY = "";

/** Where the source is offered: the public copy once it exists, this repo until then. */
export const SOURCE_HOME = SOURCE_COPY || SOURCE_REPO;

/** The tag the public copy gives a release; `release-source.mjs` makes the same one. */
export function releaseTag(commit: string): string {
  return `release-${commit.slice(0, 12)}`;
}

/**
 * The commit this bundle was built from, or `"dev"` when there is none.
 *
 * `"dev"` is not a failure: an unpublished dev server corresponds to a working
 * tree, which is not a thing anyone can be offered. It is a failure only for a
 * *deployed* build, which is why `sourceUrl()` degrades to the repository root
 * rather than minting a link to a commit that does not exist.
 */
export const SOURCE_COMMIT: string =
  typeof __SOURCE_COMMIT__ === "string" ? __SOURCE_COMMIT__ : "dev";

/*
 * The three questions below are answered twice: once for an arbitrary commit,
 * and once for this build's. The parameterised half is not indirection for its
 * own sake — a unit test running under `vitest` has no `define`, so
 * `SOURCE_COMMIT` there is always "dev", and the branch that actually ships (a
 * real 40-hex SHA baked in by the build) would otherwise be the one branch
 * nothing exercises.
 */

/** True when `commit` names a commit rather than an unpublished working tree. */
export function isCommit(commit: string): boolean {
  return /^[0-9a-f]{7,40}$/.test(commit);
}

/**
 * The URL that satisfies the offer for `commit`: that release in the public copy, or that
 * tree here while there is no copy, or the root of wherever the source lives.
 */
export function urlFor(commit: string, copy: string = SOURCE_COPY): string {
  if (!isCommit(commit)) return copy || SOURCE_REPO;
  return copy ? `${copy}/tree/${releaseTag(commit)}` : `${SOURCE_REPO}/tree/${commit}`;
}

/** True when this build can name the exact commit it came from. */
export function hasCommit(): boolean {
  return isCommit(SOURCE_COMMIT);
}

/** The seven characters a human reads back; the link always carries the full SHA. */
export function shortCommit(): string {
  return hasCommit() ? SOURCE_COMMIT.slice(0, 7) : SOURCE_COMMIT;
}

/** The URL that satisfies the offer: this exact tree, or the repository root. */
export function sourceUrl(): string {
  return urlFor(SOURCE_COMMIT);
}

/**
 * Where the design pages live: their own site since 2026-12-09, at the same path each page
 * has in the repository. The info panel's "designs and decisions" link opens it, in a browser
 * and inside the apps alike. Neither the reader on hifth.app nor an app's bundle carries a
 * copy of the pages, so a link relative to the app goes nowhere there.
 */
export const DESIGN_SITE = "https://design.hifth.app/docs/";
