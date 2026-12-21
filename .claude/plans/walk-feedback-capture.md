# Plan: keep what you saw while walking the app on your iPad

> **Built.** Slices 0 to 3 of this plan were built in November 2026 (backlog row `walk-feedback-capture`). What is left is the owner's own walk with the iPad. Kept as the record of how it was planned.

*Written 2026-11-11 for the owner's ask of that day: "how can we easily capture feedback from
the app when I walk? … a screenshot gallery of when I took a screenshot? … record the 5 s
before taking the screenshot? … only in our debug/dev build, and export/access these via cli /
programmatically".*

## The short version

1. **On your iPad, take a screenshot the normal way** (the two buttons, or the Pencil corner
   swipe). The app notices and keeps its own picture, plus where you were: page, verse, what
   was open, which settings, which build. A small banner offers "Add a note"; dictation works
   there. Ignore it and the capture is still kept.
2. **It also keeps the 5 seconds before**, as a short video, using Apple's own "keep the last
   few seconds" recording (up to 15 s). It also keeps a list of your last 10 seconds of taps,
   Pencil strokes and page moves, which costs nothing and survives if recording is refused.
3. **All of it lives only in the build installed from this laptop.** A release or TestFlight
   build contains none of it.
4. **On the laptop, `make walk-pull`** copies every capture off the iPad over the cable.
   **`make walk-gallery`** draws one page: captures in the order you took them, each with
   its picture, its video, your note and where you were. A plain list (`--json`) lets me read
   them the same way, so I turn each into a backlog row and a test.
5. **You can also see them on the iPad**, in the Files app under Hifth. There is no gallery
   inside the app.

**Build order:** first a half-day check on your iPad, of the three things nobody has tried
yet. Then the picture, the note, the pull and the gallery, which are useful on their own.
Then the 5-second video. Your walk never waits on the video.

## Context

The most important thing right now is your walk of the six pitch passages on the iPad
([docs/ipad-walk.md](../../docs/ipad-walk.md)). Today, what you see on that walk reaches me
only as words typed under "What you saw". There is no picture, no record of what you did just
before, and no record of where in the app you were. So a fault you meet once is hard for me
to find again, and the walk costs you more typing than it should. This plan makes reporting
a fault one screenshot.

**What exists today** (searched 2026-11-11):

- **The build on your iPad is already a debug build.** Every install from the laptop
  (`make app-release-ipad`) is one; the release build is not wired up yet. Swift's `DEBUG`
  switch is the one thing that tells them apart, so that is the gate here
  ([native/project.yml](../../native/project.yml) lines 30–35).
- **Nothing captures anything on the device.** No screen recording, no reaction to a
  screenshot, no log file.
- **The laptop already talks to the iPad** with Apple's `xcrun devicectl`: install, launch,
  pull crash logs ([scripts in the crash-logs skill](../skills/crash-logs/SKILL.md);
  `pull-crashes.mjs`, tested with a stand-in tool in `scripts/crash-logs-pull.test.mjs`).
  Copying files out of the app's own folder this way was checked on the laptop during the
  crash research, but has not been done for this app yet
  (`docs/research/2026-11-10-ios-crash-troubleshooting-a-findings.md` line 66).
- **The app can already read the page's state from Swift** by running a script, as the probe
  does (`probeScript` in `native/Hifth/Web/ShellModel.swift` ~511). That means no new code
  goes into the web bundle the public site ships.
- **The developer page is not in the iPad app at all** (it is web-dev-server only), so it is
  not a place for any of this.

**Apple's built-in "last few seconds" recording** (checked in Apple's docs, 2026-11-11):
`RPScreenRecorder.startClipBuffering()` keeps recording in the background, and
`exportClip(to:duration:)` writes the last N seconds to a file, at most 15. It exists from
iOS 15; the app needs 17. Apple marks it to be replaced in iOS 27 by a ScreenCaptureKit
equivalent. Because it is debug-only, that replacement can wait until the iPad runs 27. This
removes the hand-built rolling video the plan would otherwise need.

