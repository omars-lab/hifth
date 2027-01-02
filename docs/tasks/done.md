# Completed tasks

An archive, not a register — the session task tracker (`TaskList`) only shows what's still open,
so a task moves here once it's done rather than staying in that list forever. This file is not
the record of what was decided or found; that lives in the design docs, decisions, and commits
each task fed into. This is a dated pointer back to those, kept so a finished task isn't simply
deleted and forgotten.

Nothing here is hand-restated from those sources beyond a one-line summary — read the linked
commit or design-doc item for the actual reasoning.

## 2027-01-01: what slows down building and checking

- **2027-01-02, a long flat kaf can be kept in one piece (`letter-cut-two-letters-one-region`, launch and pitch; the row stays open):** built and off. A line runs through about one flat kaf in three today. It waits for the owner's yes, together with the corner cut.
- **2027-01-02, the letter-line page and the corner cut (`letter-cut-two-letters-one-region`, launch and pitch; pull request 788):** `make letter-lines` opens a page where the owner drags the lines between letters. The corner cut parts a letter drawn above the next one's head; it is off for readers and waits for the owner's yes.
- **2027-01-02, the push no longer says every browser test passed when one failed on both tries** (no goal; `scripts/second-tries.test.mjs`).
- **2027-01-01, the last meem under a kaf has a piece of its own, on all 604 pages (`letter-cut-two-letters-one-region`, launch and pitch; the row stays open for its other causes):** the owner's yes (waiting-list row D42). Over the whole print it changed 1,137 words and cut 146 that were left whole; 3 that were cut wrong are now left whole (4:58 word 4, 19:36 word 6, 46:20 word 11), because the cutter's own checks refuse the new cut, and every one ends in a kaf then a meem.
- **2027-01-01, the design site opens with the faults we fixed, before and after:** the owner's ask; four pages to start, and `older-fixes-have-no-before-and-after` holds the rest.
- **2027-01-01, `generated-pages-clash-on-every-merge`:** the backlog, the issue list and the note of what waits on the owner are built on each machine and no longer checked in, so they cannot clash (`docs/issues/generated-pages-clash-on-every-merge.md`).
- **2027-01-01, `push-rechecks-main-and-waits-for-github`:** closed without a script: the long wait it guarded is gone, and `gh pr merge --match-head-commit` does the rest (testing skill).
- **2027-01-01, `resizeobserver-used-without-a-check`:** all five uses check first, held by `scripts/size-watch-checked.test.mjs`.

## 2026-12-21: the hifth-loop session, goal hifth-app (loop passes 12 to 18)

