import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";
// @ts-expect-error — a plain .mjs helper shared with the repo's scripts, untyped.
import { e2ePorts } from "../../scripts/lib/e2e-port.mjs";

// Mobile is the acceptance device (PLAN §8). Loop 0 runs the smoke tour on an
// iPhone and an Android viewport against the production build served locally.
//
// HIFTH_BASE_URL points the run at an already-served build instead of starting
// one (a server you are already watching, or one on another machine).
const externalBase = process.env.HIFTH_BASE_URL;

// The guide's screenshots (e2e/shots.spec.ts → docs/validation/shots/) are a
// documentation build, not a test. Their project only exists when `make shots`
// asks for it, so a plain `make e2e` can neither rewrite committed pictures as a
// side effect nor fail on the @probe half, which needs a VITE_PERF_PROBE build
// that an ordinary run does not have.
const shots = process.env.HIFTH_SHOTS === "1";

// The front page's pictures (e2e/landing-shots.spec.ts → apps/landing/shots/),
// made by `make landing-shots` for the same reason, and only from the plain
// build: the pitch build can show The Study Quran's text, and the front page is public.
const landingShots = process.env.HIFTH_LANDING_SHOTS === "1";

// The pitch build's own e2e (e2e/pitch.spec.ts). It is not in the ordinary
// suite for the same reason the pitch layer is not in the public bundle: the
// commentary sheet only exists when VITE_PITCH=1, and the notes it shows live
// in a gitignored file on one laptop. So `make pitch-e2e` sets this flag, which
// swaps the whole run for one chromium project that builds and serves the pitch
// bundle on its own port — nothing here can rebuild or reserve the public one.
const pitch = process.env.HIFTH_PITCH === "1";

