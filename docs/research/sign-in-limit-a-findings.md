# Findings: can Apple vouch for the app before a sign-in starts? (researcher A)

*One of two independent passes on the same question (researcher A), kept as the record. It was not checked when written; the note to act on is [sign-in-limit-consolidated.md](sign-in-limit-consolidated.md).*

All pages read on 2026-12-23. "Fetched" means I downloaded the page and read its text.
For Apple's reference pages I read the page's own data file (the same address with
`/tutorials/data/` in front and `.json` at the end), because the normal page is drawn by script.
"Snippet" means I only saw a search result line. "From memory, not checked" means no page backs it.

Short names used below:

- **A1** Establishing your app's integrity. https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity (fetched)
- **A2** Validating apps that connect to your server. https://developer.apple.com/documentation/devicecheck/validating-apps-that-connect-to-your-server (fetched)
- **A3** DCAppAttestService. https://developer.apple.com/documentation/devicecheck/dcappattestservice (fetched)
- **A4** isSupported (App Attest). https://developer.apple.com/documentation/devicecheck/dcappattestservice/issupported (fetched)
- **A5** Preparing to use the app attest service. https://developer.apple.com/documentation/devicecheck/preparing-to-use-the-app-attest-service (fetched)
- **A6** Assessing fraud risk. https://developer.apple.com/documentation/devicecheck/assessing-fraud-risk (fetched)
- **A7** Attestation Object Validation Guide. https://developer.apple.com/documentation/devicecheck/attestation-object-validation-guide (fetched, first half read)
- **A8** App Attest Environment entitlement. https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.devicecheck.appattest-environment (fetched)
- **A9** DeviceCheck framework page. https://developer.apple.com/documentation/devicecheck (fetched)
- **A10** WWDC26 session 201, "Secure your apps with App Attest". https://developer.apple.com/videos/play/wwdc2026/201/ (fetched; I saved the page and found every line quoted below in its transcript text)
- **A11** attestKey, generateKey, generateAssertion, DCError pages under A3 (fetched)
- **D1** DCDevice. https://developer.apple.com/documentation/devicecheck/dcdevice (fetched)
- **D2** Accessing and modifying per-device data. https://developer.apple.com/documentation/devicecheck/accessing-and-modifying-per-device-data (fetched)
- **D3** DCDevice generateToken. https://developer.apple.com/documentation/devicecheck/dcdevice/generatetoken(completionhandler:) (fetched)
- **D4** DCDevice isSupported. https://developer.apple.com/documentation/devicecheck/dcdevice/issupported (fetched; it has no text beyond the one-line summary)
- **P1** Apple news, "Challenge: Private Access Tokens". https://developer.apple.com/news/?id=huqjyh7k (fetched through a summariser)
- **P2** WWDC22 session 10077, "Replace CAPTCHAs with Private Access Tokens". https://developer.apple.com/videos/play/wwdc2022/10077/ (fetched through a summariser)
- **C1** Workers pricing. https://developers.cloudflare.com/workers/platform/pricing/ (fetched through a summariser, twice)
- **C2** Workers limits. https://developers.cloudflare.com/workers/platform/limits/ (fetched through a summariser, twice)
- **C3** Pages Functions pricing. https://developers.cloudflare.com/pages/functions/pricing/ (fetched through a summariser)
- **C4** Turnstile mobile implementation. https://developers.cloudflare.com/turnstile/get-started/mobile-implementation/ (fetched through a summariser)
- **C5** Turnstile plans. https://developers.cloudflare.com/turnstile/plans/ (fetched through a summariser)
- **C6** Turnstile server-side validation. https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ (fetched through a summariser)
- **C7** Cloudflare challenges, Private Access Tokens. https://developers.cloudflare.com/cloudflare-challenges/reference/private-access-tokens/ (fetched through a summariser)
- **C8** Cloudflare Privacy Pass. https://developers.cloudflare.com/privacy-pass/ (fetched through a summariser)
- **C9** WAF rate limiting rules. https://developers.cloudflare.com/waf/rate-limiting-rules/ (fetched through a summariser)
- **C10** Workers Rate Limiting binding. https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ (fetched through a summariser)
- **C11** Workers Web Crypto. https://developers.cloudflare.com/workers/runtime-apis/web-crypto/ (fetched through a summariser)
- **C12** Workers node:crypto. https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/ (fetched through a summariser)
- **C13** WAF security features interoperability. https://developers.cloudflare.com/waf/feature-interoperability/ (fetched through a summariser)
- **S1** Sign in with Apple, request `nonce` property. https://developer.apple.com/documentation/authenticationservices/asauthorizationopenidrequest/nonce (fetched)
- **S2** Sign in with Apple, "Verifying a user". https://developer.apple.com/documentation/signinwithapple/verifying-a-user (fetched)
- **S3** Sign in with Apple, "Authenticating users with Sign in with Apple". https://developer.apple.com/documentation/signinwithapple/authenticating-users-with-sign-in-with-apple (fetched, searched for the nonce lines only)

