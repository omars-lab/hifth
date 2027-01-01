# Trims — the list, and how to take one on

Read by the optimizing-performance skill each time it runs, so this list can change without the
skill changing. Re-run `make perf-report` rather than trusting the sizes here; they are here so the
first candidates are not rediscovered from scratch.

## Where the room goes (2026-09-27, ~149 KB in all, 138 KB in the main script)

| part | size | trim | catch | status |
| --- | --- | --- | --- | --- |
| React's page-drawing library (`react-dom`) | ~42 KB | swap for Preact's compatibility layer (~4 KB) | every component and `@use-gesture` must still behave; needs a full e2e and golden run | **done** 2026-10-03, #215: start-up script 132.4 → 96.4 KB, time to answer a tap 2554 → 1956 ms; Preact needed React's after-input timing put back (`docs/issues/preact-swap.md`) |
| our components | ~39 KB | load rarely used tools (crop, diff view, settings) when first opened | a short wait the first time; the service worker must cache the extra files for offline | **done** 2026-09-29, #149: start-up script 134.3 → 121.6 KB; the tools come as one 14.6 KB file on first open |
| English **and** Arabic interface text | ~10 KB | load only the reader's language | the language switch must fetch the other one, and offline must still have both | **done** 2026-09-29, #148: start-up script −11 KB; each reader downloads 3.9–5.1 KB less |
| shared logic (`packages/core`) | ~15 KB | little: it is what the first page needs | none | — |
| gesture library | ~9 KB | none worth the risk | none | — |
| the info panel's words, and each word set's key names | ~10 KB of the first download, ~2 KB of the whole app | the panel's 343 words load with it; each set keeps its key names in one file both languages share | the language switch lives in the panel, so it stays in the old language until the new words arrive | **done** 2026-12-31: first download about 161 → 151.1 KB, whole app 230.3 → 228.3 KB |
| the "same root" panel, off since 2026-12-15 (`roots-in-build.ts`) | ~2.5 KB | its own file, fetched only by a build that has it; the roots index not built when off | turning it back on puts it in a file of its own, which compresses a little worse than inside the shared one | **done** 2026-12-15: total 220.9 → 218.5 KB, start-up download 158.8 → 158.0 KB, the shared tools file −1.1 KB |

**Trimmed 2026-12-31: whole app 230.1 → 228.5 KB, start-up 151.1 → 150.4 KB.** Some 54 settings
each had their own copy of the lines that read, save and follow a choice. They now share one
(`kept-choice.ts`). A new setting adds one line, not twenty. Nothing a reader sees changed.

**What slowed start-up, found 2026-11-11.** Not work at start-up: size. Start-up time goes up
one step of about 150 ms at a time as the start-up download grows (main script, English words,
style sheet). The step from about 2140 ms to about 2290 is near 160 KB; the app is at 171 KB;
the next step is past 190. So two things changed here. The size check now has a second limit,
185 KB on the start-up download, and prints that number on every run. And the two candidates
below are worth taking after all: they do not lower the total the cap counts, but moving about
12 KB out of start-up wins back 150 ms (`docs/performance.md` ㉑, backlog row
`move-12-kb-out-of-startup`). Nothing the app ships changed size. Full account:
`docs/issues/startup-slowed-in-a-month.md`.

**Measured again 2026-11-10 (night), with nothing else running: cap raised to 210 KB.** Start-up
came out in order this time: 2306 ms as built (five runs, 2297 to 2405), 2450 ms with 25 KB added,
2451 ms with 50 KB added, 2746 ms with 100 KB added, against the 2500 ms goal. So 25 KB of
download-only code fits cleanly. 50 KB fits too, but by 49 ms and with one run of five at 2854,
so it is not counted on. The cap went up by 10 KB, under half of the 25, which leaves 10.7 KB for
the pencil rings, the pens page and the calendar. Two things to carry forward: start-up as built
has crept from 2138 ms (2026-10-11) to 2306 ms, and the room is now thin enough that the next
raise should not happen without a trim or a faster start first. The two candidates below still
only move code between files, so they free no room; finding what does, and what slowed start-up,
is its own open item (⑳ in `docs/performance.md`, backlog row `startup-slowed-in-a-month`).

