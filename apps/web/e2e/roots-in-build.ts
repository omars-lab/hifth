/**
 * Whether the build under test carries the "same root" panel. The web server
 * the tests start builds and serves with the same environment, so this agrees
 * with the app's own switch (src/roots-in-build.ts).
 */
export const ROOTS = Boolean(process.env.VITE_ROOTS);

/** Why a test about the panel is skipped. */
export const ROOTS_OFF =
  "the same-root panel is off unless the build is made with VITE_ROOTS=1 (src/roots-in-build.ts)";
