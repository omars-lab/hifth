# What replaces the invite code when sign-in opens to everyone? (checker's note)

This is the one note to act on. It was built from two independent searches of the same question, then checked: the sources behind the claims the recommendation rests on were opened again.
The two searches are kept as the record it was built from: researcher A's [design note](sign-in-limit-a-design.md) and [raw findings](sign-in-limit-a-findings.md), and researcher B's [design note](sign-in-limit-b-design.md) and [raw findings](sign-in-limit-b-findings.md).
The question is item ⑰ of the [sign-in design note](../design/sign-in.md). The choice it leaves for the owner is drawn on [the options page](../design/sign-in-limit.md). No app or server code was changed.

*How this research was run:* the two researchers wrote to a scratch folder, not each to a branch and a pull request of their own, because a full test run was using the laptop at the time. Neither read the other's files.

*Four corrections made after the checker finished, 2026-12-23, by the session that asked for the research:*

1. The checker named a project command as able to say whether Cloudflare's free limit rule is on. It cannot: no script in the project read Cloudflare's limit rules that day. The project's records say adding the rule is the owner's step after sign-in is switched on, and do not say it was added. It was not looked at live. (Later on 2026-12-23 a read-only look was added to the site setup script and run once; Cloudflare refused the saved key for that read, so the answer is still not known.)
2. The burst test in the order of steps is the owner's to run, or it stays under "not confirmed". The agent does not send bursts at the live site.
3. The limit per Apple account and the variant with no server secret are the checker's own proposals. Nobody reviewed them. They are marked as proposals below.
4. What the server writes today when a sign-in starts was read from the code by the same session. It is now the last section of this note.

Written 2026-12-23 by the checker, from researcher A's and researcher B's notes and from the pages themselves.
Nothing was built, measured or changed.

How each finding is marked:

- **read** = I downloaded the page today and read its text myself.
- **summary tool** = a tool read the page and quoted it to me. I did not see the raw page.
- **researcher only** = one or both researchers read it. I did not reopen it.
- **snippet** = a search result line only. Nobody read the page.
- **code** = I read the project's own code (read only).
- **my reasoning** = no page says it. It is an argument, not a fact.

Words used below, each explained once:

- **App Attest**: Apple's service that lets a server check a request comes from the real app on a real Apple device.
- **Turnstile**: Cloudflare's free "are you a person" check. It runs as a script in a web page.
- **Web view**: a small browser window shown inside an app.
- **Code run**: one time Cloudflare runs our server code for a request. The free plan allows 100,000 a day, shared by every project on the account.
- **Edge rule**: a limit Cloudflare applies itself, before a request reaches our code.
- **The word**: the one-time value the server hands the app at the start of a sign-in, which Apple signs into its answer.

## 1. Short version

1. **Do this:** make the start of a sign-in write nothing. Write only after Apple's signed answer is checked. Add a small limit per Apple account. Then remove the shared limit of 60. The apps do not change.
2. **What it fixes:** one person asking every ten seconds can no longer keep readers out.
3. **What it does not fix:** the 100,000 daily code runs. Nothing inside the server code can protect those, today or after. When they run out, everything that runs code stops until midnight UTC, sign-out and "delete my account" included. Cloudflare's free edge rule only slows a flood on the addresses it names. Only the 5 dollar plan gives real room: there a flood becomes a small bill, not an outage. Opening sign-in does not make this worse.
4. **Do not build App Attest now.** It cannot cover a Mac below macOS 27 or a website, so it cannot be the gate. Keep the 5 dollar plan as a switch for when traffic or a flood needs it.
5. **Confirm first:** is Cloudflare's free limit rule switched on, which addresses does it cover, and does a blocked burst stay off the count of code runs? The answer decides whether the free plan is enough on the day sign-in opens, or whether to pay from that day.

## 2. Where the two agree

