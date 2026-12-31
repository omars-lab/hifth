import pageComments from "../../.page-comments/vite.mjs"; // page-comments
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
// Preact draws the screens in place of React's own library: the same components
// through its React-shaped layer, about 38 KB less to download (docs/performance.md, item 18).
import preact from "@preact/preset-vite";
import { VitePWA } from "vite-plugin-pwa";
import { preloadScript } from "./src/lang-preload";
import { classNamer } from "./src/class-names";
import { devHubRoute } from "./src/dev/dev-hub";
import { intentPictureRoute } from "./src/dev/intent-picture";
import { LOCALE_IDS } from "./src/messages/locales.gen";

/**
 * Serve the "what each commit was for" picture (`make intent`) at /intent/ on the dev
 * server, so it opens from the local hub instead of as a file:// page. Dev only:
 * `apply: "serve"` keeps it out of every build. The route is in src/dev/intent-picture.ts.
 */
function intentPictureDev(): Plugin {
  const page = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", ".intent", "picture", "index.html");
  return {
    name: "hifth-intent-picture-dev",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url ?? "";
        const route = intentPictureRoute(url);
        if (!route) return next();
        res.setHeader("Cache-Control", "no-store");
        if (route === "add-slash") {
          res.statusCode = 302;
          res.setHeader("Location", `/intent/${url.slice("/intent".length)}`);
          res.end();
          return;
        }
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        try {
          res.end(readFileSync(page, "utf8"));
        } catch {
          res.statusCode = 404;
          res.end("<p>No picture yet. Run <code>make intent</code> in the repo, then reload.</p>");
        }
      });
    },
  };
}

/**
 * Serve the features page (`make feature-links`) at /dev-hub/ on the dev server, so it
 * opens from the local hub and its relative links reach the app on the same server. Dev
 * only: `apply: "serve"` keeps it out of every build. The route is in src/dev/dev-hub.ts.
 */
function devHubDev(): Plugin {
  const folder = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", ".dev-hub");
  return {
    name: "hifth-dev-hub-dev",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url ?? "";
        const route = devHubRoute(url);
        if (!route) return next();
        res.setHeader("Cache-Control", "no-store");
        if (route.kind === "add-slash") {
          res.statusCode = 302;
          res.setHeader("Location", `/dev-hub/${url.slice("/dev-hub".length)}`);
          res.end();
          return;
        }
        try {
          const body = readFileSync(join(folder, route.file));
          res.setHeader("Content-Type", route.file.endsWith(".png") ? "image/png" : "text/html; charset=utf-8");
          res.end(body);
        } catch {
          res.statusCode = 404;
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end("<p>No features page yet. Run <code>make feature-links</code> in the repo, then reload.</p>");
        }
      });
    },
  };
}

/**
 * Serve the QUL page fixtures to the dev diff view — dev only, never a build input.
 *
 * The diff view (`qul-diff.html`) stands the store's word-by-word page beside the
 * shipped print, the `qul-store-purpose` check. The store's text is text-bearing, so
 * its fixtures live under `apps/web/dev-fixtures/` — gitignored, and NOT under
 * `public/`, so a production build can never copy one into the shipped bundle. Vite
 * serves `public/` by path but not this directory, so a small dev-only route hands
 * these files to the page. It exists only in `configureServer`; `vite build` never
 * runs it (`apply: "serve"`), so nothing here can reach production. Only
 * `qul-page-<n>.json` is served — no path can escape the one directory.
 *
 * The same route also hands over the library's own word-shape fonts, so the diff view can
 * draw the store's words as the print draws them. The print's font is ONE FILE PER PAGE:
 * page N's words are code points FC41, FC42, … in `pN.ttf` and in no other file, so a
 * general Arabic font shows the wrong ligature for each and only the page's own file draws
 * the word. A font whose every character is a whole printed word IS Qur'an text in the only
 * sense that matters here, so the 604 files live where the other held inputs live — the
 * ETL's gitignored `.cache/qul-fonts/qpc-v4-tajweed/` (QUL resource 240, fetched
 * 2026-09-08 under the licence read recorded that day) — and are served by page number only.
 */