**Trimmed 2026-11-17 (2): start-up 161.0 → 159.4 KB, 1.6 KB of room (item ㉔).** Three moves,
nothing a reader sees changed. What the share sheet holds (the choices and the two links) moved to
the rarely-used file; the Share button stays in start-up and the card's frame and close button
draw at once, the links a moment later, and the focus moves onto the first of them when they
arrive (`components/ShareBody.tsx`, 0.6 KB). The tajweed colour key moved there too, and mounts
only once it is opened; its switch stays (`components/TajweedLegend.tsx`, 0.8 KB). And the build
setting that folds small files into the main script went from 2048 to 1024: at 2048 it had folded
the update watcher (`pwa-update.ts`, loaded only once the offline worker is up) back into start-up,
0.3 KB. The language-file check still passes at 1024. Total 212.7 → 213.7 KB of the 220 KB cap, the
usual cost of more files. `e2e/lazy-tools.spec.ts` lists both moved files, and opens the colour key
on a slow first load.

**Trimmed 2026-11-19: total 220.3 → 218.5 KB, start-up about 161.3 → 160.1 KB.** The sign-in
work (copies of marks kept on hifth.app, and removals that stay removed when copies merge) took
the app 0.3 KB over the 220 KB cap and the start-up download over its 161 KB limit. Two build
settings, no feature moved:
- **Shorter class names (−1.6 KB).** Each rule in a component's style file got a name like
  `_grip_1as2g_98`, and the last part was the line the rule sat on. The hash in the middle already
  keeps two files apart, so the line number was only bytes, in the script and the style sheet
  both, about 1,600 times in start-up. `src/class-names.ts` now names them `_grip_1as2g`, and
  refuses a build where two files would share a name. The readable part still comes first, so the
  browser tests that find elements by it (`[class*='foldFlap']`) are unchanged; the picture
  comparisons all still match. `src/class-names.test.ts` holds the rule.
- **No preload stand-in (−0.2 KB).** The build shipped a small script that does the browser's
  module preloading for browsers that cannot. Every browser the app is built for can: the iPad and
  iPhone app needs iOS 17 and the Mac app macOS 14, both Safari 17. Without it a browser still
  loads every file, only without the head start (`modulePreload: { polyfill: false }`).
  `e2e/lazy-tools.spec.ts` fails if the stand-in comes back into the start-up script.

Looked at and left: a third minifier pass (no gain), comments in the built scripts (there are
none), and the words file (plain strings, nothing to squeeze). That leaves 1.5 KB under the cap and
0.9 KB under the start-up limit.

**Trimmed 2026-11-17: start-up 160.9 → 160.1 KB.** The verse menu (the tap-and-hold menu
on a verse, and its corner twin) moved out of start-up into the rarely-used file: it draws
nothing until a verse is held, so it mounts only then. Main script 127.98 → 127.35 KB; the
rarely-used file 31.3 → 32.6 KB, since it also took the new "Choose the mus'haf" button in the
info panel (launch item 41). Total 211.6 KB against the 220 KB cap. The room this made went to
the English narrow-bar style rules, which have to be there from the first paint.
`e2e/lazy-tools.spec.ts` lists the menu among the files the first script must not carry.

