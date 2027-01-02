# Goal: Hifth on the App Store for iPad, iPhone and Mac, and able to find and fix a problem within days

*The question this page answers: Is Hifth ready for the App Store, and could we run it once readers have it?*

*Written 2026-11-15, when the owner asked for a plan to harden the app before the App Store and
to be ready to hear about problems and fix them fast. Status: **current goal, beside the pitch**.
The list of all goals is [README.md](README.md).*

*Name: `app-store-launch`. Plan that serves it: `launch-readiness`
(`.claude/plans/launch-readiness.md`). What teams check before a launch, with sources:
`docs/research/app-launch/research.md`.*

### The goal

**Hifth on the App Store for iPad, iPhone and Mac, and a way to hear about a problem, find its
cause and ship a fix within days.**

Readers can sign in at launch. Crash reports come from Apple's own reports and from a report the
reader chooses to send. No outside company receives anything.

This goal runs beside the pitch goal, not instead of it. Where the two collide, the pitch build
stays private and the store build stays the public one.

### Are we on it? (checked 2026-12-21)

*Counted again 2026-12-23: 47 launch rows are open, 7 ours and 40 the owner's. The one added late that day is a fault in what already ships: the letter cut puts two letters in one region in some words, and the word tool draws those regions (`letter-cut-two-letters-one-region`). The paragraph below is the 2026-12-21 check.*

Not yet, but the biggest lock may be opening. 49 launch rows are open (26 ours, 23 the
owner's; ten of them are sign-in rows tagged on 2026-12-21, not new work; six are gaps in the
built sign-in found on 2026-12-22 by its design page, with three more fixed the same day; and
three are gaps in the apps found the same day by their design page, with three more fixed; and
one is a gap in links and sharing found that day by their design page, with two more fixed).
None of the seven stops the first upload: sign-in is switched off in it. hifth.app is live, so the support page, the citations page, the off-switch's file and
the file that tells Apple which links open the app are online. The "same root" panel has been
off since 2026-12-15, so the word-root data that locks the upload no longer ships; three new
rows check what else in the store build comes from that data, remove it, and put the choice to
the owner (`docs/design/release-blockers.md`). The release command was last run clean on
2026-11-29, over the 14-day target. The ranked list across all three goals is on the loop page
(`.claude/loop/goals.md`). The paragraph below is the 2026-11-19 reading, kept for its four
facts.

On 2026-11-19: 19 launch rows were open (`make issues LAUNCH=1`). The App Store is still recorded as "not a target", and the
upload is locked until two rights holders say yes in writing. Everything else goes ahead meanwhile.

Four facts shape the order:

- **Every fix is a new build through Apple's review**, because the web part is packed inside the
  app. So the off-switch and the release command matter more than they would on a website.
- **Two answers take weeks**, and everything else is days: the rights holders' replies, and
  sign-in (about three weeks of work; the owner made its three choices by 2026-11-18). These two set the
  launch date, so they are asked for first, and the rest is built while they wait.
