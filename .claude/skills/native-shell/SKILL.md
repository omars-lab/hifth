---
name: native-shell
description: Build, run, deep-link and screenshot hifth's native shell from the command line: use when asked to run the app in an iPad simulator or on the Mac, open it at a hifth:// route or with a launch env var, capture a screenshot of the shell, install on a plugged-in iPad, run the XCUITest smoke tests (including on the owner's iPadOS 18.5), or when the app crashes and the cause may be in how the shell starts. Not for the web dev server (use run-app); for pulling and reading a crash file, use crash-logs.
---

# The native shell, from the command line

`native/` is a thin SwiftUI app that hosts the web build in a web view. One source folder
(`native/Hifth/`), two app targets — `Hifth-iOS` (iPad first) and `Hifth-macOS` — generated
by XcodeGen from `native/project.yml`. Xcode 26.6. Every job below is a `make app-*` target
from `native/Makefile.native`; `make help` lists them. Never edit `native/Hifth.xcodeproj`
by hand: `make app-generate` rewrites it.

## Short version

| job | command |
|---|---|
| put the web build in the app (do this first) | `make app-web` (pitch, private) · `make app-web FLAVOUR=public` |
| run on the Mac | `make app-run-mac ROUTE=/hafs-kfqc/2:255` |
| run in the iPad simulator | `make app-run-ipad ROUTE=/hafs-kfqc/p45` |
| turn a running app to a route | `make app-open ROUTE=/hafs-kfqc/2:255 TARGET=ipad` (or `TARGET=mac`) |
| screenshot the page | `make app-shot ROUTE='/hafs-kfqc/p45?field=dark' TARGET=ipad` → `native/shots/` |
| what the page can see inside the shell | `make app-probe` (Mac) · `make app-probe TARGET=ipad ROUTE=… EVAL='js'` · on its side: add `SIDEWAYS=1` · a picture of the page as the question left it: add `PROBE_SHOT=file.png` |
| a picture of each of many routes, upright or sideways | `make app-walk ROUTES='/hafs-kfqc/2:48?open=lookalikes /hafs-kfqc/p45' SIDEWAYS=1` → `native/shots/walk/side/` (upright runs go to `walk/upright/`) |
| the iPad app in a window that shares the screen (iPadOS 26's windows, half the screen, Slide Over), a picture per step | `make app-shared-screen LOOK='shrink menu label:Left menu label:Enter_Slide_Over' [LOCALE=ar] [SIDEWAYS=1]` |
| walk the app held sideways, by eye | see "Walking the app in the simulator" below |
| tests, fast | `make app-unit-test` (route, bundle paths, bridge; built for the Mac, seconds) and `make app-unit-test-ipad` (the same tests inside the iPad app in the simulator, seconds once built; the only run that compiles the code only the iPad and iPhone have). A test of iPad-only code goes in `native/HifthTests/IPadOnlyTests.swift`, inside `#if os(iOS)`. A push that changes anything under `native/` runs both first (`make app-tests-before-push`), the Mac run then the iPad run, and reads the result from the groups that ran; then a third run, `make app-press-test`, presses Share and Save in the iPad app and finds Apple's share and save windows (two click-through tests, about 40 seconds; the push first puts this branch's public web build in the app with `make app-web FLAVOUR=public NO_TAJWEED=1`, so the app's copy is the public build afterwards; by hand the run needs that copy and refuses the pitch build) |
| tests, full | `make app-test` (unit tests + the iPad simulator smoke) |
| one simulator test | `make app-test ONLY=SmokeTests/testLandscapeOpensTheBookFullSize` |
| the page's corner tests, by a finger | `make app-test ONLY=GestureTests` (about 2 minutes; the push runs them with Share and Save, and on any change to `apps/web/src/` too). A sideways test that comes out upright means the simulator is stuck: restart it (`xcrun simctl shutdown`, then `boot`) |
| Apple's accessibility check, iPad | `make app-test ONLY=AccessibilityAuditTests` (see "Apple's accessibility check" below) |
| Mac smoke | `make app-test-mac-ui` (needs Accessibility permission, see below) |
| console output | `make app-logs` · `make app-run-mac-stdout` |
| tests on the owner's iPad's iOS (18.5) | `make app-test IPAD="Hifth iPad 18.5" ONLY=SmokeTests/<test>` |
| **put a new build on the owner's iPad** | `make app-release-ipad DEVICE=<name>`: the checks, the install, then the app opened and watched; fails on a new crash report |
| the app closed on a device | "Crashes" below, and the `crash-logs` skill |
| start over | `make app-clean` |

Without `make app-web` the app boots to a page that says "No web build in this app". The
pitch flavour carries the private Study Quran commentary and must never reach the public
site; `FLAVOUR=public` copies the build without `assets/private` and refuses if any got in.

**A build for the App Store is the public build, always.** `make app-archive` stops at once
unless the web build in the app says it is the public one (`make app-store-flavour` is that
check alone), and checks the built release app again before anything is packed. So for a store
build, run `make app-web FLAVOUR=public` first. Builds for the owner's own iPad
(`make app-release-ipad`, `make app-device-install`) take either build, and the install says
which one it is putting on. Since 2026-12-23 a push that changes the app's code leaves the
public build in the app's folder, so before a pitch walk run `make app-web FLAVOUR=pitch`. The version, the
build number and the rest of a store release are the `release-app` skill.

## Routes: the one deep-link language

The web app's hash **is** the route: `#/<edition>/<target>?k=v`, e.g. `/hafs-kfqc/2:255`,
`/hafs-kfqc/p45?field=dark`, `/hafs-kfqc/2:47-48`. `hifth://` links carry it verbatim, in
any shape people paste (`hifth:///hafs-kfqc/2:255`, `hifth://hafs-kfqc/p45`,
`hifth://open/#/hafs-kfqc/2:255`). The shell only checks the shape
(`native/Hifth/Route/Route.swift`); the web router decides what it means.

Four doors, all ending in the same hash:

- `hifth://…` URL — while running (`.onOpenURL`) or to launch.
- `https://hifth.app/read/#/hafs-kfqc/2:255` — a tapped link on the iPad or iPhone, once the
  site's file at `/.well-known/apple-app-site-association` is live (launch item ⑨). The app
  takes only the reader's addresses on exactly `hifth.app`; the site's file claims the same
  ones, written by the deploy-site skill's `app-links.mjs`. Add a mus'haf to the app's shipped
  list and to that file's list together; a test holds the two.

A plain link (the first two doors) goes through `Route.destination`, not `Route.parse`. It
opens its place; a mus'haf the app does not ship opens the same place in the one it does, as
the site does; a place the app cannot read goes on as the fixed `Route.unplaced` (`#/nowhere`),
and the web app answers that with one line saying the link does not point to a page or verse.
A link naming no place (`hifth://open`, the reader with nothing after it) only opens the app.
`Route.parse` stays strict, because an x-callback-url request must say *why* it was refused.
Tests: `RouteTests` (`destination…`) and `ShellCallbackTests` (`unplacedLinkHandedOn`).
- `HIFTH_ROUTE=/hafs-kfqc/p45` env var — what the Makefile uses.
- `--route=/hafs-kfqc/p45` launch argument — what XCUITest uses.

**Another app can ask and hear back** through x-callback-url:
`hifth://x-callback-url/open?verse=2:255&words=3-7&mode=note&x-success=…&x-error=…` turns
the page and opens the caller's address with `route` and the public `url` once it is
showing; `…/current?x-success=…` answers with what is on screen. `page=`, `verse=`,
`surah=` (its context), `words=`, `edition=`, `mode=` (the tool in hand), `open=`
(`commentary`, `context`, or any app panel), `view=`, or a whole `route=`. Errors come back
as `errorCode` + `errorMessage`. Only a shipped mus'haf opens (`Route.editions`, `hafs-kfqc`
today); an unknown or unshipped `edition=` is refused with the shipped ids named. The contract
is `docs/design/app-url-scheme.openapi.json` (rendered by `make app-links-doc`, which builds core
first and inlines `packages/core/dist/link-builder.js` as the page's live link builder;
`make app-links-ui` opens the same JSON in Swagger UI on :4175); the parser is
`native/Hifth/Route/XCallback.swift`, the answering is in `ShellModel`.

