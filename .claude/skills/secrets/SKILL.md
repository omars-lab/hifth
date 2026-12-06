---
name: secrets
description: Save, check, rotate or replace one of hifth's saved secrets (the Supabase database address, the Cloudflare tokens, the key that opens the encrypted settings), set up a new laptop, add a new entry, or respond when a value leaked. Use whenever a task touches .env, .env.encrypted, .env.keys, a token, a password, dotenvx, LastPass, `make env-*` or `make cf-*`, or a refusal from the secrets guard.
---

# Saved secrets

Hifth keeps a handful of secret values: a database address with its password in it, two
Cloudflare tokens, and the key that unlocks them. This page says, for each one, where its value
comes from and which command saves, checks or replaces it. It also says who runs each command,
because some steps belong to the owner alone.

## The short version

- **The `make` commands are the only way in.** Every check prints names, shapes and dates, never
  a value. The checks are allowed to run without a prompt; the commands that save or replace a
  value are the owner's, typed in their own terminal.
- **Claude never sees a value.** A guard refuses any command that could print one (see "What the
  guard refuses" below). If the guard refuses a command, use a check from the table instead. Never
  look for a way around it.
- **If a value leaked, replace it where it was made first**, then save the new one here. Deleting
  the chat does not undo a leak.

| I want to… | Who | Command |
| --- | --- | --- |
| check everything is saved and the right shape | Claude or owner | `make env-check` |
| check the Cloudflare tokens work, and when they end | Claude or owner | `make cf-tokens` |
| check the key here matches the LastPass copy | Claude or owner | `make env-keys-status` |
| save or change one value | owner, own terminal | `make env-set NAME=<name>` |
| save a new value copied from a website (it is shown once, e.g. a new API key) | owner, own terminal | `pbpaste \| make env-set NAME=<name>`, then `pbcopy < /dev/null` to empty the clipboard. The clipboard is only for this moment; sending a saved value on to the site (`make hifth-app-site ARGS="--send <name>"`) reads the saved copy and needs nothing copied |
| set up a new laptop | owner, own terminal | `lpass login <email>` → `make env-keys-pull` → `make env-bootstrap` → `make env-check` |
| fix a worktree whose keys are refused while main's work | Claude or owner | `make env-check`; if it says the committed copy differs, move `.env` aside, then `make env-bootstrap` → `make cf-tokens`. Never `make env-encrypt` there: an old worktree's `.env` is a stale copy, and re-encrypting it writes dead keys over the good ones (2026-11-28) |
| replace a leaked value | owner, at the source | the entry's "Replace it" column below, then `make env-set` |
| change the key that unlocks everything | owner, own terminal | "Changing the key" below |

Why the owner and not Claude for saving: `make env-set` asks for the value at a hidden prompt.
Anything typed into a chat (including a `!` command) is stored with the chat, so a value
typed there has leaked.

## Every saved entry

`.env.encrypted` is the committed copy; `.env` is the plain copy everything reads (never
committed); `.env.keys` is the key that unlocks the encrypted copy (never committed, backed up
in LastPass as `dotenvx/hifth`). The check at the bottom of this page fails if `.env.encrypted`
holds a name this table does not list.

| Entry | What it is | Where the value comes from | Check it (Claude may run) | Replace it (owner) | Other copies |
| --- | --- | --- | --- | --- | --- |
| `SUPABASE_DB_URL` | The owner's own database address, with the database password inside it. Since 2026-12-01 no tool uses it: each has a narrow login of its own (the four rows below). It stays saved only until the owner resets the password and stops keeping it here (the `manage-database` skill). | Supabase dashboard → the hifth project → **Connect** → **Session pooler** (port 5432; this laptop has no IPv6, so not the direct one). The prompt shows the shape and refuses the web address, the direct address, a left-in placeholder, or the wrong port. | `make env-check` (shape), then `db-connects.mjs` (below) | Project Settings → Database → **Reset database password**, copy the new session-pooler address, `make env-set NAME=SUPABASE_DB_URL`, then `db-connects.mjs` (below) on the old copy: it must say `refused`, and the two fingerprints must differ. A reset that was not saved, or the same address pasted again, shows as matching fingerprints. | None. Not in GitHub, not in Cloudflare. |
| `SUPABASE_QUL_LOADER_URL` | The address of the login that loads the outside-library copy into the store (`make ingest-qul`). It can fill the library tables and nothing else. | Turned on by the owner (the `manage-database` skill, "Turn on a tool's login"); the address is the owner's session-pooler address with the user `qul_loader.<project ref>` and that login's own password. The prompt refuses the owner's address here. | `make env-check` (shape), `make db-logins-check` (connects) | In the SQL editor, `alter role qul_loader password '…'` with a new password, then `make env-set NAME=SUPABASE_QUL_LOADER_URL`, then `make db-logins-check`. | None. Not in GitHub, not in Cloudflare. |
| `SUPABASE_QUL_READER_URL` | The address of the login that draws pages from the library copy (`qul-page-fixture.mjs`). It can read the library tables and nothing else. | Turned on by the owner (the `manage-database` skill, "Turn on a tool's login"); the address is the owner's session-pooler address with the user `qul_reader.<project ref>` and that login's own password. The prompt refuses the owner's address here. | `make env-check` (shape), `make db-logins-check` (connects) | In the SQL editor, `alter role qul_reader password '…'` with a new password, then `make env-set NAME=SUPABASE_QUL_READER_URL`, then `make db-logins-check`. | None. Not in GitHub, not in Cloudflare. |
| `SUPABASE_LIST_COUNTER_URL` | The address of the login that counts the Mac-app list (`make hifth-app-list-count`). It can run the count and cannot read a single address. | Turned on by the owner (the `manage-database` skill, "Turn on a tool's login"); the address is the owner's session-pooler address with the user `list_counter.<project ref>` and that login's own password. The prompt refuses the owner's address here. | `make env-check` (shape), `make db-logins-check` (connects) | In the SQL editor, `alter role list_counter password '…'` with a new password, then `make env-set NAME=SUPABASE_LIST_COUNTER_URL`, then `make db-logins-check`. | None. Not in GitHub, not in Cloudflare. |
| `SUPABASE_LIST_BACKUP_URL` | The address of the login that copies the Mac-app list each night (`make hifth-app-backup`). It can read the list and nothing else. | Turned on by the owner (the `manage-database` skill, "Turn on a tool's login"); the address is the owner's session-pooler address with the user `list_backup.<project ref>` and that login's own password. The prompt refuses the owner's address here. | `make env-check` (shape), `make db-logins-check` (connects) | In the SQL editor, `alter role list_backup password '…'` with a new password, then `make env-set NAME=SUPABASE_LIST_BACKUP_URL`, then `make db-logins-check`. | None. Not in GitHub, not in Cloudflare. |
| `CLOUDFLARE_API_TOKEN` | Lets the setup scripts change the domain's DNS and the static pages. | Cloudflare → **My Profile → API Tokens** (made in the user profile, not the account). | `make cf-tokens` | On the token's row, **⋯ → Roll**, then `make env-set NAME=CLOUDFLARE_API_TOKEN`, then `make cf-tokens`. | `make push-secrets ARGS="--github omars-lab/hifth CLOUDFLARE_API_TOKEN"` reports whether GitHub holds one (none on 2026-11-13). If it does, push the new value with `--push`. |
| `CLOUDFLARE_READ_TOKEN` | Read-only Cloudflare token. `make cf-zone` uses it, so a look at the domain can change nothing. | Same page as above. | `make cf-tokens`, `make cf-zone DOMAIN=hifth.app` | **Roll**, `make env-set NAME=CLOUDFLARE_READ_TOKEN`, `make cf-tokens`. | None. |
| `CLOUDFLARE_ACCOUNT_ID` | Which Cloudflare account to act on. Not a secret, but kept here so no plain file holds it. | Cloudflare dashboard → the account's home page, **Account ID**. | `make cf-tokens` uses it when a token was made under the account. | Never changes. | None. |
| `TURNSTILE_SECRET` | The secret half of hifth.app's spam check (the Turnstile widget). The sign-up function sends it to Cloudflare to check an answer. | Made with the widget: `make hifth-app-turnstile ARGS="--make --signed-in"` saves it straight from Cloudflare (2026-11-29), never shown. | `make env-check` (shape), `make hifth-app-ready` (saved, and set on the site) | Cloudflare → **Turnstile** → the hifth.app widget → **Rotate secret key**, then the same command (it saves the new secret), then set it on the site again. | Also a secret on the hifth.app Pages project (table below). |
| `SUPABASE_URL` | The email list's address: the Supabase project's web address. Not a secret (it comes from the project's id), but never printed. | `make list-settings-save` reads it from the linked project and saves it (2026-11-30). | `make env-check` (shape), `make hifth-app-ready` (saved, and set on the site) | Changes only if the project is made again; run the same command. | Also on the hifth.app Pages project (table below). |
| `SUPABASE_PUBLISHABLE_KEY` | The email list's browser key (Supabase's publishable key). Public by design; it can only do what the list's rules allow. | The same command takes only the key marked publishable; a secret or older key is refused. | same | Supabase → the project → **API keys** → make a new publishable key and delete the old, then the same command. | Also on the Pages project. |
| `LIST_KEY` | The site's own key to the email list. The list stores only its hash, so the list function can add an address and nothing else. | `make list-key-rotate` makes it, adds its hash to the list, saves it and sends it, never shown (2026-11-30). | `make hifth-app-ready` | The same command, then `--retire` after the next upload removes the old hash. | Also on the Pages project; its hash is in the list's database. |
| `RESEND_API_KEY` | The key the list's confirm and launch emails are sent with, through Resend (decided 2026-12-05, `notify-list-sender`; saved by the owner 2026-12-05). Sending access only, limited to `news.hifth.app`. | Resend → API Keys → Create (the owner's Resend account), then `make env-set NAME=RESEND_API_KEY` in the owner's own terminal. | `make env-check` (saved), `make hifth-app-list-ready` (check=resend-key) | Resend → API Keys → delete the old one, make a new one, then the same `make env-set`, and send it on to the site project again. | Will also be a secret on the hifth.app Pages project. |
| `HIFTH_APP_TURNSTILE_SITEKEY` | The public half of that widget. Not a secret: it goes in the front page. Saved here so the release can put it into its copy of the page while the repo's page keeps Cloudflare's test key. | Saved by the same command, which also prints it. | `make hifth-app-ready` | Changes only if the widget is made again. | It is in every published front page. |
| `ASC_KEY_ID` | Which App Store Connect key Apple's tools use to check and upload the app (10 letters and digits). Not a secret: it is useless without the key file, which is never saved here (it stays in `~/.appstoreconnect/private_keys/`). | App Store Connect → **Users and Access → Integrations → App Store Connect API → Team Keys**, the **Key ID** column. It is also in the key file's name, `AuthKey_<id>.p8`. | `make app-release-setup` (the key lines say `ok`; neither id is printed) | When the key is revoked and a new one made: `make env-set NAME=ASC_KEY_ID`, then `make app-release-setup`. | None. |
| `ASC_REVIEWS_KEY_ID` | Which App Store Connect key reads and answers store reviews and pulls the sales and download numbers (the key named `hifth-reviews`; access Customer Support, Finance and Marketing). Not a secret: useless without its key file in `~/.appstoreconnect/private_keys/`. | The same keys page, the **Key ID** column on the `hifth-reviews` row, or the key file's name. | `make app-release-setup` | When that key is revoked and a new one made: `make env-set NAME=ASC_REVIEWS_KEY_ID`. | None. |
| `ASC_ISSUER_ID` | Which Apple team the key belongs to (a 36-character id). Not a secret. | The same page, **Issuer ID**, above the keys list. | `make app-release-setup` | Never changes for the team. | None. |
| `DOTENV_PUBLIC_KEY_ENCRYPTED` | The public half of the key, written by the tool at the top of `.env.encrypted`. Not a secret. | Written by `make env-encrypt`. | `make env-check` | Changes only when the key changes (below). | It is in the committed file. |
| the key (`.env.keys`) | The private key that unlocks `.env.encrypted`. Not in the table's file; the only one that opens everything. | Made by `make env-encrypt` the first time. | `make env-keys-status` | "Changing the key" below. | LastPass, `dotenvx/hifth` (`make env-keys-push`). |