**Measured again 2026-11-16 (night), alone: cap raised to 220 KB.** "The new layout" took the app
to 211.0 KB, 1 KB over. Every word in the app is still used, so there was no quick trim that
shrinks the total. The other way, a fresh measurement, was open because start-up had got faster
first. Start-up as built: 2111 ms, against 2306 at the last raise. With 25 KB added, 2261 ms; with
50 KB, 2408; with 100 KB, 2709. Each set of five runs agreed within 17 ms. So about 50 KB fits
under 2.5 s, and the cap went up by 10 KB, a fifth of that. After the new layout that leaves
about 9 KB of room for the app's own log, the remote off-switch and the new-version prompt. The
next raise should again wait for a trim or a faster start. **Watch the start-up download**: it is
now 160.8 of its 161 KB, so any of those three that is needed from the first second has to move
something else out of start-up first.

**Trimmed 2026-11-16: start-up 163.0 → 159.8 KB, back under the 161 KB limit.** The error card
(launch item 15) and "Report a problem" (item 18) are needed from the first second, and took the
start-up download to 163.0 KB, over the limit that marks the ~150 ms step. Two parts moved out:
- **The report panel (−1.2 KB).** The "page stopped" card stays in start-up, because it has to
  show when everything else has failed. Its report panel loads once the card shows. If that file
  cannot come, the card still offers to open the page again (`e2e/page-stopped.spec.ts`).
- **The go-to box (−2.0 KB).** It draws nothing until "/" or its button opens it, and it takes the
  keyboard in the step it is drawn, so a key pressed as it arrives still lands in it. It mounts
  only once first opened.

The share sheet (1.7 KB) was looked at and left: it draws its own button in the verse's tool row,
so loading it later would make the button pop in after the first tap. The total went up 2.3 KB,
207.7 → 210.0 KB, because the error card,
the report and their words are new code. That leaves 0.0 KB of room under the 210 KB cap. The
next feature needs room in all, not code moved between files: a trim that shrinks the total, or a
fresh measurement, since start-up is about 150 ms faster than when the cap was set
(`docs/performance.md` ㉓).

**Trimmed 2026-11-14: start-up 169.9 → 159.7 KB, and 2257 → 2107 ms.** This is item ㉑ in
`docs/performance.md`, backlog row `move-12-kb-out-of-startup`. A stand-in build came first and
found the step. With parts swapped for empty stand-ins, 157.1 KB read the lower step and 162.6 KB
did not, so nearly all of the trim below was needed. What moved out of start-up:

- **The wide-screen parts and the highlight menu (−6.6 KB together).**
  - The page-edge strips and the pens' homes went into a file of their own, `wide-screen`
    (`components/wide-screen.ts`). A phone never asks for it. A screen bigger than a phone
    both ways fetches it once the page is idle. An iPad held upright draws no strips, so
    without that its first Pencil squeeze waited for the file before showing the ring of pens.
  - The highlight menu went into the rarely-used file, and it now mounts only once a reader
    selects words.
- **The commentary's styles (−1.4 KB).** The public build shows no commentary, and its code was
  already dropped, but **a module's style sheet still ships when its code is dropped as unused.**
  A build-only switch in `vite.config.ts` now points the import at an empty stand-in
  (`CommentarySheet.off.tsx`). It does not apply to the pitch build or to a build with a
  commentary service.
- **The moved-address card and styles nothing names any more (−1.0 KB).** The card was split in
  two. The part that decides whether it shows stays in start-up, and the card itself loads when
  it shows.

**The app had no guard against a later file that never arrives.** Until now, a file that failed
to load blanked the whole app. Every part that loads later now sits inside `Later`
(`components/later.tsx`), which shows nothing in that part's place instead. Tests:
- `e2e/wide-screen-later.spec.ts` blocks the file, and the page still reads and turns.
- `e2e/lazy-tools.spec.ts` lists every moved file.

What it cost and how it was measured:
- The total went up 2.4 KB, 203.8 → 206.2 KB, because split files compress a little worse.
- The start-up limit went down from 185 to 161 KB, between the two measured sizes.
- Measured beside the old build, 7 rounds each: the new one read 2105–2111 ms in 6 of 7 rounds,
  and the old one 2255–2259 in 6 of 7.

