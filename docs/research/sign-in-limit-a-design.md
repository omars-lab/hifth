# Design: how to keep scripts from blocking sign-in (researcher A)

*One of two independent passes on the same question (researcher A), kept as the record. It was not checked when written; the note to act on is [sign-in-limit-consolidated.md](sign-in-limit-consolidated.md).*

Read on 2026-12-23. Sources and their short names (A1, C6 and so on) are in [sign-in-limit-a-findings.md](sign-in-limit-a-findings.md)
beside this file. Nothing here was built or measured.

## The answer in five lines

1. **Can Apple vouch for the app?** Yes on iPhone and iPad. On a Mac only from macOS 27. Never for
   a website.
2. **Can that stop scripts from starting sign-ins at all?** No, not for this app. Readers on
   macOS 14 to 26 and on the website cannot be vouched for, and Apple says the server "can no longer
   require" the proof from them (A1). A script takes that same door.
3. **My pick:** do not build Apple's check now. Change the sign-in start so it writes nothing
   until Apple's sign-in answer has been checked. Then the shared limit of 60 has nothing left to
   protect and can go.
4. **Keep the 5 dollars in reserve.** It buys room on the daily code-run allowance, which no check
   inside our code can protect. Buy it when real traffic needs it, not as the fix.
5. **If the start must keep writing,** use Cloudflare's Turnstile as the gate. Of the three
   gates (Apple's app check, Apple's two-bits API, Turnstile) it is the only one that covers
   iPhone, iPad, every Mac and the website. Apple's check then becomes an optional fast lane later.

## What the script attacks, and what each route protects

There are two daily allowances. They need different answers.

```mermaid
flowchart LR
  S[Script or reader] --> E[Cloudflare edge]
  E -->|counts 1 code run| F[Our function]
  F -->|start writes rows today| D[(Database)]
  E -. "edge rule or paid plan acts here" .-> E
  F -. "Apple check, Turnstile, signed word act here" .-> F
```

- **Database writes (100,000 a day).** Today each start writes a few rows before the caller has
  proved anything. The shared limit of 60 per ten minutes exists to protect these writes. That
  shared limit is what a script can fill.
- **Code runs (100,000 a day).** Every request that reaches our function counts, even one we
  reject: "Only requests that hit a Worker will count against your limits" (C1). This is true today
  for the invite-code check too. A script sending a little over one request a second for a day
  spends the whole allowance. Only something at Cloudflare's edge, or a bigger plan, helps here.

