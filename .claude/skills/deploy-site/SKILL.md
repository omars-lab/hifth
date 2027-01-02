---
name: deploy-site
description: Release or publish Hifth's public site — hifth.app (front page plus the web app at /read/) or the older GitHub Pages and Cloudflare copies — and check that only the bare minimum went up, with no development features, pitch build, design pages or debug files. Use for "deploy", "release the site", "publish hifth.app", "push the landing page", "is hifth.app live", "what is on the live site", "add a Hifth site", "set up contribute.hifth.app or teach.hifth.app", or when a release check refuses something.
---

# Releasing Hifth's site

## The short version

```
make hifth-app-check      build, put the release folder together, refuse anything extra
make hifth-app-publish    the check, then upload with the saved keys, then look at the live site
make hifth-app-verify     look at the live site again, any time
make hifth-app-put-back   the release just published is broken: put the one before it back
```

**When a release is broken,** put the previous one back first and fix after.
`make hifth-app-put-back ARGS=list` shows the finished uploads, newest first, with the live one
marked. `ARGS="run --dry"` says which one it would put back and changes nothing. With no ARGS, it
points hifth.app at the upload before the live one and checks the live app carries that upload's
commit. Nothing is copied: Cloudflare keeps every upload. Each put-back goes one further back, and
`ARGS="run --to <commit>"` picks one by its commit. Going forward again is a fix, a merge and
`make hifth-app-publish`. A put-back changes only the site, never the iPad or Mac app, which has
its own fix-in-a-hurry page (`understanding-processes/fix-in-a-hurry.md`).

Run them with Node 22 on the path (`export PATH="$HOME/.nvm/versions/node/v22.22.3/bin:$PATH"`).
Release after the merge, from a worktree switched to origin/main with nothing uncommitted. The
main checkout usually holds other sessions' work, so the check would refuse it. The check refuses
anything but a clean tree whose commit is on origin/main. A new worktree has no packages: run
`pnpm install --frozen-lockfile` in it first, or the upload stops on "Cannot find package" and
commits there fail their hooks without saying so (2026-12-05).

```mermaid
flowchart LR
  A[clean tree,<br/>commit on main] --> B[make site<br/>build + its gates]
  B --> C[put the folder together<br/>front page + app under read/]
  C --> D{only the bare minimum?}
  D -- no --> X[refused, with each file and why]
  D -- yes --> E[upload with the<br/>new account's keys]
  E --> F[look at the live site<br/>pages, commit, dev addresses]
```

## Where Hifth is published, and when to use each

| Where | How it gets there | When |
|---|---|---|
| **hifth.app** (front page, app at /read/) | `make hifth-app-publish` from this laptop | After a merge that changes the front page or the app. This is the address readers are given. |
| **design.hifth.app** (design pages) | `make design-site-publish` from this laptop (`make design-site-setup` says the project, address and record are in place) | After a merge that changes a page under `docs/`. It builds from a clean copy of origin/main, copies only the app pictures the pages link to, and checks every page answers without Cloudflare's counting script. |
| blog.bytesofpurpose.com/hifth/ (old app address, old copy of the design pages) | GitHub Pages, on every merge to main, by itself | Nothing to do. Goes away with GitHub's publish job (`laptop-publish`). |
| The old Cloudflare copy (`make deploy-cloudflare`) | wrangler's own login, which is a **different account** | Only on a day GitHub is down. Never for hifth.app. |

## Add a Hifth site

For a new address with its own people, like contribute.hifth.app or teach.hifth.app. The shared base,
`packages/site-kit`, holds the parts every such site needs: who is asking, what they may do, the
change log, the page look, the laptop server and the safety tests. Two sites run on it.

1. **Copy the shape of `apps/teach`,** the smaller of the two: `site.json`, `lib/actions.mjs`,
   `migrations/`, `public/` and `scripts/laptop.mjs`.
2. **Fill in `site.json`:** name (the same as the folder), address, its own database, how people sign
   in, and each role with the actions it may do. Two sites never share an address, a database or people.
3. **Write each action with the roles it needs.** An action that changes something says so
   (`change: true`) and the base logs it. A look-up that should not appear in an address is `asks: true`.
   One the reading app calls is `fromApp: true`, and only from the addresses in `askedFrom`.
4. **Run the base's safety tests on it** (`safetyTests` in a test beside the actions, as both sites
   do): no sign-in, a wrong role, another person's record, a change missing from the log.
5. **Try it on the laptop** with made-up people: add a make target like `make teach`.
6. **`make site-check SITE=<name>`** puts together what an upload would send and builds the server
   code. It sends nothing.
7. **`make site-setup SITE=<name>`** says which parts are in place online. It changes nothing.

**The steps after that are the owner's yes:** `ARGS=--make` (makes the project, address and database),
who may sign in, and the first upload. There is no upload command yet: it is written with the first site
that gets a yes, since only a real upload can prove it. If the site needs something the base lacks, change the
base, so the next site has it too.

**Not proven yet (2026-12-28):** the set-up has run against a stand-in for Cloudflare, never the real
one for these sites. The part it shares with the design pages' site is the code that set that site up.

## How does a fixed fault get a page on the design site?

The front door opens with "Issues: what went wrong, and how did we fix it?" (owner, 2027-01-01). It
lists every page in `docs/issues/fixed/`, newest first. To add one for a fault a reader could see:

1. Save a picture from before the fix and one from after, as `docs/issues/fixed/<slug>/before.png` and
   `after.png` (or `.jpg`). Never from the pitch build.
2. Copy `docs/issues/fixed/list-covered-its-arrow.md` and keep its shape: the title is a question, then
   "Fixed YYYY-MM-DD", the two pictures, a small drawing of the cause, and the fix in a line or two.
3. Build it: `node scripts/build-design-note.mjs --note docs/issues/fixed/<slug>.md --title "<the question>"`.

Staging refuses a page with no date or no pair of pictures.

## What the check refuses

The release reads the exact folder it will upload. A file is refused unless it is on the list
of what the site needs. A text file is refused if it carries a sign of a development feature.
The lists live in `scripts/shipped.mjs`. A new kind of file has to be added there on purpose.

- **Files that never go up:**
  - a pitch build (`read/pitch/`), which holds The Study Quran's text;
  - debug copies of the source (`.map`);
  - the design pages (`read/docs/`);
  - hidden files;
  - the server's own code (`functions/`, `lib/`).
- **Signs of development in a shipped file:**
  - the development server's live reload;
  - the page-comment button;
  - the "what each commit was for" picture;
  - the outside library's page data;
  - Cloudflare's test key for the spam check;
  - a `localhost` or `127.0.0.1` address;
  - the privacy page's "[contact address to come]" placeholder.
- **A file called unchanging that keeps its address:** only the build's own scripts and styles,
  directly under `read/assets/`, may be marked `immutable` in `_headers`; each gets a new name
  when its content changes. Any other file so marked is refused: a data file keeps its address,
  and a returning reader's browser would keep the old one (2026-12-22). The check reads
  `_headers` the way Cloudflare does (`headersFor` in `scripts/shipped.mjs`).
- **Missing pieces:** the front page, the privacy page, the "no page here" page, the app's page,
  and its service worker. Without the "no page here" page, Cloudflare answers every unknown
  address with the front page, so a mistyped link looks like it worked.
