# How does hifth.app keep its keys and readers' addresses safe?

*Written 2026-12-05, after a security review of the sign-up list's mail sender. Update it the same
day anything here changes: a new key, a new service, a new way in.*

```mermaid
flowchart LR
  R[Reader's browser] -->|address + spam-check answer| F[hifth.app's server code<br/>on Cloudflare]
  F -->|TURNSTILE_SECRET| T[Cloudflare spam check]
  F -->|public key + LIST_KEY:<br/>add, confirm or remove one address| S[(Supabase list<br/>notify_api door only)]
  F -->|RESEND_API_KEY:<br/>one confirm email| M[Resend, from news.hifth.app]
  M --> I[Reader's inbox]
  L[Owner's laptop] -->|own logins, read-only or count-only| S
  L -->|make hifth-app-site --send| F
```

## What does a stranger on the internet get?

- **The pages and the app.** No key is in anything a browser downloads; the release check refuses
  a plain settings file that holds one, and it refuses a development build.
- **The sign-up form,** after the spam check passes on hifth.app. It can add, confirm or remove
  one address. It cannot read the list: the database door serves only the list's four functions,
  each needs the site's own key, and every table refuses the public key (`make db-front-door-live`,
  0 problems on 2026-12-05).
- **One confirm email** to the address they typed, with fixed words and a random 48-character
  link. Nothing they type goes into the email except the address it goes to.

## Where does each key live?

| Key | Kept on the laptop | On the site | Used for | Never |
| --- | --- | --- | --- | --- |
| `RESEND_API_KEY` | encrypted in `.env.encrypted`; sending only, `news.hifth.app` only | a Cloudflare secret | the confirm email | logged, returned, or in a plain settings file (the release refuses it) |
| `LIST_KEY` | encrypted | a Cloudflare secret | proving a list call came from the site | logged or returned; the database keeps only its hash |
| `TURNSTILE_SECRET` | encrypted | a Cloudflare secret | asking Cloudflare if the spam check passed | logged or returned |
| `SUPABASE_PUBLISHABLE_KEY` | encrypted | a Cloudflare secret | the database door's public key | enough alone: every table refuses it |
| Cloudflare tokens, database logins | encrypted | not on the site | the owner's own tools on the laptop | given to the site |

The private key that opens `.env.encrypted` is only on the laptop and in LastPass. Values are
saved by the owner in their own terminal (`make env-set`); Claude never sees one, and a guard
refuses any command that could print one (the `secrets` skill).

## How do we know it is still true?

- **Every session start:** `make hifth-app-list-ready` checks the mail record, Resend's records,
  the saved settings by name and the database door, and speaks up when something is missing.
- **Every database change:** the commit check tries a local copy's door with the public key
  (`scripts/db-front-door.mjs`), and `make db-front-door-live` tries the real project's.
- **Every release:** the release check refuses keys in plain files, development features, and
  anything beyond the bare minimum (the `deploy-site` skill).

## What is known and accepted?

- **A sign-up posted to the site's `*.pages.dev` address** gets a confirm link on that address,
  not hifth.app. It is still our own code and database, so it is not a way in; building the link
  from a fixed `https://hifth.app` would make it tidier.
- **Resend keeps a log of sent emails in the US,** with each address it sent to. The privacy pages
  say so. It never gets the list.
- **The owner password of the database is still saved** until the owner resets it, turns on
  two-step sign-in and retires the old keys (backlog row `database-tool-logins-owner-steps`).

<details><summary>The 2026-12-05 review, in short</summary>

Checked on branch `loop-pass-1`: whether the confirm link can be steered to an outside address
(no: Cloudflare routes by the request's host to this project only), whether the email's HTML can
be injected (no: every value is escaped and nothing typed goes in), whether the Resend key can
send more than one confirm email per verified sign-up (no: one recipient, one address, fixed
words), whether any key is logged, returned or committed in plain (no), and whether the
start-of-session check leaks anything (no: names and states only). No vulnerabilities found.
</details>