Cold start puts the route into the first URL's fragment, so there is no race. A route that
arrives while running is queued until the page says `ready`, then applied. Quote any route
with `?` or `&` on the make line.

**The shell asks the page for three things: to go to an address, a page turn and a pencil
gesture.** Going to an address is the oldest: a link opened from outside the app sets the page's
own address (`location.hash`, in `native/Hifth/Web/ShellModel.swift`). The Mac's Page
menu (Next Page ⌘←, Previous Page ⌘→) calls `ShellModel.stepPage`, which runs the page's own
turn lent under `window.__HIFTH_PAGE__` (`exposeToShell` in `apps/web/src/native-bridge.ts`,
in-shell only). On the iPad, a double-tap or squeeze of the pencil goes the same way:
`ShellModel.pencil` in `native/Hifth/Web/Pencil.swift` hands the page the gesture, the reader's
own choice from the iPad's pencil settings and where the tip hovered, and
`apps/web/src/pencil.ts` decides what it does.
It cannot send a key: the web app drops any key held with ⌘, ctrl or alt on purpose. A press
before `ready` is dropped. Everything the shell runs in the page goes through `model.runScript`,
which the unit tests replace with a collector (`ShellMenuTests.swift`). After changing the web
side, `make app-web` before `make app-run-mac`, or the shell runs a bundle without the hook.

