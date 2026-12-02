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

### Are we on it? (checked 2026-12-02)

hifth.app is live (first upload 2026-11-30). The email form does not keep addresses yet: it waits
on the owner choosing how the list reaches its database (option A recommended) and which service
sends its mail (Resend recommended), then one more database push. The clean-up job waits on an OK
to deploy. A session on this goal works around those blocks (a build behind a switch that is
off, a local stand-in) and does not drift to other goals while it waits.

### Where the work stands, for the next session (2026-12-02)

- **Pull request #663** (branch `front-page-next`, worktree `hifth-landing`) holds option A for
  the database, built and tried on a local copy. It is a draft on purpose: merging it would put
  A on main before the owner picks. Its last push (2026-12-02) passed every browser test on the
  first try.
- **When the owner picks:** if A, mark #663 ready and merge it; the owner pushes the new database
  change and the settings; once a sender is also set up, one test sign-up with a throwaway
  address, and `make hifth-app-list-count` says 1. If B to F, the branch is reworked to that
  option first.
- **Agreed with the session restructuring the goal pages:** whichever branch merges second fixes,
  by hand, the related-decision lists of `notify-list-store` and `notify-list-sender`.
- **The "or write to hello@hifth.app" line** in the form's "not open yet" message is the iPad
  feedback session's loop task (H1), not this page's; check it reached main before doing it again.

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

- **2026-12-02:** pull request #663 made ready to merge the day the owner picks: a size pressed
  while a page loads is kept, a lifted page waits for the page under it, a page link opens on its
  own page instead of fetching page 7 first, and the browser tests that needed a second try were
  fixed (each a real fault, each with its test). The push passed 2208 browser tests, none retried.

## Open

### What comes next, in order

1. **Upload again** (needs the owner's yes in chat; the 2026-11-30 yes covered those uploads
   only): the "no page here" page's script rule is left to go live; then the live check must pass
   and `hifth-app-cloudflare-beacon` closes.
