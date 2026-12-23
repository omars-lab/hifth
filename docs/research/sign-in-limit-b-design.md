# Design: keeping scripts from blocking sign-in (researcher B)

*One of two independent passes on the same question (researcher B), kept as the record. It was not checked when written; the note to act on is [sign-in-limit-consolidated.md](sign-in-limit-consolidated.md).*

Written 2026-12-23. The sources behind every fact are in [sign-in-limit-b-findings.md](sign-in-limit-b-findings.md), numbered the same way. Nothing here was built or measured by me.

## The short answer

**Can Apple vouch that a request comes from the real app on a real device?**
Partly.
- Yes on iPhone and iPad (the API exists since iOS 14).
- On a native Mac app, only from macOS 27 by Apple's 2026 talk, and Apple's pages do not agree with each other on this. The Mac app's floor is macOS 14.
- No on the website. Probably not in the Simulator (from memory; not on the pages read).

**Does that mean scripts cannot start sign-ins at all?**
No. Apple's own text says that for a device without support the server "can no longer require assertions". The website and older Macs must still be let in without proof. A script will use that same door. Apple's proof protects only the readers who can show it.

**What would it cost?**
No fee is stated. One new table, one new secret, one call to Apple the first time each install runs. A medium build in the apps and a medium to large build on the server, with four things that stay unknown until tried on a real device.

**My pick, in two parts:**
- **If the server allows it:** do not make Apple's proof the gate now. Remove the reason the shared limit exists: make starting a sign-in write nothing to the database (option E below, my own addition). Add Cloudflare's free bot check to the web sign-in page once web sign-in exists. Keep the paid plan as a switch to flip when real traffic needs it. Build Apple's proof for iPhone and iPad later, only if abuse shows up.
- **If it does not:** Apple's proof for iPhone and iPad, Cloudflare's bot check for the website and the Mac, and the paid plan if the 10 ms limit bites.

**The check that settles which part applies** (I was told not to read the code): what does starting a sign-in write today, and does anything read those rows before Apple's signed answer comes back? If nothing does, the writes can move to after the proof.

## The four facts that shaped this

1. **The open door is the script's door.** Any sign-in start allowed without proof is the one a script sends. So Apple's proof does not remove the shared limit. It splits it in two: a lane for installs that proved themselves, and a small shared lane for the website, Macs on macOS 14 to 26, and anything else.
2. **Mac support starts at macOS 27, and Apple's pages disagree with each other.** One reference page still says the check is always false on a Mac. The WWDC 2026 talk says macOS 27 and higher. The Mac development setup has an open, unanswered report. Treat the Mac as unknown until tried.
3. **Apple's proof guards database writes and sign-in slots. It does not guard the 100,000 daily code runs or the 10 ms of processor time per request.** Every refused request still runs our code once. And checking a first-time proof means reading certificates and checking several signatures. One library measures that at about 6 ms on a fast laptop. The free plan stops a request at 10 ms. This may force the paid plan anyway.
4. **A bigger shared limit is still a shared limit.** On the paid plan a script needs about 2 requests a second to take every slot, where today it needs 1 every 10 seconds (my arithmetic, below). That is harder by about twenty times. It is still easy for a script.

## What the problem really is