**Automation uses the env var, not `simctl openurl`.** `openurl` shows a "open in Hifth?"
alert every time on the iOS 18.5 simulator (not once per install, as it was thought), and
nothing answers it; the env vars (`SIMCTL_CHILD_HIFTH_ROUTE`, or `SIMCTL_CHILD_HIFTH_LINKS` for a
list of `hifth:` links opened in order) do not. `make app-open`
is for a human turning a running app, not for scripts. `simctl launch` on an already-running
app ignores the env, so the Makefile terminates first — do the same if you script it by hand.

Dark: `APPEARANCE=dark` only colours native chrome. The desk colour is the web app's
`?field=dark` route parameter; there is no system-appearance switch in the web app.

## iPad simulator

- Default device: `iPad Pro 13-inch (M5)` on iOS 26.5. Override with `IPAD='iPad Air 13-inch (M4)'`.
  `native/scripts/simulator-udid.sh "<name>"` prints the UDID (empty means no such device);
  `xcrun simctl list devices available | grep iPad` shows what exists.
- What `make app-run-ipad` does, in order: `xcrun simctl bootstatus <udid> -b` (waits for
  boot; a fixed sleep races), `open -a Simulator`, `xcrun simctl install <udid> <app>`,
  `xcrun simctl terminate <udid> com.bytesofpurpose.hifth`, then `simctl launch` with the
  `SIMCTL_CHILD_*` env. Simulator builds pass `CODE_SIGNING_ALLOWED=NO`.
- The built app is `native/build/Build/Products/Debug-iphonesimulator/Hifth.app`. If in doubt
  ask Xcode: `xcodebuild -project native/Hifth.xcodeproj -derivedDataPath native/build -scheme Hifth-iOS -sdk iphonesimulator -showBuildSettings | grep -E 'TARGET_BUILD_DIR|FULL_PRODUCT_NAME'`.
- `make app-shot` photographs the page itself (headless, no Screen Recording permission);
  for the whole simulator screen including chrome use `xcrun simctl io <udid> screenshot out.png`.

## Mac

- Ad-hoc signed (`CODE_SIGN_IDENTITY "-"` in `project.yml`); the window opens at 1280×860 so
  the web app's 1024×740 desktop layout is met; the web view is inspectable from Safari's
  Develop menu.
- `make app-run-mac` registers the build with Launch Services (`lsregister -f`) before
  opening, so `open "hifth:///hafs-kfqc/2:255"` lands on this copy, not an older one.
- **Never run the binary inside the app directly** (`…/Hifth.app/Contents/MacOS/Hifth`): started
  that way a SwiftUI app runs with no window at all, so the page is 0×0 and hidden and its
  picture is an empty file (native-shell.md ⑪). Start it through macOS's launcher with the
  settings passed as `--env`, the way `app-shot TARGET=mac`, `app-probe` and
  `app-run-mac-stdout` do:
  `open -n -g -F -W --stdout native/build/mac-stdout.log --env HIFTH_ROUTE=/hafs-kfqc/p45 native/build/Build/Products/Debug/Hifth.app`
  (`-g` keeps it behind your windows, so the page reports itself hidden, but it is drawn at
  full size and its picture is right).
- **Two Mac builds.** Debug (the default) is the everyday app: no sandbox, the real app id,
  the owner's saved notes. `CONFIG=Release` builds the sandboxed copy the Mac store needs
  (launch item ⑧), under the id `com.bytesofpurpose.hifth.release`, so it has its own data
  folder at `~/Library/Containers/com.bytesofpurpose.hifth.release/` that may be emptied for
  a true first open. Never empty the Debug app's folder. A sandboxed app may write only
  inside that folder, so `app-shot` and `app-probe PROBE_SHOT=` write the picture there and
  copy it out. The store's permissions are in `Hifth-macOS-Store.entitlements`: the sandbox,
  the network, files the reader picks, and Sign in with Apple (since 2026-11-18). The laptop's
  Release copy uses `Hifth-macOS-Laptop.entitlements`, which has the first three only.
- Trackpad pinch reaches the web app as gesture events; that only works because
  `allowsMagnification` stays off (see the `web-shell-bridge` skill).

## Screenshots and the probe

`make app-shot` sets `HIFTH_SNAPSHOT_PATH`: after `ready`, the app waits
`HIFTH_SNAPSHOT_DELAY_MS` (default 1500), writes a PNG of the page, and exits. File name is
derived from the route: `/hafs-kfqc/p45?field=dark` on iPad → `native/shots/ipad-hafs-kfqc_p45_field-dark.png`
(plus `-dark` when `APPEARANCE=dark`). Read the PNG before reasoning from source.

`make app-probe` sets `HIFTH_PROBE=1`: after `ready` the app prints one JSON line of what the
page can see (origin, secure context, `caches`, service worker, `navigator.share`, clipboard,
storage, the native marker, viewport, touch points, user agent) and exits. Run it first when
something works in Safari and not in the shell.