"Fetched through a summariser" means the fetch tool read the page and answered my questions with
quotes. I did not see the raw page. Those quotes are the tool's, so the checker should reopen any
that carries weight.

---

## 1. What App Attest is, and the steps

**What it proves.** The app makes a key inside the device's secure chip. Apple's servers certify
that the key "belongs to a valid instance of your app" (A1). Later the app signs requests with that
key. Apple's own summary: "A compromised version of your app running on a genuine, unmodified Apple
device can't create valid assertions" (A6). It does not say who the person is.

**Client steps (A1, A3).**

1. Read `isSupported`. If false, "gracefully bypass the service" (A1).
2. `generateKey` once. It returns a key identifier. The app must save it: "there's no way to use
   the key without the identifier, and no way to get the identifier later" (A1). Apple says one key
   "for each user account on each device" (A1).
3. Get a one-time challenge from the server. Hash it. Call `attestKey` with the hash. This call
   goes to Apple's servers. Send the result and the key identifier to the server. On
   `serverUnavailable`, retry later with the same key and the same hash. On any other error, throw
   the key away and make a new one (A1, A11).
4. For each request that must be proven: get a one-time challenge from the server, put it in the
   request, hash the request, call `generateAssertion`. Apple's pages name only `attestKey` as the
   call that reaches Apple's servers (A1, A5), so this one appears to be local. Send the
   assertion and the request to the server. "There's no restriction on the number of assertions
   that you can make with a key" (A1).

**Server steps for the attestation (A2).** The attestation is a CBOR object with `fmt`
("apple-appattest"), `attStmt` (`x5c` certificate list and a `receipt`) and `authData`.

