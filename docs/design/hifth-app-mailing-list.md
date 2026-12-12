# What should send the "tell me when the Mac app is out" emails?

> [!tip] Decided 2026-12-05 (the owner): A, Resend's free plan, from news.hifth.app
> The list stays only in Supabase. A short script on the owner's laptop sends one email per person
> through Resend. Free up to 100 emails a day; a bigger launch day waits a few days or costs $20
> once. The owner's own Apple mail on hifth.app is not touched.

**For a hafiz:** barely. This is the page before the app. What a reader feels: signing up asks
once, writes twice (confirm, then launch), and leaving takes one press.

## What sends the launch email?

**A. Resend, list stays in Supabase** (recommended)

```mermaid
flowchart LR
  L[(List in Supabase)] -->|confirmed only| S[Laptop script]
  S -->|via Resend| I[Reader's inbox]
  I -->|Leave, straight back| L
  class L kept
  classDef kept fill:#dff0e0,stroke:#3d8b55,color:#143a1f
```

**B. Amazon's mail service** is the same picture with Amazon in Resend's place: cheaper at any
size, but a second cloud account and a review before it may send.

**C. A newsletter service** (Kit, Brevo, Buttondown, Resend's Broadcasts)

```mermaid
flowchart LR
  L[(List in Supabase)] -->|copied before each send| N[(Second copy at the service)]
  N --> I[Reader's inbox]
  I -->|Leave| N
  N -.->|must be copied back, or the two drift| L
  class N copy
  classDef copy fill:#f6dada,stroke:#b33a3a,color:#5a1414
```

**D. Cloudflare's own sending** and **E. the owner's Apple mail** are ruled out: Cloudflare's FAQ
says no announcement mail, and Apple's terms forbid scripts and bulk mail.

| | Cost at launch | Setup | The catch |
|---|---|---|---|
| **A** | $0 up to 100 a day; $20 once for more on one day | about 10 minutes | Resend keeps message logs in the US |
| **B** | about 10 cents per 1,000 | an Amazon account and a review (up to 4 days) | a second cloud account for a few emails a year |
| **C** | $0 on most free plans | an account and a copy of the list | two lists that drift; some add their own footer |
| **D** | $5 a month | none | its FAQ says no announcements |
| **E** | $0 | none | Apple forbids it; no per-person leave link |

## What is left to do for A?

1. **You:** make a Resend account on the free plan, with news.hifth.app as its sending domain. **Done 2026-12-05.**
2. **You:** add the three records Resend shows (**done 2026-12-05**, with Resend's Cloudflare auto-setup; verified), plus one "watch only" mail-checking record at the
   root, in Cloudflare's DNS (the table in the detail below).
3. **You:** pick a postal address for the foot of each email (a PO box or a mailbox service).
4. **You:** save the Resend key (`make env-set`), then send it on (`make push-secrets`).
5. We build the send script and send one test email to your own inbox, to check the leave lines
   are signed.

## Where does the list live, and who can read it?

```mermaid
flowchart LR
  F[Sign-up form] -->|public key + site's own key| FN[Three locked functions:<br/>add, confirm, remove]
  FN --> L[(List table)]
  W[Web door] -.-x L
  P[Laptop script,<br/>database password] --> L
  T[Daily timer] -->|wake + delete unconfirmed after 7 days| FN
  class L kept
  classDef kept fill:#dff0e0,stroke:#3d8b55,color:#143a1f
```

In Supabase, as the owner decided on 2026-11-12. The site can only add, confirm or remove one
address; nothing outside can list it. Only the laptop reads the whole list.

## The detail

<details><summary>Words used on this page</summary>

- **The list**: the email addresses of people who asked, on hifth.app, to hear when the Mac app ships.
- **Confirmation email (double opt-in)**: after signing up, the person gets one email with a button; only those who press it get the launch email.
- **Leave link**: the link in every email that takes the person off the list.
- **One-click leave**: two lines hidden in an email's header that let Gmail or Apple Mail show their own "Unsubscribe" button, which works without opening a page.
- **Sender record (SPF), signing key (DKIM), mail-checking record (DMARC)**: three DNS records receiving mail servers read to decide whether an email really came from hifth.app.

</details>

<details><summary>Every option, in full</summary>

| | **A. Resend free, list stays in Supabase** (recommended) | **B. Amazon's mail service (SES)** | **C. A newsletter service (Kit, Brevo, Buttondown, or Resend's own "Broadcasts")** | **D. Cloudflare's paid sending** | **E. The owner's Apple mail** |
| --- | --- | --- | --- | --- | --- |
| **Pros** | Free: 100 a day, 3,000 a month. Ten-minute setup. Tracking off by default. Its records sit under news.hifth.app, so Apple's mail is untouched. Each email carries that person's own leave link. | Cheapest at any size: 10 cents per 1,000. No daily cap once approved. | A ready editor, hosted leave page and archive. Resend's Broadcasts send to up to 1,000 people at once on its free plan. | Same company as the site; 3,000 a month included. | Already set up; costs nothing. |
| **Cons** | Over 100 on launch day means spreading over days or paying $20 for one month. Resend keeps message logs in the US. | An AWS account, a review to leave its trial mode (answered within 96 hours), more DNS records. | Holds a second copy of the list, with its own "has left" list that drifts from Supabase. Some free plans add their footer. | Not free ($5 a month). Still a beta. Its FAQ says no marketing mail. | Apple's terms forbid it, and it has no per-person leave link. |
| **Commits us to** | One new account, a send script, and naming Resend on the privacy page. | A second cloud account to look after for a few emails a year. | Copying the list over before each send and copying leavers back; the owner decided the list lives in Supabase. | $5 every month, and Cloudflare's beta rules. | Nothing; it is ruled out. |

Kept in reserve: if launch day is between 100 and 1,000 people and neither waiting nor $20 is wanted, Resend's free Broadcasts can send it in one go from a temporary copy, deleted straight after. That copy is the one exception to "the list lives only in Supabase", so it is a fallback, not the plan.

If the list grows past about 3,000, or regular updates start, the send script hands the mail to Amazon's service instead; the list and the script's shape do not change.

</details>

<details><summary>Why not Cloudflare's own sending?</summary>

Cloudflare's own sending service is a public beta, needs the $5-a-month Workers plan, and its FAQ answers "No" when asked whether it may be used for marketing or bulk mail.

Its free "send to a verified address" option only reaches addresses the owner has proved they own, and it hangs off Cloudflare's mail-receiving service, which cannot be switched on while Apple holds hifth.app's mail (it fails with error 2008).

So Cloudflare stays where it is good: it runs the site, its DNS, and a daily timer.

</details>

<details><summary>Why not the owner's Apple mail (iCloud+)?</summary>

iCloud+ allows 1,000 messages a day and 500 people per message, but Apple's terms say the service is "designed and intended for personal use on an individual basis" (section IV.A), forbid "unsolicited or unauthorized email … advertising, promotional" (V.B.7), and forbid "accessing the Service through any automated means, like scripts" (V.B.10).

One message to many people also cannot carry each person's own leave link or the one-click leave lines.

It stays the owner's inbox: every launch email sets its reply address to the owner's hifth.app address, so replies land there.

</details>

<details><summary>Who can read the list, in full</summary>

- **The table** sits in its own section of the database that Supabase's web interface does not serve, so nothing can list it from outside.
- **Three small database functions** do the only things the site may do: add an address, confirm it, remove it. Each runs with fixed rights and returns nothing about anyone else.
- **The site holds only the public ("publishable") key.** That key can call the three functions (and the daily clean-up) and nothing more. They sit in a section of their own, the only one Supabase's web interface shows, with no table in it. Supabase's secret key is never put on the site: it gets past every rule in the whole project, including the privately held outside library.
- **The laptop script reads the list** with the database password the existing load scripts already use, so no new all-powerful key is made. It is just as powerful as the secret key, so it stays on the laptop, never in a file the repository tracks.
- **What a row keeps:** the address, when it signed up, when it confirmed, which language page it came from, and its leave code. Rows never confirmed are deleted after 7 days.
- **Supabase's free plan pauses a project after 7 quiet days**, and a paused project answers every call with a "paused" error until the owner resumes it by hand. A daily timer on a small separate Cloudflare Worker pokes it awake and, in the same run, deletes unconfirmed rows. (Cloudflare's free plan allows five timers; the site's own server code cannot hold one.)
- **If Supabase is paused anyway**, the form says "please try again later", never "you are on the list".
- **Every function also asks for the site's own key**, which only the site's server holds, so the public key alone cannot add or confirm an address. Every value a visitor sends, how each is checked, and who can read, add or delete is laid out in [the site's security page](hifth-app-security.md).

</details>

<details><summary>What changes on hifth.app's DNS?</summary>

All in Cloudflare's DNS, all set to "DNS only" (not proxied).

| Record | Where | Value, in words | Why |
| --- | --- | --- | --- |
| Mail server (MX) | send.news.hifth.app | Resend's bounce server, as Resend shows it | Bounced mail goes back to Resend, which stops sending to dead addresses |
| Sender record (SPF, TXT) | send.news.hifth.app | The line Resend shows, naming its servers | Lets a receiver check Resend may send for news.hifth.app |
| Signing key (DKIM, TXT) | resend._domainkey.news.hifth.app | Resend's public key, as Resend shows it | Every email is signed, so it cannot be forged and the one-click leave lines are covered |
| Mail-checking record (DMARC, TXT) | _dmarc.hifth.app (new) | "Watch only" to start (p=none), with reports to an address the owner reads | There is none today. One record at the root covers Apple's mail and news.hifth.app; tighten after a few clean weeks |
| Root sender record (SPF), one part | hifth.app (edit, optional) | Remove the registrar's old forwarding include | Left over from before Apple; check the registrar's forwarding is off first. It uses lookups toward the limit of 10 |
| Apple's two mail servers, Apple's key, Apple's ownership record, Apple's part of the root sender record | hifth.app | Unchanged | The owner's own mail keeps working as it does today |

</details>

<details><summary>What it costs at 100, 1,000 and 5,000 people</summary>

| People on launch day | Resend free (recommended) | Resend, one paid month | Resend Broadcasts (fallback) | Amazon SES | Cloudflare paid sending |
| --- | --- | --- | --- | --- | --- |
| 100 | $0, same day | not needed | $0 | about 1 cent | $5 a month (and not allowed for this) |
| 1,000 | $0, spread over about 10 days | $20 once, same day | $0, same day, temporary copy | about 10 cents | $5 a month (not allowed) |
| 5,000 | $0, over about 50 days across two months (3,000 a month cap) | $20 once, same day | $40 a month (its free plan holds 1,000) | about 50 cents, plus setup | about $5.70 (not allowed) |

Around all of these: Supabase free $0, the timer Worker $0, and the postal address (a PO box or mailbox service, price not looked up). Confirmation emails share Resend's 100-a-day cap.

</details>

<details><summary>What the form, the leave link and the privacy page had to change</summary>

- **The form's server code wrote to Cloudflare's database.** It now calls the Supabase "add" function.
- **The form's answer gave away who is on the list.** A repeat sign-up now gets the same "check your inbox" as a new one.
- **The form promised "Nothing else".** It now says one email to confirm, then one when the app ships, on the English and Arabic pages.
- **The language the form sends is kept**, so the launch email can go out in the reader's language.
- **The leave link deleted on a plain visit.** Some mail systems open every link to scan it, which would remove people who never clicked. Both the leave and confirm links now open a page with one button that sends a POST, and the one-click leave lines point at a separate address that takes a POST directly.
- **The privacy page named Cloudflare's database.** It now names Supabase and what a row keeps; it names the sender once one is chosen, and where that sender keeps logs.

</details>

<details><summary>What the rules (US, EU, UK) ask of us</summary>

- **US (CAN-SPAM).** Say who it is from. Carry a postal address in every launch email: a PO box registered with the US Postal Service, or a private mailbox at a registered mail-receiving business, counts. Keep the leave link working for at least 30 days and honour it within 10 business days (ours is at once). The fine is up to $53,088 per email.
- **UK (PECR and the regulator's guidance).** Consent must be specific and given by a clear action, and we must keep a record of who agreed, when and how. The confirmation press is that record.
- **EU (GDPR, Article 7).** We must be able to show each person agreed, and leaving must be as easy as joining. Nothing we read requires a confirmation email by name, but it is the plainest proof.
- **Gmail and Yahoo.** Above 5,000 a day they demand one-click leave; we add it from the first email anyway.

</details>

<details><summary>Where the two researchers agreed and disagreed</summary>

The raw work is in [researcher A's findings](../research/2026-11-12-mailing-list-a-findings.md) and [design](../research/2026-11-12-mailing-list-a-design.md), and [researcher B's findings](../research/2026-11-12-mailing-list-b-findings.md) and [design](../research/2026-11-12-mailing-list-b-design.md). The checker re-opened the sources behind the claims that decide something.

**Agreed, and the source holds:** Resend free from a news subdomain; the list stays only in Supabase; narrow database functions behind the publishable key; a separate Worker to keep Supabase awake; Apple's mail ruled out; a confirmation email worth doing though no law names it; a leave address that takes a POST; a public TestFlight link in our own email, so no addresses go to Apple; Amazon SES as the route for a big list; DMARC at the root; the registrar's include probably left over.

Where they disagreed, and how it was settled:

| Question | A said | B said | What the source shows, and what we do |
| --- | --- | --- | --- |
| Does Cloudflare's sending allow marketing mail? | Its FAQ says no | Its pages are silent on announcements | Cloudflare's FAQ answers "No" (re-fetched). A is right. |
| How does the send script read the list? | A Supabase secret key kept on the laptop | The database password the load scripts already use | Both keys get past every rule. B's way makes no new key, so we take B's. |
| How long do unconfirmed rows stay? | 30 days | 7 days | No source decides it. We take 7: an address nobody confirmed is someone who has not agreed, and signing up again costs nothing. |
| Is the confirm link a button? | Did not say how the link behaves | A page with a button that sends a POST | B marked this as its own reasoning, not a source, and A is silent. We take it, for the same reason as the leave link. |
| Is Resend's free Broadcasts a route? | Rejected: it needs a copy of the list at Resend | A row in the size table | Both found the same fact (1,000 people free, held at Resend), which re-checks. We keep it as a fallback only. |

Only one found:

- **Only A:** keep the language the form sends; an unticked "also send me updates" box (not taken now, see below).
- **Only B:** the form should always answer "check your inbox"; what a paused Supabase project answers (an error, which the form must read as "try again later"); Apple's "automated means, like scripts" clause (re-checked, section V.B.10); that the database password avoids a new key.

Still resting on a snippet, or not checked at all:

- Whether Resend signs the one-click leave lines when they are added to each email. Its pages do not say; one test email to the owner's own inbox settles it.
- How Resend's Broadcasts add their own leave lines, and whether Amazon SES signs added leave lines.
- That the database functions return nothing on a repeat sign-up, and what read rights they need: designed, not yet run against Supabase.
- The locked-down database setup exists only on an unmerged branch so far.
- That Cloudflare's site code cannot hold a timer: one settings page and one forum answer.
- EU rules beyond Article 7, including whether Germany expects a confirmation email: snippets only.
- The prices of a PO box, Supabase's paid plans, and whether Resend's free plan adds a footer: not looked up.
- How others keep a free Supabase project awake: snippets only.

</details>

<details><summary>What would change the answer?</summary>

- **More than about 3,000 people, or regular updates:** move the sending to Amazon SES; the list stays put.
- **The owner wants a newsletter, not one announcement:** a newsletter service earns its second copy of the list.
- **Resend does not sign the added leave lines:** send through Amazon SES instead, once a test shows it signs them (not looked up).
- **Supabase moves to a paid plan:** the keep-awake timer goes; the nightly tidy stays.
- **Cloudflare's sending leaves beta and allows announcements:** it becomes worth a look, since it is the same account.

</details>

<details><summary>What is this not settling?</summary>

- The words of the launch email itself, and whether it goes out in both languages or the reader's own.
- An "also send me updates" box. Not now: the list is for one launch.
- Whether the launch is a TestFlight beta or an App Store release. The link goes in the email either way.
- Who answers replies, and how fast.
- The privacy page's full rewrite; this names what it must say, not its words.

</details>

## Open questions, and what would answer each

### ① The form's server code still writes to Cloudflare's database · **fixed**

Done 2026-11-13: the form calls three database functions (add, confirm, leave), and the table is
out of the web interface's reach. Tried end to end on this laptop.

### ② The leave link removes someone on a plain visit · **fixed**

Done 2026-11-13, for the confirm link too: opening either link shows a page with one button and
changes nothing.

### ③ The privacy page names Cloudflare's database · **fixed**

Done 2026-12-05: both pages also name Resend as the sender, from news.hifth.app, and say what it gets (`apps/landing/lib/pages.test.mjs`). Half done 2026-11-13: both pages name Supabase and say what a row holds. The sender is named once
it is chosen.

### ④ No mail-checking record (DMARC), and a leftover include in the sender record · **fixed**

The watch-only DMARC record went in on 2026-12-05. On 2026-12-08 the registrar's old forwarding
came out of the sender record, which now lists only iCloud (hifth.app's mail is at Apple, so the
forwarder sent nothing for us).

### ⑤ The form promises "Nothing else" · **fixed**

The English and Arabic pages now say one email to confirm, then one when the app ships.

### ⑥ A repeat sign-up shows the address is already on the list · **fixed**

The form always says "check your inbox", with a test that a repeat gets the same answer as a new one.

### ⑦ Nothing keeps the free database awake, or deletes unconfirmed addresses on time · **fixed**

Live since 2026-12-05; its runs of 6 and 7 December finished (`make hifth-app-tidy-runs`).

Built 2026-11-19 and tried on this laptop; not live yet. A small separate Cloudflare Worker runs
once a day, calls a "tidy" function that deletes addresses unconfirmed for more than 7 days, and
by calling at all keeps the free project awake. Putting it live needs the owner's OK.

<details><summary>How the daily timer is built, and the steps to put it live</summary>

- **One database function does both jobs.** The "tidy" function answers only how many went, never which. Like the other three it asks for the site's own list key.
- **The Worker has a timer and no web address.** It runs at 04:17 UTC each day. It answers no web requests and has no workers.dev or preview address.
- **Its settings are the form's three, set as its own secrets:** the database address, the publishable key and the list key. None is written in a file.
- **Each run logs one line per step and only a count.** A failed run fails visibly in Cloudflare's list of runs; a sleeping database answers 503, and the run says so.
- **Checked:** the database rules against a local copy (wrong key refused, only the old unconfirmed row goes, a second run finds nothing), and the Worker against a stand-in database.

To put it live, once the list itself is live:

1. Push the database change to the real project, the same way as the list's first part.
2. Set the Worker's three secrets on the new Cloudflare account.
3. Deploy the Worker, then read its first run's line in Cloudflare the next morning.

</details>

### ⑧ Can the owner choose a sender from this page without reading all of it? · **fixed**

Done 2026-12-03, after the owner called the database-door page "way too wordy": this page now
leads with the question, one diagram per real option, a short table and the steps left, and folds
the rest. A test holds every note page to that shape: a diagram before the first fold, and a short
part that stays short.

### ⑨ The first confirm email landed in spam · **open**

2026-12-06: Resend said "delivered", and the owner found it in their spam folder. A sign-up that
never sees its email never joins, so this needs a plan for Gmail, Outlook, iCloud and Yahoo:
what each one checks for a new sender, what we already have, and what to add, in order.

2026-12-07: the plan is [How does the list's confirm email reach the inbox instead of spam?](confirm-mail-inbox.md). A reply to the email now reaches hello@hifth.app; the rest is a track record, earned step by step.

### ⑩ Is the "verify you are human" box cut off on a phone? · **suspected**

2026-12-12, checking the live front page: in Chrome's phone mode at 390 wide, the text inside
Cloudflare's box grows and its second line is cut off at the box's foot. At the same width without
phone mode, and in Firefox, the box is whole. Chrome's phone mode enlarges text in pages that
do not set their own size, and the box is Cloudflare's own sealed page, so a real Android phone
may or may not do the same. What answers it: a look on a real Android phone. If it is cut there,
Cloudflare's narrower box (its "compact" or "flexible" size) is the fix on our side.

This note's page is [hifth-app-mailing-list.html](hifth-app-mailing-list.html), on the site at
<https://design.hifth.app/docs/design/hifth-app-mailing-list.html>. It is built by
`scripts/build-note-pages.mjs` from this note.
