import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { PageStopped } from "./components/PageStopped";
import { installFaultLog } from "./fault-log";
import { applyFieldToDocument, fieldFromHash } from "./field";
import { LangProvider, loadStrings } from "./i18n";
import { applyLangToDocument, detectLang } from "./lang";
import { installInputTiming } from "./input-timing";
import { refreshPacks } from "./packs";
import { initPwa } from "./pwa";
import "./styles/global.css";
// Global for the same reason: it dresses `:root`, which React does not render.
import "./styles/field.css";
import "./styles/highlight.css";
// Global, not a CSS module: its selectors target elements inside the mushaf SVG
// document, which React never renders (same reason as highlight.css).
import "./styles/tajweed.css";

// Before anything is drawn: a tap or a key finishes its work before the next one.
installInputTiming(window);

// Errors nothing else catches are kept in memory for a later report; they do
// not stop the page, so they get no screen (see fault-log.ts).
installFaultLog(window);

// Larger bars and panels (rough build, text-grow.ts), only in a build made with
// VITE_TEXT_GROW=1: the app has no room under its size cap for it until the
// chosen way gets a trim (backlog row text-grow-needs-a-trim).
if (import.meta.env.VITE_TEXT_GROW) {
  void import("./text-grow").then((m) => m.installTextGrow(window));
}

const root = document.getElementById("root");
if (!root) throw new Error("missing #root");

/*
 * The document's language, before the first paint.
 *
 * `index.html` ships `lang="ar" dir="rtl"`, which is right for the default and
 * wrong for a reader whose phone is in English — and doing this inside a React
 * effect would flip the whole document one frame after it is on screen. So it
 * happens here, synchronously, and the provider below only has to keep it true.
 */
const lang = detectLang();
applyLangToDocument(lang);

// The desk, for the same reason and one frame earlier than React could manage:
// a link that opens on a dark field must not flash a light one first. `App`
// takes ownership from here and keeps it true across hash changes.
applyFieldToDocument(fieldFromHash(window.location.hash));

/*
 * The interface text, before the first render. Each language is its own file
 * so a reader downloads only theirs; index.html has already asked for it (see
 * `preloadReaderLanguage` in vite.config.ts), so this wait is normally the tail
 * of a download already under way, not a new round trip. Rendering first and
 * swapping the words in later would flash the wrong language.
 *
 * A promise, not a top-level `await`: each language file uses a helper that
 * ships inside this script, so it imports this script back. Were this script
 * still paused on its own top-level wait, the two would wait on each other and
 * the page would never paint.
 */
void loadStrings(lang).then(() => {
  createRoot(root).render(
    <StrictMode>
      <LangProvider>
        {/* A part that throws while drawing shows the stopped screen, not a blank page. */}
        <PageStopped>
          <App />
        </PageStopped>
      </LangProvider>
    </StrictMode>,
  );
  initPwa();
  // A juz kept for offline use is brought up to this version's data files, once per version
  // (packs.ts says why). Two seconds in, so the first page has had its turn at the network.
  setTimeout(() => void refreshPacks(), 2_000);
});

/*
 * The on-device perf probe (`make phone-perf`), and nothing else, mounts here.
 *
 * `import.meta.env.VITE_PERF_PROBE` is substituted at build time, so in every
 * normal build this reads `if (undefined)` and Rollup drops both the branch and
 * the dynamic import behind it — the probe's bytes never enter the bundle, and
 * `gate:budget` confirms it. Build-time is the point: a URL parameter would let
 * anyone with a share link turn a measurement slab on over someone's mushaf.
 */
if (import.meta.env.VITE_PERF_PROBE) {
  void import("./perf/probe").then((m) => m.mountPerfProbe());
}

/*
 * The store-over-print dev overlay (`make dev-qul`), the same way and for the
 * same reason: a build-time constant, so the module and the store's words it
 * fetches never enter a public bundle — `gate:bundle-notext` reads dist/ for
 * any trace of it.
 */
if (import.meta.env.VITE_QUL_OVERLAY) {
  void import("./qul-diff/overlay").then((m) => m.mountQulOverlay());
}

/*
 * Tajweed colours on the letter, a rough build on three pages (`make
 * dev-tajweed-letters`), the same way: a build-time constant, so no normal
 * build carries the module. `e2e/tajweed-letters.spec.ts` reads the ordinary
 * build for any trace of it.
 */
if (import.meta.env.VITE_TAJWEED_LETTERS) {
  void import("./tajweed-letters/overlay").then((m) => m.mountTajweedLetters());
}
