# How close are we to letting a reader sign in with Apple, and how should sign-in be built now that testers are coming?

*Written 2026-11-15 by the checker, from two separate research passes on the owner's question of
the same day: "i want to do proper auth, especially if we open this up for testers ... how close
are we to adding sign in with apple to use the online experience?" This is the page to choose
from. The two passes stay as the record it was built from: researcher A
([findings](../research/sign-in/a/research.md), [design](../research/sign-in/a/design.md)) and
researcher B ([findings](../research/sign-in/b/research.md),
[design](../research/sign-in/b/design.md)). No app code and no Apple, Supabase or Cloudflare
setting was changed.*

> **Read against the app on 2026-12-22: the short version below is as it stood on 2026-11-15.** It is left as written. Three lines in this note are out of date:
>
> - **"None of the sign-in code exists yet":** all of it exists and is merged, switched off. The steps table further down says which step landed when. No reader has signed in. The account of the feature today is the design page `accounts-and-marks.md` beside this note.
> - **"The account section's 41 English and Arabic sentences":** there are 47 in each language since the developers' key box was added (2026-12-02).
> - **"add `dev-keys` to the launch file's list beside `sign-in`":** the check on the launch file refuses any name but `sign-in` today (backlog row `launch-file-check-refuses-the-copy`).

> [!tip] Short version
> **Where we are.** Apple's side is mostly ready: the paid membership (2026-11-08), the app's Apple ID with Sign in with Apple switched on (2026-11-09), and the iPad build signed with the paid team (2026-11-10). hifth.app already runs small server functions on Cloudflare. **None of the sign-in code exists yet**: no build asks Apple for permission to show the sign-in sheet, the page inside the app cannot yet ask the app a question and wait for the answer, and there is no server that checks a sign-in or keeps an account.
> **What is left.** 5 steps are done. Two answers are needed from you. Then two milestones: a first working sign-in on your own iPad, hidden from everyone else, is **6 steps and about a week** of agent work plus one 5-minute dashboard step. Ready for testers is **11 more steps and about two weeks**, plus about an hour of your dashboard and Xcode time. Website sign-in and an email code come after that.
> **Testers do not need an account.** TestFlight brings its own invitations and its own feedback button, and testers are held by the licence reading, not by sign-in. So the first question is what sign-in is *for*, not how the button works.
> **Recommended, in one line:** build the hidden plumbing now on your iPad: Apple's own sign-in sheet in the apps, checked by our own small code on hifth.app's Cloudflare account with its free database, keeping Apple's cancel-ticket from the first sign-in so "delete my account" can really cut the link. Website sign-in and an email code follow once you pick what sign-in unlocks first.

## What do these words mean?

- **Hafiz, huffaz:** someone who has memorised the Qur'an, or is memorising it, and the plural.
- **Mus'haf:** the printed Qur'an the app shows page for page.
- **Your marks:** what the app keeps for one reader: mistakes, look-alike jumps, notes and bookmarks, saved together in one file today.
- **The app:** the Swift app on the iPad, iPhone and Mac. It shows Hifth's web page inside itself.
- **The page:** Hifth's web page. Inside the app it is served from the app's own private address, not from an https website. That one fact decides most of the in-app design.
- **Apple's sheet:** the panel Apple draws over an app ("Continue with Apple") with Face ID. Only the app can show it, not the page.
- **Apple's sign-in note:** the short signed note Apple hands back after a sign-in, saying "this is person X, signed in to Hifth, just now". Developers call it the identity token. Our server checks Apple's signature before believing it.
- **The one-off word:** a random value made fresh for each sign-in and written by Apple into the note, so an old note cannot be replayed. Developers call it a nonce.
- **The cancel-ticket:** a long-lived token our server can get from Apple once, within five minutes of a sign-in. Apple needs it to cut the link between a person and Hifth when they delete their account.
- **The key file:** a private key made once in Apple's developer site. Our server uses it to prove to Apple it is Hifth, when it gets or uses a cancel-ticket.
- **The website's Apple name:** Apple's name for a website that uses Sign in with Apple (a "Services ID"). The apps do not need one; hifth.app does.
- **The Keychain:** Apple's locked store for secrets on each device.
- **Cloudflare's free database:** the small database that sits next to hifth.app's server functions (Cloudflare calls it D1).
- **The privacy check:** the check that runs before every push and refuses any code that sends your marks off the device by a way it has not been told about.

## What does it change for a hafiz?

> [!important] For a hafiz
> **Reading and revising: nothing, and it must stay that way.** Every Qur'an app either researcher looked at lets people read with no account. A sign-in wall in front of the mus'haf would cost a hafiz the thing they came for.
> **What sign-in can add is one thing:** something of theirs that lives off their own devices, on purpose. The clearest case: revising on the iPad in the morning and in Firefox on the family laptop at night becomes one revision, not two. Today nothing carries marks between devices except a saved file the reader moves by hand. iCloud was planned for a reader's own Apple devices but never built (checked 2026-11-19), and it could never reach Firefox, Windows or Android.
> **The risk to weigh:** a record of where someone's memory slips in the Qur'an is close to their worship. Apple's privacy label lists religious beliefs under sensitive information. So every new way out is its own button that says what goes and to whom, and the reader can see and take back what they sent.

## Why is this being asked now?

Two things changed in the week before the owner asked: the paid Apple membership arrived on 2026-11-08, and the iPad build was signed with the paid team on 2026-11-10. Sign in with Apple needs both. Testers are next, through TestFlight, once the licence reading clears the upload.

**What happens if nobody decides?** Nothing breaks. Testers can still be invited through TestFlight, and they can send feedback with TestFlight's own button. Your own iPad and Mac keep in step only by a saved file you move by hand: the iCloud carry was planned but never built. The cost of waiting is only that the online features stay unbuilt: marks in Firefox, switching a teacher link off from anywhere, and later sharing between a student and a teacher.

**What have we already decided that limits this?**

- **The storage decision** (row `storage-model` in the decision register) says the reader's own record goes to their own cloud copy, written all at once, "on the day there is sign-in". It also ties *when* sign-in comes to the licensing question, and says "not this year". This page does not reopen that timing; it says what is ready when the owner wants it.
- **The sharing page**, item ⑥ (answered 2026-11-09): Cloudflare's free database for *shared copies*. That answer was about shared copies, not accounts, so where accounts live is still an open question here (② below).
- **The sharing page**, items ⑧ and ⑭: the share page and any sign-in live on hifth.app.
- **The sharing page**, item ⑨: no Sign in button with nothing behind it; in the apps, Apple's own sheet, never a web sign-in page inside the app.
- **The existing Supabase store must never hold accounts.** Its settings keep sign-ups off in three places, and the store check refuses any sign-up. Any Supabase option here is a *new* project.
- **The reader decides who sees their data** (the privacy rule, 2026-11-12): an explicit button naming what goes and to whom, and a place to see and take it back.

## How close are we?

Both researchers counted steps, and their counts differed: A said 6 done and 18 left, B said 3 done and 20 in all. The difference is bookkeeping, not disagreement. A counted three things on our side as done; B counted only Apple's side. Checked against the files on 2026-11-15:

- hifth.app has server functions on Cloudflare checked in (the notify list's three). **Done** as far as the files show; the live site was not looked at, and question ⑦ asks whether the list really works.
- The privacy check exists. **Done**, and since 2026-11-18 it also names the new way out (step 16): only the account section may ask the app a question, and only its question file may hand the app the typed invite code.
- "Cloudflare's free database chosen" was chosen for shared copies, not accounts, and no database is connected to hifth.app's server yet. **Not done for accounts**; moved to the owner's question ②.
- B's three "not checked" steps (the key file, the mail sender, the website's Apple name) are steps nobody has done; neither researcher could see Apple's dashboard. They are listed as left.

