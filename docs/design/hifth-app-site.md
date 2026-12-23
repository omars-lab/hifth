# What does someone see when they type hifth.app?

**Short version:** hifth.app gets a front page. It says in one line what Hifth is for, opens the
web app (which moves to hifth.app/read), says the Mac app is coming soon, and lets a reader leave
an email to hear when it ships. The full plan, with every step, is in
[the hifth.app plan](../../.claude/plans/hifth-app-site.md).

**What it changes for a hafiz:** a short address to remember and to pass to a friend, and one
place to hear when the Mac app is out. The pages, marks and look-alike jumps are unchanged.

**What is settled (owner, 2026-11-11):**

- The page says "Mac app — coming soon", with no store name and no store badge.
- The web app moves to hifth.app/read now. Readers at the old address are offered a way to carry
  their marks across.
- The page collects emails for one "it's out" message. It keeps nothing else, and it has no
  sign-in button.
- It is hosted on Cloudflare Pages, on the new account that holds hifth.app.

**How it is kept safe** (what a visitor can send, what is checked, who can read the email list,
where the keys live, and what is still open) is in [the site's security page](hifth-app-security.md).

## Open questions, and what would answer each

### ① Is hifth.app live, with the app at /read and the email form working? · **done**

**Done 2026-12-09:** yes. The front page, the app at /read and the form are live; the first sign-up came on 2026-12-06.

Not yet. The front page and the privacy page are drawn and checked on a laptop and a phone-width
screen. The release tool is built and tested (④). The email form's server part is built (⑥).
The app runs under /read (checked 2026-11-12), and the way to carry marks across is built and
tested, but switched off until hifth.app is live (⑦).

What would answer it: hifth.app and hifth.app/read open in Firefox and Chrome; a throwaway email
signs up and leaves again; marks made at the old address arrive at the new one.

### ② Can the "what each commit was for" picture open from the local hub? · **fixed**

Yes (2026-11-11). It used to open only as a file on disk, from whichever folder had drawn it, so
it had no place on the local hub. Now the app's development server hands it over at /intent/,
and the hub lists it as a private, local-only page. A production build never includes it, and
the route serves that one page and nothing else from the repository. Draw or redraw it with
`make intent`.

### ③ What contact address does the privacy page give? · **fixed**

The privacy page tells a reader how to have their email removed without the link in the email.
It needs an address the owner reads. Until the owner picked one, the page showed a placeholder,
and the release check refused it.

Done 2026-11-14: the owner picked hello@hifth.app. Both privacy pages, English and Arabic, link
to it, and a test holds both to it. The address has to exist in the owner's iCloud+ mail for
hifth.app before the site goes live.

### ④ Has the release tool ever put hifth.app up? · **done**

**Done 2026-12-09:** yes, first on 2026-11-30 and again since (latest 2026-12-08), each passing its live check.

Not yet. `make hifth-app-check` is proven on a real build: it refused exactly the four real
problems and nothing else. The last look at the live site is proven against Cloudflare's own
local server (see `docs/issues/hifth-app-unknown-addresses.md`). The upload itself has never
run. Before it can:

- the Cloudflare Pages project `hifth-app` has to be made on the new account, with `main` as
  its live branch and hifth.app attached to it;
- the keys have to be on this laptop (`lpass login`, then `make env-keys-pull env-bootstrap`);
- ③ and ⑤ have to be answered, or the check refuses the pages;
- the email list's database has to be made (⑥), or the check refuses the site's settings.

One thing still points at the old setup: `make deploy-cloudflare` publishes with wrangler's
own login, which is the other account. It gets pointed at hifth.app, or retired, once the
first upload works. (The `app-setup` skill named hifth.bytesofpurpose.com/share for Cloudflare;
since 2026-11-12 it names hifth.app.)

What would answer it: `make hifth-app-publish` from a clean worktree at origin/main, ending in
its own "live" line, and a look at hifth.app in Firefox and Chrome.

### ⑤ Which spam-check key does the email form carry? · **answered**

**Answered 2026-11-29.** The widget for hifth.app is made on the new account, with the wrangler
sign-in named "hifth" (the saved key could not make widgets; the sign-in can). Its secret and its
public site key are saved in the encrypted keys file and were never shown. The release puts the
site key into its copy of the page and the secret into the site's settings.

The front page carries Cloudflare's published test key for its spam check (Turnstile), which
lets every robot through. The release check refuses it. The real key comes from the new
Cloudflare account, when the owner makes the Turnstile widget for hifth.app. Its secret half
goes in as a Pages secret, never in the repository.

**How the real key gets in (2026-11-18).** The page in the repo keeps the test key, because the
real widget answers only on hifth.app, so a real key in the repo would break the form on this
laptop. Making the widget (`make hifth-app-turnstile ARGS=--make`) saves its public site key
beside its secret, as HIFTH_APP_TURNSTILE_SITEKEY, and the release puts that key into its own
copy of the page, in both languages. The release check still refuses a copy that kept the test
key, so a release without the saved key cannot go up. `make hifth-app-ready` says whether the
key is saved. What is left: the owner makes the widget.

### ⑥ Does the email form keep an address? · **fixed**

Live since 2026-12-06: the owner signed up on hifth.app, confirmed from the email, and the list counts 1. Before that it worked on this laptop (2026-11-12). It was tried on Cloudflare's own local server, with the real
spam check in its test setting. From the page at phone width, an address went in and the page
said "You're on the list". The same address again said "already on the list", and a bad one was
turned away. The leave link took the address off, and the list was back to zero.

How it works:

1. The page sends the address and the spam-check answer to `/api/notify`.
2. The server asks Cloudflare once whether the spam check passed, and on which site. An answer
   can only be checked once, so it never asks twice.
3. It keeps three things: the address, the date, and a random key for the leave link. It keeps
   nothing else.
4. The leave link, `/api/unsubscribe?t=…`, says the same thing whether or not it matched. The
   link can't be used to find out whether an address is on the list.

2026-11-12: the owner chose Supabase, not Cloudflare's database, for the list. What changes
because of that (the form's server code, the leave link, the privacy page, the form's wording)
is in [the notify list's design](hifth-app-mailing-list.md), with its own open questions.

The answers never repeat the address. The tests use made-up addresses only.

The code is in `apps/landing/lib/notify.mjs`, with its tests next to it. Cloudflare's
small entry files are in `apps/landing/functions/api/`, the list's table and database functions
in `supabase/migrations/20261113000001_notify_list.sql`, and the site's Cloudflare settings in
`apps/landing/wrangler.toml`.

What is left before it is live:

- push the list's database part to the real Supabase project, with the real site key's hash;
- put the four Pages secrets in: the project's address, its public key, the site key and the
  spam check's secret (⑤);
- choose the service that sends the confirm email (decision `notify-list-sender`);
- sign up on the live site with a made-up address, see `make hifth-app-list-count` go up by one,
  leave with the link, and see it go back down.

The count is built: `make hifth-app-list-count` asks the database for two numbers alone (on the
list, and still to confirm) and refuses an answer that holds anything else, so it can never put an
address on the screen. On this laptop, `ARGS=--local` counts the local copy.

Until the secrets are set, the live form says the list is not open yet.

### ⑦ Can a reader at the old address bring their marks to hifth.app? · **fixed**

Yes, since 2026-12-03. The card is on at the old address. It works in tests in Chrome, Firefox
and iPhone Safari (since 2026-11-12), and it was tried live once it published: three made-up
bookmarks carried in Chrome and in Firefox, and hifth.app/read said "3 items came across from the
old address" both times.

**Why it is needed.** A browser keeps a site's saved things under the site's exact address. A
reader's bookmarks, notes and look-alike jumps at blog.bytesofpurpose.com stay there; hifth.app
opens empty.

**What the reader sees.** A card at the foot of the page, at the old address only (never in the
iPad or Mac app): "Hifth has moved to hifth.app". It has two buttons:

- **Carry them to hifth.app** opens hifth.app/read in a new tab, and the marks arrive there. The
  new tab says how many came across, and the card says how many were carried. From then on the
  card offers **Open hifth.app** instead.
- **Later** puts the card away for a week.

If hifth.app doesn't answer within 15 seconds, or the browser stops the tab from opening, the card
offers **Save to a file**. The reader can then load that file at hifth.app, as they can today.

**How it works.**

```mermaid
sequenceDiagram
  participant Old as old address
  participant New as hifth.app/read
  Old->>New: opens it in a new tab (#/carry)
  Note over New: waits until its own bookmarks are read in
  New->>Old: ready
  Old->>New: the same file "Save to a file" writes
  Note over New: loads it like "Load from a file", adds, never replaces
  New->>Old: done, N items
```

- Each side listens only to the other's exact address, and only to the tab it opened or was
  opened by. Any other page that sends the same message is ignored. A test checks this.
- Loading adds to what hifth.app already holds; nothing there is replaced. Building the carry
  found a real fault here, now fixed with a test. A bookmark loaded in the moment before the
  saved ones were read in wrote a list holding only itself, so the saved ones were lost on disk.
- A reload of the new tab doesn't take the file again.
- hifth.app must never send the header that cuts a new tab off from the page that opened it
  (Cross-Origin-Opener-Policy). The release check refuses it, with a test.

What comes across, and what only comes when the reader says so, is ⑧.

**Where the app lives under /read.** The app's offline helper (its service worker) covers
`/read/` and nothing above it, so the front page is never cached as part of the app. The app keeps
its place after the `#` in the link, so every link asks for `/read/` itself. That means there is
no catch-all rule sending unknown paths to the app; a mistyped path gets the site's "No page here"
page.

The rules are in `apps/web/src/moved.ts`, with tests beside it. The card is
`apps/web/src/components/MovedSheet.tsx`, the new tab's half is `apps/web/src/useCarryIn.ts`, and
the browser test is `apps/web/e2e/carry-marks.spec.ts`. The test stands in for the two addresses
with `localhost` and `127.0.0.1`, which a browser keeps apart like two sites.

### ⑧ What does a reader leave behind when they carry their marks across? · **fixed**

The carry brings what the saved file holds: bookmarks, notes and look-alike jumps. Three things
were left at the old address, because the app keeps them in a different store:

- where the reader left off, so hifth.app opened at the first page. **Now carried** (12 November
  2026): the new tab opens on the page the red ribbon marks. If hifth.app already has a place that
  moved more recently, that one is kept. The new tab reads its own place the moment it opens, so a
  slow carry can't lose to the first page the tab itself recorded while it waited. The new tab
  says it is ready only once it knows the edition's pages, so a place that arrives early is not
  turned away. A page the edition doesn't have is ignored. The browser test checks all three in Chrome, Firefox and
  iPhone Safari.
- the revision record (what the reader has opened: which ayahs, when, and where they marked a
  mistake). **Now carried, only when the reader ticks its box** (12 November 2026). The owner's
  answer: the reader decides who sees their data, so it is never folded into "Carry them". The
  card has its own box, unticked, that says what goes and to whom: "Also send what I have opened
  … It goes to hifth.app in this browser, and nowhere else." The box stays on the card after the
  marks have gone, and then the button reads "Send what I have opened", so a reader who left it
  unticked can send it later. Nothing in the record is trusted at the new address: each look is
  checked, filed by its own day, dropped if it is older than the 400 days the app keeps, and
  skipped if hifth.app already has it, so sending twice counts nothing twice. The privacy check
  now names this as the record's one way out and fails if the app hands the record to anything
  else. The browser test checks, in Chrome, Firefox and iPhone Safari: unticked sends no looks,
  ticked brings them, and sent twice they are not doubled. It is listed as a way out in the
  "who has my data" question ([sharing ⑮](sharing-between-readers.md)).
- their settings (language, layout, sizes), so hifth.app opened in the default language. **Now
  carried** (12 November 2026): every choice the reader made comes across, unless hifth.app
  already has its own choice for it. What stays behind is listed by name: the card's own record
  of the carry, notices put away, what this browser heard or kept of a recitation, and the
  databases (the marks go by the file; the revision record waits for its own choice). A unit test
  finds every name the app saves under and fails on a new one until someone sorts it, so a
  private record can't ride along by being new. Settings are read as the app starts, so the new
  tab reloads once, and only after the marks and the place have been saved. The browser test
  checks the marks, the place and a setting after that reload, ten times over in Chrome, Firefox
  and iPhone Safari. It could not make a save get cut off even with the wait removed, because the
  browser saves in order and the place goes last; the wait stays as a safeguard. The card now
  says "bookmarks, notes, jumps and settings".

Where they left off mattered most: a hafiz who carried across and landed on page one had to find
their place again by hand.

Room was found first, as the owner chose (12 November 2026): the words table lost 4.1 KB of lines
that only copied messages across. The settings carry took 0.3 KB of it, and the record's box
1.2 KB.

`www.hifth.app` is a separate address with its own store as well, so every link sends readers to
`hifth.app` itself.

**Later: what will hifth.app need someday?** Each of these waits on something, so the roadmap files it under later. Signing in is not here:
it is item ⑨ of [sharing between readers](sharing-between-readers.md), which now says what we
know about Sign in with Apple. Moving the domain's registration to Cloudflare is item ⑭ there.

### ⑨ Can a tapped hifth.app link open the app instead of the browser? · **blocked**

Apple opens an app from a link only when the site holds a small file naming the app, at
`hifth.app/.well-known/apple-app-site-association`, and the app is signed by the team that file
names. What would answer it: that file on the site, and a tapped link on an iPad opening the app.
Waits on the apps being signed with the paid Apple team.

### ⑩ How does the list hear that the Mac app is out? · **blocked**

The notify-me form keeps addresses but sends nothing; Cloudflare cannot send mail to any address
by itself. Needs a mail service chosen, and one email written with the way to leave in it. What
would answer it: a test send to a made-up address on our own domain arriving with a working
leave link. Waits on the Mac app shipping.

2026-11-12: which mail service is now an open decision, with Resend's free plan recommended, in
[the notify list's design](hifth-app-mailing-list.md).

### ⑪ When does the page name the App Store, with Apple's badge? · **blocked**

The page says "Mac app — coming soon" (the hifth-app-site decision). Apple's badge is meant to
point at a live listing. Waits on the licence reading that decides whether Hifth can be sold on
the App Store, and then on the listing going live.

### ⑫ Could Cloudflare publish hifth.app by itself on each merge? · **done**

Today both sites go up from this laptop, as the owner chose on 2026-11-17 (laptop-publish). What
was checked on 2026-12-10:

- **Cloudflare cannot take over the sites we have.** Its docs: "If you choose Direct Upload, you
  cannot switch to Git integration later." Building on each merge means two new Cloudflare
  sites, both addresses moved onto them, and Cloudflare given read access to the repository,
  which the owner grants in Cloudflare's dashboard.
- **Only part of the checks could run there.** A build there times out after 20 minutes, and the
  browser tests alone take about that long. The release check could run; the browser tests
  would stay on the laptop.
- **The private pitch folder is not in the repository** (it is ignored), so keeping it out costs
  nothing.

**What was built meanwhile, for the design pages:** each upload now leaves the commit it was built
from on the site, and every session starts by counting the page changes merged since then. A
forgotten upload is said out loud at the start of the next session, with the command
(`make design-site-behind` asks the same any time). hifth.app itself still goes up only as a
deliberate release.

**Decided 2026-12-10 (owner): no.** Both sites keep going up from the laptop, as chosen on
2026-11-17; the session-start check is what stops a forgotten upload. Recorded in
[the RAID log](../raid.md) as D1, and on the laptop-publish page.

### ⑬ Should the design pages move to hifth.app too? · **done**

They stay at the old address, and every decision links them there. Moving them means every link
and the decision check's site address change at once. hifth.app is live (④), so this is no
longer blocked. **Decided 2026-12-09 (owner):** a site of their own on the hifth account, not a
path inside hifth.app, since the release leaves design pages out on purpose.
**Done 2026-12-09:** they are at https://design.hifth.app/docs/ (Cloudflare project
`hifth-design`, sent by `make design-site-publish`), every decision link and the decision
check's address point there, and all 56 pages answered on the first upload. The name
`design.hifth.app` was our pick; moving it later is one line in the site address file. The old
address keeps a copy until GitHub's publish job goes off. Links from a page to a Markdown record
still open on GitHub, which stops working when the repo goes private (`laptop-publish`).

### ⑭ When does the old address stop serving the app? · **blocked**

Not until readers have moved: the old address offers the carry (⑦), and turning it off before
then would strand anyone who has not carried. What would answer it: the old address showing a
page that sends readers on, once the carry has been on for a while.

### ⑮ Which features will cost money? · **blocked**

Hifth will have paid features too (owner, 2026-11-12). Which ones, the price and how a reader
pays are not chosen yet. Until they are, the front page says only that Hifth is open source, and
promises nothing about price either way: no "free", and no price.

### ⑯ Does the Arabic front page show the app in Arabic? · **fixed**

Only its opening pictures do. The five feature pictures and the three device pictures are the
same files as on the English page, so a reader who chose Arabic sees the app's buttons and labels
in English further down. What would answer it: each of those eight taken again with the app set to
Arabic, from the plain public build like the rest, and the Arabic page pointing at them.

Done 2026-11-12: all eight were taken again in Arabic, and the Arabic page uses them. Taking them
found one more fault: under each vowel sign the app wrote its English name ("fatha", "kasra")
even in Arabic. Those names now come from the app's word list in both languages, and a browser
test opens a word's parts in Arabic and fails on any Latin letter under a sign. The two-page
opening picture is the same file in both languages on purpose: it shows only the mus'haf pages,
with no buttons or labels.

### ⑰ On this laptop, can one side bar open every page a developer checks? · **fixed**

Asked 2026-11-14: "a side bar that only appears in local host mode", reaching pages like the
features page's panels section, and modelled on the side bar of the earlbear workflow site. It
holds hifth.app's own pages, each section and card of the features page (the one `make
feature-links` builds), and the design pages. It folds to a strip of icons, remembers that, and is
a drawer on a phone. It replaces the floating Designs button, whose list it now carries. Like that
button, it is added to the local copy only, after the release check, and the check refuses it and
the copied features page if they ever reach a folder going up.

Done 2026-11-14 and looked at in Chrome and Firefox, on a laptop and a phone. Looking found three
faults, each now held by a test. The panels group showed 9 of the page's 11 cards, missing the two
marked pitch-only; they are now listed with a "pitch only" tag. A long group name was cut off; it
now wraps. And on a phone the Menu button sat under the comment bar, so it moved to the top left.

### ⑱ Does the app at hifth.app/read say where its scripts may come from? · **fixed**

Yes, since 2026-11-15. The front pages, the privacy pages and the email pages already told the
browser (since 2026-11-14) that scripts may come only from hifth.app itself and, on the front
pages, from Cloudflare's spam check. If someone ever slipped a line of their own into one of
those pages, the browser would refuse to run it. Every page, the app included, also refuses to be
shown inside another site's frame and refuses a guessed file type.

The app at /read/ now has a rule of its own. Scripts may come only from hifth.app, plus the one
short script written into the app's page, which starts fetching the reader's language early.
That script changes with every build, so the release writes its fingerprint into the rule, and
refuses to upload a folder where the fingerprint is missing or does not match. The recitation may
come from verses.quran.com; nothing else may come from another site, and there are no frames.

What was looked at: the release folder served on this laptop with the rule on, in Chrome and
Firefox. The pages drew, the recitation was fetched and played, the offline worker started, the
language download started early, and the browser refused nothing. /read/index.html is answered by
sending the reader on to /read/, so the rule always applies. The iPad and Mac apps load the same
files from inside the app, without the site's headers, so the rule does not reach them and could
not break them. Carrying marks from the old address passes them between two tabs, which the rule
does not govern.

On this laptop the script rule is left out of every page, because the local side bar and the
comment button are written into each page directly. The release check serves the folder going up
with the rule in place, and that is where it was looked at (front page, Arabic page, privacy page,
the form sending, the spam check loading: no refusals).

### ⑲ Is there a support page the App Store can link to? · **fixed**

Yes, since 2026-11-17: hifth.app/support and hifth.app/ar/support, built by the App Store launch
work (its item ⑳), with their own safety headers, a place in the release check's list and tests.
They go live with hifth.app's first upload. What was asked for: Apple asks every app listing for a support address, a web page where a reader can find
help or reach whoever makes the app. hifth.app names hello@hifth.app only on its privacy page.
What would answer it: a short page at hifth.app/support, in English and Arabic like the others,
that says how to get in touch, what to include when something goes wrong (the device, the page
and what happened), and links the privacy page; with the same safety headers as the front pages,
a place in the release check's list of pages that must be there, and a test. The plan for the
App Store launch (a separate session, 2026-11-15) may take this over.

### ⑳ Does the front-page work have a goal page of its own? · **done**

**Done 2026-12-09:** the goal page exists, and the installed intent command records what each session is for.

No. The two goal pages are the Study Quran pitch and the App Store launch. The launch page names
hifth.app's first upload as a step it waits on, but the rest of the front page (the sign-up form, the
spam check, the list's daily clean-up, the "Hifth has moved" card, publishing from this laptop) sits
under no goal. So a session working on the front page has nothing to read for what done looks like,
and nothing records that the session is for the front page except the chat. The owner asked on
2026-11-28 whether this session's goal was tracked; it was not.

What would answer it:

- **A goal page**, `.claude/goals/hifth-app.md`, with a row in the goals list. It is written
  after the goal pages are reordered into one outline (another session, branch
  `next-after-sign-in`), in that outline: a title that asks a question, then the tasks done and
  open, then how we know the goal is met. The first upload's rows live on this page, and the
  launch page keeps pointing at it as the step it waits on.
- **A record of what each session is for.** It was chosen on 2026-11-12 to live in
  `.claude/data/intent/sessions.jsonl`, written by the intent plugin, but the plugin has no code
  for it yet and the file does not exist.

### ㉑ Does Cloudflare add anything to the live pages that the site did not ship? · **fixed**

Yes, found on the first look at the live site (2026-11-30): Cloudflare adds its own visitor-counting
script (Web Analytics) to the pages it serves. The site's script rule blocks it, so nothing reaches
Cloudflare, but every page logs an error in the browser's console, and the privacy page promises
no tracking.

What would answer it:

- **Switch Cloudflare's automatic Web Analytics off for hifth.app** (a live setting, so the
  owner's yes), rather than letting the script through.
- **Name the script in the live check**, so the check fails if it ever comes back.

What was done (2026-11-30, on the owner's yes): Cloudflare's switch was refused with the saved
key, so the pages now say no-transform in their Cache-Control. Cloudflare's own help says it
then leaves a page as sent and adds no script. The release refuses a page rule without it, and
the live check asks for each page the way a browser does and fails on the script.

After the upload (2026-11-30) the real pages were clean, but the "no page here" page still
carried the script: Cloudflare answers an address with no page using its own caching header, so
no-transform never reaches it. That page now carries its own script rule, which lets no script
run, and a browser was seen refusing the script with it.

Live since the upload of 2026-11-30 (main at c5c9cb88): the live check passes on every page, and
on hifth.app's "no page here" page Chrome refuses Cloudflare's script, so nothing is sent.

### ㉒ While the list is closed, does the form send people away with nowhere to go? · **fixed**

It did (found 2026-12-02). Until a mail sender is set up, the form answers "The list isn't open
yet. Please try again in a few days." before it reaches the database, and that could last weeks.
Someone who wanted to hear from us had no other way to reach us, so their interest was lost.

What was done (2026-12-03): the "not open yet" answer now ends "or write to hello@hifth.app",
in English and Arabic, both on the page and in the form's answer. A test asks for the address in
each. Readers see it from the next upload.

### ㉓ Can a reader see at a glance which part of the app each design changes? · **done**

The owner asked (2026-12-10) for a small phone before each design on the design site's front
door, the kind a design file draws beside a mobile screen. Done 2026-12-10: each decision with a
page names a device and a part of the screen from a short list, and the front door draws that
phone with the part filled in and says it in words. The decision check refuses a page without
one. Backlog row `design-front-door-phones`.

### ㉔ Does a returning reader get a corrected data file, or the copy their browser kept? · **fixed**

They kept the old copy (found 2026-12-22, while checking that day's upload).

```mermaid
sequenceDiagram
  participant B as A returning reader's browser
  participant S as hifth.app
  Note over B,S: Before the fix
  B->>S: First visit: the look-alike file, please
  S-->>B: Here it is. It never changes, keep it a year
  Note over S: An upload changes the file. Same address.
  B->>B: Next visit: answers from its own copy
  Note over B,S: After the fix
  B->>S: Next visit: is my copy still right?
  S-->>B: "Not changed" (nothing sent), or the new file
```

Most returning readers also have the app's offline worker, which keeps its own store. For them
the corrected file arrives one visit later:

```mermaid
sequenceDiagram
  participant P as The app's page
  participant W as The offline worker
  participant S as hifth.app
  P->>W: The look-alike file, please
  W-->>P: Here is the one in my store (the old one, this visit)
  Note over W,S: Before the fix: the browser's year-long copy answered here, so the store never changed
  W->>S: Behind: is my copy still right?
  S-->>W: The new file. The store now holds it
  P->>W: Next visit: the look-alike file, please
  W-->>P: The new one
```

<details><summary>What was wrong, what changed, what was run, who has it</summary>

- **What was wrong.** One rule told browsers every file under the reader's assets folder never
  changes for a year. That is right for the build's scripts and styles, which get a new name
  each build. The data files keep their address: the page index, the look-alike links, the
  letter lines, the marks, the words. 373 letter-line files changed in that upload (counted
  between the two uploads' commits).
- **What a hafiz would meet.** A corrected look-alike link or mark would not reach a reader who
  had opened that page before, for up to a year.
- **What changed (2026-12-22).** Two halves. The site's header file calls only the build's
  scripts and styles unchanging; a data file is "ask each time", a page of the print a day, an
  icon a day. And the app asks for a data file with "check with the server first", which is
  the half that reaches a browser already holding a year-long copy; keeping a juz for offline
  use asks the same way. The release refuses a folder
  in which any other file is called unchanging, and the look at the live site after an upload
  fails when the page index is.
- **What was run.** A browser test with a stand-in site that sends the old header: on the build
  before the fix a test Chromium and a test Firefox asked the site nothing on the second visit;
  with the fix they ask, get the changed file, and on a third visit get "not changed". A
  second case plays the reader who has the offline worker (test Chromium only): on a build
  without the fix the worker's refresh of surah 2's look-alike file never reached the site;
  with the fix it does, and the worker's store then holds the changed file. Unit
  tests of the app's request, of the release check (one holds it to what Cloudflare's local
  server answered for a made-up header file) and of the live look, each seen failing first. A
  real release folder on Cloudflare's local server: each kind of file got its header. That
  server cannot show what hifth.app's own cache does to a header (question ㉕). The live
  evidence that a data file's header will arrive as written is the apps' launch file, a JSON
  file marked "ask each time", which hifth.app sent that way on 2026-12-22.
- **What was not.** The test WebKit keeps no copy between two visits, so it shows neither the
  fault nor the fix. A real Safari, a real phone and a reader's own browser were not looked at.
  On the live site only the header was read. In the apps, where the files come from inside
  the app, one iPad simulator test opened a build with the new request at a verse and passed;
  its saved picture shows page 42 drawn with the verse's card open, so the page index loaded.
  It opened no look-alike list, and no app on a real device was tried.
- **Who has it.** Nobody yet. hifth.app needs another upload, which needs the owner's yes
  (waiting-list row T11). Until then the live site still says a year, and the look at the
  live site is red on this point, on purpose. Putting an older release back prints it as
  known and is not failed by it.
- **Left open.** A juz kept for offline use: question ㉖.

Backlog row `data-files-told-never-change`.

</details>

### ㉕ After an upload, how long does hifth.app go on serving the old files? · **open**

Up to two hours for pictures, by Cloudflare's own figure; up to a week for a file the upload
dropped. Seen: old pictures in the minutes after the upload of 2026-12-22 (18:43 UTC), and the
new ones 8 hours 45 minutes later. Nothing in between was looked at. The release's own look passed
throughout: it checks the pages and the commit.

| What | The upload's own address | hifth.app, minutes later |
|---|---|---|
| The 20 front-page pictures | 20 as the code has them | 2 of 20; the other 18 were the old ones, sent with "keep four hours" |
| The offline worker's file | "ask each time", as the header file says | the new file, sent with "keep four hours" |
| The apps' launch file (JSON, "ask each time") | "ask each time" | "ask each time": the kind of file seems to decide |
| A root file the upload no longer holds | not found | the one address the look had asked for before the upload still answered with the old file; four nobody had asked for said not found. Why was not checked |
| The 2,044 data files | the code's | all the same as the upload |

So a visitor could see old pictures for a while after an upload.

**The second look, 2026-12-23 at 03:28 UTC, 8 hours 45 minutes after the upload**, and what the
first look's own saved answers show. Three places can hold a file:

```mermaid
flowchart TD
  U["<b>The upload</b> (Cloudflare Pages)<br/>keeps a file it has served<br/>up to one week"]
  D["<b>hifth.app's own cache</b> (the domain)<br/>kept old pictures up to two hours:<br/>the header file had no line for them"]
  B["<b>A visitor's browser</b><br/>is told to keep a cached file<br/>at least four hours"]
  U --> D --> B
```

| What | Seen | How well it is explained |
|---|---|---|
| The 20 front-page pictures | At the second look all 20 are the released ones. At the first look an old picture came from the domain's cache, held from before the upload | **Explained, and fixed in the code.** The domain's cache keeps some kinds of file by their ending (pictures, styles, scripts, fonts; not pages, not JSON), and with no cache line it keeps one two hours (Cloudflare's "Default cache behavior" page). The site's header file had no line for the front page's pictures, style, script or font. Each now says "ask each time", as the offline worker's file already did; that file came through new at the first look. The release refuses such a file with no line of its own. Seen on Cloudflare's local server; on hifth.app only after the next upload |
| "Keep four hours" on a picture and on the worker's file | still sent | **Read from the live setting** with the new read-only look (`make hifth-app-site ARGS=--cache`): the domain tells browsers to keep a cached file at least 4 hours, even when the site's own header says less (Cloudflare's "Set Browser Cache TTL" page). So a visitor who saw an old picture keeps it up to four hours. This is the one part that needs a live setting |
| The offline worker's file | the new file, marked "keep four hours" | **This delays no update.** Browsers ask for a worker's own file past their cache unless the page asks otherwise (MDN, `updateViaCache`), and the app does not ask otherwise |
| The old root file | still answers at its old address. The host says it has held that copy 20 hours 40 minutes, so since about 06:49 UTC on 22 December: before the upload, and before this project's own first ask (18:14 UTC). Asked with a made-up query, the same address says not found | **Explained by Cloudflare's "Serving Pages" page:** a served file is kept per data centre for up to one week, and after a new upload it "could exist in that data center up to one week". Expect it gone after 2026-12-29. The app no longer asks for it |
| A data file the upload still holds, with changed words | The domain's cache does not keep JSON, so it cannot hold one. Whether the upload's own week-long keeping can is **not checked**: 373 letter files changed in this upload and all 2,044 data files matched minutes after it, but nothing shows any had been asked for before the upload | It matters: a kept juz is brought up to date once per version (question ㉖), so an old data file served just after an upload would stay in that juz until the next version |

What is left:

- **The owner's pick** (waiting-list row D24): set the domain's browser time to follow the
  site's own headers. One live setting, and it can be undone. It is changed in Cloudflare,
  under the domain's Caching, Configuration, Browser Cache TTL, "Respect Existing Headers".
  Whether the saved key may change it was not tried: trying is a write. Clearing the cache after an
  upload is no longer asked for: the header lines do that job for the files we ship.
- **One look that is the owner's**, ten seconds: in Cloudflare, under the domain's Caching,
  Cache Rules, is any rule listed? The saved key could not read it.
- **At an upload that changes a data file**, ask for one such file just before it, and compare
  just after. The next upload changes none (checked against main on 2026-12-22), so this waits.
- **After 2026-12-29**, ask the old root address once more.
- **Two hours or more after the next upload**, read one picture's headers on hifth.app. The
  next upload changes no picture (checked against main on 2026-12-22), so comparing pictures
  cannot fail. What can: the answer must not say it came from the domain's cache without
  asking the upload. Then teach the release's own look to check that.

Not done: changing the live setting, or clearing the cache. Neither had the owner's yes.
Backlog row `site-cache-holds-files-after-upload`.

Sources, read 2026-12-22 (local time):
[Default cache behavior](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/),
[Serving Pages](https://developers.cloudflare.com/pages/platform/serving-pages/) ("Asset
retention") and
[Set Browser Cache TTL](https://developers.cloudflare.com/cache/how-to/edge-browser-cache-ttl/set-browser-ttl/)
at Cloudflare;
[updateViaCache](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/updateViaCache)
at MDN (seen as a search summary, the page itself was not opened).

### ㉖ Does a juz kept for offline use ever get a corrected data file? · **fixed**

It did not. Now it does, once per version of the app.

```mermaid
flowchart TD
  open["The app opens"] --> same{"Was this kept juz brought up to date<br/>by this version of the app?"}
  same -- "yes" --> nothing["Nothing is asked"]
  same -- "no" --> ask["Two seconds in: ask the site for each data file of the juz<br/>(not the pages of the print: they never change)"]
  ask --> good{"A real answer that reads as data?"}
  good -- "yes" --> swap["Replace the kept file"]
  good -- "the site no longer has it" --> keep["Keep the kept file"]
  good -- "no network, a server error,<br/>or a page sent in place of the file" --> again["Keep the kept file,<br/>ask again at the next launch"]
  swap --> mark["Record this version on the juz"]
  keep --> mark
```

> [!note]- What was wrong, what changed, what is left as it is
> **What was wrong (run 2026-12-22, not only read).** A kept juz answers before the network, and nothing replaced a kept data file afterwards. So a correction made after a reader kept a juz never reached that juz: the look-alike links, marks, words and letter lines. Every kept juz also holds the page index, so one kept juz held the whole print's index at the day it was kept. Seen in Chromium and Firefox with no offline worker, and in Chromium with it.
>
> **Why not refresh a file when it is read.** A kept juz is for the pages a reader has not opened yet. A file is only read when its page is opened, so the pages that matter most on a plane would stay old.
>
> **What changed.** Each kept juz records the version of the app it was last brought up to. Data files change only with an upload, and each upload is a new version. So a juz from another version has its data files asked for again, about 66 asks per juz per version, each answered "not changed" for a file that has not. A juz kept before this change records no version, so it is brought up to date the first time the new app runs.
>
> **It never makes a kept juz worse.** The diagram's three "keep" branches are tested, and so are these: a file a storage sweep took is not put back (that is the "keep it again" offer), and a juz the reader removes meanwhile stays removed.
>
> **Left as it is.** A page already open keeps the old file until it is read again. A reader with the offline worker gets the page index that came with the worker, so the index follows the app's version, one visit after the app updates.
>
> **What checks it.** Two browser tests, seen failing on the code before: the kept juz holds the changed file of a page never opened, and (with no worker) the changed page index; the visit after asks nothing more. Eleven unit tests: ten seen failing, one guard.
>
> **Not checked.** Not on a real phone, and not in a real Safari. Readers get it with the next upload of hifth.app.
>
> Backlog row `pinned-juz-keeps-old-data-files`.