Starting a sign-in writes to the database before the caller has proved anything. The shared limit exists only to cap those writes. There are two ways out:
- prove something before the write (Apple's proof, a two-bits token, a bot check), or
- stop writing before the proof (a signed one-time word that the server does not store).

The second way was not on the list I was given. I add it as option E because it is the smallest change and it works for the website and every Mac too.

## The options side by side

| | What it buys | What it costs | What it commits us to |
| --- | --- | --- | --- |
| **A. Apple's app proof (App Attest)** for iPhone, iPad, and Mac on macOS 27 and later | A script with no real device cannot use this lane. Each install has its own key, so one install can be slowed without touching the others. No IP address stored. | Medium app work, medium to large server work, 1 table, 1 secret. About a second of waiting the first time an install runs (Apple's call). The website and Macs on 14 to 26 get nothing from it. | Keeping a binary-format checker in step with Apple (the format changed twice in 2026). A fallback lane forever. A stored row per install: not an IP and not tied to a person unless we tie it, but it is a new stored identifier, so the owner must say whether it fits the privacy promise. A shared cap on new-key registrations, because one tampered real device can make a new key about once a second. Tests in the Simulator probably cannot use it. |
| **B. The older two-bits token check** | Small build. No table. Apple says the check shows the token "comes from your app on an Apple device". | 1 developer key as a new secret. Our server calls Apple on every sign-in start, before any proof. So a script sending junk makes us call Apple, and Apple's limit on us (size not stated) could then shut out real readers. No per-install key, so one real device with a changed app can feed a script without limit. Token reuse rules are not stated. | A call to Apple in the path of every sign-in. Mac support unknown until tried. |
| **C1. Cloudflare's bot check (Turnstile)** | Free, no limit on checks. Cloudflare remembers used tokens, so we store nothing. Works on the website. | Web: small. In the native apps it must run inside a web view, which is medium work and a worse experience. It shows that a browser passed a bot check; it does not show our app or a real device. | One outbound call to Cloudflare per sign-in start. A Cloudflare secret. Cloudflare's script runs in the reader's browser; I read no page on what it collects, so the owner must check that against the privacy promise. Do not send the optional reader address (`remoteip`) with the check. The Mac web view route is not on Cloudflare's page. |
| **C2. Cloudflare's rate limit by IP at the edge** | Free plan has one rule. It counts at Cloudflare, so our server and database still store no IP. It is the only thing here that may also save code runs. | It is still limiting by IP address, done for us by Cloudflare. A script that changes address gets past it. The free rule is coarse: a 10 second window and a 10 second block. | The owner must decide whether "Cloudflare counts by IP so we do not have to" keeps the privacy promise. Needs the site on our own domain at Cloudflare (my assumption, not checked). |
| **C3. Private Access Tokens** | Near zero app work: the system answers the challenge by itself on iOS 16 and macOS 13 and later, and in Safari. No stored state. | Shows a real Apple device with an Apple account, not our app. Needs a token issuer. I found only demo issuers. Other browsers cannot answer. | Depending on somebody's demo service. Not a route I would build on. |
| **D. The paid plan** ($5 a month) | No build. No daily cap on code runs. Up to 5 minutes of processor time per request, so the 10 ms worry goes away. Room for a shared limit about twenty times larger. | $5 a month. A script can still fill the larger limit at about 2 requests a second. Above the included amounts the bill grows: $0.30 per million code runs, $1.00 per million database writes. With no cap, that is about $5.30 per million script sign-in starts (assuming 5 writes each). The spending limit covers code runs and processor time; database writes look to be outside it. | Trading "readers locked out" for "a bill that can grow". Needs the shared cap kept, sized so the worst day stays inside the included writes. |
| **E. Stop writing before the proof** (my addition) | Starting a sign-in costs one code run and nothing else, for every reader on every platform. The shared limit is no longer needed to protect the database. A script gains nothing by starting sign-ins. | Small server change, no app change (my estimate). The server signs the one-time word with a secret and an expiry time and does not store it. It writes only after Apple's signed sign-in answer has been checked, which a script cannot fake. | I have not seen the server code, so I do not know why the start stores rows today. If something needs those rows, this option shrinks or goes. One-time use moves to the end: the word is recorded when the sign-in completes, after the proof. What a script can still do: with one real Apple account it can complete real sign-ins in a loop, and each one writes. The brake is a cap per Apple account, counted on the account record the server keeps anyway. |

### How the numbers were worked out (my arithmetic)

- "A handful of writes" is taken as 5 throughout. That number is my assumption.
- Today: 60 starts per 10 minutes is 8,640 a day. At about 5 writes each that is about 43,000 writes a day, under half the free allowance of 100,000. A script needs 1 request every 10 seconds to take every slot.
- Paid plan: 50 million writes a month are included, about 1.6 million a day. Give sign-in starts half of that: about 800,000 writes a day, or 160,000 starts a day, or about 1,100 per 10 minutes. A script needs about 2 requests a second to take every slot.
- Code runs: 100,000 a day is about 1.2 a second. A script at 2 requests a second uses the day's allowance in about 14 hours, under every option except D (no daily cap) and perhaps C2.

## What I would pick, and why

```mermaid
flowchart TD
    S[Reader starts a sign-in] --> N[Server hands back a signed one-time word<br/>nothing written]
    N --> W{Website?}
    W -- yes --> T[Cloudflare bot check first]
    W -- no --> A[Sign in with Apple]
    T --> A
    A --> P[Server checks Apple's signed answer<br/>and the one-time word]
    P --> D[(First database writes happen here)]
```

1. **E first.** Make the start write nothing. It closes the hole for every platform at once, needs no Apple or Cloudflare service, and is the ordinary way to hand out a one-time word. If it holds, the shared limit of 60 can stay as a loose backstop or go.
2. **C1 on the website's sign-in page, once web sign-in exists.** It is free and small, and the website is the place no Apple proof will ever cover. With E in place it is a second layer, not the fix; it can wait until web sign-in is real.
3. **D on standby.** Flip to the paid plan when real traffic comes near 100,000 code runs a day, or if code-run flooding is seen. Keep a cap sized to the included writes so the bill stays at $5.
4. **A later, for iPhone and iPad only, if abuse is seen.** By then the Mac questions may have answers. Build it with a signed challenge that the server does not store (below).
5. **Not B, not C3.** B puts a call to Apple in front of every sign-in and gives a script a way to get us limited by Apple. C3 has no issuer we can rely on.

