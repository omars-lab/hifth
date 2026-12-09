# How does the list's confirm email reach the inbox instead of spam?

*Written 2026-12-07 for backlog row `notify-mail-lands-in-junk`. The first real sign-up's confirm
email (2026-12-06) was accepted by the reader's mail service and put in spam.*

## What does a mail service weigh before it picks the inbox?

```mermaid
flowchart LR
  A[Really from<br/>hifth.app? yes] --> C[Looks<br/>trustworthy? yes]
  C --> R[A track<br/>record?]
  R -->|not yet| S[Spam]
  R -->|earned| I[Inbox]
```

**Where we are:** the "is it really from us" part is done. What is missing is a track record:
`news.hifth.app` sent its first email ever on 2026-12-06. A new sender earns one by sending a
little, to people who asked for it, and by those people opening it and moving it out of spam.

## What do we do, in order?

| # | Step | Whose | State |
| --- | --- | --- | --- |
| 1 | A reply to the confirm email reaches a real inbox (hello@hifth.app) | ours | **done** 2026-12-06, live from the next upload |
| 2 | Tell each new sign-up, on the page after the form: "check spam if it does not arrive, and mark it not spam" | ours | **done** 2026-12-07, in English and Arabic, live from the next upload |
| 3 | Sign up hifth.app with Google Postmaster Tools, to see how Gmail rates us | owner signs in to Google and pastes the line it gives; we add it with `make hifth-app-site ARGS="--google-verify <line>"`, then the owner presses Verify | waiting on the owner (the step is built, 2026-12-09) |
| 4 | Send three test sign-ups, to a Gmail "+" address, an Outlook address and an iCloud Hide My Email address, and note where each lands; then press each email's leave link | owner's addresses; we read the results | waiting on the owner (uploaded 2026-12-08) |
| 5 | Remove the leftover line in hifth.app's sender list (the old registrar forwarding) | ours, on the owner's yes | **done** 2026-12-08 |
| 6 | Once a month of DMARC reports (sent to hello@hifth.app) shows only our own mail, move DMARC from watch-only to quarantine | owner's yes; we read the reports | after 2027-01-06 (a month after DMARC went in on 2026-12-05) |

<details><summary>What was checked, 2026-12-07</summary>

Read from a public resolver:

- **Signing (DKIM):** `resend._domainkey.news.hifth.app` holds Resend's key, so every email is
  signed by `news.hifth.app`, which DMARC counts as hifth.app.
- **Allowed sender (SPF):** the bounce address `send.news.hifth.app` lists only Resend's
  servers. hifth.app's own list still names the registrar's old mail forwarding next to iCloud;
  it plays no part in the list's email, so step 5 is tidying.
- **DMARC:** `p=none`, reports to hello@hifth.app. Watch-only is what Gmail, Yahoo and Microsoft
  ask for at our size.
- **The email itself** (`apps/landing/lib/notify.mjs`): a plain-text part beside the HTML, one
  link (the confirm link on hifth.app), no tracking, no images, a fixed subject.
</details>

<details><summary>What the big mail services ask, and where we stand</summary>

| Rule | Gmail and Yahoo | Microsoft | Us |
| --- | --- | --- | --- |
| Signed and allowed (SPF and DKIM) | every sender | every sender | yes |
| DMARC, at least watch-only | over 5,000 a day | over 5,000 a day | yes, anyway |
| Complaints under 0.3% (aim under 0.1%) | yes | — | one email so far |
| One-press unsubscribe | marketing email over 5,000 a day | recommended | the launch email has it (`List-Unsubscribe-Post`); the confirm email is not marketing |

A confirm email is the mail a reader asked for, so the unsubscribe rule does not apply to it.
Resend says a new domain usually reaches the inbox within about a week of sending a little,
regularly, to people who expect it.

Sources, read 2026-12-07 as search summaries, not opened page by page:
[Resend: new domain emails going to spam](https://resend.com/guides/email/new-domain-emails-going-to-spam),
[Resend: why emails go to spam](https://resend.com/guides/email/deliverability/why-emails-go-to-spam),
[Resend: deliverability insights](https://resend.com/docs/dashboard/emails/deliverability-insights),
[Bird: Gmail and Yahoo sender requirements](https://bird.com/docs/knowledge-base/deliverability/gmail-yahoo-requirements),
[EasyDMARC: Google, Yahoo, Microsoft and iCloud rules](https://easydmarc.com/blog/google-yahoo-microsoft-icloud/).
</details>

<details><summary>Why not test with a forwarding subdomain on Cloudflare?</summary>

Asked 2026-12-08: set up a test subdomain with Cloudflare's free mail forwarding and sign up with it.

- **It cannot show where the big mail services put our email.** Cloudflare takes the mail first,
  then re-sends it, so Gmail judges Cloudflare's forwarding, not our sending.
- **It risks hifth.app's own mail.** Subdomains are added from the main domain's forwarding
  settings. Turning that on refuses while another provider's mail records exist (error 2008), and
  Cloudflare's way past it is "move to Email Routing from another provider". hifth.app's mail is
  iCloud, which carries hello@hifth.app. Neither page says a subdomain can skip this (read 2026-12-08:
  [subdomains](https://developers.cloudflare.com/email-routing/setup/subdomains/),
  [turning it on](https://developers.cloudflare.com/email-routing/get-started/enable-email-routing/)).
- **Catch-all rules work only on the main domain**, so each test address would be set up by hand.
- **The ordinary way does both jobs.** Gmail delivers `name+anything@gmail.com` to `name@gmail.com`,
  and iCloud's Hide My Email makes fresh addresses that land in iCloud. Each is a new address to
  our list, and each lands straight in a real provider, so step 4 shows real placement.
</details>

<details><summary>What this does not settle</summary>

- **A warm-up schedule for the launch email.** One email to the whole list on launch day is the
  biggest single send we will make. Before then, the list's size and the step 4 results decide
  whether to send it in batches over a few days.
- **A paid deliverability service.** Not needed at our size; revisit if step 4 still lands in
  spam after a month.
</details>
