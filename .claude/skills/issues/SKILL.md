---
name: issues
description: Work the issue catalog — sweep for unindexed items, pick the next thing worth doing, write a new defect or open question down where it belongs, or close one. Use when asked "what's open?", "what should I work on next?", "is that tracked?", when a defect or an unanswered question is discovered mid-task, or when finishing work that closes something. Reads docs/issues.json, which is gate-checked, so its index is true or the build is red.
---

# Working the issue catalog

This repo has no GitHub issues and no issue tracker. Open work lives in **four
registers**, each of which was already disciplined before the catalog existed:

| register | holds | when a new item goes here |
|---|---|---|
| `docs/PLAN.md` §Open follow-ups | the roadmap of record | it changes what a loop must do, or it is a story that will need retelling |
| `docs/performance.md` | performance and optimization only | it is a cost, not a defect — scheduled by evidence, not by loop |
| a design doc's §*Open questions, and what would answer each* | what that document knows it has not settled | it belongs to one document's subject matter |
| `docs/validation/ledger.json` | checks a machine cannot run | answering it needs a human, a phone, or a printed mushaf |

A new design doc that holds open items passes `pnpm gate:issues` only with that exact heading,
`## Open questions, and what would answer each`, and items under it numbered `### ①`, `### ②`
and on. The smallest note that passes is that heading and one `### ① … · **open**` item.

**`docs/backlog.md` is where a reader starts.** It is rebuilt from all of these
(`make tasks-doc`) and carries every open item's full text, so it reads on its own after a
session is cleared. Never edit it; edit the item where it lives, then rebuild. Anything a
session learns that is still open — a question, a follow-up, a problem nobody has fixed —
must reach one of these registers before the session ends, or it is lost.

`docs/issues.json` **indexes** those four. It holds no titles, no descriptions and
no reproductions — those live in the register that owns the item, and a copy here
would be right for a while and then quietly stop being right. What the index adds
is what no single register can hold: severity, owner, what blocks it, what closed
it, and the fact that two registers are describing one thing.

```
make issues                  what is open, worst first
make issues ID=<id>          one item in full
make issues-doc              re-render docs/issues.md
pnpm gate:issues             the invariants
```

## The words

Six, and they are load-bearing:

| | means |
|---|---|
| `open` | nobody has decided; nothing named as blocking it |
| `confirmed` | a defect, **reproduced**, with the numbers in its source |
| `suspected` | read from the code — never reproduced or profiled |
| `blocked` | the next step is named and unavailable (hardware, a hafiz, a loop) |
| `answered` | decided; nothing owed in code |
| `fixed` | closed in code **and** in a test that would fail if it came back |

The `confirmed` / `suspected` line is the one people blur. Reproduce it or say you
did not. `page-turning.md` ⑩ has been `suspected` for six loops because the profile
was never run, and marking it `confirmed` would have made a guess look like a
measurement.

**`fixed` is a claim the gate audits.** It requires `closedBy` naming a file that
exists, and it is the repo's standing rule in one word: a result that did not
tighten something automated has not been banked. If you cannot name the test,
the status is not `fixed` — it is `answered`, or it is still open.

## Sweep — is everything tracked?

`pnpm gate:issues` already answers this in CI, in the direction that matters: it
reads every register and fails when one of them holds an item the index does not.
That reverse check is the reason the catalog exists. `page-turning.md` §7 ⑨ sat
in a design document as a `confirmed` defect for six loops; every forward pointer
in the repo resolved perfectly the whole time, because nothing pointed at it.

So a sweep is not a search. It is:

1. `pnpm gate:issues` — clean means every register item is indexed.
2. `make issues` — read it. The gate proves nothing is *missing*; only a person
   can notice that something is *wrong* — a `blocked` whose blocker has since
   arrived, a `suspected` somebody quietly reproduced, an `open` that was decided
   in a commit message and never written down.

## Triage — what next?

`make issues` prints worst-first: `confirmed` before `suspected` before `open`
before `blocked`. Pick the first row that is `owner: agent` and has no
`waiting on`. That ordering is deliberate — a reproduced defect outranks an
unanswered question, because the app is wrong today.

Two things it will not tell you and you should weigh:

- **`user`-owned items are not yours to do**, but they may be yours to *unblock*.
  `make phone-perf` existed only because follow-up ① sat behind four steps of
  DevTools friction. Removing the friction in front of a user-owned check is
  often worth more than any agent-owned row on the list.
