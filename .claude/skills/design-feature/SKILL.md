---
name: design-feature
description: Write a feature's design page for the design site — what the feature looks like switched on (real pictures of the app, not sketches), what it does, what feeds it drawn as a diagram, a sample of its data, what a person must check, and what stands between today and shipping it. Use when asked for a design, an architecture page, mocks or "what would it take" for a feature or a group of features; when a feature is left out of a build and someone asks how it comes back; or when a feature in the code map has no design page a stranger could follow. Not for choosing between options (that is decide) or for trying options by hand (design-iterate).
---

# A feature's design page

A decision page answers "which way?". This page answers "what is this feature, what does it stand on, and what would it take?" for one feature or one group of them. It is a Markdown note under `docs/design/`, built to the page the site serves. First written for the two features left out of the first store release ([left-out-features.md](../../../docs/design/left-out-features.md)); copy its shape.

```mermaid
flowchart LR
  goal["Name the goal it serves,<br/>add the backlog row"] --> shots["Take real pictures<br/>from a built copy"]
  shots --> note["Write the note:<br/>outline below"]
  note --> build["Build the page,<br/>look at it at 1280 and 390"]
  build --> rows["Each open question<br/>is a backlog row"]
```

## The outline

Headings are questions a stranger could answer. Short first; the rest folds.

1. **Title:** the question the page answers.
2. **Short version** (the first callout): what it is, where it stands, the next step and whose it is.
3. **One diagram** of the road from today to shipped.
4. **Words used here:** each domain word once.
5. **What changes for a hafiz?** Before anything about how it is built.
6. **For each feature:**
   - *What does it look like switched on?* A real picture, with one line under it saying which build it is and whose data is on screen.
   - *What does it do?* Three to five lines, each something a reader does or sees.
   - *What feeds it?* A Mermaid diagram from source to screen. Say plainly whether anything runs on a server.
   - *What does the data look like?* A small table of rows.
   - *What must a person check?* What, how many, and who is qualified.
   - *What stands between today and shipping?* Steps or roads, each with what it needs and what it leaves open.
7. **Open questions, and what would answer each.** This heading word for word: the backlog check finds a page's items under it. Numbered items (`### ① … · **open**`), each with its backlog row; an item with no row fails the check.
8. **What is this not settling?**

## Rules that have bitten

