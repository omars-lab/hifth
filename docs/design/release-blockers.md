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
- **The biggest lock is now the owner's choice, not a wait.** See the picture below.

```mermaid
flowchart TD
  lock["Upload to Apple is locked on two outside data sets:<br/>the word-root data and the tajweed colour data"]
  lock --> roots["Word-root data: the 'same root' panel<br/>is off since 2026-12-15. None of it ships"]
  lock --> taj["Tajweed colour data: a store copy<br/>can be made without it (built 2026-11-20)"]
  roots --> q1{"① Was anything else in the store copy<br/>made by reading the word-root data?"}
  q1 -- "no: every other folder rebuilds the same<br/>with that data locked away (2026-12-21)" --> choice
  taj --> choice{"③ The owner's choice"}
  choice == "release now without the two<br/>(chosen 2026-12-21)" ==> upload["⑨ The lock reads the choice<br/>and the built copy"]
  choice -- "wait" --> email["Two permission emails,<br/>and a date we stop waiting"]
```

## Words used here

- **Store build:** the copy of the app that goes to Apple. It differs from the website and
  from the private demo build.
- **Licensed word-root data:** the Quranic Arabic Corpus, a grammar of the Qur'an released
  under the GPL, a licence whose terms clash with the App Store's.
- **Look-alike verses:** verses a hafiz mixes up because they repeat or nearly repeat.
- **Tajweed colour data:** an outside file that says which letters fall under which recitation
  rule. Its licence forbids the copy protection Apple puts on every store app.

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
- **Three "blockers" were no longer true.** The step that finds verses repeating word for word
  had stopped reading the word-root data on 2026-09-26. The accessibility scan listed as
  "built, never merged" was on main since November. And the lock on the upload names two data
  sets, not one: the plan had missed the tajweed colour data.
- **One new blocker was found by running the thing:** the release command stops at its first
  step, because the two App Store certificates are gone from this laptop's keychain (⑦).

</details>

## What does this leave alone?

- **No upload to Apple happens because of this page.** That stays the owner's yes.
- **The ban on comparing our own root table with the licensed data stays** (own-root-table ②).
  Question ② below is checked by its own tests, not by comparing results with the licensed
  data's.
- **The demo build is unchanged.** It is private and shown in a room.

## Open questions, and what would answer each

### ① Does anything in a store build still come from the licensed word-root data? · **fixed**

No, and a check now holds it (2026-12-21).

| Folder in the store copy | Made from | Rebuilt with the word-root data locked away |
|---|---|---|
| The mus'haf pages, and the list of them | the print | the same, byte for byte; checked before every push |
| The look-alike links | an open list of look-alike pairs, and the print's own words | the same; checked before every push |
| The tajweed colours (left out of a store copy made without them) | the tajweed colour data | the same; checked before every push |
| The word boxes | the print | the same, all 604 pages; the slower check |
| The places of the marks | the print | the same, all 604 pages, from the measured rows already on this laptop (see ⑧); the slower check |
| The lines between letters | the print | the same, all 604 pages; the slower check |
| The root lists ("same root" panel) | **the word-root data** | not in the store copy: the panel is off, and the copy step refuses these files |

A store copy made on 2026-12-21 with neither data set holds five data folders (pages, look-alike
links, word boxes, mark places, letter lines) and the list of pages, and nothing else.

How it is held: one switch makes every reader of the word-root file stop with an error. The
rebuild check that runs before every push now rebuilds each fast folder with the switch on and
compares it with what is committed; a slower check does the same for the three folders that
take minutes (`make etl-check-slow`, run before a store release). The sources check refuses a
new shipped folder until it names the locked rebuild that covers it.

<details>
<summary>What still touches the word-root data, and why it is not a blocker</summary>

- **A thank-you in the credits.** A credit and a link, no data. Whether a store copy keeps it is
  part of ③.
- **Three hand-typed "same root" links** in the look-alike list's starting examples. Typed by
  hand, not read from the file, and hidden while the panel is off.
