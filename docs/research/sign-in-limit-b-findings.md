# Findings: can Apple vouch for the app, and what would it cost? (researcher B)

*One of two independent passes on the same question (researcher B), kept as the record. It was not checked when written; the note to act on is [sign-in-limit-consolidated.md](sign-in-limit-consolidated.md).*

All pages read on 2026-12-23. "Fetched" means I downloaded the page and read its text. "Fetched through a summary tool" means a tool read the page and gave me a summary with quotes; I did not see the raw page. "Snippet" means I only saw a search result summary.
Apple's reference pages were read from their JSON form (`https://developer.apple.com/tutorials/data/documentation/<path>.json`), which holds the same text as the public page. The public address is given below.
Words in "quotes" are Apple's or Cloudflare's own. Lines marked "my reading" or "my design" are mine, not theirs.

## 1. App Attest: what it proves, the steps, what the server stores, the challenge

**What it proves.** The app makes a key inside the device's secure chip. Apple's servers sign a certificate saying the key "belongs to a valid instance of your app". The server can then check that later requests are signed by that key.
- "use Apple servers to certify that the key belongs to a valid instance of your app" and "ask Apple to attest to its origin on Apple hardware running an uncompromised version of your app". Source: https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity (fetched).
- WWDC26 session 201: the certificate chain "proves that the attested key was generated on genuine Apple hardware". Source: https://developer.apple.com/videos/play/wwdc2026/201/ (fetched, transcript read).
- It does not prove who the person is, and it does not prove a human is present. Not stated in those words; my reading of the pages above.

**Client steps** (same source, fetched):
1. Read `isSupported`. If false, "gracefully bypass the service".
2. `generateKey` once "for each user account on each device". Save the key identifier; there is "no way to get the identifier later".
3. Get "a unique, one-time challenge from your server", at least 16 bytes. Hash it. Call `attestKey`. This call goes to Apple's server.
4. Send the attestation and the key identifier to the server. On `serverUnavailable`, try again later with the same key. On any other error, throw the key away and make a new one.
5. For later requests: get a challenge, put it in the request data, hash, call `generateAssertion`, send the assertion and the data. WWDC26: assertions "are generated locally on the device and do not round-trip Apple servers".

