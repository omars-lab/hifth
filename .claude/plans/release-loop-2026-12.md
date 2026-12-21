# Plan: one ranked list to all three goals, a loop prompt that works it, and a shared "prepare for release" skill

*Written 2026-12-21 for the owner's asks of that day: "put together a plan on how we can continue
to loop to reach our ultimate goal, prioritize a list of release blockers we need to address";
"work with the groom-loop-prompt-tasks session on a general prepare-for-release skill we add to
our generic skill marketplace"; "are we working against a loop prompt? do we need to improve it
in the process?". The owner chose the target: **all three goals, one list** (the pitch demo, the
App Store launch, the hifth.app front page).*

## Context

- **There is a loop prompt, and it is stale.** `.claude/loop/goals.md` (written 2026-12-02) is
  the page a `/loop` session follows. Its "free to build" table is mostly struck-through rows.
  Its pass log file (`.claude/loop/passes.md`) does not exist, though the stop rules count from
  it. The App Store goal page it leans on was last counted on 2026-11-29, before hifth.app went
  live, so several "blockers" on it are already done.
- **Nothing ranks the blockers across the three goals.** Each goal page has its own list; the
  backlog has 25 open rows tagged for the launch, 14 for the pitch and about 13 for the front
  page. Many wait on the same few owner steps.
- **The heaviest App Store blocker may have moved.** The upload to Apple is locked because the
  store build carried word-root data under a licence (GPL) that conflicts with the App Store.
  Since 2026-12-15 the "same root" panel is off and none of that data ships. One build step,
  the one that finds look-alike verses that repeat word for word, still reads it. If that step
  reads the print's own spelling instead (as the letter dividing lines have since 2026-12-10),
  the store build is free of that data, and the lock becomes a question the owner can answer,
  not a wait of weeks on a permission email. **This is unproven until step 2a below lists
  everything in the build that comes from that data.**
- **No shared skill does this.** A survey of the plugin marketplace found skills for goals,
  the waiting-on-you list, loop prompts and grooming, but none that finds and ranks what blocks
  a release. The work in Part 1 is the first real run of what that skill should do.

## The short version

1. **Recount** the three goals, so the list is built on today's facts.
2. **Rewrite the loop prompt's two tables** from the ranked list below, add its missing pass
   log, and harden it so it does not stop to ask.
3. **Work the list**, top first, one pull request per finished feature. Records ride on that
   feature's branch.
4. **Give the owner one batch** of the steps only they can take, ordered by what each frees.
5. **Build the shared skill** with the groom-loop-prompt-tasks session, using this run as its
   test case.

```mermaid
flowchart TD
  groom["Groom: off-goal tasks go to the backlog"] --> count["Count each goal's numbers"]
  count --> pick{"Top free item<br/>on the ranked list?"}
  pick -- "yes" --> build["Test first, then build it.<br/>One pull request per feature"]
  build --> record["Same turn: goal page, backlog row,<br/>done list, pass log"]
  record --> groom
  pick -- "no: all wait on the owner" --> batch["STOP: one batch for the owner,<br/>most work freed first"]
  build -. "a review or a long check runs" .-> pick
```

## Part 1: the ranked list

Rule for the order: a block that costs weeks is named first; then what moves a goal's main
number most for the effort; the pitch first when two are equal.

### Mine: free to build now

| # | What | Goal | Why it is here | Done when |
|---|---|---|---|---|
| 1 | **Recount all three goal pages.** Run each goal's counting commands, strike blockers that are done (hifth.app's uploads, the live list, the backups, the first database-login steps), and check every open launch row is named on the launch page. | all three | Everything below is ranked on these numbers; the launch page's are three weeks old | Each page's numbers table has a 2026-12 column, and the row-naming check prints nothing |
| 2a | **List everything in a store build that comes from the licensed word-root data.** A test that builds the store copy and fails if any such file is in it, like the one that already refuses root files. | launch | Proves or disproves the finding in Context before anyone leans on it | The test passes or names the files |
| 2b | **Find word-for-word look-alike verses from the print's own spelling**, not the licensed data. Same pattern as the letter lines. | launch | With 2a, makes the store build free of that data; could lift the upload lock without a weeks-long wait | The build reads no licensed word data; look-alike tests pass |
| 2c | **Rewrite the licence question for the owner** as one decision with pictures of what a reader loses (the roots panel, already off) and gains (a store release now). | launch | Turns "wait for an email" into a choice | A decision row and a waiting-list row exist |
| 3 | **Keep what the owner sees on an iPad walk** (screenshot, where they were, a note; pulled to the laptop as a gallery). The plan is `.claude/plans/walk-feedback-capture.md`; build its slice 1. | pitch | The pitch's main number is the owner's walk on the real iPad. This makes reporting a fault one screenshot | `make walk-pull` and `make walk-gallery` work in the simulator test |
| 4 | **Merge the accessibility scan that is already built** (bookmark, note and mistake screens, the computer layout), then a rough build of the larger-text options for the owner to try. | launch | Built 2026-11-20 and never merged; Apple's reviewer checks both | The scan runs in the local checks; the options are live on a decision page |
| 5 | **Read the notes' slant on the pages one turn either side of the six passages** against the print. Private build only. | pitch | A scholar turning one page past the demo sees them | The count of unread pages is zero |
| 6 | **The Mac app opens hifth.app links and signs in** (the half that runs on this laptop). | launch | An open launch defect that is ours | Its test passes in the Mac build |
| 7 | **The pitch walk rewrites its own numbers table**, and **one command counts the front page's numbers.** | pitch, front page | Makes step 1 of every later pass one command | Both commands exist and the pages name them |
| 8 | **A slice per pass, beside the main task:** give open backlog rows a goal (about 140 have none), and fold the older plans into the goal pages. | all three | Keeps the list honest; never a whole pass | The no-goal count falls each pass |