- **2026-12-21, `store-build-licensed-data-inventory` (launch):** listed what in a store build comes from the licensed word-root data: only the root lists, which the store copy leaves out. One switch stops every reader of that file; all shipped folders rebuild byte for byte with it on; `make etl-check` (every push) and `make etl-check-slow` (before a release) hold it; the sources check refuses a new folder no locked rebuild covers. Commit 035ee0b7 on `loop-pass-18`.
- **2026-12-21, `lookalikes-without-licensed-data` (launch):** found already true since 2026-09-26 (the look-alike links are found in the print's own words); the plan had it wrong. Closed with the proof above, same commit.
- **2026-12-21, the licence choice drawn for the owner** (`store-upload-licence-choice`, still open, waiting-list D7): `docs/design/store-upload-licence-choice.md` with two pictures.
- **2026-12-21, `goal-numbers-by-command`:** `make goal-numbers` counts each goal's backlog rows and says when a goal page shows a different number; it is now the first step of every loop pass. On `loop-pass-19`.
- **2026-12-21, the shared "prepare for release" skill** built and pushed to the plugin repo (branch `prepare-for-release`, commits b86ab7fd and 102b9dc6); its merge is the owner's (waiting-list T6).
- **2026-12-21, `two-features-design-page`:** the design page for the "same root" panel and the tajweed colours (`docs/design/left-out-features.md`: real pictures of each switched on, what feeds it, sample rows, the checking each needs), a review tool for a shaykh, 22 questions for one, an index of the nine feature groups still to write, and the checked research behind them (`docs/research/2026-12-21-roots-tajweed-sources-consolidated.md`). Commits 7c86b485, 5c6865bb; pull request 716; published, and each page answers on the design site.
- **2026-12-22, `mistake-ask-row-cuts-a-button`:** the Mistake pen's question no longer cuts "A letter, not sure which" at its edge. Seen on the iPad's engine with the iPad on its side, in Firefox and at phone width. That button is now first in its row, and a row with more to scroll to fades on that side. Three small ways were pictured before one was built. Tests: `apps/web/e2e/ipad.spec.ts` (seen failing first), `apps/web/src/components/useScrollMore.test.ts`.
- **2026-12-22, `privacy-file-leaves-out-saved-settings` (launch):** the small file that tells Apple what the app uses now names the app's saved settings, with Apple's reason. It listed nothing, and Apple does not accept an upload that leaves out a feature the app uses. A new test reads the app's code and fails when a feature is used and not listed. Seen failing first.
- **2026-12-22, `privacy-file-when-sign-in-is-on` (launch):** sign-in cannot be switched on while the apps' privacy file lists nothing collected: the upload of hifth.app refuses it. Seen failing first. It reads the checked-in file, not a reader's installed app.
- **2026-12-22, `recitation-plays-on-silent` (no goal):** closed as already built on 2026-11-16; its test passed today. The check on a real iPhone stays on the by-hand list.
- **2026-12-22, `sign-in-on-leaves-two-app-sentences-untrue` (launch):** the info panel no longer says "No account, no server" while its own Account section is drawn. The section hands the panel a line of its own to say in its place ("No tracking. Signing in is optional, and the Account section above says what hifth.app keeps."), in both languages, and takes it back once sign-in is no longer offered. Nothing changes for a reader today: sign-in is off everywhere. Three page tests and two in a browser; the new line's tests were seen failing first. Two pictures on the accounts design page.
- **2026-12-22, `design-page-apps` (launch):** the design page for the iPad, iPhone and Mac apps (`docs/design/the-apps.md`): four pictures of the real apps holding the public build, how an app is put together, what the Apple Pencil does, what differs on each device, what an app keeps and what leaves it, what the launch file can change, the checks counted that day, and eight gaps (one fixed). Merged in pull request 726; it answers on the design site.
- **2026-12-22, `design-page-links` (the owner's ask; its gaps serve the launch):** the design page for links and sharing (`docs/design/links-and-sharing.md`), the last of the ten: seven pictures (one of the live website, six of that day's code), what a link can name, what Share hands over, how other apps open Hifth, what a link reveals, the checks counted that day, and four gaps with rows of their own. Riding along: the front page's pictures retaken and its share caption corrected, five comments and the link catalogue corrected, by-hand check 36. Merged in pull request 727; it answers on the design site.
- **2026-12-22, `store-listing-draft-stale-sentences` (launch):** the App Store listing draft matches the store build: the description no longer offers recitation (English and Arabic), and the notes for Apple's reviewer say what the app reads at each launch. The listing's check refuses both sentences, and refuses "no account" once the apps' privacy file lists what an account keeps (four tests, seen failing first).
- **2026-12-22, `apps-hand-out-old-site-links` (launch):** a verse shared from the iPad, iPhone or Mac app, and the address in an answer to another app, now start with the reader on hifth.app, the one site whose links the apps open; the link builder and the link contract changed with it (two tests, seen failing first). The info panel's link to the design pages opens the design pages' own site; on the live hifth.app it was dead, and the fix goes up with the next upload.
- **2026-12-22, `copy-link-carries-hops-unsaid` (launch):** after a hop between look-alike verses, the Copy button reads "Copy trail" and its spoken message says the link carries the trail, in English and Arabic (two browser tests, seen failing first). The button changed because the "copied" message is only spoken, never shown.
- **2026-12-22, `current-answer-carries-hops` (launch):** an app that asks the iPad, iPhone or Mac app where it is gets the place alone, never the look-alike verses hopped through this sitting (six cases in the apps' own tests, three seen failing first); the link contract and the two design pages say so.
- **2026-12-22, `design-page-accounts` (launch):** the design page for accounts and marks on every device (`docs/design/accounts-and-marks.md`): six real pictures (today's info panel with no Account section, and five of the section with the app's answers played by a script, because sign-in is built, switched off, and no reader has ever signed in); what is kept, where, and who could read it; what leaves the device; what switches it on, with both switches looked at on the live site. Ten gaps found, each a backlog row; eight name the launch. Merged as pull request 725; the page and its pictures answer on the design site (83 pages).
- **2026-12-22, `switch-on-leaves-three-sentences-untrue` (launch):** an upload of hifth.app whose launch file switches sign-in on is refused while the privacy page, in either language, still says "Hifth has no accounts yet". Found while writing the accounts design page: the page promises to say what an account stores before sign-in opens, and the switch-on steps did not name it. Two tests, each seen failing first; the steps now also name the info panel's "No account, no server" line and the apps' privacy file.
- **2026-12-22, `design-page-revision-record`:** the design page for the record of what was opened (`docs/design/record-of-what-you-opened.md`): four real pictures of the panel holding a made-up record, from a copy built with the first store release's settings; what is written down and what is not; where it is kept, for how long and who can see it; the one way out; what the colours mean. One fault fixed with tests (the record's start date), four gaps put on the backlog, nine older records and three code comments corrected, two older notes given pages. Merged in pull request 724; the pages and pictures answer on the design site.
- **2026-12-22, `record-start-date-not-written-at-start`:** the record of what was opened is dated from the day the app was first opened. Until now the date under the map was written by the first tap or the first look at the map, so an unused record read the same as one the phone had emptied. Found by running a built copy in a test browser on two made-up dates while writing the feature's design page. A browser test and a unit test, each seen failing first.
- **2026-12-22, `design-page-data-sources`:** the design page for where the data comes from and how we know it is right (`docs/design/data-sources.md`): three real pictures from a copy built with the first store release's settings; where each of seven kinds of shipped data comes from; how each is checked by machine, against outside data and by a person; six gaps found and put on the backlog; three linked records corrected; two by-hand checks parked. Merged in pull request 723 and published; the page answers on the design site.
- **2026-12-22, `design-page-the-page`:** the design page for the page and getting around (`docs/design/the-page.md`): seven real pictures from a copy built with the first store release's settings; the printed page, one page or two, turning, the page bar and "Go to", making the page bigger, Arabic and English; eight by-hand checks named with where each stands. Six decision records, two older notes and two code comments that said the opposite of the app carry dated corrections. Four backlog rows for what it found and three waiting-list rows for the layout plan's picks. Pull request 722 (merge 51f8af68); the page and the two linked notes' pages answer on the design site.
- **2026-12-22, `design-page-marks`:** the design page for marks, notes and bookmarks (`docs/design/marks-notes-bookmarks.md`): eight real pictures from a copy built with the first store release's settings, every way a reader's marks leave the device, a made-up sample of the saved file, the checks a person owes, three questions as backlog rows (one fixed the next day). Four older notes it links got pages. Pull request 720; all 75 design pages answer on the design site.
- **2026-12-21, `design-page-look-alikes`:** the design page for look-alike verses (`docs/design/look-alike-verses.md`): seven real pictures from a copy built with the first store release's settings, what feeds the links, counts from the shipped files (4,158 links on 1,631 verses), what a person must check, and three open questions as backlog rows (pairs the list lacks, six "same root" links that ship unseen, the qari's name in the credits). Four older look-alike notes got pages. The check of 20 pairs against a printed mus'haf was on no list; it is now waiting-list row T8 and on the App Store goal page. Pull request 719; answers on the design site.
- **2026-12-22, the one upload of hifth.app (waiting-list row T9):** uploaded from that day's main on the owner's yes; the release check and the upload's own look passed; in a test browser a new visit showed no "same root" panel, two share choices, "Copy trail" after a hop, no repeated row in a passage and a design link that answers. The upload holds all 20 retaken front pictures; hifth.app's plain address still served 18 old ones minutes later (`site-cache-holds-files-after-upload`, open).
- **2026-12-22, `account-says-no-copy-after-copy-switched-off`:** with keeping a copy switched off again, the Account section said it kept none of the reader's marks and drew no way to delete a copy that was still on hifth.app. Now the app asks hifth.app whether a copy is there (it hands the page only the day it was kept), the section names it and offers to delete it, and "keeps none" is said only when hifth.app says so. hifth.app answers "no copy" on purpose while the copy's table is not yet in the real database. The section is drawn without waiting for that answer. Twenty-two new tests on the page, the built page, the app and the server (with the row below); one new picture. Not seen in an app: sign-in is off everywhere.
- **2026-12-22, `second-device-still-says-signed-in-after-delete`:** after "Delete my account" on one device, another device went on saying "You are signed in". The Account section now asks hifth.app each time it is drawn while signed in; a sign-in the server no longer knows is dropped and the section shows signed out. The other device finds out when its section is next opened. Never seen on real devices.
- **2026-12-22, `pinned-juz-keeps-old-data-files`:** a juz kept for offline use never got a corrected data file (run in three browser set-ups, not only read), and held the whole print's page index at the day it was kept. Now each kept juz is brought up to date once per version of the app, two seconds after the app draws, and is never made worse: only a real answer that reads as data replaces a kept file. Thirteen tests. Not on a real phone; readers get it with the next upload.
- **2026-12-22, the drafts on the design site:** the permission emails, the privacy wording once a reader can sign in, and the store listing were Markdown notes with no page, so the waiting list's links opened in a code editor. Each now has a page, and the waiting list points at it. A broken table row and a stale count on the emails page were fixed on the way.
- **2026-12-22, `server-switch-off-blocks-deleting`:** with hifth.app's sign-in switch turned off again, every address said "not found", the deleting ones included. Now a reader who signed in before can still see their copy, delete it, sign out and delete their account, and Apple's notice that a reader left is still acted on; new sign-ins and new copies stay closed, and everyone else still hears "not found". Eight server tests. Never run against the real hifth.app.
- **2026-12-22, the returning reader who has the offline worker:** the browser test for `data-files-told-never-change` also plays a reader whose browser has the offline worker (red on a build without the fix, green with it); pull request 731 merged and the design pages published.
- **2026-12-22, `data-files-told-never-change`:** hifth.app told browsers its data files never change for a year, and each keeps its address when its content changes, so a returning reader kept old ones. Now only the build's scripts and styles are called unchanging, the app asks for a data file with "check with the server first", the release refuses a folder that says otherwise, and the look after an upload checks the page index. Seen failing first: a browser test in a test Chromium and Firefox, and unit tests of the request, the release check and the live look. Readers get it with another upload (waiting-list row T11).
- **2026-12-21, `store-build-shows-same-root-rows`:** a build without the "same root" panel showed that panel's six hand-written links in a passage's list, as rows naming a root, one promising word-level links in a later update. Such a build now drops those links as each look-alike file loads. Found in the store release's build while taking pictures; the look-alike design page had said no reader sees them, and is corrected. Tests first, in the unit tests and the browser tests. On 2026-12-22 the owner said yes to re-taking the one saved picture of the page 19 passage (of 16 pictures, the only one that differed); it is re-taken on the fix's branch.
- **2026-12-21, the size check counted a design page's helper script:** a built design page links a small script for a reader to open, the build copies it under the design pages folder, and the size check weighed it as app code (0.9 KB of 5.5 KB of room). Files under that folder are no longer weighed; the checks for code that must not ship still read them. Test first.
- **2026-12-21, the design site's publish check:** it failed a good upload because it asked for three new pages in the same second the upload ended. After an upload it now asks a missing page again, up to four times, five seconds apart; a page that stays missing still fails. Test first (`.claude/skills/deploy-site/scripts/design-site.test.mjs`).
- **2026-12-21, `design-page-commentary`:** the design page for the commentary beside the page (`docs/design/commentary-beside-the-page.md`): six real pictures from a copy of the private build whose notes, book name and credit a tested picture script swaps for made-up ones, what the card does, the three sources that can feed it, the data's shape in invented words, what a person checks, and the roads to shipping, starting from the decision of 2026-09-02 (the live tafsir service first). Merged as pull request 718; the page and its pictures answer on the design site. Three questions it leaves are backlog rows: `live-tafsir-what-it-needs`, `commentary-after-the-demo`, `load-your-own-book-control`.
- **2026-12-21, `pitch-link-notes-quote-the-book` (pitch):** four of the nine hand-written link notes for surah 1 held words of the book's translation in a public file; reworded in our own words, with a test seen failing first (`packages/etl/tools/pitch/curation.test.mjs`). A measure of every tracked file (five words in a row shared with the translation, eight with the notes) found five more small places, all reworded. The old lines stay in the public history: the owner's choice, waiting-list D8.
- **2026-12-21, `iphone-walk-pitch`:** the last two things on the iPhone walk of the pitch build, upright and on its side: a page turned by a finger (the app's swipe test, and a new one with the phone on its side, `native/HifthUITests/SmokeTests.swift`) and a bookmark dropped, named, found again, opened and lifted (`.claude/skills/walk-app/scripts/bookmark-walk.js`, its button names held to the app's own in English and Arabic by `walk-names.test.mjs`). No fault found. Two walk-checklist lines added.
- **2026-12-21, `pitch-commentary-differs-from-print`:** the last three known differences between the pitch's notes and the print: two commas missing from one note's lists of sources (9:128) and a closing quotation mark missing from the end of another (10:24). Each read on its page picture and added to the private list of misread marks; after the rebuild only those two verses changed. Private build only; nothing in this repository holds the words. The row stays open for the measured remainder far from the demo.
- **2026-12-21, the notes either side of the six passages read for slant** (`pitch-commentary-differs-from-print`, still open for the note faults it found): 289 verses on those pages, 824 hand-read rows for 199 of them in the private hand file, 324 slanted words gained and 37 wrongly slanted ones made upright, each of the 37 checked on the print. The note for 17:99, shown twice, is shown once (`packages/etl/tools/pitch/strays.mjs`, tested). Notes cut where a sentence names a verse by number are whole again at 5:82–83, 19:30–33 and 53:19–20 (`run-ons.mjs` and `print-run-ons.json`, tested). Three lost paragraph breaks are back in 2:58 and 2:62 (`print-breaks.json`).
- **2026-12-21, `lookalike-link-shows-note-first`:** in the pitch build a link that asks for a verse's look-alikes showed the verse's note first; the note now waits for the list (`apps/web/src/App.tsx`, test in `apps/web/e2e/pitch.spec.ts`, seen failing first). The demo's step for 2:48 passed 20 runs of 20 with no second try.
- **2026-12-21, `mark-rows-whole-book-command`:** `make mark-rows` remakes the mark places' measured input for the whole book and checks its fingerprint against the pin (`packages/etl/scripts/rebuild-mark-rows.mjs`, rule and test in `packages/etl/scripts/lib/mark-rows.mjs` and `mark-rows.test.mjs`). Proof: a whole-book run gave the pinned fingerprint 5442d961, and the mark places rebuilt from it changed nothing committed but the pin's two lines.
- **2026-12-21, `testflight-archive-builds`:** read against the release command and found built; closed with a test that both apps answer Apple's encryption question in their settings (`scripts/native-ios-config.test.mjs`). `universal-links-need-paid-team` is answered by what is built. One older row tagged for the launch (`testflight-upload-step`); ten more read and left untagged, each with a line saying why (`backlog-rows-name-a-goal`, second slice).
- **2026-12-21, the owner's choice about the store release (`store-upload-licence-choice`, waiting-list row D7):** release now without the "same root" panel and the tajweed colours; each comes back in an update. Recorded in the decision index and on its page.
- **2026-12-21, `store-release-without-the-two` (built, stays open until the two lines for readers are published):** the upload lock reads that choice and opens only on it, the upload refuses a store copy that holds either data set, and the release command builds without the tajweed colours (`scripts/testflight-allowed.mjs` and its 16 tests; `native/Makefile.native`; `.claude/skills/release-app/scripts/release.mjs`). Nothing was uploaded.
- **2026-12-21, `edge-tools-miss-a-resting-pointer`:** with the tools hidden at the window's edge in full screen, a pointer already resting there now brings them back (`apps/web/src/full-screen-tools.ts`, `components/PenHomes.tsx`; browser test in `apps/web/e2e/full-screen-tools.spec.ts`, seen failing first; the run that failed 13 of 60 before failed 0 of 60 after; 20 of 20 in Firefox). Found from a test that passed only on a second try.
- **2026-12-21, the shared "prepare for release" skill's review:** the other session's seven findings fixed on the plugin branch (commits fd963653, 635c785f, a5041e7d; 65 of 65 tests), and one more fault found by running it here (it read this repo's own loop page as a note). Waits on the owner's merge and install (waiting-list row T6).

**Done:** task numbers are this session's own; match by title.
- #86: Check hifth.app's "done looks like" lines live and recount the goal's numbers. Four of
  five hold, checked 2026-12-12; commit 670dc38d (PR #706).
- #90: Build a local root review page: one word at a time, its links, pick a root, saved. make
  own-roots-hub, commit 48f6b3a6 (PR #708); validator commit 687a67f (its pull request #1, the
  owner's to merge).
- #91: Fold the review answers back into the root table. make table in the validator, commit
  687a67f; the app's builder reads the result, commit 48f6b3a6 (PR #708).
- #95: Push loop-pass-14 and open its pull request (the review page, app side). PR #708.
- #96: Sample the 8,906 narrowed places and the 12 two-root spellings in the draft. make
  own-roots-sample, an 88-word blind check; commit 3654bc4d (PR #709), validator commit 14ab119
  (its pull request #2). Answering it is the owner's: backlog row root-sample-blind-check.
- #98: App size: 2.5 KB trimmed (the roots panel's code leaves the build), 6.5 KB left under
  the 225 KB cap. Commit 6f5262d0 (PR #710).
- #101: Push loop-pass-15 and open its pull request (the blind sample, app side). PR #709.
- #102: Turn off the "same root" panel in every build, behind one switch. Commits 3c58540e,
  1d36b0ba and f88231df (PR #710).
- #103: Write the plan to bring the root panel back (review, scholar's look, swap, switch on).
  docs/design/own-root-table.md, commit 3c58540e (PR #710); backlog row roots-panel-back-on.
- #104: Push loop-pass-16 and open its pull request (roots off, the plan, the trim). PR #710.
- #105: Find why the sign-up list check could not reach the list. A slow network on
  2026-12-16; the list was open on the rerun. The check now names the cause, commit cd82bf0e.

**Moved to the backlog on 2026-12-15, at the owner's ask (low urgency for this goal):**
- #99: Answer the 88-word blind check. Row root-sample-blind-check (commit 0bc06beb, PR #711).
- #87, #92, #93, #94, #100: the 1,601-word root review, the corpus-totals decision, the swap to
  our own root files and the two validator merges. Rows own-root-table,
  root-validator-corpus-totals and roots-panel-back-on.
- #71: Move DMARC from watch-only to quarantine (after 2027-01-06). Row notify-mail-lands-in-junk.
- #97: Tapped-link check on the iPad, once a store build is on it. Row hifth-app-link-file.

**Still open, steps only the owner can take (RAID T2, T3, T4, D2):**
- #64: Three test sign-ups (Gmail +, Outlook, iCloud Hide My Email).
- #69: Google Postmaster Tools for hifth.app.
- #88: Decide whether each release's source goes to a public source repo.
- #89: Android phone: is the sign-up's verify box whole.

## 2026-12-12: the hifth-loop session, goal hifth-app (loop passes 2 to 11)

**Done:** task numbers are this session's own; match by title.
- #61: Write the inbox plan page (notify-mail-lands-in-junk). docs/design/confirm-mail-inbox.md,
  commit 56081755 (PR #691).
- #62: Check the mail records as they stand (SPF leftover, DMARC, DKIM). Read 2026-12-07 and
  written into the inbox plan page, commit 56081755.
- #63: Read the clean-up job's first run and close notify-list-keep-awake. make
  hifth-app-tidy-runs, commit d343ac86.
- #65: Carry the other hifth sessions' open work into the loop list. Commit 9c45c527.
- #66: Tell new sign-ups to check spam and mark it not spam. Commit 1e1a6265.
- #67: Push loop-pass-2, open its pull request, merge when green. PR #691.
- #68: Upload hifth.app (make hifth-app-publish). Uploaded and checked live during loop pass 2.
- #70: Remove the registrar forwarding from hifth.app's SPF record. make hifth-app-site
  ARGS=--spf-tidy, commit 598f41d6.
- #72: Grammar-data licence research: two researchers, then a checker. PR #697.
- #73: Records: QUL answer, licence pages, SOURCES wording, stale blocker. Commit d3b70b2b.
- #74: Plan our own root table and a public root validator (separate repo). Commit c6388d13.
- #75: Measure how many words get exactly one root from open sources alone. Commit 1d6afc85.
- #76: Land the research PR and loop-pass-4, remove the research worktree. PRs #697 and #698.
- #77: Start the public root validator repo. Commit 4eaaa3e2; github.com/omars-lab/quran-root-validator.
- #78: Move the design pages to their own Cloudflare site. Commits 2ffdd312 and bd21a957.
- #79: Settle the 115 same-spelling-two-roots places in the root table. Commit bb9c2c51
  (validator 7d59ac0).
- #80: Write down the letter-lines licence ruling. Commit df30244c.
- #81: Phone icon showing the affected screen area beside each design on the front door. Commit
  a1d69e12.
- #82: Design pages publish themselves after a merge (hifth-app-builds-itself). Decided no
  (RAID D1, commit 898cc4ec); a forgotten upload is caught at session start instead, commit a49227de.
- #83: Letter lines from the print's own spelling (own-root-table step 6). Commit fb4204d3.
- #84: Root shards from our own table, behind a switch that stays off. PR #704.
- #85: Switch in the info panel: root panel reads our own draft root files. PR #705.

**Still open, steps only the owner can take (RAID T2, T3, D3):**
- #64: Three test sign-ups (Gmail +, Outlook, iCloud Hide My Email).
- #69: Google Postmaster Tools for hifth.app.
- #71: Move DMARC from watch-only to quarantine (after 2027-01-06).

## 2026-12-06: the hifth.app front page session winds down (plan-mac-landing-page)

**Done:** task numbers are this session's own; match by title.
- #54: Owner: push the database change and open the list's door. The door was open when checked
  on 2026-12-06 (make hifth-app-list-door said open=true).
- #57: Owner: add the watch-only DMARC record. Added by the hifth-loop session, and found in
  public DNS on 2026-12-05.
- #68: Upload main to hifth.app and check it is live. Commit 400f0ba9 went up on 2026-12-05,
  and the live check passed.
- #69: Put the daily clean-up job live. Done with make hifth-app-tidy-live (PR #686); its first
  run was 04:17 UTC 2026-12-06.
- #70: Send the iPad session one line of results. Sent 2026-12-05.
- #71: Clean up and hand off to the goals loop. The worktree and branch were removed, and the
  hifth-loop session took over the hifth.app goal on 2026-12-06.
- #55: Owner: choose and set up the mail sender. Done by the owner; hifth-loop reported a real
  sign-up confirmed on 2026-12-06.

**Handed to the goals loop (hifth-loop session, .claude/loop/goals.md), not done here:**
- #58: Owner (optional): switch off Cloudflare's own visit counting.
- #65: Owner: answer the two laptop-publish questions.
- #66: Ours: the privacy page names the mail sender, now that it is chosen.
- #67: Ours: the front-page goal page outline, once intent plugin 1.9.0 is installed.

## 2026-12-04: the hifth.app front page session (plan-mac-landing-page)

**Done:** task numbers are this session's own; match by title.
- #59: The closed sign-up form gives a way through: while the list is shut it says so and offers
  hello@hifth.app (branch front-page-live, PR #682).
- #60: The front-page goal page's update and the session note shipped (PR #682).
- #61: The Supabase sign-in check reads Supabase CLI 3.4's wrapped project list instead of calling
  a good login broken; with a test (PR #682, retro note 2026-12-03-owner-steps-run).
- #62: The "Hifth has moved" card is on at the old address, and the carry worked live in Chrome and
  Firefox (commit 1400eb8a on front-page-after-card).

## 2026-12-02: four sessions' task lists folded into the goals loop

The owner asked for one loop prompt holding every session's open work. Open tasks from the four
sessions below now live in [.claude/loop/goals.md](../../.claude/loop/goals.md), on the goal
pages and in the backlog; the sessions' own task lists were emptied after this was merged. Task
numbers are each session's own; match by title.

### The iPad walk and the feature check (pitch)

**Done:**
- #51: The two feature-check fixes landed: the debug app can be started with a list of links, and
  the check starts the app with each card's links, so the simulator's "Open in Hifth?" question
  never comes up (PR #670, commit 6710ebbe, 2026-12-01).
- #57: The guided check sends its card as the app starts, to the simulator named, and refuses to
  let Apple pick one when several are booted (PR #670, commit 8adf6cbc).
- #54: The pitch walk and the feature check rerun in the iPad simulator on current main: 14 of 14
  steps and 26 of 26 cards (2026-12-01; the numbers are on the pitch goal page).
- #55: The pull request for the simulator link fix opened and merged (PR #670, merge ade099e7).
- #56: The 2026-12-01 simulator result added to the feature-links backlog row (PR #670).
- #53: The next pitch item picked and sized: the notes on the pages one turn either side of each
  of the six passages (backlog `pitch-commentary-differs-from-print`; commit 2554796a, which also
  names the two device blocks on the goal page).

**Moved to the loop:** #52, the feature check with the iPad on its side (the loop's O4; waits on
the iPad on the cable).

### The database's row rules and each tool's own login (launch)

**Done, all in PR #672 (merge a20a2338, 2026-12-01 and 2026-12-02):**
- The database's row rules, built in five steps: every table refuses a reader it was not written
  for, and each laptop tool gets a login that can do only its own job (commits ccb5e0e8, 001de428,
  7bf4d9dc, 396762fd, b10c4887, 2a1ac855).
- A push whose exact commit already passed every push check skips them, so a dropped connection
  costs seconds (commit 51693020; serves no goal, written up in
  `docs/issues/push-connection-drops-during-long-checks.md`).
- The session's retro note: `docs/retros/2026-12-01-row-security-build.md`.

**Moved to the loop:** the owner's seven steps that move each tool to its own login (backlog
`database-tool-logins-owner-steps`; the loop's O8). The session had no open task of its own.

### Sign in with Apple and hifth.app's first days online (launch, hifth.app)

**Done:**
- The first half of Sign in with Apple merged (PR #655, 2026-11-27).
- hifth.app online for the first time, by the owner (2026-11-29 and 2026-11-30); the follow-ups,
  the list's settings and the "no page here" page refusing Cloudflare's counting script, in PRs
  #667 and #668.

**Moved to the loop:** the unpushed branch `launch-after-668` (six commits: the sign-up form's
missing way to its list and the command that checks it, developers' keys, a decision page), and
the sign-in steps that wait on the owner (the loop's L1, L3, O5, O6, O10, O11).

### The hifth.app front page and its email list (hifth.app)

**Done:** nothing new on this list since the section below.

**Moved to the loop:** letting the email list reach its database (draft PR #663, which must not
merge before the owner picks), the list's daily clean-up going live, and the second upload of
hifth.app (the loop's H0, O1, O2, O9).

## Session of 2026-11-19: the hifth.app front page

Task numbers are this session's own; match by title.

**Done:**
- #38: The six design faults on the front page fixed, and the 2026-11-12 row closed (PR #659).
- #39: The list's daily tidy, built and tried on this laptop but not live: a database function
  deletes addresses left unconfirmed for over 7 days and the daily call keeps the free database
  awake (backlog `notify-list-keep-awake`, mailing-list note ⑦). Putting it live is the owner's.
- #40 (2026-11-28): The front page's own goal page, `.claude/goals/hifth-app.md`, listed in the
  goals README, with the launch page pointing at it. Also, the keys mismatch check now names both
  fixes, after an old worktree's plain keys file was found to be stale (PR #662).
- #33 (2026-11-29): The real spam-check widget for hifth.app, made with the "hifth" Cloudflare
  sign-in, its secret and site key saved (`hifth-app-turnstile-key`). Done on main by another
  session; taken off this list when main was merged into the front-page branch on 2026-12-01.
- #42 (2026-12-01): Handed to the session restructuring the goal pages.

## Sessions of 2026-11-15 to 2026-11-18

This session's task numbers started again from 1, so they clash with the numbers further down;
match by title. Pushes and merges are folded into the work they shipped.

### 2026-11-19: the launch, continued, and a loop a fresh session can run

Same plan and goal page. What is still open is on the goal page and the backlog's launch rows;
the goal page now names every one, checked by the issues skill's `goal-names-every-row` script.

**Done:**
- #77: The account section's words load only when it opens, which made room at start-up (⑳,
  f4f76843).
- #78: A verse link that points to no page or verse says so instead of doing nothing (b4d5af8f).
- #79: The machine half of the screen-reader walk: on the iPad, a screen reader meets only the
  verses and the controls (⑯, 0bb27c4a). The by-hand half is on the manual-testing list.
- #80, #81: This session's snags folded into the skills, and the loop prompt made runnable in a
  fresh session, with helper agents for independent work (69162ae0).
- #82: The goal page's "Where the work stands" brought up to date (72f28123, 69162ae0), and every
  open launch row and owner step named on it (452a24c0).
- Loop pass 1: Apple's accessibility check passes on the iPhone 17 simulator too, with no change
  needed (⑯).
- Loop pass 1: Axe looks at the record, shelf, tips and info panel too, in both languages, and a
  planted fault proves it still catches one (⑯, 3db0c0c9).
- Loop pass 1: Our setup compared with the launch research; nothing new, every line is done or
  has a row.
- Loop pass 1: The check that the goal page names every launch row works from any folder.

### 2026-11-17 to 2026-11-18: the launch, continued, and the sign-in choices

Same plan and goal page as the block below. What is still open is on the backlog, in its launch
rows and the sign-in page's rows.

**Done:**
- #15, #16: Store reviews pulled with drafted answers, and the download numbers (launch ㉜, ㉝).
- #17: The release page and its setup check cover both keys and the vendor number (㉞).
- #27: A backlog plan for turning GitHub checks and publishing back on when other developers join.
- #28: The Mac App Store archive and its installer package, built and checked (owner's yes,
  2026-11-17).
- #29: The citations page at hifth.app, checked against the source and licence files.
- #30, #31, #32: The support page in English and Arabic, the apps' own privacy policy, and links
  to both from the info panel (⑳, ㉙, ㊸).
- #34: Store pictures at Apple's sizes (㉛).
- #35: The store terms research written up, and the credits fixed.
- #36: The store build leaves recitation out (⑥).
- #37, #38: One release command with a fix-in-a-hurry page, and putting the previous hifth.app
  release back (㉒, ㉓).
- #39: The file the apps read at launch: lowest version, a notice, parts switched off (㉑).
- #40: The browser version says when a new version is ready, and an old page keeps working (㉔).
- #41, #42: The app's own log, and readers' crashes reaching us (⑲, ⑰).
- #45: The start-up trim merged.
- #46: The sign-in options page, checked at 1280 and 390 px and in Firefox; and the library
  comparison page, with a builder fix and a test that headings line up (#654).
- #47, #48: The three sign-in choices recorded: marks follow the reader (2026-11-17); our own code
  on hifth.app's Cloudflare with its free database, and the copy not locked at first (2026-11-18)
  (#654).

### 2026-11-15 to 2026-11-17: getting Hifth ready for the App Store

Plan: `.claude/plans/frolicking-mapping-stardust.md`. Goal page: `.claude/goals/app-store-launch.md`.
Merged in #634 (launch-readiness), #635 (launch-archive), #636 (the new layout), #638 (sources in
English) and #639 (the archive check). What is still open is on the backlog, in its launch rows.

**Done:**
- #1: A build for upload is only ever the public build (55ac07ee, fedfc761).
- #2: Rough builds to try: bars that hide while reading, and a Back button by the slider
  (c1b4e3ad, ff68098d). Whether they feel right is item 24 on the by-hand list.
- #3, #11: The launch-readiness branch pushed and merged (#634).
- #7: One command to say, set and raise the app's version and build number (836b6b20).
- #8: The App Store review notes, and a test of a first launch with no connection (afb1a53b).
- #9: A "page stopped" card instead of a blank page (61a9f459).
- #10: "Report a problem": the reader sees the whole report, then sends it from their own mail
  app (d37a057b).
- #12: A real store archive and export, signed for the App Store; only the upload waits on the
  licence (a2677c3a, 9c0c7aeb).
- #13: The owner made the reviews key; its two ids are saved in the settings (70451126).
- #18: Room under the app's start-up size limit: the report panel and the go-to box load once
  opened (6bd5dd4f), and the limit was measured again (595b040e).
- #19: The new layout: Go to, Full screen, one page or two and the size on the page bar
  (c92d8b61, #636). Whether it becomes the default is the owner's to try.
- #20, #22: The walk of the store build as Apple's reviewer would meet it, on iPad and phones
  (cffa9664, d1dc3854).
- #21: The store build leaves out the laptop tools' launch settings (21829624).
- #23: The English top bar fits a 320 px screen and keeps one height (a1752557, 008da8b9).
- #24: The Mac sandbox, local half: the Release build is sandboxed with only the network and
  files the reader picks, the release check reads Mac apps, and its first open and recitation
  were walked (af1407ef, b9d9a877, ea8b8469). The store archive waits on the owner (goal page
  item 6); saving, loading and links are item 25 on the by-hand list.
- #25: Apple's own check of the exported app passes, and only an archive the archive command
  made can be signed or sent (c15877e2, f1733d93, #639).

## Sessions of 2026-11-09 to 2026-11-13

These sessions' task numbers started again from 1, so they would clash with the numbers below.
They are listed here by date instead. What is still open from them is in
`.claude/plans/open-work-2026-11.md`, and from 2026-11-12 on in `docs/backlog.md`. Pushes and
merges are folded into the work they shipped.

### 2026-11-11 to 2026-11-13 — hifth.app's front page, and the app redesigns asked from it

Plan: `.claude/plans/floating-swimming-puzzle.md`. Branch `mistake-kinds` (worktree
`../hifth-landing`). What is still open is on the backlog: the first upload
(`hifth-app-first-release`), the "Hifth has moved" card (`carry-marks-switched-off`), the owner's
pick between the built calendar looks (`calendar-looks-plain`), DMARC (`hifth-app-dmarc-spf`) and
the spam-check key (`hifth-app-turnstile-key`).

**Done:**
- The Cloudflare keys work on this laptop, and the site project for hifth.app is made (ab634495).
- A front page and a privacy page for hifth.app (77d23fc7), in English and Arabic, opening on two
  facing pages and a phone (82326718); what you can do with it and Hifth on each device (eb49ed02);
  the owner's opening line (d868bc8e); the wordmark in Aref Ruqaa (411249e3); Arabic pictures of
  the app (61a29221). The contact address the privacy page names is the owner's to give.
- The email form keeps an address and lets it leave (59bbaa7f); it then moved to Supabase, with a
  confirm email and a leave button (c46a2519). The mailing-list design came from two researchers
  and a checker (9daf0cc3, 397b31c4, 95b00cd2, 1809a4df, d2891ab8). Pushing it to the real
  Supabase project is the owner's.
- A release tool that refuses anything but the bare minimum (00e63e02, bb68e305, 4a56fbd5). It has
  not uploaded to Cloudflare yet; that is `hifth-app-first-release`.
- The app at /read, and readers at the old address can carry their marks (9624325b, fe28976c),
  where they left off (5bb37c69), their settings (7b8f1ef5, 6a3812f4) and, only when they tick it,
  what they have opened (6a6c95cd). Switched off until hifth.app is live.
- The sign-in decision, a roadmap and the CLAUDE.md line for it (e4bdf8bf).
- hifth.app on this laptop with one command, on the local launcher, with page comments (3411c246,
  2d535242); the intent picture from the local hub (69eded1b); a Designs button there (e5e0d820).
- 7.2 KB of room made under the size limit (f0f211c5, 6eeb649f).
- The Mistake pen asks the kind of mistake first, three ways to choose from (c1b44ac3, 24f786b0),
  with each harakah named in the reader's language (6763cffc).
- The record's month shows how much each day held, in three looks (d85e15a9, cc78403e), and a
  fourth, dots, from the Mac's menu-bar calendar (a9465870, 1b66f945).
- The share menu in three looks (8a6ab633), kept in sight on a low verse (53e702d4).
- Two skills: how Hifth is set up today, and the Supabase login check (84b1657d).
- The branch merged to main with main's latest work, overlaps worked by hand (PR #610, 2bfeca6c,
  2026-11-13).
- 14 KB of room made under the size limit: a stronger minifier (terser) and code nothing used;
  start-up download 172.7 → 163.0 KB (PR #611, 56b3bd67, 2026-11-13).
- The release check no longer counts the page-comment files as uncommitted work, which had refused
  every release (727ea5f3, on branch release-ignores-comments, to merge with the release's own
  changes).
- A side bar on the local copy of hifth.app, never on the live site: the front pages, each section
  of the features page with its cards, and every design page, the page you are on lit; folds to
  icons on a laptop, a Menu drawer on a phone (branch release-ignores-comments, 2026-11-14). The
  release folder is now cleared by moving it aside first, because Finder could write into it
  while it was being deleted (`docs/issues/old-folder-written-to-while-deleted.md`).

### 2026-11-15 — a script rule for the app at hifth.app/read (branch hifth-app-read-csp)

**Done:**
- The app at /read/ says where its scripts may come from: this site, plus the one script written
  into its page, whose fingerprint the release fills in and checks; the recitation only from
  verses.quran.com (backlog row `hifth-app-csp-for-the-app`, fixed). Tried in Chrome and Firefox
  with the rule on, nothing refused. The iPad and Mac apps never see the rule.
- Finder's .DS_Store files in the app's build folder no longer stop a release; the copy leaves
  them out.

### 2026-11-14 — hifth.app's contact address, spam-check command and safety (branch hifth-app-next)

**Done:**
- The pages name hello@hifth.app as the contact address (55959008).
- A command that makes the real spam-check widget and saves its secret (bf98aced); running it
  waits on the owner's Cloudflare key getting the spam-check permission.
- The secret scan refuses a Supabase project's address or ID; a memory note that named the
  project was cleaned (9a6e8500). The two old copies stay in history (the owner's call).
- Safety headers on every hifth.app page, a script rule on the front, privacy and email pages,
  looked at with the rule on (8441f7b2). The app at /read/ is backlog row
  `hifth-app-csp-for-the-app`.
- A security review of the site: no hole an outsider can use; the findings were relayed to the
  owner, with the history scrub and the commit email left as the owner's calls.
- The site's security page (`docs/design/hifth-app-security.md`): every value a visitor sends
  and how it is checked, what the server trusts, who can read or change the email list, where
  the keys live, the pages' rules, what stays on the laptop, and what is still open. Linked from
  the site's design and the email list's design.

### 2026-11-09 — Installing on our own devices through TestFlight

**Done:** The research page on putting the app on our own devices was written
(`docs/research/2026-11-09-testflight-own-devices.md`). Signing now uses the paid team, and the
licence reader brief was written. The owner made the App Store Connect record (the app's ID was
registered on 2026-11-09). Publisher decided: Omar Eid (PR #547). The archive build and the upload
are still open.

### 2026-11-09 — Devices and crashes on the iPad

**Done:**
- The iPad crash on first touch is fixed: a loop between two of the iPad's touch rules.
- There is a command and skill that pulls the app's crash reports from a plugged-in device.
- A release command checks, builds, installs and opens the app on the iPad. It fails when new
  crash reports appear, and waits for the iPad to be unlocked instead of giving up.
- A device list command shows each registered device and how many slots are left, per kind. An
  add-a-device skill uses it, and an install stops when the profile doesn't list the plugged-in
  device.
- The app starts on the iPadOS 18.5 simulator, and the verse-touch test runs there.

### 2026-11-09 — The pitch walk, run by a program

**Done:** The pitch walk is one check per step, with the same checks the browser test makes, a
runner and a make target. It was run and checked by eye, and the goal page and pitch script were
updated. Two snags were settled: 18:60's link count, and a step that never said it was ready.

### 2026-11-09 — Demo verses read against the printed pages

**Done:** 2:255's note, and passages 2 to 6, were read against the printed pages and match.
Walking steps 7 to 13 ran in the iPad app.

### 2026-11-09 — Page fixes from the owner's comments

**Done:** The folded page corner was fixed. The very wide bookmark was answered (comment
t_29ebee). The narrow ribbon merged.

### 2026-11-09 — Sharing, the board, the iCloud page

**Done:**
- Sharing between readers: two researchers, then a checker, merged into
  `docs/design/sharing-between-readers.md`.
- A GitHub Projects board for Hifth was filled from the backlog. A backlog item asks to give
  readers one too.
- The iCloud sync design page merged, and the comment server's runner was added to the hub (owner
  OK, 2026-11-09).

### 2026-11-09 to 11-10 — Drawers for every tool

**Done:** Each built as a setting, with today's way kept as the other choice:
- Share, Same roots, the commentary and Listen open as sections inside the verse drawer.
- The look-alike verses open there too.
- The word's drawer stacks on the verse's drawer, and what happens when the verse's drawer goes
  away under it was settled.
- Each page tool's help shows as a label when the pointer rests on it (PR #584).
- The reading settings sit behind one top-bar button, in a drawer (PR #585).

- Which drawer sits on which: the word's drawer names the verse's drawer under it, or each
  drawer carries a tag naming its level, as a setting (PR #586, 2026-11-10).

### 2026-11-10 — Loading speed measured again; commits say what they were for

- `remeasure-loading-speed`: start-up measured with nothing else running (2306 ms as built,
  2450 with 25 KB added, 2746 with 100 KB, against 2500). The size limit went from 200 KB to
  210 KB, and a test fails if it moves again without its numbers written down.
- `label-commits-with-what-they-are-for`, first part: a git hook ends each commit message with
  the task, use case, feature and plan it was for; a backlog row may name its use case and
  feature; the push check lists commits with no label.

### 2026-11-11 — pencil-pens-as-rings: the pens at the pencil's tip, as rings

**Done:** A pencil squeeze or double-tap opens the pens as rings round the tip, with the
highlighter's colours in an outer ring. The row that was there before stays as a setting. Design:
`docs/design/pencil-gestures.md`. PR #590.

### 2026-11-11 — pencil-pens-settings-page: a page that shows the pencil's pens

**Done:** Settings has a button, "See what each pen does". Its page says how to open the pens,
shows them working in the layout the reader chose, and gives one line per pen. PR #591.

### 2026-11-11 — edge-grab-firefox-test-fails-on-its-own: the page-edge strip keeps its rounded corners

**Done:** The strip you grab to turn the page sometimes measured the paper before the left
page knew which side it was on, and kept a square corner. It now measures again whenever a
page is added or changes side. A page drawn more than two seconds late no longer keeps a
square strip either. Two browser tests hold it, run 25 times each in Firefox. Design:
`docs/design/build-and-test.md` ③; account: `docs/issues/edge-strip-measured-before-the-leaf-knew-its-side.md`.

### 2026-11-11 — skills-miss-three-known-wrong-turns: three wrong turns written into the skills

**Done:** The run-app skill says the preview keeps the old build after a rebuild and gives the
line that clears it. The walk-app skill says a made-up Escape does not close the info panel.
The speed skill names the setting that switches the speed probe on for the laptop's dev
server. Design: `docs/design/build-and-test.md` ⑤.

### 2026-11-11 — browser-test-skipped-unnoticed: a new browser test cannot miss a run unseen

**Done:** A checked-in record says which runs pick up each browser test file. A check before
every commit asks the test runner and refuses a new file, or one that joined or left a run,
until the record is updated; for a new file it prints the runs it is in and the ones it is
not. Design: `docs/design/build-and-test.md` ①.

### 2026-11-11 — push-says-when-port-is-held: a push says at once when the test port is taken

**Done:** The first push check looks at the two ports the browser tests serve the app on. When
a leftover server holds one, the push stops in a second and prints the port, the program
holding it and the command that stops it, where before it failed minutes in like a broken
test. Design: `docs/design/build-and-test.md` ②.

### 2026-11-11 — app-pages-developer-page: a developer page only the dev server shows

**Done:** With the row of page icons on, the laptop's dev server shows a third icon, Developer.
Its page says which start-up switches are on and the command for each, the screen's size and
language, links for the comparison page and the address-bar switches, and what the browser
remembers, with a Forget button beside each. The size check refuses any build that carries it,
the pitch build included. Design: `docs/design/app-pages.md` ②.

### 2026-11-11 — app-pages-settings-and-developer: a row of page icons, and settings as a page

**Done:** A row of page icons along the bottom, off by default, with the mus'haf and settings as
pages; the mus'haf stays as it was left behind settings. Walked in the iPad app both ways up.
Design: `docs/design/app-pages.md` ①, which stays open for the owner to say whether the row earns
its height.

### 2026-11-11 — calendar-of-each-days-work: the record, day by day

**Done:** The record of what was opened can be read as a month or as a list of days, beside the
map. Each day shows verses, pages and juz opened, mistakes by kind and the pages they fall on, and
each mistake opens its verse. Design: `docs/design/revision-record.md` ⑤, which stays open for the
owner to say which layout the sheet should favour. PR #592.

### 2026-11-11 — startup-slowed-in-a-month: what made start-up about 150 ms slower

**Done:** Start-up read about 2140 ms a month ago and about 2290 ms now. The October build and
today's, measured side by side, do the same work at start-up; today's has about 22 KB more to
download first, added a little at a time over nineteen merges. The size check now also limits the
start-up download (185 KB; it stands at 171 KB) and prints it on every run. A new open item says
what would win the 150 ms back. Account: `docs/issues/`, and item ⑳ of `docs/performance.md`.
PR #595.

### 2026-11-11 — hifth-app-domain: hifth.app on a Cloudflare account of its own

**Done:** A new Cloudflare account for Hifth, with `hifth.app` added and its nameservers moved
from Namecheap. Two tokens are saved encrypted in the repo: one that only reads, and one that
edits the domain's addresses and publishes static pages. Both were checked against Cloudflare.
The onboarding skill that walks these steps lives in the owner's own skills folder, not in this
repo; PR #601 installed its scripts and checks here. Still open: moving the registration after
the 60-day lock, and where the share page lives (`docs/design/sharing-between-readers.md` ⑭).
The settings file exists only in the walk worktree so far (backlog:
`cloudflare-settings-only-in-one-folder`).

### 2026-11-11 — walk-feedback-capture: the plan, and the row that tracks it

**Done:** The plan for reporting a fault from the iPad walk with one screenshot was written and
approved, and its backlog row added (PR #601). The plan said a use case and a feature on the
code map would come too; they did not. The row now names the existing use case for checks done
by hand on a device, and the feature on the code map comes with the first code. Design:
`docs/design/pitch-walk.md` ②.

### 2026-11-11 — the features page on the local development hub

**Done:** One page on the local hub lists every place, tool and panel in the app, each with a
picture taken from the public build and a link that opens it. PR #602.

### 2026-11-12 — check-card-link: a card in the app that says what to check

**Done:** A link opens a card of steps inside the debug app, each with a tick, a cross and a
note. Done saves the answers in the app's own folder. The link is in the app-link contract and
its page. A laptop script sends a card and copies the answers off, with make targets. PR #603.
Design: `docs/design/check-card.md`.

### 2026-11-12 — walk-feedback-capture slice 0, and the guided-check skill

**Done:** A throwaway build on the real iPad answered three questions. The app hears a
screenshot taken either way. iOS asked about screen recording once. The laptop can copy the
app's files off over the cable. The guided-check skill now covers a check done by hand from
start to finish: the card, the answers, the build's own log, and each cross turned into work.
Two Firefox tests that read too early were fixed on the way. PR #604. Results:
`docs/design/pitch-walk.md`.

### 2026-11-13 — roots-in-drawer-test-fails-on-its-own: the drawer's tools keep still

**Done:** The phone-size test of opening Same roots in the drawer failed now and then because
the drawer's row of tools jumped up after it had come to rest. A press, the test's or a reader's,
landed on the wrong thing. A rising drawer now waits for its surah's look-alikes, at most two
seconds. The tool's list is cut from the verse's height and the highest the page can lift it,
not from where the verse stands as the drawer rises, and is measured once, so it never grows.
Running the tests 40 times found a third, smaller jump: the picture of a look-alike's shared
words arrived late and grew its row by 28 pixels. A blank space one picture line tall now holds
its place until it comes. New tests record where Same roots stands on every frame, with the
look-alikes or the picture held back, and check that a long verse (2:102) stays clear of the
list. The ten drawer tests then passed 400 times out of 400 with the drawer's slide up off. The
test now keeps the slide on and counts rest from the end of the slide; the four keep-still tests
passed 160 times out of 160 that way, and still fail with the blank space taken out. Write-up:
`docs/issues/drawer-tools-jumped-after-rising.md`.

### 2026-11-13 — walk-feedback-capture: a screenshot on the iPad keeps what you saw

**Done:** In a build put on from the laptop, a screenshot makes the app keep its own picture,
where you were, your last ten seconds of touches, the five seconds of video before and a note if
you add one. The folders show in the Files app. `make walk-pull` copies them off over the cable
and draws one page of them; `make walk-list` prints them. A release check fails if a build meant
to ship has any of it, and archiving runs that check first. The walk page and the by-hand list
(item 22) say how to try it on the real iPad, which is the owner's part still to do. Plan:
`.claude/plans/refactored-bouncing-cerf.md`.

### 2026-11-13 — feature-links-hub step 3: a link from the laptop keeps a capture and says where the app is

**Done:** In a build put on from the laptop, `hifth://x-callback-url/capture?name=…` keeps a walk
capture named by the link, and `current-to-file` writes which page the app is on beside the
captures; `make walk-current` copies that file off the iPad and prints it. Both wait for the page
the last open asked for. A release build answers both "not in this build", and the release check
looks for seven signs of the capture code. Proven by unit tests, every example in the link
contract (run by both the app and the web link builder) and a simulator test that sends both real
links. Not yet run on the real iPad. PR #609.

### 2026-11-12 to 11-13 — supabase-move: the outside-library store moves to a new account

**Done** (loading the data into the new store is still open; see `docs/design/supabase-move.md` ①):
- The old store was audited: three tables, two migrations, nothing else to carry over. Its tables
  had been open to the public key for reading and writing.
- A migration closes the tables to the public key, with a test that fails if a table is ever
  added open. It was pushed to the old store the same day, and the owner chose to close it at
  once.
- The old store's rows were copied into a git-ignored backup and a second copy in the owner's
  iCloud Drive. The backup was proven to load into a throwaway Postgres 17 with every row back.
- The new project (`hifth.app`, US East) was linked through its own command-line login profile,
  and the three migrations built its tables already closed. A second profile keeps the old
  account's login beside it, and the skills tell every Supabase command which profile to use.
- The move page fixed the page-fixture command and says what was tested.

### 2026-11-12 — two landing-page comments (hifth.app)

**Done:** The footer now says the app is open source under the GNU GPL, and the sign-up button
wears the email box's corners and a lighter weight. Both were checked on the live page and closed
(comments t_e95585 and t_0fbf74). The page's other comments went to the session building that
page.

### 2026-11-13 — is-the-privacy-rule-nothing-leaves-or-nothing-that-doesnt-serve: security rules

**Done:** The Security Guidance plugin now reviews every change against hifth's own rules
(`.claude/claude-security-guidance.md`). The rules say: nothing about a reader leaves their device
until a button says what goes and to whom; the reader can see who has it and take it back; no
server keeps reader data before the reader accepts a plain-words agreement; and the sign-up
emails, the Supabase keys and the book's text never leak. The rules file went to main alone so it
applies at once (PR #605). Its test, which keeps the file under the plugin's 8 KB limit and checks
that every file it names exists, rides with the Supabase-move pull request.

## #253 — Read Arabic verse numbers in every walk script; walk the short laptop's first screen (PLAN 120)

**Done:** 2026-10-25. The recitation-with-a-note walk read no verse in Arabic; it now reads Arabic digits, and a test checks every walk script for the same slip. The short laptop window's first screen walked in both browsers at both sizes: two pages, feet in sight, Full screen past a small phone's page.

## #252 — Follow a note's references on a short laptop screen (PLAN 120)

**Done:** 2026-10-25. From 2:48 and 2:255 at 1366 by 660 and 1280 by 610, in Firefox and Chrome, English and Arabic: each reference lights its verse clear of the note, and Back comes home. No faults in the app. The walk script was mended: in Arabic it took a link back to its own start for a second reference; a test now holds it.

## #251 — Walk the demo on a short laptop screen (PLAN 120)

**Done:** 2026-10-23. The three demo verses at 1366 by 660 and 1280 by 610, in Firefox and Chrome, English and Arabic: the note, the roots list, the look-alike lists, Share and the tajweed key all leave the verse clear and stay on the screen. No faults.

## #250 — Walk the pitch in the iPad app after a week of changes, look-alikes first (PLAN 119)

**Done:** 2026-10-23. Both iPad sizes, upright and on their side, English and Arabic, in the real app: the look-alike lists open with a reason on every row, an opened row stays in sight, the passage row hops to the right verse, Share and the tajweed key are whole, the roots list and every corner card leave the verse clear, and a note's reference thread goes out and comes back. No faults. The walk script was mended where it could mislead: the key found by its credit line, a missing Share explained, and each button under the Share card named.

## #249 — Grabbing the page's edge through a note turns the page in the real iPad app

**Done:** 2026-10-23. A new UI test in the iPad app, on its side, opens the note at 2:255 and
drags a real finger from the right page's outer edge through it: the note closes and the
opening turns. It went red with the old default first. The settings panel shows all three ways,
grab-through picked. Naming a UI test wrongly no longer passes with nothing run, and the app's
pinch-with-the-Note-pen test opens Mark up first, where the pens now are. The Mac app
with a mouse is parked (manual-testing item 20). See `docs/PLAN.md`, item 118.

## #248 — A press on a link in the note is no longer lost in the pitch tests

**Done:** 2026-10-23. A pitch test that failed now and then (about 1 run in 15 in Firefox) had
pressed a link in the note while the note was still growing from the test's own scroll; a
helper now scrolls, waits for the note to stand still, then presses, for every hop link in the
note. 60 of 60 runs after. See `docs/issues/note-link-press-lost-mid-grow.md`.

## #247 — Grabbing the page's edge through a note is the default turn

**Done:** 2026-10-23. The owner picked it from the three built ways; the other two stay in settings (knowledge-graph-commentary ㉖, test in pitch.spec.ts).

## #246 — The short-window change inside the Mac and iPad apps

**Done:** 2026-10-23. Asked from inside each app: the Mac app counts as a mouse, so a short Mac window keeps two pages; the iPad mini app counts as touch (PLAN 117).

## #245 — The roots list's keep-in-the-middle setting on short laptop windows

**Done:** 2026-10-23. On a 1133 by 744 laptop window with one page picked, the setting drew the page a third of its size; it now slides aside as the default does (PLAN 116, test in desktop.spec.ts).

## #243 — Watch the iPhone recitation test over the next few full runs

**Done:** 2026-10-23. Three full runs since the tidy-up passed with no retry; PLAN 114 and docs/issues/iphone-listen-test-stalls-once.md record it, with what to keep if it ever comes back.

## #244 — Keep the open book on a short laptop window

**Done:** 2026-10-23. Owner chose both, as a setting (PLAN 115). With a mouse or trackpad, two pages now hold down to 600 pixels tall, their feet in sight; one page is the other choice in the bar; a touch screen keeps the old floor. Before and after clips in docs/design/screen-shapes/; the pivot in docs/issues/short-screen-keeps-the-book.md.

## #242 — Check the Mistake pen's question fix in the real iPhone app

**Done:** 2026-10-16. In the iPhone 17 simulator app, upright (the iPhone app does not turn), the question docks at the foot, whole, every choice in reach, clear of its word; nothing was marked. The walk checklist's phone line for the Mistake pen records it, and the corner-cards line now finishes its cut-off sentence and records the Arabic phone walk.

## #240 — Use the demo on a phone as a scholar would, upright and on its side

**Done:** 2026-10-16. Corner cards, a whole visit and Play to, in English and Arabic, both ways up: one fault, the Mistake pen's question (#241, confusion-points ⑨). The visit line in the walk checklist records the walk.

## #241 — On a phone, keep the Mistake pen's question on the screen and off its word

**Done:** 2026-10-16. Upright it docks as a strip with one scrolling row; on its side with a note open it takes the side with more room and shrinks to it; it stands over the look-alike buttons; a focused choice is ringed, not filled. Confusion-points ⑨; tests in e2e/phone-toolbar.spec.ts.

## #239 — Check the page-size fix by eye in the real iPad mini app on its side

**Done:** 2026-10-16. In the iPad mini app on its side, the page rests 625 wide whether the roots list comes first or second, and 693 after closing; look-alike rows ⑲ records the walk and the approach given up. New walk script `card-size-walk.js`.

## #238 — Fix the flaky look-alike page-width test

**Done:** 2026-10-16 — look-alike rows item ⑲: it was the app, not the test. A page coming in
after the roots list had opened landed 8 pixels off; both orders now land the same, held by a test
that holds the page back on purpose.

## #237 — Put the italics-fixes backup in the backlog as the owner's top item

**Done:** 2026-10-15 — PLAN.md item 113 and its issue row name the one copy of the hand-made note
fixes as the owner's to back up (PR #518).

## #236 — Try the demo in a room with no internet

**Done:** 2026-10-15 — PLAN.md item 112: with everything past the laptop refused, the note opens
and Listen says Offline, in Chrome and Firefox; a demo-build test now holds it.

## #235 — Walk scripts match the full spoken name, including words put in front

**Done:** 2026-10-15. The settings walk could not find the settings button, because the app's name in the corner is spoken with its tagline first. The walk-name test now builds each name the way the app does, and the settings walk allows the words in front. Settings walked again on a laptop in Firefox: they open and scroll to the end with nothing cut off. Issue row `walk-names-shown-words-first`.

## #234 — Walk scripts find buttons by the names the app gives them now

**Done:** 2026-10-15. The Play-to-Listen and Roots-to-Same-roots renames had left five walk scripts blind; they search for the current names now, and `scripts/walk-names.test.mjs` checks every named-button search against its message. Corner cards walked again in Firefox on the iPad on its side and both phones: clean. Issue row `walk-scripts-stale-button-names`.

## #233 — Every named button on the screen says the words it shows

**Done:** 2026-10-15, the pull request "Every named button on the screen says the words it shows"
(PLAN 111). The Arabic one-or-two-pages switch and the app's name in the corner were named aloud
without the words they show; both names now hold them.

## #232 — Check the verse tools' spoken names inside the real iPad app

**Done:** 2026-10-15, after the pull request for PLAN 110 merged. Inside the iPad app (the 13-inch
on its side in English and Arabic, the 13-inch upright and the mini on its side in English), all
five worded buttons on a verse's tools were named with the word under their signs.

## #231 — Buttons on a verse's tools say aloud the words they show

**Done:** 2026-10-15, the pull request "Buttons on a verse's tools say aloud the words they show"
(PLAN 110). Listen, the roots button and, in Arabic, the note button were named aloud with words
other than the ones under their signs, so a reader could not tap them by voice; each name now
holds its word.

## #230 — The page slider stays clear of a verse's tools on a wide screen

**Done:** 2026-10-15, the pull request "The page slider steps out of sight under a verse's tools"
(PLAN 109). At a desk, on a laptop and on an iPad on its side, the slider's track ran in under the
tools card and out the other side with its page marker hidden; now the track and the page count
step out of sight while the card is up, and the end arrows stay.

## #229 — Walk the desktop pitch as a scholar would

**Done:** 2026-10-15. Walked at a desk: the first screen, a note opened by a click, a reference
followed and Back, the look-alike list, the roots list, Listen, and the surah introduction in
English and Arabic. One fault found, the slider under the tools card (#230); everything else
looked right.

## #228 — A phone on its side shows a long verse whole beside its note

**Done:** 2026-10-15, the pull request "A phone on its side shows a long verse whole above its note"
(knowledge-graph-commentary ㊹). The room above the note was measured against the page's own box
rather than what the reader sees, and a shorter note there only uncovers the bar at the foot; now
both settings show 2:255 whole on a phone on its side.

## #225 — Walk the pitch in the iPad app as a scholar would, after this week's features

**Done:** 2026-10-15. Walked a whole visit, a reference followed with the iPad turned upright and
back, page turns upright and on its side, and zoom, on both iPad sizes in both languages and dark
mode. It found the two faults fixed as #226 and #227, and left a new walk script with its
checklist line (the pull request "Walk a reference followed, the iPad turned, then Back").
Still open after it: the phone on its side hiding a long verse under its note
(knowledge-graph-commentary ㊹), and the slant on notes far from the demo, stopped on purpose
(about 6 slanted words in 100 still upright).

## #227 — The red ribbon comes back on the paper's edge after a turn back on an upright iPad

**Done:** 2026-10-15, the pull request "The red ribbon comes back on the paper's edge after a turn"
(docs/PLAN.md, item 108). Found walking the upright iPad mini app; the walk scripts for turning
upright and zooming on its side were committed with it.

## #226 — An iPad mini handed upright and back on its side keeps its opening size

**Done:** 2026-10-15, the pull request "An iPad mini turned upright and back keeps its page's size"
(docs/PLAN.md, item 107). Found by the new walk that turns the iPad app while it watches.

## #224 — Build PLAN 102: a setting that keeps a surah once it has been heard through

**Done:** 2026-10-15, the pull request "A surah heard through can be kept by itself".

A setting in the info panel, off by default, keeps a surah once every verse has played to its
end on the device. See docs/PLAN.md item 102.

## #222 — Check every note's reference links against the book's own blue links

**Done:** 2026-10-15, the commit "A reference written after v. opens the verse it names", in the same pull request as #223.

The blue references on the book's pages were compared with the app's buttons across all 114
surahs; one real fault, a "v." before a full reference under 4:94, is fixed. See
commentary-lettering ⑥.

## #223 — Check the references to a verse past the end of its surah

**Done:** 2026-10-15, the pull request "Six references past a surah's end are the book's own slips".

Six notes cite a verse past the end of its surah. Read off the page pictures, the book prints
each one that way and does not link it, so the app leaves them as text, as the book does, and
nothing was changed (docs/design/commentary-lettering.md ⑤).

## #221 — Mend references the capture wrote with a semicolon for a colon

**Done:** 2026-10-15, the pull request "A reference written with a semicolon for its colon links again".

Six notes had a reference the capture wrote with a semicolon where the book prints a colon, ran
into the next reference with no space, or with a space after its colon. One rule now mends them
across the book
(docs/design/commentary-lettering.md ④).

## #220 — Stop Bible references in notes linking to Qur'an verses

**Done:** 2026-10-15, the pull request "A note's Bible references stay words, not links to the Qur'an".

A scan of every note's references found 364 that belong to another book, mostly the Bible's
chapter and verse, drawn as buttons to the Qur'an verse with the same numbers. They now stay words,
and the notes' related-verse lists drop the 323 such verses they held
(docs/design/commentary-lettering.md ③).

## #218 — Walk the first screen and page turns in the iPad app

**Done:** 2026-10-15, no fault found, so no pull request of its own.

In the iPad app: upright opens one page; pages 1 and 3 keep the same paper; zoom carries across
page turns both ways up, and the two pages meet at the fold; the visit walk on 35:32 holds; far
notes show their slant in italics.

## #219 — Close up the stray spaces the capture left in notes

**Done:** 2026-10-15, the pull request "Notes lose the stray spaces the capture left".

A scan of every note for signs of a capture slip found three stray spaces: one doubled, one
before a semicolon and one before a last full stop. The typography rule now closes them up,
keeping the book's own space after an ellipsis (docs/design/commentary-lettering.md ②).

## #217 — Mend the edges of slanted runs read off the page pictures

**Done:** 2026-10-15, the pull request "Write down why the slant read off the pages stops where it
does".

The runs that start a word late mostly begin on a capital W or a word of v, w and y, whose italic
and upright forms lean about alike. Five other ways of measuring the lean each gained under 2 runs
in 100, so the tuning stopped; one slip in the hand reading was mended in the private books
repository (docs/issues/italics-from-page-pictures.md, "Tried after shipping"). Looked at in the
iPad app afterwards: a far note shows its slanted runs in italics.

## #216 — Read the slant off the page pictures for every note nobody read by hand

**Done:** 2026-10-14, the pull request "Notes nobody read by hand take their slant from the page
pictures".

The 890 page pictures the notes were captured from are read word by word with how far each word
leans, and each note nobody read takes its slant from its picture. Measured on the read notes,
94 in 100 of the book's slanted words are found and 99 in 100 of those slanted are right; notes
showing any slant went from 1,967 to 5,087 of 5,716 (docs/issues/italics-from-page-pictures.md).

## #215 — Slant the book's transliterated terms in notes nobody read by hand

**Done:** 2026-10-14, the pull request "Notes nobody read by hand slant the Arabic terms the book
writes with marks".

An Arabic word the book writes in English letters with a long-vowel line, a dot under a letter or
an ʿayn sign, and no capital, is now slanted in every note nobody read by hand. Measured against
the read notes it is right 99 times in 100, and finds a quarter of the slanted words; the rest
stay upright (docs/issues/italics-from-transliteration-marks.md).

## #214 — Rehearse the pitch in the iPad app from a fresh install

**Done:** 2026-10-13, the pull request "A note closed after the recitation moved the page lets its
verse go".

The app was taken off the simulator and opened fresh on both iPad sizes on their side, in English,
then walked through one whole sitting: clean, with a first picture in about an eighth of a second
and the first Play in 1.1 seconds. One fault: a note kept up over a recitation, then closed, left
its verse chosen off the page shown. Fixed (docs/design/native-shell.md, items ㉝ and ㉞).

## #200 — Small iPad on its side: 2:255's note covers the end of its verse

**Done:** 2026-10-12, pull request #476 "Keep 2:255 whole beside its note and the roots list on a
small iPad on its side", then the follow-up that gives the reader's zoom back once a card closes.

A verse a little too wide for the room beside a card is drawn a little smaller; one that cannot
fit above the note moves the page aside at once; the look-alike buttons ride the note card. The
laptop showing one page gets the same width rule, and closing the card now restores the reader's
size (docs/PLAN.md, items 92 and 93).

## #209 — Rebuild the piece-union candidate script (reach-for-the-ink)

**Done:** 2026-08-19, commit `650ecbd` "Rebuild the piece-union script the doc's numbers came
from, so ㉜ has one".

The "reach for the ink" script behind item ㉘/㉙'s numbers had been run twice and discarded —
never committed, so nothing backed the two aggregate figures on record. Rebuilt as
`packages/etl/scripts/probe-piece-union.mjs`, reusing `readPageInk`/`shapeOf` from
`packages/etl/lib/ink.mjs`. Needed before #210 could test a guard against real per-mark candidate
output rather than two remembered numbers.

## #210 — Score an area-ratio cutoff against the 45 doubled ground-truth marks

**Done:** 2026-08-19, commit `e333652` "The guard ㉜ proposed catches a quarter of what it needs
to; both ways, three in four" — full writeup at
[`docs/design/mark-registration.md` item ㉝](../design/mark-registration.md).

Ran the rebuilt script against all 89 ground-truth marks with a settled reader answer. The guard
exactly as ㉜ proposed it — refuse only when a candidate grows past the shipped rectangle —
catches just 5 of 20 (25%) real disagreements, because 15 of those 20 are candidates that
*shrank*, which a one-sided "too big" test structurally can't see. The same measure read
**symmetrically** (flag both far-too-big and far-too-small) catches 15 of 20 (75%) at one false
flag among 52 good marks (94% precision). Verdict: the guard as literally proposed — kill; the
symmetric reframing — confirmed, and escalated as a revision to ㉜'s own test. Later doubled to
181 marks and re-cut at 1.75/0.571 by item ㉞ — see
[`hifth-continue.md`](../../.claude/prompts/hifth-continue.md) §1 for where that stands now.

## #1 · #3 · #6 · #18 · #19 · #23 — Desktop two-page spread triage: width, tap-shift, zoom, edge-grab turn, level leaves

**Done:** 2026-09-01, commit `b90b450` "Desktop spread triage: edge-grab turns, zoom open, level
leaves, solid beads" (the zoom decisions recorded alongside in `b6933ba`).

The spread's first desktop pass: the reading column stopped stretching too wide, tapping a verse no
longer nudged the page upward, zoom opens to 100% and past, the outer fore-edge turns the leaf under a
hand cursor, and a juz jump lands the two leaves level. The still-missing desktop turn animation was
noted here for a later pass — that fix is #11, still open.

## #2 · #14 · #24 · #25 · #26 — The revision map: numbered cells, activity by month, honest empties, a readable date

**Done:** 2026-09-01, commits `7d4402e` "Number every cell on the revision map, and grow the page cells
to hold it", `ae8d01d` "The map can be asked 'what did I touch this month'", `631278b` "The map keys
'not in this build' only when a cell in fact is", `0ab9619` "The map's date reads as a date a person
writes, not a stamp".

The map that shows what a reader has revised got a number on every cell (with larger cells to hold
it), a time-range picker and the activity calendar in the menu, the "not in this build" state shown
only when a cell truly is absent, and its "active since" line rewritten as a date a person writes.

## #4 · #12 · #16 · #30 — Verse highlights: one swipe per line, and a whole-book sweep for the misdrawn boxes

**Done:** 2026-09-01, commits `b2ffce3` "Draw one swipe per line, and forgive the print its rounding",
`0873c77` "A whole-book sweep finds the next misdrawn verse box by tool, not by eye", `f75acf9`
"Colour the exact letter, and let the palette page know it".

Multi-line verse highlights stopped merging their middle lines into one blob; the odd highlights on
2:249 and 10:44 were fixed, then the whole book was swept by tool to catch every other misdrawn verse
box rather than finding them by eye.

## #17 — The highlight customizer, drawn as shape and strength

**Done:** 2026-09-02, commit `dc247f4` "Draw the highlight customizer as shape and strength, not 'box
vs fill'".

The choice between a boxed and a filled highlight, and its strength, was drawn as a decision page
rather than shipped as a raw toggle.

## #5 · #7 · #8 · #10 · #13 — The ayah drawer and a reader's own marks, each drawn as a decision first

**Done:** 2026-09-01 → 09-02, commits `dd0085e` "An ayah's options rise over the facing leaf, not over
the ayah", `c4a67b5` "A tafseer is a decision before it is a feature, and the options are drawn",
`29e5842` "Record whether a reader can pin their own note to the page", `31867fe` "A batch of a
reader's notes can leave the phone, and it says where without saying what", `97406ae` "Draw the
fold-tap bookmark as two open questions, not one gesture".

The verse-options drawer (rising over the facing leaf), a sourced commentary section, reader
mistake-marks, a batch export of those marks off the phone, and a bookmark by the page's centre seam —
each opened as a drawn decision before becoming a feature. (The facing-leaf placement here is the
earlier rule the ayah-drawer redesign now revisits — see `docs/design/ayah-drawer.md`.)

## #9 — The wordmark reads in English when the app is in English

**Done:** 2026-08-31, commit `(batched)`. The brand wordmark shows in English in English mode while
scripture stays Arabic — the app half of the wider "artifacts speak English" rule kept in memory.

## #20 · #28 · #29 — The page bar: thirty juz detents with a page-shaped handle, and a stage that always lands level

**Done:** 2026-09-01, commits `3a9396a` "The page bar gets thirty juz marks, a page-shaped handle and a
bubble that names the juz", `0035a4d` "Every road into the stage lands level and centred, by one settle
step".

The bottom page scrollbar became thirty juz detents with a draggable page-shaped handle and a
juz-naming bubble (the stray line through the pill items gone with the redesign), and one settle step
now guarantees every road into the stage lands level and centred.

## #27 — Desktop-spread zoom: a dev-only orphan that never reached the built app

**Done:** 2026-09, commit `(batched)` — recorded in memory `desktop-zoom-strictmode-orphan`. "One leaf
grows, one stays" on the spread was a development-mode double-mount artefact; the built app was never
affected, and host teardown now removes the orphan.

## #31 · #32 — The desktop-triage backlog and the page-bar questions, written where the next session will find them

**Done:** 2026-09-01, commits `893ca0a` "The follow-up list stops counting itself", `69c1d74` "Two
page-bar questions put in front of a person: does a mark pull, and whose juz is a boundary page".

The session's desktop-triage list moved into the repo's own registers rather than living only in a task
tracker, and the two page-bar questions were written up as decisions a person can answer.

## #33 — A verification recipe: which server, and a real reload

**Done:** 2026-09, commit `(batched)` — recorded in memory `spa-hash-nav-no-reload` and the `run-app`
skill. A fix is checked on the server where it can actually fail, with a forced reload, because a
hash-only navigation keeps the old bundle running.

## #34 — Golden baselines re-based after the owner saw the post-hop framing

**Done:** 2026-09-01, commits `75db3cd` "The twelve goldens agree with the settle step, on both
platforms, because the owner said so", `71cbd65` "Memory: goldens are re-baselined after the owner has
seen the diff".

The stale golden images were re-based on both platforms once the owner confirmed the new post-hop
framing.

## #35 — The pre-commit hook refuses a stale rendered register page

**Done:** 2026-09-01, commit `cc1ec1d` "The hook refuses a stale rendered register, and the plan says
what this branch carries".

## #36 — Retire the false "no page number reaches a root shard" claim

**Done:** 2026-09, commit `(batched)` — what-we-depend-on item ②. The notices trace's outdated claim
was removed once it stopped being true.

## #37 · #38 — The licensing map by door, and the adjacency tree's third parent

**Done:** 2026-09-01, commit `bab3d41` "The licensing map is organised by door, and the adjacency tree
names its third parent".

The licensing map was reorganised by distribution channel and then path, and the CC BY structural
metadata was named as the adjacency data's third source in the row and the shipped notice.

## #39 · #40 — Every design public on the site, and the board's answers folded into records

**Done:** 2026-09-01 → 09-02, commits `0e643ce` "Every design is public: the site serves each page
under docs/ at its own path", `73e2f40` "Fold the board's answers into the records the reader can open".

The build now serves every page under the docs tree at its own address, the colophon links them, and
the decision board's answers were folded into on-site records and the register.

## #41 · #42 · #43 · #44 · #45 — The live-options tenet, and the three open decisions mounted as live options

**Done:** 2026-09-02, commit `0bbc945` "Mount the three open decisions as live options, not only
drawings" (the tenet itself adopted in CLAUDE.md and the `decide` skill alongside, `(batched)`).

A felt difference is now built and mounted live, not only drawn: the juz-detents, boundary-juz and
mark-placement decisions were each built as interchangeable live option components on their on-site
pages and wired into the decision register and gates.

## #46 / #47 — Graduate the page-bar decision winners into the app bar

**Done:** 2026-09-02, commit `1872644` "The page bar now does what its two questions decided"
(branch `graduate-page-bar-winners`) — reasoning in
[`docs/decisions/page-bar.md`](../decisions/page-bar.md) and
[`docs/decisions/graduation-losers.md`](../decisions/graduation-losers.md).

Both page-bar questions were settled by the owner to option C. **Detent strategy C**
(`tapButtonDetent`): each juz marker is a tap-to-open button that turns the book to that juz's
opening; on a fine pointer it swells as the cursor nears it (never during a drag, never eating the
drag), and touch gets a plain button. **Boundary-juz rule C** (`labelBoth`): a page a juz seam
cuts names both juz in the bar's bubble only — "Juz 3 → 4" / "الجزء ٣ ← ٤" — while the shelf and
wheel keep one juz each. Per the felt-losers decision (option A) the losing strategies A/B stay in
core and on the decision page; the app bar imports only C. Covered by
`apps/web/src/components/PageSlider.test.tsx` (24 cases) and `apps/web/e2e/pagebar-detents.spec.ts`
(7 cases, desktop project — the growth is a fine-pointer affordance).

## #48 — Tell a pointed correction apart from a hand one in the sitting pipeline (㉑ + ㉗)

**Done:** 2026-09-02 (branch `graduate-page-bar-winners`, not yet committed) — reasoning in
[`docs/design/mark-registration.md`](../design/mark-registration.md) items ㉑ and ㉗, both now
marked **fixed**.

A tap on the ink emits both a `placement` and a `wrong-shape` event carrying `how: "ink"`, but the
settle/report/score half never read `how`, so a single tap was counted as two goes and filed under
both hand words — a word tally read as a fault-gesture tally. `settle()` now stamps each row with a
`pointed` word, a `points` tap-count kept out of the hand `goes`/`reshapes`, and `placedBy`/`sizedBy`
saying which gesture set place and size. The ruling report splits "moved by hand, over N goes" from
"placed by pointing at the ink, one tap each" (with a guarded line that a tap is one statement, not
two); the scorer's word-frequency table now counts settled words rather than raw kinds, and keeps
taps out of the nudges-and-drags line. Guards: `packages/etl/scripts/lib/mark-settle.test.mjs`
(closedBy for ㉑), `packages/etl/scripts/settle-mark-report.test.mjs` (closedBy for ㉗), plus new
cases in `packages/etl/scripts/score-mark-report.test.mjs`. All 77 across the three files pass;
`pnpm gate:issues` accepts both closures.

## #49 — Measure ink extent under all 8,554 doubled marks vs drawn size (㉖ free half)

**Done:** 2026-09-02 (branch `graduate-page-bar-winners`, not yet committed) — the measurement
and its reading are recorded in [`docs/design/mark-registration.md`](../design/mark-registration.md)
item ㉖, which stays **confirmed**: this discharges the free half it said was owed, it is not a
code fix.

㉖'s free half asked for the one thing every placement pass could not: measure the ink extent
under *all* 8,554 doubled marks against the box we draw, accepted marks included, not just the
refused slice. Done by teaching `probe-piece-union.mjs` a `--set doubled` population and a
width/height + accepted-vs-refused breakdown, then running it over the whole-book rows (8,463 of
8,554 resolve to an ink piece). Finding: across the population the box is **not** too small —
84.7% sit within half a unit of their ink in both axes, the median box is a hair larger than the
ink, only 2.5% have ink past the box by more than half a unit, and the gap varies rather than
being one constant, confirming the reader's "varying branch" a second time and by a different
instrument. "Drawn too small" is confined to the refusal: accepted doubled marks 2.0% too-small,
refused 24.3% (a floor, since the middle-inside-box union drops a too-small box's far stroke).
Per-mark candidates written to `packages/etl/out/doubled-ink.json`; rebuilt any time by
`probe-piece-union.mjs --set doubled`. The item stays open because the per-mark size repair for
refused doubled marks is still unbuilt and untested — the free half only bounds its target and
forbids it from touching the accepted marks.

## #50 — Gate the reach-for-ink cluster on the placement decision

**Done:** 2026-09-01, commit `65acd27` "Gate the reach-for-ink cluster on the placement ruling it
waits on".

The reach-for-ink measurement campaign is complete but every repair it points at waits on the
owner's `mark-placement` ruling (adopting a correction that moves each mark to its own ink is
option H, the owner's call). Recorded that dependency machine-readably rather than leaving it in
prose: added `blockedBy: ["the placement decision"]` to the nine confirmed/open rows in
`docs/issues.json` that cannot proceed until it is settled (㉖, ㉘, ㉙, ㉚, ㉛, ㉜, ㉝, ㉞, ㉟), so
`make issues` shows the whole cluster as waiting on one thing. Pure triage hygiene — no status
changed, no measurement re-run.

## #51 — Build comparison-crop option F into the look-alike panel (word-indexing ⑥)

**Done:** 2026-09-02, commit `f7763de` "Veil the crop's neighbours, and colour by what the words
are, not which ayah".

The `comparison-crop` decision (option F, omar, 2026-08-16) built into `DiffView`, the component
it was proven against. A paper scrim (even-odd path — padded frame minus the ayah's own lines)
veils the neighbouring ink the crop caught; the shared opening is washed green and each divergent
run ochre, the same two colours on both halves. Closed word-indexing ⑥ with
`apps/web/src/components/DiffView.test.tsx`, whose scrim test pins the even-odd path so a return
to the un-veiled crop fails it.

## #52 — Check each mark's name against the text it sits on (mark-labels ②)

**Done:** 2026-09-02, commit `515489e` "Ask each mark's name of its text, and hear the whole
corpus agree".

The third and last of the mark-name checks, and the one two documents left open. Place
(`probe-mark-ink`) and drawing (`probe-mark-labels`) both compare a mark to a drawing, so neither
can see a mark drawn exactly as its name says and the wrong name for its word. This — new
`probe-mark-names.mjs` (`pnpm probe:mark-names`) — compares the name to the carried text: for each
ligature, is the bag of drawn names the bag the text's own codepoints call for? It reuses the
`DRAWN_NAME` table `probe-diacritics` ⑤ recovered and froze, so it cannot hand-build the mismatch
§④ warns of. Census over all 326,515 marks: 326,506 reach a verdict (the other 9 are ④'s count
residual), and every one carries a name its text calls for — none wrong, exactly as §⑧ predicted.
A bag check by design; the wrong-letter-within-a-ligature half needs ⑤'s pairing and an eye, and
stays open. Answered mark-labels ② (open → answered) in the doc and `docs/issues.json`; indexed
the probe in `docs/map.json` beside its two siblings. No test named in `closedBy` because it is a
measurement that re-runs on demand, not a code fix — `answered`, not `fixed`.

## #53 — Count each page's marks against the text (mark-registration ③)

**Done:** 2026-09-02, commit `056e929` "Count the marks a page should have, and hear all but
three agree".

The fourth mark question, and the only one that can see a mark that is *not there*. Place, drawing
and name all walk the marks the print drew, so none can catch a mark the text calls for and the
print never drew — a missing mark has no rectangle to be wrong about. This — new
`probe-mark-counts.mjs` (`pnpm probe:mark-counts`) — counts instead: it expands each word's text
straight into the marks it calls for and compares that bag, name by name, to the bag the print
drew, never touching the ligature join, so it is a second path to the corpus independent of the
name check's align. Census over all 326,515 marks / 86,965 lettered words: 86,962 carry exactly
their text's marks; the missing/duplicated class is empty save for three words — the same three
the naming check sets aside as its print-vs-text count residual (two missing a hamza on an initial
alef, one seated-hamza cluster the print draws with two extra marks). A multiset check, blind to
order and placement by design — those are geometry, and the other three probes' job. Answered
mark-registration ③ (open → answered) in the doc and `docs/issues.json`; indexed the probe in
`docs/map.json` beside its three siblings. No test in `closedBy`: a census that re-runs on demand,
not a code fix — `answered`, not `fixed`.

## #54 — Gate the installed package-tree licences over what ships (what-we-depend-on ⑤)

**Done:** 2026-09-03, commit `cd00797` "Check the licence of every package that reaches a device,
not just the ones we declare".

The fifth licence gate, and the first that watches code instead of vendored data. The other four
watch the page artwork, the colophon's quotation and the asset trees; the packages that actually
run in the browser were watched by nobody but the 2026-08-16 hand audit, which read all 565
installed packages across twelve buckets and found them clean — the good time to add the check,
not the bad one. A naive "production dependencies" gate would have been wrong in the direction that
hides things: the two packages the record flagged both ship without being declared as runtime deps
— `workbox-window`, dev-declared yet pulled into the bundle through the offline-support register
shim, and `idb`, declared by nothing in the repo at all, riding the generated service worker
because the page cache is expiry-bounded. So new `scripts/gate-license-tree.mjs`
(`pnpm gate:license-tree`) computes the ship set from the two channels the app emits — the browser
bundle (workspace runtime deps + `workbox-window`) and the service worker (the `workbox-*` family
`workbox-build` lists, a deliberate superset that can only over-report) — takes the transitive
closure over runtime deps of each, and fails on any package whose SPDX licence is off a small
permissive allow-set; everything else fails closed. Ship set today: 24 packages, 23 MIT and idb's
one ISC. Proven to fail 2026-09-03 by dropping ISC, which named `idb@7.1.1` exactly, then restored;
the empty-channel case (no `workbox-build`) correctly drops idb so a removed PWA leaves no phantom
worker. Wired into the gates composite, `make ci` and CI, as `gate:gates` requires. Fixed
what-we-depend-on ⑤ (open → fixed, `closedBy: scripts/gate-license-tree.mjs`) in the doc and
`docs/issues.json`; indexed the gate in `docs/map.json` under the provenance group. A `fixed`, not
an `answered`: a gate that fails if a shipped package's licence goes unclassified is itself the
regression guard.

## #55 — Measure hamza sideways displacement whole-book: tail or class? (mark-registration ㉒)

**Done:** 2026-09-03, commit `3603adf` "The weakest matches wander with the tail, not with the letter they mark".

Sixty marks drawn by hand from the two lowest bands the ink search still accepts had raised a
question §④'s book-scale refutation could not reach: every hamza among them, eleven of eleven, was
pushed about a page unit sideways in the same direction with its size correct, while every other
mark sat still. Eleven marks leaning one way is either a bug in what the search matches against or a
case for a per-class nudge — both actionable — so ㉒ asked whether a whole class goes wrong by name
rather than at random. The record set the closure test itself: re-measure the sideways offset for
hamza alone across the whole book, which separates a property of the weak tail from a property of
hamza, and only then, if it is the tail, test whether the search settles on the letter under the
hamza. The first step settled it. Across every placed mark in the book — 16,295 hamzas among
325,847 — sorted into the same match-quality bands, the hamza sits at or below the class middle
everywhere: its typical sideways offset is a little under half a unit where the placed population
runs a little over, and the share landing more than three-quarters out sideways is the *lowest* of
any common mark (38.9%, against 41–44% for fatha, kasra, shadda and sukun). In the barely-accepted
band itself the hamza is the fourteenth most displaced of seventeen classes, better placed than
fatha and kasra and far better than the marks that truly struggle there (a small waw off by more
than a whole unit). The leftward direction the sitting saw is real but shared by every class — the
print sets its whole text low and across — and the hamza's lean is milder than the shadda's or the
kasra's, not an outlier. The sitting's one-unit hamza was a draw from the tail: the book-wide middle
in that same band is under half a unit and the eleven simply landed high. So the halving between the
two bands and the eleven-in-one-direction were both real and both a fact about the weak tail and the
common lean, not about the hamza. No class leans on its own, which is what §④'s ink refutation and
§㉓'s class-by-class residue had already said, so the second step was never needed. Resolved as
`answered`, not `fixed` — a measurement banks no code, so nothing is owed a regression guard; the
finding lives in the ㉒ record and the index note. The whole-book scored rows it rests on are the
ones a fresh run of the ink scorer reproduces mark-for-mark (checked on a page: zero difference).

## #56 — Measure spans kept if adjacency runs are computed over the print's own words (what-we-depend-on ⑦)

**Done:** 2026-09-03, commit `8fad8db` "The print-native hop is drawable now: it trades 114 spans for 150".

The look-alike hop paints, on each of two similar verses, the exact run of words they share, and
today that run is found over a copyleft-licensed morphology corpus and then converted into the
print's own word numbering. ⑦ asked whether the run could be found over the print's words directly —
which would drop the copyleft dependency and delete the conversion step — but the record set its own
gate: until somebody knew how many of the shipped spans survive that change, the option had no cost
attached and could not honestly be drawn on an options page. The print splits proclitics the corpus
joins, so the shared runs come out at different lengths and the rule that keeps a span only where the
run is unique keeps a different set. A probe replays the shipped edge set through that same
uniqueness rule but over print words, holding the corpus side as a control that must reproduce the
shipped 2,544 — and it does, exactly, which is what makes the print number trustworthy. The print
keeps 2,580. Net +36, but the two sets are not nested: 2,430 are common, 150 are new, and 114 a
reader can currently land on would vanish. The mechanism is the split itself — a shared phrase is
never fewer print words than corpus words and is often more (longer on 1,414 of the shared pairs,
the same on 1,130, shorter on none), so some runs grow long enough to break a uniqueness tie while
repeated common proclitics forge new ties elsewhere. The four verses whose two printings cannot be
aligned take no part in the churn, so this is the ordinary behaviour of the rule and not an artefact
of the hard cases. So the cost is churn, not a free gain: adopting it trades 114 spans for 150 and
sheds the copyleft dependency. The row stays `open`, but its blocker is no longer the missing number
— it is a decision-register ruling weighing that trade, with both span sets drawn on real pages. The
probe is committed beside build-adjacency and mapped under the edge-data feature, so the 2,580 can be
re-derived rather than trusted; it reads the gitignored ligature cache, which is why it is a probe
and never a gate.

## #57 — Bank the fired falsification test into etl-pipeline ① + repair §⑤ census

**Done:** 2026-09-03, commit `cebdfe7` "The hand-kept script census had rotted, so ⑤ now points at the map".

The etl orientation document held an open question — should it be generated rather than
written by hand? — and that question named its own test: if a script is ever added and the
document does not mention it, the balance was wrong. This session ran that test and it
failed. The scripts directory now holds thirty-three; the document enumerates about fourteen,
draws four probes where twelve exist, and names an entire mark-registration family — a dozen
build-, probe- and score- scripts — nowhere at all. The drift accrued unseen because the map
gate only checks that the pointers already written down still resolve; it has no way to notice
a script that was never written down, so the single check the hand-maintained census leaned on
could never have caught this. The section that carried the count was rewritten to state a
definition and point at the map as the authoritative census instead, so it cannot rot the same
way again, and the four probes it still draws are named as the etl core rather than the whole
set. The open question keeps its status: whether the diagrams themselves should be generated so
no hand copy of derivable facts survives is the owner's ruling to make, and the measured drift
is now attached to the record as the evidence it was waiting for.

## #58 — Corroborate the shipped page table against an independent page-per-ayah source (what-we-depend-on ⑨)

**Done:** 2026-09-03, commit `53868c6`, corrected the same day (redundant probe removed, record rewritten) — see below.

The item asked whether the table that says which leaf each verse sits on had ever been checked
against a source outside this project. I first answered it the expensive way: I wrote a probe
that read a published page-per-verse table, expanded it to all 6,236 verses, and compared —
6,180 matched, and the 56 that did not were all off by one leaf and all inside the short
stretches where the two printings of this mus'haf are known to break their pages differently.
A clean result. It was also redundant. The project already runs exactly this comparison against
a different published table, and had recorded its answer — 568 of 604 pages agree, the other 36
being the known divergence — beside the table itself, ten days before this item was written
calling the table "corroborated by none". It was not; the phrase was wrong, and I repeated the
mistake by not checking for the existing witness before building a second one. So the correction
commit deletes the redundant probe and its pin, and rewrites the record to say what is actually
true: the correctness question was already answered from outside the repo, and a fresh run
confirmed it again live.

What the item genuinely wanted, underneath the correctness check, was a witness of a particular
kind — a page-per-verse source under a permissive licence, which would double as a candidate
replacement for the pagination the app currently depends on a single upstream for. That source
could not be found: the project that once held it is gone, and its one surviving copy has been
placed under a no-commercial-use, no-derivatives licence. That is the one durable finding of the
whole exercise, and it is evidence for a different, still-open question — whether any freely
usable replacement for the pagination exists at all — so it was handed to the record that owns
that question rather than kept here. The correctness half of ⑨ is closed against the witness the
repo already had; the replacement half stays open where it belongs.

The lesson is the reason the next task exists: before going out to ask the world whether it still
agrees with us, look first at whether we already asked it. The repo centralises every
outside-witness check in one place and records each answer beside the data it is about; a new one
almost always belongs there as another reference, not as a parallel script.

## #59 — Create/enhance a skill for independent-witness validation (corroborate a derived artifact against an outside source)

**Done:** 2026-09-03, commit `81cfd33` "validate skill: guard against building a probe the repo already runs".

The request came out of the ⑨ run above: there should be a skill for the "does the world still
agree with our X?" kind of validation, and it should be enhanced rather than started fresh. It
already existed — the validation skill has a whole section on the checks that ask somebody
outside the supply chain, what they prove, and why none of them is allowed to be a build gate.
What it lacked was the one guardrail the ⑨ run showed it needed: a reminder to look before you
build. So the skill now fires on the phrase a person would actually use — corroborate something
against an outside source — and carries a short checklist to run before writing any new
outside-witness check: read the list of probes that already exist, read the record kept beside
the data you mean to check, and prefer adding a new outside source as one more reference to the
single probe that already asks the world, rather than as a parallel script nobody will
rediscover. It also draws the line the same run blurred: reading an outside source to check a
number is a different thing from adopting it, and a source being free enough to check against
does not make it free enough to depend on. The concrete incident — a duplicate page-table probe
written and then reverted because the check already existed — is named in the skill as the
reason the guardrail is there, so the lesson stays attached to the mistake that earned it.

## #60 — Register the print-vs-corpus adjacency-span decision (what-we-depend-on ⑦)

**Done:** 2026-09-03, commit `8ddba21` "Draw both ways of counting a look-alike's shared words, and ask which".

The measurement was already in hand from #56: run the same uniqueness rule over the printed
page's own words instead of the vendored word-by-word corpus and you keep 2,580 shared runs
against today's 2,544 — but the sets are not nested, and the difference is 150 runs only the
page finds and 114 only the corpus keeps and the page would lose. What was owed was not another
number but the thing the ⑦ note itself asked for: a ruling put in front of a person, with both
span sets drawn on the real pages so the 114 lost and the 150 gained are things you can look at
rather than a count to take on trust. So this task built the decision — a record in the register,
an on-site page that crops each specimen from the page it sits on and washes the shared run
exactly as the look-alike panel does, and a row that ties it both ways to the crop decision it
shares its span geometry with. The generator follows the extract/render split the decide skill
asks for when the finding needs a cache the repo does not carry: an opt-in `--extract` reads the
ligature cache, reproduces the shipped 2,544 as a control so the print figure is trustworthy, and
writes a small findings JSON carrying only verse keys and box geometry — no scripture; the default
render draws the page from those committed bytes alone, so it rebuilds on a fresh clone. The ⑦ row
stays open, but its blocker changed: it now waits on the owner's choice between the two ways, not
on any missing measurement or picture, so its issue moved to owner: user. The choice itself — A,
keep the corpus; B, count in the page and shed the share-alike licence at the cost of the 114 —
is the owner's to make from the page.

## #61 — Measure the hop's recall against an external ruler (what-we-depend-on ⑪)

**Done:** 2026-09-03, commit `dfdd34f` "Fetch a ruler; the hop keeps its own counsel" — finding
in [`docs/design/hop-recall.data.json`](../design/hop-recall.data.json), reasoning at
[`docs/design/what-we-depend-on.md` item ⑪](../design/what-we-depend-on.md).

⑪ had no number for what the hop leaves out, so its edge count could be read as neither thorough
nor thin. This read a second, independently built look-alike catalogue — QUL's Mutashabihat
resource 73, login-gated and unstated-licence — once from a gitignored cache as a measuring
stick, took one number, and left none of its bytes in the build; `packages/etl/scripts/probe-hop-recall.mjs`
refuses to run without the cache and cannot fetch it. The probe reads the shipped shards, so the
"ours" side is exactly what the app serves. The answer is framed as a divergence on purpose: the
two catalogues are different kinds of thing (ours hand-picks the verses a hafiz confuses, the
ruler mechanically records every repeated word-run), so neither contains the other and a close
match would read as copying rather than rigour. Ayah recall is 41%, the sets are not nested (921
shared, 1,311 only-ruler, 599 only-hop), and the misses split 677 tight-phrase omission
candidates against 634 broad-formula recurrences the hop is silent on by design. The hop is not
finished but not thin and not a subset; the 677 are a new item if anyone opens them, not this one.
⑪ moved open→answered.

## #63 — Record QUL (qul.tarteel.ai) in SOURCES.md as a corroboration goldmine

**Done:** 2026-09-03, commit `169952a` "Record QUL as a goldmine to measure against, not a shelf
to vendor" — entry in [`SOURCES.md`](../../SOURCES.md) Pending sources.

The user asked to add QUL alongside the other sources. It was already named there for its layout
DB; this widened the entry to the library QUL actually is — mushaf layouts, word morphology, a
syntactic treebank / ayah-dependency graph, tajweed spans and look-alike phrase catalogues — and
recorded the standing rule that governs all of it: every resource reviewed is login-gated with no
licence stated, so nothing ships, and its only use is as a build-time ruler read once from a cache
to check a number we derived ourselves. Names the Mutashabihat resource 73 used for the hop's
recall (#61) and cross-links ⑪, so the precedent sits in the file a licence question is answered
from.

## #62 — Build an on-site "how we earned your trust" validation page

**Done:** 2026-09-03, commit `14f7bb8` "A page that shows a stranger how the app earned their
trust" — page [`how-we-earned-your-trust.html`](../validation/how-we-earned-your-trust.html) and
its companion record [`how-we-earned-your-trust.md`](../validation/how-we-earned-your-trust.md).

A shareable page for a hafiz who has never opened this repository: it gathers the independent-
witness checks scattered across the design records — the page a verse sits on (568/604, the 36 the
printings themselves split on), the look-alikes (a deliberate 41% subset of a larger catalogue,
framed as divergence not shortfall), the recitation colours (99.80% against a text-free engine,
with the false second witness named and not double-counted), the print identity (56/56 incl. the
divergence-band controls), the fixed numbers of the book (318 re-derived every build), the small
marks (86,962/86,965) — and tells each as a question a reader arrives holding, with no file names
or item numbers in the prose. It draws the checking loop as a hand-authored SVG so it renders
offline like every docs page, states the four honest gaps still owed to a human, and links every
outside source it measured against. The companion record carries the mermaid source and maps each
figure back to the register that owns it. Served from the site at its own path on merge; the
front-door link is the canonical site address so it survives being sent to anybody.

## #64 — Settle which printing's fonts produced the shipped pages (mark-registration ④)

**Done:** 2026-09-03, commit `0e3a4b9` "Settle by looking: the shipped pages are ayah artwork,
not word fonts" — marker in [`mark-registration.md`](../design/mark-registration.md#-which-of-the-two-printings-fonts-produced-the-pages--answered)
flipped ④ open → answered, index row in [`issues.json`](../issues.json) rewritten.

The question was whether the shipped pages came from the publisher's per-page word fonts — if so,
the finest addressable unit would be a whole word and the "ask the font, not the picture"
cross-check would be impossible in principle rather than merely awkward. Settled by looking, as ④
said it would be: all 604 page SVGs are flattened, ayah-tagged vector artwork whose finest unit is
the ayah (surah/ayah/number attributes, 6,236 each; ayah:x/ayah:y anchors; nothing per-word,
per-glyph or per-ligature, no text/use/font-family/@font-face). There is no font on the pages to
ask. Word geometry lives in a separate per-ligature path corpus (measurable outline geometry, not
a font); both sources are the V2/1421H printing, fixed by the 56/56 pagination cross-check over the
four V1/V2 divergence bands — the single readable number. Answered, no code owed. The §⑧
cross-check stays rejected on its own grounds (shadda-merged marks, contextual-variant outlines).

## #65 — Generate the ETL script census from disk + map; wire it to the anti-drift hook (etl-pipeline ⑦①)

**Done:** 2026-09-03, commit `a9a6404` — the open question in
[`etl-pipeline.md`](../design/etl-pipeline.md) §⑦① flipped open → answered, index row in
[`issues.json`](../issues.json) set to answered, new generated census at
[`etl-scripts.md`](../design/etl-scripts.md).

The question was whether the ETL orientation document should generate itself, opened because a
hand-drawn list of scripts is exactly the drift this repo gates against — and on 2026-09-03 the
list's own falsification test was found to have fired silently: it named about a third of the
scripts and missed an entire family, because the check it leaned on validates the pointers that
exist and structurally cannot see a script that is absent. Owner chose Option 1: generate the one
part that is derivable — the census — and keep the flow diagrams and the prose hand-written,
because their edges and reasons live in no register and deriving them would need an invented
edge-map that would drift in turn.

Built to the repo's existing generated-register idiom: a shared payload+hash module
(`scripts/etl-scripts.mjs`) enumerates every script under `packages/etl/scripts` straight off the
**filesystem** — not `map.json`, which had itself gone short by nine — grouped by role and
annotated with each script's one-line note from the code map (a script the map does not name is
marked so, keeping the map↔disk gap visible). `build-etl-scripts.mjs` renders the hash-stamped
`docs/design/etl-scripts.md`; `gate:etl-scripts` refuses a commit where the committed copy was
built from a different source. The gate is wired into all three sites `gate:gates` insists on (the
`gates` composite, `make ci`, the CI workflow) plus the pre-commit staleness loop and
`make render-docs`. A script added, renamed or re-described now moves a stamped hash and the
commit is refused; a directory cannot be missing a file it contains, which is the guarantee the
old map-pointer balance could not give. 69 scripts on disk, 59 named in the map.

## #70 — Settle whether a spacing-aware comparison is worth building (mark-labels ①)

**Done:** 2026-09-03, commit `66aa610` — the open question in
[`mark-labels.md`](../design/mark-labels.md) §⑩① flipped open → answered, index row in
[`issues.json`](../issues.json) set to answered.

Settled by the numbers already on the page, no reader owed: the whole prize is five marks of
326,515 — the right strokes at an unusual distance apart — and nothing in the app depends on
them. The naive spacing-aware comparison §⑧ warns against would stop reading arrangement as part
of the shape, and arrangement is the only thing separating a *fathatan* from two successive
*fathatas* — a distinction carrying 3,635 marks. Building it would corrupt 3,635 to rescue 5. A
careful two-number version (strokes and arrangement scored apart) would avoid the harm, but a
second comparison axis to maintain forever is not earned by five already-explained marks, so the
status quo stands. Reopens only if the five grow into a class that matters, or a recitation-rule
colouring makes the iqlab and doubled-vowel marks load-bearing — at which point a *targeted* (never
the naive) two-number comparison becomes a new item, not this one reopening.

## #71 — Should the licence trace follow the shared core's imports? (2026-09-03, `53948cf`)

`what-we-depend-on` ③, the open design half, is now **answered: no**. The heading marker on the
[record](../design/what-we-depend-on.md) and the index status in [`issues.json`](../issues.json)
both moved open → answered.

Answered by weighing the machinery against the exposure, no reader owed. The one derivation that
reaches the shipped shards through the shared core — the same-part flag computed off the CC BY
structural tables — is already named in its licensing row and in the notice that ships beside the
data, so today's exposure is shut. Walking the core's import graph to catch the *next* one is the
move to refuse: that graph is large and almost entirely unlicensed, so a follower is mostly noise
and still leaves the hard call — which reach is actually a licensed derivation — to a human. What
remains is a precedent rather than a defect: a new upstream reached through core would ship unnamed.
If that is ever worth closing, the shape is the inverse of graph-walking — the core package declares
its few licence-bearing exports and the trace checks that any bucket importing one names it — and
that is a narrower new item, not this row reopening. Reopens only if a new licensed upstream, a
copyleft one above all, reaches a shipped bucket through core.

## #72 — Stamp the placement page: H is decided (2026-09-03, `fb5b9f1`)

The `mark-placement` decision was recorded in the register as **decided: H** in `0881048`, but
the [drawn page](../design/mark-placement.html) and its [record](../design/mark-registration.md)
still read as an open question that recommended F. They now say what the register says.

A "Decided — H" banner opens the page in the shape the page-bar decisions use; every place F was
badged "the recommendation" now names it as the line-by-line fix H falls back to where it cannot
place a mark from its own ink. Every option stays drawn — losing options are the reason H was a
choice, and section 7 still shows why the numbers ran past F to I. The record gains a decision
note and its §⑦ Option-F marker moved recommended → "the fallback under H", so page, record and
register agree.

The remaining work — graduating H into the app (the per-mark ink displacement plus the guard) and
closing the reproduced mark defects dammed behind the placement decision — is the follow-on, tracked
separately. This closed only the "the page still asks a decided question" gap.

## #73 — Graduate H: auto-place trusted marks on their ink, hand-place the hard core

**Done:** 2026-09-04, commit `cab8c42` "Each mark ships where its own ink is, and the hard core
keeps the hand that placed it".

The owner's placement ruling (H) reaches the ship asset: a mark the ink search trusts is placed on
its own ink at build time; the hard core the search cannot place is read from the hand-sitting
table instead. Rests on `5cd6c1d` (the 209 hard-core marks sat on their own ink by hand),
`66f4797` (reading those hand placements back into a table a builder can ship) and `54294a6`
(unblocking the reach-for-ink frontier once the ruling was made).

## #74 — Fold both refused-mark refinements into the placement asset

**Done:** 2026-09-04, commit `d8443f3` "A refused mark reaches for its own ink, guarded, instead of
only tilting".

A refused mark no longer merely tilts toward its ink — it reaches for it, under the symmetric
too-big/too-small guard #210 escalated, so a candidate that would grow or shrink past the shipped
rectangle is held back.

## #75 — Reconcile the option-H decision page with the ship asset's per-mark reach (㊱)

**Done:** 2026-09-04, commit `a87e64b` "The decision page reads each mark's own reach, as the ship
asset does".

The drawn placement page now reads each mark's own reach the same way the shipped asset does, so
the picture a reader decides from and the bytes the app serves cannot drift apart.

## #76 — Sit the remaining 259 boundary-hit marks, or decide they ship as-is (㉛)

**Done:** 2026-09-05, commit `1db1b6b` "A hafiz sits the 259 edge marks by hand; the code owes
nothing more".

The 259 marks that hit a boundary were sat by hand and found already at the ink search's best
answer — `77e7007` showed eighty were fixed already, `65671e3` asked whether those eighty were a
fair sample of the rest (they were), and `527a00b` surveyed how other Qur'an projects place marks
and confirmed our route is the only one that fits. The code owes nothing further here.

## #78 — Corroborate the word-segmentation split against a disinterested third corpus (⑩)

**Done:** 2026-09-05, commit `5aacec0` "A third grammar reads the split the same way both incumbents
already do".

A third, independently built grammar reads the contested word-segmentation split the same way both
incumbent corpora already do, corroborating it as a convention rather than an error — the witness
technique of counting a tag-independent signature across a disinterested corpus. `d4c59f4` records
how the neighbour-rail decision heard that third grammar and how the next witness-check inherits the
method.

## #79–#82 — Reopen the page-curl decision on a board where each turn is felt by hand

**Done:** 2026-09-04, commit `f465818` "Reopen the page-curl question on a board where each turn is
felt by hand".

The four curl tasks — study the turn machinery and the prior live-options pattern, build the live
curl option components behind one interface, draw the options page under `docs/design/`, and register
the reopened decision — landed together: the difference between the options is felt, not drawn, so
each is a live interchangeable component mounted on the decision page and tried by hand. `b7159ff`
("Sort every encumbered input into ingredient or instrument") is the companion that sorted each
gesture the board takes into what it operates on versus what operates it.

## #83 — Repair two off-grid ayah boxes (PLAN 17: 68:3 p564, 107:2 p602)

**Done:** 2026-09-06, commit `4d33246` "Stretch two short ayah tails to the foot of their line".

The two verses whose tap boxes sat off the line grid (68:3 on page 564, 107:2 on page 602) now
stretch their short tails to the foot of their line, so the tappable area matches the ink.

## #84–#86 — Design the outside page library as a held store, and open its decisions

**Done:** 2026-09-07, commits `51567fd`, `a5a4ebc`, `2f15b32`, `1ced08b`.

`51567fd` opened the two questions about the other page library — check it, and draw from it in dev.
`a5a4ebc` folded the hosted-database store into the page-source design; `2f15b32` reopened the
copy-none boundary for a store we *hold* (not bytes we ship); `1ced08b` linked the repo to its own
hosted database project. The design.md of these decisions and their register rows are the through-line
of the cluster.

## #87 · #89 · #91 · #93 — Map the whole outside library, and draw it on our own site

**Done:** 2026-09-07 → 09-09, commits `e0b8daa`, `8c45b71`, `a94052c`, `3b4bdcf`, `b0f9089`.

`8c45b71` read the whole layout without the read overflowing (the inventory + join model crawl of the
qul-data folder); `e0b8daa` drew the whole outside library as one entity diagram with keys and counts
(the ERD artifact and the join-map graduated into the ETL design page); `a94052c` made the store draw
itself on our own site and `3b4bdcf` marked the held copy as loaded on the map; `b0f9089` logged the
finished ERD redraw. The full ERD and store schema are rendered on-site as hand-drawn SVG so they open
from a clone.

## #88 — Record the qul-store-purpose decision (render V4 + side-by-side validation)

**Done:** 2026-09-07, commit `68ccb0a` "Settle what the held copy is for, and point the store at V4".

Settled what the held copy is for — rendering the V4 page and validating our own numbers side by side
against it — and pointed the store at the V4 printing rather than the earlier V2 scaffold.

## #90 — Realign the store scaffold from V2 to V4, and extend the licence gate

**Done:** 2026-09-07, commit `f645acb` "Build the text-free QUL store, gated where a byte would be
held".

The text-free store scaffold was realigned to V4 (resources 21+47) and gated where a byte of held
scripture could leak. `d0a910a` gave the held copy its own licence check, distinct from the ruler
check, so the two boundaries are policed separately.

## #92 — Record the QUL held-copy licence reads into SOURCES.md and the ledger

**Done:** 2026-09-07 → 09-08, commits `69ddbfb`, `abb493f`, `d624371`.

`69ddbfb` banked the held-copy licence reads and named the one blocker still owed; `abb493f` recorded
the owner's licence clearance for the dev held copy; `d624371` read the Complex's terms at the source
and confirmed the shipped colophon holds. Rests on the earlier QUL boundary work (`8ebbdc1`,
`acff60d`, `9fb1d6b`) that established per-resource attribution and copy-nothing.

## #94 · #99 — The page-diff workbench, drawn in the print's own per-page letters

**Done:** 2026-09-08, commit `868cbc2` "Stand the library's page beside ours, drawn in the print's own
per-page letters".

The dev page-diff workbench stands the library's page beside ours. The per-page word font (resource
240) replaces the earlier Nastaleeq box — each page drawn in its own `pN.ttf` letters, fetched and
served in dev only — so the ERD and the workbench both reflect the real per-page font.

## #95 · #96 — One store-page component, mounted in the workbench and laid over the print in-app

**Done:** 2026-09-08, commit `8b73a59` "The store's page is drawn once, and laid over the print in the
running app".

The store-page drawing was lifted into one component both the workbench and the app mount. An in-app
dev toggle lays the store's page over the print in the running app, compiled out of the public build.

## #97 — Gate the built public bundle against held scripture and any road to it

**Done:** 2026-09-09, commit `6b1d523` "A gate weighs the built app and refuses the store's letters or
a road to them".

A gate weighs the *built* public bundle and refuses it if it carries the store's Arabic letters, the
store loader, or a dev-fixture path — the held-copy tenet enforced on shipped bytes, not just policy.

## #100 — Register the app's tap shapes against the store's word boxes, all 604 pages

**Done:** 2026-09-09, commit `699a5e6` "Lay the app's tap shapes over the store's page and name every
word that lands wrong".

The diff view lays the app's tappable ayah areas over the store's word boxes and names every word that
lands wrong. `e95ffe5` swept all 604 pages (the tap shapes answer with the right ayah everywhere) and
`120e192` measured the residue with the store removed — what remains is boundaries, not misregistration.

## #102 — Register #95–#101 in PLAN + issues, and re-render the docs

**Done:** 2026-09-09, commit `2defa22` "Re-render the stale tasks doc".

Registered the then-open store/diff tasks in the roadmap and issue index and re-rendered the generated
tasks doc. The done.md move this task also named — archiving the finished QUL tasks — is what the
current archive pass (#73–#111) completes, since that half never reached this branch.

## #103–#107 — Sharpen the harakah picker: precise, spaced, named and tallied

**Done:** 2026-09-09 → 09-11, commits `0cc420f`, `9852508`, `3515bee`, `baba179`, `072b02b`,
`2980c69`, `d365ac8`.

The sign-picker became a precision picker (`0cc420f`), its rows sized to the word's real shape rather
than the panel width (`9852508`); it picks a letter by colour rather than by cutting (`3515bee`) and a
reader can take one letter out of a joined word, with visible space between separable clusters
(`baba179`); a side panel names what you took (`072b02b`) and aggregates it into named counts —
letters by name, not just a tally (`2980c69`); and the picker's verse is shaped from its own font so a
single part can be taken alone (`d365ac8`). Centring the picked word landed in the same series.

## #108 — Reconstruct-word layout in the word drawer picker

**Done:** 2026-09-19, commit `4ca583b` "Draw each vowel-sign stacked on its own letter, in the word's
own order".

Each vowel-sign is drawn stacked in its own base letter's column — above or below by type — with the
letters in a row in the word's own order, so the grid spells the word.

## #109–#111 — Live bottom-sheet word and ayah drawers, tap versus long-press

**Done:** 2026-09-19, commit `c48472a` "Open the word tools with a tap and the verse tools with a hold,
in one bottom sheet".

A quick tap on a word opens the word drawer (the fine part-picker); a press-and-hold opens the ayah
drawer (whole-verse tools); both are the same bottom sheet on desktop and mobile, built live on the
page so the reader decides by doing it. The same commit wrote the decision record
[`selection-drawer.md`](../decisions/selection-drawer.md) and its on-site page
[`selection-drawer.html`](../design/selection-drawer.html), and registered the `selection-drawer`
decision (status open) with reciprocal links to the harakah-pick, mistake-note-anchor and
word-selection decisions — gates green.

## #1–#45 — The desktop-triage, revision-map, page-bar and live-options era

**Done:** 2026-07-25 → 2026-09-02, across many earlier sessions on branch `harakat-marking`.

These are the earliest tracked tasks — the ones that predate this archive's first numbered entry
above — moved here in one pass so the session task tracker only carries open work. They are grouped
because they were done in themed runs, not one at a time, and their reasoning already lives in the
design docs and registers each one fed (see [`docs/design/`](../design/), [`docs/decisions/`](../decisions/),
[`docs/issues.json`](../issues.json), and [`docs/PLAN.md`](../PLAN.md)); the exact commit for any one is
in the branch history for that date range. Nothing here is restated beyond its one-line subject.

**Reading, highlighting and the ayah drawer**
- #3 — Fix the mushaf shifting up when an ayah is tapped
- #4 — Fix the odd highlight on ayah 2:249
- #7 — Add a tafseer section to the ayah drawer, with sourced text and provenance validation
- #8 — Comment-style ayah mistake-marking (annotations)
- #12 — Fix a multi-line ayah highlight merging its middle lines into one blob
- #16 — Fix ayah 10:44 not highlighting like the others
- #17 — Highlight-style customizer (shape and strength) — see [`docs/design/highlight-style-options.html`](../design/highlight-style-options.html)
- #30 — Whole-book highlight sweep: find the next 2:249 / 10:44 by tool, not by eye

**The book: zoom, page-turn and the two-leaf spread**
- #6 — Allow zooming to and past 100%
- #18 — Edge/corner grab-to-turn with a hand cursor on the page edges
- #19 — Fix leaves misaligned vertically after a juz jump
- #22 — Fix leaf misalignment after flipping pages (the turn path)
- #23 — Investigate the missing page-turn animation/corners on desktop — see [`docs/design/page-turning.md`](../design/page-turning.md)
- #27 — Fix desktop-spread zoom (one leaf grew, one stayed) — a dev-only StrictMode orphan host
- #29 — One post-navigation invariant for the stage: every road lands level and centred
- #34 — Re-baseline the golden images (darwin + linux) after the owner confirmed the post-hop framing

**Revision map and activity calendar**
- #2 — Draw division numbers on the revision-map cells and enlarge the page cells
- #14 — Add an activity calendar to the menu bar
- #24 — Remove the "Not in this build" absent state from the revision map
- #25 — Reword and reformat the map's "since" line to "Active since Sept 1st, 2026"
- #26 — Add a time-range pill picker to the revision map (All Time / Last Month / This Month)

**Page bar (the bottom scrollbar)**
- #1 — Constrain the page-slider width on desktop
- #20 — Fix a line striking through the page-bar pill items
- #28 — Redesign the bottom page scrollbar: 30 juz detents, a draggable page-icon handle, a popover — see [`docs/design/page-bar-options.html`](../design/page-bar-options.html)
- #32 — Record the page-bar decisions: detents as landmarks or magnets, and which juz a boundary page belongs to

**Navigation, chrome and persistence**
- #5 — Desktop: show the ayah-options drawer on the opposite page of a spread (**note:** revisited in the ayah-drawer design — the owner now wants the drawer on the *same* side as the clicked leaf)
- #9 — English branding/wordmark in English mode
- #10 — Local persistence plus batch export/email of marks and comments
- #13 — Bookmark a page by clicking its centre seam
- #21 — Update the URL anchor when a page is flipped

**Process, registers and the live-options tenet**
- #31 — Put the desktop-triage backlog in a repo register, not only in the session task list
- #33 — Verification recipe: which server, and a real reload, so a fix is checked where it can fail
- #35 — Pre-commit refuses a stale rendered register page
- #36 — Notices gate: retire the false "no page number reaches a root shard" claim
- #37 — Name the CC BY structural metadata in the adjacency licence row and shipped notice
- #38 — Reorganise the licensing map by channel, then by path
- #39 — Every design is public on the site: stage `docs/` into the build, derive decision addresses, link from the colophon
- #40 — Fold the board's decision-answers into on-site records and the register
- #41 — Adopt the live-options tenet in CLAUDE.md and the `decide` skill
- #42 — Build the live juz-detents options (A/B/C) as interchangeable components on their on-site page
- #43 — Build the live boundary-juz options (A/B/C) as interchangeable components on their on-site page
- #44 — Build the live mark-placement options (A/B/G/H/F/I) as interchangeable components on their on-site page
- #45 — Wire the three live pages into the decision register and gates

## #112–#115 — The private Study-Quran pitch layer on al-Fātiḥah

**Done:** 2026-09-19, in the working tree on branch `harakat-marking` — **not yet committed** (held for
the owner's say-so), so there is no commit link yet. The reasoning is in CLAUDE.md → "What we are
building right now" and the code in `apps/web/src/pitch/`.

The private pitch build (`make pitch`, guarded by the build-time `VITE_PITCH` flag) loads The Study
Quran's held commentary and cross-references for al-Fātiḥah — the demo shown, in a room, to the
rights-holders, never deployed.
- #112 — Extract the curated al-Fātiḥah pitch data into gitignored private JSON
- #113 — Wire the Study Quran surah intro and commentary into the verse drawer (pitch build only)
- #114 — Wire the editors' cross-references and curated meaning-jumps as tappable verse-to-verse hops
- #115 — Verify the held-copy gates pass and the private pitch layer stays out of the public build

## #11–#163 — Archived 2026-09-26: page turn, bookmarks, tool bar, word tools, validation, QUL links

**Done:** 2026-09-12 to 2026-09-26, shipped through PRs #99, #100, #101, #102 and #103 (merges
`5e2dd26`, `e41a369`, `3694f17`, `ea11d34`, `4a6fdd9`). The reasoning lives in the decisions each
fed ([`docs/decisions/README.md`](../decisions/README.md)) and in those PRs.

- #11 — Fix desktop page-turn animation
- #15 — Manage bookmarks from the calendar view
- #66 — Evaluate QUL's mus'haf page preview as a check on where pages start and end
- #67 — A play button on each verse, using the Minshawi recitation
- #68 — Link each verse to its QUL page
- #98 — Reconcile the sibling branch's open dev-draw-toggle decision row
- #101 — Diff view: colour any single vowel mark on its own (decision diff-mark-tint = C)
- #116 — Add the `design-iterate` skill: build, screenshot, look, iterate
- #117 — Drop the repeated verse number from the pitch commentary
- #118 — Check the phone bottom sheet on Android Chromium
- #119 — A Related verses section in the pitch commentary drawer
- #120 — List every way the app is checked (tests, reference comparisons, by-eye sittings)
- #121 — Write `docs/design/robust-validation.md`
- #122 — Record the placement sitting as a hunt for disagreements, not a page-by-page vote
- #123 — Render, gate and commit the harakat-marking work; send the doc to the owner
- #124 — Point the by-eye placement sitting at the places the checks disagree
- #125 — Stamp each ruling with a fingerprint of the code that scored it
- #126 — Give each scorer a known-answer self-test it always runs
- #127 — Publish the seed, ruling and fingerprints so anyone can re-score
- #130 — Fix the bottom page bar overflowing; try a magnifying zoom
- #132 — Record the bookmark tidy-up decision (build both, clear from calendar with confirm)
- #133 — Store bookmarks on the phone, with save-to-file and load-back
- #134 — Drop and lift named ribbons on the page, with a drawer per bookmark
- #135 — Clear bookmarks from the reading calendar (a surah, or all, with confirm)
- #136 — Commit, push and show the owner the bookmarks working
- #137 — Ship page bar look A
- #138 — Write the zoomed-bar plan: page and juz boundaries under the pointer
- #139 — Zoomed bar step 1: page ticks inside the magnifier
- #140 — Tutorial off by default; start it from a settings button
- #141 — Explore a tool bar above the page
- #142 — Page bar: keep marks inside, show juz and hizb cuts
- #143 — Stop showing readers the "offline storage not guaranteed" warning
- #144 — Make the "drop a bookmark" page corner look natural
- #145 — Tool bar step 1: select, highlight, bookmark
- #146 — Unfold a folded corner to lift its bookmarks, with undo
- #147 — Fix 5:1's outline grabbing a sliver of 4:176's line
- #148 — Fix the two-page view overlapping at 150% zoom
- #149 — Record bookmark model = C: corners you keep, a red seam that follows you
- #150 — Build the red seam: where you left off, in the gutter
- #151 — Zoomed bar step 4: smooth the juz-mark swell
- #152 — Build the harakat and word tools (harakah-pick = D)
- #153 — Let the harakat tool reach signs under the bookmark corner fold
- #154 — Fix the stage-fit test that failed under load
- #155 — Pick several parts of a word at once
- #156 — Write marked mistakes into the revision record
- #157 — Tool bar on the phone
- #158 — Tool bar crop tool (licence checked first)
- #159 — Letters as parts in the word tool
- #160 — Page turn styles A/B/D as a reader setting
- #161 — Fix CI on #101, commit the decide skill, merge #101
- #162 — Bring over similar-ayah-enrichment = D (look-alike twins from our own corpus)
- #163 — Consolidate checkouts, branches and worktrees into one

## #164–#205 — Archived 2026-09-29: the pitch demo walks, links into the app, page corners and bookmarks

**Done:** 2026-09-26 to 2026-09-29, shipped through PRs #104 to #146. The reasoning lives in the
decisions each fed ([`docs/decisions/README.md`](../decisions/README.md)) and in those PRs.

- #164 — Switch the shipped look-alike phrases to the page's words with "and" glued back (decision D)
- #165 — Build the mode bar (Read, Word, Verse, Slip, with cursors) into the app's tool bar
- #166 — Build the verse drawer: a Verse-mode tap opens one bottom sheet of the verse's tools
- #167 — Word tools open in the same bottom drawer as the verse's
- #168 — Build the word-drawer placement options page
- #169 — Run the page-speed audit before the Study Quran pitch
- #173 — Demo walk: drive the pitch build as a scholar would and fix the roughest edge
- #174 — Demo build's first screen invites a tap for The Study Quran's note
- #175 — Decide: a way back from inside an open note after following a related verse
- #176 — Demo walk 2: desktop reading flow — look-alike chips, inline citations, surah intro
- #177 — On a computer, the look-alike list dims the page like the note does
- #178 — On a computer, the look-alike list stands in the same place and width as the note
- #179 — The note's "Back to" line is thumb-sized on a phone
- #180 — A note opened from a link no longer shows a heavy focus box on its close button
- #181 — Check: on a phone the page is cut at both sides at first open — intended or not?
- #182 — Ask the browser to keep offline pages at a moment it rewards
- #188 — Fix a stale open-work entry that said adjacency ranges await a ruling
- #189 — Desktop corner drag: the leaf follows the hand, revealing the next pages beneath
- #190 — In Firefox the spread's leaves came out too narrow
- #191 — Simple checks guide: short summary per check, one line per step, diagrams, detail folded
- #192 — Design doc: every link into the app, what's missing
- #193 — Guide steps carry app links, or say why there is no link yet
- #194 — Add the missing app links the design ranks highest
- #195 — Tests open the app through the shared list of links
- #196 — One spec of every link form, kept in sync by a hook
- #197 — A corner turn lands straight on the finished page: no flash, no size jump
- #198 — Lifted corner looked wrong in Firefox
- #199 — Arrow buttons in two-page mode needed two clicks; every second click flashed
- #200 — An arrow turn on the open book: one clean turn, both pages land together
- #201 — The resting corner fold looked wrong in Firefox
- #202 — Bookmarked corner: ribbon off the page, fold read as a flat square
- #203 — Write the manual-testing skill (by-hand checks parked, then turned into tests)
- #204 — Remember: the owner parks by-hand reviews for later
- #205 — Commit, PR and merge the manual-testing skill

By-hand checks that were open tasks (#131, #183–#187, and the second reader in #128) moved to the
parked list in `.claude/skills/manual-testing/checklist.md` the same day, not here: they are not done.

## Confusion-points backlog folded into the one backlog

**Done:** 2026-09-29. `docs/tasks/backlog.md` held the open questions on the confusion-points
feature, what was already built for it (the design in `docs/design/confusion-points.md`, the
*Where You Slip* walkthrough, the export decision, the sharper privacy wording in
`docs/design/revision-record.md` ④; commits `a5d41af` and `6dc0b81`), and four items parked
before the refactor. Every open item in it is now written in full in `docs/backlog.md`: the eight
confusion-map questions were already indexed, the Preact swap became `docs/performance.md` ⑱, and
the library command-line tool became PLAN.md follow-up 22. The file was removed so there is one
backlog, not two.

## #52–#90 — Archived 2026-10-06: walking the pitch on phone, desktop and iPad, fault by fault

**Done:** 2026-10-05 to 2026-10-06, shipped through PRs #257 to #288. Each fault left a test
behind (mostly in the pitch end-to-end tests); the reasoning lives in those PRs, in the
commentary design note's numbered items, and in the issues list.

- #52 — Stop notes repeating a passage across the book's page break
- #53 — Start a followed related verse's note at the top
- #54 — Don't lift the page when switching to one page with a note open
- #55 — Back arrow: space after it, and point the reading way in Arabic
- #56 — Arabic page numbers in Arabic digits (owner chose, 2026-10-05)
- #57 — Highlight a verse opened from a link
- #58 — Arabic: the dot between surah and verse number looked like a zero
- #59 — Arabic note foot: credit lines in the right direction
- #60 — Phone verse bar: Arabic words under the tools were cut off
- #61 — Verse-number button missing on some verses (2:41 on page 7)
- #62 — Arabic: page slider read its value in Western digits
- #63 — Arabic: trail summary said «٠ روابط» (zero links)
- #64 — Build the three pen-bar homes (floating, bottom row, side) with a setting
- #65 — Arabic: the pitch's first-screen hint was in English
- #66 — Phone: the first-screen hint left one word alone on its second line
- #67 — Pitch: hold back the install banner on iPhone and iPad
- #68 — Desktop: arrow keys didn't turn the page while a note was open
- #69 — Desktop: the verse-number menu covered its own verse
- #70 — Phone: the note's top row scrolled away with a long note
- #71 — Phone: number menu landed on the verse after the page dropped back
- #72 — Desktop: roots and similar-verses panels spilled over the page slider
- #73 — Phone: roots and similar-verses lists hid their verse
- #74 — One page open: keep the note card above the page slider
- #75 — Upright iPad: open on one page, not two small ones
- #76 — Large iPad, one page: a finger swipe turns the page
- #77 — Spread: look-alike chips hid under a note opened from the facing page
- #78 — Sideways iPad: walk the pitch for the next fault
- #79 — One list of a verse's tools at a time (number menu vs. row under the page)
- #80 — Phone: roots and similar-verses sheets lost their title and close button when scrolled
- #81 — Phone: look-alike chips covered a line of scripture while a note lifted the page
- #82 — Phone held sideways: look-alike chips sat on the note's close button
- #83 — Phone held sideways: the note covered most of its own verse
- #84 — Phone held sideways: the verse tools drawer half-covered the reading bar's buttons
- #85 — Phone held sideways: roots and similar-verses lists covered the verse's last line
- #86 — Phone turned right after a link opened a verse: verse never marked
- #87 — Desktop: first-screen hint said "Tap a verse" with a mouse
- #88 — Line up the verse tools' icons on an upright phone
- #89 — Pitch: say who a commentator's initials stand for in a note
- #90 — Surah introduction and "v. N" mentions: initials and verse links like the note's
- #91 — Steady the flaky Android tajweed-toggle geometry test
- #92 — iPad: keep the surah name in sight when its introduction opens
- #93 — Keep a note's own verse ("v. 60") on one line
- #94 — Phone: keep the note card down while a long press's menu is up
- #95 — Phone: make the book's initials in a note easy to hit with a finger
- #96 — Pitch notes: put back full stops where a sentence ran into the next
- #97 — Pitch notes: stop opening with their verse's own words and number
- #98 — Pitch: move notes that landed in the translation back to the note
- #99 — Pitch: restore translations the capture cut short
- #100 — Pitch notes: drop margin references, lone letters and repeated pieces
- #101 — Pitch notes: rejoin paragraphs cut mid-sentence, put back lost closing stops (#300; 23 left to read by hand, in the commentary item ①)
- #103 — Spread: drop the drag bar from cards that lie beside a page (#299)
- #102 — Sideways iPad: walk a note, the number menu and an introduction (found the introduction floating off the book, item ㉚)
- #104 — A walk-app skill: every flavour of the app, the walk loop, and where faults go
- #105 — Its checklist, seeded from every fault the walks have found (items ①–㉚)
- #106 — `make drive` takes a reader's hand by name (DEVICE=ipad-side…), SEEN_COACH=1 and BROWSER=
- #108 — Spread: build item ㉖'s ways of turning with a card open as a setting ("stops short", "grab through"; today's way the default)
- #109 — One page on a laptop: a link straight to a verse sometimes left the note over that verse; fixed (design item ㉛).
- #110 — Walked the pitch in Firefox, in Arabic, on an iPad held sideways and on a phone; the settings sheet offered a two-page choice on a phone and drew a double line under its title; both fixed (design item ㉜).
- #111 — Walked the pitch on a phone held sideways (English and Arabic) and in Arabic at a desk (note, introduction, verse-number menu); no faults.
- #112 — Walked the pitch inside the iPad app: upright, the note and the lists stood in a corner beside an empty block; they now lie across the page (design item ㉝).
- #113 — The iPad app held sideways drew the two pages as a thin strip in the middle of the desk; they now fill the height (design item ㉞). The simulator walk is written into the native-shell skill.
- The verse-number menu, opened from the keyboard while its lines were still arriving, could drop the keyboard or pull it back to the top; it now stays where the reader moved (design item ㉟). Found running the pitch tests in Safari's engine.
- The Mac app's own picture of a page came out empty: started by our scripts it had no window at all. The scripts now start it the way a reader does, and the picture job fails on an empty picture (native-shell.md ⑪).
- In the iPad app, a pinch that ended on a verse selected it and opened its menu: the second finger's lift counted as a hold. A second finger now makes the whole stroke a pinch, for selecting and for the note tool alike (native-shell.md ⑫).
- In the iPad app, the zoom readout stayed at 100% after a pinch, and + then shrank the page; a pinch now tells the readout and the other page where it left off (native-shell.md ⑬).
- In the iPad app held sideways, a pinch across the fold selected a run of verses on both pages and magnified nothing; it now grows the open book from the fold and selects nothing (native-shell.md ⑭).
- A link asking for a verse's look-alikes opened its note instead when the private file came back first; it now waits for both files (native-shell.md ⑮). New: `make app-walk` photographs many routes in the iPad app in one run.
- The tajweed key said "None on this page" for every rule while the colours were off; opening it now fetches the page's rules, and it shows no count until they arrive (native-shell.md ⑯).
- The tajweed key, the editions list and the juz map explained themselves in our own build words, and the offline shelf said "this phone" on an iPad and offered to keep pages inside the app that already has them; all plain now, the shelf hidden in the app, and a check refuses those words coming back (native-shell.md ⑰).
- Walked the pitch in the iPad app upright and sideways (nothing new) and in the Mac app: the Mac app's own pictures froze mid-animation and carried a blank strip; both fixed in the test build, and the picture job now refuses either (native-shell.md ⑱). The iPad and iPhone comparison pictures are out of date and wait on the owner (⑲).
- Two of the app's comparison pictures showed The Study Quran's words in a public repository; they are out of the tree, the comparison now refuses the pitch build, and switching the app to the public build no longer keeps the pitch's private folder (native-shell.md ⑲, ⑳). Rewriting history to remove the old pictures is the owner's call.
- The app's comparison pictures were retaken of the public build on the owner's yes, and main's history was rewritten without the two old pictures (native-shell.md ⑲); deleting the old branches and the GitHub purge are the owner's.
- The tajweed key on a laptop-sized window hid its last rule and the source's credit with no sign it scrolled; its foot now fades while there is more (native-shell.md ㉑).
- The book opened on two squat pages that jumped taller at the first turn; the opening pages now sit on normal page-shaped paper with their text kept large and centred, the owner's pick of three drawn ways (knowledge-graph-commentary.md ㊱).
- The opening pages' runner-up, their text at the usual size of type, is kept as an info-panel setting ("The first two pages"), large text the default (knowledge-graph-commentary.md ㊱).
- The sideways iPad walk and tests passed on a simulator stuck upright; they now check their picture is sideways, and the walk keeps each turn's pictures apart (native-shell.md ㉒).
- On an upright iPad the look-alikes list covered the verse it is about; the lists now slide the verse clear at every width, as the note does (knowledge-graph-commentary.md ㊲).
- With the tips open, the foot line repeated the first tip; it now waits until the tips are put away (knowledge-graph-commentary.md ㊳). The Mac app re-walk found nothing new.
- The pitch's notes were checked against the printed pages once more: the stops still missing were read by hand, the stop after a closing bracket put back on 97 notes, two notes cut short were finished, and a note the capture had set aside now shows under both its verses (knowledge-graph-commentary.md ①).
- The last 29 notes ending on a bracket were read off the page pictures by eye: 25 had their stop put back, 4 have none in the book and stay as printed, and the italics were checked (the capture does not record them) (knowledge-graph-commentary.md ①).
- Italics in the pitch's notes: slanting a note's quotation of its own verse was tried against the page pictures and was right only about three times in four, so the words stay upright until the slant can be read off the pictures (docs/issues/italics-from-quoted-verse-words.md).
- A wider search for sentences run together in the pitch's notes: 135 spots, 103 run on in the book too, and the 5 that had lost a stop and a new paragraph were put back, along with stray long-vowel marks set down as letters (knowledge-graph-commentary.md ①).
- Two phone tests that failed now and then under the full run (the look-alike buttons clear of the page's labels; the colour key saying there is more) were made to measure once the page has settled; each failed often when run 60 times in parallel and passes 60 of 60 now.

## #48–#50, #114–#140 — Archived 2026-10-09: walking every flavour of the pitch, and the demo verses

**Done:** 2026-10-06 to 2026-10-09, through PRs up to #343. The one-line summaries above (and the
design items they name) carry the substance; this is the task-number index back to them.

- #48 — Walk the phone pitch end to end
- #49 — Walk the verse-number menu on desktop and phone
- #50 — Walk the desktop spread: turning pages with a note open
- #114 — Walk the pitch inside the Mac app
- #116 — Opening two pages drawn squat: give them the normal page shape (㊱)
- #117 — Walk a first visit in Arabic (desktop and phone)
- #118 — Opening pages: keep the smaller-text way as a setting (㊱)
- #119 — Re-walk the iPad and Mac apps with the day's fixes
- #120 — Walk an English first visit with the welcome hints on
- #121 — Upright iPad: the look-alikes list covered the verse it is about, 2:48 (㊲)
- #122 — Phone: the tips strip pushed the page's foot out of sight
- #123 — Tips: the foot hint repeated tip 1 (㊳)
- #124 — Check every pitch note against its captured source, count differences by kind, fix them (①)
- #125 — Read the last 29 bracket endings off the page pictures (①)
- #127 — Italics: measure whether quoted verse words can be set slanted from our own verse text (set aside)
- #128 — Wider search for sentences run together, checked on the pages (①)
- #129 — Fix two flaky Android tests: the hop's first line and the tajweed skin to the end
- #130 — Steady the iPhone look-alike list test that measured a mark with no box
- #131 — Italics by hand for the demo's verses (2:255, 18:10–13, 18:60)
- #132 — Walk the demo pages (2:255 and surah 18) as the team would see them, and fix what shows
- #133 — Related verses: add the bare verse numbers a note cites after a first one (㊵)
- #134 — Run the pitch tests before every push when the private notes are present
- #135 — 2:255: say how many more verses the note cites under the eight cards, and open them (㊶)
- #136 — Related verses: a setting to show all of them at once (the line stays the default)
- #137 — Walk every flavour against the grown checklist
- #138 — Upright iPad: the note covered the last line of 2:255 (㊷)
- #139 — 2:255 on an upright iPad: zoomed in then out; now one move (㊷)
- #140 — Two links in quick succession: the second also zooms in once (㊷)
- #141 — Upright iPad: the shorter-note way, built as a setting beside the smaller page (㊸)

Still open in the task list: #51 (fix the faults found, worst first: the walk goes on) and #115
(the history rewrite's last steps, the owner's).
- One more phone test that failed once under the full run (a look-alike list opened low on the screen stands clear of its arrow) now waits until the mark it measures has a position on the screen.
- The italics in the demo's notes (2:255, 18:10–13, 18:60 and the note 18:60–82 share) were read off the page pictures by hand and the panel now draws them; every other note stays upright (docs/issues/italics-from-quoted-verse-words.md).
- The walk checklist now looks for the demo notes' slanted words, in the browser and in the iPad app; the iPad app was walked at 2:255 and 18:70 and shows them.
- A run of verses a note cites as one (in the shape "vv. 4–7") is now one card in the related verses, so the note's other references fit; 1,149 verses had lost 3,523 references to runs (design note ㊴).
- The related verses now include the verses a note cites by bare number after a first one (in the shape "9:4, 7, 12"), added after the book's own list so they only fill empty places; 1,619 more show, and 18:22 has one where it had none (design note ㊵). The citation rule moved to the shared core so the panel and the list read citations one way.
- The pitch suite, where most of the demo's walk faults keep their tests, ran only when someone remembered to; the check before each push now runs it whenever the private notes are on the machine (about a minute), and says in one line that it was skipped where they are not. The citation tests' examples are made-up numbers now, not the book's own.
- The related verses stopped at eight with nothing to say more existed (2:255 points to 25 places); now a line under the eighth says how many more there are and opens them (design note ㊶). 1,587 verses had references cut off this way.
- The iPad simulator got stuck upright a second day running, so a sideways walk restarts it first; and the app probe now waits for an answer that comes after a press. Checked in the iPad app: 2:255's line is there and opens all 25 related verses.
- Following the habit of keeping the other way as a setting: the info panel (private build) now has "Related verses under a note": the first eight with the line for the rest (default), or all at once. Checked on a laptop and a phone.
- On an upright iPad the note covered the last line of 2:255, with its number, by half a line; a verse only a little taller than the room above a note is now drawn a little smaller so it shows whole (never by more than a fifth), and the zoom readout follows (design note ㊷).
- The 2:255 fix zoomed the page in and then back out (two moves); a link now reaches the smaller level in one move, bending on the way when the note rises after the page has started moving (design note ㊷).
- A second link followed while the first was still moving zoomed in and back out again; it now keeps its own move, and the one-move test waits for the note to close rather than a fixed time (design note ㊷).
- A note longer than its card was cut through its last line with nothing to say it went on; its foot now fades while there is more below and the fade goes at the end, as the tajweed key's does (design note ㊺).
- A desktop test (a dot's list on a two-page spread) failed once under the full run: it read a position the moment after "visible" and got none. The tests now share one position read that waits for a place on screen, replacing three copies that read once; a test shows the old read failing on an element placed late and the new one waiting for it.
- The size page now records the start-up code at 162.0 KB after the long-verse setting, still nothing to trim.
- At 2:48 the look-alike list named a verse with no reason under it: the outside list pairs whole passages and the build kept only the other passage's first verse. The build now keeps where the passage ends, and the lists name the range (design note ㊻); whether a passage row and a verse row inside it should both show is open (㊼).
- Walked the note sequences in the real iPad app: a verse link, the way back, and closing, with the foot fade at every step; the look-alike list at 2:48 led to the fix above.
- Walked the Arabic interface on an iPad, upright and on its side, with a note open: it mirrors and nothing is cut off. A pitch test now holds it (it fails in English, where the close button sits on the right), and the walk checklist covers the iPad.
- About 390 look-alike rows still showed only a verse name, because their shared words do not sit in one place. Each now says how the two are alike ("the words they share come more than once" or "alike, but not word for word"), and the outside list's "the next verse tells them apart" mark is shown (design note ㊽). Letting those rows open a comparison is next (㊾).
- Those rows now open a comparison too. Where the shared words repeat, every shared stretch is marked, which shows up a word the mus'haf spells differently in two look-alikes (10:15 against 19:73); showing the two side by side unmarked is a setting in the info panel. Loosely alike rows open unmarked (design note ㊾).
- Opening a row near the foot of a look-alike list drew its comparison below the list's edge, out of sight (seen in Firefox, and on phones). The list now moves to show the opened row whole, or its name just under the list's title when it is too tall (design note ㊿).
- Walked the look-alike setting in the Arabic interface on an iPad: its own section in the info panel, mirrored, default first. Walked the opened-row fix where it had not been seen: the iPad upright and on its side, the iPad app and the Mac app (10:15, later surahs, 46:7 starts near the foot and ends up shown whole), and 2:48 on a sideways iPad with its note open (the list takes the note's place, so nothing covers the comparison). No faults.
- Counted every look-alike list that names a passage beside a verse inside it (41 of 101 passage rows) and built all three ways to show them as an info-panel setting: both rows (default), the verse under its passage, or the verse only. Walked on the iPad at 7:106 and 15:30, where "verse only" cuts opposite ways. Building it found the rail number and the passage menu's spoken count counting a row the list leaves out; both fixed with tests. The pick stays with the owner (design note ㊼).
- About half the look-alike rows that name a whole passage (54 of 101, e.g. 15:30) said nothing about how the two are alike and could not be opened, because each was compared with the passage's first verse while the matching verse was usually a later one. Each passage row is now compared with the verse inside it that matches best, so it says how they are alike and opens onto that verse; the jump still goes to the start of the passage (look-alike rows ①).
- Walked the passage-row fix in the iPad app and in Firefox: 15:30 opens onto 38:73 and 23:7 onto 70:31, the whole verse marked on both sides, and the opened row sits whole inside the list. No faults. Noted under ㊼ that none of the 41 passage rows beside a verse row is dead any more, and 22 now open the same comparison as that verse row; the pick stays with the owner.
- On a phone, opening the first look-alike row under 15:30 scrolled the row's name up behind the list's title, so the reader saw two verses and no word of where the second one is. The list's title only pins once the list moves, and the scroll rule only counted it once pinned; it now counts where the title will pin. Checked in English and Arabic on a phone; tests on both phones and desktop Firefox (look-alike rows ②).
- The row-scroll fix above still left the opened row 12 pixels behind the list's title (its name stayed clear only through the row's own margin): a browser pins the title inside the list's padding, which the rule now counts. The browser test checks the row's top now and caught the 12 pixels on the Android phone (look-alike rows ②).
- In the Arabic app, the note on a look-alike pair (2:48 with 2:123) read in English and its two-way arrow drew as a blue emoji on the iPad. Every hand-written note now has an Arabic version, shown in Arabic in the list, the passage menu and the note panel; the arrow asks for its plain form. Tests on both phones, failed first (look-alike rows ③).
- The note panel's list of related verses had the Arabic-note fix but no test of its own; it has one now (our note in the app's language, a book's note in the book's), failed first on the old panel. Walked that panel in desktop Firefox in Arabic and English: no faults (look-alike rows ③).
- Wrote the maqam voice coach design note (docs/design/maqam-voice-coach.md): following a reciter's maqam on a chosen passage, comparing your own voice to it, what a throat picture can honestly show, a starter list of recordings already named by maqam (links only, none heard), whether downloading tools are needed and what each source allows, a public guide to every source and cut, and one skill for growing the collection.
- On a phone, opening 2:48's note out to its full length left the look-alike buttons greyed on an earlier verse's words behind the dimming, where a tap did nothing. They now step out of sight while the note is grown and come back on its top edge after Show less. The pitch browser test failed first (look-alike rows ④).
- Walking 15:30 in the iPad app, the passage row in surah 38 named four verses and only said which one is alike once opened. It now says "Most alike: 38:73" while closed, in both lists and both languages; unit tests failed first (look-alike rows ⑤). Recorded the wider question, whether a row should show its shared words before it is opened, as look-alike rows ⑥.
- The pitch test for the grown phone note now also checks the look-alike buttons come back on the note's top edge after Show less.
- A closed look-alike row now shows the words the two verses share, cut from the other verse's printed page, so a hafiz can find the one they actually confuse without opening each row; the picture stops where the two verses part. Built three ways in the info panel (cut from the page, the default; as a count; not shown). In English the strip first sat at the far end of the row; a browser test of its starting edge failed first, then passed (look-alike rows ⑥).
- The shared-words picture on a closed look-alike row now always comes after the row's captions, instead of between them on some rows; a unit test in each list failed first. Walked it in the iPad app (upright and on its side) and the Mac app at both demo verses: right in each (look-alike rows ⑥).
- The two demo notes still showing the book's slanted words upright (2:48, and the note 15:30 shares with 15:31) now slant them, read off the page pictures by hand into the private file. The pitch test now checks every demo verse and failed first on 2:48. Walked sideways in the iPad app: both match the page.
- Walked the Mac app, the version walked least: the look-alike list at 2:48 with its shared-words pictures, the 15:31 note's slanted words and verse links, and the Arabic interface. No faults. The Mac and iPad picture tools now take a language (LOCALE=ar), so a Mac walk covers the Arabic interface without a hand on the language button; a dry-run test checks the language reaches the app. Also counted every verse number in the book's notes: 42,020 were links and none was missed in a demo note.
- A bare verse number continuing a list in a note is now a link also when a colon, a bracket or "of this surah" follows it (15 more links, each checked against the verse it points at). One after a semicolon stays plain text on purpose: the book puts a semicolon between surahs, and the real cases showed it is as often a slip for another surah, so a link there would point at the wrong verse. A unit test failed first.
- Walked the pitch on a phone held sideways, last walked long before the slanted words and the shared-words picture: the verse stays in view above the look-alike list and the note, and the shared-words picture sits after the captions. One fault: opened from a link, the look-alike list drew a focus ring round its close button though nothing was pressed (the passage menu already avoided it). It now focuses the list itself; a unit test failed first.
- Read the book's slanted words off the page pictures for the first 42 of the 84 notes a reader reaches in one tap from a demo note: 38 had some, 205 runs, all in the private file; the extractor took every row on its first run and the pitch test passed. The other 42 are next.
- Three notes (14:48, 28:88, 43:86) had a closing bracket the capture misread as another mark, so it never closed; each was read off its page picture onto a new private list of fixes the extractor applies, refusing a row that matches nothing or two places. Also finished reading the slanted words for the other 42 one-tap notes: all 84 done, 79 with slanted words, 636 runs.
- Three notes (2:285–86, 6:125, 21:5) carried verse numbers and stray letters from the page margin between two sentences, where the capture had run two paragraphs together; checked on the page pictures, the print has nothing there. The extractor now drops that shape as it already did at a paragraph end, and leaves references a sentence actually cites.
- Seven more notes put right, each against its page picture: margin numbers left between two sentences with no stray letter in front (7:150); two lists of references a page turn cut inside their bracket (10:21, 46:24–25); and three brackets the capture never closed (2:189, 9:111, 91:15), two where it had also run two paragraphs into one. A new listing in the extractor prints every bracket left open and every pair of references set side by side, across notes and introductions; the two it still prints are the book's own.
- The tajweed key, scrolled to its credit on a laptop-sized window, now keeps its title and close button pinned at the top; and in Firefox the credit's web address no longer breaks in two. The key's browser tests now run in Firefox as well.
- The pitch suite now runs its laptop-sized tests in Firefox before every push too (67 tests, about thirty seconds); two tests that measured wrongly in Firefox were fixed, and why its phone tests stay out is in `docs/issues/firefox-pitch-run-laptop-only.md`. (2026-10-09)
- 18:65's own note, which the 18:60 note links to, now shows the words the book slants (13 runs read off its two pages) and its five printed paragraphs. A paragraph break put back in a note the book shares across verses now shows under every verse that holds the note, not only the first; the extractor refuses a break listed twice for the same shared note. A new open item records the paragraphs the capture still runs together where the full stop survived, with a lead on finding them from each line's indent. (2026-10-09)
- Paragraph breaks the capture lost after a full stop it kept are put back across the whole book (1,425 of them), found from the line the printed page sets in at each paragraph's start and checked by eye on 62 spots; 2:255's note now shows its ten printed paragraphs, not two, and a browser test counts them. Italics rows read off the page still find their words where a paragraph now breaks inside them. 76 starts where the stop was lost too are left open for a hand reading. (2026-10-09)
- The 76 paragraph starts where the capture lost the full stop as well were each looked at on the page pictures: 67 are put back (64 with the full stop the page shows, two more the reading missed, one with no stop because the print has none) and 9 turned out not to be paragraph starts. The listing now shows the marks each side ends on, never words, and no longer trusts a line the page reading skipped past. None of them was in the demo's notes. (2026-10-09)
- The demo path walked in the iPad app on its side, in English: 2:255 and 2:48 with their notes, 2:48's look-alikes and a plain spread all look right, and 2:255's note has the same ten paragraphs as in the browser. The walk could only show Arabic buttons on a simulator with Arabic picked; the app now takes a language for one launch, without changing the reader's own pick. (2026-10-09)
- The demo path walked in the Mac app, in English, at the window size it opens with: the buttons read English, the two pages sit side by side, 2:255's note opens beside its verse, and 2:48's look-alikes card sits over the far page, clear of the verse. Nothing to fix. (2026-10-09)
- 18:60's link to 18:65 followed inside the Mac and iPad apps: it stays in the app, 18:65's note opens with the same paragraphs and slanted words as in the browser, and its back button returns to 18:60. Nothing to fix. (2026-10-09)
- How fast the iPad app opens on the demo, timed in the simulator: 2:255's page is drawn about a tenth of a second after the page starts loading, and its note about a quarter of a second. No iPad was plugged in, so the same walk on the real iPad with the network off is parked on the by-hand list. (2026-10-09)
- The go-to arrows in the iPad app drew as blue emoji tiles where the browser drew plain arrows (a note's related verses, the look-alike rows, the way back, the play buttons). Every such mark the app draws now asks for its plain form, and a test fails if a new one does not. 18:10's note has no related verses because it cites none and the book links it to none; nothing to fix there. (2026-10-09)
- The red strip down the inner edge of 15:30's page, in the iPad app on its side, is the where-you-left-off ribbon: an earlier walk had stayed on that page, and the simulator keeps what the app saved between installs, so it was never an Arabic-only fault. It lies in the margin, clear of the letters. The go-to arrows were also looked at in Firefox after the fix: plain, no empty box. Nothing to fix. (2026-10-09)
- On an iPad held upright the look-alike and roots lists dimmed the whole page and the toolbar, and the roots list rose over nearly the whole screen, hiding its verse; any list not beside the page now opens short at the foot with no veil, as the note does, and the page stays live (2026-10-09).
- The short-list change for the upright iPad also cut the lists to a third of the screen on a laptop closed to one page, where the card stands in the corner beside the page and covers none of it (two rows showed); the short height now applies only where a list lies across the page, and the corner card keeps its height, still with no veil (2026-10-09).
- On an iPad held upright, the look-alike and roots lists stretched each row across the whole page, so a verse's name sat at one edge and the button that opens it about 900 points away at the other; the card still spans the page like the note, but its rows now stand in a centred column. The laptop one-page list test was also steadied: it looked for the page in the hidden half of the spread (2026-10-09).
- The pitch italics test now also opens four notes one tap from a demo note (7:156, 2:143, 18:50, 7:11) and checks that 2:34, which the book prints plain, stays plain; both checks were watched failing first. The five plain one-tap notes were looked at again on their pages: none slants in print. (2026-10-10)
- Walked the pitch in Arabic on a phone (the intro, 15:30, 2:48, 2:255, the menu, a later page). One fault: in a demo note's related verses the app's own look-alike rows (three across the two demo notes) showed only a verse name; they now carry the look-alike lists' own reasons and shared-words picture, and on a laptop the picture, which had first taken the arrow's place, sits under the captions. A unit test and a browser test failed first. (2026-10-10)
- The whole demo walked in the iPad app on the rebuilt pitch build, upright in Arabic and on its side in English: both kinds of surah introduction, the notes of 2:255, 2:48, 15:30 and 18:60, 2:255's roots, 2:48's look-alikes and a plain spread. Nothing to fix. The note's look-alike rows were also measured inside the iPad and Mac apps in both languages: every row has a line, every picture sits under its captions (native shell ㉖, look-alike rows ⑦). (2026-10-10)
- Walked six notes one tap from the demo in the iPad app on its side (3:91, 5:36, 70:11, 7:156, 2:143, 18:50). One fault: a note shared by a run of verses opened on the run in the prose's own type; it is now set apart as the print does (native shell ㉗), unit and browser tests watched failing first, looked at again in the iPad app and in Firefox in Arabic. The Firefox check of the note's look-alike rows (look-alike rows ⑦) was clean in both languages. (2026-10-10)
- 2026-10-10: the italics read off the page pictures for the 68 notes two taps from the demo that two or more one-tap notes lead to (477 rows, private file); pitch test holds four of them. The Arabic upright iPad walk of six notes and a Mac check of the run heads were clean.
- 2026-10-10: two words the capture misread in notes two taps from the demo (28:88, 65:12) were read off their page pictures and put right; 28:88's reference to 14:48 is a link again, held by a pitch test watched failing first.
- 2026-10-10: the capture's straight quote marks and hyphens between numbers, about one note in fifty across the book, are set back to the book's curly quotes and dashes by one rule instead of hand-read fixes; a pitch test checks a demo note, watched failing first.
- 2026-10-10: three places where the capture filed a note's paragraphs under the wrong verse (2:185, 9:36 and 9:37, 6:74) are moved back off their page pictures, and eleven more lost paragraph breaks put back; a browser test holds each move, watched failing first. The quote-and-dash rule now runs before the misread and slant fixes, so every hand-read fix is written against the text a reader sees.
- 2026-10-10: the italics read off the page pictures for 398 of the other 436 notes two taps from the demo, in twelve batches (2,127 rows and twelve misread words, private file); the pitch test holds four more of them, watched failing first. The last batch of 38 waits on the owner.
- 2026-10-10: walked that day's moved notes in the iPad app; the five paragraphs moved into the note 9:36 shares with 9:37 had lost their slant, now read off the next page's picture; the pitch test holds 9:37, watched failing first.
- 2026-10-10: ran the extractor's problem lists again over the notes a demo reader can reach; the one hit, a note whose put-back paragraph break sat one word early, now breaks where its page does, and a pitch test holds it, watched failing first.
- 2026-10-10: walked the pitch in Firefox at a desk: 2:255, 2:48, 15:30 and 18:60 with their notes and slant, a related verse from 15:30 hopping to its own note with a way back, 2:48 with the interface in Arabic, and two page turns by arrow key. No fault found.
- 2026-10-10: the cut-sentence listing now also shows a paragraph that opens on the end of the sentence before it; the whole book had one (outside the demo's reach), mended off its page picture with a second note's misread raised ending. The four open endings the lost-stop list raised were each looked at on the page: the book prints no stop, and the list now records that. Every listing is empty but for the two leads the book itself prints.
- 2026-10-10: checked by eye seven notes the helpers slanted, from six different batches, against the page pictures, about eighty slanted runs in all: every one matched the print, none of the page's slanted words was missed, and the one word that looked misspelled is printed that way in the book.
- 2026-10-10: the pitch test that sometimes failed in a full run of the checks was a real fault: the roots list kept switching its open group to the nearest root that had arrived so far, so the row under a reader's thumb could vanish as they reached for it. It now opens the nearest group once, when every root is in, and after that only the reader changes it; a browser test that slows the roots down in both orders, and five small ones, hold it, watched failing first.
- 2026-10-10: walked the pitch on a phone held sideways: 2:255, 2:48, 15:30 and 18:60 with their notes, and 2:48's roots and look-alike lists. The roots list arrived from a link with a ring round its close button, the fault the look-alike list lost the day before; four more panels (about, the tajweed key, the revision record, the mus'haf picker) had it too. All five now take focus on themselves when a link opens them, and one browser test over every panel a link opens holds it, watched failing first. The note's short height sideways is question ㊸, still the owner's. The note in the Arabic interface reads right to left and keeps its verse in sight.
- 2026-10-10: walked the pitch on an iPad in Firefox, upright and on its side: it matches Chrome. Upright, a link or a hop magnifies the page to the screen's width and the look-alike buttons stood on the top line's first letters, in every browser. With no desk beside the page they now go to the bottom row, or the tool row if the reader chooses it in the info panel; a browser test after a link and after a hop holds it, watched failing first (look-alike rows ⑧).
- 2026-10-10: walked the pitch on a laptop window closed to one page. The look-alike buttons stood over the page; they now stand just outside its edge, level with its first line (look-alike rows ⑨). The roots list, and a note grown into the corner, covered the edge of the page where every line begins; the page now moves into the room the card leaves and comes back to the middle once it closes, and zoomed wider than that room it keeps the verse's first word clear (⑩). Tests in English and Arabic, and a pitch test in Chrome and Firefox, each watched failing first. Whether the page should also be able to stay put, drawn smaller, is new item ⑪.
- 2026-10-10: finished walking the pitch on a laptop closed to one page, in English and Arabic: arrival with the note, the roots list, a hop to 2:63 and the way back, the look-alike list, Share and the tajweed key. The share card covered the verse it was sharing (on one page and on two) and the end of the tool row; the tajweed key covered the start of the lines it explains and the tool row. Both now stand above the bars, the single page moves aside for them, and the share card lies over the facing page on a spread (look-alike rows ⑫, ⑬), with browser tests each watched failing first. The rest of the path is clean in both languages.
- 2026-10-10: walked the pitch on a laptop with two pages, in English and Arabic: the surah introduction from 2:1 and from 2:200, the notes of 2:255, 2:48, 15:30 and 18:60, 2:48's look-alikes, 2:255's roots and a plain page. Every card lies over the facing page with its verse whole beside it. The tajweed key still kept its corner on two pages and covered the verse's page whenever the verse stood on that side; it now lies over the facing page too (look-alike rows ⑭), with a browser test watched failing first, and was seen right in the iPad app on its side.
- 2026-10-10: walked the pitch on a phone with the note up at 2:49. The look-alike buttons on the note's edge stayed bright on top of the tajweed key opened over it, and of every other panel that dims the page; those panels now stand above them (look-alike rows ⑮).
- 2026-10-10: walked the rest of the pitch on a phone: 2:255's roots list leaves the verse whole above it. A link to 2:1 blew page 2 up past both edges, the jump's closer look stacked on the opening pages' already larger text; a jump there now lands at the same size of type as anywhere else (plan item 37).
- 2026-10-10: walked Share on a phone on its side, in English and Arabic. With the card in the corner, the look-alike buttons stood over the page and pushed the verse's last line off the page's foot. They now ride the card's top row, and the page puts the verse back whole once they leave (plan item 38), with a pitch test watched failing first. Seen on a sideways iPad mini too: the verse shows top to bottom, but the card covers a sliver of the page's right edge, where the verse's second line begins; that is the next fault.
- 2026-10-10: walked Share on both iPad sizes held upright, in English and Arabic. The card covered one or two lines of the verse, the page never told it was there; it now lifts the verse above the card (plan item 40). On the mini the card also stood over the tool row; it now stands above the bars (plan item 41). Both with share tests watched failing first. Found and registered: a sideways phone's card covers the tool row (42), and the mini's look-alike buttons stand on the page's top lines (43).
- 2026-10-10: fixed the iPad mini held upright: the look-alike buttons left the page's top lines, into the verse's drawer head while it is up and the bottom bar once it is put away (plan item 43); the drawer, a card in the middle of the bar, half covered the buttons either side of it and now covers the whole bar (plan item 44). One iPad test in English and Arabic, watched failing first, and a test that keeps the phone width the app reads in step with the buttons' stylesheet.
- 2026-10-10: a pitch test that failed one run in twenty in Firefox was a real fault: just after a link lands the page at 155%, the zoom readout still says 100%, and a press of + stepped from that to 125%, drawing the page smaller. The zoom buttons now step from the level the page is drawn at (plan item 45), with a unit test watched failing first; the pitch test then passed 40 of 40.
- 2026-10-10: measured the iPad mini on its side with Share open. The page does move aside, but at the size a link lands it is a few percent wider than the room beside the card, so the start of the verse's second line stays under it. That is recorded as an open question (look-alike rows ⑯), waiting on ⑪. On a phone held sideways, the private build's share card ran up over the top bar; it now stands below the bar, with every button in sight (plan item 42). A pitch test was watched failing first.
- 2026-10-10: measured today's layout fixes again inside the real iPad and Mac apps, after rebuilding them: on the iPad mini and the large iPad held upright, in English and Arabic, the share card covers no lit line, no bar and no tool, the verse's drawer covers the whole bar and no lit line, and the look-alike buttons stay off the page (on the drawer, then the bar). On the Mac app a press of + after following a link grew the page; there the link lands at the page's normal size, so the moment the old fault needed did not come up. Nothing new found. On the way, `make app-probe` dropped every `$` in its question (make read it), so it now takes the question from a file too (`EVALFILE=`), with a test.
- 2026-10-10: walked the live site on a laptop: a dozen lines still told a mouse to tap (the line under the page, each tool's line on the tools bar, the first tips, the current verse's button name, the empty notes list, two spoken lines, and the private build's related-verses line), and in Arabic the tool lines told a finger on an iPad held sideways to click. Each now speaks to the hand that is there (plan item 46), with tests in English and Arabic, on the iPad on its side and in the private build, each watched failing first.
- 2026-10-10: on the live site on a laptop, zooming in on an open book and turning grew the page being read but left the page beside it small. The page beside is drawn afresh for each opening and was snapping back to its normal size once its picture loaded; it now opens at the size of the page being read (plan item 47). A test that turns forward twice and back once while magnified failed first, and all of the desktop tests pass in Chrome and Firefox.
- 2026-10-10: walking the live site on an iPad on its side, the walk tool's drag turned out to be a mouse, so every swipe walked with it had only shown what a mouse does. The tool now has a real finger swipe, with a test watched failing first. Walked with it on the live site: a phone turns both ways under a swipe, and an open book on the iPad turns only from its outer edge, as designed. The juz jump lands centred with its first verse lit, in Chrome and Firefox, and the zoomed turn fix is live in both.
- 2026-10-10: walking the live site on a phone, the red ribbon that marks where you left off lay over the ends of the lines on pages bound on their left, whose writing starts nearer the edge than the ribbon is wide. It now lies across the bound edge, half on the paper, as it does on an open book (plan item 48), with a phone test on a page bound on each side, watched failing first.
- 2026-10-10: walking the live site on a phone and a laptop, a dropped bookmark's ribbon hung down over the first words of the page. It is short by default now and stops above the first line; the long ribbon with its name stays as a setting in the info panel. Tests on both phones, watched failing first.
- 2026-10-10: walking the live site on a phone, highlighting with the tools open slid the highlight's card up behind the tool row, which hid its title. The tools now sit below every card. Test on both phones, watched failing first.
- 2026-10-10: walking the live site on a phone, a tap on a vowel-sign with the harakat tool left its magnifier on the page after the finger lifted. A finger's tap now leaves none; a mouse keeps it. Test on both phones, watched failing first.
- 2026-10-10: walking the live site on a phone, the squares of the reading record's map were drawn larger than their places, so they lay over each other and ran past the sheet's edge (the page squares on a laptop too). They keep their own size now. Tests on both phones and a laptop, watched failing first. The word tool's card also gained its own test for opening over the tools.
- 2026-10-10: walking the live site on a laptop, in Firefox and Chrome, the map fix was live, and the reading record's sheet was found cutting the page bar's count line in half along its bottom edge. On a wide window it now sits on the window's foot. Laptop test watched failing first. The about panel and the go-to card cut no line of the app's own.
- 2026-10-10: walking the live site in Firefox on a laptop, a dragged highlight stopped short of each line's first word, because Firefox measured the page's block of words a ninth too narrow. It is now measured the way both browsers agree on; the highlight tests run in Firefox too and failed there first.
- 2026-10-10: the walk of the live public site is finished: desktop, laptop, iPad and phone both ways, English and Arabic, Chrome and Firefox. In Firefox the note, vowel-sign, slip, cut-out and jump tools, one page zoomed, and a desktop window all matched Chrome. Every fault it found is fixed with its test.
- 2026-10-10: with no wifi, the listen button now turns red and says "Offline" instead of looking untouched (also on a wifi with no internet behind it), and once the wifi is back a second tap plays the verse (it used to stay silent until another verse was chosen). Both have tests that failed first.
- 2026-10-10: "Play to", which plays several verses in a row, had nothing checking that it moves on by itself when a verse ends. It does, and stops after the last; a test now holds it (watched failing with the next-verse step switched off). Listen also plays inside the iPad app, checked in the simulator.
- 2026-10-10: a "Play to" run could not be paused: the verse's tools stayed aside once the run started, and the play button stayed on the run's first verse, so a press started that verse alone and dropped the rest (a press after a failed load did too). Now the tools come back, the button follows the verse being heard, and pausing, resuming or retrying keeps the run going. Tests on the computer, watched failing first. Showing on the page which verse is being heard is still open (PLAN 57).
- 2026-10-10: during a "Play to" run the page now shows which verse is being recited: the verse's light moves with the recitation and comes back to the first verse at the end, or, picked in the info panel, the first verse stays lit and a ring goes round the one being heard. Tests on the computer, watched failing first; both looked at in Firefox.
- 2026-10-10: in the Mac app, a run of verses carries on by itself: the Mac lets the next recitation start without a click, so nothing needed changing. A line on the walk list keeps checking it.
- 2026-10-10: in the iPad app, the mark showing which verse a "Play to" run is reciting was walked both ways, the moving light and the ring: both move with the recitation. Lines on the walk list keep checking them.
- 2026-10-10: a run of verses now takes the page with it: the page turns, or jumps when the next verse is further away, so the room sees the verse being recited, and Pause stays in reach. On the private build the verse being recited is kept clear of an open note. Tests watched failing first; looked at at iPad and phone size.
- 2026-10-10: during a run, a page turned by hand now stays turned (the run picks the page up again when the recitation reaches it), instead of being pulled back with the next verse; being brought back stays as a choice in the info panel. Tests watched failing first; the setting looked at in English and Arabic.
- 2026-10-10: the hand-turn tests now also turn by a swipe on both phones, including a verse that ends while the hand is still down (a swipe on the phones, a pull on the open book's edge on a computer); the swipe stands, and the tests fail when the page goes back with every verse.
- 2026-10-10: a run of verses that took the page along used to end on a plain page, nothing lit and no Play in reach. Now the verse it ended on is lit with its tools up; a run stopped or cut short leaves the page as it was (PLAN 60). A finger pulling the open book's edge at the size of an iPad on its side also has a test now, sent as real touches through Chromium. Tests watched failing first.
- 2026-10-10: walked that fix in the iPad app on the private build: the end lit the last verse but also opened its note on its own, covering the verse's tools. Now the note stays shut and the tools are up with Play on the verse (PLAN 61); a private-build test watched failing first, and walked again in the iPad app.
- 2026-10-10: walked the same run at the size of an iPad held sideways, in the browser engine the iPad app uses (the app cannot yet be turned and driven at once): the open book turns from opening to opening with the recitation and the end lights the last verse with Play on it; nothing wrong, and a test now covers it (watched failing with the fix switched off). Also checked that on a phone the lit last verse stays clear of the tools card, and that on the private build the note's button is on the tools at the end.
- 2026-10-10: the iPad app can now be checked on its side, not only upright (native shell ㉘). It cannot turn itself, so a test turns the simulator and starts the check; it fails if the page was not wide. Walked the same run there in the real app: the open book followed the recitation from opening to opening and ended with the last verse lit, clean.
- 2026-10-10: walked the commentary note in the iPad app on its side, the way the room will most likely see it: a note opened from either page of the opening lies over the other page, its verse stays fully in sight, and the next verse tapped moves the note to it; clean.
- 2026-10-11: the same run in Arabic in the iPad app on its side: same turns, and the end lights the last verse with its Arabic Play button up; clean. The run tests also run in Firefox now, the owner's browser, on every push (about 12 s); breaking the run's end made exactly that test fail there. And in the Mac app, with the corner held the same way the walk holds it: the same turns and the same lit end, clean.
- 2026-10-11: found that the public build's Firefox tests had run on no push since they were written: the push runs a fixed list of test projects and Firefox was never on it. All 46 passed when run by hand; both Firefox projects are on the push now, and a check fails if a test project is ever left off every list again.
- 2026-10-11: walked the whole demo in the iPad app on its side, on the private build: the six demo verses' notes by picture, then one whole visit in English and in Arabic (a note read to its end, a reference followed and come back from, a surah played from its corner with the note open, then paused), and the roots list on two demo verses, in the note's place. All clean but one thing: while a verse was still loading its play button still said Play, though a press then stops it; now it says Pause and turns, in the bar and in the verse's menu (PLAN 62, a unit test watched failing first). The visit is kept as a script in the walk skill, with a line on the walk list. The moving light during a run was walked in the app the day before; the gap between verses in a run measured 0.1 to 0.3 s on home wifi.
- 2026-10-11: shortened the silence between verses in a run (PLAN 63). While one verse plays, the next one's file is now fetched and kept, and the next verse plays from that copy; only asking early, and off, stay as a setting in the info panel. On poor wifi the gap fell from about 1.3 s to about 0.03 s in Chromium, and in the iPad app from about 0.15 s to 0.03 s at home speed, where only asking early did nothing. The two measuring scripts are kept in the walk skill. One leftover: a short verse followed by a long one on poor wifi (PLAN 64).
- 2026-10-11: closed that leftover (PLAN 64). A run now fetches up to three verses ahead, one file after another, so a long verse after a short one is in hand when it starts. On poor wifi the gap before such a verse fell from about 1.3 s to about 0.03 s in Chromium; in the iPad app, at home speed, every verse played from its copy. The walk's gap script now names the file each gap waited for. Tests watched failing first.
- 2026-10-11: the first verse of a recitation now starts sooner (PLAN 65): its file is asked for when the menu offering Play opens, so the press finds it in hand. At home speed it fell from about 0.18 s to 0.1 s in Chromium, and in the iPad app from 1.73 s to 1.07 s. Making the press wait for that early copy was tried first and was up to three times slower on a poor line, so a press now streams when the copy is not ready yet (docs/issues/first-verse-wait-for-copy.md). Tests watched failing first.
- 2026-10-11: walked the commentary note in the Mac app, private build, English, the way the iPad app was walked: a note opened lies over the other page of the opening with its verse fully in sight and lit, reads to its end, a reference followed and come back from, and a surah played from its corner shuts the note and lights each verse in turn, then pauses; clean. Play pressed on a verse's tools a moment after it was picked started from the copy asked for early (about 0.05 s). The gap script can now press Play on a verse's tools as well as the corner; on the live site in Chromium that verse played from its copy at every speed (about 0.01 s, against 1.37 s with the setting off on a poor line).
- 2026-10-11: the iPhone recitation test failed two times in three after the early ask: the app's service worker fetched the verse's real file past the test's fake network, and the tap played that copy. The test now turns the service worker off, as the offline tests beside it do (docs/issues/early-ask-escaped-e2e-route.md); five runs green on iPhone, Android and Firefox.
- 2026-10-11: walked the iPad app's first thirty seconds from a fresh install, as on a borrowed iPad in the room: it opens on the first two pages with nothing over them and nothing stored (first paint 0.16 to 0.27 s), the first note, a reference there and back and a surah run all behave as on a used install, and the first Play sounds in 0.94 to 1.08 s from the copy asked for early, the same as before. Kept as a script in the walk skill with a line on the walk list; whether the real iPad starts its sound sooner is parked for the owner's next time with the iPad (manual testing 12).
- 2026-10-11: the app's code was 3 KB under its size limit, so the start-up timing was measured again at six added sizes: it stays under 2.5 s with about 75 KB more, so the limit went from 175 to 200 KB by the performance skill's own rule (raise by at most half the room measured), with the numbers in its history. Also checked that a verse tapped off the demo path opens a note like any other: every one of the 6236 verses has one, now a line on the walk list.
- 2026-10-11: walked the hand-off in the room: a note open on an iPad on its side, the iPad turned upright and back. The note stays open each way up, across the page upright and over the facing page on its side, and every line of its verse stays in sight and clear of it, in Chromium and in WebKit; nothing wrong. A test now holds it, with a line on the walk list; the real iPad's turn is parked for the owner's next time with it (manual testing 13).
- 2026-10-11: found walking that hand-off: with a verse chosen low on the page, three presses of the zoom button carried the whole verse below the screen, because the buttons grew the page from its middle (PLAN 66). They now grow it from the chosen verse, and both pages of the open book from that same height, so they stay level; growing from the middle stays as a setting in the info panel. Clean at 200% in Chromium, WebKit, the Mac app and the iPad app on its side. Tests watched failing first, with a line on the walk list. Noted with it, as a question for the owner: zoomed in on the open book, the right-hand page's line starts go off the screen's right edge (PLAN 67).
- 2026-10-11: checked that fix the other way up: on an iPad held upright, the note lies across the page's foot, and growing from the verse's middle slipped its last line under the note by 250% (PLAN 68). Growing now moves the height just enough to keep the grown verse above the note, or keeps its first line at the top once it is too tall for the space; the two pages of an open book still grow from one height. Clean upright in Chromium, WebKit and the iPad app, unchanged on its side and in the Mac app. A unit test and a browser test, watched failing first, with a line on the walk list.
- 2026-10-11: walked two hand-off moments nothing had tried together: zoomed in with a note open and then turned (on its side to upright, and upright to its side), and the Mac window made too small for the open book with a note up and back. Both clean in Chromium and WebKit: the note stays open and its verse in sight and clear of it at every step. Both are now held by browser tests; the window one was checked by switching the note's lift off, which put all three lines under the note. Dragging the real Mac window is parked for a person (manual testing 14).
- 2026-10-11: walked two more hand-off moments with a note up on an iPad held upright: the zoom button pressed twice and four times quickly lands where slow presses do, and a hop to another verse by a link while zoomed goes back to the opening level with the new verse in sight and clear of its note, upright and on its side; both clean, both now lines on the walk list. The 300% test now also checks the verse's first line sits at the top of the page, watched failing first. Noted as a question for the owner: turned to the open book and back upright, the page comes back at 100% rather than the level it opened at (PLAN 69).
- 2026-10-11: found walking the hand-off: on an iPad held upright with a note open, tapping the verse above turned the note to it but left that verse's first line or two hidden above the page's top, because its note was the same height and nothing moved the page (PLAN 70). Choosing another verse with a note up now brings it into sight; a verse already in sight does not move. Clean upright at the opening level and at 200% in Chromium, WebKit and the iPad app, unchanged on its side. A browser test, watched failing first, and a line on the walk list. Also noted on the owner's question about line starts (PLAN 67): upright past 155%, both ends of a full line go off the screen evenly.
- 2026-10-11: walked a run played with the note up on an upright iPad at 250%: every verse it recited stayed in sight above the note and the page followed; clean, and how a run ends (back on its first verse, or on its last with its tools up) is as designed. Found on the way: closing the note dropped the page about 400 px in one frame, and on a laptop a note beside one page threw the page sideways the same way (PLAN 71). The page now glides there, in Chromium, WebKit and the iPad app. A unit test and a browser test, watched failing first, and two lines on the walk list. What it leaves is noted: for that half second the desk shows where the note was (PLAN 72).
- 2026-10-11: closing the note across the page's foot no longer shows the desk for half a second (PLAN 72): a copy of the note, which nobody can press or hear, slides down off the screen in step with the page as it glides back down, so nothing shows between them. On an upright iPad the worst frame went from about 400 px of desk to none beyond what shows at rest, in Chromium, WebKit and the iPad app; on a phone from about 230 px to about 60 px more than at rest. Going at once stays as a setting in the info panel, and a card in a corner beside one page on a laptop still goes at once, because there the page moves sideways. Tests watched failing first, and a line on the walk list.
- 2026-10-11: a long press with the note up on an upright iPad no longer leaves its menu over the wrong verse (PLAN 73): the note gives way to the menu and the page glides down, and the menu now comes down with its verse instead of staying where it opened, about 400 px off. "Jump…" starts from where the verse is now. A browser test watched failing first, and a line on the walk list.
- 2026-10-11: a look-alike list opened with the note up on an upright iPad now rises in front of the note as it slides away, not under it (PLAN 74); the sliding note stands one layer under every drawer. Tests watched failing first, and a line on the walk list. Walking the same hand-offs also raised a question for the owner (PLAN 75): turning from the foot of a page upright opens the next one on its lower half, because a turn keeps the same lines in view.
- 2026-10-11: walked every hand-off with the note up on an upright iPad (Close, a page-turn key, Back, a long press, a verse number's menu and the roots, a look-alike chip, a swipe, a pinch, Arabic); the two faults it found are fixed (PLAN 73, 74), the rest hold in Safari's engine and Chromium at the large iPad's size and a phone's, and the list rising over the closing note was measured again in the real iPad app (under it in all 25 frames). The one-sitting visit walk ran again in the iPad app, upright and sideways; upright it had counted a lit verse left on the hidden page behind as a second one lit, so it now counts only what is on screen. The walk is now a script the walk-app skill keeps, `note-handoff.mjs`, and a line on the walk list.
- 2026-10-11: tapping the number of the verse being recited no longer stops the recitation (PLAN 76): its menu offers Pause, its note opens over the sound, and the run goes on to the next verse, which the page lifts above the note; a tap on another verse still ends the run. Test first in the private build at iPad size; walked in Safari's engine, Firefox and the iPad app. It left one question for the owner, no Pause on screen while the note is up (PLAN 77). The walk is kept as the `run-note` script.
- 2026-10-11: with a note up while a surah plays, the presenter can now stop the sound without losing the note (PLAN 77, first filed as a question and re-filed as a fault): the note carries the recitation's Pause on its title row, named for the verse being heard, and it turns to Play to pick the run up again; the verse number's menu keeps its Pause. Test first in the private build at iPad size; walked in Safari's engine, Firefox, a phone's size and the iPad app, where the note stayed on its verse with the sound stopped. The `run-note` walk script now presses it too.
- 2026-10-11: walked a surah played past a page turn with a note up, in the iPad app upright and on its side: every verse recited before the turn stays clear of the note (lifted within a third of a second), the page turns with the recitation, and the run plays on with Pause in reach; a line on the walk list. The note on the earlier verse closes at the turn, as a turn by hand already does; since the presenter did not turn, whether it should stay is now a question for the owner (PLAN 78). The note's new Pause was also walked in the Mac app, clean. The note's new Pause also checked in Arabic (mirrored, named in Arabic). The walk-and-fix loop is now written down as a prompt for `/loop` in `.claude/loop-prompts/walk-and-fix.md`, and the walk-app skill points to it.
- 2026-10-11: with a note up on the verse being heard while a surah plays, turning the page by hand (a key, a swipe) no longer stops the recitation (PLAN 79): the note closes with its verse as before and the sound plays on, as a hand turn during a recitation always should (item 59). Walked every other hand-off with the sound going: closing the note, its grip, a look-alike chip and a long press keep the sound; a hop to another verse and another verse's number end it, on purpose. Test watched failing first; walked in three browser engines, Arabic, the iPad app and the Mac app; the note-handoff script gained a way to play first, and run-note a hand turn.
- 2026-10-11: the fix for PLAN 79 held only while the note's verse was the one being heard; a presenter reads the note while the recitation moves on, and a hand turn then still stopped the sound (PLAN 80, found by the advisor). A page turned by hand during a recitation now never stops it, whichever verse was chosen. Test watched failing first, three engines; walked a verse past the note in a browser, Arabic, the iPad app and the Mac app. The hand-off walks now wait a verse before acting and say which verse is heard against the note's.
- 2026-10-11: a hop from a note to another verse during a recitation ended the sound only because of the order things happened in, not because the rule said so (PLAN 81, found by the advisor while checking PLAN 80). The rule now says it plainly: a recitation goes on when the page is left with nothing chosen or the verse being heard is chosen, and stops for any other verse, a hop included. Test watched failing against the loose rule first, three engines; every hand-off walked with the sound on a verse past the note, in English and Arabic.
- 2026-10-11: a recitation's light now reaches the first verse of every page it goes to (PLAN 82). Walking a surah played from its corner with a note open showed the page jumping to the surah's start with its first verse unlit, and the first verse of each page the recitation turned onto unlit for its whole length; the light was drawn on the page being left. It is now drawn on the verse's own page, including one that arrives late. Test watched failing first on a laptop and a phone; walked in the iPad app upright, on its side and in Arabic, lit within a fifth of a second.
- 2026-10-11: the ring, the other way of showing the verse being recited, had the same gap (PLAN 83): turning onto a new page left its first verse without a ring. A page that arrives late now draws the ring too. Test watched failing first; walked in the iPad app upright and on its side with the ring chosen. The `run-note` walk script gained a "light" mode that watches which verse is lit or ringed as a recitation jumps and turns.
- 2026-10-11: walked again in the iPad app: upright, the note, the roots list and the look-alike list each lie across the page (24 to 1008 of 1032), in English and Arabic. The surah introduction, opened from the name and from a verse far into the surah, lies across the page upright with the name in sight above it, and over the facing page on its side with the two pages level, the verse's tools out of the way, in English and Arabic; nothing to fix. The walk is kept as the `intro-walk` script, and the skill now says how to give the `run-note` script its settings in the apps.
- 2026-10-11: walked the roots and look-alikes lines in the iPad and Mac apps, upright and on its side, English and Arabic: a link asking for 2:48's look-alikes opens the list, not the note; every row says why it is there and the Arabic note reads in Arabic; 10:15's last later-surahs row and 15:30's first row stay in sight under the list's title once opened; the passage row in surah 38 names 38:73; Share covers no line of the verse and no button on both iPad sizes; on the iPad mini the look-alike buttons sit on the note's edge, then in the bottom bar once it is put away, clear of the page's top lines; the tajweed key keeps its title and close button on top and the credit's address on one line; and no panel's words, English or Arabic, say "phone", "table", "ids" or "pack". Nothing to fix. One question for the owner came out of it (look-alike rows ⑰): the passage row names 38:73, but its arrow lands on 38:72, the passage's first verse; the walk list now points at the question instead of reading it as a fault. The walk is kept as the `lookalike-walk` script.
- 2026-10-11: walked the pens and settings in the iPad and Mac apps, English and Arabic. Every place the pens can live (above the page, floating, the Mark up button, down the side) on the iPad on its side and upright, and above the page on the Mac: no pen covers the page or runs off the screen, every pen is checked when picked, and select, bookmark, note, harakat, word and mistake each leave their card, pin or mark on a tapped verse; the drag pens were only picked, since the walk cannot drag (the browser tests do). Upright on the large iPad the side place falls back to the Mark up button, as designed; the design page said the setting was only for an iPad on its side, now corrected. Settings on both iPads each way up and on the Mac: one line under the title, the last choice reachable, nothing cut off, and the two-page and pen choices only where they can be used. Nothing to fix in the app; one question for the owner came out of it (notes-style-toolbar ④): in Arabic the side pens and the Mark up button stay on the right, and whether they should move with the language is theirs to say. Kept as the `pen-walk` and `settings-walk` scripts; they put the reader's marks back afterwards, and skip the next page waiting hidden behind, which the first run counted as a second page in sight.
- 2026-10-11: walked the pinch lines in the iPad app: upright and on its side the page grows, no verse is selected, no menu opens, and the readout leaves 100%. A new app test pinches with the note tool picked and checks no note box opens; a tap in its place made it fail first. That run found a fault (native-shell ㉙): a note pinned and left open when the app closed came back the next time as an empty pin. Notes read back from the device now drop any with no words that never changed since they were made; mistake marks and notes emptied on purpose stay. Tests watched failing first.
- 2026-10-11: saw the ㉙ fix in the iPad app itself, with the app taken off the simulator and the web build copied in again: a pin left open when the app closed is gone the next time it opens. Then walked two app lines not yet walked, in Arabic: the Mac app with 2:48's look-alike list and then its note open, mirrored and nothing cut off, the verse in sight beside each; and the go-to arrows and rail buttons in the iPad app on its side and the Mac app, all plain marks, none drawn as coloured emoji tiles. Nothing to fix.
- 2026-10-11: the info panel now counts, on this device only, how often each part of the app is used, by feature name and nothing else, with a fortnight strip and the last day used, and one button to forget it (feature-usage). The privacy check that guards the record of what you have opened guards the counts too. Browser test caught the app counting where it opened as a page turn. Two researchers and a checker then looked at adding the counts up across the owner's devices; the owner chose their own iCloud for the iPad and Mac apps (feature-usage ①), which waits on the paid Apple membership (②).
- 2026-10-11: the iPad and Mac apps can now save a file the page makes (the bookmarks, a passage picture) through the system's save window, and the Mac app opens its choose-a-file window (native-shell ㉛). Before, the file went to the system browser and was dropped. The Mac first wrote straight into Downloads, which raised a macOS privacy prompt, so it moved to the save window too. Shell unit tests written first and seen failing; the save window seen in the iPad app; the Mac's is on the parked by-hand list.
- 2026-10-11: on a large iPad that nobody has set, the marking pens now wait behind the Mark up button in the bottom row (notes-style-toolbar ①, the owner's pick); a computer keeps the strip above the page, and the other homes stay in Settings. A unit test and an iPad-sized browser test were watched failing first; the saved iPad picture was replaced with the owner's yes.
- 2026-10-12: the words a reader holds to highlight now take any of the four pens, blue until another is picked (highlight-texture-options ⑤, the owner's pick); the four sit as bands beside the passage pens, and are remembered on the device. On a phone the pens got their own line in the tools tray, since two rows ran off a 390-wide screen; down the side of an iPad they stand as two columns. Unit tests watched failing first; a browser test picks one on a computer, a phone and an iPad, in Chromium, Firefox and Safari's engine. A held run of words is a passing choice, so its colour does not stay on the page.
- 2026-10-12: Note, Harakat and Word can now be one button instead of three, as a choice in the info panel; three stay the default (notes-style-toolbar ②, the owner's pick). The one button stands where Note stood and shows the one used last; while it is on, the three wait beside the tools where the highlighter's colours wait, rather than on a second tap, since a second tap already puts a tool down on every bar. The keys still pick each one, and a lock holds across them. Unit tests and a browser test (a computer, a phone, the Mark up button, the setting) watched failing first; seen on a computer and on a phone in Arabic.
- 2026-10-12: Undo and Redo for the reader's marks, beside the tools on every bar (notes-style-toolbar ③, the owner's pick of both an eraser and undo, undo first). They reach back a hundred steps over bookmarks, notes, mistake marks and jumps, and what is undone stays undone after a reload (the steps themselves last until the page is closed); a fresh note and the words typed into it are one step, and a pin dropped and closed empty is none. Ctrl+Z (⌘Z) undoes and Shift with it redoes, except while a note is being typed. On the side rail the two sit at the foot of the pens' side, since a column of them pushed the rail into the bar below on an iPad on its side. Unit tests and a browser test watched failing first; seen on a computer in Firefox and Arabic, on a phone, and on an iPad on its side in both languages. The eraser comes next.
- 2026-10-12: The eraser for the reader's marks (notes-style-toolbar ③, the second half of the owner's pick). It is the first button beside Undo and Redo, so it is on every bar they are on; E or a second press puts it down, and it stays on between taps. A tap takes off one slip, one note's pin (only that verse when the note gathers others, its words kept), one ribbon, or the jumps from one verse or one arrow's word, with no question asked, since Undo brings each back; a tap on a bare word does nothing. Building it found Undo throwing away a mark rubbed out straight after it was made; now only a pin closed empty leaves no step. Browser tests watched failing first, steady over 24 repeats in Chrome and Firefox.
- 2026-10-13: the italics read off the page pictures for the last 38 notes two taps from the demo, once the owner said yes (212 rows and three misread words, private file); the pitch test holds two of them, watched failing first. Within two taps of the demo no difference from the book is left that anyone has found.
- 2026-10-13: the owner's three look-alike picks, each with the other ways kept as info-panel settings. A list now sets a verse in under its passage when both are listed (knowledge-graph ㊼); a passage row's arrow lands on the verse inside it that is most alike, 15:30 to 38:73 (lookalike-rows ⑰); and the look-alike signs' arrows follow the book, a later surah pointing left like the slider's own next-page arrow (knowledge-graph ⑧). A settings test and a browser test watched failing first; seen on an iPad on its side in both languages.
- 2026-10-13: the owner's answer on turning an upright iPad's page (PLAN 75, built as items 97 and 98). At the size a verse's page opened at, a turn forward lands at the top of the next page and a turn back at the foot of the one before; a page the reader zoomed in on still keeps the same lines in view. Keeping the same height is a setting, and so is opening a verse's page whole instead of a little closer, which the owner asked for while answering. Browser tests on an upright iPad and unit tests watched failing first; the settings seen in both languages.
- 2026-10-13: turned back upright, an iPad brings back the size a verse's page opened at, not the whole page (PLAN 99, the owner's answer to item 69). Staying whole is a setting, "Turning the iPad back upright". Building it found the open book replacing the page a moment before the app hears the turn, so the page now says its opening size as it lands. A settings test and an iPad browser test both ways, watched failing first, steady over 8 repeats; the setting seen in both languages.
- 2026-10-13: zooming in keeps the starts of the lines on the screen (PLAN 100, the owner's answer to item 67). Once the right-hand page of the open book grows past the screen's edge, the whole book slides over so its lines still begin on the screen, and a page on its own grows from its right edge. Growing from the fold, as before, is a setting, "Zooming in on the page". Building it found that the right-hand page cannot grow from its own edge while the two pages are held together at the fold, so the book slides instead (docs/issues/zoom-line-starts-book-slide.md). A settings test and iPad browser tests watched failing first; seen on an iPad on its side.
- 2026-10-13: a surah's recitation can be kept on the reader's own device (PLAN 101, the owner's answer on whether the demo should carry its own recordings). The surah name's menu at the top of the page has a line that saves every verse's recording and counts as it goes, then offers to remove them with their size; the info panel lists what is kept and notices when the device has let files go. A kept verse plays from its copy, with no connection needed. Unit tests and a browser test watched failing first; a long surah on a real iPad is parked as manual item 18. Building it found the surah's menu running Play off a phone's screen once the long line joined its row; a menu too wide for the screen now stands as a column.
- 2026-10-13: the kept-recitation browser test now cuts the connection before it plays the kept surah, as PLAN 101 said it would. Doing so found the test's stand-in player passing on the browser's own refusal of its made-up bytes as a failed verse; it now passes on only the failures a test asks for, and refuses every file while the browser is offline. The second way to keep a surah, kept once heard through, is written down as PLAN 102.
- 2026-10-13: the Mistake pen asks what went wrong (PLAN 103, the owner's answers: a small first version, one way in, each kind named by what went wrong). A tap asks: a harakat sign, the whole word, or "Went into another verse…", which asks where it pulled you, look-alikes first. Jump… stays a link in the verse menu; a list row's switch says "A mistake"; the app never says "slip"; the old mark-at-once tap is an info-panel setting. Records saved before stay jumps. The confusion-points page now says what is built: its first two questions are answered by the saved-file decision, and two others are narrowed to what is really left. Unit tests and browser tests watched failing first; a test race in the jump list's Go test fixed on the way.
- 2026-10-13: two quick flicks always turn two pages (PLAN 104): a second flick no longer asks for the same page again when the next page is slow to arrive, and one let go just as a turn lands is no longer pulled back. The pens' place follows the screen until the reader picks one (PLAN 105). A fold test that missed a short flash under load now reads the page's own record of it. Tests watched failing first.
- 2026-10-13: the Mistake pen's question fits on the iPad page (confusion-points item 8), walked in the real app on both iPad sizes, both ways up, in English and Arabic. The walk found the words at an open book's outer edges asking nothing, under the strip that turns the page; the strip now steps aside for the Mistake pen (PLAN 106). A browser test for that, watched failing first; a second that drags the mini's page on its side to its foot and taps the last line; and a script that repeats the walk.
- 2026-10-13: the pens can stand on the left (PLAN 95, the owner's pick of notes-style-toolbar ④). A setting in the info panel, Right by default, puts the pens down the side and the Mark up button on the left, mirrored. Browser tests on an iPad held sideways in both languages, each side, watched failing first.
- 2026-10-13: the Apple Pencil's double-tap and squeeze open Hifth's pens (PLAN 96, the owner's pick of pencil-gestures ①). The iPad app hears both and hands them to the page with the reader's own pencil setting and the tip: a squeeze opens the pens beside the tip, a double-tap swaps the last pen used with plain selecting, the colour palette setting opens the highlighter's pens, and off does nothing. Upright, the highlighter's two rows of pens ran off the screen; they now wrap. Swift tests and browser tests watched failing first, walked in the real iPad app on both sizes, with a script that repeats the walk; the real pencil is parked (manual testing 19).
- 2026-10-13: a reader can keep the page in the middle when a list opens beside it (lookalike-rows ⑪). A setting in the info panel, the slide aside still the default, keeps the page in the window's middle and draws it small enough to clear the roots list or the share card, then gives its size back on close. Building it showed the page loses twice the card's width this way, and on an iPad mini on its side it came out a quarter of its width, so it is never drawn under half the reader's size and slides aside there instead. Browser tests watched failing first; walked in the real iPad app on both sizes in both languages. The mini's small leftover beside the share card (⑯) is open again, since this does not settle it.
- 2026-10-13: on an iPad mini on its side, the share card no longer covers the start of the verse's second line (PLAN 39, look-alike rows ⑯). Plan item 92's slightly smaller drawing, built for the roots list, already did it; a browser test now waits for the page to stop before it measures (the first version passed mid-slide), and fails with item 92 switched off. Walked in the iPad mini app in both languages: no card covers its verse.
- 2026-10-13: walked the oldest lines in the apps again: Play to with the moving light and with the ring, on both iPad sizes and the Mac, in both languages; Listen on both iPad sizes; the iPad in dark mode. Nothing wrong. The walk is now one script (walk-app's playto-walk.js), which aims its press at the verse's own words; its first try started a verse early because it pressed the middle of the verse's box.
- 2026-10-13: on an iPad, the note and the lists that stand beside the page no longer end with a blank strip under their last row (native-shell ㉜). They kept the room a sheet along the screen's foot keeps for the home bar; seven cards now drop it on wide screens, as the share card did. Browser tests that make Chromium report a home bar, seen failing first; measured in the iPad app on its side.

## #162, #201–#208, #211–#213 — Archived 2026-10-23: the owner's picks built, the italics read, the oldest walk lines again

**Done:** 2026-10-10 to 2026-10-13, through PRs up to #531. The dated one-line summaries above (and the
design items they name) carry the substance; this is the task-number index back to them. These
numbers were used again by a later session, so an older task of the same number may appear in an
earlier block; match by title. #209, #210 and #214–#250 have their own entries at the top.

- #162 — Read the italics for the other 436 notes two taps from the demo
- #201 — Build the owner's three look-alike picks
- #202 — Build upright turn-to-top (PLAN 97) and upright opening size setting (PLAN 98)
- #203 — Build PLAN 99: back upright brings back the opening size
- #204 — Build PLAN 100: zooming keeps the line starts in sight
- #205 — Build PLAN 101: save a surah's recitation on the device with one button
- #206 — Build PLAN 103: the Mistake pen asks what went wrong
- #207 — Walk confusion-points ⑧: does the Mistake pen's question fit on the iPad page
- #208 — Build PLAN 95: a setting that moves the pens and Mark up to the left
- #211 — Look-alike rows ⑯: share card on the iPad mini on its side
- #212 — Walk Listen, Play to (light and ring), iPad dark mode and Mac Play to in the apps
- #213 — Floating cards keep the home-bar room under their last row on an iPad
- **2026-12-22, a real mail address is refused before a commit:** the owner asked that sensitive email content is never checked in. The secret scan now refuses a mail address that is not ours and not a made-up example, in any staged file; the list of allowed ones says where each came from. Nine tests (two seen failing first, seven guards). The tree and all 2,599 commits pass it.
- **2026-12-22, the pitch test that needed a second try measures the glide against time:** the test that closes a note on an iPad held upright counted frames (40% of the fall in one frame at most, 60 frames of recording), and the app's glide follows the clock, so a busy laptop failed a true glide. Run alone it passed 20 of 20; with 16 browsers at once and every core busy it failed 7 of 80. It now records until the page has landed and asks two things that hold however late the frames come. After: 20 of 20 alone, 80 of 80 under the same load, 10 of 10 in Safari's engine, and it fails with the glide broken on purpose in two ways. All in the pitch run in Chrome's engine unless said; the Firefox pitch run leaves this test out. Backlog row `pitch-note-close-glide-test-flaky`, closed.
- **2026-12-23, the best-known notes are read against the print, and the commentary row is closed:** the set was written down first: the 13 look-alike verses the demo's passages list, then the best-known verses (the agent's pick), 99 verses and 139 notes. Five readers read them on full-size page pictures, 564 rows, one merge with a dated copy kept. 82 verses changed their slant; no note's words changed; no unread verse changed. Words the capture misread in four short-surah notes were mended by a sixth reader (14 rows). The build now records a note read with nothing slanted. A browser test counts four of the notes' slanted runs and was seen failing on the notes as they were. Private build only (`pitch-commentary-differs-from-print`).
- **2026-12-23, a note printed across two page pictures is read against both:** the reading above showed whole quoted passages upright in the short surahs. The cause: in eleven surahs the capture names one picture for a note that runs on to the next, so its words there were never found. The build now reads a surah's other pictures and its neighbours' nearest ones when their words are new. Notes in 7 surahs gained slant (89 slanted words to 362), none lost any, no hand-read note changed. On the hand-read notes the rule now leaves 1,880 slanted words upright (it was 2,106). The measuring script names every surah short of its words; one is left, surah 87 (`pitch-surah-87-note-on-neighbour-picture`, open).
- **2026-12-23, launch rows that counted as free say what they wait on:** thirteen launch rows had no waiting mark and each waits on an owner's pick or step; each now names it, and six of those steps that were only on the launch goal page are on the waiting list (rows D27 to D30, T12, T13). Two launch rows are free: the sign-in limit, and a page that sets the two verse-number markers side by side.
- **2026-12-23, the last two holes in the link checks:** a browser test reads every link the app hands out (the share sheet's two, Copy on a verse, Copy and Share for a held page number, surah name and juz number, and the address bar: eleven texts) with nothing kept, and again with a named bookmark, a written note and a mistake mark drawn on the page; each must be the same text. The record of what was opened is never empty when a link is read, so the test checks it holds a day both times. Seen failing first with a link that carried a count of the page's notes. The link-key check now asks whether the app reads each key from a link; it refused the tajweed key until the catalogue's row began "Read and ignored", and names it each run. Not covered: highlights, a link after a hop, the phone runs, the verse drawer's own Copy (same code as the hold menu's). Also on this branch: the install on a plugged-in iPad says which web build it is putting on it, because a push now leaves the public one in the app's folder. The links design page, question ④; backlog row `link-checks-three-holes`, closed.
- **2026-12-23, a test presses Share and Save in the iPad app:** two click-through tests in the iPad simulator. One opens a verse, presses Share then Website link, and finds Apple's share window with the caption hifth.app. The other drops a bookmark, presses Save to a file, finds Apple's save window with the bookmarks file's name, then lifts the bookmark. Both were seen failing first with the line that presents each window switched off. A push that changes the app's code runs them after the app's own tests, on this branch's public web build, which the push puts in the app first (71 seconds in all). Run by hand with the pitch build in the app, the run stops and names the fix. Also fixed: the count of test groups read one short when the build tool cut a line in two. Not covered: saving a cropped picture, the pitch build, a push that changes only the page's code, the iPhone, a real device. The apps design page, question ⑫; backlog row `ipad-share-and-save-untested`, closed.
- **2026-12-23, the iPad app beside another app on iPadOS 18.5 and 17.4, and on an iPad set to Arabic:** looked at in the simulator, in a build made as the store build is: Split View upright and on its side, Slide Over in both languages, the smallest window on an Arabic iPad (iPadOS draws its window buttons on the right there). Nothing wrong in the top bar. Not done: Split View's narrower side (the look could not drag the divider), iPadOS 27 (no simulator), a real iPad (by-hand check 37). The apps design page, question ⑩; backlog row `ipad-window-other-versions-not-looked-at`, answered.
- **2026-12-23, settings as a page keep their heading clear of iPadOS's window buttons:** with the row of page icons on, the settings page covers the top bar, and the window buttons sat on its heading in the smallest window. Four browser tests at every width (two seen failing first, two guards); seen fixed in the simulator in English, in Arabic, and on an iPad set to Arabic. Backlog row `settings-page-under-window-buttons`, closed.
- **2026-12-23, no gear draws as a colour emoji:** the row of page icons drew its settings icon as an emoji in the iPad app. It is a line drawing now, and the app's check for such characters asks Unicode's own list in place of a hand-kept one, which found three more bare gears (fixed). Backlog row `gear-drawn-as-emoji`, closed.
- **2026-12-23, the page slider's handle has no pale square behind it in the iPad app:** iOS gave the slider's own see-through handle a shadow. One style line, a test that holds it, and a before and after picture. Backlog row `ipad-slider-handle-pale-square`, closed.
- **2026-12-23, the app's own tests run inside the iPad app too, and the Mac app has a saved picture:** the tests were built for the Mac only, which leaves out the code only the iPad and iPhone have. They are now also built into the iPad app and run in the simulator; a push that changes the app's code runs both, 20 seconds in all. Seven new tests run the iPad-only code itself, each seen failing with a deliberate fault put in for one run. The Mac app's first saved picture is taken by the app of itself. Taking the pictures showed the four older ones, from October, no longer match; they wait on the owner and were not re-taken. Backlog row `ipad-only-app-code-untested`, closed; what is left is `ipad-share-and-save-untested` and `app-saved-pictures-out-of-date`.
- **2026-12-23, the iPad app in a window that shares the screen:** nobody had tried it. In the iPad simulator on iPadOS 26.5, the three window buttons iPadOS draws over a window's top-left corner sat on the app's name in English and on the mus'haf button in Arabic. The app now measures the room they take and tells the page, and the top bar starts past it; in a narrow window the mus'haf button steps aside, with its way back in the info panel. Seen after in the smallest window, half the screen and Slide Over; a browser test tries every window width, after a second reader showed that two widths had missed a bar that still grew a line. `make app-shared-screen` is the look, and it fails when a button of the app sits under the window buttons. Not looked at: iPadOS 17, 18, 27 and a real iPad (a new open row). `docs/design/the-apps.md` items ⑥ and ⑩; backlog row `ipad-split-view-never-tried`. Fixed in the code; no reader has a build.
- **2026-12-23, settings credit only the sources a build carries:** a build without the "same root" panel still named the word-root corpus and the GNU GPL in its list of sources. Checked first that no such build carries any of that data; then the list leaves it out, as it already did for the tajweed colours and the recitation. Seen in the iPhone simulator in a build made as the store build is: four sources named. The sources page on hifth.app keeps the corpus and says the app's list is shorter. Fixed in the code; no reader has a build. Backlog row `source-list-names-corpus-without-roots`, closed. Launch blockers open: 46.
- **2026-12-23, the Pencil's setting shows on an iPad only:** the iPhone app's settings offered "The pens at the pencil's tip", which does nothing without a Pencil (seen in the iPhone simulator). The app now names its device to the page, and the page offers the setting on an iPad alone. Seen after in both simulators; tests first in the page and in the app's own code. Fixed in the code; no reader has a build. Backlog row `pen-layout-setting-on-iphone`, closed. Launch blockers open: 47, with one new row found while looking (`source-list-names-corpus-without-roots`).
- **2026-12-22, three pitch tests record until the note's leaving is over:** they stopped after a set number of frames (45, 20, 30), and two of them could then pass on a busy laptop with nothing watched. Each now records until the motion ends, and the two first check the recording watched the note. 30 of 30 alone, 240 of 240 under load, 30 of 30 in Safari's engine, the laptop test 10 of 10 in Firefox; each fails with the app broken on purpose, and the first fails when its recording is cut to 5 frames. Backlog row `pitch-frame-count-tests-can-miss-the-motion`, closed. Open faults on the pitch path: 14.
- **2026-12-22, the check of a jump marked right after the page loads waits for the first mark to be saved:** it needed a second try in the push check of pull request 735, the third time in 214. It loaded the page again as soon as the message showed, before the mark was known to be on disk. With the app's save slowed on purpose the old check failed every time with the same message; the new one passes there, 20 of 20 alone and 64 of 64 under load. The failure itself did not come back under load, so the cause is shown to fit, not seen. Backlog row `jump-mark-check-reloads-before-save`, closed.
- **2026-12-22, a push that changes the app's code runs the app's own tests:** until now nothing ran the iPad, iPhone and Mac app's tests but a reminder at the end of a session. The push checks now run them when the branch changes the app's folder (or the one file outside it the tests read), skip with a line when it does not, and refuse when an Xcode tool is missing. Tried: skipped on this branch; 33 groups (307 tests) passed by hand in 7 seconds; refused, naming the group, with one Swift test broken on purpose. Backlog row `swift-tests-not-in-push-checks`, closed; what was left of it (tests of the iPad-only code, a Mac picture) is row `ipad-only-app-code-untested`.
- **2026-12-22, the full release check from a clean copy of main, after the cache fix merged:** no file lacks a cache line. Its only two refusals are the spam check's test key in the two front pages, which the upload step replaces with the saved key. Run so that a yes to another upload is not spent on a refused folder (waiting-list row T11).
- **2026-12-22, old pictures after an upload: explained, and fixed in the code:** hifth.app's own cache keeps pictures, styles, scripts and fonts by their ending, two hours when the site gives no cache line, and the site's header file had no line for the front page's pictures, style, script or font. Each now says "ask each time", with the app's tab picture and the offline worker's helper file. The release refuses such a file with no line of its own. Four new release tests: two seen failing first, one seen failing with its rule taken out, one a guard. Seen on Cloudflare's local server: each kind of file answers "ask each time". Not on hifth.app until the next upload (waiting-list row T11). The one live setting left, the browser time, waits on the owner (row D24). Backlog row `site-cache-holds-files-after-upload` stays open for that.
- **2026-12-22, diagrams on the design pages read on a phone:** the page builder drew a small diagram up to one and a half times its size and shrank a wide one to a third. A diagram now never grows past the size it was drawn at and never shrinks below six tenths of it; a wide one slides inside its own box. Two new tests, both seen failing first. `node scripts/build-design-note.mjs --all` rebuilds every built page; all 36 were rebuilt, which also brought older pages up to the builder's current styles and links. The hifth.app page (`docs/design/hifth-app-site.md`) has a built page for the first time.
- **2026-12-22, hifth.app's cache looked at again, and its setting read:** 8 hours 45 minutes after the upload all 20 pictures were the released ones. A new read-only look (`make hifth-app-site ARGS=--cache`) reads the domain's browser time and counts its rules: browsers are told to keep a cached file at least four hours. Five tests (four seen failing first, one guard). The row stays open on the owner's pick.
- **2026-12-23, the note on 87:1 takes the slant of a picture that repeats a page (`pitch-surah-87-note-on-neighbour-picture`, pitch):** part of the note stands on a page picture filed under the surah before, which also shows a page already read, so the build left it out whole. Such a picture now gives its words outside each repeated stretch of six words or more. The note went from 16 slanted words to 29; four verses changed in all, each gaining; no note lost slant. Checked by eye against the printed page. Four tests on made-up words and a pitch count test, each seen failing first.
- **2026-12-23, the measuring script counts the words the build can place:** it counted note words found anywhere in the pictures, which missed a passage found twice. Counting what the build's own matcher places named four surahs under 95 in 100 (27, 45, 46, 65): a page pictured twice. New open row `pitch-notes-on-a-page-pictured-twice`, with a measured first draft.
- **2026-12-23, a waiting-list link that led to no page:** the newest row linked the design-site page of a note that had never been built into one. That note and the pitch notes' lettering note now have pages, and a test fails when a record links a design-site page that is not checked in. Found on the way: on a phone 12 of 56 diagrams on the built pages draw their words under the page builder's own floor of 9.6 px (new row `design-page-diagrams-small-on-a-phone`, no goal).
- **2026-12-23, the session's finished tasks archived:** 30 had their own lines here already and were cleared. The three lines below cover the other seven. The plugin's check that refuses to delete a session task with no done line stays off here: tried by hand, it reads only ticked `- [x]` lines and table rows, so it refused every line of this list, whose lines are plain bullets. Each delete was matched by hand; the gap is in the session's retro for the plugin.
- **2026-12-22, the owner's two answers of that day, recorded (waiting-list rows D9 and T9):** yes to re-taking one saved comparison picture, and yes to one upload of hifth.app. Each is on the waiting list with its reason, and both are spent: another re-take or another upload needs a new yes.
- **2026-12-22, the "same root" rows fix merged (pull request 730, branch `loop-pass-37`):** it waited on the owner's yes to re-taking one saved picture; the fix itself is `store-build-shows-same-root-rows` above.
- **2026-12-22 and 2026-12-23, four branches merged, and the design pages published after each:** `loop-pass-36` (pull request 729: Copy says when its link carries the hops; the answer to another app gives the place only), `loop-pass-47` (740: the iPad app beside another app), `loop-pass-48` (741: the Share and Save tests) and `loop-pass-49` (742: the last two holes in the link checks).
- **2026-12-23, notes on a page pictured twice take their slant (`pitch-notes-on-a-page-pictured-twice`, pitch):** in surahs 27, 45, 46 and 65 the last page picture the notes name shows a page already pictured, so a quoted passage stood in two pictures and stayed upright. Such a picture now gives only its words outside each repeated stretch of twelve words or more. 28 verses changed in nine surahs: 26 gained slant, and one note shared by 36:78 and 36:79 lost two slanted words. The lowest surah went from 90 to 96 in 100 of note words the build can place. Five notes were set beside their printed pages by eye. Three tests on made-up words and a pitch count test, each seen failing first. Pull request 744 (the surah 87 note, the link test) merged and published before it.
- **2026-12-23, corrections to the records of the second picture fix:** one note in each of the nine changed surahs has now been set beside its printed page (four match, four are short by a word or two at an edge, one is the two-word loss). The cause given for that loss was checked and not borne out, so the records say it is not pinned down. The count test now asks for the passages the printed page shows. Four pitch tests that each needed a second try once have a backlog row (`pitch-tests-second-try-when-busy`).
- **2026-12-23, the page for the verse-number marker pick (`launch-artwork-font-or-drawings`, launch):** `docs/design/verse-number-marker.md` and its built page set today's ring, the Complex's medallion and our plain ring side by side in the real public app on page 7, at phone and iPad size, under the highlight and beside the look-alike comparison. The medallion's shape was taken again from the Complex's page 7 drawing; its fingerprint and placing lines match the recorded ones. Two costs of the medallion were found and are on the page: its green is close to the look-alike comparison's shared-words green, and the number is fainter on it under the highlight. Decision row `verse-number-marker` is open; the pick is the owner's (waiting-list row D30). Nothing in the app changed.
- **2026-12-23, what replaces the invite code when sign-in opens to everyone, read up on and put to the owner (`sign-in-limit-when-open-to-everyone`, launch):** two researchers working apart and a checker (`docs/research/sign-in-limit-a-*.md`, `-b-*.md`, `sign-in-limit-consolidated.md`). Both researchers found a third way: the server writes nothing until Apple's signed answer has been checked; read in our code, a sign-in's start writes only the ten-minute count and the one-time word, so the apps do not change. Apple's app check cannot be the only door (a Mac only from macOS 27 by Apple's talk, no website). The pick is on `docs/design/sign-in-limit.md` with four options (waiting-list row D31, decision row `sign-in-limit-when-open`). Nothing was built; the build has its own row. On the way: a built page 533 px wider than a phone in Chrome, from web addresses that would not wrap, fixed in the page builder with its test seen failing first; research pages are now held to the builder's checks.
- **2026-12-23, two pitch tests no longer need a second try, and two say what they saw (`pitch-tests-second-try-when-busy`, pitch; the row stays open):** with every core busy and no second tries, the initials test on a phone failed 13 of 40 runs because it asked the page about a spot that was off the screen, and the iPad mini note test failed 7 of 80 on a read taken once. Both are mended in the test (72 of 72; 160 of 160). The Mark up button test and the look-alike buttons test passed 160 runs each and passed with the note held short or its data late; their failures now say where things stand. The history of second tries keeps the first line of what a first try saw, and the report a test marks for it. Final run: 280 of 280.
- **2026-12-23, a read-only look at Cloudflare's limit rules (`cloudflare-limit-rule-no-read-back`, launch; the row now waits on the owner):** the site setup script lists each limit rule as on or off with the one address it names and its numbers, and says whether the address that starts a sign-in is covered as the deploy steps ask. Run once for real: Cloudflare refused the saved key for this read, so whether the rule is there is still not known (waiting-list row T14).
- **2026-12-23, a look-alike file or a tajweed file that got no answer is asked for again (`lookalike-file-missed-once-never-asked-again`, no goal):** one dropped request left every verse of a surah without its look-alike buttons, or its tajweed colours, until the page was loaded again. Found by reading the app after three look-alike tests had each once waited ten seconds for chips. Five tests, each seen failing first: dropped once then asked again (both files), never in a loop while the file keeps failing (both files), and a page sent in the file's place asked for once only. 120 of 120 and 160 of 160 with every core busy. Whether this is why those tests waited was not seen. Readers of hifth.app get it with the next upload.
- **2026-12-23, tajweed colours on the letter, first slice: from a place in the rule data's text to a printed letter (`tajweed-colours-on-the-letter`, no goal; the row stays open):** build only, the app is unchanged. `lib/tajweed-letters.mjs` gives the printed letters a rule's place covers, counting letters on the print's own spelling; 13 tests, and 5 more for the tracked respelling, all seen failing first. `pnpm probe:tajweed-letters` ran it over all 60,057 places: 47,049 on letters in words with dividing lines, 2,961 in words left whole, 10,039 on signs only, 8 on no word; all 81,775 words in the letter files agree on lines = letters - 1. Page 7 was looked at for five rules, and four of the 28 places where the letter's number depends on which spelling is counted; the print's count was right in all four. One of those words showed a fault in the letter cut itself (two letters in one region), now backlog row `letter-cut-two-letters-one-region`. The reader's check is parked as manual-testing item 39.
- **2026-12-23, the large iPad's swipe test turns the page by distance, not by luck (`three-checks-needed-a-second-try-once`, the row stays open for the others):** it needed a second try in the push of pull request 749, then failed 3 to 6 runs in 80 with every core busy. Made to say what the page saw, it showed every pointer event arriving and the page not moving. Cause, checked by a test: it dragged 251 px, and the app turns a page for a slow drag only past a quarter of the page area's width, about 256 px there, so it passed only while the release counted as a flick. A fault of the test. It now drags 35 % of the screen and lets go slowly: 160 of 160. Commit 48cb22f9.
- **2026-12-23, the rule that sorts a tajweed place into its class is in the shared file (`tajweed-colours-on-the-letter`, no goal; the row stays open):** `classOf` with nine tests on made-up pieces, seen failing first; the measurement calls it and its saved result is the same, byte for byte. Commit 27d5489e.

- **2026-12-23, tajweed colours on the letter, second slice: a rough build on three pages (`tajweed-colours-on-the-letter`, no goal; the row stays open):** reached only through `make dev-tajweed-letters`; no public build, store build or hifth.app carries its code or its data (the public build's size did not move, which is what shows it; a browser test on every push also reads the scripts the ordinary page loads for any trace). With the tajweed colours on, pages 7, 89 and 355 draw each rule on its letters: 368 places, 464 entries, 118 on a sign only, 40 in words coloured whole. Three choices to make by looking: the letter's ink, a wash or today's verse tint; a rule on a sign only; a word that cannot be cut. Tests: six in the shared library (seen failing against a stub), six for how the file holds a place (five seen failing on values; the sixth checks two constants and passed from the start), eighteen for the drawing and its panel (fourteen seen failing first, eleven of them on a value and three because the drawn thing was missing; four passed from the start), the Developer page's own test (it failed on the new fourth switch until it named it), and six browser tests against the trial build, 96 of 96 over eight repeats on the iPhone and Android sets with no second tries. The one test the push check runs (the ordinary build carries no trace) was seen failing against the trial build on both sets, on the panel being there, and passing against the ordinary build. Page 7 seen the same in Chrome, Firefox and Safari's engine, and the real command walked in Firefox: a jump in, turns away and back, magnifying, the colours off and on. What it taught is on `docs/design/left-out-features.md`, question ①: a blend painted solid blocks, so the colour is cut to the page's own ink; a letter's area as tall as its word also colours a pause sign over it; a line cannot part letters that overlap. Read by eye by Claude at large size, against a list of what each word should carry: nine of fifteen lines of page 7, three lines each of pages 89 and 355. The owner's pick is waiting-list row D32.
- **2026-12-23, the letter cut looked at word by word on two pages (`letter-cut-two-letters-one-region`, pitch; the row stays open):** at least 18 of the 284 cut words on pages 7 and 89 are cut wrong. One cause found and checked by the cutter's own numbers: a run of letters that ends in a long flat tail takes the tail's row for its writing line. A new rule for the line is in the cutter with eight tests, the long-tail one seen failing first on the tail's row; it is an option that is off, because among 25 moved words looked at it mended three, bettered six (in three of them a dot still goes to the neighbouring letter) and made one right cut wrong. The letter files that ship are unchanged. Written up in `docs/issues/letter-cut-tail-taken-for-the-line.md`.
- **2026-12-23, the letter cut: dots on the wrong letter measured, and a mend built that is off (`letter-cut-two-letters-one-region`, pitch and launch; the row stays open):** on 32 pages spread through the print, 527 of 5,478 dot pieces sit on a letter that carries no dots, in 485 of 4,342 cut words. A rule that deals the dots out by the word's own spelling leaves 13; it is an option that is off (`dots: "spelling"`), because it changes the lines of 698 of those words and nobody has looked at the changed outlines. With it, a dot far from its letter finds wrong cuts by numbers. The ending kaf then final meem is cut wrong in 9 of 12 words on pages 7 and 89. The line rule on trial goes back to today's rule for a run it leaves with a letter of no ink. Cutting a run again with pins was tried and taken out. Twenty-two new tests, nineteen seen failing. The letter files that ship are unchanged: all 604 rebuilt and compared byte for byte. `docs/issues/letter-cut-dots-on-the-wrong-letter.md`.
- **2026-12-23, the letter cut: why kaf then final meem is cut wrong, and a mend built that is off (`letter-cut-two-letters-one-region`, pitch and launch; the row stays open):** where the kaf has a rising arm, the meem hangs from the kaf's foot by a thin neck and lies under the kaf's stroke, so no cut that runs down the page parts them (the lines that ship can step sideways, and do), and today's cut gives most of the kaf to the meem. Looked at by picture: all 59 cut words with the ending on pages 7, 8, 25, 45, 89, 125 and 165; 30 wrong, 27 right, two not judged. The mend takes the ink before the neck as the meem. It changed exactly the 30 judged wrong and none judged right; the last two pages were held out and judged before the rule's answers on them were read. By picture, the 20 on the first three pages now have a meem and a kaf with a region each. On 32 pages it changes 65 of 112 such words and no other, and in those words the lines cross ink on no more rows than today. Nine new tests, eight seen failing; the one-blob test was never seen failing. Off by default; all 604 letter files that ship are the same byte for byte. Suite: 57 files, 912 tests. Write-up: `docs/issues/letter-cut-dots-on-the-wrong-letter.md`.
- **2026-12-24, the letter cut: the three trial rules judged by eye (`letter-cut-two-letters-one-region`, pitch and launch; the row stays open):** every word any trial rule moves on pages 7, 8, 89, 125 and 165 (299) drawn beside today's cut and judged over the whole word. The meem mend is better in 25 of 36 (each checked at full size) and adds a fault in 11; the dots rule mends 89 and makes 29 worse, likely by shifting dots one letter over where a region holds two letters; the line rule mostly changes nothing. A blind check of 30 words agrees on 68 of 81 panels. Nothing that ships changed; the pictures stay on this laptop.
- **2026-12-24, the letter cut: the dots rule judged again under a new rubric line (`letter-cut-two-letters-one-region`, pitch and launch; the row stays open):** a rubric line now says a dot is right only in the region holding its own letter's body. Under it, 75 of the dots rule's 133 words were judged again at full size, and each note was checked by script against the word's letters (one misread letter corrected). The dots rule now reads better 85, same 9, mixed 4, worse 28, cannot tell 6, and one word goes from left whole to cut; 50 of the better words are the helpers' alone. 15 of the 32 worse or mixed words end in a kaf then a final meem: with the meem mend as well, the mend parts 13 and in 7 the dots then land right. For the rest the cause is not checked. A guard on a dot's distance would flag about half the worse words (13 of 28 at 2 units, and 3 of 85 better), so it would contain the fault, not mend it; none yet. Next: judge the dots rule with the meem mend, whole word. Records in docs/issues/letter-cut-dots-on-the-wrong-letter.md.
- **2026-12-24, the letter cut: the dots rule and the meem mend judged together (`letter-cut-two-letters-one-region`, pitch and launch; the row stays open):** each of the 149 words either rule moves on pages 7, 8, 89, 125 and 165 judged over the whole word by four AI helpers, then 116 again at full size by one AI judge. Where the mend fires, 23 of 30 are better. By eye, 22 of the 23 worse words are one fault: a letter's tooth sits in the region named for its neighbour, so the dots rule moves its dot away from its ink; the dots rule shows the fault, the body cut makes it (cause not checked). A distance guard cannot see 15 of the 25 words with that fault (22 worse, 3 mixed). The earlier dots row was judged twice on 113 words: 84 agree, and its worse count rose from 17 to 23 under a new rubric line. A rubric line now says a dot that leaves its letter's body is worse. Counts in the write-up.
- **2026-12-24, the letter cut: why a tooth lands in its neighbour's region, looked for and not settled (`letter-cut-two-letters-one-region`, pitch and launch; the row stays open):** the cutter's own costs, read at each cut that leaves a dot outside its letter on the 25 fault words: thicker ink holds the right cut back in 14, the pull toward usual letter widths in 15; both show up, weaker, where the cut is right. Wider teeth and a lower thick-ink cost each lower the fault count, the second only by cutting through thick ink. Next: sweep the two costs not yet swept and build rough a cut that finds the teeth. No code changed.
- **2026-12-27, the letter cut: no way yet to see a tooth, and the cut that would use one is on hold (`letter-cut-two-letters-one-region`, pitch and launch; the row stays open):** the two costs left unswept (a tall stroke just past the cut, the least width a letter may take) are not the cause. Five ways to see a tooth from each column's height or ink were tried; counted against the same dot put at random, none finds a peak within a unit of a tooth letter's dot more often than chance. The ink's highest points do sit one to two units to one side of the dot (beside 34 in 100 dots, against 13 by chance), but a scratch cut that keeps off the stretch between peak and dot left the 25 fault words at 31 to 33 dots off, against 32. That test took the peak as the dot's own letter's, which was not checked. Nothing in the cutter changed; the record is `docs/issues/letter-cut-dots-on-the-wrong-letter.md`.
- **2026-12-27, design pages: a wide diagram's words no longer shrink past readable on a phone (`design-page-diagrams-small-on-a-phone`, no goal):** the page builder's 560 px cap used to win over its readable-size floor, so 12 of 56 diagrams drew their words under 9.6 px, down to 5.9 px. The floor now wins and the diagram slides in its box; the phone test now checks the floor with no cap, and failed before the fix (a 1,065 px diagram drawn at 560 px). Every note-built page was rebuilt, which also brought in builder and note changes those pages had missed. Measured on all twelve diagrams drawn wider than about 930 px (the widest 1,529 px): each shows its words at 9.6 px at 390 px wide, and on a laptop at 590 to 917 px. The widest looked at on both.
- **2026-12-28, bookmarks: lifting the top corner to turn the page no longer drops a bookmark (`bookmark-corner-takes-a-page-turn`, pitch):** the owner's page comment of that day. The bookmark corner took any drag that went 36 pixels down, however far across, so a page turned by its corner dropped a bookmark instead. A corner drag that goes more across than down is now handed to the page edge and turns the page; more down still pulls out a bookmark. Tests in the edge-turn browser test (Chrome and Firefox) and the bookmark gesture unit test, both watched failing first; looked at on the dev server at the comment's window size.
- **2026-12-28, the iPad app: its own tests now move the page's bookmark corners with a finger, and run on reading-screen changes (`corner-carried-across-upright-turns-nothing` opened, launch and pitch):** four new tests in the iPad simulator pull each corner down (a bookmark drops, the page stays) and carry it across (the page turns, the pressed page holds no bookmark), upright and sideways. The sideways carry was watched failing on the code from before the corner fix. The push now runs them beside Share and Save, and a change under `apps/web/src/` starts the app's tests, not only one under `native/`. On their first run they found that upright, a corner carried across turns nothing; that test is marked as an expected failure naming its backlog row.
- **2026-12-28, turning a page: a fourth turn style, "Real page", where the leaf you lift by its edge carries the page you are turning to (`turning-leaf-shows-the-next-page`, pitch):** the owner asked how to get the next or previous page onto the page being turned. The picture of that page was already loaded and kept hidden until the leaf landed; it now rides inside the folding leaf, so its words show, tilted with the paper and the right way round, with the page's sura name, juz and page number printed where it will show them (they sit outside the picture, so the first look found them missing). Keyed and swiped turns draw the curl under this style. The flat seam stays the default. Browser test watched failing first; looked at mid-turn on the built app.
- **2026-12-28, Real page is the default turn style (owner's pick in chat, waiting-list row D36, pitch):** a device that never chose a turn style now gets Real page, and the settings list puts it first; the flat seam, the curl and the shadow stay as settings. Tests: turn-style spec (nothing chosen draws the curl on a button turn; Real page is first and ticked in the settings sheet) and edge-peel spec (nothing chosen, the leaf lifted by its edge carries page 9).
- **2026-12-28, the page count under the slider is a setting (`page-count-line-when-missing`, pitch):** the owner asked on the page whether «604 of 604 pages available» belongs in a developer menu. The info panel now offers Always (today, the default) or Only when pages are missing; hidden, the line is still what a screen reader hears for the slider. Which is the default waits on the owner (waiting-list row D34).
- **2026-12-31, the record opens on the month, with three rings a day (`calendar-looks-plain`, `calendar-of-each-days-work`, launch):** the owner's picks of 2026-12-29. One ring each for reading, review and reading with meaning, each toward a target the reader can change; a build with no commentary draws two. The same change stopped a zoomed page turn drawing the new page out of place, kept a bookmark's ribbon on the turning page, and cut the first download from 161 to 151 KB. Pull request 780.
- **2026-12-31, a card by the verse can hold its look-alikes and its buttons together (`verse-menu-where-lookalikes-are-seen` stays open for the owner's pick, waiting-list row D40):** the owner's page comment of 2026-12-28. It is a setting beside today's buttons and the drawer. Pull request 781.
- **2026-12-31, each page tool says what it does once, and the row of help under the page goes on a laptop (the first part of `layout-messages-not-a-help-row`, which stays open; no goal, the owner's page comment of 2026-12-28):** a small notice over the top bar the first time a tool is picked. The row's room stays, because without it a chosen verse's drawer covered the page's last line. Pull request 782.
- **2027-01-01, the Apple team's number is out of the checked-in files (`team-number-in-tracked-files`, closed; no goal, the owner's choice of 2026-12-29):** ten files held it, all of them notes. Builds already read it from the laptop's signing certificate. A test refuses the number in any checked-in file. The history still holds it, as expected.
- **2027-01-01, the design pages went up from main, on the owner's new standing yes (waiting-list row T16):** scanned first for keys, private ids and open security holes; all 99 pages answer.
- **2027-01-01, the design pages are looked through before each upload (no goal, the condition on the owner's standing yes, waiting-list row T16):** the upload stops if it finds a key, a mail address, a private id, the Apple team's number or the raw backlog, which lists security steps still to do. The raw backlog no longer goes up.
- **2027-01-01, every verse number sits in the printed mus'haf's own medallion, on all 604 pages (`launch-artwork-font-or-drawings`, launch):** the owner's pick of 2026-12-29 (waiting-list row D30). The 16 saved test pictures were re-taken with the owner's yes (row D41), and each was looked at beside the old one.