function qulFixturesDev(): Plugin {
  const here = dirname(fileURLToPath(import.meta.url));
  const dir = join(here, "dev-fixtures");
  const fontsDir = join(
    here, "..", "..", "packages", "etl", "data", "qul", ".cache", "qul-fonts", "qpc-v4-tajweed",
  );
  return {
    name: "hifth-qul-fixtures-dev",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? "").split("?")[0] ?? "";
        const fontPage = Number(/^\/dev-fixtures\/fonts\/p(\d{1,3})\.ttf$/.exec(url)?.[1]);
        if (fontPage >= 1 && fontPage <= 604) {
          res.setHeader("Content-Type", "font/ttf");
          res.setHeader("Cache-Control", "no-store");
          try {
            res.end(readFileSync(join(fontsDir, `p${fontPage}.ttf`)));
          } catch {
            res.statusCode = 404;
            res.end();
          }
          return;
        }
        const m = /^\/dev-fixtures\/(qul-page-\d+\.json)$/.exec(url);
        const file = m?.[1];
        if (!file) return next();
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        try {
          res.end(readFileSync(join(dir, file), "utf8"));
        } catch {
          res.statusCode = 404;
          res.end(JSON.stringify({ error: "fixture-absent", file }));
        }
      });
    },
  };
}

/**
 * The commit this bundle was built from.
 *
 * Hifth is GPL-3.0-or-later, and publishing a static site *conveys* the program:
 * the browser is handed real copies of the JS and of `assets/roots/**`, which
 * are a GPL-covered derivative of the Quranic Arabic Corpus. §6 then requires
 * the reader to be offered the Corresponding Source — and "corresponding" means
 * *this* build, not whatever `main` happens to hold when they follow the link.
 * A deploy that cannot name its own commit cannot make that offer, so the
 * commit is resolved at build time and baked in.
 *
 * The order is deployment-first: Cloudflare Pages and GitHub Actions both hand
 * us the SHA in the environment, and neither guarantees a usable `.git` in the
 * build container. Local `git` is the developer's case, and "dev" is the
 * honest answer when there is no commit to name (a dirty working tree served
 * by `vite dev` corresponds to nothing published).
 */
function sourceCommit(): string {
  const fromEnv = process.env.CF_PAGES_COMMIT_SHA ?? process.env.GITHUB_SHA;
  if (fromEnv) return fromEnv;
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return "dev";
  }
}

// Hifth is a static, hash-routed, RTL-native PWA. No backend.
// The SVG corpus lives in public/assets and is cached at runtime, not baked
// into the install precache — a 604-page corpus would blow the precache budget.
// Loop 0 precached the shell so the app is installable; Loop 6a made the
// runtime side explicit, one strategy per asset class (see `workbox` below).
// Pin-a-juz packs are Loop 6b — they need the corpus vendored (Loop 4b) first.
/**
 * Held-copy safety net for the private pitch layer.
 *
 * `src/pitch/` reads a gitignored JSON under `public/assets/private/` that
 * carries The Study Quran's copyrighted commentary and translation. That folder
 * is served in the pitch dev build (`make pitch`); but Vite copies everything in
 * `public/` into `dist/`, so a *public* build run on a laptop that also holds the
 * pitch data would otherwise carry the held copy into `dist/`. It never reaches
 * the deployed site — CI checks out a clean tree where the folder does not exist,
 * so its output is byte-identical with or without this plugin — but this removes
 * the held copy from *any* public build's output too, so "the public build is
 * clean of held copy" holds unconditionally, on a laptop as much as in CI. When
 * VITE_PITCH is set (the pitch build itself), the folder is left in place.
 */
function dropPrivateUnlessPitch(): Plugin {
  let outDir = "";
  return {
    name: "hifth-drop-private",
    apply: "build",
    // Wherever this build writes, as for the root files below: cleaning only
    // `dist/` left the held notes in a public build made anywhere else.
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      // The tajweed colours' data leaves with the colours, the same way.
      if (process.env.VITE_NO_TAJWEED) rmSync(resolve(outDir, "assets/skins"), { recursive: true, force: true });
      if (process.env.VITE_PITCH) return;
      rmSync(resolve(outDir, "assets/private"), {
        recursive: true,
        force: true,
      });
    },
  };
}

/**
 * The "same root" panel's files leave the build with the panel
 * (src/roots-in-build.ts; off in every build since 2026-12-15 until our own
 * root table is checked). Vite copies everything in `public/` into the output,
 * so without this the 2.8 MB of root files would still ship and still be
 * served, read by nothing. Our own table's draft goes with them. Wherever the
 * build writes (the site's `dist/`, the apps' `dist-native/`), it is removed
 * there. `VITE_ROOTS=1` keeps both.
 */
