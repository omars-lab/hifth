# Can a reader find Hifth at hifth.app, open it, and hear when the Mac app is out?

**Status: current**, beside the pitch and the App Store launch. Started 2026-11-11.

## The goal

hifth.app is Hifth's front door. A reader who types it sees what Hifth is for, opens the web app
at hifth.app/read, and can leave an email to hear when the Mac app ships. A reader still at the
old address (blog.bytesofpurpose.com/hifth/) is told the app has moved and can bring their marks
with them. The list keeps only what the privacy page says it keeps, and only for as long as it
says.

This is not on the pitch's path: a Study Quran scholar never sees it. It is here because the owner
asked for it, and because the App Store launch waits on its first upload: the support page, the
citations page, the off-switch's file and the file that tells Apple which links open the app all
go live with that upload (see `app-store-launch.md`, "Waiting on the owner", item 5).

## Are we on it? (checked 2026-11-28)

Everything a session can build is built and checked on this laptop. Nothing is live. Each line of
work left is waiting on the owner: the keys, the database step, the spam-check permission, and an
OK to deploy. A session on this goal works around those blocks (a build behind a switch that is
off, a local stand-in) and does not drift to other goals while it waits.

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

## Open

### What comes next, in order

1. **The first upload** (`hifth-app-first-release`, the owner's). Push the list's table to the
   real database, set the site's four secrets, then `make hifth-app-publish` from a clean copy
   of main. Then look at hifth.app and hifth.app/read in Firefox and Chrome.
2. **The real spam check** (`hifth-app-turnstile-key`, the owner's). The Cloudflare key needs the
   permission Account → Turnstile → Edit; then the command makes the widget and saves its secret.
3. **Let the list reach its database** (`notify-list-data-door`, the owner's pick). Checked
   2026-11-28: as checked in, every sign-up would have failed, because the web door into the
   database was off and the list's functions sat where the store check keeps closed. A fix is
   built and tried on a local copy (the door shows only the list's own four functions); it waits
   on the owner choosing between it and two other ways. Then one test sign-up once the site is
   live.
4. **The list goes live** (`notify-list-not-live`, the owner's). One sign-up with a throwaway
   address, and `make hifth-app-list-count` says 1.
5. **The daily clean-up job goes live** (`notify-list-keep-awake`, the owner's OK). Push the
   database change, set the job's three secrets, deploy, and read its first log line the next
   morning.
6. **Tell readers at the old address** (`carry-marks-switched-off`, ours once 1 is done). Turn
   the card on in a change that merges alone, then carry three marks in Firefox and Chrome and
   see three at hifth.app/read.
7. **Name the sender on the privacy page** (`privacy-page-names-d1`, ours once the sender is
   chosen).
8. **Publish only from this laptop** (`laptop-publish`, ours, after 6). The design pages get a
   site of their own, GitHub's publish job goes off, and the repo can go private.
9. **Mail records for hifth.app** (`hifth-app-dmarc-spf`, the owner's): a watch-only DMARC record,
   and the registrar's old mail servers taken out of SPF.
10. **A record of what each session is for** (`hifth-app-goal-page`, ours): the intent plugin
    writes `.claude/data/intent/sessions.jsonl`, ids only, as chosen on 2026-11-12.

### Later (blocked on something else first)

The tapped-link file (`hifth-app-link-file`), the launch email (`hifth-app-launch-email`), the
App Store name and badge (`hifth-app-store-wording`), Cloudflare building on each merge
(`hifth-app-builds-itself`), the design pages on hifth.app (`design-pages-to-hifth-app`),
retiring the old address (`retire-old-app-address`), which features cost money
(`hifth-paid-features`), and moving the domain's registration after about 2027-01-09
(`hifth-app-domain`).

### Waiting on the owner, most work freed first

1. The first upload's four steps, as `make hifth-app-ready` listed them on 2026-11-28. These free
   items 3 to 8 above, and the App Store launch's support and citations pages:
   - attach hifth.app to the site project, under Custom domains;
   - push the list's tables to the real database, with the site key's hash;
   - save the site's four secrets: the list's address, its public key, the site's key to the
     list, and the spam check's secret half;
   - the spam-check widget (item 2), whose secret is the fourth of those.

   The project, the three Sign in with Apple values and the sign-in code are already in place.
2. The spam-check permission on the Cloudflare key (Account → Turnstile → Edit): frees the real
   spam check. It was retried on 2026-11-28 with working keys and was still refused.
3. How the list reaches its database (decision `notify-list-data-door`, page
   `docs/design/notify-list-data-door.md`): A, built and recommended, or B or C. Settle it before
   the database push in item 1, since the push differs between them.
4. The OK to deploy the clean-up job, with its three secrets.
5. The DMARC record.

# Measuring Success

## What does done look like?

- hifth.app and hifth.app/read answer, from a release made on this laptop, and look right in
  Firefox and Chrome at 1280 and 390 px.
- One throwaway sign-up is counted, confirmed, and leaves again.
- The clean-up job has logged a good run on a real morning.
- A reader at the old address is told, and three marks carried arrive as three.
- The privacy page names every place an address goes.

## How we measure progress

Count the front-page rows in the backlog (feature `hifth-app-site` and the rows named above) by
state, and count the five "done" lines above that hold on the live site.

## The current numbers

| Measure | 2026-11-28 |
|---|---|
| Front-page rows fixed | 13 |
| Open, ours | 5 (one waits on nothing but the site being live) |
| Open, the owner's | 6 (one is a choice: how the list reaches its database) |
| Later, blocked | 9 |
| "Done looks like" lines holding live | 0 of 5 |

# How we work on it

## The tools that make this repeatable

| Step | Tool |
|---|---|
| Is hifth.app ready for its first upload? (names and yes or no only) | `make hifth-app-ready` |
| Publish hifth.app, and look at it live | `deploy-site` skill, `make hifth-app-publish`, `make hifth-app-verify` |
| Put the previous release back | `make hifth-app-put-back` |
| Run hifth.app on this laptop, with page comments | `make hifth-app-serve` |
| Make the real spam-check widget | `make hifth-app-turnstile ARGS=--make` |
| Try the list's daily clean-up here | `make hifth-app-tidy-try` |
| Keys and secrets, never printed | `secrets` skill |
| The list's database | `manage-database` skill, `make hifth-app-list-count` |
| A first-time Cloudflare setup | `cloudflare-onboarding` skill |
| Track the work | `issues` skill, `docs/issues.json`, `make issues-doc tasks-doc` |
| Fix with a test | `testing` skill |
| A choice to record | `decide` skill |

## How to use this page

- A session on the front page reads this page first, and names this goal before its first
  commit (`intent start <backlog row>`).
- Take the next item in "What comes next" that is not waiting on the owner. When all are, say so
  once, in one list, and stop rather than drifting to another goal.
- When a piece of work is finished, add it to "Done" in the same turn, with the date, and take it
  out of "Open". Update "The current numbers" on every pass.
- When every "done looks like" line holds live for a week, mark this goal **done** here and in
  the README.
