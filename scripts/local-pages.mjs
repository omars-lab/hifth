/**
 * The three pages drawn from the backlog records that are built on each machine
 * and never checked in. build-local-pages.mjs builds them and says why;
 * gate-tasks.mjs refuses a commit that checks one in again.
 */
export const LOCAL_PAGES = ["docs/backlog.md", "docs/issues.md", "docs/waiting-on-you.md"];