- **A `blockedBy` naming another id is a chain.** `spread-mounts-two-leaves`
  waits on `mounted-set-ceiling`, which waits on the perf verdict. Working the
  tail of a chain is work you will redo.

**What a scholar would hit in the demo comes first.** A row with `"pitch": true` is a fault on
the path the pitch walks (the six passages in `.claude/goals/study-quran-pitch.md`).
`make issues PITCH=1` lists and counts only those, and that count is one of the goal's
numbers. Add the tag when a walk of the demo finds the fault; the check refuses any value
but `true`. The `launch` tag works the same way: `"launch": false` is refused, so a row that is
not a launch fault leaves the tag off.

**Before the first commit on a row,** run `intent start <the row's id>` on the branch. A hook
then ends each commit message with the task, its use case, its feature and its plan, read from
the row's `useCase` and `feature` fields. `intent status` shows what is set.
The label is whatever task was set last, so **when a pass moves to another row on the same
branch, run `intent start <that row>` again** and check the label line after the commit.
In a new working copy, run it straight after making the copy. A commit made before it has no
label, the push refuses it, and labelling it afterwards takes one more commit, which has no
label either. A working copy someone else made and you reuse needs it too.
Run it from inside that working copy, or as `intent -C <folder> start <row>`; run from elsewhere,
it reads the main checkout and says "no task named" for a row that exists.
A `git commit` with a hand-set PATH must keep `~/.local/bin` in it. Without it the hook only
prints "the intent tool is not installed", and the commit lands with no labels.

## Open — write a new one down

Order matters: the register first, the index second. The item's text belongs to
the document that owns it, and the gate will refuse an index entry pointing at a
row that is not there.

1. **Pick the register** from the table above. If it fits two, it goes in the more
   specific one and gets indexed once — except when two registers genuinely
   describe the same thing from different angles, in which case index both and
   say so in each `note` (`mounted-set-ceiling` and `mounted-set-has-no-ceiling`
   are the standing example).

2. **Write the row** in that register, as a heading in the house convention:

   ```markdown
   ### ⑦ What is wrong, in a sentence someone else could act on · **confirmed**
   ```

   The heading ends in one bare status word from the table above. Anything added to
   it (`· **answered: no**`) fails the gate; put the detail in the prose below.

   Continue the numbering that section already uses. Below it, prose: what is
   wrong, **what would answer it**, and — if you reproduced it — the viewport,
   the build and the numbers. A `confirmed` with no numbers is a `suspected`
   wearing the wrong word.

   A ledger check is JSON instead, and needs a runbook; see the `validate` skill.

3. **Index it** in `docs/issues.json`:

   ```json
   {
     "id": "kebab-slug",
     "source": { "file": "docs/design/page-turning.md", "item": "⑦" },
     "status": "confirmed",
     "severity": "defect",
     "owner": "agent",
     "blockedBy": ["loop-4b"],
     "note": "Only what the register cannot say. Optional — leave it out if the source says it all."
   }
   ```

   `severity` is `defect` (wrong today), `question` (undecided) or `risk`
   (unmeasured, which is where `suspected` lives). `owner` is `user` when it
   needs a human, a phone or a printed mushaf, `agent` otherwise. `blockedBy`
   entries that look like ids must resolve to an issue, a ledger check or a
   milestone; a person or a piece of hardware is written as prose (`"a hafiz"`),
   and the gate tells the two apart by whether the string has a space in it.

   **Name a `useCase` or a `feature` on each new row.** A row with neither can only be heaped in
   a pile by `intent roadmap`, and 117 of 127 open rows were like that on 2026-11-11.

   **Change `docs/issues.json` with a plain edit, never a script.** It is hand-edited, and a
   script that rewrote two rows reformatted five others. To lift one row out to read it, find the
   row's start and the end of its last field: a pattern that stops at the first closing brace
   stops inside the smaller object the row holds.

4. **`make issues-doc`**, then `pnpm gate:issues`.

The heading word must be the very word in the row's `status`: a row marked `fixed` needs its
item headed `· **fixed**`, not `· **answered**`, or the check refuses it. `closedBy` must be a
file that exists (a test or a script), not a sentence. Each row needs its own item; two rows
pointing at the same item is refused too.

## Close — and what closing costs

1. **Fix it, and write the test in the same change.** Not after. The test is what
   the word `fixed` means here.