So a check inside the function (Apple's, Turnstile, anything) can only ever protect the writes.

## The options side by side

| | A. Apple app check (App Attest) | B. Apple two-bits API, validate only | C. Cloudflare Turnstile | D. Paid plan, bigger shared limit | E. Start writes nothing (signed one-time word) |
|---|---|---|---|---|---|
| **Stops a plain script from costing writes** | Yes, on devices that can attest | Yes, on Apple devices | Yes, everywhere | No. It only raises the bar | Yes, everywhere |
| **iPhone and iPad (iOS 17+)** | Yes | Yes | Yes, in a web view | Yes | Yes |
| **Mac on macOS 14 to 26** | **No** (A10, A4) | Not stated (D4) | Expected yes, in a web view (my inference; the page read covers mobile apps) | Yes | Yes |
| **Mac on macOS 27+** | Yes on paper; mixed reports | Not stated | Expected yes (same inference) | Yes | Yes |
| **Website sign-in** | **No** | **No** | Yes | Yes | Yes |
| **Protects the code-run allowance** | No | No | No | Yes, 10 million a month | No |
| **Writes before proof** | 0 with a signed challenge; Apple's text says "remember" the challenge and does not cover a signed one | 0 | 0 | Same as today | 0 |
| **Stored about a caller before sign-in** | A key per install, kept. Touches the "stores nothing about who is asking" promise | Nothing | Nothing | Nothing | Nothing |
| **Other party in the path** | Apple, once per install | Apple, on every start | Cloudflare's script runs in the app and page | None | None |
| **Running cost** | 0 dollars. Free-plan 10 ms CPU limit is untested for the first check | 0 dollars | 0 dollars, "Unlimited challenges" (C5) | 5 dollars a month, then 0.30 dollars per extra million runs and 1 dollar per extra million rows written (C1) | 0 dollars |
| **Build size** | Large | Small | Small to medium | Small | Small |
| **What a determined person can still do** | Drive the real app on a real device; use a modified device as a "broker" (A10) | Same, and replay a token for an unknown time (D3) | Pay a solving service or run real browsers | Send more requests than the new limit | Flood code runs |

### A. Apple app check

- **Buys:** a strong signal on iPhone and iPad that the caller is our real app on a real device,
  and a stable key per install. The server can then limit each install on its own, so one
  script cannot use up a limit that everyone shares.
- **Costs:** the largest build of the five. About one file of security code that we own on the
  server, checked against Apple's worked example (A7), with Mac differences and new iOS 27 fields.
  No well-used library does the whole job on Cloudflare (findings 6). A new table. A second
  round trip before each start (challenge, then signed request).
- **Commits to:** a second path for every caller who cannot attest (older Macs, the website,
  unsupported devices), with its own gate. Keeping a per-install key before sign-in, which the
  owner must square with the privacy promise. Handling reinstalls, since keys die with the app
  (A1). Tracking Apple's changes; the Mac support and the extra fields are months old.
- **Rules out:** nothing later. It can be added as a fast lane at any time.

### B. Apple two-bits API (validate the device token only)

- **Buys:** Apple confirms on each start that a token came "from your app on an Apple device"
  (A9), with nothing stored on our side and very little code.
- **Costs:** one call to Apple on every start, real or scripted, so sign-in start depends on
  Apple's speed and limits (only "429" is documented). No count per device, so one real device can
  still spam. A token can be replayed until it expires, for a time Apple does not state.
- **Commits to:** keeping an Apple key as a server secret. A separate answer for the website, and
  maybe for the Mac (not stated).
- **Verdict:** cheaper than A, but it leaves the same uncovered callers and gives less.

### C. Cloudflare Turnstile

- **Buys:** one gate for all callers. The website shows the widget. Each app opens a small web
  view on one page of our own site, and passes the token to the start request. The server checks it
  with one call and stores nothing (C6). On Apple devices, Private Access Tokens feed it as a
  signal without extra work (C7, C8).
- **Costs:** Cloudflare says it "does not run natively" in apps; the web view is the supported
  route (C4). A reader may sometimes see a visible step. Third-party script runs inside the
  sign-in screen. Token reuse is caught only "eventually" (C6).
- **Commits to:** Cloudflare for one more thing, though the site already lives there. A small page
  on our site that the apps load.
- **Rules out:** nothing.

### D. Paid plan

- **Buys:** 10 million code runs a month and 50 million written rows a month (C1). That is real
  room for the code-run allowance, which nothing else here protects.
- **Costs:** 5 dollars a month. Past the included amounts the bill grows with use, so a flood
  becomes money, not an outage. Whether Cloudflare offers a spending cap: not checked.
- **Does not fix the problem as stated:** a shared limit ten times larger is filled by a script
  ten times faster, which is still trivial. A bigger shared limit only helps against an accident.
- **Commits to:** a monthly bill and watching it.

### E. A start that writes nothing

This is not on the owner's list. It removes the thing the script attacks, so it belongs beside
the others. I believe signed, unstored one-time values are a common pattern; that is from memory,
not checked against a source. Apple's pages say the server must verify the word in the sign-in
answer (S1, S2 in findings 9a). They do not say it must be stored, and they do not describe a
signed one.

- **How:** the server makes the one-time word as random bytes plus an expiry time plus a keyed
  hash from a server secret. It stores nothing. When the app comes back with Apple's sign-in
  answer, the server checks the keyed hash, the expiry, and that Apple's answer carries the hash of
  that word. Only then does it write, including one row that marks the word as used.
- **Buys:** a start costs zero writes. Every write now sits behind a real Apple account, and
  Apple says a new sign-in answer needs "user interaction" each time (S2). The
  shared limit of 60 can be dropped, so there is nothing for a script to fill. After sign-in the
  server knows the account and can limit each account on its own.
- **Costs:** a small server change and one new secret. No app change if the app already just asks
  for the word and sends it back.
- **Commits to:** rotating that secret like any other.
- **Assumption I could not check:** I was told not to read the project's code. I assume the "handful
  of writes" at start are the stored word and the shared counter, and that neither must exist
  before Apple's answer. If something else must be written at start, this option shrinks.
- **Note:** if a shared counter is still wanted, Cloudflare's rate-limit binding counts in the
  function with no database write, over 10 or 60 seconds (C10). Whether the free plan includes it
  is not stated on the page read.

## My pick, and why

**A mix, in this order: E now. D when traffic asks for it. C when the website sign-in ships, or
sooner if E turns out not to be possible. A not now.**

E is outside the options the owner listed, and it rests on an assumption about the code that I
could not check. If it fails, the order is: C as the gate for everyone, D for room, A later as a
fast lane for devices that can attest.

1. **Apple's check cannot be the gate.** Native Mac support starts at macOS 27 (A10) and this app
   supports macOS 14. The website has no app. Apple's own advice for those callers is to let them
   through (A1). Any path that lets them through is the same open door a script will use. So A
   needs a second gate anyway, and it is the largest build.
2. **No check inside the function protects code runs.** Rejected requests still count (C1). So
   "scripts cannot start sign-ins at all" is not on offer from A, B or C. For that allowance the
   only tools are Cloudflare's own edge rule (free plan: one rule, by IP address, 10 seconds, C9)
   or the paid plan.
3. **The writes before proof are a choice, not a need.** A signed one-time word moves every write
   behind Apple's sign-in answer. That is smaller than any gate, adds no other party, stores
   nothing about the caller, and works the same on every device and on the website.

If the owner wants a yes or no on the question as asked: **no to building Apple's check now; the 5
dollars is the better spend of the two, but neither is the fix. The fix is E.**

## Open risks

- **E may not fit the code.** See the assumption above. First step of the work: read what the
  start writes and why.
- **Code-run floods remain** under every option except D and an edge rule. The edge rule counts by
  IP address at Cloudflare, not in our database. Whether that fits the privacy promise is the
  owner's call. Whether a blocked request is kept from counting as a run is not confirmed on an
  official page (findings 8).
- **Marking a word as used is a write after proof.** It needs a real Apple account each time, so
  the per-account limit covers it. One account signing in again and again is the worst case.
- **If A is ever built:** the first check may not fit the free plan's 10 ms CPU limit; Mac
  behaviour on macOS 27 has mixed reports; Apple's pages disagree with each other in three places
  (findings 2); the per-install key needs a privacy decision.
- **If C is built:** a visible step inside the app's sign-in screen may annoy readers; how often
  it shows is unknown.

## What I could not find out

- Whether `isSupported` is true for a native Mac app on macOS 27 in practice. Apple's own page
  (A4) still says false on a Mac. The forum threads that discuss it refused my fetch; I saw them as
  search snippets only, and one fetched post has no reply.
- Whether Apple accepts a signed, unstored challenge. Apple says "remember the value" and no more.
- Whether iPhones before iOS 27 send the new extra fields, and what a server should do without
  them.
- Whether Cloudflare's free plan runs a full attestation check inside 10 ms, and whether its Web
  Crypto accepts the P-384 with SHA-256 pairing. Both need a short test.
- Whether the two-bits API works in a native Mac app, and how long its token lives.
- Whether a plain site can use Cloudflare as a production issuer of Private Access Tokens without
  Turnstile.
- Whether an edge-blocked request counts as a code run. Only a community answer says it does not.
- Whether the Simulator supports App Attest. Not on the pages read.
- Managed services that do Apple's check for you (for example Google's App Check). Not looked at.
