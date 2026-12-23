# When sign-in opens to everyone, what stops one person with a script from keeping every other reader out?

*Written 2026-12-23 for the owner's pick (waiting-list row D31). It serves the App Store launch: it is question ⑰ of [the sign-in note](sign-in.md), which the owner left open on 2026-11-18 when choosing invite codes for the tester stage.*

*This note is the record. Its page is [sign-in-limit.html](sign-in-limit.html), on the site at <https://design.hifth.app/docs/design/sign-in-limit.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The research behind it is [the checked research note](../research/sign-in-limit-consolidated.md).*

> [!tip] Short version
> **The pick:** what replaces the invite code on the day sign-in stops being for invited testers.
> **What changed since November:** the choice was "pay for the bigger plan" or "have Apple vouch for the app". Two researchers, working apart, both found a third way that neither of those needs: the server writes nothing until Apple's own signed answer has been checked.
> **Recommended: that third way, on the free plan, with the paid plan kept as a switch.** No change in the apps, no monthly bill, and it works the same on iPhone, iPad, any Mac and a later website.
> **What it does not fix:** a flood of about 100,000 asks in one day still stops everything our server does until midnight UTC. That is true today, and only the paid plan removes it.
> **Not urgent.** Sign-in is switched off everywhere today. Nothing is built or changed until you pick.

```mermaid
flowchart TD
  subgraph rec["Recommended"]
    a2["Anyone asks<br/>to start"] --> n2["Server writes<br/>nothing"] --> c2["Apple's answer<br/>checked"] --> w2["First write,<br/>limit per<br/>Apple account"]
  end
  subgraph today["Today"]
    a1["Anyone asks<br/>to start"] --> w1["Server writes<br/>60 per 10 min,<br/>shared by all"] --> c1["Apple's answer<br/>checked"] --> s1["Signed in"]
  end
```

*Today the write comes before any proof, so one ask every ten seconds takes all 60. Recommended: the first write comes after Apple's signed answer, so a script with no real Apple account cannot make the server write at all.*

## What do the words on this page mean?

- **Hafiz:** someone who has memorised the Qur'an and keeps it by revising.
- **Sign in with Apple:** Apple's sign-in sheet. Apple sends back a signed answer that says which Apple account signed in.
- **One-time word:** a random value the server hands the app when a sign-in starts. Apple signs it into its answer, so an old answer cannot be sent again.
- **Invite code:** a code a tester types once. Today the server checks it before it does anything else.
- **Code run:** one time Cloudflare runs our server code for a request. The free plan allows 100,000 a day.

> [!important] For a hafiz mid-revision
> **Reading and marking never depend on this.** Marks live on the device. Sign-in only keeps a copy of them.
> **On an ordinary day no option looks different:** tap "Sign in", Apple's sheet, done.
> **The options differ on a bad day,** when someone runs a script against the site:
> - *Nothing replaces the invite code:* a reader who taps "Sign in" is told to try again, for as long as the script runs.
> - *Write nothing first (recommended):* that slow script does nothing. A reader signs in.
> - *The paid plan as well:* a heavy flood costs a little money. Without it, a heavy flood stops sign-in, sign-out and "delete my account" until midnight UTC.
> - *Apple's app check:* a reader on iPhone or iPad is let through on proof. A reader on a Mac below macOS 27, or on a website, shares a door with the script.

## What does each choice buy, cost and commit us to?

