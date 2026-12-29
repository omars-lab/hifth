// @ts-check
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import importPlugin from "eslint-plugin-import";
import globals from "globals";

/**
 * Flat config enforcing the three-layer contract (PLAN §3):
 *   - packages/core (L2) may NOT import from apps/web/src/components (React chrome).
 *   - nothing imports raw SVG assets as modules — assets are fetched, never bundled.
 * Boundaries are enforced with import/no-restricted-paths so a layer violation
 * fails lint (and therefore CI), not just review.
 */
export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/dist-native/**",
      "native/WebBundle/**",
      "native/build/**",
      // Pictures the tools take, and the small page scripts a picture script writes beside
      // them (scripts/shoot-the-apps.sh). Ignored by git; not ours to lint.
      "native/shots/**",
      // Obsidian keeps community-plugin code (BRAT, review-md) inside the docs/ vault;
      // it is gitignored there and not ours to lint.
      "docs/.obsidian/**",
      "**/dev-dist/**",
      // wrangler pages dev writes generated code here; ignored by git too.
      "**/.wrangler/**",
      "**/build/**",
      "**/node_modules/**",
      "**/playwright-report/**",
      "**/test-results/**",
      "**/*.svg",
      // Parallel-agent worktrees are checkouts of *other* branches living inside
      // this one. Linting them means this branch fails on code it does not
      // contain and cannot fix — and passes again when the worktree is removed,
      // which is the least useful shape a CI failure can have.
      ".claude/worktrees/**",
      // The page-comments plugin copies its own loader in here; it is the plugin's
      // code, refreshed by the plugin, and not ours to lint.
      ".page-comments/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx,mts,js,mjs}"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
    },
    plugins: { import: importPlugin },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
  // Layer boundary: core is framework-free and must not reach into the app.
  {
    files: ["packages/core/**/*.ts"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            {
              target: "./packages/core",
              from: "./apps",
              message:
                "core (L2) must stay framework-free — it cannot import from apps/web.",
            },
          ],
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["react", "react-dom"], message: "core must not depend on React." },
          ],
        },
      ],
    },
  },
  // Node scripts (ETL) get Node globals.
  {
    files: ["packages/etl/**/*.{mjs,ts}", "scripts/**/*.mjs", "native/scripts/**/*.mjs", "apps/web/e2e/tools/**/*.mjs", "docs/design/**/shoot.mjs"],
    languageOptions: { globals: { ...globals.node } },
  },
  // The perf harness is a Node script that ALSO ships browser code inside
  // page.evaluate() callbacks — ESLint parses those bodies (they run in
  // Chromium, not Node), so it needs both global sets. The tap-area sweeps in
  // apps/web/scripts, and a skill's own Node scripts that drive a browser, are
  // the same shape.
  {
    files: ["apps/web/perf/**/*.mjs", "apps/web/scripts/**/*.mjs", ".claude/skills/**/scripts/*.mjs"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  // The encoding inspector's client half never runs in Node: `probe-encodings.mjs`
  // reads it as text and writes it into a generated report. Same situation as the
  // perf harness above — browser code living in a Node package — except that here
  // the whole file is the browser half, so it gets browser globals only. It is
  // maintainer-only and gitignored output; nothing in it reaches the app bundle.
  {
    files: ["packages/etl/scripts/lib/*.client.mjs"],
    languageOptions: { globals: { ...globals.browser } },
  },
  // An options note's mock-ups: scripts the page-driving tool runs inside the live
  // app to add what an option would add, so the option can be photographed.
  {
    files: ["docs/design/**/mocks/*.js"],
    languageOptions: { globals: { ...globals.browser } },
  },
  // The record-demo skill's page scripts (the finger marks a recording shows) run
  // inside the app the same way; its shell scripts are not linted.
  {
    files: [".claude/skills/**/scripts/*.js"],
    languageOptions: { globals: { ...globals.browser } },
  },
  // Browser globals for the web app.
  {
    files: ["apps/web/**/*.{ts,tsx}"],
    languageOptions: { globals: { ...globals.browser } },
  },
  // hifth.app's front page: its script runs in the browser as is, with no build step.
  {
    files: ["apps/landing/*.js", "apps/contribute/public/*.js", "apps/teach/public/*.js", "packages/site-kit/browser/*.js"],
    languageOptions: { globals: { ...globals.browser } },
  },
  // hifth.app's server part runs on Cloudflare, which has the web's Request, Response,
  // FormData, URL and crypto; its tests run under Node, which has the same.
  {
    files: ["apps/landing/functions/**/*.js", "apps/landing/lib/*.mjs", "packages/site-kit/**/*.mjs", "apps/contribute/**/*.mjs", "apps/teach/**/*.mjs", "apps/contribute/functions/**/*.js"],
    languageOptions: { globals: { ...globals.serviceworker, ...globals.node } },
  },
  // Config/test files may use dev globals.
  {
    files: ["**/*.config.{ts,js}", "**/*.test.{ts,tsx}", "**/vitest.setup.ts"],
    languageOptions: { globals: { ...globals.node } },
  },
);