// Each checkout serves on its own port, so two worktrees' runs cannot collide
// (scripts/lib/e2e-port.mjs). The main checkout keeps 4173 and 4273.
const ports = e2ePorts({ root: fileURLToPath(new URL("../..", import.meta.url)) });
const port = pitch ? ports.pitch : ports.app;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // One retry everywhere: WebKit occasionally needs a second attempt when the
  // machine is busy launching the other project's contexts (page-setup starves
  // past the timeout). A retry absorbs that infra flake without masking real
  // failures, which fail both attempts.
  retries: 1,
  // Cap parallelism: WebKit (iPhone) is heavy, and too many concurrent contexts
  // starve the browser on constrained machines/CI runners, timing out during
  // page setup. Two keeps the suite parallel but stable across both projects.
  workers: 2,
  // WebKit page setup under contention can exceed the 30s default; give tests
  // room so a slow-but-correct launch isn't scored as a failure.
  timeout: 60_000,
  // Playwright's own reporters, not a hand-rolled one. They are complementary to
  // this repo's validation reporting, and the split is worth stating because it
  // decides what must never be duplicated:
  //
  //   this report          → did the automated tier hold, and exactly where did
  //                          it break — trace, DOM snapshot, console, network,
  //                          and the three-way image diff for a golden failure.
  //   make validate/guide  → what a human still has to do, and what their
  //                          verdict tunes (docs/validation/ledger.json).
  //
  // The ledger points *at* a run; it never restates one. Read either with
  // `make report`; the /review-reports skill says which answers which question.
  //
  // `open: "never"` is load-bearing. The html reporter defaults to serving the
  // report on failure, which would hang `make e2e`, `make ci` and every agent
  // that runs them behind a web server nobody asked for.
  //
  // `github` in CI annotates the failing line in the PR diff. `list` stays
  // alongside it so the raw log is still readable.
  reporter: [
    process.env.CI ? (["github"] as const) : (["list"] as const),
    ["html", { open: "never" as const }],
    ["json", { outputFile: "test-results/results.json" }],
  ],
  use: {
    baseURL: externalBase ?? `http://localhost:${port}`,
    // Arabic is the suite's default because it is the app's, and because every
    // committed aria snapshot and golden image was recorded in it. Without this
    // the chrome's language would be the *runner's* locale: a laptop set to
    // en-US and a CI container set to C would disagree about what the header
    // says, and the snapshots would fail on one machine and pass on the other
    // for a reason nothing in the diff would explain. `lang.spec.ts` overrides
    // it per-file with `test.use({ locale: "en-US" })` — that is the one place
    // the other language is under test, and it should have to say so.
    locale: "ar",
    // The first attempt is not traced — `retries: 1` means a real failure always
    // gets a second, traced run, and tracing every passing test costs the whole
    // suite time for artifacts nobody opens.
    trace: "on-first-retry",
    // Cheap, and the difference between "toHaveText failed" and seeing the screen
    // it failed on. Image-comparison failures write their own diff triptych.
    screenshot: "only-on-failure",
  },
  // Golden images are geometry, and geometry is rasterized per platform — the
  // same build differs by a few anti-aliased pixels between macOS and Linux. The
  // path carries the platform so a run on another OS fails loudly for want of
  // baselines instead of diffing against the Mac's. Only the darwin set is
  // committed: the pre-push hook checks it on the Mac (the linux set, which the
  // GitHub e2e job used to check, was retired on 2026-09-27).
  snapshotPathTemplate: "{testDir}/__screenshots__/{platform}/{arg}{ext}",
  expect: {
    // Ten seconds, not Playwright's five, for an expectation to come true. The
    // first page of a test is drawn from its shard on a cold load, and when the
    // laptop is busy (other sessions, a local database copy) Firefox can take
    // longer than five: on 2026-12-02 three Firefox tests failed waiting for
    // page 7 that the failure picture shows fully drawn, in a 41-minute run.
    // Two specs had already raised it by hand to 20 s for the same wait. A real
    // fault still fails, five seconds later.
    timeout: 10_000,
    // Aria snapshots are text, not geometry — they must NOT inherit the golden
    // images' `{platform}` path. The accessibility tree is the same tree on
    // macOS and Linux; splitting it per platform would mean a label fixed on
    // one and left broken on the other, with both files green.
    //
    // `{projectName}` instead: iPhone and Pixel are different viewports, and a
    // control the chrome drops at a narrower width is exactly the kind of
    // regression this is here to catch. One tree per device, no platform axis.
    toMatchAriaSnapshot: {
      pathTemplate: "{testDir}/__aria__/{projectName}/{arg}{ext}",
    },
    toHaveScreenshot: {
      // Tolerance for anti-aliasing only: 0.5% of pixels, and a pixel must
      // differ meaningfully to count. A wash that moved, a clone that landed in
      // the wrong coordinate space, or a skin that shifted geometry are all
      // orders of magnitude larger than this.
      //
      // `threshold` is how far one pixel's colour must move to count, and 0.25
      // was blind to a wash changing *colour*: the dark single-verse mark and
      // the lighter passage wash differ mostly in hue, not brightness, so the
      // four passage shots passed with the wrong one for a month (2026-09-29,
      // the range-link fix). Measured on this Mac: at 0.05 every unchanged
      // shot still passes and only the four changed passage shots fail; at 0.1
      // they fail too, so 0.05 is not on the edge of the anti-aliasing noise.
      maxDiffPixelRatio: 0.005,
      threshold: 0.05,
      animations: "disabled",
      caret: "hide",
    },
  },
  projects: pitch
    ? [
        {
          // The pitch commentary project. Chromium at a spread width, no touch:
          // the note is a floating card here (not a phone bottom sheet), so it
          // can land on a leaf and the placement (Option D) is testable. It runs
          // pitch.spec.ts, against the pitch bundle the webServer builds, and
          // spoken-names.spec.ts, for the buttons only the pitch build shows.
          name: "pitch",
          testMatch: /(pitch|spoken-names)\.spec\.ts/,
          use: {
            // HIFTH_PITCH_BROWSER=webkit runs the same tests in the engine the
            // iPad and Mac apps are built on, for a fault only the app shows.
            browserName: process.env.HIFTH_PITCH_BROWSER === "webkit" ? "webkit" : "chromium",
            viewport: { width: 1440, height: 900 },
          },
        },
        {
          // The same suite in Firefox, the owner's own browser, on the screen
          // they read it on: a laptop. The phone and iPad tests stay out, since
          // Playwright cannot make Firefox a phone, and an iPad or a phone held
          // in the room is WebKit or Chromium anyway. Firefox broke the tajweed
          // key's web address in two where the other two did not.
          name: "pitch-firefox",
          testMatch: /pitch\.spec\.ts/,
          grepInvert: /phone|iPad/i,
          // No offline worker here: in Firefox a reload while it is installing now
          // and then waits on it, past a test's minute on a busy laptop (two
          // pushes, 2026-12-28 and 2027-01-01). These tests are about the notes,
          // and the Chromium project runs the same ones with the worker on. What
          // a reader meets is backlog row firefox-reload-waits-on-offline-worker.
          use: { browserName: "firefox", viewport: { width: 1440, height: 900 }, serviceWorkers: "block" },
        },
        {
          // The pitch demo, one test per step of the walk-app skill's
          // pitch-script.md. Kept apart from the push check on purpose: these
          // were written before the fixes, and a step that fails is a fault on
          // the demo path still to fix, not a broken push. `make pitch-script`
          // runs it and prints how many steps pass. WebKit, the iPad's engine,
          // unless HIFTH_PITCH_BROWSER says otherwise; the spec sets the size.
          name: "pitch-script",
          testMatch: /pitch-script\.spec\.ts/,
          use: {
            browserName: (process.env.HIFTH_PITCH_BROWSER as "chromium" | "webkit" | undefined) ?? "webkit",
          },
        },
      ]
    : landingShots
    ? [
        {
          // Each test sets its own screen (a laptop, a phone, an iPad); `isMobile`
          // stays off, as in `shots`, so a crop lands where it was measured.
          name: "landing-shots",
          testMatch: /landing-shots\.spec\.ts/,
          use: { browserName: "chromium", deviceScaleFactor: 2 },
        },
      ]
    : shots
    ? [
        {
          // A picture in a phone runbook should have been taken on a phone, and
          // no baseline rides on it, so a device drift here changes the picture
          // and breaks nothing. Two deliberate departures from `golden`:
          //
          // `isMobile` is off. It turns on Chromium's meta-viewport emulation,
          // which reports a *layout* viewport separate from the visual one —
          // invisible to a golden run, which only ever photographs one SVG
          // element, and fatal here, where every clip is computed in page
          // coordinates and lands somewhere else. Touch stays on; it is what the
          // app branches on.
          //
          // 390×844, the same viewport the goldens use. It was 430 for six
          // loops for a bad reason that is now fixed: the header's intrinsic
          // width was a flat 430 CSS px, so at 390 the document was 40 px wider
          // than the viewport and every full-viewport shot came out as a mushaf
          // sliced down both edges — a real defect, but not something to
          // photograph, because a picture of it teaches the reader that a
          // half-cut page is the expected screen. The chrome now fits from 320
          // up (e2e/chrome-fit.spec.ts), so the runbook can be photographed on
          // the phone most readers are holding.
          name: "shots",
          // Only the guide's own file: landing-shots.spec.ts belongs to its own run.
          testMatch: /(?<!landing-)shots\.spec\.ts/,
          use: {
            browserName: "chromium",
            viewport: { width: 390, height: 844 },
            deviceScaleFactor: 2,
            hasTouch: true,
          },
        },
      ]
    : [
        {
          // The one non-phone project. Mobile is still the acceptance device
          // (PLAN §8) — this exists because the spread is the only layout in the
          // app that no phone project can reach, and a layout nothing runs is a
          // layout that rots.
          //
          // It runs `desktop.spec.ts` alone rather than joining the general
          // sweep, and that is a deliberate limit rather than an oversight: the
          // rest of the suite asserts against committed aria snapshots recorded
          // per project, so adding a third project to `testIgnore` would demand
          // a third `e2e/__aria__/` tree for trees that are not desktop's to
          // own. What is desktop-specific is asserted here; what is not is
          // already covered twice.
          //
          // 1440×900 is a MacBook Air, comfortably clear of the 1024×775
          // breakpoint on both axes — `desktop.spec.ts` resizes down from here
          // to test the boundary itself, so the project viewport only has to be
          // somewhere unambiguous.
          //
          // No `hasTouch`, no `isMobile`. The point of the project is to be the
          // device the app otherwise never sees: a pointer, a keyboard, and a
          // window whose height is a real constraint.
          name: "desktop",
          // `stage-fit` joins `desktop` here because the stage geometry it
          // asserts is not a phone claim, and the two phone projects are exactly
          // the viewports where the double centring is invisible: the host is
          // `width: min(100%, …)`, so it fills its layer and a horizontal
          // offset applied twice is applied to a slack of zero. At 1440 × 900
          // the slack is real. See `docs/design/page-turning.md` §7 ②.
          //
          // `detent-live` joins for a different reason: it drives the page-bar
          // decision page's option C — a juz marker that grows as the *pointer*
          // nears it — and a hover-near-without-dragging is a thing only a device
          // with a pointer has. The two phone projects `testIgnore` it below.
          //
          // `pagebar-detents` joins for the same pointer reason, one layer on:
          // it is that grown marker once option C graduated onto the *app* bar
          // over the real corpus, where a hover swells the real tick and a tap
          // turns the book to the juz. The growth is gated on a fine pointer, so
          // it too is a desktop-only claim.
          //
          // `pagebar-fisheye` is option B on the same bar: a hover spreads the
          // neighbourhood apart and names the page under the pointer. Same fine-
          // pointer gate, same reason a phone cannot make the gesture.
          // `notes`, `mistakes` and `sign-tools` are the note, mistake, harakat
          // and word tools, which live on the desktop-only tools bar. `crop`
          // runs here and on the phones: it is the one tool test for both. So does
          // `open-link`: a link that opens a panel is opened on both. `lazy-tools`
          // checks the sheets that load on first open stay out of the first script.
          // `wide-screen-later` checks the page-edge strips and pen homes come in
          // their own file, which a phone never asks for (it runs on the phones too).
          // `link-builder` drives the form on the app-links contract page, a
          // docs page the build stages beside the app.
          // `pen-colours` is the highlighter's colours, picked from the tools
          // bar; it runs on the phones too, from their own bar.
          // `card-foot` tells Chromium there is a home bar and checks a wide
          // screen's cards keep no room for it; the phones are not wide.
          testMatch: /(desktop|edge-peel|stage-fit|spread-fit|verse-card|tool-tips|detent-live|pagebar-detents|pagebar-fisheye|notes|mistakes|share-link-private|sign-tools|crop|open-link|lazy-tools|drive-video|drive-evalfile|drive-touch|drive-device|link-builder|pen-colours|pen-homes|mark-tools|tool-choice|verse-gestures|page-library|confusions|undo-redo|eraser|slider-arrows|recitation-keep|pencil|card-foot|spoken-names|drawer-tools|drawer-glow|left-off-look|full-screen-tools|reading-bars|bookmark-pull|word-stack|lookalikes-in-drawer|tool-help|settings-drawer|drawer-marks|pen-guide|record-days|app-pages|landing-pages|letter-lines|carry-marks|mistakes|share-menu-fresh|wide-screen-later|slider-back|new-layout|page-stopped|report-problem|account|axe-more)\.spec\.ts/,
          use: {
            browserName: "chromium",
            viewport: { width: 1440, height: 900 },
          },
        },
        {
          // The spread in Firefox. Only the layout check runs here: the leaf's
          // width comes from its height and the page's shape, and Firefox once
          // worked that out differently from Chrome — a third narrower, the
          // pages shrunk inside it or not drawn at all (2026-09-28). One small
          // file, so the whole desktop suite does not have to pass twice. Plus
          // `lazy-tools`: a sheet fetched on first open must open in Firefox too.
          // And `lookalike-compare-view`: nothing else moves a look-alike list in
          // Firefox, so an opened comparison has to bring itself into view.
          // And `tajweed-key`: Firefox broke the key's credit address in two.
          // And `highlight`: Firefox measured the page's block of words a ninth
          // too narrow, and every line's band stopped short of its first word
          // (2026-10-10, walking the live site).
          // And `slider-arrows`: Firefox drew the slider's two end arrows from
          // different fonts, one a third the size of the other (2026-10-12).
          // And `app-pages`: a page standing over the mushaf, down to the row of
          // page icons, is placed by a height the row and the page share.
          // And `pencil`: the rings at the pencil's tip are placed by script
          // and drawn with layered backgrounds, both worth a second engine.
          // And `page-stopped`: the card shown when the page throws while
          // drawing; Firefox is the owner's browser, so a blank page there counts.
          // And `report-problem`: the reader's own report and its mail link.
          // And `account`: the sign-in section, against a stand-in app.
          // And `axe-more`: the accessibility scans of the screens a computer
          // opens, so the owner's browser is scanned too.
          // And `open-link`: a link that opens a panel, and the line that says
          // a link points nowhere, which a reader meets from another app.
          name: "desktop-firefox",
          testMatch: /(pencil|spread-fit|verse-card|tool-tips|edge-peel|lazy-tools|lookalike-compare-view|tajweed-key|highlight|mark-tools|tool-choice|undo-redo|eraser|slider-arrows|word-stack|lookalikes-in-drawer|drawer-tools|tool-help|settings-drawer|drawer-marks|drawer-glow|left-off-look|full-screen-tools|reading-bars|bookmark-pull|pen-guide|record-days|app-pages|landing-pages|letter-lines|carry-marks|mistakes|share-menu-fresh|wide-screen-later|slider-back|new-layout|page-stopped|report-problem|account|open-link|axe-more|returning-reader)\.spec\.ts/,
          use: {
            browserName: "firefox",
            viewport: { width: 1440, height: 900 },
          },
        },
        {
          // A recitation played from a page's corner, in Firefox: the page going
          // along with it and the last verse lit at the end. Only that part of
          // the verse-gestures file, which is mostly touch; about 13 s
          // (2026-10-11, after the run's end had been seen in every other
          // browser but this one).
          name: "desktop-firefox-runs",
          testMatch: /verse-gestures\.spec\.ts/,
          grep: /holding the page's corners/,
          use: {
            browserName: "firefox",
            viewport: { width: 1440, height: 900 },
          },
        },
        {
          name: "iphone",
          use: { ...devices["iPhone 13"] },
          testIgnore: /(golden|ipad|returning-reader|shots|desktop|letter-lines|share-link-private|pen-homes|edge-peel|spread-fit|verse-card|tool-tips|detent-live|pagebar-detents|pagebar-fisheye|(?<!scoped-)notes|mistakes|undo-redo|eraser|sign-tools|lazy-tools|pitch|drive-video|drive-touch|drive-device|card-foot|word-stack|lookalikes-in-drawer|tool-help|settings-drawer|drawer-marks|drawer-glow|left-off-look|full-screen-tools|reading-bars|new-layout)\.spec\.ts/,
        },
        {
          name: "android",
          use: { ...devices["Pixel 7"] },
          // The carry runs on the iPhone (WebKit) already; Chromium has it on the desktop.
          testIgnore: /(golden|ipad|shots|desktop|letter-lines|share-link-private|pen-homes|edge-peel|spread-fit|verse-card|tool-tips|detent-live|pagebar-detents|pagebar-fisheye|(?<!scoped-)notes|mistakes|undo-redo|eraser|sign-tools|lazy-tools|pitch|drive-video|drive-touch|drive-device|card-foot|word-stack|lookalikes-in-drawer|tool-help|settings-drawer|drawer-marks|drawer-glow|left-off-look|full-screen-tools|reading-bars|carry-marks|new-layout)\.spec\.ts/,
        },
        {
          // The iPad, the same WebKit the native shell hosts (native/). One
          // project drives the app at iPad sizes both ways up; the shell's own
          // tests only prove the window opens at the right route.
          name: "ipad",
          testMatch: /ipad\.spec\.ts/,
          use: { ...devices["iPad Pro 11"] },
        },
        {
          name: "ipad-golden",
          testMatch: /ipad-golden\.spec\.ts/,
          // Scale 1: the picture is of the layout, and a 2× baseline of a
          // whole iPad screen is four times the bytes for the same answer.
          use: { ...devices["iPad Pro 11"], deviceScaleFactor: 1 },
        },
        {
          // The golden-image project. Its viewport is spelled out rather than
          // taken from `devices` on purpose: a Playwright upgrade that retunes a
          // device descriptor would silently invalidate every committed baseline.
          name: "golden",
          testMatch: /^(?!.*ipad).*golden\.spec\.ts/,
          use: {
            browserName: "chromium",
            viewport: { width: 390, height: 844 },
            deviceScaleFactor: 2,
            isMobile: true,
            hasTouch: true,
          },
        },
      ],
  ...(externalBase
    ? {}
    : {
        webServer: {
          // In pitch mode, build the private bundle to a gitignored dir and
          // serve it on its own port, so a pitch run never touches — or is
          // fooled by — whatever public build is sitting in dist/.
          command: pitch
            ? `VITE_PITCH=1 pnpm exec vite build --outDir dist/pitch && pnpm exec vite preview --outDir dist/pitch --port ${port} --strictPort`
            : `pnpm exec vite preview --port ${port} --strictPort`,
          url: `http://localhost:${port}`,
          // Never reuse, unless someone asks for it by name.
          //
          // `reuseExistingServer: !CI` looks like a local convenience and is
          // actually a way to test the wrong build. Whatever answers on 4173 is
          // adopted, and this repo routinely has something else there: another
          // agent's worktree serving *its* `dist/`, or `make phone-perf` serving
          // the throwaway probe build. It has already happened — a desktop run
          // silently exercised a different checkout, and passed.
          //
          // With `--strictPort`, refusing to reuse turns that into a loud
          // startup failure naming the port, which is the correct outcome: a
          // suite that cannot say which build it ran is not a suite. The cost is
          // ~1s per run.
          //
          // `HIFTH_REUSE_SERVER=1` is the escape hatch for iterating against a
          // `vite dev` you are already watching. It is opt-in on purpose — you
          // have to be holding the knowledge that makes it safe.
          reuseExistingServer: !process.env.CI && process.env.HIFTH_REUSE_SERVER === "1",
          timeout: 120_000,
        },
      }),
});