Averaging the counts would be meaningless, so the table is split by milestone instead. "You" means the owner, in the dashboard named. "Agent" means code in this repository, tried on your own devices.

| # | Step | Done or left | Whose turn | Rough effort |
| --- | --- | --- | --- | --- |
| **Done** | | | | |
| 1 | Paid Apple Developer membership, individual | done 2026-11-08 | — | — |
| 2 | The app's Apple ID registered with Sign in with Apple switched on (also Associated Domains, iCloud and Push) | done 2026-11-09 | — | — |
| 3 | iPad build signed with the paid team | done 2026-11-10 | — | — |
| 4 | hifth.app on Cloudflare, with small server functions for the notify list checked in (the live site was not looked at; see ⑦) | done | — | — |
| 5 | A privacy check that refuses any way off the device it does not name | done | — | — |
| **Your answers first** | | | | |
| A | What sign-in unlocks first (① below) | done 2026-11-17: your marks follow you | — | — |
| B | Where accounts live (② below) | done 2026-11-18: our own code on hifth.app's Cloudflare, free database | — | — |
| **Milestone 1: a first real sign-in on your own iPad, hidden behind a developer setting** | | | | |
| 6 | Give the iPad and iPhone build a permissions file asking for Sign in with Apple, and add the same line to the Mac's | done 2026-11-18: the iPad and iPhone file asks for it (launch item ⑨), and so does the Mac store build's. The two Mac builds signed on the laptop with no profile from Apple cannot carry it (Xcode refuses to build them), so the everyday one asks for nothing and the laptop's Release copy uses the store's file without that line | — | — |
| 7 | Let the page ask the app a question and wait for the answer (before this, messages only went one way, page to app) | done 2026-11-18: works in the Mac app; the iPad tries it in step 11 | agent | half a day, with tests |
| 8 | Show Apple's sheet from the app with a fresh one-off word, and hand the result on | left: built 2026-11-18 and tested with a stand-in sheet and server; the Mac app answers "sign-in is off" when no server is named. The real sheet is first seen in step 11, on your iPad | agent | a day |
| 9 | Connect a free database to hifth.app's server for accounts (⑨ below) | done 2026-11-18 with your yes: made, its tables in place and empty, named in the site's settings. It reaches the live site with your next upload of hifth.app | — | — |
| 10 | Server code on hifth.app: check Apple's note against Apple's published keys, make or find the account, start a session, sign out | done 2026-11-18 on the laptop with made-up keys and a local database copy; switched off on the live site until you switch it on there. The live fetch of Apple's keys is proved by the first real sign-in | — | — |
| 11 | Trials on your iPad: does the page get a waiting answer from the app, and what address does it say it comes from (⑤ below) | left | you hold the iPad, agent runs it | an hour |
| **Milestone 2: ready for people other than you** | | | | |
| 12 | (⑧ below) Make the key file in Apple's developer site, note its ID, store both as hifth.app secrets on Cloudflare. **Needed even with no website sign-in**, because deleting an account needs it | done 2026-11-18 (⑧); the live site uses them from its first upload | you, Apple then Cloudflare dashboards | 20 minutes |
| 13 | Get Apple's cancel-ticket at the first sign-in and keep it locked on the server; take Apple's notices that a reader has left | left: the server half was built 2026-11-18 and tested with a stand-in Apple and made-up keys. The app sends Apple's one-time code with the sign-in since 2026-11-18, and the tickets table is in the real database (your yes, 2026-11-18; empty). Still to do: you register hifth.app's notice address on Apple's developer site | you, on Apple's site | a day |
| 14 | "Delete my account" inside the app: delete everything, cut the link with Apple. App Review requires it | built 2026-11-18. The server deletes the account, every session and the ticket, and tells Apple to cut the link. The button is in the account section (step 16): it asks once more, and only on hifth.app's yes does the app forget the sign-in and the invite code. Tested with a stand-in app and in a browser. Left: the same on your iPad (⑭) | agent, then one sitting with your iPad | a day |
| 15 | Keep the session in the Keychain, so an iPad stays signed in (for now 60 days from sign-in, with no renewal: ⑫); check at each launch that the reader has not cut Hifth off in their Apple settings | built 2026-11-18, tested with a stand-in Keychain and a stand-in Apple. Left: the checks only a real iPad can answer (⑭) | agent, then one sitting with your iPad | half a day |
| 16 | A button that says what leaves the device and who sees it, a place to see and take it back, and the new way out named in the privacy check | built 2026-11-18: an account section in the info panel says what leaves the device and what hifth.app keeps, above Apple's button. Signed in, it offers sign out and delete my account. A tester's kept invite code can be forgotten there (⑱). The privacy check names it as the only part of the page that may ask the app. Tested with a stand-in app and in a browser. Left: the same in the real app (⑭), and the wording, which is yours to approve with the privacy draft | agent, then you | a day |
| 17 | Limit how often anyone can try | built on the server 2026-11-18: at most 60 sign-ins can be started in any ten minutes, by everyone together, and the next ask is told how long to wait (ten minutes at most). Not the notify list's "are you a person" check after all: that check runs in a web page, and sign-in is asked by the app. It protects the database; it does not stop one person keeping new sign-ins out (question ⑮). Since 2026-11-18 the app says "try again shortly" instead of a plain error, and the table is in the real database (your yes, the same day). You chose the invite code to stop one person keeping others out (⑮) | — | — |
| 18 | Keep it to testers: an invite code (an email list fails when testers hide their email), and a working test login for Apple's beta reviewers | server half built 2026-11-18, and off: with invite codes set on the site, only someone holding one can start a sign-in, and a wrong or missing code is turned away before the database is touched. A command makes the codes; the site holds only their scrambled copies. You chose to use it (⑮, option A, 2026-11-18). The app half was built the same day: the app sends the code the tester typed, keeps it on the device in its own Keychain item once hifth.app has taken it (so it is typed once, and signing out does not lose it), drops it only when hifth.app says it is no longer good, and tells the page "invite needed" or "too many" in place of a plain error. The box where the tester types the code came with step 16's account section, which shows it only when hifth.app asks for a code, and offers to forget a kept one (⑱). Left: you make the codes and set them on the site (⑯); a code for Apple's beta reviewers goes in the review notes | agent, then you (⑯) | half a day |
| 19 | Privacy page and App Store privacy label updated | left: drafted 2026-11-18 in [the privacy draft](sign-in-privacy-draft.md), with seven questions for you at its top. Nothing live has changed | agent drafts, you approve | half a day |
| 20 | Sign the Mac build with the paid team. Apple says Sign in with Apple does not work in Mac apps sold outside the App Store, so the Mac goes through TestFlight or the Mac App Store | done 2026-11-17: the Mac App Store build is signed with the paid team and archived; its Sign in with Apple line is step 6 | — | — |
| 21 | The first thing sign-in unlocks, behind its own button (depends on ①) | built on the laptop 2026-11-19, and off: (a) deleted notes, bookmarks and jumps stay deleted when two devices' marks are put together (㉒); (b) hifth.app keeps one copy of a reader's marks, on the laptop's database only (㉑); (c) signed in, the account section offers "Keep a copy of my marks on hifth.app". The sentence above the button says every mark and note goes, that the copy is not locked and the person who runs Hifth could read it (③). Pressing it fetches the copy, puts it together with this device's marks, sends the result back, and loads it here too, so each device that presses it ends with all of them. The section says when a copy was last kept and offers to delete it. The app offers none of it until hifth.app says sign-in is on and the copy is offered. Tested with a stand-in app and stand-in server. (d) done 2026-11-19: the privacy draft and the store listing's notes name the copy. Left: your yes to add the copy's table to the real accounts database (㉑), then the same on your iPad (⑭) | agent, then you | — |
| 22 | TestFlight upload and tester invitations | left | **held by the licence reading**, not by sign-in | — |
| **Later, not needed for testers on Apple devices** | | | | |
| 23 | Website sign-in on hifth.app for Firefox: the website's Apple name with its return addresses, then the code | left | you in the Apple dashboard, then agent | 30 minutes, then one to two days |
| 24 | Register the mail sender with Apple, so mail reaches readers who hid their email | left | you in the Apple dashboard and DNS; waits on the mail sender decision | 30 minutes |
| 25 | A second way in for people without Apple: a six-digit code by email | left | agent, after the mail sender is picked | two days |

