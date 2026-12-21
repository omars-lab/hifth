# What still stands between Hifth and its three goals?

*Written 2026-12-21, when the owner asked for one ranked list of what blocks the three goals
(the demo for The Study Quran's team, the App Store release, and the hifth.app front page), and
for a loop that works it.*

## The short version

- **The list itself lives in one place:** the loop page (`.claude/loop/goals.md`), in two
  tables: what Claude can build now, and the steps only the owner can take. This page says how
  the list is made and holds the questions it raised.
- **The order:** a wait of weeks is named first, so it starts early. Then whatever moves a
  goal's main number most for the effort. The demo comes first when two are equal.
- **The owner's steps come as one batch,** grouped by the step and not by the backlog row. One
  sitting with the iPad frees six rows.
- **The biggest lock may be opening.** See the picture below.

```mermaid
flowchart TD
  lock["Upload to Apple is locked:<br/>the store build carried word-root data<br/>under a licence that clashes with the App Store"]
  lock --> off["2026-12-15: the 'same root' panel is off.<br/>None of that data ships"]
  off --> q1{"① Does anything else in the build<br/>still come from that data?"}
  q1 -- "yes: the step that finds verses<br/>repeating word for word" --> fix["② Find them from the print's own spelling<br/>(as the letter lines do since 2026-12-10)"]
  q1 -- "no" --> choice
  fix --> choice{"③ The owner's choice:<br/>release without the panel now,<br/>or wait for the written permission"}
  choice -- "release now" --> upload["The lock is the owner's yes,<br/>not a wait of weeks"]
  choice -- "wait" --> email["The permission email,<br/>and a date we stop waiting"]
```

## Words used here

- **Store build:** the copy of the app that goes to Apple. It differs from the website and
  from the private demo build.
- **Licensed word-root data:** the Quranic Arabic Corpus, a grammar of the Qur'an released
  under the GPL, a licence whose terms clash with the App Store's.
- **Look-alike verses:** verses a hafiz mixes up because they repeat or nearly repeat.

## How is the list made each pass?

```mermaid
flowchart LR
  count["Count each goal's numbers"] --> check["For each blocker: is its reason still true?<br/>Did a later decision replace it?"]
  check --> who["Whose turn: Claude, the owner,<br/>or someone outside?"]
  who --> group["Group the owner's rows<br/>by the step that frees them"]
  group --> rank["Weeks-long waits first,<br/>then work freed for the effort"]
```

<details>
<summary>What the first run found (2026-12-21)</summary>

- The App Store goal page had last been counted on 2026-11-29. Three of its fourteen "waiting
  on the owner" items were already done (the front page's uploads, its keys, the first database
  login steps).
- The release command had not been run clean for 22 days. The goal page's own target is under
  14.
- The loop page's stop rules count from a pass log that had never been written.
- 25 backlog rows are open for the App Store, 14 for the demo and 14 for the front page. Most
  of the owner's rows wait on ten steps.

</details>

## What does this leave alone?

- **No upload to Apple happens because of this page.** That stays the owner's yes.
- **The ban on comparing our own root table with the licensed data stays** (own-root-table ②).
  Question ② below is checked by its own tests, not by comparing results with the licensed
  data's.
- **The demo build is unchanged.** It is private and shown in a room.

## Open questions, and what would answer each

### ① Does anything in a store build still come from the licensed word-root data? · **open**

What answers it: a test that makes the store copy and fails if any file in it was made from
that data, with the list of what it found. Backlog row `store-build-licensed-data-inventory`.

### ② Can the app find verses that repeat word for word without that data? · **open**

What answers it: the build step reads the print's own spelling, the look-alike tests pass with
the licensed data absent, and the build fails if that data is read. Backlog row
`lookalikes-without-licensed-data`.

### ③ Does the App Store release wait for the written permission, or go without the roots panel? · **open**

The owner's choice, drawn once ① and ② are answered: what a reader loses (the "same root"
panel, already off until our own root table is checked) against what a release now gains.
Backlog row `store-upload-licence-choice`.

### ④ Can each goal's numbers be counted with one command? · **open**

Today the front page's numbers are counted by hand and the demo walk does not write its own
table. What answers it: one command per goal that prints the numbers its page shows. Backlog
row `goal-numbers-by-command`.

### ⑤ Does every open backlog row name the goal it serves? · **open**

About 140 open rows name no goal, so no ranked list can see them. What answers it: each one
tagged for its goal, or left untagged with a note saying what it waits on; twenty or so a
pass. Backlog row `backlog-rows-name-a-goal`.

### ⑥ Is every piece of work in the older plans on a goal page or in the backlog? · **open**

The older plans (the launch, sign-in, the front page, November's open-work list) may hold work
no goal page names. What answers it: each plan read once, what is missing added, and the plan's
first line saying it has been folded in. Backlog row `older-plans-folded-into-goals`.

### ⑦ Why are the two App Store certificates gone from this laptop's keychain? · **open**

Found 2026-12-21 by running the release command: it stops at its first step, because the
keychain holds the development certificate only. The App Store certificate (made 2026-11-16)
and the Mac installer certificate (made 2026-11-17) are not there, with or without their keys.
The command last ran clean on 2026-11-29. What answers it: the owner looks in Xcode (Settings,
Accounts, Manage Certificates) to see whether Apple still lists them, and says yes or no to
Xcode making new ones. Backlog row `store-certificates-missing`.