On its side, `make app-probe TARGET=ipad SIDEWAYS=1 ROUTE=… EVALFILE=…` runs the same probe on the
open book. The app cannot turn itself (the system refuses an iPad app that may share the screen),
so a UI test turns the simulator, starts the app with the probe and reads the answer from
`native/shots/probe-side.json`; it fails if the page was not wider than tall. It restarts the
simulator first and takes about a minute plus the question's own time; give a long question
`PROBE_TIMEOUT_S=…` (180 by default). Why it is built this way:
`docs/issues/ipad-app-cannot-turn-itself.md`.

To see the page as the question left it, add `PROBE_SHOT=<file>.png`: the app photographs its own
page after the question answers and before it quits, upright, on its side and on the Mac. A
screenshot of the simulator taken afterwards shows only the home screen, since the app has
already gone. Keep the file in scratch when the page may show a note.

To turn the iPad while a question is still watching, add `TURNS=12,24` (seconds after the app
starts, rising, an even count, so the walk ends on its side): the UI test turns it upright at the
first, back on its side at the second, and so on. Only the sideways probe can turn the iPad, so
`TURNS` without `TARGET=ipad SIDEWAYS=1` is refused. A question that waits for the turns — the
walk-app skill's `hand-turn-walk.js` — reads the page after each one; give it a
`PROBE_TIMEOUT_S` past the last turn.

## Walking the app in the simulator

The browsers Playwright drives are not the iPad's own WebKit. A layout can be right in every
Playwright project and wrong in the app: held sideways, the app once drew the two pages
28 points wide in the middle of an empty desk, while Playwright's WebKit at the same size drew
them full height (2026-10-08). So a walk of the pitch on an iPad is done **in the app**, in
this order:

```mermaid
flowchart LR
  A["make app-web FLAVOUR=pitch"] --> B["launch at a verse"]
  B --> C["turn it, look"]
  C --> D["measure from inside"]
  D --> E["a failing simulator test"]
  E --> F["fix, make app-web, test passes"]
```

1. **Rebuild the bundle** after any web change: `make app-web FLAVOUR=pitch`. The app runs the
   copy in `native/WebBundle/`, not the dev server.
2. **Launch at a verse.** `make app-run-ipad ROUTE=/hafs-kfqc/35:44`, or by hand:
   `xcrun simctl terminate <udid> com.bytesofpurpose.hifth`, then
   `SIMCTL_CHILD_HIFTH_ROUTE=/hafs-kfqc/35:44 xcrun simctl launch <udid> com.bytesofpurpose.hifth`.
3. **Turn it and look.** In a test, `XCUIDevice.shared.orientation = .landscapeLeft` turns the
   simulator without touching anything else. By hand, Cmd+→ in the Simulator window:
   `osascript -e 'tell application "Simulator" to activate' -e 'delay 0.5' -e 'tell application "System Events" to key code 124 using command down'`
   — this pulls the Simulator to the front, so check `osascript -e 'tell application "System Events" to get name of first process whose frontmost is true'`
   says `Simulator` before you trust it; if the owner is working in another window the key
   lands there. Then `xcrun simctl io <udid> screenshot out.png`: the file is always in the
   device's upright frame, so a sideways screen comes out turned; `sips -r 270 out.png` (or
   `-r 90`, depending on which way it was turned) stands it up. Shrink before reading:
   `sips -Z 1200 out.png`.
   For many routes at once, `make app-walk ROUTES='/hafs-kfqc/2:255?open=commentary /hafs-kfqc/p45'`
   (add `SIDEWAYS=1` to turn it) runs `WalkTests` in the simulator: it opens each route, waits
   for the page, and keeps the web view's own picture, upright, as
   `native/shots/walk/side/side-1-hafs-kfqc_2-255_open-commentary.png`. It turns the simulator
   from inside the test, so it never steals the keyboard from whatever window the owner is in.
   **The simulator sometimes gets stuck upright** (its home screen will not turn either), so a
   sideways walk restarts it before it starts, about 20 seconds. The sideways smoke tests in
   `make app-test` do not; if one fails with "asked for sideways, got an upright picture",
   `xcrun simctl shutdown <udid>`, then `xcrun simctl boot <udid>`, and run it again. Before that
   check existed, a stuck simulator made every sideways picture and both sideways smoke tests pass
   on an upright iPad (2026-10-08).
   `native/scripts/name-attachments.mjs` gives the pictures those names; Xcode writes them out
   under random ids.
4. **Measure from inside the page.** `make app-probe TARGET=ipad ROUTE=/hafs-kfqc/p45 EVAL='JSON.stringify(document.querySelector("[data-testid=page-book]")?.getBoundingClientRect())' DELAY_MS=3000`
   launches the app, waits, runs the expression in the page and prints it with the usual probe
   fields (viewport, screen, orientation). Keep longer expressions in a file and pass
   `EVALFILE=probe.js`: the file reaches the page as written, any quote and any `$` in it
   (a `$` in a `$(cat …)` handed to `EVAL` was read by make and dropped, so `/^Close$/` ran as
   `/^Close`). This is what found the 14-point leaves: a number, where a picture
   only said "small". To press something and read what changed, answer with a promise that
   waits for the redraw; the probe waits for it:
   `EVAL='new Promise(done => { document.querySelector("button").click(); setTimeout(() => done(document.title), 600); })'`.
   Use double quotes inside a typed `EVAL`: the Makefile wraps it in single ones.
   To close the note the pitch opens first, send Escape **to the note**, not the document
   (its key handler is on the note itself):
   `document.querySelector("[role=dialog]").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`.
