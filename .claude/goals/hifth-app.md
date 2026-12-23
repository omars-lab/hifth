# Goal: Hifth's front door at hifth.app: the page, the app at /read, and the Mac-app list

*The question this page answers: Can a reader find Hifth at hifth.app, open it, and hear when the Mac app is out?*

**Status: current**, beside the pitch and the App Store launch. Started 2026-11-11.

### The goal

hifth.app is Hifth's front door. A reader who types it sees what Hifth is for, opens the web app
at hifth.app/read, and can leave an email to hear when the Mac app ships. A reader still at the
old address (blog.bytesofpurpose.com/hifth/) is told the app has moved and can bring their marks
with them. The list keeps only what the privacy page says it keeps, and only for as long as it
says.

This is not on the pitch's path: a Study Quran scholar never sees it. It is here because the owner
asked for it, and because the App Store launch waits on its first upload: the support page, the
citations page, the off-switch's file and the file that tells Apple which links open the app all
go live with that upload (see `app-store-launch.md`, "Blockers, Open", item 5).

### Are we on it? (checked 2026-12-21)

Yes, and it is nearly done. hifth.app is live from this laptop's uploads, the email form keeps
addresses (1 on the list, 0 still to confirm), and the daily clean-up has run every morning
through 2026-12-21. Four of the five "done looks like" lines hold on the live site. The fifth,
a sign-up that leaves again, waits on the owner's three test sign-ups. Two rows were found
while checking the upload of 2026-12-22. Old files served for a while after an upload
(item 14 under "What comes next") is explained and fixed in the code since 2026-12-22; the fix needs
the next upload, and one live setting waits on the owner's pick. The other, a kept juz that never got a corrected data file, was run and fixed in
the code on 2026-12-22 (item 15).

### Where the work stands, for the next session (2026-12-21)

- **The one line left is the owner's:** three test sign-ups (a Gmail "+" address, Outlook,
  iCloud Hide My Email), each ended with its leave link; then Google Postmaster Tools.