- **The first download is nearly full**: 159.2 of its 161 KB, and the app as a whole 219.7 of
  its 220 KB (2026-11-19, after the line telling a hafiz a verse link went nowhere, ㊽, used the
  room the account words' move, ⑳ on the sign-in page, made). The app's log, the off-switch and
  the "new version ready" prompt must still load after the page is up. The whole app has 0.3 KB
  left, so the next addition to it needs a trim first (the optimizing-performance skill's list).
- **Some checks need a device and a person** (the screen-reader walk, the new layout on the
  iPad). They go on the by-hand checklist and are done in batches, never one at a time.

### How to use this page

- Before picking launch work, ask: does it close a launch blocker, or make a measure above
  better? If not, it waits.
- Take the next item in "What comes next". When it is blocked, work around it (a draft, a build
  behind a switch that is off, the fallback, the half that needs no answer), write the block in
  "Blockers, Open" and its backlog row, and move on. Ask the owner only when every line of
  work is blocked, in one list, except a block on weeks of work, which is named early.
- Update "The current numbers", "What is left" and "Where the work stands" on every pass.
- When a piece of work is finished, add it to "Done" in the same turn, with the date, and take it
  out of "Open"; a new piece the work turns up goes under "Open".
- When the app is out and the measures hold for a month, mark this goal **done** at the top and
  in the README.

# Tasks

## Done

Built so far, with dates where they were written down:

- **2026-12-31:** every verse number sits in the printed mus'haf's own pale green medallion
  (`launch-artwork-font-or-drawings`), the owner's pick of 2026-12-29, on all 604 pages. In the same
  copy, words that our shrinking step had moved are back where the print has them
  (`page-copy-moves-words`): on seven pages laid over the Complex's drawings, under 1 part in 100 of
  the ink is off its place, where 23 to 56 parts were. The test pictures that show it wait for the
  owner's look before they are re-taken.
- **2026-12-31:** the record opens on the month, drawn as three rings a day for reading, review and
  meaning, each toward a target the reader can change (`calendar-looks-plain`,
  `calendar-of-each-days-work`, the owner's picks of 2026-12-29). The store build draws two: it has
  no commentary to open.
- **2026-12-29:** both bookmark corners no longer blink on a page turn
  (`turn-hides-bookmark-corners`, seen by the owner that day): the turn's pictures carry a copy of
  the corner, and a page that has just arrived takes its corner's height from the facing page.
- **2026-12-28:** the iPad app's own tests now move the page's bookmark corners with a finger,
  upright and sideways, checking what each move does and what it must not do
  (`native/HifthUITests/GestureTests.swift`). The push runs them, and a change to the reading
  screen's code now starts the app's tests too. Their first run found one fault, recorded as
  `corner-carried-across-upright-turns-nothing`.
- **2026-12-23:** what replaces the invite code when sign-in opens to everyone has been read up on
  and is on a page for the owner's pick (`sign-in-limit-when-open-to-everyone`,
  `docs/design/sign-in-limit.md`, waiting-list row D31, decision row `sign-in-limit-when-open`).
  Two researchers working apart and a checker (`docs/research/sign-in-limit-consolidated.md`): a
  third way needs neither the paid plan nor Apple's app check, which cannot be the only door.
  Two rows opened: the build that follows the pick, and a missing look at Cloudflare's limit rule.
- **2026-12-23:** the page for the verse-number marker pick is built (`launch-artwork-font-or-drawings`,
  `docs/design/verse-number-marker.md`): the real app on page 7 at phone and iPad size with today's
  ring, the Complex's medallion and our plain ring, under the highlight and beside the look-alike
  comparison. The pick is the owner's (waiting-list row D30, decision row `verse-number-marker`).
- **2026-12-21:** the owner chose to release without the "same root" panel and the tajweed
  colours, and to add each back in an update (`store-upload-licence-choice`, answered). The work
  it frees is one new row (`store-release-without-the-two`).
- **2026-12-21:** one unsteady test led to a real fault, now fixed with its test: tools hidden at
  the window's edge in full screen missed a pointer already resting there
  (`edge-tools-miss-a-resting-pointer`). Three more tests each needed a second try once in the
  last 20 pushes and did not fail alone; they are one backlog row
  (`three-checks-needed-a-second-try-once`). Neither counts as a launch blocker.
- **2026-12-21:** the store build is shown to hold nothing made from the licensed word data but
  the root lists it leaves out. One switch stops every reader of that file; the data folders
  rebuild the same with it on (`make etl-check` before every push, `make etl-check-slow` before
  a release); the sources check refuses a new folder that no locked rebuild covers
  (`store-build-licensed-data-inventory`, `lookalikes-without-licensed-data`). The licence
  choice is drawn for the owner (`store-upload-licence-choice`).
- **2026-12-21:** a fresh copy of the repository can remake the mark places' large measured input:
  `make mark-rows` measures every mark in the book (about half an hour, in six parts side by side) and fails unless the result
  is the pinned one (`mark-rows-whole-book-command`). A whole-book run gave the pinned fingerprint,
  and the mark places rebuilt from it are byte for byte the committed ones. Also that day: an older
  row about the archive build was read against the release command, found built, and closed with a
  test on Apple's encryption answer (`testflight-archive-builds`).
- **2026-12-21:** counted again and ranked with the other two goals (`docs/design/release-blockers.md`;
  the list is on the loop page). The first-upload blockers moved to Addressed, the database
  logins item now names only the owner's half, and three rows were opened for a store build
  with none of the licensed word-root data.

- **2026-12-15:** the "same root" panel and its root files are out of every build, the store
  builds included, until our own root table is ready (owner's call; `roots-panel-back-on`). The
  store build then ships no corpus bytes; whether the word-root corpus email still holds up the
  upload is for the licence reader.

- a store build can never be the private build;
- the privacy file;
- the version command;
- a real archive of the store build, and the export and upload take only an archive that
  command made, and Apple's own check of it, passed on 2026-11-17 (the owner said yes to the
  check the same day, ㊷; the upload still waits on the licence);
- the outside-links test;
- sound with the silent switch on;
- the review notes, with a no-connection first launch;
- the error screen and "Report a problem";
- sign-in, built on the laptop and switched off (2026-11-18 and 19): Apple's sheet in the app,
  hifth.app's server code, staying signed in, delete my account, the invite code, the limit on
  tries, the account section, and the button that keeps a copy of a reader's marks on hifth.app.
  What is left of it is on the owner's side (the waiting list below) or needs the owner's iPad;
- the push names every browser test that passed only on its second try (㉕);
- backups of readers' data: a restore practised on made-up rows (㉘, 2026-11-19), then daily locked copies on the laptop and in iCloud, kept 30 days, the first real one unlocked and checked (2026-12-09);
- sign-in merged to main, everything still switched off (pull request #655, 2026-11-27);
- developers' keys for one shared account, dev@hifth.app, on the server side, switched off
  until the owner sets them (sign-in ㉓, 2026-12-01).
- the box in the app to type a developer's key into, shown in the store copy only when the
  launch file names it (sign-in ㉓, 2026-12-02); the try on a device waits on the owner's keys.
- proper row-level security researched by two agents on their own and checked against the sources by a third; the design recommends one narrow database login per laptop tool and a two-reader test per accounts table (2026-12-01, `docs/design/database-row-security.md`).
- proper row-level security built (pull request #672, 2026-12-01): the secret key reaches nothing of ours, every table holds its owner to its row rules, one narrow database login per laptop tool, and a check that every website statement on a reader's rows names that reader, with a two-reader test per reader table. Turning the logins on is the owner's (Blockers, Open, item 14).
- the database tried from outside with the public key, the way a visitor's browser would, on every commit and push that touches the database, and against the live door by the live check; the live check also holds each tool login to its written list of rights (pull request #677, 2026-12-02).
- the four tool logins turned on with their own passwords, saved encrypted and never shown; each connects, and the live check finds each holds exactly its written rights (2026-12-03).
- every access test written up in one page: what each catches, when it runs and what is still open (2026-12-03, `docs/design/access-testing.md`).
- the live access check built to run once a day on the laptop, read-only, with a Mac notice that says "found something" and "could not run" in different words (2026-12-03, `make live-check`); it is switched on (2026-12-05): the live door passes since the owner saved the Data API settings again, and on the owner's call the check runs from the session-start hook, never a scheduled job. A session opening with no check in the last day starts one in the background, and a check that found something or could not run is put to the owner when the next session opens. The store checks now also work outside Claude: they ask the Supabase tool for its data outright, which it only gave unasked when an agent ran it.

(Done 2026-11-18: the Sign in with Apple key file, and the accounts database made on hifth.app's
Cloudflare, its tables in place and empty.)

(Answered 2026-11-18: the three sign-in choices. A reader's marks follow them; accounts are kept
by our own small code on hifth.app's Cloudflare with its free database; the copy on our server is
not locked at first.)

(Answered 2026-11-17: Apple may check the exported app before the licence is answered, ㊷; the
site publishes from this laptop, not from GitHub; the Mac store archive and its certificate
may be made.)
- the iPad app beside another app, looked at in the simulator on iPadOS 18.5 and 17.4 and on an iPad set to Arabic (2026-12-23, the apps design page, question ⑩): nothing wrong in the top bar; three faults found on the way and fixed with tests (the heading of settings as a page under the window buttons, the settings gear drawn as an emoji, a pale square behind the page slider's handle). Simulator only; no build has gone to Apple.
- a shared link carries none of the reader's record, held by a test (2026-12-23, the links design page, question ④): a browser test reads the share sheet's two links, Copy on a verse, Copy and Share for a held page number, surah name and juz number, and the address bar, with nothing kept and again with a bookmark, a note and a mistake mark on the page; seen failing first. The record of what was opened is never empty when a link is read, so for it the test shows only that a link carries none of it. The link-key check now names a key the app reads and ignores. The store listing's privacy answer leans on this.
- a test presses Share and Save in the iPad app (2026-12-23, the apps design page, question ⑫): two click-through tests in the simulator find Apple's share window with the hifth.app caption and Apple's save window with the bookmarks file's name; both seen failing first; a push that changes the app's code runs them on this branch's public web build (71 seconds with the app's own tests). The store build only, simulator only; a push that changes only the page's code does not run them.

## Open

### What is left, by line of work

Seven lines of work run side by side. Every open launch row is named in this table; `node
.claude/skills/issues/scripts/goal-names-every-row.mjs` lists any that are not, and the loop runs
it on every count. When one is blocked, the loop works around the block or moves
to another line. It asks the owner only when every line is blocked (the rule in "How to use this
page" below). Backlog row names are in brackets.

| Line of work | Open | Free to build now | Blocked, and the way around it meanwhile |
|---|---|---|---|
| **Hearing about problems** | 2 | Nothing (checked 2026-11-19). (Readers' crashes, `launch-readers-crashes`, are built; the row closes when a crash forced on a test device shows, which needs the first test build. The app's log, `launch-logging`, store reviews, `launch-store-feedback`, store numbers, `launch-store-numbers`, and the second key on the release page, `launch-keys-on-release-page`, are done; the numbers wait on the owner saving the vendor number.) | (The support page, `launch-support-page`, is built and checked: it goes live with hifth.app's first upload.) Whether a "Report a problem" sent from the app reaches the support folder (`launch-support-mail-arrives`) waits on the owner sending one from the simulator (waiting list, item 6). |
| **Shipping a fix fast** | 1 | Nothing (checked 2026-11-19). (The release command, `launch-release-command`, the off-switch, `launch-remote-switch`, and the "new version ready" prompt, `launch-browser-new-version`, are done 2026-11-17; reporting tests that pass only on a second try, `launch-retry-tests-hidden`, 2026-11-19.) | The site's undo (`launch-site-undo`) is built; its drill waits on hifth.app's first upload. The off-switch's file goes online with that upload; until then it is tested against a local copy. |
| **The licence** | 8 | Nothing (checked 2026-11-19). (The citations page, `launch-citations-page`, is built and checked: it goes live with hifth.app's first upload. Reading the page artwork's terms, `launch-page-artwork-terms`, and the recitation audio's terms, `launch-recitation-audio-terms`, are done, 2026-11-17. The verse-number rings, `launch-artwork-font-or-drawings`, are settled: the owner picked the printed medallion on 2026-12-29 and it is on every page since 2026-12-31.) | The two permissions (`launch-corpus-permission`, `launch-tajweed-permission`) wait on the owner's emails. Fallback if no answer by the date: fetch that data from hifth.app after install, or build with `NO_TAJWEED=1` to leave the tajweed colours off (built 2026-11-20). The upload rows (`gpl-and-the-app-store`, `app-store-not-a-target`) close when the answers do. The recitation (`launch-recitation-permission`) waits on the owner's third email, to Quran.com; it does not hold up the upload, since the store build leaves recitation out. Whether hifth.app/read keeps streaming it meanwhile (`launch-website-recitation`), is the owner's call (waiting list). The tajweed colours stay in the store build with a fallback switch (`launch-tajweed-in-store`, answered 2026-11-20). One table on this laptop that shows each email to send and whether it was sent (`email-outbox-icloud`, asked 2026-12-22) waits on the owner's pick of how to send from iCloud Mail (waiting-list row D23); meanwhile the four drafts are on the design site. |
| **What Apple requires** | 4 | The machine half of the screen-reader walk (`launch-screen-reader-walk`) is done: Apple's accessibility check passes on the iPad and the iPhone, and axe covers the page, a chosen verse, the look-alikes list, the record, the shelf, the tips and the info panel, in Arabic and English, on the phone browsers (2026-11-19). Left: axe on the bookmark, note and mistake screens and the computer layout (`a11y-axe-remaining-screens`), and a rough build of the larger-text options (`a11y-larger-text`). Its by-hand listen stays on the by-hand list. (The iPad and iPhone permissions file and the hifth.app file that tells Apple which links open the app, `launch-ios-entitlements`, are built and checked; the site's file goes live with hifth.app's first upload, then a link is tried on the iPad from the by-hand list.) (The archive, the export and Apple's check, `launch-archive-upload`, are done. The Mac sandbox, `launch-mac-sandbox`, is done on this laptop: built, checked by the release check and walked.) | The Mac store archive and its installer package are built and checked (`make app-archive-mac`, `make app-export-mac`, owner's yes 2026-11-17). Apple's check of the Mac package waits on the owner adding the Mac to the app's store record (waiting list, item 7), and its upload on the licence. So do Sign in with Apple and hifth.app links on the Mac (`launch-mac-links-and-sign-in`, the Mac half of ⑨), since Apple turns both on per device. The screen-reader walk (`launch-screen-reader-walk`): the parts a person must do go on the by-hand list. Checking the Mac app needs the keyboard test permission, or a run while the owner is away. |
| **Listing** | 1 | Nothing (checked 2026-11-20): the Arabic listing (`launch-store-answers`) is drafted and held to Apple's limits by `make app-store-listing`; a native reader's read and the Arabic store name are the owner's (waiting list, item 13). (The store pictures are done: `make app-store-shots`, 2026-11-17; since 2026-11-19 the phone and tablet pictures show the clock and battery, ㊹.) (The English listing, the privacy, age and export answers and the category are drafted and checked by `make app-store-listing`.) | The EU trader answer, the price and the copyright line are the owner's (waiting list). The content-rights answer waits on the permissions, the same lock as the upload. |
| **Accounts** | 8 | (Backups, `launch-backups`, are built and the restore practised on made-up rows, 2026-11-19; the first real copies were made 2026-12-08, and the owner chose daily, locked, kept 30 days, on the laptop and in iCloud, built the same day; the key was made and the first daily copy reached iCloud and unlocked on 2026-12-09.) (The privacy policy for what the app keeps today, `launch-app-privacy-policy`, and the info panel's links to it and the support page, `launch-support-links-in-app`, are done.) **Found 2026-12-22 by the accounts design page ([the page](../../docs/design/accounts-and-marks.md)), free to build:** a reader with a copy is told none is kept once the copy is switched off again (`account-says-no-copy-after-copy-switched-off`, closed 2026-12-22: the section names a copy still there and offers to delete it); a second device still says signed in after the account is deleted (`second-device-still-says-signed-in-after-delete`, closed 2026-12-22: the section asks hifth.app each time it is drawn, and a refused sign-in shows signed out); the server's switch, turned off, would block deleting (`server-switch-off-blocks-deleting`, closed 2026-12-22: a reader who signed in before still gets through the deleting addresses); the apps' privacy file once sign-in is on (`privacy-file-when-sign-in-is-on`, closed 2026-12-22: the upload refuses the switch while the file lists nothing collected). | Sign-in (`launch-sign-in`) and deleting an account (`launch-account-deletion`) are built on the laptop and switched off (2026-11-18 and 19), tested with stand-ins for Apple, the app and the server. The key file and the real database were done 2026-11-18. What is left is the owner's: hifth.app's upload with sign-in switched on, Apple's notice address, the invite codes, the privacy draft's questions, the yes for the marks table (㉑), then one sitting with the iPad (⑭). Developers' keys for the shared dev@hifth.app account are built on the server (㉓, 2026-12-01) and the box to type one into the app on 2026-12-02 (`launch-dev-key-in-app`); the try on a device waits on the owner's keys. Proper row-level security (`database-row-security`): researched and designed 2026-12-01 ([the design](../../docs/design/database-row-security.md)); the owner chose B, one narrow login per tool, on 2026-12-01, and it is built on the branch `row-security` (the secret key closed off, every table holding its owner to its rules, the wide catalogue check, one login per laptop tool). Its check that every reader-account statement names its reader lands with it, before the first tester signs in. What is left is the owner's (Blockers, Open, item 14). The database's access tests now run on every push that touches the database (2026-12-02); since that day the live check also compares what each tool login can reach with its written list (`live-tool-login-rights-unchecked`, done in #677), and every access test is written up in one page ([access testing](../../docs/design/access-testing.md)). The live push was done 2026-12-03 and the four tool logins were turned on that day, but the live web door still loads its old settings: a restart did not fix it, so the owner saves the Data API settings again in the Supabase dashboard, and if that fails it goes to Supabase support with a note ready in the write-up (`notify-list-data-door`); running the live check on a schedule (`live-check-not-scheduled`) waits on that. A key box on hifth.app's own pages (`launch-dev-key-on-site`) waits on the app's box being tried on a device. (The account words now load only with the account section, ⑳, 2026-11-19, which made room at start-up.) Sign-in's own rows, tagged for the launch on 2026-12-21. Ours: `sign-in-same-account`, `sign-in-page-waits`, `sign-in-web-before-store`, `sign-in-session-length-and-clean-up` (waits on the owner's choice of renew on use or a fixed 60 days), `sign-in-start-writes-nothing` (the build that follows the owner's pick of what replaces the invite code; waits on that pick, waiting-list row D31). The owner's: `cloudflare-limit-rule-no-read-back` (the read-only look at Cloudflare's limit rules is built, 2026-12-23; Cloudflare refused the saved key for it, so it waits on the key getting that read, waiting-list row T14), `sign-in-limit-when-open-to-everyone` (the pick itself, on its own page since 2026-12-23), `sign-in-apple-notice-and-tickets-table`, `sign-in-invite-codes-made-and-set`, `sign-in-stays-signed-in-on-devices`, `sign-in-apple-logo-artwork`, `marks-copies-table-on-real-database`. **Found the same day, the owner's picks:** the delete words leave out the 30-day backups (`delete-words-leave-out-backups`); the launch-file check refuses the copy's name (`launch-file-check-refuses-the-copy`); Apple's cut-off keeps the copy of the marks (`apple-cut-off-keeps-the-copy`). |
| **A store build with none of the licensed word-root data** (added 2026-12-21) | 3 | Nothing: the list is made and held by a check (`store-build-licensed-data-inventory`, `lookalikes-without-licensed-data`, both closed 2026-12-21). The mark places' large measured input can now be remade for the whole book from a fresh copy with one command (`mark-rows-whole-book-command`, closed 2026-12-21). Our own root table (`own-root-table`) is built as far as it goes without a person. | The owner chose on 2026-12-21 to release without the two (`store-upload-licence-choice`, answered). Ours now: the upload lock reads that choice and the built copy, and the store notes say where the colours are (`store-release-without-the-two`). The owner's: the 88-word check (`root-sample-blind-check`) and the root review. |
| **The release command** (added 2026-12-21) | 2 | Nothing: the archive step still runs. | Signing for the store and Apple's check wait on the owner's look in Xcode and a yes to new certificates (`store-certificates-missing`). The upload step itself is not built (`testflight-upload-step`, an older row tagged 2026-12-21); it is ours once the licence choice is made and the certificates are back. |
| **How the page feels in a reader's hand** (added 2026-12-28, after the owner found two gestures sharing one corner) | 1 | The upright corner turn (`corner-carried-across-upright-turns-nothing`) was fixed 2026-12-29, and so were the corners that blinked on every turn (`turn-hides-bookmark-corners`), and with it the grey tap square over every pressed button (`grey-tap-square-over-pressed-buttons`, found in the same test's recording). Zoomed in, an arrow turn drew the incoming page out of its place for three frames (`zoomed-arrow-turn-page-stands-off`), and a bookmark's ribbon popped in only as the turn landed (`turn-pictures-leave-off-ribbons`); both found 2026-12-29 and fixed 2026-12-31. The info panel's words no longer load before the first page (`info-panel-words-load-at-start`, 2026-12-31): the first download fell about 10 KB, to 151.1. On an upright iPad the look-alike button flashed at the top of the page, then jumped into the verse bar (`lookalike-button-jumps-upright`, found and fixed 2026-12-30). One page now says which build carries which feature, and each finished build is checked for any trace of what it leaves out (`builds-name-their-features`, the owner's ask of 2026-12-29, fixed 2026-12-31). Open, three small points from a review (`review-smalls-of-dec-31`). The upright pull-down test that failed one run in four (`ipad-upright-pull-test-fails-one-run-in-four`, added 2026-12-28; cause not checked). When the iPad simulator stays upright, the push now restarts it once and runs the corner tests again, never under another session's tests (`push-restarts-a-stuck-simulator`, fixed 2026-12-28). Since 2026-12-28 the iPad app's own corner tests (pulled down, carried across, upright and sideways) run with every push that changes the reading screen, so a fault like this one is seen in the app, not only in the browsers. Before any upload to Apple: one "read like a reader" sitting on the real iPad, twenty minutes of reading and turning every way there is, upright and on its side, with no checklist in hand; each snag becomes a backlog row and a test (why: `docs/issues/store-prep-missed-faults-a-reader-meets.md`). | Nothing blocks it. |
| **Skills and the loop** (no backlog rows; the plan's skills table) | the plan's skill rows, 0 notes (2026-11-29) | All of it, and it splits well across helper agents (the loop prompt's section 3): new session notes in `docs/retros/` as they come, and the plan's open skill rows (`operate-app`, store steps in `app-setup`, the launch checks in `manual-testing`, readers' crashes in `crash-logs`, the rest of `release-app`, every skill's first line) | Nothing blocked |

### What comes next, in order

Reordered 2026-11-17 after the first walk as Apple's reviewer: what can get the app turned down
comes before what matters once readers have it, since a turned-down build costs a week.

1. **What the reviewer would trip on:** all found so far are fixed (the reviewer walk ㉟, the
   first-open ribbon ㊳, the walk tools' settings in the store copy ㊱, and the English top bar
   at 320 px ㊶). The next reviewer walk looks again.
2. **Apple's settings:** the iPad and iPhone permissions file. (The archive up to the lock,
   with Apple's own check passing, is done, and so are the Mac sandbox and the Mac store archive
   and package; Apple's check of the Mac package waits on "Add the Mac to the app's store record" under Blockers, Open.)
3. **What Apple asks to link to:** the support page, the app's privacy policy, the info panel's
   links to both, the English store answers and the screenshots at Apple's sizes (㉛) are done;
   what is left there is the owner's answers.
4. **The licence line:** the citations page and the two terms readings.
5. **The fast-fix line:** the release command, the site's undo, the retry report, then the
   off-switch and the prompt, each loaded after the page is up.
6. **Hearing about problems:** the app's log and readers' crashes. (The sources in English ㊴
   are fixed, and so are store reviews, store numbers and the release page on the new key.)
7. **Accounts:** sign-in is built and switched off (2026-11-19); the rest waits on the owner's
   steps and an iPad sitting. The account words now load only when the account section opens
   (⑳, done 2026-11-19), which freed room at start-up, and the line telling a hafiz a verse
   link went nowhere used it (㊽, done 2026-11-19).
8. **Test flight** with a few named readers, then **upload and release** once the permissions
   are in writing.

The plan has the detail of each step. Items 2 to 6 are built as far as they go without the
owner (checked 2026-11-19); "Where the work stands" names the next free item.

### Where the work stands (2026-11-29)

- **Loop pass, 2026-11-29:** worktree `../hifth-auth`, branch `launch-next` (not pushed; it
  rides on the next feature). The three oldest session notes (loop passes 10 to 12, Nov 20) were
  folded into `testing`, `optimizing-performance` (its trims checklist), `validate`, `record-demo`
  and `decide`; a second pass folded the last seven (passes 5 to 9 and 13, and the front-page goal note), so none are left. The loop page's start step no longer names the merged sign-in
  branch. Every other launch line still waits on the owner.
- **Fifth loop pass (2026-11-20):** the fixed larger-text build was walked on the iPhone SE
  simulator. The verse was still covered there: Safari's bars leave the page about 500 px and it
  shows the install banner, which the test browsers never did. Now the banner waits while a
  grown verse drawer is open on a phone, and the drawer grows only as far as the room allows; a
  test at 375 by 500 with the banner went red first, and the simulator shows the whole verse in
  English and Arabic. Next for larger text: open the decision. The Nov 13 front-page merge note
  was folded into `testing`.
- **Tenth loop pass (2026-11-20):** main was merged in. The larger-text trim was measured again: the switch now costs 1.0 KB, and the three cheap places to cut were already lean, so the trim is a pass of its own (the word-list compiler doing the digits).
- **Thirteenth loop pass (2026-11-20):** every launch line but skills waits on the owner, so the loop built the missing `operate-app` skill: one map for the regular look after launch (crashes, reviews, downloads, the live site, the readers' data copy) and for what to do when something breaks, handing each step to the skill that owns it, with a test that fails if it names a command or skill that is not there. Two helpers folded the twelve oldest session notes into skills. Launch blockers unchanged at 21.
- **Twelfth loop pass (2026-11-20):** the faint tajweed marks in the mistake picker turned out to be four of seven, not only madd; that is now an open decision with pictures (tajweed-mark-contrast, recommended: a darker shade of each faint colour in the picker only). Launch blockers unchanged at 21.
- **Eleventh loop pass (2026-11-20):** the word-list idea saved only ~0.3 KB, so no trim was in sight. A fresh start-up timing run (2106 ms as built, 2406 ms with 50 KB added) still showed ~50 KB of room, so the size limit went from 220 to 225 KB and the larger-text switch now fits with 4.2 KB spare. Its choice still waits on the owner.
- **Seventh loop pass (2026-11-20):** larger text waits on the owner's choice, so the loop took
  the Arabic store listing: name, subtitle, keywords, promotion and description, drafted with
  the app's own Arabic words, and the listing check now holds each Arabic box to Apple's limits
  (five tests went red first, including a keyword that repeats a subtitle word under different
  vowel marks). A native reader's read and the Arabic store name went on the waiting list.
- **Sixth loop pass (2026-11-20):** the three larger-text ways were photographed on the iPhone
  SE simulator, and the decision is open for the owner (docs/design/larger-text-options.md,
  recommended: follow the phone, with our own size kept as a setting). The pictures found the
  Same roots count dropping under its icon in a drawer grown twice over; fixed, with a test that
  went red first. The Nov 13 walk-capture note was folded into `testing`, `issues` and `walk-app`.
- **Fourth loop pass (2026-11-20):** both larger-text faults the iPhone showed are fixed, each
  with a browser test that went red first: the grown top bar on a small phone hides the tagline
  and the mus'haf name, so the info button stays on screen, and the verse drawer now tells the
  page its top when grown, so the chosen verse stays above it. Next for larger text: walk the
  fixed build on the SE simulator (follow-the-phone at 2 times included), then open the decision.
  The Nov 13 feature-check note was folded into `walk-app`.
- **Third loop pass (2026-11-20):** larger text was looked at on the iPhone SE simulator at its
  largest size, in English and Arabic. At first only the boxes grew; the words stayed the same,
  because the app's "keep text at 100%" rule held inside the grown parts on iPhone Safari (the
  test browsers do not show it). Fixed with one line. With the words growing, the info button is
  pushed off the top bar and the verse drawer covers the chosen verse; both come before the
  decision (`docs/issues/text-grow-words-did-not-grow.md`). Axe now scans the bookmark drawer,
  the verse tools, the account section, the computer layout, the note box and the mistake
  picker: all clean except the madd colour mark in the mistake picker (about 3.9 to 1 where 4.5
  is asked), which needs a darker madd colour everywhere and so waits on the owner. The two
  Nov 13 session notes were folded into five skills.
- **Second loop pass (2026-11-19, late):** larger text (㊾) has a rough build of its three
  ways (follow the phone everywhere, only in panels, or a size of our own), in a separate build
  only: `make text-grow-serve`, then a link with `?grow=phone`, `?grow=panels` or
  `?grow=own&size=1.5`. It taught one thing already: past 1.25 times, the top bar no longer fits
  an iPhone SE, so the top bar stops there. It is kept out of the ordinary app because the app
  had 0.3 KB of room and the switch costs 0.6 KB (`text-grow-needs-a-trim`). Next: look at each
  way on the SE simulator at its largest size, in Arabic too, then open the decision. The size
  warning also stopped reporting the main folder's old 210 KB limit.

- **Now:** worktree `../hifth-auth`, branch `next-after-sign-in`. Pull request #655 merged on
  2026-11-27 (main f9857cc8; the publish job passed). It carried sign-in steps 10 to 21, the
  backups (㉘), the size trim, the account words loading only with the account section (⑳), the
  line for a link that goes nowhere (㊽) and the no-tajweed store switch (㊲). It had been kept a
  draft until the owner had seen sign-in; it merged under the standing merge approval with
  everything still off (the server says "not on yet" until `SIGN_IN=on`, and the store apps
  show no button until the launch file lists it), so the owner's look now happens on the
  switched-on server (task d in the deploy-site skill's step 5), not on the pull request.
- **Done since:** the machine half of the screen-reader walk (⑯) is finished. Apple's
  accessibility check passes on the iPad and on the iPhone 17 simulator (`make app-test
  ONLY=AccessibilityAuditTests`, with `IPAD="iPhone 17"` for the phone; 2026-11-19, no code change
  needed on the phone). Axe now looks at the main screens a reader opens by link or from the page: the page, a chosen verse, the
  look-alikes list, the record, the saved-offline shelf, the tips, the info panel, and the page and
  info panel in English, with a planted nameless button proving the check still catches a fault
  (commit 3db0c0c9). The research comparison found nothing new: every line is done or has a row.
- **Next item:** for readers, larger text (`a11y-larger-text`): the bars, buttons and panels
  ignore the phone's text size. The three ways are built and photographed since 2026-11-20
  (`docs/design/larger-text-options.md`); what is left is the owner's pick. (The
  axe scan of the remaining screens is on main since November; its row, `a11y-axe-remaining-screens`, waits only on the owner's choice of the faint tajweed mark's colour.) Then the skill gaps, as helper batches (the loop prompt's section 3): the session
  notes in `docs/retros/` not yet folded into skills (a helper is folding the seven oldest, from
  Nov 10 to 12), and 6 open rows in the plan's skills table (the `operate-app` skill, store steps
  in `app-setup`, the launch checks in `manual-testing`, readers' crashes in `crash-logs`, the
  rest of `release-app`, every skill's first line). A free side item: `notify-list-keep-awake`,
  a daily timer so the free list database is not paused (built off; going live needs the owner).
  Only the by-hand VoiceOver listen and the larger-text choice wait on the owner. Checked
  2026-11-19: every other launch row is fixed or waits on the owner. ⑫ on the sign-in page (renew
  on use or a fixed 60 days) is the owner's choice, written up with its options on that page and
  tied to ㉑. The Arabic listing waits on the English wording being settled.
- **The loop is running** (from 2026-11-19), from the prompt in
  `.claude/loop-prompts/operational-readiness.md`, pacing itself between passes.

Older notes, kept for what they say about how things work:

- (2026-11-17) Worktree `../hifth-auth`, branch `mac-store-archive`, intent `launch-mac-sandbox`. It holds
  the Mac store archive and package commands (`make app-archive-mac`, `make app-export-mac`),
  run once from the committed tree on 2026-11-17: the receipt says all committed, and the app
  inside the package passed the store check with no problems. Its pull request merges when
  green. Apple's check of the package (`make app-store-check-mac`) waits on "Add the Mac to the app's store record" under Blockers, Open.
- Signing for the store goes through Xcode's own sign-in to the Apple account, not the store
  key (Apple refuses the key that certificate). The sign-in expires; the export then says to
  sign in again in Xcode > Settings > Accounts.
- The Mac app's saved data must never be cleared (only the `.release` copy's folder may be
  emptied), and the Mac keyboard test never runs while the owner is at the laptop.
- Done since: the citations page (②), then the support page (⑳) and the apps' privacy policy
  (㉙) on branch `support-and-privacy-pages`; all three go live with hifth.app's first upload.
  The info panel links the support and privacy pages (㊸) since branch `support-links-in-app`.
  Then ⑨ on branch `ios-permissions`: the iPad and iPhone permissions file, the app taking
  hifth.app reader links, and the site's file that tells Apple which links open the app, which
  the release writes from this laptop's signing team (the team's id becomes public in it, which
  is how Apple asks for it). That merged as pull request 646.
- Then, on branch `launch-store-feedback`: the store-feedback skill (㉜, `make app-store-reviews`),
  the store-numbers skill (㉝, `make app-store-numbers`) and the release page and setup check on
  the second key (㉞). Both skills share the signed-request code in `scripts/lib/app-store-connect.mjs`
  and keep what Apple sends in `.store/`, which git ignores. The reviews pull ran live and found
  0 reviews. The numbers need the vendor number, which waits on the owner. The `hifth-reviews`
  key's file in `~/.appstoreconnect/private_keys/` is never read or printed.
- Then, on the same branch: the English store answers (㉚) on `docs/design/store-listing.md`,
  checked by `make app-store-listing`, and both privacy pages now say the sound is asked for
  before Play and name the setting that stops it.
- The first download was at 160.1 of 161 KB earlier on 2026-11-19, after sign-in pushed it over
  and two build settings brought it back (159.2 later that day; the numbers table has today's),
  so new code loads after the page is up.

### Tools still to build

| What | Tool | Why |
|---|---|---|
| Archive, upload, review, staged release | the `release-app` skill, started 2026-11-16 with the version command | The rest of the release has no command yet |
| Reading crashes and reports; the fix-in-a-hurry path | new `operate-app` skill | Nothing covers running the app once it is out |
| The numbers kept up to date | the loop, `.claude/loop-prompts/operational-readiness.md` | A table nobody updates is worse than none |

# Blockers

## Addressed

- ~~The owner's look at a fix for the word tool~~: yes, 2027-01-01 (waiting-list row D42, backlog row
  `letter-cut-two-letters-one-region`, which stays open for its other causes). A meem hanging under a
  kaf has its own piece in the letter files of all 604 pages.
- ~~Release now without the "same root" panel and the tajweed colours, or wait for the two
  written permissions?~~ Answered 2026-12-21 by the owner: release now without the two, and add
  each back in an update (`store-upload-licence-choice`, waiting-list row D7). Not a yes to an
  upload; that stays the owner's word at the time.
- ~~Should the store build show the tajweed colours?~~ Answered 2026-11-20: kept, with the
  reader's on/off button; if the tajweed permission does not come, build with `NO_TAJWEED=1`
  (built, tested, off) (㊲).
- ~~Four answers about backing up readers' data (㉘)~~ Answered 2026-12-08: daily, on the laptop
  and in iCloud, kept 30 days, locked. The key was made 2026-12-09 with no passphrase (the owner:
  the laptop already holds the database passwords); the first daily copy reached iCloud and a real
  copy unlocked and matched the same day.

- hifth.app's first upload and its steps (2026-11-30 to 2026-12-08): the Cloudflare key, the
  database step, the secrets and the mail sender. The support page, the citations page, the
  off-switch's file and the file that tells Apple which links open the app are online; Apple
  holds the link file (2026-12-12).
- The laptop tools' own database logins, Claude's half (2026-12-05): pushed, switched on, each
  connects with exactly its written rights.

## Open

Most work freed first. The same steps, grouped with the other two goals' and ranked, are on the
loop page (`.claude/loop/goals.md`, "Yours: one batch").

1. **Switch sign-in on at hifth.app** (`SIGN_IN` and `APPLE_APP_IDS` on the live project, then
   an upload). The first half of this item, uploading hifth.app, is done (first upload
   2026-11-30, several since). As written before:
   *Upload hifth.app and switch sign-in on there* (item 4 below, plus `SIGN_IN` and
   `APPLE_APP_IDS` on the live project). Frees the first real sign-in, the iPad trials, the site's
   undo, and puts the support page and citations online. Know before it goes: the upload makes
   the Apple team id public, inside the file that tells Apple which hifth.app links open the app.
   Apple requires it there, and every app that opens links does the same; it is not a secret, but
   it is the first time it appears anywhere public.
2. **Sign-in's own small steps** (the sign-in page): register hifth.app's notice address on
   Apple's developer site (step 13); make the invite codes and set them on the site (⑯); answer
   the privacy draft's seven questions (step 19); say yes or no to adding the marks-copy table to
   the real accounts database (㉑); with it, choose whether a sign-in renews each time the marks
   copy uses it or ends 60 days after sign-in (⑫; options on the sign-in page, recommended: keep
   the 60 days for testers); then one sitting with your iPad to try it all (⑭).
3. **Send the three permission emails, and set the date after which we stop waiting.** The first
   two (the word-root corpus and the tajweed data) free the upload; the answer takes weeks, so the
   sooner they go the better. The third, to Quran.com about the recitation (㊻), brings recitation
   back to the store apps; it does not hold up the upload. All three are drafted in
   `docs/design/store-permission-emails.md`. With it: **does hifth.app/read keep streaming the
   recitation** while the answer is out, or switch it off as the store build does (㊻)?
4. ~~The hifth.app first upload steps~~: done by 2026-12-08 (the key, the database step, the
   secrets and the mail sender); see Addressed.
5. **Send one test "Report a problem" from the simulator and say whether it arrived** (㊵).
6. **Add the Mac to the app's store record.** (Your yes to the Mac store archive came
   2026-11-17; the archive and its installer package are built and checked, and the one new
   certificate, the Mac installer one, was made.) In App Store Connect, the Mac is added on the
   app's page under "Add platform". Frees Apple's check of the Mac package, the last of launch
   item ⑧.
7. **Let the terminal run the Mac app's keyboard test**, or let it run while you are away. This
   frees checking the Mac app's keys and menus; its first open and its network were checked
   without it.
8. **Whether you trade in the EU.** Apple asks, and the answer decides what contact details are
   published.
9. **Delete the 134 merged branches on GitHub, and ask GitHub Support to purge the old commits.**
   This frees no launch work, but it finishes the clean-up of the old pictures.
10. **Try the new layout on the iPad** (the switch in the info panel). This decides whether it
   becomes the default.
11. **Save the vendor number.** In App Store Connect, open Payments and Financial Reports and
   copy the number at the top left, then type `make env-set NAME=ASC_VENDOR_NUMBER` in your own
   terminal. This frees the download numbers (㉝); `make app-release-setup` then says ok.
12. **Three store answers only you can give** (㉚, at upload): whether you are an EU "trader"
   (a trader's address, phone and email show on the store page to everyone; one person with a
   free app and no sales can usually say no), the price (drafted as free), and the copyright
   line (it shows your name). The rest of the listing is drafted on the listing page. Since
   2026-11-20 it has an Arabic draft too: have a native reader read it before it goes in, and
   say whether the Arabic store name stays "Hifth" or becomes حفظ, as the app's Arabic calls it
   (that would put the same name under the icon on Arabic phones).
13. ~~Four answers about backing up readers' data~~: answered and done; see Addressed.
14. **Finish the move to one database login per laptop tool** (`database-tool-logins-owner-steps`).
   Claude's half is done: the changes are pushed, the Data API settings were saved again
   (2026-12-05), each of the four logins connects with exactly its written rights. Yours: reset
   the owner password and stop saving it, turn on two-step sign-in for the Supabase account,
   and switch off the old public and secret keys. Frees: one leaked password on the laptop can
   no longer read the waiting list.
15. **Say yes to practising the site's undo once on the live site** (`launch-site-undo`, added
   2026-12-21). It publishes twice, puts a release back and checks; the site ends on the
   release it began on. It waited on the first upload, which is done.
16. **Look in Xcode for the two App Store certificates, and say yes or no to new ones**
   (`store-certificates-missing`, found 2026-12-21). Xcode, Settings, Accounts, Manage
   Certificates: does Apple still list an Apple Distribution certificate and a Mac installer
   one? This laptop's keychain no longer holds either, so the release command stops at its
   first step. Frees signing for the store, Apple's own check and, later, the upload.

17. **Check 20 look-alike pairs against a printed mus'haf** (`check-edge-spot-audit`, waiting-list
    row T8, named here 2026-12-21). It is the one check that can say a listed pair is true. Its
    own record asks for it before a release called 1.0; whether it holds the store release is
    your call. `make validate` lists the steps; a wrong pair found becomes a fix and a test.

# Measuring Success

### What does done look like?

- **Launch-ready:** every launch row in the backlog is closed except the upload itself, and the
  upload waits only on the two written permissions.
- **Able to run it:** every other measure below is at its target, so a problem a reader
  hits can be heard about, traced and fixed within days.
- **Done:** the app is in the store on all three devices and those measures have held for a month.

### How we measure progress

| Measure | What it is | Where it lives |
|---|---|---|
| **Launch blockers open** | Backlog rows tagged for the launch that would stop an upload or a review. Goes to zero. | `make issues LAUNCH=1` (rows with `"launch": true` in `docs/issues.json`); `make goal-numbers` counts them and says when this page is behind |
| **Owner steps waiting** | Things only the owner can do (emails, sign-in choices, store forms). | The "Blockers, Open" list above |
| **Days since a restore was practised** | A backup put back into a scratch database and its rows counted. Under 30. | This page |
| **Days since the release command ran clean** | Version bump to a built, checked archive, upload still locked. Under 14. | This page |
| **Unanswered reports and reviews** | Reader reports in the support folder and store reviews with no answer. Zero. | Store reviews: `make app-store-reviews ARGS=pull` (the `store-feedback` skill). Reader reports: the `operate-app` skill's commands, once built |
| **New crashes** | Crashes from readers' devices not yet in a backlog row. Zero. | The `crash-logs` skill, once it reads readers' crashes |
| **Unsteady tests** | Tests that passed only on a second try in the last push. Zero. | The push prints them after each browser run; `make second-tries` lists the worst over the last 20 runs (the `testing` skill) |
| **Skills with a known gap** | Rows still open in the skills table in the plan. Zero. | The plan's stage 9 |

The first one is the main measure. The others say whether we could run the app once it is out.

### The current numbers

| Measure | Value | As of |
|---|---|---|
| Launch blockers open | **47** (2026-12-23, late: one opened, the letter cut's wrong regions, `letter-cut-two-letters-one-region`, a fault in what already ships and not something Apple checks; before that 46, 2026-12-23, after the sign-in limit research: two opened. The build that follows the owner's pick, `sign-in-start-writes-nothing`, and a look nothing in the repo can take today, `cloudflare-limit-rule-no-read-back`). Before that **44** (2026-12-23, after the link checks: one closed. A browser test reads every link the app hands out with and without the reader's marks on the page, and the key check names a key the app reads and ignores, `link-checks-three-holes`). Before that **45** (2026-12-23, after the Share and Save tests: one closed. Two click-through tests press Share and Save in the iPad app in the simulator and find Apple's own windows, and a push that changes the app's code runs them, `ipad-share-and-save-untested`. What it left, saving a cropped picture and two parts no test can reach, stops no upload and is not counted, `ipad-crop-save-and-two-parts-untested`). Before that **46** (2026-12-23, after the looks on other iPadOS versions: one answered, and three faults found and fixed in the same pass, so never counted open. Answered: the iPad app beside another app was looked at in the simulator on iPadOS 18.5 and 17.4, and on an iPad set to Arabic, `ipad-window-other-versions-not-looked-at`. Two rows written the same day are not counted, because neither would stop an upload or a review: the English face on iPadOS 18.5, `english-face-differs-by-ipados`, and iPadOS 27, which waits for a simulator, `ipad-window-ipados-27-not-looked-at`. Found and fixed: the window buttons sat on the heading of settings as a page, `settings-page-under-window-buttons`; the settings gear drew as a colour emoji, `gear-drawn-as-emoji`; a pale square sat behind the page slider's handle, `ipad-slider-handle-pale-square`). Before that **47** (2026-12-23, last of the day: one closed, two new. Closed: the app's own tests now also run inside the iPad app in the simulator, with seven tests of the iPad-only code, and the Mac app has a saved picture, `ipad-only-app-code-untested`. New: the four older saved pictures of the iPad and iPhone app are from October and none matches today's app, which is the owner's to look at, `app-saved-pictures-out-of-date` (waiting-list row D26); and no automatic test presses Share or Save in the iPad app, `ipad-share-and-save-untested`). Before that **46** (2026-12-23, later still: still 46, one closed and one new. Closed: in an iPad window that shares the screen, iPadOS 26's window buttons no longer sit on the top bar, `ipad-split-view-never-tried`, seen in the iPad simulator on iPadOS 26.5 in a build made as the store build is. New: the same look on iPadOS 17, 18 and 27 and on a real iPad is not done, `ipad-window-other-versions-not-looked-at`). Before that **46** (2026-12-23, later: settings no longer credit the word-root corpus in a build without the "same root" panel, `source-list-names-corpus-without-roots`, seen in the iPhone simulator in a build made as the store build is). Before that **47** (2026-12-23: one closed, one new. Closed: the Pencil's setting no longer shows in the iPhone app, `pen-layout-setting-on-iphone`, seen in both simulators. New: a build without the "same root" panel still names the word-root corpus and its licence in its list of sources, `source-list-names-corpus-without-roots`, seen while looking). Before that **47** (2026-12-22, late: still 47. `swift-tests-not-in-push-checks` closed, a push that changes the app's code now runs the app's tests; what was left of it, tests of the iPad-only code and a Mac picture, is the new row `ipad-only-app-code-untested`). Before that **47** (2026-12-22, later that day: one new row, the table of emails to send, `email-outbox-icloud`, which waits on the owner's pick; the store release does not wait on it. It was 46 earlier that day, after the three sign-in faults the accounts page found: the Account section names a copy still on hifth.app once keeping is switched off, shows signed out when hifth.app no longer knows the sign-in, and the server's switch, turned off, no longer blocks deleting: 23 ours and 23 the owner's; `account-says-no-copy-after-copy-switched-off`, `second-device-still-says-signed-in-after-delete` and `server-switch-off-blocks-deleting` closed). Before that **49** (2026-12-22, after the "same root" rows fix, with its one re-taken picture, on the owner's yes: 26 ours and 23 the owner's; `store-build-shows-same-root-rows` closed, a row counted as the owner's while it waited on their yes). Before that **50** (2026-12-22, after the answer to another app stopped carrying the hops: 26 ours and 24 the owner's; `current-answer-carries-hops` closed). Before that **51** (2026-12-22, after Copy learned to say "trail": 27 ours and 24 the owner's; `copy-link-carries-hops-unsaid` closed). Before that **52** (2026-12-22, after the apps' links moved to hifth.app: 28 ours and 24 the owner's; `apps-hand-out-old-site-links` closed). Before that **53** (2026-12-22, after the store listing fix: 29 ours and 24 the owner's; `store-listing-draft-stale-sentences` closed: the draft no longer offers recitation or says the app asks nothing of the internet, and the listing's check refuses both). Before that **54** (2026-12-22, last: 30 ours and 24 the owner's; none of the three more stops the first upload; they are gaps the links design page found: `copy-link-carries-hops-unsaid` (a link copied from a verse's menu carries the look-alike verses hopped through, and does not say so), `current-answer-carries-hops` (another app that asks where Hifth is gets them too) and `link-checks-three-holes` (no test proves a link carries none of the reader's marks). Before that **51** (2026-12-22, later still: 27 ours and 24 the owner's; the five more are gaps the apps design page found: `apps-hand-out-old-site-links` (a verse shared from the app carries the old website's address; change it before the first upload), `store-listing-draft-stale-sentences`, `swift-tests-not-in-push-checks`, `pen-layout-setting-on-iphone`, `ipad-split-view-never-tried`; a sixth, `privacy-file-leaves-out-saved-settings`, would have had an upload bounced and was fixed the same day; and `privacy-file-when-sign-in-is-on` was closed: the upload refuses to switch sign-in on while the apps' privacy file lists nothing collected). Before that **47** (2026-12-22, later: 23 ours and 24 the owner's; none of the new ones stops the first upload, since sign-in is off in it; the seven more are gaps the accounts design page found in the built, switched-off sign-in, each a sentence or a step a store reader would meet once it is on: `account-says-no-copy-after-copy-switched-off`, `delete-words-leave-out-backups`, `second-device-still-says-signed-in-after-delete`, `launch-file-check-refuses-the-copy`, `server-switch-off-blocks-deleting`, `apple-cut-off-keeps-the-copy`, `privacy-file-when-sign-in-is-on`; a ninth, `sign-in-on-leaves-two-app-sentences-untrue` (the info panel's "No account, no server" line), was fixed the same day; an eighth, `switch-on-leaves-three-sentences-untrue`, was found and fixed the same day: the upload refuses to switch sign-in on while the privacy page says there are no accounts). Before that **40** (2026-12-22: 19 ours and 21 the owner's; the one more is a fault found 2026-12-21, a build without the "same root" panel still lists that panel's rows for a passage, `store-build-shows-same-root-rows`; its fix is written and waits on the owner's yes to re-take one saved comparison picture). Before that **39** (2026-12-21, late: 19 ours and 20 the owner's; the one more is the by-hand check of 20 look-alike pairs, an old row named for the launch today, not new work. Before that 38, 19 and 19, since the larger-text row waits on the owner's pick). The lock, the build without the two features and the release command are built and tested, so `store-release-without-the-two` now waits on the owner's yes to the upload. Earlier that night 21 and 17: the owner answered the licence choice, and the work it freed was that one new row. Earlier that day **38** (20 ours and 18 the owner's). One closed (the mark places' measured input can be remade, `mark-rows-whole-book-command`) and one older row was tagged (`testflight-upload-step`: the upload step is not built, and nothing else counted it). Before that **38** (20 ours and 18 the owner's). Nothing new broke: ten sign-in rows that were always on the launch's path, and named on this page in words, were tagged for it, so the count now sees them. Before the tagging **28** (15 ours and 13 the owner's, after one more was found the same evening, the mark places' measured input). Before that **27** (after two closed the same day: the list of what a store build takes from the licensed word data, and the look-alike links without it): 14 ours and 13 the owner's. Earlier that day **29**: 16 ours and 13 the owner's. Up from 20 because rows were added, not because work slipped: the root table's three rows, two developer-key rows, three rows for a store build with none of the licensed word-root data, and one found that day by running the release command (the two App Store certificates are gone from this laptop's keychain). Every row of ours but those three and the accessibility scan waits on an owner step. Before: **20** (2026-11-29, loop pass): unchanged; every open row that is ours waits on an owner answer (the medallion, larger text, the faint marks, the Mac store record, the first test build, sign-in's steps). Before: **20** (2026-11-20, after the thirteenth pass): the tajweed question closed, answered by the owner; the colours stay in with a fallback switch (`NO_TAJWEED=1`), so the tajweed email no longer holds up the upload. Before: **21** (2026-11-20, thirteenth loop pass): unchanged; every line but skills waits on the owner. Before: **21** (2026-11-20, twelfth loop pass): unchanged; the faint picker marks became an open decision with pictures. Before: **21** (2026-11-20, eleventh loop pass): the larger-text trim closed by raising the size limit 220 → 225 KB on a fresh start-up timing run (`text-grow-needs-a-trim`). Before: **22** (2026-11-20, tenth loop pass): unchanged; main merged in, and the larger-text trim was measured again (it now owes 1.5 KB, see `text-grow-needs-a-trim`). Before: **22** (2026-11-20, seventh loop pass): unchanged; the Arabic listing is drafted, but its row stays open on the owner's answers. Before: **22** (2026-11-20, third loop pass, `make issues LAUNCH=1`): unchanged, since the axe row now scans every listed screen but stays open on one colour, and larger text found two more faults to fix before its decision. Before: **22** (2026-11-19, second loop pass). Up from 19 because work was split, not because new faults appeared: the screen-reader walk gave the remaining axe screens and larger text their own rows, and larger text gained a row for the 0.6 KB trim its chosen way needs (`text-grow-needs-a-trim`). Before: **19** (2026-11-19, 15 open, 4 blocked; 9 of them are the owner's). Since 2026-11-17: the retry report ㉕ and the store pictures' clock ㊹ closed; sign-in ㉖, account deletion ㉗ and backups ㉘ are built but stay open on owner steps and the iPad sitting. Before that, **24** of 46 (2026-11-17, after the store reviews ㉜, the download numbers ㉝ and the second key on the release page ㉞ closed; `make issues LAUNCH=1` lists them). Before that, **26**: 24 of the 44 on the launch page, and the two older App Store rows on the licence. Seven added 2026-11-17 by the first walk as Apple's reviewer (㉟ to ㊶); the reviewer walk itself ㉟, the first-open ribbon ㊳, the English sources ㊴, the walk tools' launch settings ㊱ and the English top bar at 320 px ㊶ closed the same day, and the archive with Apple's own check ⑪ later that day. Later still the support page ⑳ and the apps' privacy policy ㉙ closed, and one item was added for linking both from inside the app (㊸), which closed the same day. Of the 26, **7 can get the app turned down at review**, 6 stop the upload itself (four launch-page items and the two older licence rows), and 13 matter once readers have it (the launch page's "Which of these could get the app turned down" sorts them) | 2026-12-21 |
| Owner steps waiting | **15** items on the list (2026-12-21, night: the licence choice is answered). Earlier that day **16**: the first-upload steps are done, and three were added (a yes to practise the site's undo, the licence choice, and the look in Xcode for the store certificates). Grouped by step on the loop page they come to ten. Before: **13** items on the list (18 steps, counting sign-in's five separately), ordered by what each frees in "Blockers, Open". The key file and the accounts database were done 2026-11-18; five sign-in steps were added as sign-in got built (the yes for the marks table, Apple's notice address, the invite codes, the privacy draft's questions, one iPad sitting). Later on 2026-11-19 four were added inside items already listed, which the list had left out: the third email and the website's recitation (item 3), the verse-number ring (item 10), and hearing that the upload makes the team id public (item 1) | 2026-12-21 |
| Days since a restore was practised | **8** (2026-12-21, `make hifth-app-backup-status`); the last backup is today's and complete; a real copy was last unlocked and checked 12 days ago. Before: **0**, on made-up rows, now locked and unlocked on the way (`make hifth-app-backup-drill`, both stores). Daily locked copies run since 2026-12-09, on the laptop and in iCloud, and a real one was unlocked and checked that day. Before: **0** on made-up rows only, no real copy (2026-11-19). `make hifth-app-backup-status` re-counts it | 2026-12-21 |
| Days since the release command ran clean | **22** (2026-12-21): over the 14-day target. Run that day, it stopped at its first step: the App Store certificate and the Mac installer certificate are no longer in this laptop's keychain (`store-certificates-missing`). It returns to 0 once the owner says yes to new ones. Before: **0** (2026-11-29: `make app-release KEEP_VERSION=1` ran its five steps clean on commit 9b4bffd8, ending with Apple's check passing and the upload still locked). Before: **2**: the release command was built 2026-11-17, and its archive, export and Apple's check ran clean that day. No run counted since | 2026-12-21 |
| Unanswered reports and reviews | **0** store reviews, none waiting (read live with the reviews key; the app is not in the store yet). Reader reports have no folder to land in yet | 2026-11-17 |
| New crashes | none can arrive yet: reading readers' crashes is built (`launch-readers-crashes`), but no build has reached a reader or a test device to send one | 2026-11-19 |
| Unsteady tests | **0**: the last push ran 2,076 browser tests, every one on its first try (the push names any that needed a second, ㉕) | 2026-11-19 |
| Skills with a known gap | **0 rows and 0 notes** (2026-11-29: the last ten session notes were folded into the skills). Before: **0 rows and 9 notes** (thirteenth loop pass, 2026-11-20, after the push: the app-setup row was stale too; the store-listing steps were already in the release guide, and app-setup now points at them). Before: **1 row and 9 notes** (thirteenth loop pass, 2026-11-20: `operate-app` built; the plan's release-app and crash-logs rows were already done; twelve notes folded by two helpers; left: app-setup's store-listing steps). Before: **5 rows and 19 notes** (eleventh loop pass, 2026-11-20: the Nov 14 phone-note-shape note folded into `testing` and `walk-app`; this pass's note added). Before: **5 rows and 19 notes** (tenth loop pass, 2026-11-20: no note folded, this pass's note added). Before: **5 rows and 18 notes** (ninth loop pass, 2026-11-20: the parked list now names the silent switch and crash report checks, with a test that fails when a waiting check is left off; the Nov 14 side-bar note was folded into `deploy-site` and `run-app`; this pass's note was added). Before: **6 rows and 18 notes** (eighth loop pass, 2026-11-20: the three Nov 14 notes on drawer tabs, the iPad feature check and the iPhone walk were folded into `testing` and `walk-app`; this pass's note was added). Before: **6 rows and 20 notes** (seventh loop pass, 2026-11-20: the Nov 13 word-links note was folded into `testing`; this pass's own note was added; one more had been folded in between). Before: **6 rows and 21 notes** (fourth loop pass, 2026-11-20: one note folded, this pass added its own). Before: **6 rows and 21 notes** (third loop pass, 2026-11-20: the two Nov 13 notes and last pass's skill lines were folded, and this pass added its own note). Before: **6 rows and 21 notes** (second loop pass, 2026-11-19). Before: **6 rows and 28 notes**, re-counted 2026-11-19. Of the plan's skills table, `testing`, `deploy-site`, `native-shell` and `walk-app` are done and 6 rows are open; 28 session notes in `docs/retros/` say `folded: no` (this session's own was folded the same day). Before: 9, rows only, not re-counted | 2026-11-19 |

Update this table on every pass of the loop (`.claude/loop-prompts/operational-readiness.md`).

### The tools that make this repeatable

#### Already there: use these

| Step | Tool |
|---|---|
| Track the work | `issues` skill, `docs/issues.json`, `make issues`, `make backlog` |
| Fix with a test | `testing` skill |
| Build and run the apps | `native-shell` skill, `app-setup` skill |
| Read crashes from a device on a cable | `crash-logs` skill |
| Walk the app | `walk-app` skill |
| Publish the site | `deploy-site` skill |
| Keys and secrets | `secrets` skill |
| A choice to record | `decide` skill |
| Release notes | `intent-manager:write-release-notes` |
| Store reviews, with answers sent only on the owner's yes | `store-feedback` skill, `make app-store-reviews` |
| Downloads, updates and downloads again from Apple's daily reports | `store-numbers` skill, `make app-store-numbers` |