1. Check the two certificates in `x5c` chain up to Apple's App Attest root certificate.
2. Hash the challenge the server sent (SHA-256). Append the hash to `authData`.
3. Hash that again (SHA-256). Call it `nonce`.
4. Read the leaf certificate's extension `1.2.840.113635.100.8.2`. It must equal `nonce`.
   On macOS, also read extension `1.2.840.113635.100.8.6` (the key's access policy). It must equal
   one fixed string that A2 prints. Apple: "Attested keys on macOS should only be trusted for this
   exact hash value."
5. Hash the leaf certificate's public key. It must equal the key identifier.
6. Hash the App ID (team prefix, a dot, the bundle identifier). It must equal the `RP ID` in
   `authData`. "On macOS, the `RP ID` utilizes the signing identifier in place of the bundle
   identifier" (A2).
7. `counter` must be 0.
8. `aaguid` must be `appattestdevelop` (development) or `appattest` plus seven zero bytes
   (production).
9. `credentialId` must equal the key identifier.
10. Check `apple_validation_category_01` in the `extensions` part of `authData` (how the app was
    launched: 2 TestFlight, 3 development signing, 4 App Store, 6 Developer ID, and so on).
11. Check `apple_bundle_version_01` (the app version).

Steps 10 and 11 are new: "On iOS 27 and later, a new structure is appended to the end of the
authenticator data, known as extensions" (A10). A2 does not say what to do for older systems that
do not send them. Not stated on the pages read.

**Server steps for an assertion (A2).** The assertion is a CBOR object with `signature` and
`authenticatorData`.

1. Hash the client data (SHA-256).
2. Append that hash to `authenticatorData`. Hash again. Call it `nonce`.
3. Verify the signature over `nonce` with the stored public key.
4. The `RP ID` must match the App ID hash.
5. `counter` must be greater than the stored counter.
6. "Verify that the embedded challenge in the client data matches the earlier challenge to the
   client."
7. Check the validation category and the bundle version in the extensions.
Then store the new `counter`.

**What the server must store per device (A2).** The public key, linked to "the user for the
specific device". The receipt. The counter. "Be prepared to store multiple (key, receipt) pairs for
each user." Keep development and production pairs apart. Apple also says to check "the public key
doesn't already have an association with another user".

**Is a server challenge required first? Yes.** "Every time your app needs to communicate
attestation data to your server, the app first asks the server for a unique, one-time challenge"
(A2). The challenge "should be at least 16 bytes" (A1). So a proven request is always two calls:
ask for a challenge, then send the signed request.

**Can the check happen before any database write?** Apple's text says the server should "provide a
randomized data value, and remember the value for use when verifying" (A2). Apple does not say how
to remember it. A challenge that the server signs and later recognises by its signature, with no
stored row, is **not stated on the pages read**: Apple neither allows nor forbids it.

My own reasoning, kept apart from Apple's words:

- A signed challenge with a short life (random bytes, an expiry time, a keyed hash made with a
  server secret) costs no write to issue and no write to check.
- It is not strictly "one-time" on its own. For assertions the counter closes that gap: a replayed
  assertion carries an old counter and fails step 5. For the first attestation, the key identifier
  can only be registered once.
- So the order can be: issue signed challenge (no write), check the assertion (one read of the
  stored key), and only then write (the new counter). Every write happens after proof.
- A stored challenge row is itself a write before proof. It would bring back the problem this
  work is meant to remove. The two JavaScript libraries I read both store challenges in a table.

## 2. Where App Attest is available

- **API listing (A3):** iOS 14.0, iPadOS 14.0, Mac Catalyst 14.0, macOS 11.0, tvOS 15.0,
  visionOS 1.0, watchOS 9.0. The listing says where the code compiles. It does not say where the
  service works.
- **Native macOS: only from macOS 27.** "App Attest is supported on all Apple platforms, including
  macOS 27 and higher, which was previously not supported" (A10). A2 has the matching macOS steps
  (the signing identifier, the access-policy check). "On macOS, App Attest configures each generated
  key with a policy that requires full security mode and System Integrity Protection" (A10).
- **Conflict inside Apple's pages, not resolved here:** A4 still says "If you read `isSupported`
  from an app running on a Mac device, the value is `false`. This includes Mac Catalyst apps, and
  iOS or iPadOS apps running on Apple silicon." A4 looks older than A10 and A2.
- **So for this app:** a Mac on macOS 14, 15 or 26 has no App Attest. Only a Mac on macOS 27 or
  later can attest, and only if `isSupported` is true there.
- **Reports from developers on macOS 27 (weak evidence):**
  - One forum post, fetched, no replies, dated Oct 2026: a native Mac app built for development
    got a *production* attestation, and the App Attest entitlement was missing from the signed Mac
    app. https://developer.apple.com/forums/thread/850096
  - Seen as search snippets only (Apple's forum refused the fetch): a thread titled
    "DCAppAttestService.isSupported always returns false on macOS 27", about an M4 Mac on
    macOS 27.0, https://developer.apple.com/forums/thread/836329. The same search summary also
    said another report had `isSupported` true on macOS 27.2.1 with keys failing after a reboot;
    it did not say which thread that came from. Other thread titles seen: "AppAttest for
    MacOS27" (thread 831492) and "macOS support?" (thread 831560).
- **The Simulator:** not stated on the pages read. (From memory, not checked: `isSupported` is
  false there.)
- **App extensions:** conflict between pages. A1: "Action, extensible SSO, and watchOS extensions
  are supported. All other extension types are not supported". A4: "The only app extensions that
  support App Attest are watchOS extensions". A10 agrees with A1.
- **When `isSupported` is false, Apple says:** "gracefully bypass the service" and "You change the
  behavior of both your app ... and your server, which can no longer require assertions" (A1).
  A10 adds: a "spike in unsupported responses from a particular user ... may indicate tampering.
  You should decide if the user should be allowed to proceed".
- **Development and production (A5, A8).** Builds run from Xcode use a separate test environment
  by default. The entitlement `com.apple.developer.devicecheck.appattest-environment` can be set to
  `development` or `production`. After distribution "through TestFlight, the App Store, or the
  Apple Developer Enterprise Program" the app always uses production. Keys and receipts do not
  cross between the two. A8 lists iOS, iPadOS, tvOS and visionOS for the entitlement and does not
  list macOS.
- **Conflict on the development marker:** A5 says to expect `appattestsandbox` in `aaguid`. A2 says
  `appattestdevelop`. All three libraries I read use `appattestdevelop`.

## 3. Apple's limits and advice

- **Rate limit on `attestKey` (A5):** "we generally recommend that your apps call this method fewer
  than 100 request per second across all installations of your apps. The rate limit threshold may
  fluctuate dynamically". A10: "Implement an exponential back-off scheme to avoid hitting global
  rate limits."
- **Gradual rollout (A5):** for a large user base, "ramping up no more than 10 million users per day
  per app". This does not bite a small app.
- **Assertions:** no limit (A1). After rollout the app calls Apple "only for new users, new
  devices, and reinstallations" (A5), so assertions appear not to call Apple.
- **Risk metric (A6).** The server posts the stored receipt to Apple
  (`https://data.appattest.apple.com/v1/attestationData`, or `data-development.` for testing) with a
  signed token made from a developer key that has the DeviceCheck service switched on. Apple
  returns a new receipt that holds "the number of attested keys associated with a given device over
  the past 30 days". A high number may mean one device is serving many copies of the app. The
  receipt has a "not before" date and an expiry date, so it must be refreshed on a schedule to keep
  working. It is optional.
- **Keys die on reinstall (A1):** keys "don't survive app reinstallation, device migration, or
  restoration of a device from a backup". The app must start again with a new key. Apple asks to
  keep new keys rare because each one raises the risk metric.

## 4. The older two-bits API (`DCDevice`)

- **What it is (D1, A9).** The app calls `generateToken`. The server sends the token to Apple.
  Apple confirms the token and can read or set two yes/no values for that device. "The
  server-to-server APIs also let you verify that the token you receive comes from your app on an
  Apple device" (A9).
- **The narrow call that fits (D2).** `POST https://api.devicecheck.apple.com/v1/validate_device_token`
  (testing: `api.development.devicecheck.apple.com`) with the token, a transaction identifier and a
  timestamp. A 200 answer means the token is good. It touches no bits. Our side stores nothing.
- **What the server needs (D2).** An `Authorization: Bearer` token signed with ES256 from a
  developer key ("the same steps you use to create a provider authentication token for" push
  notifications). So: one private key file, its key identifier and the team identifier.
- **Limits.** The only limit on the page is the answer code "429 Too Many Requests". No number is
  given. Not stated on the pages read.
- **Single use (D3).** "You should treat the token ... as single-use. Although the token remains
  valid long enough for your server to retry a specific request". How long it stays valid is not
  stated. So a copied token can be replayed for an unknown time unless we store used tokens.
- **No per-device count.** The token is "ephemeral" (D3). Apple gives the server no stable device
  name, only the two bits and the month they last changed. So the server cannot count starts per
  device with this API. One real device can ask for as many tokens as it likes.
- **Mac.** API listing: macOS 10.15 (D1). Whether `DCDevice.isSupported` is true in a native Mac
  app is not stated on the pages read (D4 has no text).
- **Cost shape.** Every start, including every scripted one that sends something token-shaped,
  costs one call from our server to Apple. If Apple is slow or down, sign-in start is too.

## 5. Private Access Tokens and Cloudflare Turnstile

**Apple's Private Access Tokens (P1, P2).**

- They "prove when HTTP requests are coming from legitimate devices without disclosing someone's
  identity" (P1).
- "Private Access Tokens require iOS 16 or macOS Ventura on a device that has an Apple ID signed
  in" (P2). So they cover macOS 14, where App Attest does not.
- In a native app: "tokens are available if you use WebKit or URLSession"; "If you're using
  URLSession, you don't need to do anything explicitly" (P2). They only work while the app "is in
  the foreground" (P2).
- The server answers 401 with a `WWW-Authenticate: PrivateToken` challenge that names a token
  issuer, then checks the returned token with the issuer's public key (P1). The check itself needs
  no stored state on the pages read; "Tokens are meant to be one-time use only" (P2), and how the
  server enforces that is left to the server.
- The server must pick an issuer: "your existing CAPTCHA provider, your web hosting service, or
  your content delivery network" (P2). P1 lists only *demo* issuers from Cloudflare and Fastly.
- Apple's advice: treat it "as an optional way to trust a client" because older clients will not
  answer (P2).
- **Can our own server use Cloudflare's issuer directly, without Turnstile?** Not stated on the
  pages read. C8 says Cloudflare runs public issuers and that Turnstile uses the tokens "as a
  signal". C7 says "A PAT does not automatically solve a challenge". I found no Cloudflare page
  that offers a plain site a production issuer for its own 401 challenge.

**Cloudflare Turnstile.**

- **Native app:** "For native mobile applications, Turnstile does not run natively." The supported
  route is a web view that loads a page with the widget. It needs JavaScript on, access to
  `challenges.cloudflare.com`, and a steady User Agent (C4).
- **Native Mac app:** C4 is about mobile apps. A web view in a native Mac app is the same kind of
  component, so I expect the same route to work. That is my inference; a Mac app is not named on
  the page read.
- **Server check:** one POST to `https://challenges.cloudflare.com/turnstile/v0/siteverify` with a
  secret and the token. "Each token is valid for 300 seconds". A reused token fails, but
  "token-reuse detection is eventually consistent". The answer includes the hostname and an
  optional action label. Our side stores nothing (C6).
- **Cost:** free. "Up to 20 widgets", "10 hostnames per widget", "Unlimited challenges" (C5).
- **Private Access Tokens inside Turnstile:** used as one signal, not a pass (C7, C8).
- **Not found:** how often the widget shows a visible step inside an app's web view. Not stated on
  the pages read.

## 6. Can App Attest validation run on Cloudflare's runtime?

**The runtime.**

- Web Crypto there has ECDSA verify and key import for P-256, P-384 and P-521, and SHA-256 and
  SHA-384 hashing (C11). Apple's chain needs one odd pairing: the middle certificate has a P-384
  key and signs the leaf with SHA-256. C11 does not say whether that pairing works. Not stated.
- Node's own crypto module is now offered too: "All `node:crypto` APIs are fully supported in
  Workers" with a short list of exceptions that does not include certificates or ECDSA (C12). I did
  not test it.
- **CPU limit on the free plan: 10 ms per run** (C1, C2). "The average Worker uses approximately
  2.2 ms". Waiting on the network or the database does not count. There is "some built-in
  flexibility" for rare overruns (C2). Whether a full attestation check (two certificate
  signatures, CBOR, ASN.1) fits in 10 ms is **unknown until measured**. An assertion check is one
  P-256 signature and should be far lighter (my estimate, not measured).
- CBOR decoding needs a library; none is built in. Pure-JavaScript ones exist (below).

**Libraries.** Dates and licences are from the npm registry record of each package, which I
fetched. "Source read" means I downloaded the published files and searched them.

| Library | Licence | Latest release | What I opened | Fit |
|---|---|---|---|---|
| `@bradford-tech/supabase-integrity-attest` 0.9.1 | MIT | 2026-08-01 | Registry record, JSR page, GitHub page, all 11 published source files read | Built for edge runtimes. Uses only Web Crypto, plus `asn1js`, `cborg` and `@noble/curves` (for the P-384 with SHA-256 step). No Node-only imports in any source file. JSR lists Cloudflare Workers as "unknown". GitHub shows 1 star. No code for the macOS access-policy check or the iOS 27 extra fields in any source file. Its helpers store challenges in a table. |
| `node-app-attest` 2.2.0 | MIT | 2026-11-13 | Registry record, GitHub page, both source files read | Imports Node's `crypto` (`X509Certificate`, `createVerify`), needs Node 24. Has the iOS 27 extensions. No macOS access-policy check found. Might run with Cloudflare's Node layer (C12); not tested. |
| `appattest-checker-node` 1.0.3 | Apache-2.0 | 2024-10-13 | Registry record, two main source files read | Imports Node's `crypto` and `buffer`. Two years old. No iOS 27 extensions. |
| `@peculiar/x509` 3.1.0 | MIT | 2026-10-27 | Registry record only | General certificate library. A building block. That it runs on Web Crypto is from memory, not checked. |
| `pkijs` 4.0.1 | BSD-3-Clause | 2026-10-27 | Registry record only | General certificate library. A building block. That it runs on Web Crypto is from memory, not checked. |
| `cborg` 7.0.1 | Apache-2.0 | 2026-12-13 | Registry record only | CBOR, pure JavaScript. |
| `cbor-x` 1.6.9 | MIT | 2026-11-02 | Registry record only | CBOR, pure JavaScript. |
| `@levischuck/tiny-cbor` 0.4.2 | MIT | 2026-11-27 | Registry record only | CBOR, pure JavaScript, small. |
| `@noble/curves` 2.5.2 | MIT | 2026-12-22 | Registry record only | Pure-JavaScript curves, for the pairing Web Crypto may refuse. |
| `@simplewebauthn/server` 14.2.1 | MIT | 2026-12-15 | Registry record only | Passkeys, not App Attest. Shows the same parts (CBOR, ASN.1, certificates) are kept up for edge use. |

**Reading:** the parts exist and are kept up. No well-used library does the whole job on
Cloudflare with the macOS and iOS 27 checks. The one edge-ready library is young and little used.
So this is "write and own about one file of security code, checked against Apple's worked example
(A7)", not "install a package".

## 7. What an attacker can still do afterwards, in Apple's words

- "an attacker that modifies the device's operating system might bypass restrictions" (A6).
- "App Attest can't definitively pinpoint a device with a compromised operating system" and "No
  single policy can eliminate all fraud" (A9).
- "A compromised device could still pass attestations and act as a broker, by generating valid
  attestations on behalf of modified app instances running on other devices" (A10).
- The risk metric exists to spot "a single compromised device to serve assertions to many" (A6).
  It is a hint, not proof: "it isn't possible to detect fraudulent activity with absolute
  certainty" (A6).
- Replay: Apple's answer is the one-time challenge and the counter (A2).
- Device farms: not named on the App Attest pages read. P2 says the Private Access Token attester
  can "recognize if the client device ... may have been ... used as part of a farm of devices".
- A real device running the real app has no limit on assertions (A1). Someone who drives the real
  app (taps by script on a real phone) passes every check. What attestation adds is a stable key
  per install that the server can count against.

## 8. What it does not cover

- **A website sign-in.** A browser has no app to attest. Apple's pages do not address it.
- **Macs on macOS 14 to 26, and any device where `isSupported` is false.** Apple says the server
  "can no longer require assertions" there (A1).
- **The usual answer for the web** (that these are "usual" is from memory, not checked): a
  browser challenge such as Turnstile, checked on the server
  with one call and no stored state (C6), plus a rate limit at the network edge by address. On
  Cloudflare's free plan that edge limit is one rule, counted by IP address only, over 10 seconds,
  blocking for 10 seconds (C9).
- **The daily code-run allowance.** "Only requests that hit a Worker will count against your limits"
  (C1). A request that the function rejects has already been counted. So no check inside the
  function, App Attest included, protects the 100,000 runs a day. When the allowance is spent,
  Cloudflare returns error 1027 or bypasses the function, as configured (C2). It resets at midnight
  UTC.
- **Does an edge rule stop a request before it counts as a run?** C13: after a block the request
  "stops and does not reach later phases". Neither C13 nor C1 names functions in that order. A
  community answer (snippet only) says a blocked request never reaches the function and is not
  billed. Not confirmed on an official page.

## 9a. Extra: what Apple says about the one-time word in Sign in with Apple

This was not on the list. The design leans on it, so it is recorded here.

- The app sets a `nonce` on the sign-in request: "A string value to pass to the identity
  provider. You can verify this value with the identity token provided as part of a successful
  ASAuthorization response" (S1).
- The server must "Verify the `nonce` for the authentication" when it checks the identity token,
  along with the signature, the issuer, the audience and the expiry (S2).
- The word is there to "associate a client session with an ID token" (S3) and so the token cannot
  be "replayed to your app" (S2).
- Apple does not say who makes the word, how the server remembers it, or that it must be stored.
  Not stated on the pages read. A word that the server signs and does not store is my design, not
  Apple's text.
- "User interaction is required any time a new identity token is requested", and Apple may
  throttle frequent requests (S2). So a script cannot mint valid sign-in answers without a real
  Apple account and a person, or a driven device, each time.

## 9. Rough size of each route

Line counts are my estimates. Nothing was built.

| Route | App work | Server work | New stored tables | New secrets | Size | Why |
|---|---|---|---|---|---|---|
| App Attest | About 200 to 300 lines of Swift shared by both apps: save the key name, attest once, sign each start, retry rules, the "not supported" path. A capability on two App IDs. | About 400 to 600 lines plus tests: CBOR, certificates, 11 checks, counter, two environments, the Mac differences, the signed challenge. | 1 (key name, public key, counter, receipt, environment). 0 more if the challenge is signed, 1 more if stored. | 1 (the secret that signs challenges). 1 more Apple key only if the risk metric is used. | Large | Security code we own, two platforms, a second path for everyone who cannot attest. |
| Two-bits API, validate only | About 20 lines. | About 80 lines: sign an ES256 token, one call to Apple. | 0 (1 if used tokens are stored to stop replay). | 1 Apple key file, plus its key and team identifiers. | Small | One call each side. No per-device count. |
| Turnstile | Web: a few lines. Each app: a small web view that loads one page of ours and hands back the token, about 100 lines, shared. | About 30 lines: one call to Cloudflare. | 0 | 1 secret key (and a public site key). | Small to medium | The web view and its visible fallback are the only real work. |
| Paid plan | None | Change one number | 0 | 0 | Small | It is a setting and 5 dollars a month. |
| Sign-in start that writes nothing (see [the design note](sign-in-limit-a-design.md)) | None, or a few lines | About 60 to 100 lines changed: sign the one-time word, check the signature later, write only after Apple's answer is checked. | 0 new; one existing table is written later, not earlier. | 1 (the signing secret). | Small | Standard pattern. No new party involved. |

**Unknown until tried on a real device.**

- Whether `isSupported` is true in our native Mac app on macOS 27, for both a development build
  and a distributed build, and which signing route (Mac App Store, Developer ID) it needs.
- Whether a development Mac build gets a development or a production attestation.
- Which development marker really arrives: `appattestdevelop` or `appattestsandbox`.
- Whether iPhones on iOS 17 to 26 send the new `extensions` part at all, and what the server
  should accept when they do not.
- How long a full attestation check takes on Cloudflare's free plan against the 10 ms limit.
- Whether Cloudflare's Web Crypto accepts a P-384 key with SHA-256.
- For the two-bits API: whether it works in a native Mac app, how long a token stays valid, how
  slow Apple's answer is.
- For Turnstile in a web view: how often a reader sees a visible step, on iPad and on macOS 14.
