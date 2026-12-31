# Goal: A demo good enough to show The Study Quran's team, so that they want to work with us

*The question this page answers: What are we trying to do right now, and how do we know we are getting there?*

*Written 2026-11-09, when the owner asked "what would you say our current goal is and how can
we measure progress?" Status: **current goal**. Read this at the start of a session, before
picking work. The list of all goals is [README.md](README.md).*

*Name: `study-quran-pitch`. Plans that serve it: `open-work-2026-11`. Use cases it is measured
by: the ones the six-passage walk covers, under "How we measure progress" below.*

### The goal

**A demo good enough to show The Study Quran's team, so that they want to work with us.**

A few verses done beautifully on the iPad, with their own commentary beside the scripture,
shown privately in a room. How deep the impression is matters more than how much is covered.
The long version is the top of the repo's `CLAUDE.md`.

### Are we on it? (checked 2026-11-09)

Partly. The last few days went mostly into Apple setup: the membership, the app ID, TestFlight,
the licence brief, HomePod and Siri, the paid features, sharing between readers.

- **Serves the pitch:** signing the app with the paid team. An install on the owner's iPad then
  lasts a year, so the demo cannot expire the week it is shown. It waits only on the owner
  signing in to Xcode.
- **Does not serve the pitch yet:** TestFlight to outside testers (only matters once they say
  yes), HomePod and Siri, selling the app, sharing between readers.

Of the 119 open backlog items that day, the guess is fewer than 20 sit on the path a scholar
would actually see.

### How to use this page

- Before picking work, ask: does it make the pitch walk pass, or fix a fault on it? If not, it
  waits, unless the owner says otherwise.
- When a step is finished, move it from "Open" to "Done" in the same turn, with the date; a new
  step the work turns up goes under "Open".
- When this goal is met or replaced (say, after the meeting), mark it **done** at the top and
  in the README, and start a new file for the next goal. Don't write the new goal in this file.

# Tasks

## Done