**Headline, 2026-11-18: 5 done before we began, and both answers in. Of the 6 steps to a first real sign-in, 4 are done; the 2 left (Apple's real sheet, and the trials) both need your iPad. Toward testers, step 20 is done and steps 14 to 18 are built and tried with a stand-in app, waiting on one sitting with your iPad (⑭). Still to do: the key file's secrets on the site (12), Apple's notice address (13), the privacy page (19), the first thing sign-in unlocks (21, three to four days) and the upload (22, held by the licence). 3 for later.** Both researchers put the whole build at two to three weeks of agent work; this table agrees.

### What can be built and tried now, on your own devices?

- **Steps 6, 7, 8 and 11 need no decision** and can start today on the iPad that is already signed with the paid team. They run behind a developer setting, not a button readers see, so the rule "no Sign in button with nothing behind it" holds.
- **The server check can run on the laptop**, against a local copy of the database, with tests that use made-up notes. A real note from the iPad can then be checked there too. Answer B was Cloudflare, so nothing here waits; only making the real database on Cloudflare (step 9) touches the live account.
- **Deletion and cutting the link** can be walked end to end on your own Apple account once the key file exists (step 12): sign in, delete, then check that Hifth is gone from your Apple account's list of apps using Sign in with Apple.
- **What cannot be tried on the laptop:** website sign-in, because Apple refuses local addresses and needs a real https address on hifth.app registered with it; and the Mac app, until step 20.
- **What waits on the licence reading:** only step 22, putting the build in front of testers. Everything else can be built and tried first.

## How does one sign-in go?

### How does it go in the iPad, iPhone and Mac apps?

```mermaid
sequenceDiagram
  participant R as Reader
  participant P as The page
  participant A as The app
  participant S as Apple
  participant W as hifth.app server
  R->>P: presses the button for the feature
  P->>A: "sign me in", and waits
  A->>W: asks for a fresh one-off word
  W-->>A: the word (or "sign-in is off", and no sheet is shown)
  A->>S: Apple's sheet, with a scrambled copy of the word, asking for no name and no email
  S-->>R: Face ID
  S-->>A: Apple's note and a one-time code
  A->>W: the note and the word (the one-time code too, from step 13)
  W->>W: checks Apple's signature, that it is for Hifth, not expired, the word matches
  W->>S: trades the one-time code for the cancel-ticket (step 13)
  W->>W: keeps the ticket locked, makes or finds the account
  W-->>A: a session
  A->>A: keeps the session in the Keychain
  A-->>P: "signed in"
```

### How does it go on hifth.app, in Firefox or any browser? (later)

```mermaid
sequenceDiagram
  participant R as Reader
  participant B as hifth.app in the browser
  participant W as hifth.app server
  participant S as Apple
  R->>B: presses the button
  B->>W: start a sign-in
  W->>W: notes a random value, good for five minutes
  W-->>B: go to Apple, carrying that value
  B->>S: the whole page goes to Apple's sign-in page
  S-->>R: Apple asks for their account
  S->>W: Apple posts the note and code back to hifth.app
  W->>W: checks the note and the value it noted
  W->>S: trades the code for the cancel-ticket
  W-->>B: a normal secure cookie, back on the page they left
```

Apple's return trip is a form posted from Apple's own site, so the browser does not send hifth.app's ordinary cookies with it. That is why the server notes its own random value instead of relying on a cookie. A popular sign-in library got exactly this wrong, and fixed it in November 2025 (see the agreements section, and the library page, [sign-in-library.md](sign-in-library.md)).

### In what order do the steps go?

```mermaid
flowchart TD
  Q1["Answered: your marks follow you"] --> F
  Q2["Answered: our own code on Cloudflare"] --> DB
  E["Agent: permissions file in each build"] --> SH
  BR["Agent: page can ask the app and wait"] --> SH
  SH["Agent: Apple's sheet in the app"] --> SV
  DB["You or agent: accounts database"] --> SV
  SV["Agent: server checks the note, makes the account"] --> T1["Trials on your iPad"]
  K["You: key file, stored on Cloudflare"] --> TK
  T1 --> TK["Agent: keep the cancel-ticket"]
  TK --> DEL["Agent: delete my account"]
  T1 --> KC["Agent: stay signed in, check at launch"]
  DEL --> PRIV["Agent: who-sees-this button, privacy page and label"]
  KC --> PRIV
  PRIV --> F["Agent: the first online feature"]
  F --> TF["TestFlight, once the licence reading clears"]
  F --> WEB["Later: website sign-in"]
  F --> MAIL["Later: email code, once the mail sender is picked"]
```

## What are the choices?

Two choices are the owner's (what sign-in is for, where accounts live). The rest have a clear answer from the sources, and the recommended one is first in each table.

### What should sign-in unlock first?

| | **Your marks follow you to Firefox and a phone** (recommended) | Switch off a teacher link from any device | Nothing yet: build the plumbing and stop |
| --- | --- | --- | --- |
| What it is | One button, "Keep a copy of my marks on hifth.app". One file per reader, written all at once, readable from another browser, deletable | The live locked link from the sharing page, managed from wherever you are signed in | Steps 6 to 15, hidden; no reader-facing feature |
| Pros | Already the plan in the storage decision; fills the one gap iCloud leaves; one reader, one record, no consent questions between people; the file already exists | Uses the same account and server; useful the day teacher links exist | No new way off the device; nothing to declare; nothing to support |
| Cons | A new way off the device, so it needs its own button and the privacy label; whether we can read the copy is a choice (③) | Waits on which way sharing goes (sharing page ③), and the link may need no account at all | Testers see nothing new; the work is unproven by real use |
| Implications | Settles question ③ before it ships | Sign-in may wait again if the link needs no account | Leaves ① open; costs nothing to pick later |
| For a hafiz | Morning on the iPad and evening in Firefox become one revision | A teacher link can be stopped from the phone when lessons end | No change |

Both researchers picked the first, independently. It is recommended because it is already the plan and touches only one reader's own record.

### Where should accounts live?

| | **Our own small code on hifth.app's Cloudflare, with its free database** (recommended) | The same, with a ready-made sign-in library | A new Supabase project just for readers | Firebase sign-in | No accounts: own iCloud only |
| --- | --- | --- | --- | --- | --- |
| Pros | Next to the notify list and the planned shared copies, so no new company; nothing pauses; every line is ours to read; the key can sign a fresh short note each time, so there is no six-month renewal chore | Less code; sessions and add-ons come built (Better Auth runs on this database) | Sign-in, sessions and email codes ready-made and widely used | Ready-made Apple and email sign-in, with a built-in "cut the link with Apple" call | No server, no account, nothing for us to hold |
| Cons | We write and own the security-critical parts: the note check, sessions, deletion, limits. A small, well-known signature library (jose) handles the cryptography | Its Apple website sign-in had the cookie fault above; a second fix (Nov 2025) is still in its code, read but not tried. It does not cut the Apple link on delete, changes very fast, and may exceed the free plan's computing limit (see [sign-in-library.md](sign-in-library.md)) | Free projects pause after a week unused; at most two free projects per person; deleting a user does not cut their Apple link, so our code is needed anyway; the website needs a new secret pasted in every six months; splits reader data from shared copies | A third company, Google, holds readers' accounts; shared copies would still be on Cloudflare | Does nothing for Firefox, Android or the website |
| Implications | Commits us to tests for every security part; the sharing work can build on the same tables | Ties our sessions to the library's next release | Two vendors to delete from; the existing project still must never hold accounts | Ties the email code to Google's sender | Stays the answer for own Apple devices whichever way this goes |
| For a hafiz | Invisible when it works; if a daily limit is ever hit, sign-in fails until midnight UTC and reading carries on | The same, if the library behaves | Invisible, unless the project pauses: then sign-in fails until someone wakes it | Invisible; their email sits with Google | Seamless on Apple devices; Firefox readers carry a file by hand |

Recommended because the parts that make sign-in "proper" (deletion that really deletes, the who-sees-this button, the privacy check) are ours to write in every option. A library saves the easier part (sessions and the website's return trip) and brings a fast-moving dependency; the library page weighs the two closely. Cloudflare's free plan allows 100,000 requests and 100,000 database writes a day, far beyond a tester group.

### How should the apps sign in?

| | **Apple's sheet, shown by the app, result passed to the page** (recommended by both) | A browser panel the app opens on hifth.app | Apple's web button inside the page |
| --- | --- | --- | --- |
| Pros | Face ID in one tap; the form readers know from every Apple app; no secret in the app | Same code as the website; the route Google would need one day | No app code |
| Cons | New app code and a way for the page to wait for an answer | Asks for the Apple account password even on the reader's own device; feels like a website | **Does not work here**: Apple's return address must be https and the page's is not; a forum report says it broke inside app pages on iOS 17.1 |
| Implications | The server accepts two names for Hifth, the app's and the website's | Two sign-in paths to keep up | Ruled out |
| For a hafiz | One look at the iPad and back to the page they were on | A password prompt mid-revision | Would not work |

### Who should make the one-off word and call the server, the app or the page?

| | **The app makes the word, calls the server, keeps the session** (recommended) | The page makes the word and calls the server; the app only shows the sheet |
| --- | --- | --- |
| Pros | Avoids two things nobody could confirm: whether the page's private address can use the browser's scrambling code, and what address the page says it comes from when it calls hifth.app (it has been seen to say "null"); the session never sits where page code can read it | Same code as the website; less Swift |
| Cons | One more kind of message between page and app ("send this for me") | Rests on those two unconfirmed things; anything running in the page can read the session |
| Implications | Still needs the page to wait for the app's answer, which is unconfirmed too; if that fails, the app pushes "signed in" to the page instead, which it can already do today. Trial ⑤ can move the work to the page later if everything turns out fine | A failed trial means rewriting it the other way |
| For a hafiz | No difference when it works | No difference when it works; a random sign-out if the page's storage is wiped |

This was a real difference between the researchers (A: the app; B: the page). Recommended the app's way because it rests on one unconfirmed thing instead of three, and that one has a fallback that needs no trial. Apple's page for the reply handler, re-read on 2026-11-15, says only that it "returns a reply to your JavaScript code"; it does not say how the page receives it.

### How should "delete my account" cut the link with Apple?

| | **Keep Apple's cancel-ticket from the first sign-in** (recommended) | Ask the reader to sign in once more at deletion, then cut the link |
| --- | --- | --- |
| Pros | What Apple's own technical note says to do; deletion needs no extra step | No long-lived Apple token sits in our database |
| Cons | A long-lived token per reader to keep locked; the key file is used at every first sign-in | Not in Apple's note; one more Face ID at deletion; if it fails, the reader is told to remove Hifth from their Apple settings by hand |
| Implications | If the trade ever fails, fall back to: delete everything, and tell the reader how to remove Hifth themselves (Apple's note says exactly that) | Rests on a third party's documentation, not Apple's |
| For a hafiz | Tap delete, confirm, done | One extra Face ID, once, at the end |

A recommended the second; B the first. Apple's note settles it for the first (see below).

### How should hifth.app sign in, in Firefox? (later)

| | **The whole page goes to Apple and back** (recommended) | Apple's popup window |
| --- | --- | --- |
| Pros | No messages between windows to fail; less for Firefox's tracking protection to block | The page does not reload |
| Cons | One page reload; needs the server's own random value instead of a cookie | Forum reports of popups that never came back; Apple's staff say the popup's return address must be on the same site as the page |
| Implications | The server keeps a short-lived record of each sign-in it started, in its database | Commits us to Apple's sign-in script on hifth.app and to messages between windows |
| For a hafiz | One extra page load, once a month | A window that may do nothing |

No source settled this outright. The full-page trip is the safer default, and a ten-minute trial in Firefox settles it when website sign-in is built.

### What is the second way in, for readers without Apple? (later)

| | **A six-digit code by email** (recommended by both) | A one-time link by email | A passkey | Google |
| --- | --- | --- | --- | --- |
| Pros | Works in every browser, on Android and inside the app's page; nothing has to open the app from Mail; ours, so Apple's rule on other companies' logins does not apply | One tap | No email at all; Face ID or a fingerprint | Familiar to Android readers |
| Cons | Needs a real mail sender (Supabase's built-in one sends 2 an hour, only to team members); each code needs a limit on retries | Workplace and school mail scanners open the link first and use it up; the link must reopen the app, which needs set-up we do not have | The page's private address probably cannot use passkeys, so they would go through the app, and hifth.app would need an Apple link file it does not have today | Google blocks its sign-in inside app pages, so it needs a browser panel; one more company |
| Implications | Shares the mail sender with the notify list (its open sender decision) | — | A good second step a year from now, after a test | Only if Android readers ask for it |
| For a hafiz | Type six digits once, then stay signed in | Tap, unless the school's mail filter got there first | Fastest of all, once it works | Familiar |

Apple's rule that an app offering another company's login must also offer Apple's (or an equal) applies to logins like Google; our own email code is exempt.

### What else could be considered, and why is it not here?

- **Apple's iCloud user number as the account.** No sign-in on Apple devices, but nothing for the website. It is the own-device path, already planned.
- **Clerk and other hosted sign-in companies.** Clerk's free plan lacks Face ID sign-in in apps; the others were not looked at closely.
- **Lucia**, a sign-in library, closed in March 2025. Arctic, Oslo, Auth.js and OpenAuth are covered on the library page, [sign-in-library.md](sign-in-library.md).
- **An email link instead of a code.** Workplace and school mail scanners open the link first and use it up.

## Where did the two researchers agree, and where did they disagree?

The checker re-opened the sources behind every claim that would change the recommendation, every disagreement, and every claim that rested on a search snippet, on 2026-11-15. Quotes from web pages were read through a fetching tool that summarises the page, so a quoted sentence is that tool's reading of the page. Where it mattered, the page was re-read in its raw form.

### What did both of them say?

| What both said | Checked |
| --- | --- |
| In the apps, use Apple's own sheet; Apple's web button inside the page is ruled out | The page is served from the app's own private address (checked in the code); Apple's forum report of the iOS 17.1 failure re-read, with later reports of a fix in 17.2 that conflict |
| No build carries the Sign in with Apple permission today | Confirmed: the iPad and iPhone build has no permissions file; the Mac's is empty |
| Messages between page and app go one way today | Confirmed in the app's code |
| Cloudflare with its free database, our own code, recommended for accounts; never the existing Supabase store | Confirmed: that store's settings keep sign-ups off in three places, and the store check refuses any sign-up |
| Deletion inside the app is required; Supabase does not cut the Apple link | Confirmed: Supabase closed the request as "not planned" on 2023-12-19, saying apps must do it themselves |
| The client secret can be signed fresh for each call; Apple accepts one for six months at most | Not contested; from Apple's page |
| Apple sends the reader's name only at the first sign-in | Not contested; from Apple's page |
| The first unlock: your own marks following you to Firefox and a phone | Independent picks; matches the storage decision |
| A six-digit email code as the second way in | Supabase's built-in mailer sends 2 an hour, only to team members, so any option needs a real sender |
| Google blocks its sign-in inside app pages | Not contested |
| Apple's sign-in note lasts about ten minutes | **Not confirmed on any Apple page.** Both rest on other people's measurements; one library says five minutes |

### Where did they disagree, and what do the sources say?

| Question | A said | B said | What the checker found |
| --- | --- | --- | --- |
| How many steps are done? | 6 done, 18 left | 3 done, 20 in all | Bookkeeping, not disagreement. A's two code-side steps are real (checked in the files); A's "database chosen" was for shared copies, not accounts, and no database is connected yet. Merged as 5 done, split by milestone above |
| How should deletion cut the link with Apple? | Ask the reader to sign in again at deletion, then cut it; "Apple's own technote gives two ways" | Keep Apple's long-lived token from the first sign-in | **Apple's technical note (TN3194, first published 2025-10-03, re-read in full) backs B.** It says to trade the code at sign-in and "securely store the token response". It never mentions signing in again; its fallback, when no token exists, is to delete the data and send the reader to Apple's support page to remove the app by hand. A's route rests on Firebase's documentation, not Apple's |
| Who makes the one-off word and calls the server? | The app, keeping the session in the Keychain | The page, with the app only showing the sheet | Not settled by sources. WebKit's own bug list shows a page on an app's private address was given a secure standing in 2021, but nothing says the browser's scrambling code works there. A second WebKit bug (2021) shows such a page calling a website said it came from "null"; marked fixed, then reported back in a beta, with no later word. Recommended the app's way, with trial ⑤ |
| On the website, a full-page trip or a popup? | Full-page trip | Popup (in its drawing) | Not settled by sources. Apple's staff say the popup's return address must be on the page's own site; the one Firefox failure in that thread was a setup mistake, not Firefox. Full-page trip is the safer default |
| Should the synced copy be locked so we cannot read it? | Yes, locked on the device with a recovery code | It is a separate decision; in its first form we could read it, and the button must say so | A real choice for the owner, not a source question. Question ③ below |

### What did only one of them find?

| Only A | Checked |
| --- | --- |
| The notify list's server code calls Supabase's data door, but the checked-in settings say that door is off, and another design page says nothing uses it | **Confirmed as a contradiction in the files.** The live project was not looked at. On 2026-11-28 a local copy showed the list could not work; a fix is built. Question ⑦ below |
| Better Auth's website sign-in had the cookie fault, closed as fixed and reportedly reverted | Confirmed, and then superseded: the first fix was reverted on 2025-11-04, but a second fix that turns Apple's form into an ordinary page load was merged on 2025-11-05 and is still in the code. Read, not tried; one later "still failing" comment went unanswered. Checked 2026-11-18 in [library-check.md](../research/sign-in/library-check.md) |
| One forum report says the same person gets a different account number in the app and on the website | Apple's developer support says the same number is given when both belong to one team; the contrary forum thread (2019, plus a 2023 "same issue") has no cause or answer. **Unsettled; trial ④** |
| One Apple page says website sign-in needs an existing app in the App Store; another does not | **Confirmed: the two Apple pages disagree.** Unsettled; trial ⑥ |
| Keep only a scrambled copy of each session on the server; sessions renew on use and end after 60 days unused | Not contested; design detail. The scrambled copy is built; the code ends a session 60 days after sign-in with no renewal, and which of the two to keep is ⑫ |

| Only B | Checked |
| --- | --- |
| Testers do not need an account: TestFlight brings invitations and feedback | Not contested; the TestFlight plan agrees |
| An invite code to keep it to testers; a working test login for Apple's beta reviewers | Beta-reviewer failures rest on forum snippets; the test login is cheap insurance |
| Safari wipes a website's stored data after 7 days without a visit; whether that also happens inside an app's page is not confirmed | Not re-opened. The Keychain avoids the question either way |
| When a reader deletes their whole Apple account, our server gets a notice from Apple, but the app on the device does not; so the app checks at each launch whether the reader is still signed in | From Apple's page on account changes; A has the launch check too |
| The Mac app must go through TestFlight or the Mac App Store, because Sign in with Apple does not work for Mac apps sold outside the store (A only said to sign the Mac with the paid team) | **Confirmed.** Apple's table of Mac capabilities (raw page read) shows Sign in with Apple only for the paid program, not for outside-the-store distribution; Apple's developer support said "Sign in with Apple is not supported for Developer ID apps" (forum, July 2025). That today's home-signed build cannot use it either is an inference from the same table |
| Cloudflare's per-address limit on the free plan | **Not confirmed.** Cloudflare's pricing page does not mention it; only third parties say it is on the free plan. If not, the "are you a person" check and a database counter do the job |
| The database can be restored to any minute of the last week | Not re-opened |

## What would change the answer?

- **If the first unlock is the teacher link** and that link needs no account, sign-in waits again.
- **If the owner would rather not write the security parts ourselves**, a new Supabase project is next best. Never the existing one.
- **If the owner wants shared copies on Supabase after all**, the Supabase option gets simpler than splitting across two companies.
- **If trial ⑤ shows the page can scramble the word and call hifth.app normally**, the work can move into the page and share more code with the website.
- **If trial ④ shows different account numbers in the app and on the website**, link the two by email the first time, or ask the reader to sign in both ways once.
- **If trial ⑥ shows website sign-in needs an App Store app**, website sign-in waits for the first App Store release.
- **If the Mac app has to ship outside the App Store**, Mac readers sign in through a browser panel on hifth.app instead.
- **If the licence reading keeps testers away for months**, milestone 2 can wait, and the saved file covers your own devices meanwhile (iCloud would too, if it were built).

## What is this not settling?

- **When sign-in ships.** The storage decision ties that to the licensing question.
- **Which way a student's marks first reach a teacher** (sharing page ③).
- **Which company sends the email** (the notify list's open mail-sender decision).
- **The design of the recovery code** and the layout of a locked file, if ③ says locked.
- **Whether to add Google or passkeys** later.
- **Any legal advice.** Both researchers note that European data law treats religious data as a special kind needing explicit consent. That is a starting point for someone qualified.
- **The pitch build.** This is for the shipped app and its testers.

## Open questions, and what would answer each

These are tracked in the issue register, one row each, the way the sharing page's questions are. ①, ② and ③ are also rows in the decision register, and ② and ③ are drawn, one picture per option, on the options page ([sign-in-options.md](sign-in-options.md), served as [sign-in-options.html](sign-in-options.html), and on the site at <https://design.hifth.app/docs/design/sign-in-options.html>).

### ① What should sign-in unlock first? · **answered**

**Settled 2026-11-17 by the owner: your marks follow you.** Sign-in first unlocks one button that says what goes and to whom, so a reader's marks follow them from the iPad to Firefox and a phone. The alternatives were switching off a teacher link from anywhere, or nothing yet. Steps 6 to 15 are built toward this.

### ② Where should reader accounts live? · **answered**

**Settled 2026-11-18 by the owner: our own small code on hifth.app's Cloudflare account, with its free database.** jose checks Apple's note, sessions start from Lucia's free sample file, and the rest is ours, each security part with a test written first. Step 9 connects the database. What the owner weighed:

Recommended: our own small code on hifth.app's Cloudflare account, with its free database, next to the notify list and the planned shared copies. Alternatives: the same with a ready-made library, a new Supabase project, Firebase, or no accounts. Ours against a library is weighed part by part on the library page ([sign-in-library.md](sign-in-library.md)). The sharing page's ⑥ chose Cloudflare for shared copies only. **What would answer it:** the owner's pick. Then step 9 connects the database.

### ③ Should your copy on our server be locked so that we cannot read it? · **answered**

**Settled 2026-11-18 by the owner: not locked, at first.** The server's own encryption, and the button and the privacy label say plainly that we could read the copy. Locking can come later; each reader would then save a recovery code once, and nobody loses marks. What the owner weighed:

Locked: sealed on the device with a recovery code the reader saves once; the server holds a box it cannot open; lose the code and the synced copy is gone (the marks on the device are never at risk). Not locked: the server's own encryption, with a plain note on the button that we could read it. **What would answer it:** the owner's pick, before the first unlock ships. It does not hold up milestone 1.

### ④ Does one reader get the same account in the app and on hifth.app? · **open**

Apple's developer support says yes for apps and websites under one team; one forum thread says no, with no cause. **What would answer it:** sign in with the same Apple account on your iPad and on a hifth.app preview address, and compare the account numbers. Needs step 23's website setup first.

### ⑤ Can the page inside the app wait for the app's answer, and what address does it say it comes from? · **open**

**Answered on the Mac; the iPad is left.** No Apple page says the page gets a waiting answer from the app; WebKit bugs from 2021 show such a page calling a website said it came from "null". So step 7 did not lean on WebKit's own reply: the page gives each question an id and the app answers by calling back into the page with that id, which it could already do. In the real Mac app on 2026-11-18 the page asked, waited, and got the answer. The address question no longer matters, because the app, not the page, calls hifth.app. **What would finish it:** the same ask on your iPad (step 11), a few minutes.

### ⑥ Does website sign-in work before the app is in the App Store? · **open**

Apple's help page does not require it; Apple's set-up page says an existing App Store app is needed. **What would answer it:** set up the website's Apple name and try a sign-in on a hifth.app preview address.

### ⑦ Does the notify list reach Supabase through a door the settings say is closed? · **fixed**

The notify list's server code calls Supabase's data door with the public key, but the checked-in settings switch that door off, and the Supabase move page says nothing uses it. Either the settings file is out of date or the list does not work. **What would answer it:** the store check, which prints settings and never a row, compared against the settings file; then one test sign-up on the notify form. This matters before anything else is added to that project.

**Answered 2026-11-28: the list does not work as checked in.** The door was off, and the list's functions sat in the section the store check keeps closed, so every call would have failed. A fix is built and tried on a local copy: the door shows only a section of the list's own, holding its four functions and no table. Opening the door at all is the owner's call, so it is an open decision (`notify-list-data-door` in the decision register). See `docs/issues/notify-list-data-door.md`.

**Fixed 2026-12-05, live 2026-12-06.** The owner picked the list's own section (option A); the door now serves only it, the live door check finds 0 problems, and the first real sign-up was confirmed through it.

**Seen live 2026-12-01: it does not work there either.** The list is installed on the live project, but the Data API is off there, as the settings file says. Asking it for a function that does not exist gets 503 instead of "no such function", so the form could not keep a sign-up even once it opens. (Today a visitor sees "not open yet", because no mail sender is chosen; that is checked before the database is called. Corrected 2026-12-02.) `make hifth-app-list-door` checks this without reading or writing anything. It stays blocked on the owner's pick on the list's decision page, which on 2026-12-02 took in this session's two extra ways too: the web door for the whole database, and moving the list into Cloudflare's own database.

**Picked 2026-12-02: A**, the web door on but showing only the list's four functions, tried from outside with the site's public key on every database change and from the store check. It now waits on the owner pushing the change and the door setting to the live project.

### ⑧ Is the Sign in with Apple key file made and saved on Cloudflare? · **answered**

**Settled 2026-11-18 by the owner: yes.** Step 12. The owner made the key on Apple's site, the file was moved to its own folder outside the repo and made readable by its owner only, and the owner's save sent the key, its ID and the team ID to hifth.app's Cloudflare project as secrets. The check printed "set" for all three. The live site uses them from its first upload; until then sign-in stays off there. It is a different key from the App Store Connect one. Deleting an account needs it to cut the link with Apple, and Apple's review requires deleting an account.

### ⑨ May the accounts database be made on hifth.app's Cloudflare account? · **answered**

**Settled 2026-11-18 by the owner: yes.** Step 9: the free database chosen in ②, made with one command. It was made the same day: its three tables are in place and empty, and the site's settings name it. The release check allows that one database and no other. Sign-in is still off on the live site: nothing was uploaded, and the two switches that turn it on are not set there. Laptop trials keep using a local copy, so nothing in this work writes to the real one.

### ⑩ Has Apple been told where to send its notices, and is the tickets table in the real database? · **open**

The table half is done: on 2026-11-18 you said yes, and the tickets table and the table that counts sign-ins started are both in the real accounts database, empty. One step is left, and it is yours. Without it a reader's link with Apple can never be cut from our side. **You, on Apple's developer site:** under the app's identifier, Sign in with Apple, Edit, enter hifth.app's notice address (the deploy skill gives it in full) so Apple can tell us when a reader stops using Sign in with Apple with Hifth or deletes their Apple account.

### ⑪ What happens to a reader's cancel ticket if the Apple key file is ever replaced? · **fixed**

The ticket's lock is worked out from the Sign in with Apple key file, so there is no extra secret to keep. The cost, found in step 13: after a key swap the old tickets could not be opened, and nothing replaced them, because sign-in saw a ticket was kept and did not ask Apple for a new one. **Fixed 2026-11-18:** each sign-in now checks that the kept ticket still opens with today's key file. If it does not, the sign-in trades Apple's new one-time code for a fresh ticket, and swaps it in only once the new one is in hand, so a failed trade never loses the old one. A ticket that opens is left alone, and Apple is not asked again. Tested with a real lock and a replaced made-up key file: the second sign-in swaps the ticket, and "delete my account" can then hand it back to Apple. So a reader whose ticket went dead is mended the next time they sign in; until then their "delete my account" still deletes everything we hold and tells them to remove Hifth in their Apple settings. One small case is left, and needs no fix before launch: if Apple cuts the link but our delete then fails, the ticket left behind is dead, and a second try says the link was left, which is true.

### ⑫ How long does a sign-in last, and are old ones cleared out? · **open**

This page says a sign-in renews each time it is used, so an iPad stays signed in for months. The code gives a fixed 60 days and never renews, and nothing removes sign-ins or one-off words that have run out, so a list of when each device signed in builds up until the account is deleted. Found by the privacy draft (step 19), which follows the code. To settle: renew on use or keep the fixed length; then make the privacy page promise exactly that. The clearing half is done: since step 17, one-off words that have run out are cleared each time a new one is handed out, and since 2026-11-18 sign-ins that have run out, anyone's, are cleared each time someone signs in (tested). So the list of when each device signed in now holds only sign-ins still in use. What is left is your choice: renew on use, or keep a fixed 60 days.

**What it changes for a hafiz:** with a fixed length, an iPad in daily use is signed out every 60 days and the reader taps "Sign in with Apple" again (one sheet; the invite code is meant to be kept, which the iPad sitting ⑭ checks). With renewal, an iPad in use stays signed in, and only one left unused for 60 days signs out.

**What counts as "using" a sign-in today (read 2026-11-19).** The app shows its sign-in to hifth.app only to read or write the copy of the marks, and to delete the account. The marks copy waits on your yes for its table (㉑). Until then a sign-in is used for nothing day to day, so renewal would change nothing a reader sees. The two choices go together.

| | What it is | What it buys | What it costs | What it commits you to |
|---|---|---|---|---|
| **A. Keep a fixed 60 days** (recommended while sign-in is for invited testers) | What the code does now | Nothing to build. The privacy draft already says it word for word | A reader in daily use signs in again every 60 days | Only this page's "renews on use" line (in the table of earlier choices) changes. Comes back before sign-in opens to everyone |
| **B. Renew on use** | Each time the app reads or writes the marks copy, hifth.app moves the end date to 60 days from then, and its reply carries the new date, which the app saves | A reader in daily use is never signed out | About half a day, with tests on both sides: hifth.app's renewal, and the app saving the new date (today the app keeps the date it got at sign-in and drops the sign-in on that date, so a server-only change would not be enough). It does nothing until the marks copy is on | The privacy page's sentence becomes "60 days after you last used it". A sign-in someone copied off a device lasts as long as it keeps being used; sign-out, delete my account and Apple's notices still end it |
| **C. A longer fixed length**, such as a year | One number on hifth.app; the app already takes its end date from hifth.app's reply | Fewer sign-ins again, with nothing built | A sign-in copied off a device lasts a year | The privacy page's "60 days" changes to the new length |

Recommended: A now, since nothing uses a sign-in day to day until the marks copy is on; choose between A and B together with ㉑.

### ⑬ Does the app tell hifth.app when it signs a reader out by itself? · **fixed**

Found in step 15. At launch the app drops its saved sign-in when Apple says the reader has cut Hifth off, but it did not tell hifth.app, so the server's copy lived on until it ran out (Apple's own notice, ⑩, covers most cases). And the app only asked Apple at launch: a reader who cut Hifth off while the app was open stayed signed in until the next launch.

**Fixed 2026-11-18.** At launch, when Apple says the reader cut Hifth off or does not know them, the app now also tells hifth.app to end that sign-in, the same way "Sign out" does. It does not wait for the answer, so a launch with no connection is not slowed; the device is signed out either way. A sign-in that simply ran out tells hifth.app nothing, since hifth.app already turns it away. While the app is open, it listens for Apple's notice that the reader cut Hifth off. The notice does not say which Apple account it is about, so the app asks Apple about the reader signed in here, and signs out only if Apple says cut off or not known. If Apple says the reader still allows Hifth, or cannot say, nothing changes. Tested with made-up values, the tests watched failing first: a cut-off at launch reaches hifth.app; an allowed, unanswered or run-out sign-in sends nothing; the notice while open signs out only when Apple confirms; a notice with nobody signed in asks no one.

### ⑭ Does an iPad really stay signed in, and sign out when it should? · **open**

Step 15's code is tested with a stand-in Keychain and a stand-in Apple, so six things can only be seen on real devices, after the first real sign-in (step 11). Parked for one sitting with the iPad, each answer to become a test where it can: still signed in after quitting the app, after restarting the iPad, and some days later; signed out at the next launch after you remove Hifth under Sign in with Apple in the iPad's Settings; still signed in when opened in airplane mode; what a reader sees after deleting the app and installing it again; whether the store-signed Mac app can save its sign-in at all; and whether a tester's invite code, typed once, is still there after signing out and after a restart. Since step 16 there is one more: how the account section looks and reads inside the real app (Apple's button, the invite box, sign out, delete my account and the line that forgets a kept code), which so far was seen only with a stand-in app in a browser.

### ⑮ Could one person keep everyone else from signing in? · **answered**

**Settled by the owner on 2026-11-18: A, the invite code first.** It holds while sign-in is for invited testers; the question comes back, between B and C, before sign-in opens to everyone. Your step is ⑯, and what comes after is ⑰. The reasoning as it stood:

Yes, and on the free plan no limit on how often people ask can fully stop it. Here is why, in numbers.

The free database allows 100,000 writes a day, and starting a sign-in costs a handful of writes before the person has proved anything. So since step 17 the server starts at most 60 sign-ins in any ten minutes, for everyone together: at most 8,640 a day, which keeps the day's allowance safe. Without that, anyone could use the allowance up and stop every sign-in until midnight. But the 60 are shared by every reader, because we keep nothing about who is asking (no internet address, as the privacy draft promises). One ask every ten seconds is enough to take all 60. So one person with a script can keep new sign-ins out for as long as they keep asking, and a real reader who taps "Sign in" is told to try again. Readers who are already signed in are not touched, and neither are sign-out, delete my account or Apple's notices.

Cloudflare's free plan offers one limit per caller, and it helps less than it sounds: its shortest setting still lets one caller ask about once every ten seconds, which is the whole shared allowance. It is still worth adding, because it stops a flood from one place before it reaches our code (steps in the deploy-site skill, step 5).

What does stop it:

| | What it is | What it buys | What it costs | What it commits you to |
|---|---|---|---|---|
| **A. An invite code, checked first** (recommended for the tester stage) | An invite code for testers, checked before a sign-in is started, without touching the database. The server half is built and switched off (step 18); it comes on only when you set the codes on the site | Someone without a code cannot start a sign-in at all, so cannot use up the 60 | The app half of step 18 is still to build; a tester types a code once. Someone without a code can still send asks that are turned away, see below | Only holds while sign-in is for invited people. Opening sign-in to everyone reopens this question |
| **B. Pay for the bigger database plan** | Cloudflare's paid plan (about 5 dollars a month) allows far more writes, so the 60 can become thousands | The shared limit stops being something one person can reach by trickling | A monthly bill; a flood can still cost money | A paid plan to keep; the limit number becomes a setting to choose |
| **C. Have the app prove it is the real app** | Apple can vouch that a request comes from our real app on a real device | A script with no real device cannot use the proven door. It does not shut scripts out: readers who cannot show the proof still need a door (read 2026-12-23, see ⑰) | The largest build of the four, and it does nothing for a Mac below macOS 27 or a later website sign-in | A second door kept for ever, and a stored key for each install before anyone signs in |
| **D. Live with it** | Leave the shared 60 as the only guard | Nothing to do | Anyone who wants to can keep new readers from signing in | Fine for your own iPad; not for a release |

Recommended: A now, since step 18 builds the invite code anyway and only the place of the check changes; decide between B and C before sign-in opens to everyone.

One thing none of A to D removes. Every ask that reaches hifth.app runs our code, even one that is turned away, and Cloudflare's free plan runs our code 100,000 times a day (read 2026-11-18 on Cloudflare's pricing and limits pages; it starts afresh at midnight UTC; plain pages do not count). Past that, Cloudflare answers with an error page of its own until midnight, for sign-in, sign-out, delete my account and the notify form alike. I did not find on those pages whether a site like ours can be set to carry on without its code instead. This is where the free Cloudflare limit per caller earns its place: set as in the deploy-site skill, one caller gets at most about 17,000 asks a day through to the address that starts a sign-in, well short of the 100,000. It covers only that one address, so a flood aimed at the others would need the paid plan's wider rules.


### ⑯ Have the invite codes been made and set on the site? · **open**

Yours, before sign-in is switched on, since you chose invite codes (⑮, 2026-11-18). In your own terminal, run the command that makes the codes (the deploy skill, step 5, names it). It shows each code once: hand one to each tester, and keep one for Apple's beta reviewers, which goes in the review notes. Then set the one line it prints on the site. Until that line is set, anyone can start a sign-in once sign-in is on. The agent never runs the command for real codes and never sees them.

### ⑰ What stops one person keeping everyone out once sign-in opens to everyone? · **open**

Not urgent: it only matters on the day sign-in stops being for invited testers. The invite code (⑮) is what stops it today, and it goes away that day.

**Read on 2026-12-23, and now yours to pick** (waiting-list row D31): [the options page](sign-in-limit.md), from [the checked research](../research/sign-in-limit-consolidated.md). Two researchers working apart, then a checker who opened the sources again.

- **A third way turned up that needs neither B nor C:** the server writes nothing until Apple's signed answer has been checked. Both researchers found it on their own. Our code allows it (a sign-in's start writes only the ten-minute count and the one-time word), and the apps do not change. It is the recommended pick, on the free plan, with B kept as a switch.
- **C cannot be the only door.** Apple's 2026 talk says its app check works on a Mac only from macOS 27, and our Mac app supports macOS 14. Apple's own reference page still says no on any Mac. A website has no app to check. Nobody here tried it on a Mac.
- **No pick removes the limit of 100,000 code runs a day on the free plan.** A flood that size stops everything our server does until midnight UTC, today as well. Only B does, and it can be switched on the day it is needed.
- **Not checked:** whether Cloudflare's free limit rule is switched on (your step, the deploy steps, step 5; our records do not say it was added), and whether a request it blocks stays off the day's count.

Nothing is built until you pick. The build that follows has its own backlog row.

### ⑱ Can a tester make the app forget their invite code? · **fixed**

Yes, since 2026-11-18. The app keeps the typed code on the device so it is typed once, and such a kept item can outlive deleting the app. So when a code is kept, the account section (step 16) says so and offers to forget it. The page only ever hears whether a code is kept, never the code itself. Deleting the account forgets it too. The app's own tests and the page's tests cover all three. Whether a kept code really outlives deleting the app is one of ⑭'s checks on your iPad.

### ⑲ Should the sign-in button carry Apple's logo? · **open**

Yours, before the store apps show the button. Apple lets an app draw its own "Sign in with Apple" button only in black or white, with Apple's words, and with Apple's logo taken only from the artwork Apple hands out, never one we draw (Apple's design guide for Sign in with Apple, read 2026-11-18). That artwork is not in the repo, so today's button is black with the words and no logo. Three ways:

| | What a reader sees | Good | Costs |
|---|---|---|---|
| A. Apple's artwork | The black button with Apple's logo, the way every other app shows it | Looks like the button readers already trust | You download the artwork from Apple's developer site and say yes to its terms; it is then kept in the repo |
| B. Apple's own button | The button the system draws, with the logo, in the app's own screen instead of inside the page | Nothing to download; always matches Apple's rules | The account section's layout splits between the page and the app, a bigger change and harder to test |
| C. No logo | Today's black button with words only | Nothing more to do | Apple's guide describes only two kinds of home-made button, logo only and logo with words, and has no words-only kind; its reviewers judge every home-made button, so this risks a rejected build |

Recommended: A. It keeps the page as it is and matches what readers expect. Nothing in the app changes until you have the artwork.

### ⑳ Do the account words slow the app's start for readers who never see them? · **fixed**

No longer, since 2026-11-19. The account section's 41 English and Arabic sentences now live in a pack of their own, which the section fetches only once the app says there is something to show. A reader in a browser, where sign-in is never offered, never downloads them. The download at start-up went from 160.1 to 158.9 KB (zipped), against its 161 KB limit. That is the room the line telling a hafiz a mistyped verse link went nowhere was waiting for.

The whole app grew 0.9 KB, to 219.4 of its 220 KB cap, because the two small files each carry their own packing overhead. That cap counts both languages' words though a reader only ever fetches one, so the next addition to the app as a whole still needs room made elsewhere (the optimizing-performance skill's list of trims).

How it holds: the size check refuses a build whose start-up files carry the account words, and its own tests prove it does. The words check holds the pack to the same rules as the start-up words (every key in both languages, every plural complete) and refuses a sentence kept in both places. The plain-words test reads every pack. How to add a pack is in the languages design page (`docs/design/i18n.md`, "Words that load later").

### ㉑ May the table that keeps each reader's copy of their marks be added to the real accounts database? · **open**

Step 21b added one more table: it keeps one copy of a signed-in reader's marks, replaced whole each time they send a new one, and deleted with their account. It is built and tested on the laptop's local copy only. Your yes on 2026-11-18 covered the two sign-in tables, not this one, so it waits on a new yes. **You:** say yes in the chat, and it is added with the same one command as before, empty. Nothing uses it until the app's button (step 21c) is switched on, so there is no hurry; it only has to be there before the first upload with that button on. Without it, the button would fail on the live site and say so; no reader's marks would be lost, since the device keeps its own.

### ㉒ Can a bookmark or jump the reader deleted come back from an older copy? · **fixed**

No longer. Since step 21a a deleted note stays deleted when another device's copy is loaded in, because the device keeps each deleted note's id and when it went. Bookmarks and the jumps between look-alike verses now keep the same list, and the file a device saves (and the copy it sends to hifth.app) carries all three. So a bookmark deleted on the iPad stays deleted when the iPhone's older copy is loaded in, and a bookmark the iPhone deleted goes from the iPad too. A mark changed after it was deleted elsewhere stays: the later act wins. The list forgets a deletion after a while, like the notes' list.

Two things came with it:

- **Undo after a copy is loaded in changes only what Undo's own step changed.** Before, Undo put back the whole set as it was before the step, so a bookmark, note or jump that a file had brought in since was taken away again, and that would have been sent on to every device as a deletion. Now a mark the step did not touch stays as it is.
- **One rare gap is left, for jumps.** Two devices that each marked the same pair of look-alike verses before they ever shared a copy hold it under two names. When the copies meet, both settle on the same name, so a later deletion reaches both. Only when that name is already taken on one device does each keep its own, and then a deletion on one may not reach the other. It needs two devices to mark the same pair in the same moment, so it is noted here and not fixed.

### ㉓ Can a developer sign in without an Apple account? · **open**

Asked by the owner on 2026-12-01: a developer's key that signs in to one shared account, dev@hifth.app.

**The server half is built and tested; it is off until you switch it on.** Whoever sends a developer's key to the site gets a session on the one shared account, the same one for every key, for a week. Nothing about Apple is asked, so a developer or a test script can sign in on any device. The site keeps only the keys' scrambled copies, like the invite codes, so the setting is not a secret; the keys are. A wrong key is turned away before the accounts database is touched. "Delete my account" is refused on the shared account, so one developer cannot wipe it for the others, and no reader's Apple sign-in can ever land on it.

What to know before you switch it on:

- **Everyone with a key shares one copy of marks.** Whoever holds a key can read and replace the dev account's saved copy. Keep real reading out of it.
- **Switching sign-in on also opens Apple sign-in**, limited to invited testers while the invite codes are set (question ⑮).
- **The app has a box to type a key into (built 2026-12-02).** It sits under the Apple button in the account section. A test copy run from Xcode shows it whenever sign-in is on. The App Store copy shows it only when the launch file on hifth.app names `dev-keys` as well as `sign-in`. So a reader from the store never sees it unless you switch it on for a while, for testers. The key goes to hifth.app once and is kept nowhere on the device. After reopening, the app keeps the shared account without asking Apple, and the account still ends on its own date. Signed in this way, the section says the account and any copy of marks on it are shared. "Delete my account" answers that the shared account cannot be deleted.
- **hifth.app's own pages have no key box.** The site has no sign-in of its own in a browser, so a box there would need that first. It is a separate backlog row.

**You, when you want it** (each one is yours to say yes to):

1. In your own terminal: `make hifth-app-dev-keys` (`ARGS="--count 3"` for three). It shows the keys once and prints the setting's line.
2. Put that line on the hifth.app project as the `SIGN_IN_DEV_TOKENS` setting, with `SIGN_IN` set to `on`.
3. Upload hifth.app.
4. For testers on the App Store copy only: add `dev-keys` to the launch file's list beside `sign-in`. Take it out again when the testing is over.

To shut one key out, take its scrambled copy out of the setting; clearing the setting turns developer sign-in off.
