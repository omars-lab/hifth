# How does hifth.app keep its keys and readers' addresses safe?

*Written 2026-12-05, after a security review of the sign-up list's mail sender. Update it the same
day anything here changes: a new key, a new service, a new way in. 2026-12-06: moved here so the
developer hub lists it, and "who could get at the keys" added.*

## How does the sign-up form send email without showing the key?

```mermaid
flowchart TB
  R[Reader's browser<br/>holds no key] -->|address + spam-check answer,<br/>to /api/notify| F[hifth.app's server code on Cloudflare<br/>the keys are secrets here]
  F -->|TURNSTILE_SECRET| T[Cloudflare<br/>spam check]
  F -->|LIST_KEY| S[(Supabase list:<br/>one address)]
  F -->|RESEND_API_KEY| M[Resend:<br/>one confirm email]
  M --> I[Reader's inbox]
```

The browser never calls Resend. It sends the form to hifth.app's own server code, which runs on
Cloudflare and is the only thing holding the keys.

## Who could get at the keys?

```mermaid
flowchart LR
  T1([Stranger on the web]) -->|reads, cannot open| GH[GitHub, public:<br/>encrypted copy]
  T3([Someone in LastPass]) -->|gets the opener| GH
  T2([Thief, malware,<br/>bad package]) -->|reads, once unlocked| ENV[Laptop: plain copy<br/>FileVault on]
  T5([A Claude session]) -.->|a guard refuses<br/>printing a value| ENV
  T4([Someone in Cloudflare]) -->|can't read back,<br/>can use them| CF[Cloudflare:<br/>site secrets]
```

**Weakest first:** the laptop once unlocked, then the LastPass account, then the Cloudflare,
Resend and Supabase accounts.

<details><summary>What a stranger on the internet gets</summary>

- **The pages and the app.** No key is in anything a browser downloads; the release check refuses
  a plain settings file that holds one, and it refuses a development build.
- **The sign-up form,** after the spam check passes on hifth.app. It can add, confirm or remove
  one address. It cannot read the list: the database door serves only the list's four functions,
  each needs the site's own key, and every table refuses the public key (`make db-front-door-live`,
  0 problems on 2026-12-05).
- **One confirm email** to the address they typed, with fixed words and a random 48-character
  link. Nothing they type goes into the email except the address it goes to.

The browser's script (`apps/landing/notify.js`) posts to `/api/notify`; the server code is
`apps/landing/functions/api/notify.js`, which calls `apps/landing/lib/notify.mjs`.
</details>

<details><summary>Where each key lives</summary>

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
</details>

<details><summary>Each way in, what stands in the way, and what was checked</summary>

| Who | What they would get | What stands in the way | Checked |
| --- | --- | --- | --- |
| A stranger on the web | `.env.encrypted`, since the repo is public | useless without `.env.keys` | yes: `.env.keys` is never committed (the commit hook refuses it) |
| A thief with the laptop | nothing while it is locked | FileVault (whole-disk encryption) | yes: on, 2026-12-06 |
| Malware or another user on the laptop | every value in `.env` | the files are readable by the owner only; nothing else | yes: both owner-only, 2026-12-06 |
| Someone in the owner's LastPass | the opener, then every value from the public copy | LastPass's master password and its two-step sign-in | two-step sign-in: not checked from here |
| Someone in the Cloudflare account | can't read the site's secrets back, but could upload code that uses them, or make new tokens | Cloudflare sign-in with two-step | not checked from here |
| Someone in the Resend account | could make a new sending key | Resend sign-in | not checked from here |
| Someone in the Supabase account | the list itself | Supabase sign-in; the owner password reset is still to do | open (see below) |
| A Claude session | anything printed into the chat stays with the chat | a guard refuses commands that could print a value; saving values is the owner's, in their own terminal | yes: the guard refused several such commands on 2026-12-05 and 06 |
| A bad package pulled in by a build | what the laptop can read, while it runs | the lockfile pins every package; nothing more | no extra wall: the honest weak spot |

A leaked value is replaced where it was made first (the `secrets` skill says where for each), then
saved again with `make env-set`.
</details>

<details><summary>How we know it is still true</summary>

- **Every session start:** `make hifth-app-list-ready` checks the mail record, Resend's records,
  the saved settings by name and the database door, and speaks up when something is missing.
- **Every database change:** the commit check tries a local copy's door with the public key
  (`scripts/db-front-door.mjs`), and `make db-front-door-live` tries the real project's.
- **Every release:** the release check refuses keys in plain files, development features, and
  anything beyond the bare minimum (the `deploy-site` skill).
</details>

<details><summary>What is known and accepted</summary>

- **A sign-up posted to the site's `*.pages.dev` address** gets a confirm link on that address,
  not hifth.app. It is still our own code and database, so it is not a way in; building the link
  from a fixed `https://hifth.app` would make it tidier.
- **Resend keeps a log of sent emails in the US,** with each address it sent to. The privacy pages
  say so. It never gets the list.
- **The owner password of the database is still saved** until the owner resets it, turns on
  two-step sign-in and retires the old keys (backlog row `database-tool-logins-owner-steps`).
</details>

<details><summary>The 2026-12-05 review, in short</summary>

Checked on branch `loop-pass-1`: whether the confirm link can be steered to an outside address
(no: Cloudflare routes by the request's host to this project only), whether the email's HTML can
be injected (no: every value is escaped and nothing typed goes in), whether the Resend key can
send more than one confirm email per verified sign-up (no: one recipient, one address, fixed
words), whether any key is logged, returned or committed in plain (no), and whether the
start-of-session check leaks anything (no: names and states only). No vulnerabilities found.
</details>