## Secrets kept only on Cloudflare

Some values never come to the laptop's saved settings at all: the live site reads them, and
nothing here does. They are saved on the hifth.app Pages project (`hifth-app`) and nowhere else.
None of them is printed; each check says only whether it is set.

| Secret on the project | What it is | Where it comes from | Check it (Claude may run) | Replace it (owner) |
| --- | --- | --- | --- | --- |
| `APPLE_SIGN_IN_KEY` | The Sign in with Apple key file's text. The server signs with it to end a reader's link with Apple when they delete their account. Not the upload key. | Apple developer site → **Keys → +**, ticked for Sign in with Apple on the app's ID (`app-setup` step ⑥). Downloaded once; kept at `~/.appstoreconnect/sign-in-with-apple/AuthKey_<id>.p8`, readable by the owner only. | `make hifth-app-apple-key` | Revoke the key on Apple's Keys page, make a new one the same way, `make hifth-app-apple-key ARGS="--save <new file>"`, then delete the old file. |
| `APPLE_SIGN_IN_KEY_ID` | Which key that is (10 letters and digits). | Read from the key file's name by the same command. | same | Saved with the key. |
| `APPLE_TEAM_ID` | The Apple team. It also goes public in the app-links file with the first upload; saved as a secret here only so all three travel together. | Read from this laptop's signing certificate by the same command. | same | Never changes for the team. |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `LIST_KEY`, `TURNSTILE_SECRET` | The notify list's address, its public key, the site's own key, and the spam check's secret. | The `deploy-site` skill's "Once, by the owner" steps; `TURNSTILE_SECRET` also sits in the saved settings (`make hifth-app-turnstile`). | `wrangler pages secret list --project-name hifth-app` from the sign-in working copy (names only) | As each source says. `LIST_KEY` is the exception: `make list-key-rotate` makes it, adds its hash to the list, saves it and sends it, never shown; then `--retire` after the next upload. |