The front page has nothing free: its last open "done" line waits on the owner's test sign-ups.

### Yours: one batch, ordered by what each frees

Each line gets the cheap check first (is the iPad on the cable, is the tool signed in, did you
already answer). Steps that are commands go in **one hand-off script** you run once.

| # | Your step | Goal | What it frees |
|---|---|---|---|
| 1 | **Send the three permission emails and set the date we stop waiting** (drafts are written). Named first because the answer takes weeks. If items 2a to 2c hold, this stops blocking the upload. | launch | The upload to Apple |
| 2 | **One sitting with the iPad:** walk the six passages, turn it on its side on the cable, install Tailscale on it, try sign-in, try the new layout and pick the verse-number ring. | pitch, launch | The pitch's main number; the first real sign-in; two launch choices |
| 3 | **Switch sign-in on** and its small steps: Apple's notice address, the invite codes, the privacy draft's questions, yes or no to the marks-copy table. | launch | Sign-in and account deletion can close |
| 4 | **Three test sign-ups** (Gmail "+", Outlook, iCloud Hide My Email), each ended with its leave link; then **Google Postmaster Tools**. | front page | The front page's last "done" line; then the one-week count to done starts |
| 5 | **App Store Connect:** add the Mac to the app's record, save the vendor number, and three store answers (EU trader, price, copyright line), plus the Arabic store name. | launch | Apple's check of the Mac package; download numbers; the listing |
| 6 | **The 88-word blind check**, then the 1,601-word root review, then merge the validator's two pull requests. | all three | The "same root" panel comes back |
| 7 | **Database:** reset the owner password, turn on two-step sign-in, switch off the old keys. | launch | One leaked password can no longer read the list |
| 8 | **Decisions waiting:** a public repo for each release's source; whether the website keeps streaming the recitation; larger text; the faint tajweed marks; developer keys; the open settings on the pitch path; may the validator compare root totals. | all three | Each frees its own build |
| 9 | **Set the date to show the demo.** | pitch | Stops setup work growing |
| 10 | Small: one test "Report a problem" from the simulator; the Android verify-box check; let the Mac keyboard test run while you are away. | launch, front page | Three by-hand checks |

## Part 2: improve the loop prompt (`.claude/loop/goals.md`)

- **Replace its two task tables** ("Free to build now", "Waiting on the owner or a device")
  with the two tables above. Delete struck-through rows; they are already in the done list.
- **Create the pass log** (`.claude/loop/passes.md`) with one line for this pass, so the stop
  rules ("nothing moved, twice") have something to count.
- **Add, without rewording what is there** (net-new lines need no A/B test):
  - a line that each pass starts with the shared grooming skill
    (`loop-manager:prioritize-tasks`), with the page's own section saying what is specific to
    Hifth;
  - the two newer global rules: a pull request in review never stops the pass, and records ride
    on the feature's branch, never a pull request of their own;
  - the long-lead rule used above (weeks first).
- **Run the shared hardening skill** (`loop-manager:refine-loop-prompt`) on the page: it adds a
  "before round 1" list of what can halt the loop (logins, permissions, hooks) and a table of
  standing approvals, and lists any rewording for the owner instead of making it.
- **Record this session's wider focus** with the intent tool, so the end-of-turn reminder stops
  holding the session to the front page only.
- **Update the three goal pages** in the same change: blockers recounted, the new tasks under
  "Open", the launch page's "Are we on it?" rewritten for today.