## What a capture is

One folder per screenshot, inside the app's own Documents folder, under `walk-captures/`:

| File | What it holds |
| --- | --- |
| `picture.png` | the app's own picture of the screen at that moment, with its own buttons and bars. It cannot be the system screenshot itself, because iOS does not hand that to the app. |
| `before.mp4` | the 5 seconds before (when recording is allowed) |
| `trail.jsonl` | the last 10 s of taps, Pencil strokes, page turns and route changes, with times |
| `where.json` | when, the page, the verse, the open drawer or tool, the settings, the screen size and orientation, and the build's commit and flavour (pitch or public) |
| `note.txt` | your note, when you add one |

**The build stamp.** At build time, `make app-web` already writes which flavour it built. The
plan also writes the commit, and Swift reads both. So every capture says which build it came
from.

## How it is built

### Slice 0: check on the real iPad first (half a day, with you holding it for ten minutes)

A throwaway debug build that only prints what happens. It answers three questions, each
written into the backlog row:

1. Does the app hear the screenshot for both the two buttons and the Pencil corner swipe?
2. How often does iOS ask "Allow Hifth to record the screen?": once per launch, or more?
3. Does `devicectl device copy from --domain-type appDataContainer` copy this app's
   Documents folder? Can the laptop also clear it? If it cannot clear it, the app clears
   what it is told to when launched with a flag.

If (1) fails for the Pencil swipe, add a second way to capture: a three-finger double tap.
If (2) asks every launch, the video stays on but the trail is what gets relied on.

### Slice 1: picture, where you were, note, pull, gallery (useful on its own)

- **Swift** (all of it inside `#if DEBUG`), new files under `native/Hifth/Capture/`:
  - **`CaptureStore`** writes a capture's folder. It names the folder by time and keeps at
    most 300 captures or 1 GB, dropping the oldest. It is pure file work, so it is tested on
    the Mac.
  - **`WalkCapture`** listens for `UIApplication.userDidTakeScreenshotNotification`. It
    draws the window into `picture.png`, asks the page for where you are, and writes the
    folder.
  - The note banner is a small native banner with a text field. It disappears after 6
    seconds if not touched.
  - Reading the page's state uses `runPageScript` (`native/Hifth/Web/PageScript.swift`)
    with an injected script, the same way the probe does. No new function goes into the
    web bundle.
- **The trail** records native touches and Pencil events (the shell already sees Pencil
  gestures in `Pencil.swift`) and the `route` messages the bridge already gets
  (`ShellModel.receive`). They are kept in a 10-second rolling list in memory.
- **Files app:** the debug build sets `UIFileSharingEnabled` and
  `LSSupportsOpeningDocumentsInPlace` through a per-build setting in `project.yml`, so the
  release build does not have them.