- **The wrong commit:** the app must carry the commit being released, because its source-code
  offer names that commit (the app's licence is the GPL).
- **The tree:** uncommitted changes, or a commit not on origin/main. Changes to the page-comment
  files (`.page-comments/`) do not count: the comment tool writes to them after every commit, and
  none of them is in the site.

When the check refuses, fix the cause. Don't widen a list to make the refusal go away, unless the
file really belongs on the site. If it does, say so in the commit.

After the upload, `verify` fetches the live front page, the privacy page and the app, and checks
that the app carries this commit (in its main script or a script that one loads). Then it asks
for every development address (`live.mjs`, `DEV_PATHS`). Each must answer with an error, or with
the same page as an address that cannot exist, never with content. It also asks for the page
index, and fails when browsers are told that file never changes.

**For a while after an upload, hifth.app can still serve old files** (seen 2026-12-22, minutes
after the upload: 18 of 20 old front pictures, sent with "keep four hours", while `verify` passed; backlog row
`site-cache-holds-files-after-upload`). To tell an upload that did not take from a cache that
has not let go, ask the upload's own address for the same file: `wrangler` prints it at the end
of the upload, as `https://<8 letters>.<project>.pages.dev`. Compare files there with the code
before writing that hifth.app "has" something, and say which address was looked at. Clearing
the site's cache is a change to the live site, so it needs the owner's yes.

**Try it before publishing** on Cloudflare's own local server, which behaves like the real host.
This copy has no comment bar and no side bar. To look at the site or comment on it, use
`make hifth-app-serve` (7124) instead. The `run-app` skill's "Which way to run it?" table sets
every local way side by side.

```
make hifth-app-check ARGS=--no-build
(cd apps/landing && wrangler pages dev dist --port 8788)
make hifth-app-verify ARGS="--url http://localhost:8788 --commit <the commit the build carries>"
```

**The email form** has a server part. Its code is `apps/landing/lib/notify.mjs`, with Cloudflare's
three entry files in `apps/landing/functions/api/` (sign up, confirm, leave). The list itself is on
Supabase: the table and the three database functions the form calls are in
`supabase/migrations/20261113000001_notify_list.sql`, with their checks in
`supabase/tests/notify_list.test.sql`. The upload runs from `apps/landing/`; none of this is
copied into the release folder. `wrangler.toml` names one database, sign-in's accounts
(binding `ACCOUNTS`, made 2026-11-18); the check refuses any other, so the list can never move
back onto Cloudflare by accident. `wrangler pages dev` ignores that line, so a laptop trial of
sign-in passes `--d1 ACCOUNTS=<local name>` and never touches the real one. On the laptop, Apple
also refuses to hand its keys to that server, so a real note from Apple's sheet is refused there
as "keys-unreachable" even when nothing is wrong; that is the laptop, not the code
(`docs/issues/apple-keys-refuse-local-runtime.md`). Laptop tests use made-up keys instead, and
the first real check of a note is the live site after the owner's upload.

- **Before the first upload, and after each step below:** `make hifth-app-ready`. One line per
  thing the upload needs, ✓ or ✗, with who does the missing ones: the Pages project and its live
  branch, hifth.app attached and active, each site setting (names only), the spam-check widget,
  whether the release can put the real spam-check key in (main's page keeps the test key; the
  real one must be saved as `HIFTH_APP_TURNSTILE_SITEKEY`), and whether sign-in's code is on main
  yet. Only live uploads are counted, not previews.
  It cannot see the email list's tables on the real Supabase project, so it names that as the
  owner's to confirm. First run 2026-11-18: project and the three Apple settings ✓; domain not
  attached, the four email-form settings, the widget and the front page's key ✗.
- **Once, by the owner** (it needs the database password; the `manage-database` skill's login
  check first):
  1. Push the migration to the real Supabase project, and store the hash of a new, real site key
     in the list's key table, as `supabase/seed.sql` does for the made-up local one.
  2. Save `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `LIST_KEY` (that real site key) in
     the keys file (`make env-set NAME=…`); Claude then sends them, with `TURNSTILE_SECRET`
     (already sent 2026-11-29), through `make hifth-app-site ARGS="--send …"`. Also the sender's settings, once the decision
     `notify-list-sender` is made.
  3. Turn on the list's two logins and save their addresses, `SUPABASE_LIST_COUNTER_URL` and
     `SUPABASE_LIST_BACKUP_URL` (the `manage-database` skill, "Turn on a tool's login"), so
     `make hifth-app-list-count` can count and `make hifth-app-backup` can copy. Neither can do
     anything else; `make db-logins-check` says whether each connects.
  4. **The Sign in with Apple key** (sign-in step 12): make it on Apple's site
     (<https://developer.apple.com/account/resources/authkeys/add>) as the `app-setup` skill's
     step ⑥ says, field by field, keep the file in `~/.appstoreconnect/sign-in-with-apple/`, then in
     your own terminal `make hifth-app-apple-key ARGS="--save <that file>"`. It saves three
     secrets, `APPLE_SIGN_IN_KEY`, `APPLE_SIGN_IN_KEY_ID` and `APPLE_TEAM_ID`, and prints none of
     them. Claude checks afterwards with `make hifth-app-apple-key`, which prints set or not set.
  5. **Switch sign-in on**, after the first upload: `SIGN_IN=on` and
     `APPLE_APP_IDS=com.bytesofpurpose.hifth` on the project (neither is secret). Until then the
     sign-in addresses answer "not on yet", whatever else is set. That is only the server's
     half. The store apps show Apple's button only once `apps/landing/app-status.json` lists
     `"on": ["sign-in"]` (the names it accepts are `OFFERS` in
     `.claude/skills/deploy-site/scripts/app-status.mjs`), so turn the server on first,
     release, try it, then add the app's switch and release again. The try uses a build that
     is not the store build, launched with `HIFTH_SIGN_IN_URL=https://hifth.app`: such a build
     shows the button whenever it names a server, while the store build waits for the launch
     file (`SignIn.offered` in `native/Hifth/Account/SignIn.swift`). Before the app's switch:
     the account section's button may carry Apple's logo only from Apple's own artwork, which
     is not in the repo yet (an owner question; backlog row `sign-in-apple-logo-artwork`).
     **Four things a reader or Apple can read stop being true the day sign-in is on** (found
     2026-12-22, `docs/design/accounts-and-marks.md`). (1) The privacy page's "Hifth has no
     accounts yet", in both languages: change it in the same release as the app's switch. The
     release refuses a launch file that names `sign-in` while either page still carries that
     paragraph (its marker is `NO_ACCOUNTS_MARKER` in `scripts/shipped.mjs`); the new wording
     is drafted in `docs/design/sign-in-privacy-draft.md`. (2) The info panel's line about
     Hifth, "No account, no server, no tracking." (`aboutLede`): since 2026-12-22 the account
     section hands the panel its own line (`accountLede`) while it is drawn, so this one
     changes by itself, but only in an app version that has that change. (3) The apps' privacy
     file, `native/Hifth/Resources/PrivacyInfo.xcprivacy`, which lists nothing collected. An
     account's number kept on hifth.app counts as collected, so the file gains the lines the
     privacy draft names, in an app version readers have before the switch. The release
     refuses a launch file that names `sign-in` while the checked-in file lists nothing
     (`appListsCollectedData` in `scripts/shipped.mjs`); it cannot see which version a reader
     has installed. (4) The store listing, drafted in `docs/design/store-listing.md`, which
     says "no account" (backlog row `store-listing-draft-stale-sentences`; no check holds it).
     Two things first, or readers'
     links with Apple can never be cut and no sign-in can start (sign-in steps 13, 14 and 17):
     - every file in `apps/landing/migrations/` is in the real accounts database, put in with
       the owner's yes (0001 to 0003 are in as of 2026-11-18; a later file needs a new yes). `0002_apple_tickets.sql` holds Apple's cancel tickets;
       `0003_sign_in_counts.sql` holds the count that limits how many sign-ins can be started,
       and without it every sign-in fails at its first step;
     - the owner has registered `https://hifth.app/api/sign-in/apple-notice` on Apple's developer
       site as the address for Sign in with Apple's server-to-server notices, so Apple can say
       when a reader has left. Apple's own steps (read 2026-11-18,
       <https://developer.apple.com/help/account/capabilities/enabling-server-to-server-notifications/>):
       Certificates, Identifiers & Profiles, Identifiers, pick the app's identifier, scroll to
       Sign in with Apple, Configure, type the address, Done, then Save at the top right. It
       takes one address, and only on the main app identifier.
     And one thing soon after, which does not hold the switch up (sign-in step 17): the owner
     adds the one free rate limiting rule on the hifth.app zone, so a single caller hammering
     the sign-in start address is cut off at Cloudflare before our code or database is touched.
     Cloudflare's own steps (read 2026-11-18,
     <https://developers.cloudflare.com/waf/rate-limiting-rules/create-zone-dashboard/>): on the
     zone's Security rules page, Create rule, Rate limiting rules; name it; Field "URI Path",
     Operator "equals", Value `/api/sign-in/word`; With the same characteristics: IP; When rate
     exceeds: 2 requests per 10 seconds; Then take action: Block, for 10 seconds; Deploy. The
     free plan gives one rule with those 10-second periods. Only that one address: never
     `/api/sign-in` as a whole, which would also catch delete my account and Apple's notices.
     Be clear what it buys: it does not stop one caller keeping new sign-ins out (question ⑮ on
     the sign-in page says why), and it does not cover the project's `pages.dev` address.
     What it does buy: every ask runs our code, and the free plan runs it 100,000 times a day
     before Cloudflare answers with its own error until midnight UTC. With the rule, one caller
     gets about 17,000 asks a day through to that address.
     Claude checks whether the rule is there with `make hifth-app-site ARGS=--limits` (read
     only): it lists each limit rule's state, the one address it names and its numbers, and
     says whether the sign-in start address is covered as asked here. The saved key was
     refused for this read on 2026-12-23 (403), so until it may read the domain's security
     rules the look answers "not read". Cloudflare's permission list has "Zone WAF Read";
     its pages do not say that is the one this read needs, so check it by running the look
     after the owner adds it. Or the owner reads the Security rules page and says what is
     listed (waiting-list row T14).

     And if the owner chooses to keep sign-in to invited testers (question ⑮, sign-in step 18):
     the owner runs `make hifth-app-invites` in their own terminal. It shows each code once, to
     hand to a tester, and one line starting `SIGN_IN_INVITES=`. The part after the `=` goes on
     the project as the setting `SIGN_IN_INVITES` (not a secret: it holds scrambled copies of
     random codes, never a code). From then on only someone with a code can start a sign-in.
     Never run the command for the owner or read its output: the codes are theirs to hand out.
     To add testers, run it again and add the new copies after a comma. Clearing the setting
     does not close sign-in, it opens it to everyone; `SIGN_IN` is the switch that closes it.
- **Switching sign-in or the copy off again.** Pulling a feature back stops new use. It never
  hides what a reader already has on hifth.app, and never blocks removing it. Either switch can
  be used (2026-12-22):
  - The launch file: take `marks-copy` out, and readers who kept a copy still see it named in
    the Account section and can delete it, in an app version that has that day's change (an
    older version says nothing about the marks, and the copy goes with "Delete my account").
  - The server's switch (`SIGN_IN` not `on`): nobody can start a sign-in or keep a new copy. A
    reader who signed in before can still see their copy, delete it, sign out and delete their
    account, and Apple's notice that a reader left is still acted on. Everyone else hears "not
    found". This needs a release of hifth.app that has that day's change.