function dropRootsUnlessOn(): Plugin {
  let outDir = "";
  return {
    name: "hifth-drop-roots",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (process.env.VITE_ROOTS) return;
      for (const folder of ["assets/roots", "assets/private/own-roots"]) {
        rmSync(resolve(outDir, folder), { recursive: true, force: true });
      }
    },
  };
}

/**
 * In a build with no commentary to show (neither the pitch nor a live service:
 * the public site), App.tsx's import of the commentary sheet gets an empty
 * stand-in instead (src/components/CommentarySheet.off.tsx). The switch below
 * is App.tsx's own `COMMENTARY`, read from the same two settings as `__PITCH__`
 * and `__LIVE_TAFSIR__`. Builds only: tests and the dev server keep the real one.
 */
function commentaryOnlyWhenShown(): Plugin {
  const shown = Boolean(process.env.VITE_PITCH) || Boolean(process.env.VITE_TAFSIR_QF_BASE && process.env.VITE_TAFSIR_QF_ID);
  return {
    name: "hifth-commentary-only-when-shown",
    apply: "build",
    enforce: "pre",
    resolveId(source, importer) {
      if (shown || source !== "./components/CommentarySheet" || !importer?.endsWith("/src/App.tsx")) return null;
      return resolve(import.meta.dirname, "src/components/CommentarySheet.off.tsx");
    },
  };
}

/**
 * Start the reader's interface language downloading as soon as index.html is
 * read, in parallel with the app's main script. Each language is its own file
 * (see `messages/catalogs.gen.ts`), and without this the app would only ask for
 * it once its own code had arrived and run: one extra round trip before the
 * first paint. The script that picks the language is in `src/lang-preload.ts`.
 */
function preloadReaderLanguage(): Plugin {
  return {
    name: "hifth-preload-reader-language",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, ctx) {
        if (!ctx.bundle) return;
        const chunks = Object.values(ctx.bundle).filter((c) => c.type === "chunk");
        const entry = new Set(chunks.filter((c) => c.isEntry).map((c) => c.fileName));
        const files: Record<string, string[]> = {};
        for (const c of chunks) {
          const id = /\/messages\/(\w+)\.gen\.ts$/.exec(c.facadeModuleId ?? "")?.[1];
          if (!id || id === "catalog") continue;
          // A language may lean on the main script, which is loading anyway,
          // but never on a file of its own: that is one more request on the
          // way to the first paint. A 266-byte helper split out this way cost
          // the start-up check 450 ms on its simulated slow phone (2026-09-29).
          const extra = c.imports.filter((f) => !entry.has(f));
          if (extra.length) {
            throw new Error(
              `preloadReaderLanguage: ${id} needs ${extra.join(", ")} as a separate file; raise experimentalMinChunkSize below so it folds into the main script`,
            );
          }
          files[id] = [`./${c.fileName}`];
        }
        const missing = LOCALE_IDS.filter((id) => !files[id]);
        if (missing.length) {
          throw new Error(`preloadReaderLanguage: no separate file for ${missing.join(", ")}`);
        }
        return [{ tag: "script", children: preloadScript(files), injectTo: "head" }];
      },
    },
  };
}

