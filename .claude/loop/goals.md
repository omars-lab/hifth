# Move the three goals forward, count, and stop when it stops paying

*The question this page answers: what does a session do, pass after pass, to move Hifth's goals,
how does it know a pass moved anything, and when does it stop?*

*Written 2026-12-02, when the owner asked for one loop prompt holding every session's open
tasks. It replaces four sessions' task lists: after this page, the open work lives here, on the
goal pages and in the backlog, and nowhere else.*

Paste everything under **The prompt** into `/loop` with no interval, so the session sets its own
pace. This page is meant to be enough on its own for a session with no memory of the last one.

Two older loop pages still hold the detail for their own kind of pass, and this page points at
them instead of repeating them: `.claude/loop-prompts/operational-readiness.md` (a launch pass)
and `.claude/loop-prompts/walk-and-fix.md` (walking the app and fixing what the walk finds).

## The short version

0. **Groom the tasks** (below, "Keeping the task list on the goal"): the session's task list
   and this page's task tables hold only what moves the goal now. Anything of low urgency
   becomes a backlog row and leaves both.
1. **Count**, cheaply: the quick counts every pass, the slow ones only when due (below). Never
   copy a number from this page.
2. **Pick** the free task that moves a goal's main number most for the effort, the pitch first.
   Say which goal it serves and which use case (who it is for, from `make use-cases`); a task
   with no use case either gets one written or is said out loud to serve none.
3. **Do it**, test first, in the worktree that already carries that work.
4. **Write it down** the same turn: the goal page, the backlog row, `docs/tasks/done.md`, and one
   line in `.claude/loop/passes.md`.
5. **Check the stop rules.** If one holds, stop the loop and give the owner one list.

```mermaid
flowchart TD
  groom["Groom: low-urgency tasks<br/>go to the backlog, off the lists"] --> count
  count["Count each goal's numbers<br/>with its commands"] --> pick["Pick the free task that moves<br/>a main number most for the effort"]
  pick --> free{"Anything free<br/>to build?"}
  free -- "no, all waits on the owner or a device" --> check["Run the cheap check on each block:<br/>is it really still blocked?"]
  check --> stop["STOP: one list for the owner,<br/>most work freed first"]
  free -- "yes" --> build["Test first, then the fix,<br/>in the worktree that carries the work"]
  build --> record["Same turn: goal page, backlog row,<br/>done.md, one line in passes.md"]
  record --> rules{"Did a number move or a row close,<br/>in this pass or the last?"}
  rules -- "yes" --> count
  rules -- "no, two passes in a row" --> stop
```

## The three goals

Each has its own page in `.claude/goals/`. Read the page before working on its goal; the page,
not this summary, is the record.

| Goal | In one line | Its main number | Page |
|---|---|---|---|
| **The pitch** (first) | A demo good enough to show The Study Quran's team, so they want to work with us: a few verses done beautifully on the iPad, their commentary beside the scripture, shown privately | Pitch walk steps passing **on the owner's real iPad** (the simulator already passes) | `study-quran-pitch.md` |
| **The App Store launch** (beside it) | Hifth in the store for iPad, iPhone and Mac, and able to hear about and fix a problem within days | Open launch rows that would stop an upload or a review | `app-store-launch.md` |
| **hifth.app** | The front page, the app at /read, and the Mac-app email list, live and working | How many of its five "done looks like" lines hold on the live site | `hifth-app.md` |

The pitch comes first when two free tasks are otherwise equal. A task that serves no goal waits
unless the owner asks for it.

## How to count (step 1 of every pass)

Write each new number and today's date into the goal page's "The current numbers" table. A
command that fails or cannot run is written down as "could not run", never as a pass.

**Do not rerun everything every pass.** That is the waste the stop rules count.