- **A list used only for checking.** The data build still makes a list of verses that repeat
  word for word from the word-root data. A test and a measuring script read it; the app does not.
- **The lock is not a sandbox.** A script could open the file by its path without asking. The
  switch catches the honest mistake: a new feature reaching for the reader.

</details>

Backlog row `store-build-licensed-data-inventory`.

### ② Can the app find verses that repeat word for word without that data? · **fixed**

Yes, since 2026-09-26: the look-alike links are found in the print's own words. The plan of
2026-12-21 had this wrong. What was added that day is the proof: the links rebuild byte for
byte with the word-root data locked away, before every push. Backlog row
`lookalikes-without-licensed-data`.

### ③ Does the App Store release go out now, without the "same root" panel and the tajweed colours, or wait for the two written permissions? · **answered**

**Answered 2026-12-21 by the owner: release now without the two (B).** Each comes back in an update.

The owner's choice, drawn on its own page:
[store-upload-licence-choice.md](store-upload-licence-choice.md). Recommended there: release
now without the two, send the emails the same week, and add each back in an update. Backlog row
`store-upload-licence-choice`.

### ④ Can each goal's numbers be counted with one command? · **fixed**

Yes, for the numbers the backlog holds. One command (`make goal-numbers`) prints, for the
pitch, the launch and hifth.app, the rows tagged for the goal, how many are not closed and
whose turn they are. It then reads the number the goal page shows and says when the two differ.
The numbers that need a walk or the live site keep their own commands, and the one command
lists them. Not built: the demo walk writing its own count into the page; it prints the count,
and the pass writes it in. Backlog row `goal-numbers-by-command`.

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

### ⑧ Can a fresh copy of the repository rebuild the mark places' measured input for the whole book? · **fixed**

Found 2026-12-21 while rebuilding with the word-root data locked. The mark places are built from
a large measured file that is not committed (74 MB; its fingerprint is). The builder's own
message names a command to remake it, but that command measures a sample of 1,200 marks, not
the whole book, so on a fresh copy the build would not match what is committed. This laptop's
main checkout still holds the August file, and with it the mark places rebuild byte for byte.
The measuring step ran with the lock on and did not read the word-root data. What answers it:
the whole-book command written into the builder's message and the slower check, and one run
showing it gives the pinned fingerprint. Backlog row `mark-rows-whole-book-command`.

**Fixed 2026-12-21.** One command, `make mark-rows`, measures every mark in the book (about 80
minutes) and fails unless the result has the pinned fingerprint. The builder's message and the
pin both name it. A whole-book run on a copy that never held the August file gave the pinned
fingerprint (326,515 marks on 604 pages), and the mark places rebuilt from it are byte for byte
the committed ones. The measuring step ends with "threshold breached" even on a good run: that
line reports on the boxes before they are corrected, so the command judges by the fingerprint.

### ⑨ Is the store release ready to go out without the two features, the day the owner says yes to an upload? · **open**

The owner chose on 2026-12-21 to release without the "same root" panel and the tajweed colours (③).

```mermaid
flowchart LR
  choice["The owner's choice: B"] --> lock{"The upload lock"}
  built["The built store copy"] --> lock
  lock -- "choice is B, and the copy holds<br/>neither data set" --> ready["Ready. Waits on the owner's yes<br/>and the store certificates"]
  lock -- "anything else" --> refused["Refused, with the reason"]
```

What it needs from us, each with its test:

- The upload lock reads this choice, and opens only on B.
- The upload refuses a store copy that holds either data set. It looks at the built app, not only at the choice.
- The release command builds the store copy without the two unless told otherwise. The website's build is not changed.
- The store notes and the support page say the colours are on the website for now.

**Built 2026-12-21:** the first three, each with its tests. The two lines for readers are drafted on [the store listing page](store-listing.md); they are published with the first store release.

Not part of this: the upload itself. It stays the owner's yes at the time, and waits on the store certificates (⑦). Backlog row `store-release-without-the-two`.