- **The laptop side**, in the walk-app skill's own folder
  (`.claude/skills/walk-app/scripts/`), with its "when to use each" table updated:
  - `walk-captures.mjs pull`: copies everything new off the iPad into
    `native/shots/walks/<date>/`. That folder is already ignored by git. `--clear` empties
    the iPad afterwards.
  - `walk-captures.mjs gallery`: writes `native/shots/walks/index.html` and `index.json`.
    These show the captures in time order; each has its picture, the video playing on
    hover, the note, where you were, the build, and a link that reopens that spot in the
    app (the app's own `hifth://` link).
  - `walk-captures.mjs list --json`: the same as a list, for me or any script.
  - Make targets `walk-pull DEVICE=…`, `walk-gallery` and `walk-list`, in the root
    Makefile beside `app-crash-logs`.

### Slice 2: the 5 seconds before

- `RPScreenRecorder.shared().startClipBuffering()` starts when the app comes to the front.
  It stops when the app goes to the back.
- A screenshot calls `exportClip(to:duration: 5)` into the capture's folder.
- No microphone.
- If you refuse recording, or it fails, `where.json` says so, and the capture still has its
  picture and trail.
- A switch in the debug build turns recording off, for when the iPad gets warm. It is
  launched with an env flag, as the probe is, so it adds no new screen.

### Slice 3: turn captures into work

- The walk-app skill gains "after a walk": pull, open the gallery, and for each capture
  write a backlog row or a test. It describes what the picture shows and never copies text
  off it.
- [docs/ipad-walk.md](../../docs/ipad-walk.md) gains three lines at the top: "Take a
  screenshot whenever something is off; add a note if you like; I pull them afterwards."

## Rules this must keep

- **Captures from the pitch build show the book's text.** They and the gallery stay in the
  git-ignored `native/shots/walks/`, never under `docs/`, and are never committed, sent or
  published. A test checks that git ignores that folder.
- Backlog rows and tests made from a capture describe it in words. They never quote the
  text on the screen.
- No device ID goes in any checked-in file. `DEVICE=` comes from the command line, as for
  `app-release-ipad`.
- **The release build contains none of this.** A check builds the Release configuration and
  fails if any capture code or the file-sharing keys are in it.

## Files that change

- New: `native/Hifth/Capture/CaptureStore.swift`, `WalkCapture.swift`, `CaptureTrail.swift`,
  `ClipRecorder.swift`, and `native/HifthTests/CaptureStoreTests.swift` and
  `CaptureTrailTests.swift`
- Changed:
  - [native/project.yml](../../native/project.yml): the debug-only plist keys and the build
    stamp
  - `native/Hifth/Web/ShellModel.swift`: starts capture in debug and feeds the trail
  - `Makefile.native` (`app-web` writes the commit too) and [Makefile](../../Makefile)
- New scripts and their tests in `.claude/skills/walk-app/scripts/` (walk-captures and its
  test with the stand-in `devicectl`)
- Docs and lists:
  - the walk-app skill and the crash-logs skill (its "not built yet" line about copying app
    files becomes "built")
  - [docs/ipad-walk.md](../../docs/ipad-walk.md)
  - one backlog row (`walk-feedback-capture`) in `docs/issues.json`, tagged for the pitch
  - a use case for you as the person walking it, in `docs/use-cases.json`
  - a feature in `docs/map.json`

## Assumptions I made without asking

- **No gallery inside the app.** The Files app shows the folders on the iPad, and the real
  gallery is on the laptop. A gallery screen in the app is new native UI for a debug-only
  tool, so it is not worth it unless you ask.
- **The note is typed or dictated**, not a recorded voice memo, which would need microphone
  permission.
- **The video uses Apple's built-in recorder.** The fallback, if recording is refused, is
  the trail, not a slower homemade flipbook of page pictures. That would cost speed during
  page turns, which is exactly what you are checking.
- **Pulling is by cable,** with `devicectl`, like the crash logs. Nothing goes over the
  network or to any service.

## How we check it worked

- **Tests written first, seen failing:**
  - Swift: `CaptureStore` names, caps and drops the oldest; the trail keeps exactly the last
    10 s; `where.json` has every field.
  - Node: pull and gallery with a stand-in `devicectl` and blank made-up pictures; `list
    --json` shape; the folder is ignored by git.
  - The Release check.
- **In the simulator:** a debug launch flag starts a capture without a screenshot. A UI test
  (`app-test ONLY=…`) checks that the folder appears with its picture, trail and
  `where.json`. Video is not tested there, because Apple's recorder needs a real device.
- **On your iPad:** install, take three screenshots during a page turn, a drawer open and a
  Pencil mark, then `make walk-pull` and `make walk-gallery`. The gallery is opened at 1280
  and 390 wide and in Firefox: each capture shows its picture, a 5-second video ending at the
  screenshot, the trail and where you were. Its "reopen" link puts the app back on that page.
- **The full local check before the push**, then one pull request for the feature.