| # | The claim | Source | Did I reopen it? | Does it hold? |
|---|---|---|---|---|
| 1 | App Attest proves the request comes from the real app on a real Apple device. It does not prove who the person is. | Apple, "Establishing your app's integrity" | read | Yes. "certify that the key belongs to a valid instance of your app". |
| 2 | A native Mac app can use it only from macOS 27. | Apple's 2026 talk (session 201) | read | Yes, as Apple's statement: "App Attest is supported on all Apple platforms, including macOS 27 and higher, which was previously not supported." The talk adds it "may not be available for use through all app types". |
| 3 | Apple's own reference page for `isSupported` disagrees. | Apple, `isSupported` | read | Yes. It still says today: "If you read isSupported from an app running on a Mac device, the value is false. This includes Mac Catalyst apps, and iOS or iPadOS apps running on Apple silicon." The page has not been updated. |
| 4 | Apple's server page already has Mac-only steps. | Apple, "Validating apps that connect to your server" | read | Yes. It has a macOS access-policy check and says the Mac uses the signing identifier. This backs the talk, not the `isSupported` page. |
| 5 | On a device without support, the proof cannot be demanded. | Apple, "Establishing your app's integrity" | read | The sentence is there. Both researchers lean on it a little too hard. See section 3, point 1. |
| 6 | The app must ask the server for a one-time challenge before each proof. Apple says to "remember the value". | Apple, "Validating apps..." | read | Yes. "Every time your app needs to communicate attestation data to your server, the app first asks the server for a unique, one-time challenge." And: "provide a randomized data value, and remember the value for use when verifying". |
| 7 | Whether a signed challenge that the server does not store is acceptable. | Same page | read | Not stated on the pages read. Apple says "remember" and does not say how. |
| 8 | Two Apple pages name the development marker differently. | Apple, "Validating apps..." and "Preparing to use the App Attest service" | read (both) | Yes. One says `appattestdevelop`, the other `appattestsandbox`. |
| 9 | Keys are lost on reinstall, device move or restore. No limit on signed requests per key. About 100 new-key calls a second across the whole app. | Apple, "Establishing..." and "Preparing..." | read | Yes, all three. |
| 10 | Sign in with Apple: the server must check the one-time word inside Apple's answer. No Apple page says to store it at the start. | Apple, five pages (see section 8) | read | Yes. See section 3, point 2, and section 6. Only A read these pages; B assumed it. |
| 11 | A request that our code refuses still counts as one of the 100,000 daily code runs. | Cloudflare, Workers pricing | read | Yes. "Only requests that hit a Worker will count against your limits and your bill." The Pages page adds that the 100,000 are shared by every project on the same Cloudflare account. |
| 12 | Free plan: 10 ms of processor time per request. | Cloudflare, Workers pricing and limits | read | Yes. Waiting on the network or the database does not count. Cloudflare adds: "Heavier workloads that handle authentication, server-side rendering, or parse large payloads typically use 10-20 ms", and there is "some built-in flexibility" for rare overruns. |
| 13 | Paid plan: 5 dollars a month, 10 million code runs a month then 0.30 dollars a million, 50 million database rows written a month then 1 dollar a million. | Cloudflare, Workers pricing and D1 pricing | read | Yes. No daily cap on the paid plan. |
| 14 | Turnstile is free with unlimited checks. The server check is one call and we store nothing. | Cloudflare, Turnstile plans and server-side validation | read | Yes. "Unlimited challenges (traffic or verification requests): Yes". A token lasts 300 seconds. |
| 15 | Turnstile does not run natively in an app. It needs a web view. | Cloudflare, Turnstile mobile implementation | read | Yes. "For native mobile applications, Turnstile does not run natively. Instead, you use a WebView". The page shows iPhone and Android. It does not name the Mac. |
| 16 | The free edge rule: one rule, counted by IP address, over 10 seconds, blocking for 10 seconds. | Cloudflare, rate limiting rules | read | Yes. One more limit neither stated: on the free plan the rule can pick requests only by path (and "verified bot"). |
| 17 | No ready-made library does the whole App Attest check on Cloudflare with the Mac and iOS 27 parts. | npm records and library source | researcher only | Not reopened. Two independent reads agree, which is fair evidence. |
| 18 | The shared pick: make the start write nothing; App Attest not now; the paid plan in reserve; Turnstile on the website's sign-in page later. | Both designs | n/a | Holds, with the additions in section 6. |

## 3. Where they disagree, and which side the source supports

**1. How strong is Apple's "cannot require" sentence? (Both use it the same way; I disagree with both a little.)**
Apple's sentence: "You change the behavior of both your app, as the example above shows, and your server — which can no longer require assertions — when you find that the device doesn't support the service."
The 2026 talk says something softer: "You should decide if the user should be allowed to proceed to use your app functions when App Attest is not supported." (read)
So Apple does not forbid turning such a device away. The open door comes from this app's own choices: it supports Macs on macOS 14 to 26, and later a website. Those readers cannot show the proof. A script only has to say "I am one of those".
What follows: "scripts cannot start sign-ins at all" is on offer only if every Mac below macOS 27 and every browser is turned away. The researchers' conclusion holds. The reason is the app's floor, not an Apple rule.

