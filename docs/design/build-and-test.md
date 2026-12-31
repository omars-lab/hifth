# What slows down or trips up building and checking the app?

**Short version:** seven things got in the way while building features in November 2026 (two more added in December). None
changes the app a reader sees. Each is small, and each will trip the next session the same
way until it is fixed once, in the tool or the skill it belongs to.

**What it changes for a hafiz:** nothing directly. It is how fast and how safely the rest gets
built.

## Open questions, and what would answer each

### ① Can a new browser test be skipped without anyone noticing? · **answered**

Not any more (2026-11-11). It could: the laptop and Firefox runs each read a hand-kept list of
test files, and a new file left off the lists was not run there, with nothing to say so. It
happened twice in one week (the pencil tests, then the page icons).

Now a checked-in record, `apps/web/e2e/runs.json`, says which runs pick up each test file. A
check before every commit asks the test runner itself and refuses any difference: a new file,
a file dropped from a run, a file added to one, a file no run picks up. For a new file it
prints the runs it is in and the runs it is not in. Accepting what it prints is one command
(`pnpm gate:e2e-runs --write`), and the changed record then shows in the commit.

What it does not judge: whether a file *should* be in a run. Today 33 files run on the two
phones only, and the record takes that as it stands.

### ② Does a push say straight away when it cannot run the browser tests? · **answered**

Yes, since 2026-11-11. The first thing a push now does is look at the two ports the browser
tests serve the app on. If something is there, it stops within a second and says which port,
which program holds it, and the command that stops it.

Before, a server left over from an earlier look let the push run for minutes and then fail in
a way that read like a broken test.

Tried for real: with a preview server left on the port, the push checks stopped at once with
the message; with it stopped, they went on.

### ③ Does the Firefox test of grabbing the page's edge fail on its own some of the time? · **answered**

Not since 2026-11-11. It was a real fault in the app, not only an impatient test. The strip
you grab copies its rounded corners from the paper, and it sometimes measured the paper a
moment before the left page had been told it was the left page. It then kept the wrong, square
corner until the next turn.

The strip now measures again whenever a page is added or changes side. That also fixed a
second fault found on the way: a page whose drawing arrived more than two seconds late kept a
square strip.

Tried for real: the test and a new one for the late page ran 25 times each in Firefox with no
failure. The full account is in
[the issue note](../issues/edge-strip-measured-before-the-leaf-knew-its-side.md).

### ④ Can the bottom of the app be pressed on the dev server at phone width? · **open**

Not until the comment tool is hidden. The comment tool's bar sits in the bottom corner of the
dev server's pages, and on a narrow window it covers a bottom row of icons
([app-pages.md](app-pages.md) ②). The comment tool is not ours to restyle from here; it comes
from the owner's plugin collection.

**Half done, 2026-11-11:** measured at 390 wide, the bar lies over the slider and all three
page icons, and after Hide the small tab it leaves still lies over the last icon and the end
of the slider. So the run-app skill now says to use the preview, which never has the bar, or
to take the bar off the page for the look. A session is no longer caught out.

**What would close it:** the bar moves, shrinks or folds at phone width, and remembers being
hidden across a reload. Both are changes in the plugin.

### ⑤ Do the skills say the three things that each cost a wrong turn? · **answered**

Yes, since 2026-11-11. Each has a line in the skill a session would be reading at the time:

- The local preview keeps serving the old build after a rebuild until its saved copy is
  cleared, so a change looks like it did not land. Now in the run-app skill, with the line
  that clears it.
- In a walk script, a made-up Escape key does not close the info panel. Its own close button
  does. Now in the walk-app skill.
- The speed probe is switched on for the laptop's dev server with a setting no command named;
  the only named command builds it for a phone. Now in the optimizing-performance skill.

### ⑥ Does the phone-size test of opening Same roots in the drawer fail on its own some of the time? · **answered**

It did, and the fault was in the app. On 2026-11-12 it failed in two push runs in a row and
passed each time it was run again. The failing case was the iPad on its side, in the
phone-size browser.

The drawer's row of tools moved up after it had come to rest, so the test's press landed on
the wrong thing. A reader's would have too. It moved for three reasons: the look-alikes list
arrived after the drawer had risen; the tool's list was cut to fit under the verse before
the page lifted it, then grew; and the small picture of the words a look-alike shares arrived
late and grew its row. Since 2026-11-13 the drawer waits for the look-alikes (at most two
seconds), the list is cut from the verse's height and the highest the page can lift it, once,
as the tool opens, and a blank space holds the picture's place until it comes. The tests now
record where Same roots stands on every frame, from the end of the slide up, and a long verse
(2:102) must stay clear of the list. Run 40 times each, the drawer tests passed every time:
400 out of 400 with the slide off, and the four keep-still tests 160 out of 160 with it on.
The whole story is in [the issue write-up](../issues/drawer-tools-jumped-after-rising.md).

### ⑦ Can a session started in the main folder check the Cloudflare tokens? · **done**

**Done 2026-12-09:** the main folder has its key now; `make cf-tokens` there shows both keys working and `make env-check` passes.

Not yet. The tokens were saved while working in a second copy of the repo (the walk worktree),
so the settings file and its key exist only there. The main folder has just the encrypted copy,
and each session started there says it cannot check the tokens. Nothing deploys from this laptop
today, so nothing breaks.

**What would close it:** Omar pulls the key from LastPass and rebuilds the settings file in the
main folder (`make env-keys-pull`, `make env-bootstrap`, then `make env-check`). Claude never
handles the key itself.

### ⑧ Why does a pull request clash with main every time another session merges first? · **open**

**Seen 2026-12-29:** one pull request needed four merges of main in a row, about 35 minutes of
push checks each, before it could land. Each time the only clashing files were the three pages
built from the records: the backlog, the issue list and the waiting list. They are checked in, and
any two branches that touch the records both change them.

**What it changes for a hafiz:** nothing directly; a fix that waits a morning to merge reaches them
a morning later.

**What would answer it:** git rebuilding those pages itself on a clash (a merge driver that runs
`make issues-doc backlog tasks-doc`), or not checking them in and building them where they are
read. Either changes how every session works, so it needs a test of both first.

### ⑨ Should the push check main again just before it starts, and merge only once GitHub has caught up? · **open**

**Seen 2026-12-29:** two habits cut the clashes in ⑧: look at main again after waiting for the
laptop to be quiet, and stop if it moved; after the push, wait until GitHub reports on the new
commit before trusting "clashes" or "clean". Both live only in a shell command typed for that one
pull request, so the next session starts without them.

**What it changes for a hafiz:** nothing directly.

**What would answer it:** a script beside the push (in the testing skill) that does both and is
tested on a made-up repo.

### ⑩ Should every use of ResizeObserver check that it exists? · **open**

**Seen 2026-12-30:** a unit test crashed on a busy laptop because the bookmark label used
`ResizeObserver`, which the unit tests' stand-in browser does not have. That one now checks first.
Five others still do not: `EdgeGrabRails.tsx`, `useSideRoom.ts`, `over-leaf.ts` (one of its two),
`ShareSheet.tsx` and `WordParts.tsx`. No unit test reaches them today; one that pretends to be a
wide screen would.

**What it changes for a hafiz:** nothing; every browser the app supports has it.

**What would answer it:** one shared helper that checks, used in all of them, with the next change
that touches one.