- **Every pass (seconds):** `make issues PITCH=1`, `make issues LAUNCH=1`, `make issues SITE=1`
  (one goal's open rows each), `make issues NOGOAL=1` (open rows that name no goal), `make goals`,
  `pnpm gate:decisions`.
- **First of all, since 2026-12-21:** `make goal-numbers`. It prints each goal's count from the
  backlog and says when a goal page shows a different number, so a page that has fallen behind
  is corrected before any task is picked.
- **The goal this pass worked on:** the commands in its table that measure what the pass changed.
- **The slow ones** (the pitch walk, the feature check, the release run, the restore check,
  start-up time, the full push checks): only when what they measure changed, or when the last
  reading on the goal page is older than the "good" age in the table. Otherwise carry the last
  reading forward with its own date.
- **Before any run longer than a few minutes** (the full push checks, the walk, start-up time),
  read the laptop's load (`uptime`; the second number is the last five minutes). Above about 24
  on this 18-core laptop, other projects' builds make the Firefox checks fail at random
  (`firefox-checks-fail-under-load`). Do work that needs no long run, and start the run when it
  drops. A run that fails under that load counts as wasted in the pass log.

<details>
<summary>The pitch</summary>

| What | Command | Good |
|---|---|---|
| The demo walked in the real iPad app, in the simulator | `make pitch-walk` (iPhone: `ON="iPhone 17"`, upright: `UPRIGHT=1`) | every step a machine can check passes (14 of 14 when written) |
| The demo in the browsers | `make pitch-script` | the same |
| Every link the app answers opens where it says | `make feature-check SIM=<simulator id>`, or `DEVICE=…` for the real iPad | every card passes (26 of 26 when written) |
| Open faults a scholar would hit | `make issues PITCH=1` | falls toward zero |
| Demo-ready passages, and the date to show it | the goal page's table | 6 of 6; a date set by the owner |
| A card of things for the owner to look at | `make check-card FILE=… SIM=<id>` | it shows; the owner answers |

The number that matters is the walk on the owner's own iPad (`docs/ipad-walk.md`), which no
simulator run stands in for. Name the simulator; never let "booted" pick one. Do not use the
"iPad Pro 13-inch (M5)" simulator, which another line of work keeps.

</details>

<details>
<summary>The App Store launch</summary>

| What | Command | Good |
|---|---|---|
| Open launch rows | `make issues LAUNCH=1` | zero except the upload itself |
| Rows the goal page forgot | `node .claude/skills/issues/scripts/goal-names-every-row.mjs` | prints none |
| Owner steps waiting | the goal page's "Blockers, Open" | falls |
| Age of the last practised restore | `make hifth-app-backup-status` | under 30 days |
| Age of the last clean release run | `make app-release KEEP_VERSION=1` (stops at the locked upload) | under 14 days |
| Store reviews unanswered | `make app-store-reviews ARGS=pull` | zero |
| Tests that passed only on a second try | `make second-tries` | zero |
| Each laptop tool's own database login | `make db-logins-check` | all four connect (after the owner's steps) |
| The database's rules and tests | `make qul-store-check`, `make notify-db-test` | pass |
| Sign-in, list and accounts tests | `node --test apps/landing/lib/*.test.mjs` | all pass |
| Open decisions | `pnpm gate:decisions` | passes; count the open ones |
| Session notes not yet folded into skills | count `folded: no` in `docs/retros/` | zero |

A launch pass follows `.claude/loop-prompts/operational-readiness.md` for its steps.

</details>

<details>
<summary>hifth.app</summary>