**2. Is the Mac "unknown until tried" (B) or "yes on paper, mixed reports" (A)?**
The sources support B's more careful wording.
- An Apple engineer's forum reply (June 2026, summary tool): "on macOS 27, AppAttest is only supported for full Mac apps running in a user context, and not available in daemons, system extensions, and other non-app processes." The person asking was on an early test build. They said the check was false even in a sandboxed app, and the reply did not explain that.
- One unanswered post (October 2026, summary tool): a development-signed native Mac app on macOS 27.0.1 did get an answer from Apple, but it carried the production marker, and the development setting was missing from the signed app.
- A's line that the check was true on macOS 27.2.1 "with keys failing after a reboot" came from a search summary with no thread named. I could not find it. Treat it as not confirmed.

**3. Does Turnstile work in a web view inside the Mac app?**
A expects yes (A's own inference). B says it is not on Cloudflare's page. The page supports B: it names only mobile apps. Nobody tried it.
The project's own record matters more here: on 2026-11-18 a web view in front of Apple's sheet was already set aside, because it "would put a second screen in front of Apple's sheet" ([the issue record on the sign-in limit](../issues/sign-in-limit-not-the-person-check.md)). Both researchers' fallback plans reopen that choice without knowing it.

**4. How big is Turnstile inside the apps?**
A: small to medium, about 100 shared lines. B: medium, about 150 lines per platform, with a worse experience. No source settles an estimate. B's is the safer one to plan with.

**5. If the main pick fails, what then?**
A: Turnstile as the gate for everyone, the paid plan for room, App Attest later. B: App Attest for iPhone and iPad, Turnstile for the website and the Mac, the paid plan if the 10 ms limit bites.
This no longer needs settling. The code facts show the main pick fits (section 6). If it ever did fail, A's fallback is the smaller build and covers every reader; B's is the larger one and still leaves the website lane open to a script.

**6. Should the shared limit of 60 stay as "a loose backstop" (B) or go (A)?**
It should go. Today it is counted with a database write at the start. Keeping it keeps a write before proof, which is the hole itself. After the change it protects nothing at the start. (my reasoning, from the code facts)

**7. Are database charges inside Cloudflare's spending limit?**
A did not check. B read it as "outside". The source supports B, and more firmly than B put it. Cloudflare's billing page (read): spending limits exist "for Workers and Durable Objects" only; "Support for more products is coming soon"; "A limit does not guarantee a maximum invoice amount." The database is not on the list. See section 5, the paid plan.

**8. Small differences in arithmetic.**
B assumed 5 written rows per start. The code gives 3 to 5: one counter row, one word row, the same word row deleted later, and up to one more each time because the word table's key is an index and Cloudflare counts an index as a written row. So B's 5 may stand, and B's "5.30 dollars per million scripted starts" on the paid plan is 3.30 to 5.30 dollars. A's "ten times larger" and B's "about twenty times" for the paid plan's room are both rough; B shows the sums. None of this changes the pick.

## 4. What only one found

| Who | The finding | Could I confirm it? |
|---|---|---|
| A | Apple's pages on the one-time word in Sign in with Apple. | Yes, read. This is the base of the shared pick, and only A sourced it. |
| A | Apple says "User interaction is required any time a new identity token is requested", and asking too often "can result in your request failing due to throttling". | Yes, read. The size of the throttle is not stated. |
| A | Two Apple pages disagree on which app extensions can use App Attest. | Yes, read. It does not matter for this app. |
| A | `isSupported` true on macOS 27.2.1 with keys failing after a reboot. | Not confirmed. A had no thread for it. It is not in the two threads I opened, and I did not search further. |
| B | The Apple engineer's reply about "full Mac apps running in a user context". | Yes, through the summary tool. B's six saved forum files are all the same "Security Verification" block page, so they are not copies of the threads. |
| B | A Mac app may need an extra opt-in capability for App Attest. | Partly. The person asking in that thread names it. B tried two guessed addresses for a reference page and got nothing. I did not look for one. |
| B | About 0.23% of real devices report no support. | No. Snippet only. |
| B | The sample certificate in Apple's guide is valid for 3 days. | Not reopened. |
| B | One library measures a first-time check at about 6 ms and an everyday check at about 0.1 ms on a laptop. | Not reopened. A laptop is not Cloudflare. |
| B | One tampered real device could register about 86,000 new keys a day, so new keys need their own shared cap. | No. It is B's arithmetic from one library's timing. |
| B | Cloudflare's "auth work typically uses 10-20 ms" line. | Yes, read. It matters: the free limit is 10 ms. |
| B | Do not send the reader's address (`remoteip`) with a Turnstile check. | Yes, read. The field is optional. |
| B | "I read no page on what Turnstile's script collects." | I found the page. See section 5, Turnstile. |
| B | The in-code rate limiter is not listed for Pages Functions. | Yes, read: the Pages bindings page does not mention it. It would cost a code run per check anyway. |

**What neither found (checker's additions):**

- **A blocked request does not count as a code run, by Cloudflare's own metrics page** (read): "Invocations: All invocations of your Worker. Requests blocked by WAF or other security features do not count." Both researchers had only a community post. This is an official page, but it defines a dashboard number, not the bill. It is one step from the billing claim. A burst test settles it (section 7).
- **The edge rule on our own domain probably does not cover the site's `pages.dev` address** (read, by inference). Cloudflare's page says this about a different check, its Browser Integrity Check: a rule in your own domain "only affects your zone. It does not affect the check on the `pages.dev` zone." I assume the same holds for a limit rule. Cloudflare also suggests redirecting the `pages.dev` address to the custom domain. If the assumption is right, a script could call the `pages.dev` address and skip the rule.
- **Ten addresses on the site run code, and the edge rule is written to name one of them** (code, and the project's issue record; whether the rule is switched on was not checked). A script can spend the daily code runs on any of the other nine at any speed. On the covered address, one caller still gets about one ask every ten seconds, about 8,640 a day, so about a dozen callers spend the allowance there too. The free rule slows a flood; it does not make the allowance safe. This is true today.
- **When the day's database writes run out, every database query fails, not only writes** (read): "you will not be able to run queries against D1". So readers who are already signed in are hit too, until midnight UTC.
- **Database writes are counted per row, not per statement, and a delete counts** (read). An index adds one more written row.
- **When the daily code runs run out, Cloudflare either shows an error page or skips our code, by a setting, until midnight UTC** (read). Both researchers had this. What neither said: it stops sign-out, "delete my account" and Apple's notices as well, which is wider than today's sign-in lock-out. That is true today too. (my reasoning, from the code)
- **The project already uses Turnstile on the website's "tell me when it's out" form** (the project's own issue record). So Turnstile on a web sign-in page is not a new privacy decision. Turnstile inside the apps would be.
- **The apps pass the word through as plain text of any length up to 256 characters** (code). So a longer, signed word needs no app change.
- **The server pins the signature method to one kind and keeps Apple's key list for ten minutes, refetching at most once every 30 seconds, in each running copy of the code, when a note names an unknown key** (code, and the library's own file). So junk notes cannot make the server call Apple on every request.

## 5. The options side by side

| | What changes for a reader signing in | What it buys | Cost to build and run | What it commits to | What it leaves open |
|---|---|---|---|---|---|
| **Write nothing at start** | Nothing they can see. | The cheap lock-out is gone, on every device and on a future website. No write happens before Apple's answer is checked. | Small server change, no app change, 0 dollars. Possibly one new server secret. | A limit per Apple account. Keeping "good only once" as a record written after proof. | The 100,000 daily code runs. A person looping real sign-ins with their own Apple account (held by the per-account limit). |
| **App Attest** | Nothing visible on iPhone and iPad; about a second of waiting on an install's first run (B's figure, not measured). Mac below macOS 27 and the website get nothing. | A script with no real device cannot use that lane. Each install can be slowed alone. | The largest build: about 200 to 300 lines in the apps and 400 to 600 on the server (both researchers' estimates). 0 dollars. The first-time check may not fit 10 ms on the free plan. | Owning security code for a format Apple changed twice in 2026. A second lane, for ever, for readers who cannot prove. A stored key per install before sign-in, which the owner must square with "store nothing about who asks". | The second lane is the script's lane. The Mac is unproven. Code runs (each sign-in start becomes two runs). |
| **Turnstile** | On a website: usually nothing, sometimes a tick box. In the apps: a web view before Apple's sheet, which the project set aside on 2026-11-18. | One gate that works for a browser. We store nothing. | Web: a few lines and one server call. Apps: about 100 to 150 lines per platform. 0 dollars. | Cloudflare's script running on the sign-in screen. Naming Cloudflare's Turnstile privacy page in our own privacy text if the invisible mode is used. | It proves a browser passed a bot check, not our app. A token can be reused for a few seconds (Cloudflare aims to refuse 99% of repeats after five seconds). Code runs. The Mac web view is untried. |
| **The paid plan** | Nothing. | The only option that gives room on code runs: 10 million a month, no daily stop. Up to 5 minutes of processor time per request. | 5 dollars a month, then 0.30 dollars per million runs and 1 dollar per million written rows. No build. | Watching a bill. A flood becomes money, not an outage. | The shared limit is still shared; a script fills a bigger one with about 2 requests a second (B's sum). The spending limit covers code runs and processor time only, not the database, and "is not an exact maximum bill". |
| **A mix (recommended)** | Nothing they can see. | Lock-out gone now; a flood on the sign-in addresses slowed at Cloudflare's edge for free; a paid switch ready; a bot check on the web page when there is one. | Small. 0 dollars until the switch is flipped. | The edge rule counts by IP address at Cloudflare. We still store nothing. | Until the paid switch is flipped, a script can still spend the daily code runs, through the addresses the rule does not name or from about a dozen callers. That stops every server feature until midnight UTC. |

**More on Turnstile and the privacy promise.** Cloudflare's Turnstile privacy page (read) says it processes "client-side signals ... such as client IP address, TLS Fingerprint, User-Agent Header and Sitekey and associated origin". Its docs say it runs "small non-interactive JavaScript challenges to gather signals about the visitor or browser environment" and "does not access, store, or transmit user communications, form entries, or other page inputs". Cloudflare acts for the site when it blocks bots, and for itself when it uses the same signals "to improve Turnstile". How long it keeps them is not stated on the pages read. So: our server would still store nothing, but Cloudflare would see more than it sees as the site's host today, and would use it for its own product.

**More on the paid plan and a spending cap.** A Workers spending limit stops new code runs once reached, and "Requests rejected by the spending limit are not billed". Database charges are not counted toward it and have no limit of their own. But the database is written only by our code, so once the code is stopped the writes stop too (my reasoning). Under the recommended change a script cannot cause writes at all, so the database bill is not the worry; the code-run bill is, and that one can be capped, loosely.

## 6. Recommendation

**Pick the mix: write nothing at start, a limit per Apple account, the free edge rule, the paid plan as a switch. No App Attest now.**

### The pick, tested against the code

*The limit per Apple account, where its count is kept, and the variant at the end of this section are the checker's own proposals. No researcher proposed them and nobody reviewed them. Treat them as a starting point for the build, not as findings.*

```mermaid
flowchart TD
  S[App asks for a word] --> W[Server hands back a word it can recognise later<br/>no database call]
  W --> A[Apple's sheet]
  A --> I[App sends the word and Apple's answer]
  I --> C1{Word genuine and in date?}
  C1 -- no --> R[Refuse, nothing written]
  C1 -- yes --> C2{Apple's signature, app, expiry, word match?}
  C2 -- no --> R
  C2 -- yes --> C3{This Apple account under its limit?}
  C3 -- no --> R
  C3 -- yes --> U[Record the word as used<br/>an insert that can succeed only once]
  U -- already there --> R
  U -- inserted --> D[(Account, session: as today)]
```

- **Does Apple require the word to be stored at the start? No.** Apple's pages say the server must "Verify the `nonce` for the authentication", and that the word is "for associating a client session with the identity token. This value mitigates replay attacks". No page read says who makes it or that it is stored. (read)
- **The order must change.** Today the server deletes the stored word first and checks Apple's answer second (code). The new order is the one drawn above. Any order that writes before the second check brings the hole back.
- **How "good only once" is kept.** By the "record the word as used" step, after proof. The word's hash is the row's key, so of two sign-ins racing with the same word only one insert wins. That is the same guard today's delete gives. Used rows can be cleared once the word's ten minutes are over.
- **What "good only once" protects.** It stops a captured word-and-answer pair from being sent a second time to get a second session. It does not protect any allowance.
- **What a replayed pair costs.** One code run, one signature check, one or two database reads, and no write. (The "no write" should be shown by a test: Cloudflare returns the rows written for every query.)
- **Junk answers.** One code run and at most one signature check each. No database call. The server already fetches Apple's key list at most once every 30 seconds per running copy for unknown key names (code). Processor time was not measured; this kind of check is light, and it is the same check the server does today.
- **A real Apple account in a loop.** This is the one way left to make the server write before anyone is stopped. Each completed sign-in writes about 4 to 10 rows (used word, session, their later clean-up, and index rows) and the session lasts 60 days (code). Apple asks for a person's action for each new answer and may throttle, but the size is not stated. So **a limit per Apple account is needed, after Apple's check and before any insert.** Do not count session rows for it, and do not keep the count on the account row: signing out deletes the first and "delete my account" deletes the second, so a loop of sign-in then sign-out, or sign-in then delete, would never reach the limit. Count against Apple's user id in something neither can erase, for ten minutes; the used-word rows can carry a scrambled copy of it. That keeps a ten-minute row about a reader who has just deleted their account. Whether that is acceptable is the owner's call, beside the question already waiting on what "delete my account" promises ([accounts and marks](../design/accounts-and-marks.md), question 2).Whether that fits the promise to delete everything is the owner's call.
- **Size of the remaining risk.** With, say, 5 sign-ins per account per ten minutes, one account can cause about 2,900 to 7,200 written rows a day. Spending the 100,000 would take about 14 to 35 real Apple accounts working all day. (my arithmetic)
- **Is a shared limit still needed? Not in our code.** The only limit still needed is against code-run floods. It must sit at Cloudflare, because a check inside the code has already cost the run. The free edge rule gives part of it. The paid plan removes the daily stop and turns a flood into a bill.
- **No app change.** Checked in the apps' sign-in code.

**A simpler variant to weigh when building (mine; neither researcher proposed it, nobody reviewed it).** Both researchers sign the word with a server secret, which means one more secret for the owner to save and rotate. The word could instead be plain random text, with freshness taken from Apple's own signed issue time: Apple's answer carries "the time that Apple issues the identity token" (read), and the server would accept only answers less than ten minutes old. That needs no secret. It gives up the first of the stored word's two jobs in the code facts, proof that the server handed the word out, and leans on Apple's clock and claim instead. Decide between the two with a quick build, not here.

### Order of steps

1. **Confirm first (the owner's, in their own Cloudflare account; the agent does not send bursts at the live site):** the free limit rule is on, and which address it names. Then send a short burst past it and look at the code-run count. If it does not rise for blocked requests, the rule does slow a flood on the addresses it names. It still does not make the allowance safe (section 4).
2. **Build the change with its tests first:** a start writes zero rows; a junk answer writes zero rows; a replayed pair is refused; two racing sign-ins give one winner; an account over its limit is refused with no write; an expired word is refused.
3. **Remove the shared limit of 60 and its counter.** Keep the invite code until this is live.
4. **Decide how wide the one edge rule is.** Narrow (the sign-in addresses only) leaves the other addresses open to a flood. Wide (every address that runs code) must be loose enough never to turn away "delete my account" or Apple's notices, which the earlier review ruled out for a tight rule. Whether the free plan allows a loose enough number was not checked. Redirect the `pages.dev` address to the real domain so the rule cannot be skipped.
5. **Set the trigger for the 5 dollar plan** and write it down: for example, ordinary days passing half the daily code runs, or one flood. The cost of waiting is one outage of every server feature, up to a day long, before the switch is flipped. No page read offers a warning as the free allowance runs low, so the number must be looked at by hand. When flipped, set a spending limit and an email alert the same day.
6. **When a website sign-in is built,** put Turnstile on that page. It is already on the site's form.
7. **App Attest only if** abuse by real Apple accounts through a changed app is actually seen. Then iPhone and iPad first, and try the Mac on a real macOS 27 machine before promising anything.

### What would change this

- The burst test shows blocked requests do count as code runs. Then the edge rule does nothing for the allowance, and the paid plan is the only guard: flip it before opening sign-in.
- The owner wants "delete my account" and sign-out never to be stoppable by a script. Then pay from the day sign-in opens, with a spending limit set high enough that a flood does not reach it; the free rule cannot promise that.
- The owner decides that Cloudflare counting by IP address, even though we store nothing, breaks the privacy promise. Then there is no free guard on code runs, and the same follows.
- Looping real accounts shows up in practice and the per-account limit is not enough. Then App Attest for iPhone and iPad earns its cost.
- The Mac app's floor rises to macOS 27 and Apple's Mac support is proven on a real machine. Then App Attest could cover every native reader, and the "second lane" shrinks to the website.

## 7. Not confirmed

| What | What would settle it |
|---|---|
| Is the free edge rule switched on today, and on which address? | The owner's Cloudflare dashboard. The project's read-only look (added 2026-12-23) was refused with the saved key, so it cannot answer yet. The project's records do not say the rule was added; it was not looked at live. |
| Does a request blocked by the edge rule stay off the daily code-run count? Official pages say so in two halves; no single sentence says it about the bill. | A burst of blocked requests, then the code-run number in Cloudflare's dashboard. |
| Does the edge rule cover the `pages.dev` address? Cloudflare's pages imply no. | The owner calls the start address on the `pages.dev` name in a burst and sees if it is blocked. |
| Can one free edge rule cover every address that runs code without ever turning away "delete my account" or Apple's notices? | The rule's allowed numbers on the free plan (owner's dashboard), then the earlier review's test. |
| Does Cloudflare warn when the free daily code runs are nearly spent? Not stated on the pages read. | Cloudflare's notification settings in the dashboard. |
| Does a refused "record as used" insert count as zero written rows? | One test that reads the rows-written number Cloudflare returns. |
| How large is Apple's throttle on new sign-in answers, and how long does an answer stay valid? Not stated on the pages read. | Only a trial with a test account. The per-account limit makes it not matter. |
| Does `isSupported` return true in this Mac app on macOS 27, and which marker does a development build send? | A real Mac on macOS 27. Not needed for the pick. |
| Is an extra opt-in capability needed for App Attest on the Mac? | An Apple reference page for it, or the same real-Mac trial. |
| Does a full first-time App Attest check fit in 10 ms on the free plan? | A timing run on Cloudflare. Not needed for the pick. |
| Does Turnstile work in a web view in a Mac app, and how often does a reader see a step? | A throwaway build. Not needed for the pick. |
| How long Cloudflare keeps Turnstile's signals. | Not on the pages read. Ask Cloudflare, or accept as unknown. |
| Does Apple accept an unstored, signed App Attest challenge? | Apple's text says "remember" and no more. Only matters if App Attest is built. |
| The forum threads "AppAttest for MacOS27", "macOS support?", the 0.23% report, and the iOS 27 failure on Cloudflare. | Snippets only. The forum blocks automated reads; open them in a browser. |
| Cloudflare's "traffic sequence" page (the order of its products). | It answered "not found" to me. The firewall page (read) gives the order of the security steps but does not place our code in it. |

## 8. Sources

**Fetched by me (read).** Apple pages were read from their data-file form, as both researchers did.

- https://developer.apple.com/documentation/devicecheck/dcappattestservice/issupported
- https://developer.apple.com/documentation/devicecheck/dcappattestservice
- https://developer.apple.com/documentation/devicecheck/establishing-your-app-s-integrity
- https://developer.apple.com/documentation/devicecheck/validating-apps-that-connect-to-your-server (the challenge, Mac and marker lines; not every step)
- https://developer.apple.com/documentation/devicecheck/preparing-to-use-the-app-attest-service
- https://developer.apple.com/videos/play/wwdc2026/201/ (transcript text searched for each quoted line)
- https://developer.apple.com/documentation/authenticationservices/asauthorizationopenidrequest/nonce
- https://developer.apple.com/documentation/signinwithapple/verifying-a-user
- https://developer.apple.com/documentation/signinwithapple/authenticating-users-with-sign-in-with-apple
- https://developer.apple.com/documentation/signinwithapple/receiving-a-users-identity-token (no line about the word)
- https://developer.apple.com/documentation/signinwithapplejs/authorizationi/id_token
- https://developer.apple.com/documentation/signinwithapplerestapi/generate-and-validate-tokens (no line about the word)
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/pages/functions/pricing/
- https://developers.cloudflare.com/pages/platform/limits/
- https://developers.cloudflare.com/pages/platform/known-issues/
- https://developers.cloudflare.com/pages/configuration/custom-domains/
- https://developers.cloudflare.com/pages/functions/bindings/ (searched for the rate limiter only)
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/workers/platform/spend-management/
- https://developers.cloudflare.com/billing/manage/spend-management/
- https://developers.cloudflare.com/workers/observability/metrics-and-analytics/
- https://developers.cloudflare.com/waf/rate-limiting-rules/
- https://developers.cloudflare.com/waf/feature-interoperability/
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ (key lines only)
- https://developers.cloudflare.com/turnstile/
- https://developers.cloudflare.com/turnstile/plans/
- https://developers.cloudflare.com/turnstile/concepts/widget/
- https://developers.cloudflare.com/turnstile/get-started/mobile-implementation/
- https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- https://www.cloudflare.com/turnstile-privacy-policy/

**Fetched by me through the summary tool.**

- https://developer.apple.com/forums/thread/836329 (the Apple engineer's reply on the Mac)
- https://developer.apple.com/forums/thread/850096 (the development Mac build with a production marker; no replies)

**Tried by me, not opened.**

- https://developers.cloudflare.com/fundamentals/concepts/traffic-sequence/ (answered "not found")

**Fetched by a researcher only.**

- https://developer.apple.com/documentation/devicecheck/assessing-fraud-risk (A, B)
- https://developer.apple.com/documentation/devicecheck/attestation-object-validation-guide (A, B)
- https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.developer.devicecheck.appattest-environment (A, B)
- https://developer.apple.com/documentation/devicecheck (A, B)
- https://developer.apple.com/documentation/devicecheck/dcerror-swift.struct/code/invalidkey (B)
- https://developer.apple.com/documentation/devicecheck/dcdevice and its `generateToken`, `isSupported` pages (A, B)
- https://developer.apple.com/documentation/devicecheck/accessing-and-modifying-per-device-data (A, B)
- https://developer.apple.com/news/?id=huqjyh7k (A through a summary tool, B)
- https://developer.apple.com/videos/play/wwdc2022/10077/ (A through a summary tool, B)
- https://developers.cloudflare.com/cloudflare-challenges/reference/private-access-tokens/ (A through a summary tool, B)
- https://developers.cloudflare.com/privacy-pass/ (A through a summary tool)
- https://developers.cloudflare.com/workers/runtime-apis/web-crypto/ (A through a summary tool, B)
- https://developers.cloudflare.com/workers/runtime-apis/nodejs/crypto/ (A through a summary tool, B)
- https://registry.npmjs.org records, https://github.com/bradford-tech/supabase-integrity-attest and https://github.com/uebelack/node-app-attest (A, B)

**Snippet only (nobody read the page).**

- https://developer.apple.com/forums/thread/831492
- https://developer.apple.com/forums/thread/831560
- https://developer.apple.com/forums/thread/802590
- https://developer.apple.com/forums/thread/852281
- https://developer.apple.com/forums/thread/682488
- https://developer.apple.com/forums/thread/806866
- https://community.cloudflare.com/t/will-i-be-charged-for-requests-intercepted-by-waf/751142

**The project's own files (read only).**

- The code facts in section 9 of this note.
- `apps/landing/lib/accounts.mjs`, `apps/landing/lib/sign-in-api.mjs`, `apps/landing/lib/apple-signin.mjs`, `native/Hifth/Account/SignIn.swift`
- `docs/issues/sign-in-limit-not-the-person-check.md`
- `apps/landing/migrations/0001_accounts.sql`, `apps/landing/migrations/0003_sign_in_counts.sql`, and the list of files under `apps/landing/functions/api/`
- the installed key-list helper, `node_modules/jose/dist/webapi/jwks/remote.js`

## 9. What the server does today when a sign-in starts

Read in `apps/landing/lib/sign-in-api.mjs` (`handleWord`) and `apps/landing/lib/accounts.mjs`
(`handOutWord`, `signIn`). Nothing was run.

1. The start is refused before any database call when sign-in is off, or when invite codes are
   set and the caller has none.
2. Otherwise the start makes four database statements:
   - one insert-or-update on the ten-minute counter row (this is the shared limit of 60);
   - one delete of one-time words that ran out;
   - one delete of counter rows for stretches that are over;
   - one insert of the new one-time word's scrambled copy, good for ten minutes.
   A start refused by the limit writes nothing after the counter statement fails to change a row.
3. Nothing else is written at start: no account, no session, nothing about the caller.
4. At sign-in, the word is spent first with one delete (so two sign-ins racing with the same word
   cannot both win), and only then is Apple's note checked.
5. So the stored word does two jobs: it proves the server handed the word out, and it makes the
   word good only once. A signed, unstored word would keep the first job. The second job (good
   only once) would need a record written at sign-in time, after Apple's note has been checked.