2. **Update the marker in the owning register** — the heading's `· **status**` —
   and add a short *Closed by* paragraph naming what now notices a regression.
   Do not delete the item. The record of a defect that existed is worth more than
   a shorter document, and the next reader needs to know it was considered.
   Marking an open question `answered` also means updating every backlog row that waits on it.
   The check names those rows.
3. **Update the index**: `status`, and `closedBy` pointing at the test.
4. **`make issues-doc`**, then `pnpm gate:issues`.

Before closing an item, search `docs/issues.json` for its source item (the file and its number,
such as `docs/performance.md` ㉓), not for a name you guess. A row already pointing at it under
another name makes the commit's backlog check fail when the item closes and the row stays open.

If the fix taught you something the guess got wrong, say so in the register.
`page-turning.md` ⑪ is the model: the doc predicted reduced-motion would need the
duration token zeroed, the real answer was that the band is never inserted at
all, and the wrong prediction is left standing beside the correction because it
shows how the mistake was reachable.

**Do not mark something `fixed` from reading the code.** Four of that document's
eleven markers were wrong when the catalog was first built — three items had been
silently fixed loops earlier and still said `confirmed`. Check the code, then
check the test.

## The backlog pages are drawn, never typed into

`docs/backlog.md` and the task pages are drawn from `docs/issues.json` (and the by-hand list
from `docs/validation/ledger.json`). A note typed straight into a drawn page is gone on the next
redraw. Edit the register, then `make -s issues-doc tasks-doc`; after a ledger change also
`make guide-doc`, or the commit's checks refuse the stale guide page. Stage the registers and
their drawn pages in the same commit, and redraw last, after the final register edit: the check
compares the staged pages with the registers on disk, and refuses half a change.

`make issues` and `make use-cases` only print; they redraw nothing. When the fast checks name a
stale page, redraw all three at once rather than one per refusal:
`make -s use-cases-doc issues-doc tasks-doc`.

In a new working copy, run `pnpm install` and build core (`pnpm -C packages/core -s build`)
before the first redraw. Without it the redraw stops with a missing-module error that does not
say core is the cause.

A merge clash in a drawn page (`docs/backlog.md`, `docs/issues.md`, `docs/waiting-on-you.md`) is
worked in the register, not the page: keep both sides' new rows in `docs/issues.json`, then
redraw. Save a copy of the page first and compare after; only counts and fingerprints should move.

## The board — the backlog on GitHub, at a glance

<https://github.com/users/omars-lab/projects/2> shows every open item and every check by
hand as a card, in a column by whose turn it is (Waiting on Omar, Next up, To do, Blocked,
Done). It is copied **one way** from the registers; a card dragged by hand goes back on the
next copy. After opening, closing or moving items, run `make board`. Why it is built this
way is [docs/design/project-board.md](../../../docs/design/project-board.md).

## Scripts — when to use each

| script | what it does | when to reach for it | command |
|---|---|---|---|
| `scripts/sync-project-board.mjs` | Adds a card for each new open item, updates changed ones, moves closed ones to Done | After the backlog changes, so the board matches | `make board` |
| `scripts/sync-project-board.mjs --dry-run` | Says what a copy would add, change or finish, touching nothing | Before the first copy in a session, or when unsure | `make board-dry` |
| `scripts/goal-names-every-row.mjs` | Lists the open or blocked launch rows that the launch goal page never names, and fails if any. A session working from the page alone never sees a row it leaves out (2026-11-19: five were missing) | On every count of the launch loop, and after adding a launch row | `node .claude/skills/issues/scripts/goal-names-every-row.mjs` (`--goal`, `--issues` to point elsewhere); tests: `node --test .claude/skills/issues/scripts/goal-names-every-row.test.mjs` |
| `scripts/goal-numbers.mjs` | For each goal (the pitch, the launch, hifth.app): counts its tagged backlog rows, how many are not closed and whose turn they are, then reads the number the goal page shows and says whether it agrees. Lists the commands for the numbers it cannot count (walks, the live site) | At the start of every loop pass, and after closing or adding a tagged row, so a goal page that has fallen behind is seen the same day | `make goal-numbers` (`JSON=1`, `CHECK=1` to fail when a page is behind) |

## What this skill will not do

- **Restate an item.** Ask `make issues ID=<id>`; it reads the title out of the
  owning document at the moment you run it.
- **Invent a status.** Six words, listed above. The gate refuses a seventh.
- **Let a `fixed` through without a test.** That is the whole point.