- **To try the form locally:** `supabase start` (in a scratch copy if the repo's own is busy, named
  by `SUPABASE_WORKDIR`), then `make hifth-app-serve`, and open http://127.0.0.1:7124/ (press C to
  leave a comment on the page). It reads the local list's address and key from `supabase status`
  and starts the server with Cloudflare's always-pass spam-check secret and a stand-in mailer that
  logs the confirm link (`ev=notify_confirm_link`), never the address. Count with
  `make hifth-app-list-count ARGS=--local`. Without a local Supabase the form says the list is
  not open yet.
- **To check the database's own rules:** `make notify-db-test`. It runs on the Mac Studio, so nothing is needed here.

**Opening the list, in order** (each step checked before the next; backlog rows
`notify-list-data-door`, `notify-list-sender`, `notify-list-not-live`). `make
hifth-app-list-ready` checks every piece below that can be checked from here, one line each;
the same script runs at the start of every session (`.claude/settings.json`, SessionStart) and
stays silent when all is in place, otherwise it names what is missing and the step that fixes it,
and the session asks the owner once:

1. **The web door serves `notify_api` only** (done 2026-12-05). The owner's dashboard steps are
   in the `manage-database` skill, "Re-save the web door's settings". Claude checks with
   `make hifth-app-list-door` (open) and `make db-front-door-live` (0 problems).