- **Pictures are the real app.** Build a copy to a folder outside the repo (the browser tests serve `apps/web/dist`; never leave a special build there) and take the pictures with a script kept in `scripts/`, named in the note's second line. A dev-server picture shows tools no reader has.
- **Look at each picture before writing about it.** The app often says something about itself (a label, a caveat) that the page must repeat.
- **A drawing is labelled a drawing.** If the feature as decided is not built, show today's picture, then the drawing, and say which is which.
- **Credit beside the picture.** Whose data is on screen goes in the line under it.
- **Sample rows show the shape only.** Write them by hand, say so in a warning above the table, and never lift rows from a data set the app may not ship. Do not state anything about a verse you are not sure of.
- **No new licence reasoning.** Link the page where it was decided.
- **Read every decision and research note the page links before writing its open questions.** A question the register already marks decided is not open; say what was decided and ask only what is left. Link a page that answers on the site (a decision's options page), not a note with no page.
- **Build the copy with the release's own settings.** Read them from the make target that builds the release, and name them in the caption. A copy built with one setting missing shows a control the release does not have.
- **A number is counted the day the page is written.** Count from the shipped files, or re-run the measure; a number copied from an older record is from an older build. Say the date beside it.
- **Read a backlog row whole before the page says what the owner decided.** A listing that cuts each note short hides the owner's own words, which often sit at the end.
- **A claim about credit or a licence is checked in the file that shows it**, the app's credits and the source's own README, not taken from our record of what was planned.
- **A by-hand check the feature leans on is named with where it stands**, and it must be on the waiting list. "Nothing stands in the way" is only true once that is looked up.
- **A note the page links gets a page too.** Build it with the same builder, then run the page tests: an older note can hold a picture or a code block wider than a phone.
- **An older note or decision record is read against the app before the page links it.** One written before the feature was built can say the opposite of what the app does now. Correct the line, or add a dated line or box saying what changed, and leave what was decided as written. A note that is mostly out of date, or written in code names, is not linked or published; it keeps a dated box and the new page is the current account (the page and getting around, 2026-12-22: six records and two notes).
- **Where a note and the code disagree, run the app.** Do the thing in a built copy and write down what happened and the day; reading the code a second time only repeats the guess (zoom kept across a turn, and "Go to" with a page number, both settled this way).
- **Research that decides something** is two researchers and a checker; the page links the checked result under `docs/research/` and repeats only what the checker confirmed.
- **Public page:** no Study Quran text, no device or account details.
- **A feature only a private build shows** is pictured from a copy of that build whose held words are swapped for made-up ones first: the notes, and also the book's name and credit, so no picture puts invented words under a real name. The picture script does the swap and refuses to take a picture while anything held is left. The caption says what was swapped and what the private build shows instead.

## Scripts — when to use each

| Script | What it does | When | Command |
|---|---|---|---|
| `scripts/build-design-note.mjs` | Turns the note into the page the site serves; draws each Mermaid block | After every edit to the note; `--all` after a change to the builder itself, which rebuilds every built page from its note with the title it has | `node scripts/build-design-note.mjs --note docs/design/<name>.md --title "<tab title>"` · `node scripts/build-design-note.mjs --all` |
| `scripts/shoot-left-out-features.mjs` | The worked example of a picture script: a store-like copy with features switched on, at computer and phone width | Copy it for a new page's pictures | `node scripts/shoot-left-out-features.mjs --url http://127.0.0.1:5198` |
| `scripts/shoot-look-alikes.mjs` | The worked example for a shipped feature: it serves a built copy itself (`scripts/lib/serve-built-copy.mjs`), opens the feature by its link, and seeds a made-up record where the feature shows the reader's own data | Copy it for a feature that is in the public build | `node scripts/shoot-look-alikes.mjs --dist <a built copy outside the repo>` (its header has the build command) |
| `scripts/shoot-marks.mjs` | The worked example for a feature the reader makes themselves: it starts from an empty browser and makes each mark by pressing the app's own buttons, with made-up words; one picture is taken at twice the size and cut to the part of the page that matters | Copy it when the pictures need marks, notes or bookmarks on the page | `node scripts/shoot-marks.mjs --dist <a built copy outside the repo>` |
| `scripts/shoot-the-page.mjs` | The worked example for the reader itself: three screen sizes, a picture taken while the pointer is held down (the page bar under a pointer, a page part of the way through a turn), the app in Arabic, and two screens set side by side in one picture | Copy it when a picture must be taken mid-movement, or when two screen sizes belong in one picture | `node scripts/shoot-the-page.mjs --dist <a built copy outside the repo> [--only <picture>]` |
| `scripts/shoot-data-sources.mjs` | The worked example for a page about data, where nothing is on screen by itself: it shows the places a reader meets the data (a verse picked, the Mistake pen's question about one word, one vowel sign marked), and takes one picture as a sharp close-up by doubling the screen's dots and cutting a small box round the thing | Copy it when a page needs a close-up of one small thing on the printed page | `node scripts/shoot-data-sources.mjs --dist <a built copy outside the repo> [--only verse\|word\|sign]` |
| `scripts/shoot-revision-record.mjs` | The worked example for a feature that shows nothing until it has been used for weeks: it opens the app on a made-up "today" with a faked clock, writes a made-up record of six weeks straight into the browser's storage once the app has made its stores, and photographs the panel three ways at computer and phone width. The captions and the page say the record is made up | Copy it when a feature's screen is empty on a fresh install (a history, a streak, a list that fills over time) | `node scripts/shoot-revision-record.mjs --dist <a built copy outside the repo>` |
| `scripts/shoot-accounts.mjs` | The worked example for a feature that is built and switched off everywhere: one picture of today (the panel with no such section), then the section with the app's answers played by a small script written into the page, the way the browser test does, so no account, server or code is used. The page and each caption say no real sign-in happened. The section is cut out of a tall window so none of it is lost | A design page for something behind a switch that is off, or that only an app can show | `node scripts/shoot-accounts.mjs --dist <a built copy outside the repo>` |
| `scripts/shoot-commentary-page.mjs` | The worked example for a feature only a private build shows: it swaps a copy's held notes, book name and credit for made-up ones, refuses to go on if any is left, then takes the pictures | Copy it when the only build that shows the feature holds text the site may not show | `node scripts/shoot-commentary-page.mjs --dist <a pitch copy outside the repo>` (its header has the build command) |

## Done when

- The page is built, and looked at in a browser at 1280 and 390 wide.
- Every open question on it is a row in the backlog, and the work names its goal.
- `pnpm -s gate:issues` passes. After the merge, `make design-site-publish` from main.
- The page's own row stays **open**, saying "written", until the page answers on the design site. Only then does it go to the done list.
- A claim about a licence, a patent or what a book covers is on the page only if someone opened the source. What came from a search result stays in the research record, marked as such.
- A link to another note works only when that note has a page. The builder prints the notes it could not link; build their pages or leave the words plain.