- Any rewording or cut of an existing rule on the page is tested first (the A/B method) or asked.

## Part 3: the shared skill, with the groom-loop-prompt-tasks session

**What it is:** `prepare-for-release`, in the `loop-manager` plugin of the shared marketplace
(`oeid-claude-plugin-marketplace`). That plugin already owns loop files, the blocked table and
grooming. The skill:

1. Finds the release targets: the repo's goal files, or asks.
2. Gathers candidate blockers with a script: each goal file's open blockers, backlog rows
   tagged for the release, waiting-on-the-person rows, open pull requests, failing checks, and a
   standard checklist kept beside the skill (licence, store or host rules, accounts and secrets,
   undo, hearing about problems, support, privacy, accessibility, size, listing).
3. For each one: runs the cheap "is it still blocked?" check, and says whose turn it is (agent,
   person, outside party), what it frees, days or weeks, and a way around.
4. Ranks: weeks-long waits first, then work freed for effort.
5. Writes the result where the other skills expect it: the goal file's blockers (`track-goals`),
   the waiting list (`raid-log`), the loop file's tables (`setup-long-loop`'s shape), and one
   hand-off batch for the person's command steps (`seek-approval`).
6. Reports in five lines.

It reuses those skills and copies none of them. It ships one script (the gatherer, printing
JSON, with a test on invented fixtures), the checklist file, and a "Scripts: when to use each"
table, with a minor version bump, per the marketplace's rules.

**How the two sessions split it:**

- I send that session one message: what the skill does, the proposed home, and the split. It
  is already working in `loop-manager` (it built the grooming skill), so **it owns the skill's
  files**; two sessions bumping one plugin's version would collide.
- I supply: the requirements above, Part 1 as the worked example (with invented names, since
  marketplace examples never use real data), and a review of its pull request.
- If it cannot take it, I build it in a worktree of my own in the marketplace repo, one pull
  request. Merging there is the owner's (the standing merge approval covers hifth, not the
  marketplace).
- A new skill needs no A/B test; it is checked by running it for real on hifth and comparing
  its list with Part 1.

## Order of work once approved

0. Done 2026-12-21: the older iPad walk-capture plan is its own file,
   `.claude/plans/walk-feedback-capture.md`.
1. Message the groom-loop-prompt-tasks session (it works while I do the rest).
2. Item 1, the recount.
3. Part 2: the loop page, the pass log, the goal pages. One records-only change, riding on the
   first feature's branch (`loop-pass-18`, which already holds two small commits).
4. Items 2a to 2c, then down the list. Each owner step found on the way joins the one batch.
5. Hand the owner the batch when every line left waits on them, or earlier in one line for
   item 1 of their list (it costs weeks).

## Assumptions I made without asking

- "Pitch first when equal" stays the tie-break, as the loop page says today.
- The licence finding is treated as a lead, not a fact, until 2a's test says so. No upload to
  Apple happens under this plan; that stays locked and is the owner's yes.
- The comparison ban on root data (the open decision about comparing with the corpus's totals)
  is kept: 2b is checked by its own tests, not by comparing its output with the licensed data's.
- The shared skill lives in `loop-manager`; the other session may argue for another home.

## Files that change

- `.claude/loop/goals.md`, new `.claude/loop/passes.md`, the three pages in `.claude/goals/`
- `docs/issues.json` (new rows for 2a to 2c and item 7), `docs/raid.md`, `docs/decisions.json`
  (2c), and their rebuilt pages (`make issues-doc backlog roadmap decisions-doc`)
- For 2a/2b: `native/Makefile.native`, `scripts/native-golden-public.test.mjs`, the look-alike
  build step under `packages/etl/` and `scripts/`, with tests first
- New `.claude/plans/walk-feedback-capture.md`
- In the marketplace repo (the other session's, or my worktree):
  `plugins/loop-manager/skills/prepare-for-release/` and the two version files

## How we check it worked

- `make goals`, `pnpm gate:issues`, `pnpm gate:decisions` and the waiting-list check pass.
- The row-naming check (`goal-names-every-row.mjs`) prints nothing.
- The loop page passes the loop plugin's own checker, and the grooming scan
  (`prioritize-scan.mjs`) finds no off-goal line on it.
- A dry pass: a fresh read of the loop page alone picks item 2a as the next task.
- 2a's test fails on a build that carries a licensed-data file and passes on today's store build
  (or names what is left). 2b's look-alike tests pass with the licensed data absent.
- The skill: `make test-loop-manager` and `make validate-plugin PLUGIN=loop-manager` pass, and
  its run on hifth lists every row of Part 1's two tables.