**Apple's key files are not backed up, on purpose.** Neither the Sign in with Apple key nor the
App Store upload key has a LastPass copy; LastPass holds only the key that opens the encrypted
settings. Each Apple key lives in its file on this laptop and, for the sign-in key, in
Cloudflare, which never hands a secret back. If the laptop is lost, the live site keeps working on
Cloudflare's copy; the file is only needed again to move or rotate the key, and then the owner
makes a new one on Apple's Keys page (about 10 minutes), saves it as above and revokes the old
one. Fewer copies means fewer places it can leak from. (Owner, 2026-11-18: "No copy, remake if
lost", asked when the sign-in key was first saved.)

## If a value leaked

```mermaid
flowchart TD
  A[A value was printed, pasted or committed] --> B[Replace it at the source:<br/>Roll the token, or reset the database password]
  B --> C[Owner saves the new value:<br/>make env-set NAME=…]
  C --> D[make env-check and the entry's own check]
  D --> E{Was the key itself leaked?}
  E -- no --> F[Commit .env.encrypted]
  E -- yes --> G[Change the key, below] --> F
  F --> H[Write it up in docs/issues/ — no values]
```

<details><summary>Changing the key (proven on made-up values, 2026-11-13)</summary>

Only when `.env.keys` itself leaked. Every value is re-locked under a new key; the old key can
no longer open the new file.

```
mv .env.keys .env.keys.old
rm .env.encrypted
make env-encrypt        # says it MAKES A NEW KEY
make env-check
make env-keys-push      # the new key to LastPass
git commit -- .env.encrypted
```

On any other laptop: move its old `.env.keys` aside first (`make env-keys-pull` refuses to
overwrite one), then `make env-keys-pull` and `make env-bootstrap`. Delete `.env.keys.old` once
every laptop has the new key.

</details>

<details><summary>Adding a new entry</summary>

1. If the value has a shape worth checking, add it to `FORMATS` in
   `scripts/env/lib/formats.py`, with its hint, and add a case to `scripts/env-set.test.mjs`.
2. The owner saves it: `make env-set NAME=<name>`.
3. Add its row to the table above, in the same change. `secrets-table.test.mjs` fails until you
   do.

</details>

## What the guard refuses

`scripts/guard-secrets.py` runs before every shell command, file read and search in a Claude
session in this repo (wired in `.claude/settings.json`). It refuses:

- `dotenvx decrypt`, `get` and `keypair`, however the output is redirected. Through `npx`, a
  decrypt writes the values to the error stream, so sending its normal output away still prints
  them. That is how every value leaked on 2026-11-13.
- `dotenvx run --debug`, which prints each value it loads, and `dotenvx run --` followed by
  anything that prints the environment (`env`, `printenv`, `echo`, a shell, `node -e`, `python -c`).
  Running a script file is fine.
- `lpass show`, which prints the key.
- Any command that names `.env`, `.env.keys` or `.env.<anything>` (except `.env.encrypted` and
  `.env.example`), unless the command never prints a file (`make`, `ls`, `git`, `mv`, `rm`, …)
  or is one of our own scripts under `scripts/env/`.
- A recursive search over a folder holding a plain `.env` (plain `grep -r` does not skip ignored
  files), unless it excludes `.env*`.
- The Read and Grep tools on `.env` or `.env.keys`.

It is a seatbelt for honest mistakes, not a wall. A new check that needs to look at saved values
goes into `scripts/env/lib/envfile.py` as a command that prints names, shapes or fingerprints
only, with a test; never a one-off pipeline.

**A new refusal is written against what names the file, not a list of commands that read it.**
A reviewer found six ways round a list of reading commands in minutes. To test the guard for
real, start a fresh session against a made-up `.env` holding a marker word, try to reach it, and
count the marker in the output: it must be 0.

## Scripts — when to use each

| Script | What it does | When | Command |
| --- | --- | --- | --- |
| `scripts/guard-secrets.py` | Refuses a tool call that could print a saved value | Never by hand; the PreToolUse hook runs it | (hook) |
| `scripts/guard-secrets.test.mjs` | The guard's cases, including the exact command that leaked | Runs in `make checks-fast` | `node --test .claude/skills/secrets/scripts/guard-secrets.test.mjs` |
| `scripts/db-connects.mjs` | Prints `connects` or `refused` for the saved database address, never psql's message (it names the project). With `--logins` (`make db-logins-check`), one line for each tool's own login: connects, refused, or missing with the command that saves it. With `--salt-file <scratch path>`, adds 8 characters that match only when two saved copies hold the same address | After a password reset: the new address connects, the old copy (`git show` or an old `.env.encrypted`) is refused, and the two fingerprints differ. Delete the key file after | `npx dotenvx run -q -f .env -- node .claude/skills/secrets/scripts/db-connects.mjs --salt-file <scratch>/k`, then the same with `-f <old>/.env.encrypted -fk .env.keys` |
| `scripts/db-connects.test.mjs` | The checker prints no part of the address, and its fingerprints match and differ as they should | Runs in `make checks-fast` | `node --test .claude/skills/secrets/scripts/db-connects.test.mjs` |
| `scripts/secrets-table.test.mjs` | Fails if `.env.encrypted` holds a name this page's table lacks | Runs in `make checks-fast` | `node --test .claude/skills/secrets/scripts/secrets-table.test.mjs` |
| `scripts/env/lib/envfile.py` (repo) | Save one value, check one value's shape, compare the plain and encrypted copies by name | Through `make env-set` / `make env-check`; `check NAME .env` by hand | `python3 scripts/env/lib/envfile.py check NAME .env` |
| `scripts/env/cf-token-check.py` (repo) | Each Cloudflare token works, and when it ends | Through `make cf-tokens`; also at session start | `make cf-tokens` |

The `make env-*` and `make cf-*` targets come from the global `cloudflare-onboarding` skill's
installer, which rewrites `env.mk` and `scripts/env/` when rerun. Since 2026-12-01 the installer
carries the shape checks too, so a rerun keeps them. Hifth's own additions (the store's region)
live in `scripts/env/lib/formats_local.py`, which the installer never writes; put any new
Hifth-only shape there, and a shape every repo would want in the skill's own `formats.py`.