- **2026-12-28:** a page turned by its edge can now carry the page you are turning to, its
  words, sura name, juz and page number showing as the leaf comes over (`turning-leaf-shows-the-next-page`,
  the owner's ask that day). It is a fourth turn style, "Real page", in the info panel, and the
  default since the owner picked it the same day; the flat seam, the curl and the shadow stay as
  settings.
- **2026-12-28:** lifting a page's top corner to turn it no longer drops a bookmark
  (`bookmark-corner-takes-a-page-turn`, the owner's page comment of that day). A corner carried
  more across than down turns the page, even one that dips down first; more down still pulls out
  a bookmark. Tested in Chrome and Firefox; a finger on a sideways iPad window does the same.
- **2026-12-21:** four hand-written link notes for surah 1 held words of the book's translation in a
  public file (`pitch-link-notes-quote-the-book`); reworded, with a test, and every tracked file
  measured against the private notes (five words in a row with the translation, eight with the notes). The public history still holds the old lines (waiting-list D8).
- **2026-12-21:** the last three known differences between the notes and the print, on the pages
  the demo shows, are mended: two commas and a closing quotation mark, each read on its page
  picture. Private build only. The row (`pitch-commentary-differs-from-print`) stays open for the
  measured remainder far from the demo.
- **2026-12-23, later still:** notes in surahs 27, 45, 46 and 65 show their quoted passages
  slanted (`pitch-notes-on-a-page-pictured-twice`, closed). A page picture the notes name that
  shows a page already pictured now gives only its new words. 26 verses' notes gained slant;
  one note, shared by 36:78 and 36:79, lost two slanted words. No surah is under 95 in 100.
- **2026-12-23, later:** the note on 87:1 shows the slant its printed page has (16 slanted words
  to 29; `pitch-surah-87-note-on-neighbour-picture`, closed). A page picture that repeats a page
  now gives its new words. Four verses changed, each gaining; no note lost slant. The measuring
  script counts the note words the build can set in one place, and that named four more surahs:
  `pitch-notes-on-a-page-pictured-twice` (closed the same day, above).
- **2026-12-23:** the notes a visitor is likeliest to tap away from the demo are read against the
  print, and the row is closed (`pitch-commentary-differs-from-print`): the 13 look-alike verses
  the six passages list, then Al-Fatiha, the Light verse, the openings of Ya-Sin, Ar-Rahman and
  Al-Mulk, the close of Al-Hashr and ten short surahs. 99 verses, 139 notes, 564 hand-read rows;
  82 verses changed their slant and no note's words changed. Words the capture misread in four
  of those notes are mended (14 rows). A browser test counts four of the notes' slanted runs.
  The reading also showed why whole quoted passages stayed upright in the short surahs: a note
  printed across two page pictures was read against one. The build now reads both; notes in 7
  surahs gained slant and none lost any (a second browser test counts three of them).
  Private build only. In the 4,604 notes nobody has read, about 2 slanted words in 100 (7 until 2026-12-31, by
  tests on the notes read by hand) still
  show upright on average; the agent accepted that for the pitch (waiting-list row A1), and the
  owner can widen the set.
- **2026-12-21:** the iPhone walk of the pitch build is whole (`iphone-walk-pitch`): a page turned
  by a finger and a bookmark, upright and on its side, with no fault found. One new app test and
  one new walk script.
- **2026-12-21:** the notes on the pages one page turn either side of the six passages are read
  for slant against the print (`pitch-commentary-differs-from-print`): 289 verses on those pages,
  824 hand-read rows for 199 of them, 324 slanted words gained and 37 wrongly slanted ones made
  upright, every one of the 37 checked on the print. The note for 17:99, shown twice, is shown
  once, and four notes cut where a sentence names a verse by number are whole again (5:82–83,
  19:30–33, 53:19–20; 9:37 was already right), and three lost paragraph breaks are back in 2:58
  and 2:62. A link that asks for a verse's look-alikes no longer shows the note first
  (`lookalike-link-shows-note-first`); the demo's step for 2:48 passed 20 runs of 20.
- **2026-12-21:** the pitch's open work was ranked with the other two goals' on the loop page
  (`.claude/loop/goals.md`; how: `docs/design/release-blockers.md`). First for the pitch that is
  ours: reading the notes one page turn either side of the six passages. (The list first named
  the tool that keeps what the owner sees on the iPad walk. That was a mistake found the same
  day: it was built in November, and what is left there is the owner's walk.)
- **2026-12-15, a change to the demo:** the "same root" panel is off in the pitch build too,
  as in every build, until our own root table is checked (owner's call). Step 6 of the demo
  script (2:255's roots list) is skipped until then; `VITE_ROOTS=1 make pitch` still shows it.
  Plan: `docs/design/own-root-table.md` (`roots-panel-back-on`).
- **Write the demo script:** done as a draft, [pitch-script.md](../skills/walk-app/pitch-script.md)
  (2026-11-09). The owner corrects it: the passages, the order, what "right" means.
- **2026-12-30, the owner's picks made the defaults:** the look-alike button wears two rings,
  on the drawer's sections and the share sheet too (`lookalike-button-own-sign`), and the page
  count under the slider shows only when pages are missing (`page-count-line-when-missing`).
- **Tag the backlog items on that path:** done, `"pitch": true` on 7 rows; `make issues PITCH=1`
  lists them. A fault found on a walk gets the tag too.

### Tools built for it

| What | Tool to make or change | Why |
|---|---|---|
| ~~**The pitch script**~~ done | `.claude/skills/walk-app/pitch-script.md`: the passages, then each tap in order, each with what "right" looks like | The first measure needs a fixed list of steps, or each walk counts something different |
| ~~**A one-command pitch walk**~~ done: `make pitch-walk` (and `make pitch-script` for the browser) | A script in `.claude/skills/walk-app/scripts/` (with a row in that skill's scripts table) and a make target, which walks the pitch script in the iPad simulator and prints "N of M steps pass" plus the pictures | Turns the main measure into one command anyone can run. **How it drives the app (2026-11-09):** the app gets a list of steps when it starts and works through them alone: open each passage, wait, tap, take a picture, write down what it measured. We chose that over a live helper that sends the app one command at a time, because the steps never change, so there is nothing to decide between them. One start of the app, turned on its side once, instead of one start per step (about 40 seconds each). |
| ~~**A "pitch" tag on backlog rows**~~ done | `"pitch": true` on `docs/issues.json` rows; `make issues PITCH=1` lists and counts them; the backlog check refuses any other value | The second measure, without re-reading 119 rows |

## Open

The open backlog rows for this goal are the ones tagged `"pitch": true` (`make issues PITCH=1`).
The steps below are the ones no single row holds.

Asked on 2026-12-28 (owner's page comments): another place for a verse's menu, so the
look-alikes are not passed over (`verse-menu-where-lookalikes-are-seen`), open with the rough
build that would answer it.

Read another batch of the notes by hand before the pitch (owner, 2026-12-29: about 7 slanted
words in 100 upright in the unread notes is not good enough for the room;
`pitch-notes-next-batch-by-hand`). Ya Sin, Ar-Rahman, Al-Waqi'ah and Al-Mulk are read in full
(172 notes, 2026-12-31), and so is the rest of the last juz (381 notes, same day). Next, if the owner
wants more: the notes the look-alike lists reach in three taps.

### What comes next, in order

1. **Sign in to Xcode** (the owner, about a minute), so the agent can sign the app and install it
   on the iPad for a year.
2. **Pause the work that is not on the path** until after the meeting: TestFlight to outside
   testers, HomePod and Siri, paid features, sharing between readers. Nothing is deleted; the
   rows stay in the backlog.
   *Changed by the owner, 2026-12-28:* a **demo** shelf of books is now part of the pitch, with
   the references on a verse, the people who gave them, and their site. It takes no money. Real
   purchases and sharing between readers stay paused. The plan and its rows are in
   `docs/design/books-and-references.md`.
3. **Walk the six passages on the owner's real iPad** (next, 2026-11-10). The app is on it and
   no longer closes on a touch, but every walk so far ran in the simulator, which missed that
   crash. Install with `make app-release-ipad DEVICE=…`, then walk the pitch script on the iPad:
   `docs/ipad-walk.md` is the list to tick through, with the other checks only the iPad can show.
   2026-11-10: the pitch build is on the iPad; the walk waits for the owner.

### Tools still to build, so the numbers come out the same every time

| What | Tool to make or change | Why |
|---|---|---|
| **The walk's own count written into the table** | A step at the end of the pitch walk that rewrites its rows of "The current numbers" | Since 2026-12-21 `make goal-numbers` counts the open faults and says when this page is behind. The walk still prints its count for a person to write in |
| **A reminder at the start of a session** | A SessionStart hook that prints this goal's current numbers and asks, with AskUserQuestion, if the session's planned work is on the pitch path | Stops the drift into setup work that this page was written to catch |
| **A goals skill, if this pattern sticks** | A small skill that reads `.claude/goals/`, says which goal is current, and shows its numbers | Only once there is a second goal; until then this page and the README are enough |

# Blockers

## Addressed

- None recorded yet.

## Open

- **The owner's iPad on the cable**, for the walk checks that only the real iPad can answer
  (most of the open pitch faults wait on it; see "The current numbers" below).
- **The owner's answers to the open settings questions** on the pitch path (`make issues PITCH=1`).
- **Tailscale on the iPad**, for walking the iPad together (`walk-the-ipad-together`). Checked
  2026-12-01: the laptop has it and is signed in; no iPad is on the private network yet.
- **The iPad on its side, on the cable**, for the one feature-check card the simulator cannot
  stand in for (`feature-links-hub`). Checked 2026-12-01: the iPad is not connected to the laptop.

# Measuring Success

### How we measure progress

| Measure | What it is | Where it lives |
|---|---|---|
| **The pitch walk passes on the real iPad** | A fixed demo script: open the app, go to the chosen pages, tap the look-alike verses, open the commentary, mark a mistake, and so on. Count the steps that work and look right. The goal is all of them, every time. | The pitch script (written, under Done), walked on the owner's iPad, not only the simulator |
| **Faults on the pitch path** | Open backlog items a scholar would hit during that script. The count should fall toward zero. | A "pitch" tag on backlog rows |
| **Verses that are demo-ready** | How many of the chosen passages are fully done: page, marks, look-alikes and commentary all right and polished. | A short list in the pitch script |
| **A date to show it** | When the demo is in front of them. Without a date, setup work keeps growing. | The owner sets it; it is tracked here |

The first one is the main measure. The other three explain why it passes or fails.

### The current numbers

| Measure | Value | As of |
|---|---|---|
| Pitch walk steps passing on the iPad | **17 of 17** a machine can check (2026-12-28, with three new steps: where else a verse is discussed, a contributor, and the library), in the iPad simulator on its side, in one run (`make pitch-walk`); 2 steps are by hand; not yet walked on the owner's own iPad. Walked again 2026-11-14 with the checks that ask the window for one page or two: 14 of 14 on the iPad mini on its side (one page) and the 13-inch iPad Pro on its side (two pages). Walked again 2026-12-01: 14 of 14 on the 13-inch iPad Pro (M4) simulator on its side; and every link the app answers (26 cards on the features page) opens where it says in that simulator, 26 of 26 (`make feature-check`) | 2026-12-01 |
| Pitch walk steps passing on the iPhone | **14 of 14** a machine can check, in the iPhone 17 simulator, upright and on its side (`make pitch-walk ON="iPhone 17"`, `UPRIGHT=1`); one page; each note shows The Study Quran's commentary before any scroll (upright, a card at the foot with the translation cut to two lines; on its side, standing beside the page), no line of the verse under the note, and on its side no line under the bars at the foot either (they step aside while the note stands beside the page; steps 3 and 4 walked again 2026-11-14); which way stays is the open decisions phone-note-lead and phone-note-sideways (docs/decisions/phone-note.md) | 2026-11-14 |
| Pitch steps passing in the browser (`make pitch-script`) | **16 of 16** a browser can check, in Safari's engine (the roots step is skipped while that panel is off); 2 steps are by hand | 2026-12-28 |
| Open faults on the pitch path | **15** (2026-12-23, late: the letter cut puts two letters in one region in some words, at least 18 of 284 on two pages, and the word tool draws those regions in the pitch build too; before that, 14, 2026-12-23, night: of the four pitch tests that needed a second try, two are mended in the test (one a fault of the test, the other's cause not checked); the other two passed 160 runs each and now say what they saw when they fail, so `pitch-tests-second-try-when-busy` stays open, suspected). Before that **14** (2026-12-23, evening: four pitch tests each needed a second try once, `pitch-tests-second-try-when-busy`, suspected). Before that **13** (2026-12-23, later still: the notes on a page pictured twice are fixed, `pitch-notes-on-a-page-pictured-twice`; no surah is under 95 in 100 placed). Before that **14** (2026-12-23, later: the surah 87 note is fixed, `pitch-surah-87-note-on-neighbour-picture`. One new row found by the count that fix added: in surahs 27, 45, 46 and 65 a page is pictured twice and its quoted passages stay upright, `pitch-notes-on-a-page-pictured-twice`). Before that **14** (2026-12-23: the commentary row is closed, `pitch-commentary-differs-from-print`: the look-alike verses the demo lists and the best-known verses are read against the print. One new row found while closing it: a note in surah 87 keeps about 13 slanted words upright, `pitch-surah-87-note-on-neighbour-picture`). Before that **14** (2026-12-22, later still: the three pitch tests that counted frames record until the note's leaving is over, `pitch-frame-count-tests-can-miss-the-motion`). Before that **15** (2026-12-22, late: the pitch test that needed a second try is fixed; it counted frames, and now measures the glide against time, `pitch-note-close-glide-test-flaky`. One new row found while fixing it: three tests beside it count frames the same way and could pass with nothing watched, `pitch-frame-count-tests-can-miss-the-motion`). Before that **15** (2026-12-22, later: that test needed a second try in the full check). Before that **14** (2026-12-22: the cut button in the Mistake pen's question is fixed, `mistake-ask-row-cuts-a-button`). Before that **15** (2026-12-21, late: one found while taking pictures for the marks design page: a long word's row of letters is cut at the edge of the Mistake pen's question at the width of an iPad on its side, `mistake-ask-row-cuts-a-button`). Before that **14** (2026-12-21, night: the iPhone walk of the pitch, `iphone-walk-pitch`, closed; a page turned by a finger and a bookmark were walked in the iPhone app, both ways up, with no fault). Before that **15** (the walk's row was tagged). Before the tagging **14** (2026-12-21, by the pitch tag): 9 open that are ours, 3 open that are the owner's (keeping what the walk shows, the 88-word root check, the offline check), 2 waiting on a real iPhone or the Mac install. Two more than before because the "same root" panel's two rows joined: the panel is off, so demo step 6 is skipped until it comes back. Before: **12** (`make issues PITCH=1`): 9 open (8 the agent's, most of them waiting on the owner's iPad on the cable or the owner's answer to a setting), 2 waiting on a real iPhone or the Mac install, 1 by-hand check (2026-11-28) | 2026-12-21 |
| Demo-ready passages | **6 of 6** in the iPad simulator, each note read against the printed pages (one wrong capital fixed, in 2:255). One gap: 10:15 → 19:73 has no note, so it is checked by picture only. The own notes of 18:62–82, and every other note on the pages the demo shows, are now read for slant against the print (108 verses, 2026-11-14). Not yet walked on the owner's own iPad | 2026-11-14 |
| Date to show it | not set | 2026-11-09 |

Update this table whenever a walk is run or the backlog is tagged, so it shows the trend.

### The tools that make this repeatable

The measuring only means something if it is done the same way every time. So each step runs
through a Claude tool (a skill, a hook, a make command) rather than by memory. Some exist
already; some still have to be built, and building them is part of the goal.

#### Already there: use these

| Step | Tool | What it does for this goal |
|---|---|---|
| Walk the demo | `walk-app` skill, `make drive` | Walks the app page by page in each device and saves a picture of each step; its checklist grows with every fault found |
| Run the pitch build | `run-app` skill (web), `native-shell` skill (`make app-run-ipad`, `make app-shot`) | Opens the real app, in the browser or the iPad simulator, at a given page |
| Put it on the iPad | `make app-release-ipad DEVICE=…` (`native-shell`, `crash-logs`, `app-setup` skills) | Runs the verse-touch test on the iPad's own OS in the simulator, signs with the paid team, installs, then opens the app watched and fails on a new crash report. `make app-crash-logs DEVICE=…` says what stopped the app if it closes |
| Count the open faults, and see if this page is behind | `make goal-numbers` (the `issues` skill) | Counts the rows tagged for the pitch and says when the number above differs |
| Track the faults | `issues` skill, `docs/issues.json`, `make issues`, `make backlog`, `make board` | One row per fault, rendered into the backlog page and the project board |
| Fix with a test | `testing` skill | Every fault found on the walk gets a test that would catch it coming back |
| Checks only a person can do | `manual-testing` skill | Parks the by-hand checks for the owner; each answer becomes a test |
| A choice that is felt, not read | `design-iterate` skill, `decide` skill | Builds the options live so the owner chooses by trying them; records the choice |
| Show something that moves | `record-demo` skill | A GIF or video of a turn or a drawer, for the owner to judge |
| Comments on a page | `development-manager:answer-page-comments` skill | The owner's comments on local pages turn into fixes |