5. **Pin it with a simulator test** in `native/HifthUITests/SmokeTests.swift`, watched failing
   first: `make app-test ONLY=SmokeTests/<name>`. For anything drawn sideways, measure the web
   view's own picture (`app.webViews.firstMatch.screenshot()`), redrawn upright with
   `UIGraphicsImageRenderer`: the whole-screen capture of a turned simulator comes back as a
   portrait frame with the picture shifted and a black band, and a pixel check on it passes or
   fails for the wrong reason. Attach that upright picture, not `app.screenshot()`, so the
   result bundle shows what was measured.
6. Add the fault to the walk-app checklist (`.claude/skills/walk-app/checklist.md`) under
   "The Mac and iPad apps", with its issue id and the test.

## A plugged-in iPad

A device that is not registered with Apple yet goes through the add-device skill first
(`make app-devices`, ask the owner, `make app-device-register`): it takes one of Apple's
100 yearly slots for its kind, and the install stops if the device is missing.

```
xcrun devicectl list devices                      # the device name
make app-release-ipad DEVICE='<name>'              # the way to put a build on the owner's iPad
make app-device-install DEVICE='<name>' ROUTE=/hafs-kfqc/p45   # install only, no checks
```

**Use `app-release-ipad` for anything the owner will hold.** It runs the unit tests and the
verse-touch test on the "Hifth iPad 18.5" simulator (the iPad's own OS), then builds and
installs, then opens the app with its output saved to `native/build/release-console.log` and
watches it for `WATCH` seconds (60). It fails if the app closes by itself, prints an error
nobody caught, or leaves a new crash report (it reads them with the crash-logs skill's
`pull-crashes.mjs`). The watch catches a crash on opening; a crash that needs a touch is what
the simulator test before it is for. `native/scripts/release-watch.mjs` does the watching,
tested in `scripts/native-release-watch.test.mjs`.

The target builds for a real device (which needs a signing team), installs with `devicectl`
and launches at the route. `TEAM` is read from the one "Apple Development" identity in the
keychain; pass `TEAM=<id>` if there is more than one. A free team signs for 7 days and cannot
send to TestFlight. The paid team's number is read from this laptop's signing setup by `native/scripts/signing-team.sh` (since 2026-11-08; the app-setup skill
holds every ID); its installs last a year.

`devicectl` passes env vars through a `DEVICECTL_CHILD_` prefix, the way `simctl` uses
`SIMCTL_CHILD_`, which is how the route reaches the app.

## The shell goldens

```
make app-web FLAVOUR=public   # the comparison is taken of the public build only; it refuses the pitch
make app-golden            # screenshot each route on the iPad simulator, one on an iPhone and one in the Mac app, diff against native/shots/baseline/
make app-golden-update     # after the owner has seen the diff: accept the current shots
```

The Mac's picture (`GOLDEN_MAC_ROUTES`, since 2026-12-23) opens the Mac app for a moment at a fixed
window size, in the light look and in English, and presses no key. Nothing runs `make app-golden`
by itself: on 2026-12-23 the four iPad and iPhone pictures were eleven weeks old and none matched.
Run it before a store build, and after any change to how the app looks.

The saved pictures are committed to a public repository, so they are taken of the public build:
a pitch picture of a verse with its note open carries The Study Quran's words in its pixels,
where no text check can see them. `app-golden` refuses to run on the pitch build. Rebuild the
pitch (`make app-web`) afterwards if you are walking the pitch.

Routes come from `GOLDEN_ROUTES` (iPad) and `GOLDEN_IPHONE_ROUTES` (iPhone, `IPHONE=` names
the simulator) in `native/Makefile.native`. A failing route leaves a diff
image in `native/shots/diff/`; look at it before updating. Same recipe as the web goldens:
show the diff, ask, then update. Never run this at the same time as `make app-test` — both
drive the one simulator.

## An x-callback request through the real operating system

```
make app-callback-check    # Mac: open hifth://x-callback-url/open?page=45&x-success=http://127.0.0.1:PORT/answer…
```

`native/scripts/callback-receiver.py` binds a free port and waits for one request;
`native/scripts/callback-check.sh` opens the built app, hands macOS the request, and reads the
answer the default browser fetched from the receiver. Two legs: a page answered on
`x-success` with `route=` and `url=`, and `page=0` answered on `x-error` with `bad-route`. It
opens one browser tab per leg, so it is not in pre-push; run it after touching the answering
code in `ShellModel` or the parser. Not for the simulator: `simctl openurl` stops at the
"Open in Hifth?" alert.

## The XCUITest smoke

`native/HifthUITests/SmokeTests.swift` launches the real app with `--route=…`, waits for the
shell's own mirror of the route — a 1×1 native label with accessibility id `hifth.route`
whose label is the hash — and attaches a screenshot (`.keepAlways`) named `verse-2-255`,
`page-45-dark`, `page-45-landscape` (iPad only). In-page behaviour is Playwright's job
(`apps/web/e2e/ipad.spec.ts`); these only prove the shell boots, takes a route, and shows it.

**A test switch that does something at start needs a twin that only sets things up.**
`HIFTH_WALK_CAPTURE_AT_START` also takes a capture at launch, so a test that only needed the
captures to land in a folder it can read had to wait for `HIFTH_WALK_CAPTURE_FOLDER`. Add the
set-up-only switch alongside any new "do X at start" switch from the outset.

Results land in `native/shots/ipad-smoke.xcresult` / `mac-smoke.xcresult` (the Makefile
deletes the old bundle first; an existing `-resultBundlePath` is an error in Xcode 26). To
look at what the test saw:

```
xcrun xcresulttool get test-results summary --path native/shots/ipad-smoke.xcresult
xcrun xcresulttool export attachments --path native/shots/ipad-smoke.xcresult --output-path native/shots/ipad-smoke-attachments
```

## Apple's accessibility check

`make app-test ONLY=AccessibilityAuditTests` runs the check Xcode's Accessibility Inspector
runs, on page 7 and on a page with verse 2:255 chosen, inside the iPad app. It finds what a
VoiceOver reader would trip on: a nameless picture, a target too small to touch, faint text.
It is the machine half of the screen-reader walk; listening stays on the by-hand list.

- **Rebuild the web copy first.** `ONLY=` skips the web build, so after a change to the web
  app run `make app-web FLAVOUR=public` before the check, or it tests the old copy (it did,
  2026-11-19: a whole run spent re-finding a fault already fixed).
- **One kind per call.** All kinds at once gives up on a full page with "Audit failed to
  complete in time" before it reports anything. The test loops over the kinds.
- **Reading a finding.** Each one prints an `ev=a11y_finding` line and is kept as a note on the
  run. The element type is a number: 43 is a picture, 48 is plain text, 9 is a button. Frames
  are in points (the shots are twice that). Export the notes with the `export attachments`
  line above; the shots show the page artwork, so they stay in the scratch folder, never a commit.
- **Why only here.** Desktop and phone browsers leave the page drawing out of their own
  accessibility tree, so axe and the aria snapshots in `share-a11y.spec.ts` never see what the
  iPad's reader announces. The page drawing's rings and lettering are hidden from readers in
  `apps/web/src/page-drawing-a11y.ts` for that reason (2026-11-19).
- **Plain text and pictures with no action** are not touch targets, so a "too small to touch"
  finding on one is noted, not failed. Anything a reader can tap must be a button.
- **Hidden is not gone on the iPad.** iPad WebKit still lists a slider's grip, and a drawn
  knob, through `visibility: hidden`, `aria-hidden` and `inert`. A control that must leave a
  reader's way takes `display: none` (keep its room with the parent's size so nothing moves).
  A nameless type-1 item with no id or value is the tell (2026-11-19: the page slider under a
  verse's tools). In React 18, `inert` needs a value (`inert: "true"`); a bare `inert=""` is
  dropped without a word, so test that the attribute is really on the page.
- **Compare two runs' finding lists before trusting "it passed before".** Count the
  `ev=a11y_finding` lines per kind in each log. A rule that excused a finding once can stop
  matching quietly (2026-11-19: the "not a touch target" excuse compared the wrong field, so
  every run failed on plain text).
- **Check the screen the reader gets.** Wait for the screen's own controls before auditing
  (the verse test waits for its Bookmark button); the address is set before they open.

## Adding a route shape: round-trip it

A new shape (say a range with a query) is pinned in three places, same change: a case in
`native/HifthTests/RouteTests.swift` (`hash(from:)` for the bare path, `parse` for each
`hifth://` spelling, and a line in `refuses` for the near-miss), the web e2e deep-link test
(`apps/web/e2e/deeplink.spec.ts`), and a smoke launch if the shell has to do anything new.
The round trip to assert: `Route.parse(URL("hifth://" + route))` equals `Route.hash(from: route)`.

A new x-callback parameter or action is pinned the same way: a case in
`native/HifthTests/XCallbackTests.swift`, a parameter (with its `enum` if it has one) and an
`x-examples` entry in `docs/design/app-url-scheme.openapi.json`, then `make app-links-doc`.
The Swift test runs every example through the parser and holds the enum lists to the shell's;
`packages/core/src/link-spec.test.ts` holds them to the web router; a name added in one place
only fails the other. A new key also goes in `packages/core/src/link-builder.ts`, the
JavaScript copy of the parser the contract page's builder runs: `link-builder.test.ts` runs the
same examples through it, so a rule changed in Swift and not there fails on the example. A new
edition goes in `Route.editions` and the contract's `Edition` schema (`x-editions`), with
`shipped` true only once its pages are in the build.

**A new action (beside `open`, `current`, `capture`…) goes in five places in the contract and
its copies:** its path, the error codes, an example, the example note that lists which actions
exist, and the web link builder. The examples run in both the Swift test and the web test, and
that is what catches a missed builder; keep both.

## Crashes

When the app closes by itself on a device, the steps to get and read the crash are the
`crash-logs` skill. In short:

- **Where the reports live.** On the iPad: Settings › Privacy & Security › Analytics &
  Improvements › Analytics Data. From the laptop:
  `xcrun devicectl device info files --device <device-id> --domain-type systemCrashLogs`, then
  `xcrun devicectl device copy from … --source <file>.ips`. The simulator's go to
  `~/Library/Logs/DiagnosticReports/` on the Mac.
- **The reason is often not in the report.** Apple leaves the exception's message out on
  purpose for some errors. Launch with the console attached and repeat the touch:
  `xcrun devicectl device process launch --console --terminate-existing --device <device-id> com.bytesofpurpose.hifth`.
  Or copy the device log right after the crash (`/usr/bin/log collect --device --last 30m`).
- **Never write a device's real id in the repo.** Use its name or `<device-id>`.

### The trap: building the web view too early

**Do not create the `WKWebView` (or any view that takes touches) before the app has finished
starting**: not in the `App` struct's stored properties, not in a model's `init` that runs at
app start. Build it when the screen first asks for it (`makeUIView`) or later.

Two outside reports show UIKit's touch code crashing with "Invalid parameter not satisfying:
targetNode" when a web view was built too early (Apple forum threads 61432 and 784931), and
both stopped when it was built later. Our app hit the same error on 2026-11-10, on iPadOS 18.5,
when a verse was touched; at that time `ShellModel.init` built the web view and `HifthApp` held
the model as state. **Building it lazily fixed it, checked on the owner's iPad the same day**;
`HifthTests/WebViewTimingTests.swift` keeps it that way, and the trail is in
`docs/issues/ipad-crash-on-verse-touch.md`. The research and the plan:
[docs/research/2026-11-10-ios-crash-troubleshooting.md](../../../docs/research/2026-11-10-ios-crash-troubleshooting.md).

### Test on the iPadOS the owner's iPad runs

The default test iPad (`iPad Pro 13-inch (M5)`) runs iOS 26.5. The owner's iPad runs **18.5**,
and the crash above slipped past every test partly because none ran on 18.5 (and none touched
a verse). A fault in iPadOS 18's touch code can pass every 26.5 test. Any change to how the shell starts, the web view, or touches also runs
on an 18.5 simulator:

```
make app-test IPAD="Hifth iPad 18.5" ONLY=SmokeTests/<test>
```

**Run page scripts only through `runPageScript`** (`native/Hifth/Web/PageScript.swift`). The
Swift form of WebKit's script call (`callAsyncJavaScript(...)` / `evaluateJavaScript(...)` with
a Swift result) pulls in a library (`libswiftWebKit`) that iPadOS 18 lacks. Then the app will
not start on the 18.5 simulator ("Library missing" in its crash report), and this command
waits forever after "no debugger version". That happened on 2026-11-10;
`scripts/native-no-swift-only-webkit.test.mjs` now refuses the Swift form. If a run hangs
there anyway, stop it and check `otool -L` on the built app for `libswiftWebKit`.