- **The "same root" panel is off in every build** since 2026-12-15. How it comes back is item
  12 under "What comes next". **The live site is such a build since 2026-12-22:** the owner
  said yes to one upload, and a new visit shows no panel, a share sheet with no roots choice
  and "Copy trail" after a hop (seen in a test browser). The upload holds no root file; one
  old root address still answered on hifth.app minutes later (item ㉕ on the site's page).
- **Found while checking that upload, and fixed in the code:** hifth.app told browsers its
  data files never change for a year, so a returning reader kept old ones (item ㉔). The fix
  reaches readers with another upload, which needs a new yes (waiting-list row T11).
- **The ranked list across all three goals** is on the loop page (`.claude/loop/goals.md`),
  rewritten 2026-12-21. Take work from there.
- **The sign-up list check** (`make hifth-app-list-door`) now says why it could not reach the
  list; a failure on 2026-12-16 was a slow network, and the list was open on the rerun.

### How to use this page

- A session on the front page reads this page first, and names this goal before its first
  commit (`intent start <backlog row>`).
- Take the next item in "What comes next" that is not waiting on the owner. When all are, say so
  once, in one list, and stop rather than drifting to another goal.
- When a piece of work is finished, add it to "Done" in the same turn, with the date, and take it
  out of "Open". Update "The current numbers" on every pass.
- When every "done looks like" line holds live for a week, mark this goal **done** here and in
  the README.

# Tasks

## Done

- **2026-12-22:** hifth.app uploaded once from that day's main, on the owner's yes
  (waiting-list row T9): the release check passed, the upload's own look passed, and a look
  in a test browser found the panel gone, two share choices, "Copy trail", no repeated row in
  a passage and the design link answering. Found on the way and fixed in the code, with its
  tests: the site called its data files unchanging for a year
  (`data-files-told-never-change`, item ㉔ on the site's page).

- **2026-12-21:** counted again for the ranked list across the three goals
  (`docs/design/release-blockers.md`): the list holds 1 address, the clean-up ran every day,
  and the numbers table has today's column. The sign-up list check names its cause when it
  cannot reach the list (commit cd82bf0e).
- **2026-12-15:** the "same root" panel is off in every build (the website, the store builds,
  the pitch build) until our own root table is checked and swapped in, as the owner asked. One
  build setting (`VITE_ROOTS=1`) brings it back; the root files no longer ship. The plan to bring
  it back is in `docs/design/own-root-table.md` (`roots-panel-back-on`).
- **2026-12-10:** the "same root" panel's files can be built from our own root table
  (`make own-roots`), with no corpus read: 1,416 roots over 40,608 words, every root placed on
  the print. They go to a folder that is not shipped; the app switches once a person has
  settled the rest of the table and a scholar has looked (`own-root-table` step 5).
- **2026-12-11:** a scholar can look at our own root table inside the app: `make own-roots-try`,
  then the info panel's "Where the same-root panel's roots come from" switches the panel to the
  draft. Only on the laptop and in the private pitch build; public builds never offer it.
- **2026-12-14:** a blind check of the draft root table: `make own-roots-sample` asks 88 words the
  draft settled alone (its 12 two-root spellings and 60 narrowed words) and counts how often the
  owner's answer differs from the draft's.
- **2026-12-14:** the owner can go through the root review sheet themselves: `make own-roots-hub`
  opens a page with one word at a time, a link per place into the reader, and the roots offered.
  Each answer is saved at once and folds into the table (`make table` in the validator).
- **2026-12-10:** a RAID log (`docs/raid.md`) lists what waits on the owner; the first decision
  in it, Cloudflare building on each merge, is decided no.
- **2026-12-10:** the letter dividing lines no longer read the Quranic Arabic Corpus. They
  are cut from the print's own spelling: the same lines on 81,080 of 81,082 words, 694 more words
  cut (`letter-lines-licence-ruling`). The "same root" panel is now the only part that reads it.
- **2026-12-10:** a forgotten upload of the design pages is caught: each upload leaves its
  commit on the site, and each session starts by counting the page changes merged since
  (`make design-site-behind`). Cloudflare building on each merge waits on the owner
  (`hifth-app-builds-itself`).
- **2026-12-10:** each design on https://design.hifth.app/docs/ opens with a small drawn phone,
  the part of the screen it changes filled in and said in words (`design-front-door-phones`).
- **2026-12-06:** the Mac-app list is live. Resend sends the confirm email from
  `news.hifth.app`, the owner signed up and confirmed, and the list counts 1. The first email
  landed in spam (`notify-mail-lands-in-junk`).
- **2026-11-11:** a Cloudflare account of hifth.app's own, with the domain on it and the keys
  saved encrypted on this laptop (`hifth-app-domain`). The site project is made.
- **2026-11-11 to 13:** the front page and the privacy page, in English and Arabic, with a real
  page picture from the plain public build. The app runs under /read. One release command that
  checks the exact files it uploads, then looks at the live site (`deploy-site` skill).
- **2026-11-12 and 13:** the email form keeps an address, confirms it, and lets it leave
  (`notify-function-on-d1`, `notify-leave-on-visit`, `notify-form-promise`). It no longer tells a
  stranger whether an address is already on the list (`notify-form-reveals-member`). The list
  moved to Supabase on the owner's choice.
- **2026-11-12:** the "Hifth has moved" card and the way to carry marks across, tested in Chrome,
  Firefox and iPhone Safari, switched off until the site is live (`carry-marks-switched-off`).
  The carry leaves nothing behind that the reader did not mean to leave
  (`carry-leaves-settings-behind`).
- **2026-11-14:** the contact address is hello@hifth.app. A command makes the real spam-check
  widget and saves its secret; it waits on a key permission. Safety headers on every page.
- **2026-11-15:** a script rule for the app at /read (`hifth-app-csp-for-the-app`). A side bar on
  the local copy only, opening every page a developer checks (`hifth-app-dev-sidebar`).
- **2026-11-19:** the support page the App Store links to (`hifth-app-support-page`). The six
  design faults found on the front page fixed (PR #659). The list's daily clean-up job, built and
  checked on this laptop, not live (`notify-list-keep-awake`, PR #660).
- **2026-11-28:** this goal page (`hifth-app-goal-page`). The keys check works from a clean
  copy of main again. The worktree was reading an old plain copy of the keys from Nov 12, and
  the saved copy was fine. The mismatch check now names both ways to fix it, because its old
  advice would have saved the dead keys over the good ones.
- **2026-11-30:** the first upload (`hifth-app-first-release`), on the owner's yes. hifth.app
  now points at the site project (`make hifth-app-site ARGS="… --point"`, which removed the old
  address record and kept mail), Cloudflare shows the domain active, and the live check passes:
  the front page, the privacy, sources and support pages, the app at /read and Apple's links file
  all answer. A command now makes the email list's key, adds its fingerprint to the list and sends
  it to the site, never shown (`make list-key-rotate`).

- **2026-11-30:** the email list's three settings saved and sent to the site, on the owner's
  yes: the list key (`make list-key-rotate`, its hash in the live list) and the list's address
  and browser key (`make list-settings-save`, new). Cloudflare's counting script is answered in
  our pages' own headers (no-transform), because the saved key may not switch it off; the
  release and the live check both now catch it (`hifth-app-cloudflare-beacon`).
- **2026-11-29:** the real spam check (`hifth-app-turnstile-key`), made with the wrangler
  sign-in "hifth", which can make widgets where the saved key could not; secret and site key saved.
- **2026-11-30:** uploaded from main (24d59e7a, pull request #667) on the owner's yes: the site
  has the list's settings, the old list key is retired (the list keeps only the saved one), and
  the real pages no longer carry Cloudflare's counting script. The "no page here" page still did,
  as Cloudflare overrides its caching header; it now carries its own script rule, and the release
  check waits for the new app before judging, since its first look came a minute too soon.
- **2026-11-30:** uploaded again from main (c5c9cb88, #668): the live check passes on every page,
  and Chrome on the live "no page here" page shows Cloudflare's script refused, nothing sent.
  Cloudflare's counting script is answered (`hifth-app-cloudflare-beacon` fixed).
- **2026-12-02:** this goal's backlog rows carry their own tag (`"site": true`, 19 open rows), so
  `make issues SITE=1` lists and counts them the way the pitch and the launch already could.

- **2026-12-02:** pull request #663 made ready to merge the day the owner picks: a size pressed
  while a page loads is kept, a lifted page waits for the page under it, a page link opens on its
  own page instead of fetching page 7 first, and the browser tests that needed a second try were
  fixed (each a real fault, each with its test). The push passed 2208 browser tests, none retried.
- **2026-12-03:** the database-door design page, answering the owner's "too wordy" comment: it
  now leads with one diagram of what broke and one each for A, C and F, a short table and the
  steps left, with every long section folded. Every highlighted box on a note page is drawn (a
  test holds it), diagrams draw at one text size, and CLAUDE.md gains "draw it, then cut the
  words the drawing says".
- **2026-12-03:** the mail-sender page, picture first (`mail-sender-page-picture-first`): the
  question, a diagram for Resend and one for a newsletter service's second copy, a five-row table
  and the owner's four steps, then folds. 3,731 words before the first fold became 461, and a test
  now holds every note page to a diagram first and at most 600 words before the folds.
- **2026-12-03:** with the owner's go, the list's database change pushed live and the web door's
  settings saved for the list's section only; the live check finds nothing an outsider can read
  or write (the door itself still waits on a restart). The Supabase sign-in check reads the
  tool's newer project list again. `make hifth-app-site` gains `--dmarc`, tested, ready to run.
- **2026-12-03:** readers at the old address are told (`carry-marks-switched-off` fixed). The
  "Hifth has moved" card is on (#682), and once that published, three made-up bookmarks were
  carried live in Chrome and in Firefox: hifth.app/read said "3 items came across from the old
  address" both times, and the old tab then offered "Open hifth.app".
- **2026-12-05:** with the keys back (the owner's LastPass sign-in), the front-page session
  uploaded main (400f0ba9) on the go of 2026-12-03; the live check passed (front, privacy and
  sources pages and /read/ answer, /read/ carries the commit, no development address serves
  anything). Readers now see the closed form's "or write to hello@hifth.app" line. The same day
  the list's daily clean-up job went live (`make hifth-app-tidy-live`, branch `front-page-keys`):
  its first run is 2026-12-06 at 04:17 UTC; Cloudflare needed the account to have a workers.dev
  name for the timer, so it now has one, and the job itself has no address on it. The owner
  added the watch-only mail record: `_dmarc.hifth.app` says `v=DMARC1; p=none;
  rua=mailto:hello@hifth.app`, so reports reach hello@hifth.app and no mail is refused.

- **2026-12-09:** the design pages moved to a site of their own, https://design.hifth.app/docs/
  (`design-pages-to-hifth-app`). `make design-site-publish` builds from a clean copy of main,
  uploads and checks every page; all 56 answered, none with Cloudflare's counting script. Every
  decision link and the decision check point there; the front page's "How it was designed" link
  follows at the next hifth.app upload.

## Open

### What comes next, in order

1. **Let the list reach its database** (`notify-list-data-door`): **done 2026-12-05.** The owner
   re-saved the Data API settings; the door serves `notify_api` only, and the outsider check
   passes. A test sign-up waits only on the mail sender (2).
2. **Set up the mail sender** (decision `notify-list-sender`: Resend's free plan): **done
   2026-12-06.** The key is on the site and the confirm email arrives, from `list@news.hifth.app`.
3. **Until then, give the closed form a way through** (`notify-form-dead-end-while-closed`,
   ours): **done in code and test 2026-12-03**, the "not open yet" message ends "or write to
   hello@hifth.app" in English and Arabic. Live since the upload of 2026-12-05.
4. **The list goes live** (`notify-list-not-live`): **done 2026-12-06.** The owner signed up,
   confirmed, and `make hifth-app-list-count` says 1 on the list, 0 waiting.
4a. **Get the confirm email out of Junk** (`notify-mail-lands-in-junk`, ours): the first one
   landed in the owner's spam folder. Plan written 2026-12-07 (`docs/design/confirm-mail-inbox.md`);
   a reply address and a "look in spam" line after the form are live since the upload of
   2026-12-08, and the old forwarding is out of SPF. Left: three test sign-ups and Google
   Postmaster Tools (owner; adding Google's line is one step on our side), then a stricter DMARC
   after 2027-01-06.
5. **The daily clean-up job goes live** (`notify-list-keep-awake`): **deployed 2026-12-05.**
   **Done 2026-12-07:** the runs of 6 and 7 December finished (`make hifth-app-tidy-runs`).
6. **Tell readers at the old address** (`carry-marks-switched-off`): **done 2026-12-03**, see
   Done.
7. **Name the sender on the privacy page** (`privacy-page-names-d1`): **done 2026-12-05**, live
   since the 2026-12-06 upload.
8. **Publish only from this laptop** (`laptop-publish`, ours, after 6). The design pages have
   a site of their own since 2026-12-09 (design.hifth.app, `design-pages-to-hifth-app` done);
   left: where each release's source goes, GitHub's publish job off, then the repo can go private.
9. **Mail records for hifth.app** (`hifth-app-dmarc-spf`, the owner's): the watch-only DMARC
   record is **in since 2026-12-05**; the registrar's old mail servers came out of SPF on
   2026-12-08. **Done.**
10. **A record of what each session is for** (`hifth-app-goal-page`, ours): the intent plugin
   writes `.claude/data/intent/sessions.jsonl`, ids only, as chosen on 2026-11-12. **Done
   2026-12-09:** the installed command wrote this session's line.
11. **Cloudflare's own counting switch** (the owner's, optional): the pages refuse the script
   already. To stop Cloudflare adding it at all, add Web Analytics edit to the saved key, then
   `make hifth-app-site ARGS="--no-counting"`.

12. **Bring the "same root" panel back** (`roots-panel-back-on`, blocked on `own-root-table`):
   the owner answers the 88-word check, then the 1,601-word review; Claude folds the answers
   in; the owner merges the validator's two pull requests; a scholar looks; Claude swaps the
   files and switches the panel on. Steps and owners: `docs/design/own-root-table.md`.

13. **Upload hifth.app again** (the owner's yes, waiting-list row T11): it carries the fix
   for data files a returning reader's browser kept (`data-files-told-never-change`) and
   the one that brings a kept juz up to date (`pinned-juz-keeps-old-data-files`).
14. **Old files for a while after an upload** (seen minutes after it; up to two hours by Cloudflare's own figure) (`site-cache-holds-files-after-upload`):
   explained and fixed in the code 2026-12-22 (the site's header file had no line for the
   front page's pictures, style, script and font; each is now asked for each time, and the
   release refuses one with no line). It reaches hifth.app with the next upload. What is
   left waits on the owner's pick: let the browser time follow the site's own headers
   (waiting-list row D24).
15. ~~**A kept juz and corrected data** (`pinned-juz-keeps-old-data-files`)~~ Run and fixed
   in the code 2026-12-22: a kept juz is brought up to date once per version of the app.
   Readers get it with the upload in item 13.

### Later (blocked on something else first)

The tapped-link file (`hifth-app-link-file`), the launch email (`hifth-app-launch-email`), the
App Store name and badge (`hifth-app-store-wording`), retiring the old address (`retire-old-app-address`), which features cost money
(`hifth-paid-features`), and moving the domain's registration after about 2027-01-09
(`hifth-app-domain`).

# Blockers

## Addressed

- The site project, the three Sign in with Apple values and the sign-in code are in place
  (by 2026-11-28).
- The spam-check widget, made with the `hifth` Cloudflare sign-in instead of widening the saved
  key (2026-11-29).
- hifth.app attached to the site project, and the spam check's secret set on it, on the owner's
  yes for the account they named, which the command checks against the saved one (2026-11-29, `make hifth-app-site`).
- The email list on Supabase: its tables pushed by the owner (2026-11-29), and the list key's
  hash, the list's address and its public key saved and sent on the owner's yes (2026-11-30,
  `make list-key-rotate`, `make list-settings-save`).
- The domain pointed at the site and the first upload made, on the owner's yes (2026-11-30);
  the domain is active. To undo the pointing, the old record was a proxied A record to the
  registrar's parking address, noted in the backlog row.
- The saved keys on this laptop (2026-12-05): the owner signed in to LastPass, and the main
  checkout and the loop's worktree rebuilt their settings from the saved copy (16 keys, in sync;
  both Cloudflare keys work; the four database tool logins connect). The mail record (the owner
  names the account in `make hifth-app-site ARGS="--dmarc"`), the clean-up job and
  the next upload no longer wait on keys.
- The list's web door (2026-12-05): the owner re-saved the Data API settings in the dashboard;
  the door serves `notify_api` only and the outsider check passes with 0 problems.

## Open

Most work freed first.

1. Optional: the Web Analytics permission on the saved Cloudflare key, so Cloudflare's own
   counting can be switched off at the root.

# Measuring Success

### What does done look like?

- hifth.app and hifth.app/read answer, from a release made on this laptop, and look right in
  Firefox and Chrome at 1280 and 390 px.
- One throwaway sign-up is counted, confirmed, and leaves again. (2026-12-06: counted and
  confirmed; leaving not tried yet.)
- The clean-up job has logged a good run on a real morning. (Met 2026-12-07: 6 and 7 December.)
- A reader at the old address is told, and three marks carried arrive as three.
- The privacy page names every place an address goes.

### How we measure progress

Count the front-page rows in the backlog (feature `hifth-app-site` and the rows named above) by
state, and count the five "done" lines above that hold on the live site.

### The current numbers

| Measure | 2026-12-21 | 2026-12-12 | 2026-12-03 | 2026-12-02 | 2026-11-30 | 2026-11-28 |
|---|---|---|---|---|---|---|
| Front-page rows fixed | 2026-12-22: by the front-page tag alone, 36 rows: 21 closed, 15 not closed (three found while checking that day's upload: the data files called unchanging, fixed in the code; a kept juz and corrected data, run and fixed in the code; old files for a while after an upload, still open). 2026-12-21: 33 rows: 18 fixed or done, 1 answered, 14 not closed (the 2026-12-12 count also took untagged rows of the front-page feature) | 29 fixed or done, 2 answered (42 rows tagged, the root table's rows joined) | 16, and 1 answered (34 rows tagged; the card's row closed after its live carry) | 14 | 14 (the counting script fixed; the first-upload row stays open until the list takes a sign-up) | 13 |
| Open, ours | 5 (the root table and the panel coming back, publishing from this laptop, the confirm email out of spam, the cut verify box: each waits on an owner step) | 3, each now waiting on an owner step (root review sheet, public source repo, test sign-ups) | 4 | 4 | 5 | 6 (one waits on nothing but the site being live) |
| Open, the owner's | 3 rows (the 88-word check, may the validator compare totals, the Android look); the test sign-ups and Google Postmaster Tools are the owner's steps inside a row of ours | 1 (may the validator compare root totals; waits on the licence reader) | 4 (the first upload's last look, the list going live, the mail records, the clean-up job) | 6 (two are choices: the database way and the mail sender) | 5 | 5 |
| Later, blocked | 6 (4 ours: the tapped-link file, the launch email, the store wording, retiring the old address; 2 the owner's: the domain's transfer lock, paid features) | 7 (5 ours; 2 the owner's: the domain's transfer lock, paid features) | 9 (6 ours; 3 the owner's: the domain's transfer lock, the door's restart, paid features) | 9 | 9 | 9 |
| "Done looks like" lines holding live | 4 of 5, unchanged: the clean-up ran every day through 2026-12-21, and the list holds 1 address with 0 waiting. Left: a sign-up that leaves again (the owner's test sign-ups) | 4 of 5: checked live 2026-12-12 in Chrome and Firefox at 1280 and 390 (front page, reader, privacy page), the clean-up runs, the old address, the privacy page naming Supabase, Resend and Cloudflare. Left: a sign-up that leaves again (the owner's test sign-ups) | 1 of 5 (a reader at the old address is told, and three carried arrive as three) | 0 of 5 | 0 of 5 (line 1's pages answer; its look in Firefox and Chrome at two widths is not yet done) | 0 of 5 |

### The tools that make this repeatable

| Step | Tool |
|---|---|
| Is hifth.app ready for its first upload? (names and yes or no only) | `make hifth-app-ready` |
| Publish hifth.app, and look at it live | `deploy-site` skill, `make hifth-app-publish`, `make hifth-app-verify` |
| Put the previous release back | `make hifth-app-put-back` |
| Run hifth.app on this laptop, with page comments | `make hifth-app-serve` |
| Make the real spam-check widget | `make hifth-app-turnstile ARGS="--make --signed-in"` |
| Try the list's daily clean-up here | `make hifth-app-tidy-try` |
| Did the live clean-up run and finish? | `make hifth-app-tidy-runs` |
| Keys and secrets, never printed | `secrets` skill |
| The list's database | `manage-database` skill, `make hifth-app-list-count` |
| A first-time Cloudflare setup | `cloudflare-onboarding` skill |
| Count this goal's rows, and see if this page is behind | `make goal-numbers` |
| Track the work | `issues` skill, `docs/issues.json`, `make issues SITE=1`, `make issues-doc tasks-doc` |
| Fix with a test | `testing` skill |
| A choice to record | `decide` skill |