export default defineConfig({
  base: "./",
  define: {
    __SOURCE_COMMIT__: JSON.stringify(sourceCommit()),
    // The pitch switch as a literal, so a public build can drop every pitch
    // branch and the components only they reach. Read through `import.meta.env`
    // it stayed a property lookup the bundler could not fold, and the whole
    // commentary sheet shipped in the public app, unused.
    __PITCH__: JSON.stringify(Boolean(process.env.VITE_PITCH)),
    // The live commentary service's switch, the same way: on only when the build
    // names both the service and which of its tafsirs to show.
    // Whether the build plays the recitation (src/recitation.ts). The App Store
    // build sets VITE_NO_RECITATION, and the copy step checks the server's
    // address really did drop out.
    __RECITATION__: JSON.stringify(!process.env.VITE_NO_RECITATION),
    // Whether the build carries the tajweed colours (src/tajweed-in-build.ts):
    // off only in a store build made with NO_TAJWEED=1, the fallback if their
    // data's permission does not come (app-store-launch ㊲).
    __TAJWEED__: JSON.stringify(!process.env.VITE_NO_TAJWEED),
    // Whether the build carries the "same root" panel (src/roots-in-build.ts):
    // off unless the build is made with VITE_ROOTS=1 (owner, 2026-12-15).
    __ROOTS__: JSON.stringify(Boolean(process.env.VITE_ROOTS)),
    // Whether the build has checked references to show (src/references/in-build.ts).
    // VITE_REFERENCES=1 is for a copy made to take the design page's pictures (scripts/shoot-references.mjs).
    __REFERENCES__: JSON.stringify(
      Boolean(process.env.VITE_PITCH) || Boolean(process.env.VITE_REFERENCES) || existsSync(resolve(import.meta.dirname, "public/assets/refs/hafs-kfqc/works.json")),
    ),
    // Whether the build has "My teachers" (src/teachers/in-build.ts): off unless made with VITE_TEACHERS=1.
    __TEACHERS__: JSON.stringify(Boolean(process.env.VITE_TEACHERS)),
    __LIVE_TAFSIR__: JSON.stringify(
      Boolean(process.env.VITE_TAFSIR_QF_BASE && process.env.VITE_TAFSIR_QF_ID),
    ),
  },
  // Class names for the components' style files without the line number the
  // default added: about 1,600 names in the start-up download. The namer
  // refuses a build where two files would share a name. See class-names.ts.
  css: { modules: { generateScopedName: classNamer() } },
  plugins: [pageComments(),
    dropPrivateUnlessPitch(),
    dropRootsUnlessOn(),
    commentaryOnlyWhenShown(),
    preloadReaderLanguage(),
    qulFixturesDev(),
    intentPictureDev(),
    devHubDev(),
    preact(),
    VitePWA({
      registerType: "prompt",
      injectRegister: null, // registration handled in src/pwa.ts (install-prompt flow)
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "Hifth — حفظ",
        short_name: "Hifth",
        description: "A navigation instrument for huffaz.",
        lang: "ar",
        dir: "rtl",
        start_url: "./",
        scope: "./",
        display: "standalone",
        orientation: "portrait",
        background_color: "#f4efe6",
        theme_color: "#f4efe6",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icons/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        /*
         * Three asset classes, three strategies (Loop 6a). They differ in every
         * dimension that should drive the choice — size, mutability, and what a
         * cache miss costs offline — so one blanket strategy would be wrong for
         * two of them.
         *
         * 1. SHELL + REGISTRY → precache (install-time, revisioned).
         *    A few hundred KB of hashed JS/CSS/HTML/fonts, plus
         *    `assets/manifest.json` — the registry that tells the app which
         *    pages and polygons exist. Without the registry a cold offline
         *    start renders nothing at all, so it is the one data file worth
         *    install-time bytes. Everything here is small, versioned by the
         *    build, and needed on every single boot.
         */
        //    (favicon.svg comes in via `includeAssets` above.)
        globPatterns: ["**/*.{js,css,html,woff2}", "assets/manifest.json"],
        // Belt and braces: the mushaf corpus must never enter the precache —
        // 604 pages × ~160 KB would make the install download the whole book.
        globIgnores: ["assets/pages/**"],
        navigateFallback: "index.html",
        // The design pages the build stages under /docs/ (scripts/stage-docs.mjs)
        // are real documents, not app routes: a reader with the app installed
        // must get the page, not the shell. They are not in the precache either
        // — the glob above runs before they are copied in.
        navigateFallbackDenylist: [/\/docs\//],
        cleanupOutdatedCaches: true,
        // Fill the offline cache from the *first* visit rather than the second:
        // without claiming, the tab that ran the install stays uncontrolled, so
        // every page and shard it fetches bypasses the SW entirely. Claiming is
        // not skipWaiting — updates still wait for the `prompt` flow.
        clientsClaim: true,
        runtimeCaching: [
          {
            /*
             * 2. MUSHAF PAGES → CacheFirst, LRU-capped, no expiry.
             *    ~160 KB each and **immutable** by cross-loop rule: a page's
             *    bytes never change, and a different print is a different
             *    edition at a different path. So revalidation could only ever
             *    cost a round trip and confirm what we have — CacheFirst is
             *    both the fastest and the most offline-honest choice.
             *    No maxAgeSeconds deliberately: a time-expired page is a page
             *    that vanishes offline, which is precisely the failure this
             *    cache exists to prevent. The bound is entry count, and it is
             *    wider than the DOM budget (PLAN §4: current + adjacent
             *    mounted, LRU ~6) — DOM nodes are expensive, cached bytes are
             *    not, so keeping a juz-ish trail of visited pages costs ~5 MB
             *    and saves every back-hop a download.
             *
             *    The `X-Hifth-Pin` clause says what this cache is *for*: what a
             *    reader opened. A pin is filed by the app, in its own cache,
             *    with its own lifetime — so it has no business here, and
             *    storing it anyway spent 21 of these 32 entries on copies of
             *    files the pack already answers, throwing away most of the
             *    trail as the price of keeping a juz. The literal is duplicated
             *    from `PIN_HEADER` in src/packs.ts; a matcher is stringified
             *    into sw.js, so an import would arrive here as `undefined`.
             *    e2e/offline.spec.ts fails if the two ever drift.
             */
            urlPattern: ({ url, request }) =>
              url.pathname.includes("/assets/pages/") && !request.headers.has("X-Hifth-Pin"),
            handler: "CacheFirst",
            options: {
              cacheName: "hifth-pages",
              expiration: { maxEntries: 32, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            /*
             * 3. ETL DATA SHARDS → StaleWhileRevalidate.
             *    Adjacency, roots, skins: single-digit KB each, at stable
             *    paths, and — unlike the pages — they *do* change, because a
             *    corrected edge or a re-run ETL ships new bytes to the same
             *    URL. The data is scripture-adjacent (PLAN §6), so serving a
             *    stale shard forever is not acceptable, and blocking a hop on
             *    the network is not either. SWR gives the instant offline read
             *    and picks up the correction on the next visit.
             *    Matching by extension rather than by directory keeps this rule
             *    true for shard families that land later (skins, tajweed) with
             *    no config change.
             *
             *    Same `X-Hifth-Pin` clause as the pages route, for the same
             *    reason rather than for the same cost: this cache's 400-entry
             *    cap means a duplicated shard evicts nothing. But it is still a
             *    copy of bytes the pack already answers, and a rule with an
             *    exception reads worse than a rule.
             */
            urlPattern: ({ url, request }) =>
              url.pathname.includes("/assets/") &&
              url.pathname.endsWith(".json") &&
              !request.headers.has("X-Hifth-Pin"),
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "hifth-data",
              // 114 adjacency + 114 root-ayah + 32 root buckets + skins, with
              // room to grow; the whole set is well under a megabyte.
              expiration: { maxEntries: 400, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  // Each server keeps one fixed port from the hubs port plan
  // (~/Workspace/git/hubs/design.md, "Port plan"): Vite's own 5173 and 4173 are
  // the defaults every other Vite repo here starts on too, so two apps clashed.
  // `strictPort` makes a taken port a loud failure instead of a quiet move to
  // the next one, which the hubs router would not find. The browser tests and
  // `make phone` pass their own `--port` / `--host`, which win over these.
  server: { port: 7122, strictPort: true, host: "127.0.0.1" },
  preview: { port: 7123, strictPort: true },
  build: {
    target: "es2022",
    sourcemap: true,
    // Terser, two passes, rather than Vite's default (esbuild). Measured
    // 2026-11-13: the shipped scripts went from 209.5 to 195.9 KB gz and the
    // start-up download from 172.7 to 163.0, for about the same build time.
    // Nothing in the app reads a function's or class's own name, which is the
    // one thing terser's renaming could change. See trims.md, "Trimmed 2026-11-13 (2)".
    minify: "terser",
    terserOptions: { compress: { passes: 2 }, ecma: 2020 },
    // No stand-in for browsers that cannot preload a module. Every browser the
    // app is built for preloads on its own: the iPad and iPhone app needs
    // iOS 17 and the Mac app macOS 14, both Safari 17, which added it; Firefox
    // and Chrome have had it for years. The stand-in shipped in the start-up
    // script anyway. A browser without it still loads every file, just without
    // the head start. See trims.md, "Trimmed 2026-11-19".
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        // Fold a tiny shared file (the plural helper every language file
        // uses) into one that is always loaded first, rather than ship it on
        // its own: each separate file is a round trip before the first paint.
        // `preloadReaderLanguage` refuses the build if one slips through.
        // 1024, not 2048 (2026-11-17, launch item 24): at 2048 the update
        // watcher (pwa-update.ts), loaded only once the offline worker is up,
        // was folded back into the start-up script, 0.3 KB gz of it.
        experimentalMinChunkSize: 1024,
      },
    },
  },
});