**Checked again 2026-11-13 (3), nothing taken.** 200.6 KB against the 210 KB cap, after pulling
a bookmark out of the corner and pushing it back, built four ways as a setting (+1.2 KB). 0.8 KB
of it is in the start-up script: the pull has to answer the first press on the page, so it
cannot load later. 0.4 KB is its words in the two languages. The start-up download is 167.2 of
185 KB. 9.4 KB of room is left, so nothing is worth a new loading path yet; the next feature
over about 5 KB should look here first.

**Trimmed 2026-11-13 (2): a different minifier, −13.6 KB, nothing a reader sees changed.** After
the front-page branch merged, the app was at 209.5 of 210 KB (item ㉒ in `docs/performance.md`,
backlog row `room-under-the-size-limit`). Deleting what no code reaches took only 0.8 KB: the
gesture library built with just the drag and pinch the page uses (−0.6), and two messages and a
helper nobody read any more (−0.2). Then the build itself: Vite shrinks the scripts with esbuild by
default, and terser with two passes (already installed for the offline worker's build) packs the
same code 13.6 KB smaller compressed, 209.5 → 195.9 KB in all, and the start-up download 172.7 →
163.0 KB. Build time is about the same. The one risk is code that reads a function's or class's
own name, which terser may rename; a search found none (the two `.name` checks read a browser
error's name, which terser cannot touch). Worth remembering: **try the build settings before
cutting code** — no earlier trim had, and this one setting freed more than every trim before it
together. The cap stays at 210 KB, which leaves 14 KB of room; lowering it to bank the gain is the
owner's call.

**Trimmed again 2026-11-12: −3.1 KB, nothing a reader sees changed.** The calendar and share-menu
redesigns the owner asked for needed room, and the app was at 209.6 of 210 KB. The size map
(`.claude/skills/optimizing-performance/scripts/size-by-source.mjs`, now a kept tool) pointed at two things. The offline worker was
registered through the plugin's helper, which fetches a 2.3 KB library to watch for a waiting
update; nothing asked it to show one, so a plain register call does the same (−2.7 KB with its
loader). And the info panel had one settings block copied 35 times; a shared piece took 0.4 KB,
less than its source suggests, because compression already squeezed most of the repetition out.
209.6 → 206.5 KB. Unit tests check the worker is registered at the build's address in a browser,
and not in the app shell or on the dev server; the offline and info-panel browser tests pass in
Chrome and Firefox. Worth remembering: copied code costs little once compressed, a whole library
pulled in for one call costs its full size.

**Trimmed 2026-11-12: the words table, −4.1 KB, nothing a reader sees changed.** With the app at
210.0 of 210 KB and two small carries waiting, the owner chose finding code to delete over raising
the limit. A map of the main script by source file showed `i18n.tsx` at 7.4 KB gz, most of it 537
lines that each copied one message across under its own name (`about: m.about,`). One spread of
the catalog (`...m`) now does that, and only the messages that need adapting (digits, surah names,
choices) are written out. 210.0 → 205.9 KB, main script 139.1 → 135.0 KB. A unit test checks every
plain sentence in both languages still comes from its own catalog, word for word, and the language
browser tests pass in Chrome, Firefox and iPhone Safari. How the map was made: build with
`--sourcemap` into a scratch folder and add up each source file's share of the main script; worth
keeping in mind as the first look next time, before guessing.

**Checked again 2026-11-12, nothing taken, nothing left.** 210.0 KB against the 210 KB cap. Of the
+2.5 KB, 2.2 KB is carrying marks from the old address to hifth.app (the card at the old address,
the new tab's half and their words in the two languages), which went in without the baseline
moving, and 0.3 KB is the carry bringing where the reader left off. Most of it is in the start-up
script, since both halves listen from the first moment; moving them to a later file would ease
start-up but not the counted total. The carry still owes the revision record and the settings
(backlog row `carry-leaves-settings-behind`); neither fits, so they need a trim, a raise after a
clean `make perf-sweep`, or to wait.

**Checked again 2026-11-11 (late night), nothing to take.** 207.6 KB against the 210 KB cap,
unchanged after the page-edge strip learned to measure again when a page changes side (+0.0 KB:
a timer swapped for a watcher). 2.4 KB of room is left.

**Checked again 2026-11-11 (night), nothing to take.** 207.6 KB against the 210 KB cap, after
the developer page (+0.1 KB). The page itself is in no build: the app reaches it only from the
dev server, and the size check refuses any build that holds it. The 0.1 KB is the row learning
to show a third icon. 2.4 KB of room is left.

**Checked again 2026-11-11 (evening), nothing taken.** 207.5 KB against the 210 KB cap, after
the row of page icons along the bottom and settings as a page (+0.9 KB). 0.6 KB of that is in
the start-up script: the row, its style, the switch that turns it on and the wiring. 0.3 KB is
the words in the two languages and the settings page's style. The row could load later, since
it is off by default, but that would save about 0.3 KB of start-up, add nothing to the room,
and make the page jump when the row arrives, so it was left; the list above says under 2 KB is
rarely worth a new loading path. 2.5 KB of room is left. If the owner makes the row the
default, the info panel loses its switches and that is the time to look again. The open item
`startup-slowed-in-a-month` is still the one that could free room.

**Checked again 2026-11-11 (later), one small trim taken.** 206.6 KB against the 210 KB cap,
after the record's two by-day layouts (+2.4 KB). Of that, 1.8 KB is the two layouts and their
day-by-day count, which load with the record sheet and not at start-up, 0.3 KB is in the
start-up script (the switch's words and keeping what kind of mistake was marked), and 0.3 KB is
their words in the two languages. The trim: the day-by-day count first sat in the same core file
as the code that records a look, so it loaded at start-up though only the record sheet reads it.
In a file of its own it moved out, 0.4 KB off start-up; the total is the same. The load-later
browser test now fails if that file is found in the start-up script again. Worth copying
whenever a function only a late-loading screen uses is added to a core file start-up reads.
3.4 KB of room is left, and the page icons along the bottom are still to come, so the next
feature that adds to start-up needs a trim first. The open item `startup-slowed-in-a-month` is
still the one that could free room.

**Checked again 2026-11-11, nothing taken.** 204.2 KB against the 210 KB cap, after the page
that explains the pencil's pens (+3.7 KB). Of that, 1.8 KB is its words in the two languages,
1.5 KB is the page itself, which already loads only when settings first open, and 0.5 KB is in
the start-up script (the toolbar's fuller lines for Select and Highlight). 5.8 KB of room is
left for the calendar. The two candidates below still only move code between files, so neither
was taken; the open item `startup-slowed-in-a-month` is still the one that could free room.

**Checked again 2026-11-10 (later), nothing taken.** 199.3 KB against the 200 KB cap, after
the setting for showing which drawer sits on which (+0.9 KB). 0.7 KB of room is left. The two
candidates below move code between files, so they would not lower the counted total; the next step
is the clean sweep the note below asks for (nothing else running), done before the next feature.

**Checked again 2026-11-10, sweep run, cap kept.** 198.4 KB against the 200 KB cap, after the
reading settings behind one button (+1.5 KB). A fresh `make perf-sweep` gave 2553 ms with nothing
added, 2443 ms with 25 KB and 50 KB added, and 2745 ms with 100 KB added. It was run with the dev
server and a preview server also running, so the readings are noisy (adding code came out faster
than adding none). They do not show the clear room the skill asks for before raising, so the cap
stays at 200 KB. Before the next raise, rerun the sweep with nothing else running, or take one of
the two candidates below. Only 1.6 KB of room is left, so the next feature over that size needs
one or the other.

**Checked again 2026-10-16, nothing taken.** 191.9 KB against the 200 KB cap, after the page
beside a card landing at one size whichever came in first; about 54 KB of real room is left, so the
two candidates below still wait.

**Checked again 2026-10-15 (later), nothing taken.** 191.6 KB against the 200 KB cap, after
fixes to where the cards stand on a phone on its side and the slider stepping out of sight under a
verse's tools; about 54 KB of real room is left, so the two candidates below still wait.

**Checked again 2026-10-15, nothing taken.** 191.3 KB against the 200 KB cap, after the setting
that keeps a surah once it has been heard through (+1.0 KB). 19.6 KB of the ~75 KB of real room
the 2026-10-11 sweep found is now used, so about 55 KB is left; the two candidates below still
move code between files rather than out of the count, so they still wait. Run a fresh
`make perf-sweep` before the cap is next raised.

**Checked again 2026-10-13, nothing taken.** 190.3 KB against the 200 KB cap, after the setting
that keeps the page in the middle beside a card (+1.1 KB). Since the 2026-10-11 sweep 18.6 KB of
its ~75 KB of real room is used, so the two candidates below still wait.

**Checked again 2026-10-11, cap raised, nothing taken.** 171.7 KB against the 175 KB cap, so a fresh
sweep was run: ~75 KB of real room, and the cap went to 200 KB by the skill's rule. The two next
candidates named below (moving the desktop-only page-edge grab code, 3 KB, out of the phone's
start-up, or splitting the page stage) move code between files: they would help start-up time but
not the counted total, so they stay candidates.

**Checked again 2026-10-10 (night), nothing taken.** 170.5 KB against the 175 KB cap, after a
run's end lights its last verse and the turn-by-hand setting; still well inside the ~50 KB of real
room.

**Checked again 2026-10-10 (evening), nothing taken.** 169.5 KB against the 175 KB cap, after
the page started following a run of verses; still well inside the ~50 KB of real room.

**Checked again 2026-10-10 (later), nothing taken.** 168.2 KB against the 175 KB cap, after the
short-ribbon setting; still well inside the ~50 KB of real room.

**Checked again 2026-10-10, nothing taken.** 167.4 KB against the 175 KB cap, up 6.8 KB in a day
of fixes to where the cards stand; still well inside the ~50 KB of real room below, so the two
candidates there wait until the room, not the cap, runs short.

**Checked again 2026-10-09, nothing taken.** 160.6 KB in all against the 175 KB cap; the main
script is 112.6 KB, of which our page stage, app shell and shared logic are ~93 KB and the gesture
library and Preact the rest. Start-up was 2254 ms, and the sweep met the 2.5 s promise with +50 KB
more code and found +25 KB cost no time at all, so the real room is near 50 KB, not the 14 KB the
cap shows. Every row left is either the first page's own code or "none worth the risk". Next
candidates if the room runs short: split `PageStage.tsx` (14.9 KB) so the zoom and edge-turn code
loads after first paint, or move `EdgeGrabRails` (3 KB, desktop only) out of the phone's start-up.
Later the same day the long-verse setting brought it to 162.0 KB (+1.4 KB); still well inside that
room, so still nothing taken. The passage-rows setting (item 47) brought it to 164.3 KB (+1.0 KB),
10.7 KB under the cap; checked again and still inside the ~50 KB the sweep found, so nothing taken.

**Checked again 2026-12-21, nothing taken.** 218.6 KB in all against the 225 KB cap (6.4 KB of
room); the start-up download is 158.1 KB against its 161 KB limit. The change that day (the hidden
tools remember where the pointer last was) cost 0.1 KB. No feature is waiting that needs the room:
every line of work left waits on the owner. The candidates still listed move code between files,
so they would not lower the counted total. The next feature over about 5 KB needs a trim first.

When a trim lands, set its status to **done**, with the date, the PR and the bytes saved, and
update the sizes from a fresh `make perf-report`.

## Why the size check went up when start-up went down

The size check adds up **every** file we ship, including the ones a reader only fetches later. So
a trim that moves code out of the start-up script shows as the same or slightly more in total
(each extra file carries a little of its own wrapping), even though the first visit downloads
less. Read the per-file lines in the baseline diff, not only the total. After both trims above:
158.3 → 160.3 KB in all, while the start-up script fell to 121.6 KB.

## Taking one on — the checklist

1. **Measure first.** `make build`, then `pnpm gate:budget` and `make perf-report`. Write down the
   total and the part you are trimming. Before cutting code, check the build settings in
   `apps/web/vite.config.ts` (minifier, target), each measured alone in a scratch build; the
   2026-11-13 switch to terser freed 13.6 KB, more than every code trim before it.
   - **A size written in a backlog row goes stale** as other work lands (a switch noted at 0.6 KB
     cost 1.0 KB after a merge). Measure again before planning around it.
   - **Measure a trim compressed, before planning a pass around it.** Compression already folds
     repeated code: rewriting 170 one-line adapters as a table saved about 0.3 KB, not the 3 KB the
     raw text suggested. To size a rewrite before doing it, write both shapes for a slice of the
     real code into scratch files and minify and gzip each with esbuild (949 against 823 bytes in
     one run).
   - **Is a library already cut down?** Bundle the app's own import line alone with esbuild and
     gzip it, then the whole library (`NODE_PATH=apps/web/node_modules` lets a scratch file find
     the packages). 8.4 KB against 9.2 KB settled one in a single run.
   - **The start-up timing run rebuilds the app.** Run the size check again after it, on the
     build you mean to judge (plain, or with a switch on).
   - **Time-box the hunt:** three cheap looks, then write what was measured into the row. When no
     trim is in sight, the raise rule in the skill ("Deciding: trim or raise?") settles it.
2. **Write the failing test first.** Usually two: a check on the build output that the moved code
   is no longer in the start-up script, and a Playwright test that the moved thing still opens and
   works (desktop and desktop-firefox). Watch both fail before the change.
3. **Make the change.** Load it later with a dynamic `import()`, or swap the library.
4. **Things to look for** — each of these has bitten a trim somewhere:
   - **A flash or a jump** the first time the moved thing opens. Show nothing, or a quiet
     placeholder of the same size — never a spinner that shifts the page.
   - **Offline.** Every later-loaded file is its own file; the service worker must cache it, or it
     will not open with no connection. Check with the offline tests.
   - **The pitch build.** It must still build, and its private code must still stay out of the
     public build (the size check fails if it leaks).
   - **A saving too small to matter.** Under ~2 KB is rarely worth a new loading path; say so and
     stop.
   - **A tiny shared file.** Two later-loaded files that share a small helper make the build
     ship the helper on its own: one more request before the first paint. The build folds any
     shared file under 1 KB into the main script (2 KB until 2026-11-17, when that was found
     folding a later-loaded file back into start-up), and refuses to build if a language file
     still needs one (`docs/issues/one-language-startup-check.md`).
   - **A top-level wait in the main script.** A later-loaded file can import things from the main
     script. If the main script is paused at the top waiting for that file, each waits for the
     other and the page never paints. Load, then draw, from a promise.
   - **Which start-up step you land on.** Start-up time moves in ~150 ms steps (see the sweep in
     the skill); a trim that does not cross a step down saves bytes but not time.
5. **Measure again**, `make budget-update`, read the baseline diff, and put before → after in the
   commit message.
6. **Run `make lighthouse`** on the trim branch, with nothing else running on the machine. The
   size cap stands in for it but is not it: it is how the tiny-file and top-level-wait problems
   above were found. Its five runs split into ~2100 ms and ~2550 ms groups for a reason inside
   the measurement (same issue file); compare against main measured the same way before blaming
   the trim.