`IPAD=` is the simulator's name. `ONLY=` takes `SmokeTests/<test>`; the Makefile adds the
`HifthUITests-iOS/` part, so do not write it. If the simulator is missing, make it once:

```
xcrun simctl create "Hifth iPad 18.5" com.apple.CoreSimulator.SimDeviceType.iPad-Pro-11-inch-M4-8GB com.apple.CoreSimulator.SimRuntime.iOS-18-5
```

Only one test run at a time may drive a simulator; if another session has it booted and is
testing, wait. A pass on the simulator is a good sign, not proof: Pencil, squeeze and hover
exist only on the real iPad, so the last check is a finger (and the Pencil) on the device.

## Troubleshooting

| you see | cause | do |
|---|---|---|
| "No web build in this app" page | `native/WebBundle/` empty (gitignored) | `make app-web`, then build again |
| `make app-probe` ends "the probe never answered", or `make app-shot` ends "no screenshot after 30 s", and the app's screen is white with "not found: index.html" in the corner | the same: this working copy never had `make app-web` run in it (each working copy has its own `native/WebBundle/`). Neither command checks first, so each waits out its whole time limit | `make app-web FLAVOUR=public` (or the pitch), then run it again; `xcrun simctl io <iPad id> screenshot <file>` shows the screen when in doubt |
| Gatekeeper: app "is damaged and can't be opened" | an unsigned bundle the system had to launch (usually the UI test runner) | ad-hoc signing is already set for every Mac target in `project.yml`; `make app-clean` and rebuild; check with `codesign -dv native/build/Build/Products/Debug/Hifth.app` |
| "Timed out while enabling automation mode" | Mac XCUITest needs your terminal allowed under System Settings → Privacy & Security → Accessibility (and Automation) | grant it, rerun `make app-test-mac-ui`; `make app-test` skips the Mac UI test on purpose |
| old page after a rebuild on the simulator | stale install | `xcrun simctl uninstall <udid> com.bytesofpurpose.hifth`, then `make app-run-ipad` |
| "no simulator named …" | name not in `simctl list devices available` | pass `IPAD='<exact name>'`; boot with `xcrun simctl bootstatus <udid> -b` |
| new route ignored on `simctl launch` | app already running; launch ignores env | `xcrun simctl terminate <udid> com.bytesofpurpose.hifth` first |
| "open in Hifth?" alert in the simulator | `simctl openurl` | asked every time on iOS 18.5; scripts start the app with `HIFTH_LINKS` or `HIFTH_ROUTE` instead, and a question left on screen clears with a simulator restart |
| a UI test that opens a `hifth://` link waits on a screen that never comes | `XCUIDevice.shared.system.open` brings up the same "Open in Hifth?" prompt, on the Home Screen's side | tap the prompt's Open button if it shows up (`springboard.buttons["Open"]`), as `SmokeTests.swift` does |
| `make app-unit-test` ends "Executed 0 tests" | that last line is the old test runner's count; the newer suites report as `Suite "…" passed after` or `failed after` | grep for those lines, not the last one |
| words in a new native panel missing, though the UI test passes and finds them | on the iOS 26.5 iPad simulator, `.secondary` text inside a ScrollView over a `.regularMaterial` card is not drawn at all (2026-11-12) | use `Color.gray`, and look at a cropped picture of every new native panel, not only the test's pass |
| a link that opens the app loses its last part | iOS cuts such a link at 2,048 characters, silently (12 steps sent, 9 arrived) | any link built from long text gets a length cap and a test with a long made-up list, as `check-card.mjs` has |
| clang module errors from Homebrew paths | stale `CPATH` | the Makefile does `unexport CPATH`; if you call `xcodebuild` yourself, `unset CPATH` — or use `make app-test ONLY=…` instead of `xcodebuild -only-testing` |
| `-only-testing:HifthUITests/…` runs nothing | the iPad UI test target is `HifthUITests-iOS` | `make app-test ONLY=SmokeTests/<name>` adds the right prefix, and fails ("0 ran") when a name selects nothing instead of passing green |
| right in Playwright, wrong in the app | the iPad's own WebKit is not Playwright's | walk it in the simulator (above); `HIFTH_PITCH_BROWSER=webkit` runs the pitch e2e in Playwright's WebKit, which is closer but still not the app |
| build works, app dark but desk still light | `APPEARANCE` only colours chrome | use `ROUTE='…?field=dark'` |