**If E turns out not to be possible** (the start must store rows): pick A for iPhone and iPad, C1 for the website and for Macs (in a web view, or leave Macs in the small shared lane), and D if the 10 ms limit bites. That is the full build, and the website's lane can still be filled by a script that passes the bot check.

**The decisions this leaves for the owner:**
- Is Cloudflare's bot check on the web sign-in page inside the privacy promise? It runs Cloudflare's script in the reader's browser. This one is part of my pick.
- Is a stored row per install (option A), or counting by IP at Cloudflare's edge (option C2), inside the privacy promise? Neither is needed for the first part of my pick. Both come up the moment abuse is seen.

## If option A is built: checking before any write

This part is my design. Apple's page says the server should "remember" the challenge. A challenge that is signed and not stored is not stated on the pages read.

- **Challenge:** 16 random bytes, an expiry time a few minutes ahead, and a signature made with a server secret. The server checks the signature and the time. Nothing is stored.
- **First run of an install (attest):** the app sends the key ID, the challenge and Apple's attestation. The server checks all of it, then writes one row: key ID, public key, counter 0. Writes before proof: 0.
  - What is lost: the challenge is not single-use. A captured attestation could be sent again inside the few minutes. It would only write the same key row again, and the private key never leaves the real device. I see no gain for an attacker.
- **Each sign-in start (assert):** the app signs the request with its key. The server reads the key row (1 read, before proof), checks the signature, checks the counter is higher than the stored one, then writes the new counter together with the sign-in rows. Writes before proof: 0.
  - What the counter gives back: a second use of the same signed request carries the same counter and is refused.
- **Per-install limit:** count starts per key in the same row. A real device that misbehaves is slowed alone.
- **A shared cap on new keys.** Apple's stated limit on making keys is for the whole app, not per device. By one library's measure a call takes about a second, so one tampered real device could register about 86,000 keys a day, each with a fresh allowance and one written row. That is close to the whole free write allowance. So new-key registrations need a shared cap of their own (or the 30-day key count from Apple, which needs a developer key).
- **The other lane:** anything without proof (website, Mac below macOS 27, old app builds, the roughly 0.23% of devices where the check is false, Simulator, Apple's server down on first run) shares a small limit of its own.
- **Code runs:** fetching the challenge is a request of its own, so each sign-in start costs two code runs, not one.
- **Leave out at first:** the 30-day risk number. It needs a developer key and a call to Apple, and Apple says not to block on it alone.

| Route | Reads before proof | Writes before proof | Outside calls before proof |
| --- | --- | --- | --- |
| Today | not known to me | a handful | 0 |
| A, as designed above | 1 | 0 | 0 |
| B | 0 | 0 | 1 to Apple |
| C1 | 0 | 0 | 1 to Cloudflare |
| E | 0 | 0 | 0 |

## Open risks

- **The 10 ms limit.** A first-time proof check may not fit on the free plan. An everyday signed request is cheap (about 0.1 ms by one library's measure). The thing to measure on Cloudflare is one link in Apple's certificate chain (a P-384 key signing with SHA-256): the library that reports 6 ms checks that link in plain JavaScript, and it is unknown whether Cloudflare can check it natively.
- **No ready library.** The one that avoids Node-only code is young (first release March 2026, last release August 2026), was built for another host, and misses the Mac check and the iOS 27 fields. The more used one needs Node's crypto and also misses the Mac check. Expect to own this code.
- **Apple's format moves.** Two changes in 2026. One forum thread (summary only) reports checks failing on iOS 27 on this same host.
- **The Mac development setup.** One report says a development build sent a production marker. Two Apple pages give different names for the development marker.
- **Code runs.** No option here except the paid plan stops a script from using up the 100,000 daily runs. That risk exists today as well.
- **Option E rests on code I have not read.**

## What I could not find out

- Whether Apple accepts a signed challenge that the server does not store.
- Whether Apple's proof works in the Simulator (from memory it does not; not on the pages read).
- Whether the two-bits token works in a native Mac app, how long a token lives, and whether Apple refuses a second use.
- The size of Apple's limit on calls from our server.
- Whether a request blocked by Cloudflare's edge rule counts as one of the 100,000 daily code runs (community posts say no; not on the pages read).
- Whether the rate limit binding can be used from Pages Functions on the free plan.
- Whether Turnstile's web view route is supported in a Mac app.
- Whether any Private Access Token issuer may be used in production by a small site.
- What three Apple forum threads say in full (the forum refused my reads): "AppAttest for MacOS27", "macOS support?", and the iOS 27 signature failure on Cloudflare Workers.
- Whether database write charges sit inside or outside Cloudflare's spending limit. The page does not name D1.