| What | Command | Good |
|---|---|---|
| Is the site ready for an upload | `make hifth-app-ready` | every line a tick |
| The live site answers and is this commit | `make hifth-app-verify` | passes |
| Can the sign-up form reach its list | `make hifth-app-list-door` (on main since pull request #675) | says yes (it got a refusal when written) |
| How many addresses are on the list | `make hifth-app-list-count` | 1 after the first test sign-up |
| The daily clean-up, tried here | `make hifth-app-tidy-try SUPABASE_WORKDIR=<dir>` | runs clean |
| The five "done looks like" lines | by hand today, from the goal page | 5 of 5 |

`make goal-numbers` counts this goal's rows (since 2026-12-21).

</details>

<details>
<summary>Every goal</summary>

| What | Command |
|---|---|
| The goal pages keep their outline | `make goals` |
| The backlog pages match the backlog (built on each machine, never checked in) | `make local-pages` |
| Start-up time and download size (before a demo, or when the size check trips) | `make lighthouse`, `pnpm gate:budget` |
| Every check a push runs, recorded so the push itself is quick | `make pre-push` |

</details>

## Rules added 2026-12-21

Added when the owner asked for one ranked list across the three goals. They add to the rules
on this page; none replaces one.

- **Weeks first.** A block whose answer takes weeks (a permission email, a review by someone
  outside) is named to the owner at once and ranked first on their list, so the wait starts
  early. Everything else is ranked by work freed for the effort.
- **A check or a review in the background never stops the pass.** While a push's checks or a
  review run, take the next free row. Only when every row left waits on a check, a review or
  the owner does the pass end.
- **Records ride on the feature's branch.** A goal page, this page, the pass log, the done list
  and the waiting list are committed on the branch of the work they describe. They are never a
  pull request of their own.
- **Ask "is the reason still true?"** before repeating a blocker. A blocker's row can stay open
  after its reason has gone (the first upload happened; a later decision replaced it). Check
  the reason, not only the row's state.
- **Group the owner's steps by the step.** One sitting with the iPad frees six rows; the owner
  sees one line for it, with what it frees.
- **Groom with the shared skill when it is installed** (`loop-manager:prioritize-tasks`), then
  apply "Keeping the task list on the goal" below for what is particular to this repo.

## Keeping the task list on the goal

*Asked by the owner on 2026-12-15: "groom our tasks, keep our tasks focused on the goal, and if
low urgency stuff is added either to it or our task list, we move low urgency stuff to the
backlog.md and remove from task list".*

Two lists drive a pass: the session's task list (TaskList) and this page's task tables ("Free
to build now", "Waiting on the owner or a device"). Both stay short and on the goal. The
backlog (`docs/issues.json`, shown as `docs/backlog.md`) holds everything else.

```mermaid
flowchart LR
  new["A task is added<br/>to either list"] --> q{"Does it move this goal's<br/>main number now, or unblock<br/>something that does?"}
  q -- "yes" --> keep["Keep it on the list"]
  q -- "no: low urgency" --> row["Write or update its backlog row<br/>(make backlog)"]
  row --> off["Take it off the task list<br/>and off this page's tables"]
```

- **When:** at the start of every pass, and the moment a task is added to either list.
- **Low urgency** means it moves no goal's main number now: polish, a someday idea, a check
  that is not due, a step waiting weeks on something else, or work for a goal this session is
  not on.
- **Moving it:** first the backlog row (its id, what it is, why it waits, and the goal tag
  `pitch`, `launch` or `site` if any), then `make issues-doc backlog roadmap`, then delete the
  task (TaskUpdate `deleted`, with the row's id in its subject so the deletion guard finds it),
  then strike or remove its line here. The row comes first, so nothing is lost.
- **The owner's own steps** stay on "Waiting on the owner" only while they block the goal now;
  otherwise their backlog row (owner `user`) is enough.
- **Finished tasks** follow the archive-tasks skill (done.md and the goal page), not this rule.

## The open tasks (accepted 2026-12-02 from four sessions)

This list is where the loop starts, not a second backlog. Each task names its backlog row; the
row and the goal page are the record. When a task finishes or changes, change the row and the
goal page, and strike the line here in the same commit. A task found later goes in the backlog,
not here.

Unmerged work the loop must continue, not redo:

| Worktree | Branch | State when written |
|---|---|---|
| `../hifth-walk` | a fresh branch off main | nothing unmerged; **the loop's home**: this page and the pass log are always edited here, whichever worktree the task itself was in, so the stop rules count from one file |
| `../hifth-auth` | `launch-after-675` | Its 2 commits from 2026-12-02 are taken onto the loop's branch (2026-12-04). **Keep the worktree for now:** six page-comment thread files there each hold one line the main checkout lacks (one is a reply of 2026-11-16 that exists nowhere else). Copy those lines into the main checkout's threads, then remove the worktree and the branch |
| none (branch only) | `fold-retros-pass3` | 1 commit from 2026-11-20: session notes folded into the skills. Read it; merge what still applies, on the next feature's branch |
| none (branch only) | `sign-in-retro` | 2 commits from 2026-11-15: the session note for the sign-in research. Same as above |
| `.claude/worktrees/agent-a0e2b8f6fa039ee74` in the main checkout | `app-links-chips-review` | 1 commit from 2026-11-12: a comparison of our app links with another approach, and a plan. Read it; give it a backlog row or close it |

Found 2026-12-02 by listing every branch with commits main does not have
(`git branch --no-merged origin/main`). Run that again when this table looks stale. A branch
called `native-shell` (last touched 2026-09-30) is old work main has long passed (pull request #157). Its worktree `../hifth-native` holds only page-comment files; remove it once those are saved.

Before editing in a worktree, run `ListAgents`. If a session is still working there, send it the
task instead of editing under it.

### Free to build now, best value for effort first

Ranked 2026-12-21 across all three goals, at the owner's ask (how: `docs/design/release-blockers.md`).
The order: a wait of weeks is named first; then what moves a goal's main number most for the
effort; the pitch first when two are equal. A finished row is deleted from this table in the
same commit that writes its line in `docs/tasks/done.md`.

| # | Task | Goal | Backlog row | Done when |
|---|---|---|---|---|
| 2 | **The design pages the owner asked for on 2026-12-21, one group of features at a time** (`docs/design/feature-design-pages.md` has the order; the `design-feature` skill has the shape). Next: none left to write. The links and sharing page (`design-page-links`), the last of the ten, answers on the design site (2026-12-22, pull request 727). Now the free launch rows in row order: the store listing's stale sentences, the apps' old-address links and Copy's unsaid hops and the hops in an answer to another app are fixed (2026-12-22); the "same root" rows fix is merged with its one re-taken picture, and hifth.app was uploaded once (both on the owner's yes, 2026-12-22). Found while checking the upload and fixed in the code: the site called its data files unchanging for a year (`data-files-told-never-change`; readers get it with another upload, waiting-list row T11). The three free sign-in defects are fixed (`account-says-no-copy-after-copy-switched-off`, `second-device-still-says-signed-in-after-delete` and `server-switch-off-blocks-deleting`, 2026-12-22). A kept juz is now brought up to date once per version of the app (`pinned-juz-keeps-old-data-files`, run and fixed 2026-12-22). The old pictures after an upload are explained and fixed in the code (2026-12-22: the site's header file gives every picture, style, script and font a cache line, and the release refuses one without); what is left there waits on the owner's pick (waiting-list row D24) and the next upload; the full release check from a clean copy of main found no file without a cache line. The pitch test that needed a second try is fixed (2026-12-22: it counted frames; it measures the glide against time now). A push that changes the app's code runs the app's own tests (2026-12-22). The three pitch tests that counted frames record until the motion is over, and the check of a jump marked right after the page loads waits for the save (both 2026-12-22). The Pencil's setting shows on an iPad only (2026-12-23, seen in both simulators). In an iPad window that shares the screen, the top bar keeps clear of iPadOS 26's window buttons (2026-12-23). The app's own tests run inside the iPad app too, and the Mac app has a saved picture (2026-12-23). Next: row 3 of this table, `tajweed-colours-on-the-letter` first (the owner's ask; it names no goal and is large; before the rough build shows letters, know that the letter cut itself is wrong in some words (`letter-cut-two-letters-one-region`, pitch: at least 18 of 284 cut words on two pages; a mend is in as an option that is off; later that day: dots on the wrong letter measured on 32 pages and a mend built as an option that is off, the ending kaf then final meem found cut wrong in 9 of 12 words; later still: its cause found (the meem hangs from the kaf's foot by a thin neck, under the kaf's stroke) and a mend built as an option that is off, which changed exactly the 30 words judged wrong on seven pages and none of the 27 judged right, two of the pages held out and judged before the rule's answers were read; next there is old beside new pictures for the owner); the first slice is built, 2026-12-23, in the build only: from a place in the rule data's text to the printed letters it covers, measured over all 60,057 places, 47,049 of them on letters the build can outline; next is a rough build in the app behind the tajweed switch). A fault found on the way was fixed 2026-12-23: a look-alike file or a tajweed file that got no answer once was never asked for again (`lookalike-file-missed-once-never-asked-again`); the same fault in the root and pitch files is `root-and-pitch-files-missed-once-never-asked-again`. `pitch-tests-second-try-when-busy` was worked 2026-12-23: two of the four tests are mended in the test (one a fault of the test, the other's cause not checked), and the other two, which passed 160 runs each, now say what they saw when they fail; the row stays open until one shows again, and no more repeat runs are owed. `sign-in-limit-when-open-to-everyone` now waits on the owner: two researchers and a checker read it up on 2026-12-23, and the pick is on its own page (`docs/design/sign-in-limit.md`; waiting-list row D31). The build that follows, `sign-in-start-writes-nothing`, waits on that pick; `cloudflare-limit-rule-no-read-back` now waits on the owner: the read-only look is built (2026-12-23), and Cloudflare refused the saved key for it (waiting-list row T14). `launch-artwork-font-or-drawings` now waits on the owner: the page that sets the three verse-number markers side by side was built 2026-12-23 (`docs/design/verse-number-marker.md`; waiting-list row D30). `pitch-notes-on-a-page-pictured-twice` closed 2026-12-23: a named picture that shows a page already pictured gives only its new words; the picture rule is left alone now (three changes in a day). `pitch-surah-87-note-on-neighbour-picture` closed 2026-12-23: a picture that repeats a page gives its new words. `pitch-commentary-differs-from-print` closed 2026-12-23: the look-alike verses the demo lists and the best-known verses are read, 139 notes, and the build reads a note against every page picture it is printed on. For row 9's slice: the launch rows that counted as free were read on 2026-12-23; thirteen wait on an owner's pick or step and now say which, and two are free: `sign-in-limit-when-open-to-everyone` (read Apple's pages on the app proving it is the real app, then put the choice to the owner) and `launch-artwork-font-or-drawings` (one page that sets the two verse-number markers side by side, for waiting-list row D30). Both were done on 2026-12-23 and now wait on the owner (waiting-list rows D31 and D30). `link-checks-three-holes` closed 2026-12-23. `size-limit-5-kb-of-room` names no goal and waits. The four older saved pictures wait on the owner (`app-saved-pictures-out-of-date`, waiting-list row D26). The pages for the two left-out features, for the commentary beside the page, for look-alike verses, for marks, notes and bookmarks, for the page and getting around, for where the data comes from and for the record of what was opened, the review tool's design and the guide to asking a shaykh are written. | none: the owner's ask | `design-page-accounts`, then the other two `design-page-` rows | The page is on the design site in the skill's shape |
| 3 | **Tajweed colours on the exact letter**, then a rough build of our own rules on a few pages (`docs/design/left-out-features.md`), and a rough build of the review card for a shaykh (`docs/design/shaykh-review-tool.md`). State 2026-12-23: a rough build draws the rules on the letters of three pages (`make dev-tajweed-letters`); the owner's pick of the look waits (waiting-list row D32); next is colouring each letter's own pieces of ink. | none: the owner's ask | `tajweed-colours-on-the-letter`, `tajweed-own-rules`, `shaykh-review-card` | Each has its test, and the page says what the build showed |
| 9 | **A slice per pass, beside the main task, never the whole pass:** give twenty or so open backlog rows a goal (`make issues NOGOAL=1`), and fold one older plan from `.claude/plans/` into the goal pages. | all three | `backlog-rows-name-a-goal`, `older-plans-folded-into-goals` | The no-goal count falls each pass |

Taken off this table on 2026-12-21, the day it was written, because both were already built
and wait only on the owner: keeping what the owner sees on an iPad walk (`walk-feedback-capture`,
built in November; left is the walk itself, under O2) and the larger-text options
(`a11y-larger-text`, drawn with simulator pictures; left is the owner's pick, under O8). The
ranked list was made from a plan and goal pages some weeks old. Before a row goes on this
table, read its backlog row's last lines.

Not free yet, ours once an owner step lands: the Mac app's links and sign-in
(`launch-mac-links-and-sign-in`, after the Mac is on the app's store record), Sign in with
Apple on the website (`launch-sign-in`, after sign-in is switched on), the root files' swap and
the panel's return (`roots-panel-back-on`, after the reviews). The front page has nothing free:
its last "done" line waits on the test sign-ups.

Then whatever the goal pages' "What comes next" lists name as free. They are longer than this
table and are kept current.

### Waiting on the owner or a device

One batch, grouped by the step and not by the row, ordered by what each frees. Run the cheap
check before repeating any of these as a block (is the iPad on the cable, is the tool signed
in, did the owner already answer). Steps that are commands go in one hand-off script the owner
runs once. A finished row is deleted here once its goal page says so.

| # | What the owner does | Goal | Backlog rows | What it frees |
|---|---|---|---|---|
| O1 | **Send the three permission emails and set the date we stop waiting** (drafts: `docs/design/store-permission-emails.md`). Named first because the answer takes weeks. | launch | `launch-corpus-permission`, `launch-tajweed-permission`, `launch-recitation-permission` | The upload to Apple, unless tasks 1 to 3 above show a way without it |
| O2 | **One sitting with the iPad:** walk the six passages (`docs/ipad-walk.md`); the iPad on its side on the cable; Tailscale on the iPad; try sign-in; try the new layout and pick the verse-number ring; tap a hifth.app link once a store build is on it. | pitch, launch | the pitch rows, `walk-feedback-capture`, `feature-links-hub`, `walk-the-ipad-together`, `launch-artwork-font-or-drawings`, `launch-ios-entitlements`, `hifth-app-link-file` | The pitch's main number; the first real sign-in; two launch choices |
| O3 | **Switch sign-in on at hifth.app**, with its small steps: Apple's notice address, the invite codes, the privacy draft's questions, yes or no to the marks-copy table, Apple's logo artwork. | launch | `launch-sign-in`, `launch-account-deletion`, `sign-in-apple-notice-and-tickets-table`, `sign-in-invite-codes-made-and-set`, `sign-in-stays-signed-in-on-devices`, `sign-in-apple-logo-artwork`, `marks-copies-table-on-real-database` | Sign-in and account deletion can close; then the website's sign-in |
| O4 | **Three test sign-ups** (a Gmail "+" address, Outlook, iCloud Hide My Email), each ended with its leave link; then **Google Postmaster Tools** (waiting-list rows T3, T2). | hifth.app | `notify-mail-lands-in-junk` | The front page's last "done" line; then its one-week count to done |
| O5 | **App Store Connect:** add the Mac to the app's record; save the vendor number; the three store answers (EU trader, price, copyright line); the Arabic store name and a native reader's read of the Arabic listing. | launch | `launch-mac-sandbox`, `launch-mac-links-and-sign-in`, `launch-store-answers` | Apple's check of the Mac package; the download numbers; the listing |
| O5a | **Look in Xcode for the two App Store certificates, and say yes or no to new ones** (Settings, Accounts, Manage Certificates). Found 2026-12-21: this laptop's keychain no longer holds the App Store certificate or the Mac installer one, so the release command stops at its first step. | launch | `store-certificates-missing` | Signing for the store, Apple's own check, and the release command running clean again (22 days on 2026-12-21; the target is under 14) |
| O5b | **The first store release itself:** a yes to the upload once the certificates are back (O5a). The lock, the build without the two features and the release command are ready and tested; the two lines for readers (the store page, the support page: drafts on `docs/design/store-listing.md`) go out with it. | launch | `store-release-without-the-two` | The app is in the store |
| O5c | **Merge the shared "prepare for release" skill in the plugin repo, then install it** (branch `prepare-for-release`, five commits; the other session reviewed it, its seven findings are fixed, and it was run on three repos). Land it before the other branch there that claims the same version. | all three | waiting list T6 | Later passes make the ranked list with one skill |
| O6 | **The 88-word blind check** (`make own-roots-sample`), then the 1,601-word root review (waiting-list row T1), then merge the root validator's two pull requests. | all three | `root-sample-blind-check`, `own-root-table`, `roots-panel-back-on` | The "same root" panel comes back, and demo step 6 with it |
| O6a | **Send the email to the authors of the open grammar our root table is built with** (waiting-list row T7; draft: Email 4 in `docs/design/store-permission-emails.md`). Its newest version is labelled non-commercial; the version we hold is labelled for any use with credit. Found 2026-12-21. Not needed for the first store release. | all three | `own-root-table` | The "same root" panel can come back with its licence position in writing |
| O7 | **Database:** reset the owner password and stop saving it, turn on two-step sign-in, switch off the old keys. | launch | `database-tool-logins-owner-steps` | One leaked password can no longer read the list |
| O8 | **Decisions waiting:** a public repo for each release's source (waiting-list row D2); whether the website keeps streaming the recitation; larger text; the faint tajweed marks; developer keys; the open settings on the pitch path; may the validator compare root totals (D4); the lawyer's read of the licence. | all three | `laptop-publish`, `launch-website-recitation`, `a11y-larger-text`, `launch-dev-key-in-app`, `launch-dev-key-on-site`, `root-validator-corpus-totals`, `gpl-and-the-app-store`; `pnpm gate:decisions` lists the rest | Each frees its own build |
| O9 | **Set the date to show the demo.** | pitch | the pitch page's numbers | Stops setup work growing |
| O10 | **Small yeses and looks:** practise the site's undo once on the live site; one test "Report a problem" from the simulator; the Android verify-box look (T4); let the Mac keyboard test run while away; delete the merged branches on GitHub. | launch, hifth.app | `launch-site-undo`, `launch-support-mail-arrives`, `notify-check-box-cut-on-phone` | Four by-hand checks |

## When to stop

The loop exists to move numbers. When it stops doing that, it stops. Check after every pass:

1. **Nothing moved, twice.** Two passes in a row where no number in a goal page's table changed
   and no backlog row closed. A pass whose only output is its own note, a recount, or a redrawn
   page counts as nothing moved.
2. **Everything free is gone.** Every task left waits on the owner or a device, and the cheap
   check was run on each one and written next to it.
3. **The same failure twice.** The same test, command or approach failed in two passes with no
   new evidence between them. Write it up in `docs/issues/<slug>.md` and stop on that line of
   work; stop the loop if it was the only free line.
4. **Waste.** In the last five passes, more than two had their result thrown away (a run redone
   after a later fix, a build nobody used, the same checks run twice on one commit).
5. **A one-way door.** The next step publishes, uploads, sends, spends real money or deletes,
   and the owner has not said yes in the chat. Park it, take another task; stop only if nothing
   else is free.

On stopping: end the loop (`ScheduleWakeup` with `stop: true`), and send the owner one message
with which rule ended it, what moved since the loop began, and one list of what is waiting on
them, most work freed first. Do not restart on a timer; the owner restarts it.

A block alone is never a reason to stop: work around it (a draft, a switch that is off, the
half that needs no answer), write it on the goal page's blockers, and move to another line. A
block that holds up weeks of work is named to the owner in one line, early, without stopping.

### The pass log

After each pass, add one line to `.claude/loop/passes.md` (make the file on the first pass),
always in the `../hifth-walk` worktree, and commit it with the pass's other records there:

```
2026-12-02 pass=1 goal=pitch task=P4 minutes=40 moved="open pitch faults 12→11" closed=1 used=yes
```

`moved` names the number and its old and new value, or `none`. `used` is `no` when the pass's
result was thrown away. The stop rules are counted from this file, so a pass that moved nothing
says so.

## Starting in a new session

1. Read `CLAUDE.md`, `.claude/goals/README.md` and the goal page of the task you pick.
2. Start the session in the main checkout (`/Users/omareid/Workspace/git/hifth`), where this
   page is once main is up to date (`git -C . pull --ff-only` if `.claude/loop/` is missing).
   Edit in a worktree, never the main checkout, which other sessions share. Run
   `git branch --show-current` before every commit. Stage files by name; never a
   `.page-comments` file.
3. Set the shell up once (the plain shell has Node 18, which fails here):

   ```
   export PATH="$HOME/.local/bin:$HOME/.nvm/versions/node/v22.22.3/bin:/opt/homebrew/bin:$PATH"
   ```

   Run the iPad build, the walks and `git push` with `env -u CPATH`.
4. On a new branch, run `intent start <backlog row>` before the first commit.
5. A commit and a push each run checks for a few minutes. Run them in the background, send the
   output to a file, and do not edit the worktree while they run.

<details>
<summary>Never without the owner's yes in the chat</summary>

Uploading a build to Apple · uploading hifth.app or switching sign-in on there · setting a
secret on the live site · changing the live database · sending an email (draft it) · a new
signing certificate · re-taking the golden pictures (show the diff first) · the Mac keyboard
test while the owner is at the laptop. The Study Quran's words never go in anything committed;
tests use made-up text. Secrets are never printed or decrypted to the terminal. Device ids,
account ids and addresses stay out of files and chat.

</details>

## How a task closes (added 2026-12-21)

Each pass opens one session task for the work it takes on. It closes in this order:

1. **Find the evidence:** the commit, the pull request, and the check that ran with what it
   printed. No evidence, not closed: the task stays open and the pass log says why.
2. **Write the record:** a dated line with the commit in `docs/tasks/done.md`, in the task's own
   words; the goal page's "Done"; the backlog row's status and its question's heading.
3. **Take it off every open list:** this page's tables, the goal page's "Open", the waiting list
   (`raid.py done` or `decide`).
4. **Then** mark the task completed, and delete it once the record is merged. Record first,
   delete second; the `task-management-manager:archive-tasks` skill does steps 2 to 4.
5. **A task that waits on the owner is never closed as done.** It stays open with "Waits on the
   owner: …" in its description, and has a row in `docs/raid.md`.

Check: `make goals`, `pnpm gate:issues` and `make raid` all pass after the records.

## What the loop does without asking, and what needs the owner (added 2026-12-21)

The project's `CLAUDE.md` and the list "Never without the owner's yes in the chat" above hold the
rules. This table adds only the answers the loop kept asking for.

| The loop does it without asking | Since, and from where |
|---|---|
| Merge its own pull request in this repo when its checks pass (`gh pr merge --merge`), then start the next branch off fresh main in the same worktree | 2026-09: the owner's standing merge approval for hifth |
| Upload the design pages after a merge that touches `docs/` (`make design-site-publish` from main) | 2026-12-09: the "Every design is public" rule in `CLAUDE.md` |
| That upload looks for keys, private ids and addresses by itself and stops if it finds any (`make design-site-scan` is the look alone). Read the changed pages and pictures too, for an open security hole told in words. Clean: upload. Not clean: fix it first, or ask | 2027-01-01, the owner: "standing auth to upload design pages so long they dont contain any keys, security vulns, etc" |
| Rebuild the app in the simulator and walk it; run every reading-only live check (`make live-check`, `make hifth-app-list-door`, `make hifth-app-backup-status`) | 2026-10-07 (walks) and 2026-12-05 (checks): both only read |
| Move a low-urgency task to the backlog and delete it from the lists | 2026-12-15: the owner's words, quoted in "Keeping the task list on the goal" |
| Add a row to the waiting list, and record an answer the owner gave in the chat | 2026-12-10: "Keep the RAID log current" in `CLAUDE.md` |
| Spend a few cents of model or machine time on a check that settles a question | The global rule "Spend is not the gate; ROI is" |

| It needs the owner | Since, and from where |
|---|---|
| Everything on "Never without the owner's yes in the chat" | this page, 2026-12-02 |
| Merging in the validator's repo or the shared plugin repo | 2026-12: the safety check refused the validator merge twice; the merge approval names hifth only |
| A change to the live database's settings, or a restart of it | 2026-12: the safety check refuses it even with a yes in the chat; the owner runs that step |
| Saving or replacing a secret | 2026-11-13: `CLAUDE.md`, "Saved secrets go through make only" |
| Rewording or cutting a rule on this page or in a skill | The global rule on changing instructions: tested first, or asked |

## Before the first pass: check what could halt it (added 2026-12-21)

Run these once at a fresh start, after "Starting in a new session". A fail the loop can mend, it
mends. Any other fail joins the one batch for the owner, with the work it holds up, and the
loop takes a task that does not need it.

| # | Check | Command | A pass prints | On a fail |
|---|---|---|---|---|
| 1 | Node is new enough and the label tool is on the path | `node -v` and `intent status` | `v22` or newer; the branch's task | Set the path as step 3 of "Starting in a new session" says |
| 2 | GitHub is signed in | `gh auth status` | "Logged in" | The owner runs `gh auth login` in their own terminal |
| 3 | The saved keys are whole and each Cloudflare key still works | `make env-check` and `make cf-tokens` | names, shapes and days left; no values | The `secrets` skill; renewing a key is the owner's |
| 4 | This laptop can release | `make app-release-setup` | "ok" on each line | Each "missing" line names its page; a new certificate is the owner's yes |
| 5 | The live site's list and database answer | `make live-check` | exit 0 | Rerun once (a slow network fails it); then the `manage-database` skill |
| 6 | Who else is working here | `git worktree list` and `ListAgents` | the worktrees in "Where each open task lives" | Hand the task to the session already on it; never edit its worktree |
| 7 | What already waits on the owner | `make raid` | the open rows | Do not ask a row again; add `raid.py asked` if it comes up |
| 8 | The iPad is on the cable (only for a pass that needs it) | `xcrun devicectl list devices` | the iPad, "connected" | Take a task that needs no device; the iPad sitting is on the owner's list |
| 9 | The page-comments server and the watcher (only when a pass edits a served page) | `.page-comments/run serve` | the port it serves on | Start it in the background; stop it when the pass ends |

What past sessions show (read 2026-12-21 from the last two loop sessions' logs, counts only): the
owner was asked a question 9 times in each; 19 commands were refused for reaching outside the
worktree; 14 were stopped by a hook. So: keep every command inside the worktree and its
scratch folder, read a hook's message and fix the habit it names, and hold questions for the
one batch.

<details>
<summary>What the shared loop checker still flags on this page (2026-12-21), left for the owner</summary>

The loop plugin's checker lists 10 points. None was changed, because each is a rename or a new
rule, and those are the owner's call.

- **Six are a different heading for a section this page has:** the numbers ("How to count" and
  each goal page's "Measuring Success"), one pass's steps ("The short version"), the task rows
  ("The open tasks"), the never list (folded under "Starting in a new session"), the
  everything-blocked stop rule (rule 2), and the commit line (this repo's commits end with
  `Intent-` lines, not a `Loop-Round:` line).
- **Four are real gaps, each a new rule to choose:** a cap on the number of passes; a line that
  the owner saying stop ends the loop; who reviews the loop's work and how often; and which
  files a pass may never change (the counting commands, the stop rules).

</details>

## The prompt

> Continue Hifth's goals loop, following `.claude/loop/goals.md` (its "Starting in a new
> session" first, if this session has not done it). Each pass: first groom the tasks as its
> "Keeping the task list on the goal" says, so the session's task list and the page's task
> tables hold only what moves the goal now, and every low-urgency task becomes a backlog row
> (`make backlog`) and leaves both lists (use `loop-manager:prioritize-tasks` for it when that
> skill is installed); follow "Rules added 2026-12-21" (weeks first, a running check never
> stops the pass, records ride on the feature's branch, check a blocker's reason is still
> true); close each task as "How a task closes" says, and do not
> ask what "What the loop does without asking" already answers; then run the quick counts in "How to
> count", plus the commands for the goal the last pass touched, and write them, with today's
> date, into that goal page's numbers table; run a slow count only when what it measures
> changed or its last reading is too old. Edit this page and the pass log only in the
> `../hifth-walk` worktree. Pick the task from "Free to build now" (then from the goal pages' "What comes
> next") that moves a goal's main number most for the effort, the pitch first when two are
> equal, and say in one line why it is the pick, with the goal and the use case it serves. Continue unmerged work in the worktree and
> branch the page names; check `ListAgents` first and hand the task to a session still working
> there. Write the test first and watch it fail for the real reason, then fix it. If a task
> waits on the owner, look for a way around it, write the block on the goal page, and take
> another; never do anything on the "never without the owner's yes" list. The same turn a task
> finishes: move it to Done on its goal page with the date, update its backlog row, add a dated
> line with its commit to `docs/tasks/done.md`, strike it on this page, and add one line to
> `.claude/loop/passes.md`. Small fixes and records ride on the next feature's branch; merge
> your own pull request when its checks pass. After each pass check the five rules in "When to
> stop"; if one holds, end the loop with `ScheduleWakeup` `stop: true` and send the owner one
> message: which rule, what moved since the loop began, and one list of what waits on them,
> most work freed first. Otherwise tell the owner in one sentence what moved and go on.