**Server steps for an attestation** (https://developer.apple.com/documentation/devicecheck/validating-apps-that-connect-to-your-server, fetched):
1. Decode the CBOR object. It holds a certificate list (leaf and intermediate), a receipt, and authenticator data.
2. Check the certificate chain up to Apple's App Attest root certificate.
3. Hash the challenge. Append the hash to the authenticator data. Hash again. This is the nonce.
4. Read the certificate extension `1.2.840.113635.100.8.2` and check it equals the nonce.
5. On macOS only: read extension `1.2.840.113635.100.8.6` (the key's access policy) and check it equals one fixed value given on the page. "Attested keys on macOS should only be trusted for this exact hash value."
6. Hash the public key in the leaf certificate and check it equals the key identifier.
7. Hash the App ID (team ID, a period, bundle ID) and check it equals the first 32 bytes of the authenticator data. On macOS the "signing identifier" is used in place of the bundle ID.
8. Check the counter is 0.
9. Check the environment marker: `appattestdevelop` for development, or `appattest` plus seven zero bytes for production.
10. Check the credential ID equals the key identifier.
11. Check the "validation category" (how the app was signed: 2 TestFlight, 3 development, 4 App Store, 6 Developer ID, and so on) and the bundle version. WWDC26 says these two fields are appended "on iOS 27 and later". So devices on iOS 17 to 26 do not send them (my reading).

**Server steps for an assertion** (same page, fetched): hash the client data; append to the authenticator data and hash to get the nonce; check the signature with the stored public key; check the App ID hash; check the counter is greater than the stored one; "Verify that the embedded challenge in the client data matches the earlier challenge to the client"; check category and bundle version; store the new counter.

**What the server must store per device** (same page, fetched): the public key, linked to "the user for the specific device"; the counter; and the receipt if the risk number is wanted. "Be prepared to store multiple (key, receipt) pairs for each user." Keep development and production pairs apart.

**Is a server challenge required first?** Yes, by Apple's text. "Every time your app needs to communicate attestation data to your server, the app first asks the server for a unique, one-time challenge." And: "provide a randomized data value, and remember the value for use when verifying". (Same page, fetched.)

**Can the check happen before any database write?** Apple's text says the server must "remember" the challenge. Whether a signed, self-expiring challenge that the server does not store is acceptable is **not stated on the pages read**. See design.md for what I would do and what cover is lost.

**Certificate life (my own check).** I decoded the sample attestation on Apple's validation guide. The leaf certificate there is valid for 3 days (20 to 23 April 2026). The intermediate certificate there expires on 13 March 2030. So an attestation must be checked soon after it is made, and a checker needs a way to set the date for tests. Source: https://developer.apple.com/documentation/devicecheck/attestation-object-validation-guide (fetched; dates decoded by me from the sample).

**A mismatch between two Apple pages.** The development marker is `appattestdevelop` on the validation page and `appattestsandbox` on the "Preparing to use" page. Both fetched. I cannot tell which is right without a real device. The two open-source checkers I read both use `appattestdevelop`.

## 2. Where it works

| Where | What the pages say | Source |
| --- | --- | --- |
| iPhone and iPad | API from iOS 14. | https://developer.apple.com/documentation/devicecheck/dcappattestservice (fetched) |
| Mac, native app | Three statements that do not agree. See below. | |
| Simulator | Not stated on the pages read. From memory, not checked: `isSupported` is false there. | |
| App extensions | "Action, extensible SSO, and watchOS extensions are supported. All other extension types are not supported, even if the isSupported method property is true." | establishing-your-app-s-integrity (fetched) |
| `isSupported` false | "gracefully bypass the service". The server "can no longer require assertions" for that device. | same (fetched) |
| A small share of real devices | A forum thread title reports `isSupported == false` on about 0.23% of devices. | https://developer.apple.com/forums/thread/802590 (snippet only) |

**The Mac, in full.** I record all three and do not pick one silently.
1. The `isSupported` reference page still says: "If you read isSupported from an app running on a Mac device, the value is false. This includes Mac Catalyst apps, and iOS or iPadOS apps running on Apple silicon." Source: https://developer.apple.com/documentation/devicecheck/dcappattestservice/issupported (fetched). The page lists macOS 11.0 as the API's first version, which only means the symbol exists.
2. The server validation page has Mac-only steps (the access policy check, the signing identifier, category 6 for Developer ID). The `invalidKey` error page lists "The App Attest service cannot enforce the key access control policy on macOS." Sources: validating-apps page and https://developer.apple.com/documentation/devicecheck/dcerror-swift.struct/code/invalidkey (both fetched).
3. WWDC26 session 201 says: "App Attest is supported on all Apple platforms, including macOS 27 and higher, which was previously not supported." I confirmed this sentence in the page's transcript myself. Source: https://developer.apple.com/videos/play/wwdc2026/201/ (fetched).

My reading: App Attest works on a native Mac app from macOS 27 only, and the `isSupported` page is out of date. That reading is not confirmed by a real device. Either way, **a Mac below macOS 27 cannot attest**, and the Mac app's floor is macOS 14.

More on the Mac from Apple's forum:
- An Apple staff reply (June 2026): "on macOS 27, AppAttest is only supported for full Mac apps running in a user context, and not available in daemons, system extensions, and other non-app processes." The person asking was on an early macOS 27 test build. They said they had switched on a capability named `com.apple.developer.devicecheck.app-attest-opt-in`, and that `isSupported` was false from a system extension, a background service **and a sandboxed app in a user session**. The reply did not explain the last case. Source: https://developer.apple.com/forums/thread/836329 (fetched through a summary tool). I found no Apple reference page for that capability (two addresses I guessed gave 404).
- An unanswered post (October 2026): a development-signed native Mac app on macOS 27.0.1 **did get an attestation**, but it carried the **production** marker, and the development entitlement was missing from the signed app. So a native Mac app can attest on the released macOS 27; the development setup is the open part. Source: https://developer.apple.com/forums/thread/850096 (fetched through a summary tool; one person's report, no reply).
- Threads 831492 "AppAttest for MacOS27" and 831560 "macOS support?": snippet only (the forum refused my reads with "429 Too Many Requests").

**Development and production.** The entitlement `com.apple.developer.devicecheck.appattest-environment` takes `development` or `production`. With no entitlement, a development build uses Apple's sandbox servers. After TestFlight, App Store or enterprise distribution the app "ignores the entitlement you set and uses the production environment". The entitlement page lists iOS, iPadOS, tvOS and visionOS. It does not list macOS. Source: https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.devicecheck.appattest-environment (fetched). Keys and receipts from one environment cannot be used in the other (preparing page, fetched).

## 3. Apple's limits and advice

- Rate limit: "we generally recommend that your apps call this method fewer than 100 request per second across all installations of your apps. The rate limit threshold may fluctuate dynamically". This is about `attestKey` only. Source: https://developer.apple.com/documentation/devicecheck/preparing-to-use-the-app-attest-service (fetched).
- Roll out slowly: "gradually and uniformly ramping up no more than 10 million users per day per app". The warning is aimed at apps with "millions of daily active users". Same source.
- WWDC26: "Implement an exponential back-off scheme to avoid hitting global rate limits." "You should not hard-code retry logic in your app". Collect attestations "outside of user flows". (Fetched.)
- Risk number: the receipt inside the attestation can be sent to Apple's server (`https://data.appattest.apple.com/v1/attestationData`) with a signed token made from a developer key. Apple answers with a new receipt holding "the number of attested keys associated with a given device over the past 30 days". Source: https://developer.apple.com/documentation/devicecheck/assessing-fraud-risk (fetched). WWDC26: "Avoid using the fraud metric to block users from your app outright."
- Reinstall: keys "don't survive app reinstallation, device migration, or restoration of a device from a backup". The app must start again with a new key. (establishing page, fetched.) WWDC26: "Don't reject new keys outright".
- No limit on assertions: "There's no restriction on the number of assertions that you can make with a key."
- Price: no fee is stated on any page read.

## 4. The older two-bits API (`DCDevice`)

- What it gives: the app asks for a short-lived token. The server sends the token to Apple. Apple can store and return two yes/no values per device. Apple's overview adds: "The server-to-server APIs also let you verify that the token you receive comes from your app on an Apple device." Source: https://developer.apple.com/documentation/devicecheck (fetched).
- The call for this narrower need: `POST https://api.devicecheck.apple.com/v1/validate_device_token` with the token, a transaction ID and a timestamp. A 200 answer means the token is good. Source: https://developer.apple.com/documentation/devicecheck/accessing-and-modifying-per-device-data (fetched).
- What the server needs: a developer key with DeviceCheck switched on, used to sign a short token ("The authentication key must use the ES256 algorithm"). Same key type as for push notifications. Same source.
- Server state: none needed for the validate call. No challenge from our server is part of this API.
- Token reuse: "You should treat the token you receive in the completion block as single-use. Although the token remains valid long enough for your server to retry a specific request if necessary". How long a token stays valid, and whether Apple refuses a second use, is **not stated on the pages read**. Source: https://developer.apple.com/documentation/devicecheck/dcdevice/generatetoken(completionhandler:) (fetched).
- Limits: answer code `429 Too Many Requests` exists. The size of the limit is not stated.
- Where it works: the page lists iOS 11 and macOS 10.15. The page has no sentence about `isSupported` on a Mac. An older forum thread reports it false on a Mac with a T2 chip. Source: https://developer.apple.com/forums/thread/682488 (snippet only). So the Mac is unknown until tried.
- Is it a cheaper fit? Cheaper to build, yes. Weaker, yes: there is no per-install key, so the server cannot count or slow one device, and one real device with a changed app could mint tokens for a script (my reading; Apple's pages do not discuss this for `DCDevice`).

## 5. Private Access Tokens and Cloudflare Turnstile

**Private Access Tokens (Apple).**
- What they are: the server answers with a challenge header (`WWW-Authenticate: PrivateToken ...`). The device asks Apple's service to vouch for it, gets a signed token from a "token issuer", and sends it back. The server checks the token "using that issuer's public key". Source: https://developer.apple.com/news/?id=huqjyh7k (fetched).
- Where: "Private Access Tokens require iOS 16 or macOS Ventura on a device that has an Apple ID signed in." In an app: "URLSession will automatically respond to challenges", only while the app is in the foreground. Safari does it too. Source: https://developer.apple.com/videos/play/wwdc2022/10077/ (fetched, transcript read).
- What it proves: a real Apple device with an account in good standing. It does not prove the request comes from our app (my reading). The vouching service "can also perform rate-limiting, to recognize if the client device is following normal patterns, or may have been compromised or used as part of a farm of devices" (same transcript).
- Replay: "You can prevent replay attacks either by remembering what tokens were sent previously, or requiring that tokens sign a unique value sent in your challenge." (Same transcript.) The second way needs no stored state.
- The catch: we need an issuer. Apple's 2022 post names test issuers from Cloudflare and Fastly. I checked on 2026-12-23. Fastly's demo issuer answers at the address in Apple's post. Cloudflare's demo issuer gave error 522 at the address in Apple's post and answered only at the newer standard path (`/.well-known/private-token-issuer-directory`). An address I guessed for a main Cloudflare issuer (`pat-issuer.cloudflare.com`) answered 403; that is a guess of mine, not a documented address. I found no page that offers a production issuer to a small site. An Apple forum answer says Apple has no documentation of its own for this. Source: https://developer.apple.com/forums/thread/806866 (snippet only).
- Cloudflare's own use: a token only reduces the steps on Cloudflare's challenge page. "A PAT does not automatically solve a challenge or let a visitor bypass the Challenge Page." Source: https://developers.cloudflare.com/cloudflare-challenges/reference/private-access-tokens/ (fetched). So Cloudflare does not hand us a token we can check ourselves.

**Cloudflare Turnstile.**
- Free plan: price "Free", "Unlimited challenges (traffic or verification requests): Yes", up to 20 widgets, 10 hostnames per widget. Source: https://developers.cloudflare.com/turnstile/plans/ (fetched).
- Server check: one call to `https://challenges.cloudflare.com/turnstile/v0/siteverify` with a secret. "Each token is valid for 300 seconds". "Tokens are intended for single use". Cloudflare keeps the used-token record, with a stated aim "to reject at least 99% of repeat validation requests received five seconds or more after the first". So we store nothing. Source: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ (fetched).
- Native apps: "For native mobile applications, Turnstile does not run natively. Instead, you use a WebView". The page shows iOS `WKWebView` and Android. It does not mention macOS. Source: https://developers.cloudflare.com/turnstile/get-started/mobile-implementation/ (fetched).
- What it proves: that a browser passed Cloudflare's bot check. It does not prove our app or a real device (my reading).

**Two more Cloudflare tools that came up.**
- Edge rate limiting rule: the free plan has 1 rule, counted by IP address, over 10 seconds, blocking for 10 seconds. Counting happens at Cloudflare, not in our database. Source: https://developers.cloudflare.com/waf/rate-limiting-rules/ (fetched). Whether a request blocked this way still counts as one of our 100,000 daily code runs is not stated on the pages read. Community posts say it does not (snippet only: https://community.cloudflare.com/t/will-i-be-charged-for-requests-intercepted-by-waf/751142).
- Rate limit binding inside the code: approximate, per Cloudflare location, key can be any string. Source: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ (fetched). The Pages Functions bindings page does not list it (https://developers.cloudflare.com/pages/functions/bindings/, fetched). Plan availability is not stated on the page read. Each check still costs a code run.

## 6. Can the check run in the Cloudflare Workers runtime?

**The runtime.**
- Web Crypto there supports ECDSA with "P-256, P-384, and P-521" and SHA-256 digests. Source: https://developers.cloudflare.com/workers/runtime-apis/web-crypto/ (fetched). The App Attest chain needs both P-256 and P-384 (seen in the library sources below).
- Node's crypto module: "All `node:crypto` APIs are fully supported in Workers with the following exceptions", and certificate parsing is not among the exceptions. It is on by default for compatibility dates of 2026-08-04 or later; before that it needs the `nodejs_compat` flag. Source: https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/ (fetched). So a Node-style library may run there; nobody I read says they tried it.
- **CPU limit on the free plan: 10 ms per request.** The same page says auth-heavy work "typically use 10-20 ms". Over the limit, the reader gets error 1102. Source: https://developers.cloudflare.com/workers/platform/limits/ (fetched).
- CBOR and X.509 parsing are not built in. They need a library or hand-written code.

**Libraries.** I opened the registry record and the source of the first three. For the building blocks I read only the registry record.

| Library | Licence | Latest release | Node-only APIs? | Notes from reading the source |
| --- | --- | --- | --- | --- |
| `@bradford-tech/supabase-integrity-attest` 0.9.1 | MIT | 2026-08-01. A release request for 0.9.2 has sat open since 2026-08-21; the December activity is automated dependency updates. | No. Uses `crypto.subtle`, plus `asn1js`, `cborg`, `@noble/curves`. | Built for Deno and Supabase. Not stated to work on Workers. Converts the signature format. Checks certificate dates, with a date override for tests. Does **not** check the Mac access policy or the new category and version fields. 1 star. Its README measures attestation at about 6.1 ms and an assertion at about 0.1 ms on a fast laptop. |
| `node-app-attest` 2.2.0 | MIT | 2026-11-13 | Yes: Node `crypto`, `X509Certificate`, `Buffer`. Asks for Node 24. | Would need Cloudflare's Node compatibility layer; not stated to work on Workers. Checks the new category and version fields. Does **not** check the Mac access policy. I saw no certificate date check. 49 stars. |
| `appattest-checker-node` 1.0.3 | Apache-2.0 | 2024-10-13 | Yes (Node, `@peculiar/x509`, `cbor`). | Not updated for the 2026 changes. Registry record read; source not opened. |
| Building blocks: `@peculiar/x509` 3.1.0 (MIT, 2026-10-27), `pkijs` 4.0.1 (BSD-3-Clause, 2026-10-27), `cborg` 7.0.1 (Apache-2.0, 2026-12-13), `cbor-x` 1.6.9 (MIT, 2026-11-02), `@peculiar/asn1-apple` 3.2.0 (MIT, 2026-12-22) | | | | Registry records only. The first library's README says `pkijs` and `@peculiar/x509` failed to load in its edge runtime; that is its claim, not checked. |

Sources: https://registry.npmjs.org (records fetched), https://github.com/bradford-tech/supabase-integrity-attest and https://github.com/uebelack/node-app-attest (source files fetched).

- One forum thread describes assertion checks failing on iOS 27 for a server on Cloudflare Workers. Source: https://developer.apple.com/forums/thread/852281 (snippet only; cause not known to me).
- One link to measure. In Apple's chain the leaf certificate is signed by a P-384 key using SHA-256. Both libraries carry a workaround for that link because another runtime (Deno) got it wrong; the first one checks it in plain JavaScript, and its 6.1 ms figure includes that. Whether Workers checks this link natively and faster is unknown until tried.
- Bottom line: it can run there. No library I found is both tested on Workers and up to date with the Mac and iOS 27 changes. Whether a full attestation check fits in 10 ms of CPU on the free plan is unknown until measured.

## 7. What an attacker can still do afterwards

- Changed operating system: "an attacker that modifies the device's operating system might bypass restrictions. Although modifying the operating system is difficult and an unlikely source of widespread fraud, you might need to guard against an attack that uses a single compromised device to serve assertions to many subscribers." (assessing-fraud-risk, fetched.)
- "App Attest can't definitively pinpoint a device with a compromised operating system." "No single policy can eliminate all fraud." (DeviceCheck overview, fetched.)
- Replay: Apple's cover is the one-time challenge ("This makes it harder for an attacker to implement a replay attack"), the counter that must rise, and refusing a public key already linked to another user. (validating page, fetched.)
- Real devices used in bulk ("device farm"): not discussed in those words on the App Attest pages read. The only tool offered is the 30-day key count per device. My reading: a script that drives the real app on a real device passes every check. A per-key limit on our side slows one key, but not the making of new keys. Apple's stated limit on new keys is for the whole app (about 100 a second), not per device. By the one measure I have (0.7 to 1.1 seconds per call, from a library README), a tampered real device could make a new key about once a second, which is about 86,000 a day. So a limit on new-key registrations, or the 30-day key count, is also needed.
- The unattested door: on devices without support the server "can no longer require assertions". My reading: any door left open for those devices (the website, Macs below macOS 27, old app builds, the small share of devices where the check is false) is the door a script will use.

## 8. What it does not cover

- A website has no app to attest. App Attest is an app-only API (all pages above).
- A Mac on macOS 14 to 26 (section 2).
- The Simulator and most app extensions.
- The usual answer on the web is a bot check such as Turnstile (free, unlimited, we store nothing; section 5), often with a rate limit by IP at the edge. Safari can also answer a Private Access Token challenge, but other browsers cannot.
- The 100,000 daily code runs. Every refused request still runs our code once. 100,000 a day is about 1.2 requests a second. A script sending 2 a second uses the whole day's allowance in about 14 hours, attested lane or not (my arithmetic). When it runs out, Cloudflare returns error 1027 or skips the code, by route setting (limits page, fetched).

## 9. Rough size of each route

Sizes are my estimates. Nothing here was built.

| Route | App work | Server work | New tables | New secrets | Size | Unknown until tried |
| --- | --- | --- | --- | --- | --- | --- |
| App Attest | About 200 to 300 lines shared by both apps: keep the key ID, attest once, sign each sign-in start, fall back when unsupported, start again when the key is lost. A capability on each target. | About 400 to 600 lines hand-written with tests against Apple's sample, or about 150 lines around a library that needs patching. | 1 (key ID, public key, counter, a per-key window) | 1 signing secret for the challenge. Team and bundle IDs are settings, not secrets. | Medium on the app. Medium to large on the server, because the format is binary and has changed twice in 2026. | CPU time on the free plan. The Mac development setup. Which marker a development build sends. The iOS 27 fields on older systems. |
| Two-bits token check | About 30 lines. | About 100 lines: sign a short token, call Apple. | 0 | 1 developer key (plus its ID and the team ID) | Small | Mac support. Token life and reuse. Apple's 429 limit. |
| Turnstile | Web: a widget. Native: a web view sheet and a message bridge, about 150 lines per platform. | About 50 lines. | 0 | 1 | Small on the web. Medium in the native apps, with a cost to the reader's experience. | Whether the web view route works in a Mac app (not on Cloudflare's page). |
| Private Access Tokens | Near zero in the apps. | About 200 to 300 lines: build the challenge, check an RSA blind signature, fetch the issuer's key. | 0 | 0 | Medium, but blocked on finding an issuer. | Whether any production issuer may be used. |
| Paid plan | 0 | Change one number. | 0 | 0 | Small | The bill under attack. |

**Paid plan numbers.** $5 a month minimum. Code runs: 10 million a month included, then $0.30 per million, no daily cap. CPU: up to 5 minutes per request. D1: 50 million rows written a month included, then $1.00 per million. Sources: https://developers.cloudflare.com/workers/platform/pricing/ and https://developers.cloudflare.com/d1/platform/pricing/ (both fetched). The spending limit "covers requests and CPU time"; "Durable Objects, Workers KV, R2, and other products have separate charges. A Workers spending limit does not apply to those charges." D1 is not named in that sentence; my reading is that D1 write charges sit outside the limit. Source: https://developers.cloudflare.com/workers/platform/spend-management/ (fetched).