2. **The mail sender: Resend's free plan, from `news.hifth.app`** (decided by the owner
   2026-12-05, decision `notify-list-sender`; the reasons and the DNS table are on
   `docs/design/hifth-app-mailing-list.md`). The owner's parts:
   - **a. Account and sending address.** Sign up at resend.com on the free plan. Domains → Add
     domain → `news.hifth.app` (never plain hifth.app, so Apple's mail is untouched); either
     region. Resend shows three records: add them with its **Auto configure** button for
     Cloudflare (used 2026-12-05). It opens Cloudflare in the browser and asks you to confirm
     the records; the browser must be signed in to the Cloudflare account that holds hifth.app,
     not the other one, and nothing is added until you press the confirm button there. Or add
     them by hand in Cloudflare → hifth.app → DNS,
     each **DNS only** (grey cloud): a mail server and a text record at `send.news.hifth.app`,
     a text record at `resend._domainkey.news.hifth.app`. Then press Verify. Done 2026-12-05:
     Resend says Verified. With Resend's newer "Forge" sending, `send.news.hifth.app` is one
     pointer (CNAME) to `send.forge.rmta.net`, which carries the mail server and sender record,
     so look for that pointer, not three separate records. Claude checks with
     `dig MX send.news.hifth.app +noall +answer`, `dig TXT send.news.hifth.app +noall +answer`
     and `dig TXT resend._domainkey.news.hifth.app +noall +answer`. Read the answer lines;
     a `+short` piped through `head` or `cut` printed nothing on 2026-12-05 and looked like
     "missing" when all three were there.
     The root's watch-only DMARC record is already in (2026-12-05) and covers news.hifth.app.
   - **b. A postal address** for the foot of each email (a PO box or a mailbox service), which
     marketing-mail law asks for. The owner names it; it goes in the email's footer.
   - **c. The sending key.** The owner, in Resend: API Keys → Create API key, name
     `hifth-app-list`, permission **Sending access** (not Full access), domain
     `news.hifth.app`; copy it (Resend shows it once). Then in the owner's **own terminal**
     (never with `!` in the chat), in the worktree whose branch will carry the change (the
     loop's `../hifth-walk`, not the main checkout, so the changed `.env.encrypted` can be
     committed on a branch):

     ```
     make env-set NAME=RESEND_API_KEY     # paste at the hidden prompt; re-encrypts .env.encrypted
     # or, with the key on the clipboard:
     pbpaste | make env-set NAME=RESEND_API_KEY
     pbcopy < /dev/null                   # empty the clipboard afterwards
     ```

     Claude never runs either line for the owner, even from the clipboard: saving a secret is
     the owner's (the `secrets` skill).

     Claude then checks, names and shapes only:

     ```
     python3 scripts/env/lib/envfile.py check RESEND_API_KEY .env   # "saved"
     make env-check                       # .env and .env.encrypted in sync
     make env-keys-status                 # the key file still matches LastPass (env-set does not change it)
     make hifth-app-list-ready            # check=resend-key result=ok
     git diff --stat -- .env.encrypted    # one changed file, to commit on the branch by name
     ```

     After the commit, the other checkouts take it with `make env-check`, then (if it reports
     drift) move `.env` aside and `make env-bootstrap`. The key goes on to the site project
     with the Resend sender, as a Pages secret (`make push-secrets ARGS="--pages hifth-app
     RESEND_API_KEY"` reports; `--push` sends, on the owner's yes). Claude never sees the value
     (the `secrets` skill). Whether the key works is proved by the test email in step 3, not by
     a call here: a sending-only key cannot list anything.
3. **The Resend sender is in the form** (built 2026-12-05, test first): with `RESEND_API_KEY`
   set on the site, `pickSender` (`apps/landing/lib/notify.mjs`) sends the confirm email from
   `Hifth <list@news.hifth.app>`, in English or Arabic; a refusal answers "try again later" and
   logs `ev=notify_mail_failed status=N`, never the address or the key. On this laptop the
   stand-in (`MAIL_SENDER=dev-log`) still wins, so trying the form sends no real email. Both
   privacy pages name Resend. Then, the owner, in their own terminal:

   ```
   make hifth-app-site ARGS="--send RESEND_API_KEY"   # sends the saved key as a site secret
   make hifth-app-site                         # lists each site setting: set or not set
   ```

   and the upload (`make hifth-app-publish`, from a clean worktree on main, after the merge).
4. **The list goes live** (`notify-list-not-live`): the owner signs up on hifth.app with their
   own address, gets the confirm email (from list@news.hifth.app; check it is not in spam),
   presses the button, and `make hifth-app-list-count` says 1. Resend → Logs shows the send;
   the Pages project's logs show `ev=notify_mail_sent` or `ev=notify_mail_failed status=N`.
   **Done 2026-12-06.** Resend said "delivered" but the email was in the owner's spam folder;
   "delivered" means the provider took it, so look in spam before suspecting the sender. Getting
   out of spam is backlog row `notify-mail-lands-in-junk`.

**The list's daily tidy** (`apps/landing/tidy/`, backlog row `notify-list-keep-awake`). A small
Cloudflare Worker with no web address runs once a day at 04:17 UTC. It calls one database
function, `notify_tidy`, that deletes addresses left unconfirmed for over 7 days and returns how
many went. The daily call also keeps Supabase's free plan from pausing the database after a week
with no use. Its log line carries only that count (`ev=tidy_ok removed=N`), never an address.

- **To try it on this laptop:** start a local copy, then `make hifth-app-tidy-try`. The repo's
  settings show the list's functions through the web interface (and nothing else), so any local
  copy works. To keep it apart from another session's copy, use a scratch copy: copy `supabase/`
  into a scratch folder, give it a `project_id` and ports of its own there (for example every
  `5432x` port as `5832x`, and the inspector port 8083 as 8183), run
  `supabase --profile ~/.supabase/profiles/hifth.yaml --workdir <scratch> start`, and pass `SUPABASE_WORKDIR=<scratch>`. It runs the real
  Worker in Cloudflare's local runner, presses its timer once, and prints the count.
- **Live since 2026-12-05** (owner's OK; its database change was pushed 2026-11-29).
  `make hifth-app-tidy-live` puts it live again after a change to `worker.mjs`: it uploads the
  Worker, then sends its three settings (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `LIST_KEY`,
  the same values the Pages project holds) without printing them. Cloudflare will not schedule a
  timer until the account has a workers.dev name (error 10063), so the script gave the account
  one, `hifth-app`, the first time; the tidy itself stays off it. The morning after, read the
  run's line in the Worker's logs: `ev=tidy_ok removed=N`. A `tidy_skipped` line names a missing
  secret; `tidy_failed status=…` is the database's answer.

**Backing up what readers gave us** (launch item ㉘). Two stores hold readers' data: the Mac-app
list in Supabase, and accounts on Cloudflare once sign-in is merged. Supabase's free plan keeps
no backups at all (`docs/research/app-launch/research.md`, question 1), and Cloudflare's own undo
for its databases lives inside the same account, so `make hifth-app-backup` copies both to this
laptop. Short version:

- **Practise first, on made-up rows:** `make hifth-app-backup-drill` (Docker running). It starts a
  throwaway Postgres 17, applies the list's migration, adds three made-up people, copies them,
  puts the copy into an empty database and counts them. For accounts it does the same with
  wrangler's local database and sqlite. Before sign-in is merged, point it at the sign-in branch's
  tables: `ARGS="--accounts-migrations ../hifth-auth/apps/landing/migrations"`.
- **Copies are locked, daily, kept 30 days, and also go to iCloud** (owner, 2026-12-08).
  `make hifth-app-backup-key` is the owner's one-time step in their own terminal: it makes the key
  pair and puts the unlock half in LastPass. No passphrase (owner, 2026-12-09): the laptop already
  holds the database passwords, so the lock is for the copies that leave it, and the key never goes
  to iCloud.
  Without it a copy is refused. The daily job (`make hifth-app-backup-install`, from the main
  checkout) runs `make hifth-app-backup-daily` at 11:00, or on waking: copy, check, lock, remove
  the plain file, send the locked copy and the manifest to `Private/hifth/backups` in iCloud, and
  delete copies over 30 days old in both places, keeping the newest complete one whatever its age.
  It holds only the lock half, so it can make copies but never open one. Its log is
  `~/Library/Application Support/hifth-backups/daily.log`; a failed run also shows a Mac notice
  ("hifth backup failed") the same day.
- **A copy needs** `SUPABASE_LIST_BACKUP_URL` (the `list_backup` login) in the saved keys, and for
  accounts, the site's `wrangler.toml` naming the database.
- **How old is the last copy?** `make hifth-app-backup-status`, which fails past two days. A
  session-start hook says the same, and asks, when copies are over two days old.
- **Does a real copy open?** `make hifth-app-backup-open` (the owner) unlocks
  the newest copy into a folder deleted straight after, checks each against the fingerprint taken
  before locking, and stamps the date the status shows.

What is copied and what is not: only `notify.people` from the list (the site's key stays out),
and `accounts`, `apple_tickets` and `marks_copies` from accounts (sign-in sessions and one-time
words are left out, since a reader can sign in again). The readers' kept copies of their marks
reach the real database only on the owner's yes (sign-in ㉑); until then a copy says
`ev=table_not_yet tables=marks_copies` and copies the rest. A copy counts only when it is whole: a Postgres copy
must end with its "dump complete" line, an accounts copy must be whole statements, and each
table's rows must match a count asked of the store itself. Copies go to
`~/Library/Application Support/hifth-backups/copies/` (or `--out`), one folder per run, owner-only,
and never inside a git checkout; copies over 30 days old are deleted. Only counts reach the screen
or the log, never a row. The practice locks and unlocks too, with a throwaway key.

**Every table is decided.** Each store's tables are listed in the script as copied or left out,
with the reason. Before each copy the script asks the store which tables it has, and stops if one
is on neither list. So a new migration that adds a table (say, readers' marks) stops the next
backup until someone adds the table to one list or the other, in the same change as the migration.
A test also reads every accounts migration in the checkout and fails the commit when one makes a
table on neither list, so this is caught before the backup ever runs.
A reader signing up during a copy makes the copy and the count differ, so a mismatch is tried once
more before it counts as a failure. The list's saved address must be the direct or session one
(port 5432); `pg_dump` cannot work through Supabase's pooler on port 6543, and the script says so.

**Putting a real copy back** (with the owner, never alone; only counts on screen):

1. Pick the run folder under `copies/` (or the iCloud copy, if the laptop is gone) and check its
   `manifest.json` says `ok: true`. Unlock each `<store>.sql.cms` with
   `openssl cms -decrypt -binary -inform DER -in <store>.sql.cms -inkey unlock-key.pem -out <store>.sql`
   (the unlock half from LastPass if the laptop is gone), into a folder outside any repo.
2. **The list:** make the empty table first by applying the list's migration to the new database
   (`supabase/migrations/*_notify_list.sql`), then load `list.sql` with `psql -f`. Count
   `notify.people` and compare with the manifest. The site's key is not in the copy, so make a new
   one as the list's setup steps say.
3. **Accounts:** apply the migrations to the empty database (`wrangler d1 migrations apply`),
   then load `accounts.sql` with `wrangler d1 execute <name> --file accounts.sql`. Count
   `accounts`, `apple_tickets` and `marks_copies` and compare. Sign-ins were not copied, so every
   reader signs in again once; their account and their kept marks are still theirs.
4. Write down in launch item ㉘ when it was done and the counts.

The first real copy is also the first test of the real path (the real address, the site's own
Cloudflare settings), so run it with the owner watching.

**What can serve an old file after an upload** (looked at 2026-12-22 and 2026-12-22; question ㉕
on `docs/design/hifth-app-site.md`). Three places, and the release's own look sees none of them:

- **The upload itself** keeps a file it has served for up to one week in each data centre
  (Cloudflare's "Serving Pages" page, "Asset retention"). So an address the new upload dropped
  can still answer for some days where it had been asked for. Ask it with a made-up query
  (`?look=1`) to see what the upload really holds.
- **hifth.app's own cache** keeps pictures, styles, scripts and fonts by their ending, two
  hours when the site gives no cache line. It held 18 of 20 old pictures that way. Since
  2026-12-22 the site's header file gives each such file "ask each time", and the release
  refuses one with no line of its own. Clearing the cache changes the live site and needs the
  owner's yes each time.
- **The browser time** (4 hours on 2026-12-22, read with `make hifth-app-site ARGS=--cache`):
  the domain rewrites a shorter "keep this" time on a cached file up to that. The offline
  worker's file is not delayed by it, because browsers ask for a worker's own file past their
  cache.

So after an upload that changes a picture, compare one picture on hifth.app with the folder by
hand, and say what you saw; do not report "live" from the pages and the commit alone. When
no picture changed, the compare cannot fail. Then read one picture's headers instead, two
hours or more after the upload: the answer's `cf-cache-status` must not be `HIT` (a copy
handed out without asking the upload). Until the first upload with the header lines is two
hours old, `HIT` is expected.

To serve the release folder on Cloudflare's local server, run the `wrangler` program itself from
`apps/landing` (`wrangler pages dev dist --ip 127.0.0.1 --port <n>`). `pnpm exec wrangler` runs
it from the repo's top folder instead, and every address answers "not found" (2026-12-22).

The site has no `_redirects` file on purpose: Cloudflare ignored the app's catch-all rule under
`/read/` as an endless loop, and the app needs none, since it keeps its place after the `#`.
Cloudflare also serves `privacy.html` at `/privacy`, `sources.html` at `/sources` and
`support.html` at `/support`, so `_headers` names those addresses.

To see which answers really get the `_headers` rules, serve the exact release folder with
`wrangler pages dev` (the `run-app` table has the line) and read each address's headers with
`curl -sI`. Cloudflare adds them to the files it serves, not to the answers the server code
writes, and only this showed it (2026-11-15).

The app's pages carry small scripts whose words change with every build. Their safety rule in
`_headers` holds a gap, `{app-inline-scripts}`, that the release fills with each script's
fingerprint, and the release refuses the folder if the gap is left unfilled
(`scripts/shipped.mjs`). That keeps `unsafe-inline` out without copying a fingerprint by hand;
use the same gap for a new page script.

**The support page** (`support.html`, `ar/support.html`) is the address the store listing gives
for help. It says how to send a problem report from the app, naming the buttons by the words the
app shows (`apps/landing/lib/pages.test.mjs` reads them from the app's message files, so a
renamed button fails the test), and lists the problems we know about. **When a fault a reader can
meet opens or closes, update that list in both languages in the same change.** A release missing
either copy is refused.

**The privacy page** covers the apps as well as the list: what stays on the device, the
recitation fetch, the problem report, and accounts. Both copies must have the same sections in the
same order (the same test). When the app starts sending or fetching anything new, say so here in
the same change, and check Apple's privacy file (`native/Hifth/Resources/PrivacyInfo.xcprivacy`)
still agrees.

**The sources page** (`sources.html`, `ar/sources.html`) names every outside source the app is
built on, with its terms and a link. It is written by hand, and `scripts/landing-sources.test.mjs`
holds both copies to `SOURCES.md` row for row, and refuses a short name `LICENSES.md` uses that the
page leaves out. A release missing either copy is refused. To change a source, change
`SOURCES.md` first, then both pages until that test passes.

## Rules

- **Keys:** never print a key or the account ID. `make hifth-app-publish` loads them through
  dotenvx. The script refuses to upload unless the new account's token and ID are both loaded,
  because otherwise wrangler would fall back to its own login, which is the other account.
- **First time on a laptop:** `lpass login` (the owner), then
  `make env-keys-pull && make env-bootstrap`. Prove the keys with `make cf-tokens`.
- **Commands typed by hand use the `hifth` sign-in.** The publish scripts use the saved keys.
  Any other `wrangler` command (looking at a deployment, reading logs) uses a sign-in, and
  wrangler's own `default` sign-in is the other account. So this laptop has a second sign-in
  named `hifth` (made 2026-11-16 with `wrangler auth create hifth`, which opens the browser for
  the owner), tied to folders. Things to know, each checked on wrangler 4.131:
  - It is tied one folder at a time. A new working copy beside the main checkout does **not**
    pick it up and silently uses `default`. Tie each new one:
    `wrangler auth activate hifth <folder>`. `wrangler auth list` shows which folders are tied.
  - `wrangler auth …` refuses to run while a saved key is loaded ("Cannot manage auth profiles
    while CLOUDFLARE_API_TOKEN is set"). The main checkout's `.env` loads one, so run those
    commands from a folder with no `.env`, with the key unset in that shell, and pass the
    folder to tie as the last word.
  - To see which sign-in a folder uses: `wrangler whoami` there prints "Active profile: hifth".
    In the main checkout the saved key wins over the sign-in, which is what the scripts want.
  - Cloudflare marks these commands experimental, so check `wrangler auth --help` if one fails.
- **Deleting a folder Finder is writing to.** Removing the old release folder failed with
  "directory not empty" while Finder kept adding `.DS_Store` to it, and retrying never wins.
  Move the folder aside first, then delete the moved copy (`docs/issues/old-folder-written-to-while-deleted.md`).
- **A list drawn from a page, counted against the page.** The dev side bar listed 9 panels
  where the features page showed 11, because it matched a card's class exactly and two cards
  carry a second class. Before calling such a list done, count what the page shows and what
  the list shows.
- **The Cloudflare Pages project** is `hifth-app` unless `HIFTH_APP_PAGES_PROJECT` says otherwise.

## Scripts — when to use each

| Script | What it does | When to reach for it | Command |
|---|---|---|---|
| `scripts/hifth-site.mjs setup` | Reads a site's settings file (`apps/<name>/site.json`) and says whether its project, address, address record, own database and sign-in rule are in place. With `--make`, adds what is missing except who may sign in; never replaces anything. The design pages' set-up uses the same code | Before a new Hifth site goes live | `make site-setup SITE=contribute` (`ARGS=--make` with the owner's yes) |
| `scripts/hifth-site.mjs check` | Puts together the folder an upload would send, with the shared page parts, and builds the server code. Names any file a page asks for that would not be sent | After changing a site, and before asking to put it live | `make site-check SITE=contribute` |
| `scripts/release-hifth-app.mjs check` | Makes a clean copy of main as GitHub has it in a scratch folder (no ignored files, so no private pitch folder, and nothing uncommitted), installs its packages, builds it (make site), puts the release folder together there, and refuses it if it holds anything extra | Before every release; to see what would go up | `make hifth-app-check` (`ARGS=--no-build` looks at this laptop's last build instead, as a look only) |
| `scripts/release-hifth-app.mjs prepare` | Builds and checks the release folder like `check`, without asking for a merged commit (what would stop a release is listed, not refused). After the check, it adds the local-only side bar (see `dev-sidebar.mjs`), every design page and written note under `/docs/design/`, and the features page from `../hifth-walk/.dev-hub` under `/dev-hub/` when that folder is there. It leaves the script rule (`Content-Security-Policy`) out of the local copy's `_headers`, because the side bar and the comment button are written into each page and the rule would block them; to look at the pages with the rule on, serve the folder `check` builds (`cd apps/landing && wrangler pages dev dist`). It clears the old folder by moving it aside first, because Finder can write into a folder while it is being deleted | First half of looking at hifth.app on this laptop | `make hifth-app-serve` runs it (`ARGS=--no-build` reuses the last build) |
| `scripts/release-hifth-app.mjs serve --port N` | Serves the prepared folder with Cloudflare's local server, the spam check's always-pass test keys, and the local Supabase list when one is running | Second half; `make hifth-app-serve` has the comment server start it behind itself, so http://127.0.0.1:7124 has the Comment button | `make hifth-app-serve` |
| `scripts/release-hifth-app.mjs publish` | The check, then keeps the live release's app files (`carry-previous.mjs`), then `wrangler pages deploy` from the clean copy with the saved keys, then verify | To release hifth.app | `make hifth-app-publish` (`ARGS=--no-carry` for the very first upload only, when nothing is live yet) |
| `scripts/carry-previous.mjs` | Reads the list of app files the live site's offline worker holds, and copies into the new release each script or style the new build no longer has, so a page a reader opened before the upload keeps working (launch item ㉔). Only the live release's own list is read, so a file is kept one release, then goes. Refuses the upload if the live site answers but a file cannot be fetched, or comes back as a page | Changing how old files are kept across a release | imported by `publish`; tests: `node --test .claude/skills/deploy-site/scripts/carry-previous.test.mjs` |
| `scripts/release-source.mjs publish --to <repo>` | Puts the source of one release in the public source repo: one commit holding exactly the released commit's files, on top of the release before it, tagged `release-<first 12 of the commit>`, signed by the project, never carrying this repo's history. A release that is already public is left alone, even an older one, and the branch and tag go up together | Before each release's upload, for the commit that release built, once the repo is private and the public source repo exists (waits on the owner; docs/design/laptop-publish.md). The app links that tag only when `SOURCE_COPY` in `apps/web/src/provenance.ts` is set | `make hifth-app-source TO=<repo> COMMIT=<released commit>`; tests: `node --test .claude/skills/deploy-site/scripts/release-source.test.mjs` |
| `scripts/tidy-live.mjs` | Puts the list's daily tidy (`apps/landing/tidy/`) live on the hifth account: gives the account a workers.dev name if it has none (Cloudflare's timers need one), uploads the Worker, then sends its three settings on standard input, never printed. Refuses unless the saved token and account id are loaded; masks any id in wrangler's output. First run 2026-12-05 | After a change to the tidy's `worker.mjs` or its settings | `make hifth-app-tidy-live`; tests: `node --test .claude/skills/deploy-site/scripts/tidy-live.test.mjs` |
| `scripts/tidy-runs.mjs` | Did the list's daily tidy run and finish? Asks Cloudflare's analytics how many runs of `hifth-app-list-tidy` each day finished or threw (a failed tidy throws, so finished means `ev=tidy_ok`); the Worker keeps no log of its own. Read-only; prints dates and results only. Needs Account Analytics: Read on the saved token. First run 2026-12-07: 6 and 7 December finished | The morning after the tidy goes live or changes; whenever the list looks stale | `make hifth-app-tidy-runs` (`ARGS="--days 14"`); tests: `node --test .claude/skills/deploy-site/scripts/tidy-runs.test.mjs` |
| `scripts/put-back.mjs` | Asks Cloudflare which upload of the site is live, and points hifth.app at the finished production upload before it (Cloudflare's "rollback"), then looks at the live site for that upload's commit. A release from before 2026-12-22 tells browsers the page index never changes; the look prints that as known and the put-back is not failed by it. Anything else the look finds fails it. Previews never count. `list` shows the uploads; `run --dry` names the one it would put back; `run --to <commit>` picks one by the first 7 or more characters of its commit. Refuses unless the saved token and account id are loaded, and prints neither | The release just published is broken, before the fix is ready | `make hifth-app-put-back` (`ARGS=list`, `ARGS="run --dry"`, `ARGS="run --to <commit>"`); tests: `node --test .claude/skills/deploy-site/scripts/put-back.test.mjs` |
| `scripts/release-hifth-app.mjs verify` | Looks at the live site as a reader's browser does | After a release; when someone asks if hifth.app is live | `make hifth-app-verify` (`ARGS="--url https://x.pages.dev"` for a preview) |
| `apps/web/e2e/landing-shots.spec.ts` (a Playwright file, not a script here) | Builds the plain public app and photographs it for the front page: the laptop, phone and iPad-with-pen views and one picture per feature, into `apps/landing/shots/` as JPEGs. Each picture checks the screen shows what it is meant to before it is taken. Never from the pitch build | After a change to how the app looks that the front page's pictures show; before a release that changes the front page | `make landing-shots` |
| `scripts/list-ready.mjs` | Checks everything the sign-up list needs: the watch-only mail record, Resend's sending pointer and signing key (public DNS), the list's saved settings and the Resend key by name (read from `.env.encrypted`, never decrypted), and the database door (one call with the public key). Names and states only; a check that could not run says so. With `--session-start` it is silent when all is in place, and otherwise names what is missing, the fixing step, and tells the session to ask the owner | Before opening the list, after any step of "Opening the list, in order"; it also runs at every session start | `make hifth-app-list-ready`; tests: `node --test .claude/skills/deploy-site/scripts/list-ready.test.mjs` |
| `scripts/list-door.mjs` | Asks the list's Supabase Data API, with the publishable key, for a function that does not exist, and prints the status only. "No such function" means the form's calls can reach the list; anything else means every sign-up gets "try again later". Reads and writes nothing | After any change to the list project's settings; when the form says try again later | `make hifth-app-list-door` |
| `scripts/list-count.mjs` | Asks the Supabase database how many people are on the Mac-app list and how many still have to confirm, and prints those two numbers only; an answer holding anything else is refused. The password goes in the environment, never on the command line | When someone asks how many signed up; after a sign-up test on the live site | `make hifth-app-list-count` (`ARGS=--local` for the copy on this laptop) |
| `scripts/first-upload.mjs` | Says whether hifth.app is ready for its first upload, one ✓ or ✗ line per need, from Cloudflare (with the saved keys) and from origin/main. Prints names and set or not set, never a value, token, account or database address | Before walking the owner through the first upload, and after each step they finish | `make hifth-app-ready`; tests: `node --test .claude/skills/deploy-site/scripts/first-upload.test.mjs` |
| `scripts/invite-codes.mjs` | Makes invite codes for sign-in's tester stage (16 letters and digits each, 80 random bits) and prints them once, with the one line for the `SIGN_IN_INVITES` setting, which holds only their scrambled copies. Saves nothing. It shares the code's rules with the server (`apps/landing/lib/invites.mjs`) | The owner, in their own terminal, when testers are invited or more are added. Claude never runs it for real codes | `make hifth-app-invites` (`ARGS="--count 12"`); tests: `node --test .claude/skills/deploy-site/scripts/invite-codes.test.mjs` |
| `scripts/invite-codes.mjs --dev` | Makes developers' keys for the one shared account, dev@hifth.app (sign-in question ㉓), with the line for the `SIGN_IN_DEV_TOKENS` setting. A key sent as `{"token": "…"}` to `POST /api/sign-in/dev` gives a week-long session on that account, without Apple; "delete my account" is refused there | The owner, in their own terminal, when a developer or a test script needs to be signed in. Claude never runs it for real keys | `make hifth-app-dev-keys` (`ARGS="--count 3"`) |
| `scripts/site-setup.mjs` | Sets up hifth.app's project before the first upload, with the saved keys: `--attach` attaches hifth.app (once), `--point` points hifth.app's own address at the project (a proxied CNAME in place of its old address records; mail and other names are left alone, and the old records are printed first so they can be put back), `--send NAME,…` sends saved settings as secrets (only the email form's four), and with neither it says how the domain stands and which of the four are set. The account is the saved one; `--account <id>` is optional and, if given, must match it. Prints names, set or not set, and Cloudflare's error codes only. `--no-counting` switches off Cloudflare's automatic visitor counting for hifth.app (the saved key was refused for it on 2026-11-30, so the pages' no-transform header does the job; this is the second way). `--dmarc` adds the watch-only mail record at `_dmarc.hifth.app` (`p=none`, reports to hello@hifth.app): no mail is refused, and it never adds a second record, since two make receivers ignore both; SPF and MX are left alone. `--spf-tidy` takes the old registrar's mail forwarding out of hifth.app's sender list (SPF) and keeps the rest, editing the one record in place; no list, or two, is shown and nothing is changed (run 2026-12-08). `--cache` only reads: it says how long the domain tells browsers to keep a cached file (the browser time) and counts the domain's cache rules and page rules, the three things that can keep a visitor on a file from before an upload; the saved key was refused for the cache rules on 2026-12-22, and the look says so. `--google-verify <line>` adds the site-check line Google Postmaster Tools hands out (`google-site-verification=…`, or just the token) to hifth.app; it only adds, never a second copy, and refuses a line not in Google's shape before calling Cloudflare. `--limits` (read only) lists the domain's limit rules, each as on or off, the one address it names and its numbers, never a rule's id, and says whether the address that starts a sign-in is covered as step 5 above asks; a rule written any other way is called unreadable, not guessed at. First run 2026-11-29 attached hifth.app and set the spam check's secret | Once before the first upload, on the owner's yes; again when the list's three settings are saved; `--dmarc` once, to start the mail reports; `--limits` after the owner adds the limit rule, and before sign-in opens to everyone | `make hifth-app-site ARGS="[--attach] [--point] [--dmarc] [--spf-tidy] [--google-verify LINE] [--no-counting] [--cache] [--limits] [--send …]"`; tests: `node --test .claude/skills/deploy-site/scripts/site-setup.test.mjs` |
| `scripts/list-settings-save.mjs` | Reads the linked Supabase project's address and its publishable key (only that one; a secret or older key is refused), saves both in the keys file and its encrypted copy, and sends them to the site. Never prints either. `--account <id>` optional, as for site-setup. First run 2026-11-30 | The list's first setup, or after a new publishable key | `make list-settings-save`; tests: `node --test .claude/skills/deploy-site/scripts/list-settings-save.test.mjs` |
| `scripts/list-key-rotate.mjs` | Makes a new key for the email list and puts it in all three places without showing it. First its SHA-256 hash goes into the live list, so the site never holds a key the list refuses. Then the key goes into the keys file and its encrypted copy (the same writer `make env-set` uses), then to the site as a secret. Older keys keep working until `--retire`, which removes every hifth.app key but the saved one. `--account <id>` optional, as for site-setup | The list's first setup, and whenever the key may have leaked; `--retire` after the next upload | `make list-key-rotate ARGS="[--retire]"`; tests: `node --test .claude/skills/deploy-site/scripts/list-key-rotate.test.mjs` |
| `scripts/turnstile-widget.py` | Looks for the spam check's widget for hifth.app on the new Cloudflare account and prints its public site key. With `--make` it makes the widget if there is none, then saves its secret as `TURNSTILE_SECRET` and its public site key as `HIFTH_APP_TURNSTILE_SITEKEY` through `scripts/env/env-set.sh`. The repo's front page keeps Cloudflare's test key so the form works on this laptop; the release puts the saved site key into its own copy of the page, in both languages, and refuses a copy that kept the test key. The token, account ID and secret are never printed. The token needs the Account, Turnstile, Edit permission; without it Cloudflare answers "Authentication error" (seen 2026-11-14). On 2026-11-18 the saved token could list widgets (there were none yet). `--signed-in` uses the wrangler sign-in "hifth" instead of the saved token, captured and never printed; that sign-in can make widgets, and made hifth.app's on 2026-11-29 | Once, before the first release; to read the site key again | `make hifth-app-turnstile` (`ARGS="--make --signed-in"` to make it) |
| `scripts/apple-sign-in-key.mjs` | With no word, asks Cloudflare whether the three Sign in with Apple settings are saved on the project and prints "set" or "not set" for each, never a value. With `--save <AuthKey_<id>.p8>` (the owner, in their own terminal) it first checks the file is named the way Apple names it, is a P-256 private key, is readable by its owner only and sits outside the repo, then sends the key, its id (from the file name) and the team id (`scripts/lib/signing-team.mjs`) as secrets, and checks. Refuses unless the saved token and account id are loaded. The first check, 2026-11-18, said not set three times | Once, when the owner has made the key (app-setup step ⑥); after any key change; when sign-in's account deletion says it cannot reach Apple | `make hifth-app-apple-key` (`ARGS="--save <file>"`, owner only); tests: `node --test .claude/skills/deploy-site/scripts/apple-sign-in-key.test.mjs` |
| `scripts/try-tidy.mjs` | Runs the list's daily tidy Worker once in Cloudflare's local runner, against the local Supabase copy only, presses its timer, reads its `ev=tidy_` line and says how many unconfirmed addresses it removed. Refuses when no local copy with a web interface is running | After changing the tidy Worker or its database function, before it is put live | `make hifth-app-tidy-try` (`SUPABASE_WORKDIR=<scratch copy>`, `ARGS="--port <n>"`); tests: `node --test .claude/skills/deploy-site/scripts/try-tidy.test.mjs` |
| `scripts/backup-reader-data.mjs` | Copies readers' data (the list, and accounts) to this laptop, checks each copy is whole and its rows match the store's own count, locks it with openssl, sends the locked copy to iCloud with `--mirror`, keeps 30 days owner-only outside any repo, and writes a manifest of counts. `key` makes the key pair (owner); `open` unlocks the newest copy and checks it (owner); `drill` does copy, lock, unlock and put-back on made-up rows in throwaway databases; `status` says how old the last copy, practice and unlock are (`--session-start` for the hook). Prints counts only | After any change to the list's or accounts' tables (drill); to see if copies are current; the owner's key and open steps | `make hifth-app-backup-key`, `make hifth-app-backup-daily`, `make hifth-app-backup-open`, `make hifth-app-backup-drill` (`ARGS="--accounts-migrations <folder>"`), `make hifth-app-backup-status`; tests: `node --test .claude/skills/deploy-site/scripts/backup-reader-data.test.mjs` |
| `scripts/hifth-daily-backup` | The launcher the daily job starts (named so macOS shows what it is); sets the PATH launchd lacks and runs `make hifth-app-backup-daily` from the main checkout, logging to `daily.log` | Started by launchd only | `launchctl kickstart gui/$(id -u)/com.omars-lab.hifth.daily-backup` to run it now |
| `scripts/install-daily-backup.py` | Builds and loads the daily job's launchd file with this Mac's paths; refuses from a worktree | Once, after the owner makes the key; `--remove` takes it out | `make hifth-app-backup-install` (`ARGS=--remove`) |
| `supabase/tests/notify_list.test.sql` (database checks, not a script here) | Proves the public key alone cannot read the list or the keys, the site key is needed, a repeat sign-up answers the same, only the latest confirm code works, and leaving removes the row | After changing the list's database part | `make notify-db-test` (`supabase start` first) |
| `scripts/shipped.mjs` | The lists of what may and may not go up, and the folder check | Changing what the site may hold | imported; tests: `node --test .claude/skills/deploy-site/scripts/shipped.test.mjs` |
| `scripts/app-links.mjs` | Writes and checks the file at `/.well-known/apple-app-site-association` that tells Apple which hifth.app links open the iPad and iPhone app (launch item ⑨). The release fills in the Apple team's id from this laptop's signing setup (`scripts/lib/signing-team.mjs`, shared with the store build check), so the id is never in the repo, and no message ever prints it. Once published, though, the id is public: it is in this file for anyone to read, which Apple requires and every app that opens links does. It is not a secret, but the first upload is the first time it appears in public, so the owner hears that before the upload (the launch goal's waiting list, item 1). It claims only the reader's addresses with a mus'haf place, the same ones the app takes (`Route.swift`). With no signing team, a release is refused and `check --no-build` leaves the file out with one line. `_headers` serves it as JSON, never cached; `verify` checks it answers with no redirect, since Apple follows none | Changing which links open the app, or adding a mus'haf the app ships | imported by `check`, `publish` and `verify`; tests: `node --test .claude/skills/deploy-site/scripts/app-links.test.mjs` |
| `scripts/dev-sidebar.mjs` | The side bar on every local front page, design page and the features page (never in the app, never on the live site). Its groups: the front pages, then each section of the features page with its cards (pitch-only cards tagged), then the design pages. It lights the page you are on, folds to icons on a laptop and becomes a Menu drawer on a phone. The release check refuses its marker and `dev-hub/` if either reaches a folder going up | Changing the side bar's groups or looks; a new feature card or design page needs nothing, it is read from the pages | imported by `prepare`; tests: `node --test .claude/skills/deploy-site/scripts/dev-sidebar.test.mjs` |
| `scripts/design-site.mjs` | The design pages' own site, design.hifth.app (Cloudflare project `hifth-design`). `setup` says whether the project, its address and its record are there and, with `--make`, adds what is missing without replacing another record; `publish` builds from a clean copy of origin/main (or `--commit`), stages the pages plus only the app pictures they link to and a no-transform header file, uploads, leaves the commit it was built from at `docs/published.txt`, then checks every page answers without Cloudflare's counting script (a page not served yet is asked again, up to four times, five seconds apart); `verify` is that check alone, asking once; `behind` counts the page changes merged to main since the last upload (the session-start hook runs it, silent when current, no keys needed) | After a merge that changes a page under `docs/`; `setup` once, or when a check says something is missing; `behind` when the session start says the site is behind | `make design-site-setup [ARGS=--make]` · `make design-site-publish [COMMIT=<sha>]` · `make design-site-verify` · `make design-site-behind`; tests: `node --test .claude/skills/deploy-site/scripts/design-site.test.mjs` |
| `scripts/scan-pages.mjs` | The look through the design pages before they go up: keys, mail addresses and project ids (gitleaks, with the repo's rules), the Apple team's number, device ids, home folders, private network names, the private build's folder, and the raw backlog, which lists security steps still to do. Names the file and line, never the value; anything found, or a look that cannot run, stops the upload. It cannot read a picture or judge prose | `design-site.mjs publish` runs it every time; by itself after changing a page that talks about security | `make design-site-scan [COMMIT=<sha>]`; tests: `node --test .claude/skills/deploy-site/scripts/scan-pages.test.mjs` |
| `scripts/dev-designs.mjs` | Lists every options page and written note for the side bar, newest commit first, and draws each note (its pictures, diagrams and highlighted boxes) as a page. The release check refuses `docs/` if it ever reaches a folder going up | Changing how notes are drawn or listed; a new design page needs nothing, the list is read from the folders | imported by `prepare`; tests: `node --test .claude/skills/deploy-site/scripts/dev-designs.test.mjs` |
| `scripts/live.mjs` | The look at the live site | Changing what verify asks for | imported; tests: `node --test .claude/skills/deploy-site/scripts/live.test.mjs` |

All the tests run with `pnpm test:scripts`.