## Scripts — when to use each

The make targets call these; they live in `native/scripts/` because the Makefile and several
skills share them.

| script | what it does | when to reach for it | command |
|---|---|---|---|
| `release-watch.mjs` | Opens the installed app on the iPad with its output saved, watches it, then checks for new crash reports. Waits up to 3 minutes for a locked iPad to be unlocked (the build is long enough for it to lock itself), then says "could not open"; says "closed by itself" for an early exit, and fails on an uncaught error or a new report | The last step of every release to the iPad | `make app-release-ipad DEVICE=<name>` |
| `profile-lasts.sh` | Reads the signing profile inside the built app and stops if it has under 30 days left, or if it does not list the plugged-in iPad (the iPad would refuse the app) | Run by every device install | `make app-device-install` |
| `profile-allows.sh` | Says whether a signing profile allows one permission (Sign in with Apple, the hifth.app links, iCloud), and whether it is a store or development profile, printing only its name and yes or no. A profile holds the team id in several places, so never print one whole. A "no" means the box is not ticked on the app's ID on Apple's site (Certificates, Identifiers & Profiles, Identifiers), or Xcode has not downloaded the profile again since. First run 2026-11-18: the Mac store, iPad store and iPad development profiles all allow Sign in with Apple | Before a store build that adds a permission; when Apple refuses a permission at signing | `make app-profile-allows` (`KEY=com.apple.developer.associated-domains` for another); tests: `node --test scripts/native-profile-allows.test.mjs` |
| `device-udid.mjs` | Turns a connected device's name into the hardware id the signing profile lists it by | Run by every device install, before the profile check | `node native/scripts/device-udid.mjs --device "<name>"` |
| `xcode-account.sh` | Says whether Xcode has an account signed in | Run by every device install | `sh native/scripts/xcode-account.sh` |
| `simulator-udid.sh` | Turns a simulator name into its id | Picking `IPAD="…"` for a test | used by the Makefile |

NOTICE: Reworked from rshankras/claude-code-apple-skills — `ios/run-simulator`,
`generators/deep-linking`, `testing/flow-walkthrough` (MIT, Ravi Shankar, 2025).