| | **1. Write nothing first, free plan** (recommended) | **2. Write nothing first, and pay from day one** | **3. Keep today's design, pay, raise the shared limit** | **4. Apple's app check** |
|---|---|---|---|---|
| **For a reader signing in** | Nothing they can see | Nothing they can see | Nothing they can see | Nothing on iPhone and iPad after a short first-run wait (not measured). Not on offer on a Mac below macOS 27 or a website |
| **What it buys** | The slow lock-out is gone on every device. No write before proof | The same, and a flood becomes a bill, not an outage | A script must ask about 2 times a second, not once in 10 seconds (one researcher's sum, not checked) | A script with no real device cannot use the proven lane |
| **What it costs** | A small server change with its tests. No app change. 0 dollars | The same change, and 5 dollars a month | 5 dollars a month. No build | The largest build: about 200 to 300 lines in the apps and 400 to 600 on the server (the researchers' estimates), in security code we would own |
| **What it leaves open** | A flood of about 100,000 asks a day still stops every server feature until midnight UTC. True today | A bill to watch. Cloudflare's spending limit is "not an exact maximum bill" | The limit is still shared. The lock-out is harder, not gone | Readers without proof still need a door, and a script can use it. Not known to work in our Mac app |
| **What it commits to** | A limit per Apple account, counted after Apple's answer. Naming the day we would switch the paid plan on | The same, and a monthly bill from the day sign-in opens | A paid plan to keep, and the shared limit as a number to choose | A second door kept for ever, and a stored key for each install before anyone signs in, which sits badly with "we keep nothing about who asks" |

```mermaid
flowchart TD
  r["A request<br/>to start"] --> q{"Shows Apple's<br/>proof?"}
  q -- "yes" --> p["Proven door:<br/>iPhone, iPad"]
  q -- "no" --> o["Open door:<br/>older Macs, a website,<br/>and a script"]
```

*Option 4 has a different shape from the other three: two doors. A script takes the open one.*

**Recommended: 1.** It removes the fault the question is about at no cost, and it leaves 2 open: the paid plan is a switch that can be turned on the same day it is needed. Pick 2 if you want sign-out and "delete my account" never to be stoppable by a flood.

> [!note]- The numbers behind the table
> - **Today's limit:** 60 sign-ins started in any ten minutes, for everyone together, at most 8,640 a day. Read from the code.
> - **Free plan:** 100,000 code runs a day and 100,000 database rows written a day. A refused request still counts as a code run. Read on Cloudflare's pricing pages on 2026-12-23.
> - **Paid plan:** 5 dollars a month. 10 million code runs a month, then 0.30 dollars a million. 50 million rows written a month, then 1 dollar a million. No daily stop. Same pages.
> - **A real Apple account in a loop** is the one way left to make the server write under options 1 and 2. With a limit of, say, 5 sign-ins per account in ten minutes, using up the day's writes would take about 14 to 35 real Apple accounts working all day. This is the checker's own sum, not a measurement.
> - **Apple's app check on a Mac:** the three Apple sources and what each says are in [the checked research note](../research/sign-in-limit-consolidated.md), section 2.

## Why is this asked now?

- On 2026-11-18 you chose invite codes for the tester stage and left this for later: "decide between B and C before sign-in opens to everyone" (the sign-in note, question ⑮). B was the paid plan. C was Apple's app check, which had not been read up on.
- It has now been read up on, by two researchers working apart and a checker who opened the sources again. The result changes what would be built, so it comes to you before any of it is built.

## What happens if nobody decides?

Nothing breaks. Sign-in is switched off everywhere today. When it is switched on for invited testers, the invite code holds. The question only bites on the day sign-in opens to everyone.

## What is already settled, and what was read?

- **Settled:** accounts live on hifth.app's own Cloudflare account, and the apps sign in with Apple's sheet (the sign-in note, questions ② and the choices under it). Nothing about who asks is kept, no internet address included (the privacy draft). A web view in front of Apple's sheet was set aside on 2026-11-18 ([the issue record](../issues/sign-in-limit-not-the-person-check.md)).
- **Read from our code, 2026-12-23:** starting a sign-in writes only the ten-minute count and the one-time word. Nothing else depends on those rows before Apple's answer comes back. So the write can move to after the proof, and the apps do not change.
- **Read on Apple's pages by the checker:** no Sign in with Apple page asks the server to store the one-time word at the start. The server must check it inside Apple's answer.
- **Read on Cloudflare's pages by the checker:** a request our code refuses still counts as a code run, so no check inside our code can protect the 100,000 a day.

## What was not checked?

- **Whether Cloudflare's free limit rule is switched on.** Adding it is your step after sign-in is switched on (the deploy steps, step 5). Our records do not say it was added. A read-only look was built on 2026-12-23 and run once: Cloudflare refused the saved key for that read, so it is still not known (waiting-list row T14).
- **Whether a request that rule blocks stays off the day's count of code runs.** Cloudflare's pages say so in two halves; no one sentence says it about the bill. Only a burst at the live site settles it, and that is yours to run or to leave.
- **How the limit per Apple account is counted.** It is the checker's own proposal and nobody reviewed it. One way of counting keeps a scrambled record for ten minutes about an account that has just been deleted. If the build needs that, it comes to you as its own question.
- **Apple's app check in our Mac app.** Apple's 2026 talk says it works from macOS 27. Apple's reference page still says no on any Mac. Nobody tried it on a Mac running macOS 27.
- **What other reading apps do about this.** Not looked at.

## What else could be considered, and why is it not here?

- **Cloudflare's "are you a person" check inside the apps.** It needs a web view in front of Apple's sheet, which was set aside on 2026-11-18. It stays the plan for a website sign-in page, where it already guards the "tell me when it's out" form.
- **Apple's older two-bits device check.** It calls Apple on every start and gives no count per device (one researcher's reading, not reopened).
- **Keeping invite codes for ever.** That is not opening sign-in to everyone.

## What would change the answer?

- Your burst test shows blocked requests do count as code runs. Then the free rule protects nothing, and option 2 is the pick.
- You want sign-out and "delete my account" never to be stoppable by a script. Then option 2.
- Real Apple accounts looping sign-ins show up in practice. Then Apple's app check for iPhone and iPad earns its cost.
- The Mac app's oldest supported system rises to macOS 27 and the check is proven on a real Mac. Then option 4 could cover every reader of the apps.

## What is this not settling?

- When sign-in opens to everyone. That is its own choice.
- The steps that switch sign-in on for testers, which are already on your list.
- A website sign-in page, which comes later.

## What happens after the pick?

- **1 or 2:** the server change is built with its tests first: a start writes nothing, a junk answer writes nothing, a repeated answer is refused, two racing sign-ins give one winner, an account over its limit is refused with no write, an expired word is refused. The shared limit of 60 is removed in the same change. The invite code stays until that is live.
- **2:** you switch the paid plan on, with a spending limit and an email alert the same day.
- **3:** you switch the paid plan on and name the new shared limit.
- **4:** a trial on a real Mac running macOS 27 comes first, then a design for the two doors.