2. **Let the list reach its database** (`notify-list-data-door`, the owner's pick). Checked
   2026-11-28: as checked in, every sign-up fails, because the web door into the database is off
   and the list's functions sit where the store check keeps closed. Fix A is built and tried on a
   local copy (pull request #663): the door shows only the list's own four functions. Since the
   owner's database push of 2026-11-29, A moves the functions in a new database change rather than
   editing the ones already pushed. It waits on the owner choosing among six options (A
   recommended, merged 2026-12-02 with a second page on the same question); then the owner pushes
   that change and the settings. The form also needs a mail sender (`notify-list-sender`): with
   none set up, it says "not open yet" before it reaches the database, so a test sign-up shows
   it works only once both are in.
3. **The list goes live** (`notify-list-not-live`, the owner's). One sign-up with a throwaway
   address, and `make hifth-app-list-count` says 1.
4. **The daily clean-up job goes live** (`notify-list-keep-awake`, the owner's OK). Push the
   database change, set the job's three secrets, deploy, and read its first log line the next
   morning.
5. **Tell readers at the old address** (`carry-marks-switched-off`, ours once 1 is done). Turn
   the card on in a change that merges alone, then carry three marks in Firefox and Chrome and
   see three at hifth.app/read.
6. **Name the sender on the privacy page** (`privacy-page-names-d1`, ours once the sender is
   chosen).
7. **Publish only from this laptop** (`laptop-publish`, ours, after 5). The design pages get a
   site of their own, GitHub's publish job goes off, and the repo can go private.
8. **Mail records for hifth.app** (`hifth-app-dmarc-spf`, the owner's): a watch-only DMARC record,
   and the registrar's old mail servers taken out of SPF.
9. **A record of what each session is for** (`hifth-app-goal-page`, ours): the intent plugin
    writes `.claude/data/intent/sessions.jsonl`, ids only, as chosen on 2026-11-12.
10. **Confirm Cloudflare's counting script is gone** (`hifth-app-cloudflare-beacon`, ours): the
    real pages are clean since the 2026-11-30 upload; the "no page here" page goes with item 1.
    The root switch stays the owner's: add Web Analytics edit to the saved key, then
    `make hifth-app-site ARGS="--account <id> --no-counting"` turns Cloudflare's counting off.

### Later (blocked on something else first)

The tapped-link file (`hifth-app-link-file`), the launch email (`hifth-app-launch-email`), the
App Store name and badge (`hifth-app-store-wording`), Cloudflare building on each merge
(`hifth-app-builds-itself`), the design pages on hifth.app (`design-pages-to-hifth-app`),
retiring the old address (`retire-old-app-address`), which features cost money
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
- The domain pointed at the site and the first upload made, on the owner's yes (2026-11-30);
  the domain is active. To undo the pointing, the old record was a proxied A record to the
  registrar's parking address, noted in the backlog row.

## Open

Most work freed first.

1. The email list on Supabase (the owner setting it up, 2026-11-29). These free items 2 to 7 above, and the App Store launch's support and
   citations pages:
   - push the list's tables to the real database: done 2026-11-29 by the owner (the list and
     its daily tidy); left, the site key's hash (owner);
   - the list's address, its public key and the site's key: saved and sent 2026-11-30 on the
     owner's yes; they go live with the next upload.
2. How the list reaches its database (decision `notify-list-data-door`, page
   `docs/design/notify-list-data-door.md`): A, built and recommended (pull request #663), or
   one of five others. Until it is settled and pushed, and a sender is chosen, no sign-up can be
   kept, whatever the settings above say.
3. The OK to deploy the clean-up job, with its three secrets.
4. The DMARC record.
5. The owner's yes in chat for the next upload (item 1 above). Checked 2026-12-02: the
   2026-11-30 yes named those uploads; no later yes is in the chat.

# Measuring Success

### What does done look like?

- hifth.app and hifth.app/read answer, from a release made on this laptop, and look right in
  Firefox and Chrome at 1280 and 390 px.
- One throwaway sign-up is counted, confirmed, and leaves again.
- The clean-up job has logged a good run on a real morning.
- A reader at the old address is told, and three marks carried arrive as three.
- The privacy page names every place an address goes.

### How we measure progress

Count the front-page rows in the backlog (feature `hifth-app-site` and the rows named above) by
state, and count the five "done" lines above that hold on the live site.

### The current numbers

| Measure | 2026-12-02 | 2026-12-01 | 2026-11-30 | 2026-11-28 |
|---|---|---|---|---|
| Front-page rows fixed | 13 | 13 | 13 (the first-upload row stays open on the list's settings) | 13 |
| Open, ours | 4 (the upload now waits on a yes) | 5 | 6 | 6 (one waits on nothing but the site being live) |
| Open, the owner's | 7 (two are choices: the database way and the mail sender) | 6 (one is a choice: how the list reaches its database) | 5 | 5 |
| Later, blocked | 9 | 9 | 9 | 9 |
| "Done looks like" lines holding live | 0 of 5 | 0 of 5 | 0 of 5 (line 1's pages answer; its look in Firefox and Chrome at two widths is not yet done) | 0 of 5 |

### The tools that make this repeatable

| Step | Tool |
|---|---|
| Is hifth.app ready for its first upload? (names and yes or no only) | `make hifth-app-ready` |
| Publish hifth.app, and look at it live | `deploy-site` skill, `make hifth-app-publish`, `make hifth-app-verify` |
| Put the previous release back | `make hifth-app-put-back` |
| Run hifth.app on this laptop, with page comments | `make hifth-app-serve` |
| Make the real spam-check widget | `make hifth-app-turnstile ARGS="--make --signed-in"` |
| Try the list's daily clean-up here | `make hifth-app-tidy-try` |
| Keys and secrets, never printed | `secrets` skill |
| The list's database | `manage-database` skill, `make hifth-app-list-count` |
| A first-time Cloudflare setup | `cloudflare-onboarding` skill |
| Track the work | `issues` skill, `docs/issues.json`, `make issues-doc tasks-doc` |
| Fix with a test | `testing` skill |
| A choice to record | `decide` skill |
