# What does signing in do, and where would your marks go?

*Written 2026-12-22. It is the eighth of the feature design pages the owner asked for on 2026-12-21 ([the list](feature-design-pages.md)): pictures of the feature, what it does, what feeds it, a sample of its data, and what a person must still check.*

*This note is the record. Its page is [accounts-and-marks.html](accounts-and-marks.html), on the site at <https://design.hifth.app/docs/design/accounts-and-marks.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are retaken by `scripts/shoot-accounts.mjs`.*

> [!tip] Short version
> **Signing in is built, and switched off.** No reader can sign in today. No reader ever has. The website cannot show it at all: the Account section is drawn only inside the iPad, iPhone and Mac apps.
> **What it would do once on:** Sign in with Apple, with no name and no email asked for. Then one button, "Keep a copy of my marks on hifth.app". Press it on each signed-in device and each one ends with every mark.
> **Nothing is automatic.** Marks leave a device only when that button is pressed. Sign out and "Delete my account" are in the same section.
> **The copy is not locked.** The person who runs Hifth could read it, and the button says so. That was decided on purpose.
> **What this page found:** eleven gaps, each on the backlog. The four that matter most are places where a reader would be told something that is not true: after the copy is switched off again, after an account is deleted on another device, about backups, and on the privacy page the minute sign-in is switched on. The last is fixed: the upload now refuses that switch while the page still says there are no accounts. So is the info panel's own "No account, no server" line, and so is the apps' privacy file: sign-in cannot be switched on while it lists nothing collected.

```mermaid
flowchart TD
  press["You press Sign in with Apple<br/>in the iPad, iPhone or Mac app"]
  apple["Apple's own sheet asks you<br/>no name and no email are asked for"]
  site["hifth.app checks Apple's note<br/>and makes an account: two numbers and a date"]
  dev["This device keeps the sign-in<br/>in its keychain, for 60 days"]
  copy["One button, only if you press it<br/>a copy of your marks goes to hifth.app"]
  other["Your other signed-in device<br/>presses the same button<br/>and has every mark too"]
  press --> apple --> site --> dev
  dev -.-> copy -.-> other
```

## What do the words on this page mean?

- **Marks:** what a reader leaves on the page: bookmarks, notes on a passage, marked mistakes, and jumps between look-alike verses. Not highlights, and not the record of what was opened.
- **Hafiz:** someone who has memorised the Qur'an and keeps it by revising.
- **Sign in with Apple:** Apple's own sign-in. Apple tells the app that it is you; the app never sees your Apple password.
- **The launch file:** a small public file on hifth.app that the store apps read each time they open. It can switch parts of the app on or off without a new version.
- **Keychain:** the locked store an Apple device gives each app for small secrets.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **Today, nothing.** Marks live on the device they were made on. A mistake marked on the iPad is not on the iPhone. The only way across is "Save to a file" on one and "Load a file" on the other.
> **Once it is on:** a hafiz who revises on an iPad at home and an iPhone on the way presses one button on each, and both hold every bookmark, note and marked mistake. A mark removed on one is removed on the other.
> **What it would still not do:** keep the two in step by itself. Each press is a fresh copy. And it does not reach Firefox or an Android phone: no browser can sign in.

## What does a reader see today?

![The info panel at a phone's width, scrolled to its lower half: Getting started, Mus'haf, then "Something not working?" with Report a problem, Help and support and Privacy policy, then "How you use the app". No section is headed Account.](accounts-and-marks/today.png)

*The info panel today, in a copy built like the first store release. In a test browser at a phone's width. There is no Account section.*

Nothing. The website is the only build a reader has today: no store app has been uploaded to Apple. The store apps as they are built today show nothing either:

| Build | Is the sign-in code in it? | Does a reader see it? |
| --- | --- | --- |
| The website | The page's half is, but it can never draw | No |
| The iPad, iPhone and Mac store apps, as built (none is in a reader's hands) | All of it | No: switched off by the launch file |

Looked at on the live site on 2026-12-22, with two read-only requests: the launch file names nothing to switch on, and the address that holds a reader's copy answers "not found", which is what the server's code answers while its own switch is off.

## What would a reader see once it is on?

> [!warning] No real sign-in is in these pictures, and none has ever happened.
> The section is drawn only inside the apps, and only when switched on. So these pictures play the app: a small script answers the page's questions the way the app would, from a made-up state. No Apple account, no server and no code is used. They are the real page, in a test browser at a phone's width. They are not pictures of an iPad or an iPhone.

[![The Account section signed out. "Signing in is optional, and nothing in Hifth needs it yet." Then a paragraph saying what signing in sends hifth.app: a number Apple makes for you and a one-time code, no name and no email. Then a black button, Sign in with Apple.](accounts-and-marks/signed-out.png)](accounts-and-marks/signed-out.png)

*Before signing in. What leaves the device is said above the button, before it is pressed.*

[![The same section with a box added above the button, headed Invite code: "Sign-in is open to invited testers for now. Type the code you were given."](accounts-and-marks/invite.png)](accounts-and-marks/invite.png)

*A tester is asked for a code. The box shows only after hifth.app asks for one.*

[![The section signed in. "You are signed in on this device." Then what hifth.app keeps, ending "It keeps none of your marks or notes." Then a paragraph on keeping a copy, saying the copy is not locked and the person who runs Hifth could read it. Buttons: Keep a copy of my marks on hifth.app, Sign out on this device, Delete my account.](accounts-and-marks/signed-in.png)](accounts-and-marks/signed-in.png)

*Signed in. The section says what hifth.app keeps, then offers the copy and says who could read it.*

[![The same section after the copy is kept. The paragraph now ends "It also keeps a copy of your marks and notes, last kept Mar 20th, 2026." A new button, Delete the copy on hifth.app. A note at the foot: "A copy of your marks is kept on hifth.app, and this device now has every mark in it."](accounts-and-marks/copy-kept.png)](accounts-and-marks/copy-kept.png)

*After keeping a copy. One press fetches the copy already there, puts the two together, sends the result and loads it here.*

[![The section signed in, with keeping a copy switched off. The paragraph ends "It also keeps a copy of your marks and notes, last kept Mar 11th, 2026." One button about the copy: Delete the copy on hifth.app. No button to keep a copy. Below it, Sign out on this device and Delete my account.](accounts-and-marks/copy-still-there.png)](accounts-and-marks/copy-still-there.png)

*Keeping was switched off again after the reader kept a copy. The section still names the copy and its day, and offers to delete it. It does not offer to keep one. Open question ① below was this state.*

[![The section after Delete my account is pressed. It asks: "Delete your account? Everything hifth.app keeps about you is deleted, and every device is signed out. The marks and notes on this device are not touched." Buttons: Yes, delete it, and Keep my account.](accounts-and-marks/delete-ask.png)](accounts-and-marks/delete-ask.png)

*"Delete my account" asks once more, inside the section. Two of the sentences in this picture are questions ② and ③ below.*

## What is kept, where, and who could read it?

| What | Where | Could the person who runs Hifth read it? | Until |
| --- | --- | --- | --- |
| **The sign-in**, a long random code | The device's keychain. hifth.app keeps only a scrambled copy that cannot be turned back | No. The scrambled copy cannot sign in as you | 60 days after signing in, or sign-out, or the account is deleted |
| **Two numbers and a date:** the number Apple makes for you, an account number of our own, the day the account was made | hifth.app | Yes | The account is deleted |
| **When each device signed in** | hifth.app | Yes | 60 days, then cleared the next time anyone signs in |
| **A ticket from Apple**, used only to remove Hifth from your Apple account | hifth.app, locked | Only with both the database and a secret the database does not hold | The account is deleted |
| **The copy of your marks**, only if you press the button | hifth.app, **not locked** | **Yes.** The button says so | You delete the copy, or the account |
| **A tester's invite code** | The device's keychain. hifth.app keeps a scrambled list of good codes, not who used which | No | You press "Forget the invite code", or delete the account |
| **Backups** of the account, the ticket and the copy | The owner's laptop and private iCloud folder, locked | With the unlock key | 30 days |

Our code keeps no name, no email, no device name and no internet address. Cloudflare, which hosts hifth.app, sees each request arrive. Apple knows you use Sign in with Apple with Hifth.

The copy holds marks and nothing else. The server refuses a file with any other part, so the record of what you opened can never ride inside it.

### What would one reader's rows look like?

> [!warning] These rows are written by hand to show the shape. They are not copied from any database, and no reader has an account.

```json
{
  "account":  { "id": "acct-made-up-01", "apple_user": "made-up-number-from-apple", "created_at": 1773997200 },
  "sign-in":  { "token_hash": "made-up-scrambled-copy", "account_id": "acct-made-up-01", "created_at": 1773997200, "expires_at": 1779181200 },
  "ticket":   { "account_id": "acct-made-up-01", "sealed": "made-up-locked-text", "created_at": 1773997200 },
  "copy":     { "account_id": "acct-made-up-01", "number": 3, "saved_at": 1774011600000,
                "marks": "{ \"kind\": \"hifth.bookmarks\", \"version\": 3, \"bookmarks\": [...], \"notes\": [...], \"removed\": [...] }" }
}
```

The copy's number goes up by one each time it is kept. A device that built on an older number is told to fetch again, so two devices pressing at once cannot write over each other.

## What leaves the device, and when?

| When | What leaves | To whom |
| --- | --- | --- |
| Each time a store app opens | A plain request for the launch file. Nothing about the reader | hifth.app |
| You press "Sign in with Apple" | The invite code if there is one; then Apple's signed note and a one-time code | hifth.app and Apple |
| Each time the app opens while signed in | A question to Apple, on the device: is this reader still allowed? | Apple |
| The Account section is drawn while signed in | The sign-in, to ask whether a copy is kept and when. The reply carries the copy back to the app. Where keeping is on, the app hands it to the page; where it is off, the page is told only the day | hifth.app |
| You press "Keep a copy of my marks on hifth.app" | Every mark on this device, put together with the copy already there | hifth.app |
| You press "Delete the copy", "Sign out" or "Delete my account" | The sign-in only | hifth.app |

Nothing sends the marks except the press. The page itself never holds the sign-in, Apple's number or the invite code; the app keeps them and answers the page yes or no.

> [!note]- How two sets of marks are put together
> A mark in either set arrives. A mark in both keeps the one changed last. A mark removed on either side is removed, unless it was changed after it was removed. A removal is remembered for a year, so a device that was away for months still hears of it.

## What switches it on?

Four things, each off today. They are the owner's steps, in this order:

| Step | What it does | Today |
| --- | --- | --- |
| **The server's switch** | Opens hifth.app's sign-in addresses. Until then each answers "not found" to anyone who has not signed in before (question ⑥) | Off (looked at on the live site, 2026-12-22) |
| **The launch file names sign-in** | The store apps draw the Account section | Off (the live file, the same day) |
| **The copy's table is added to the real database** | "Keep a copy" has somewhere to keep it | Not done, as recorded in the sign-in note's open question (the table was built on 2026-11-19). Waits on the owner's yes |
| **The launch file names the copy too** | The store apps draw the "Keep a copy" button | Off. The check on the launch file refuses that name today: open question ⑤ |

A list of good invite codes on the server makes sign-in open to testers only. With no list, anyone could start one.

As recorded, and not looked at today: Apple's address for telling hifth.app that a reader left is not yet registered with Apple; the invite codes are not yet made; Apple's logo for the button is not yet in the app. Each is on the App Store launch goal as the owner's step.

> [!note]- The settings by name, for whoever switches it on
> No value is written here or anywhere in the repo's plain files.
>
> | Name | Kind | What it does |
> | --- | --- | --- |
> | `SIGN_IN` | server setting | `on` opens every sign-in and marks address |
> | `APPLE_APP_IDS` | server setting | which apps Apple's note may be for |
> | `SIGN_IN_INVITES` | server setting | scrambled copies of the good invite codes |
> | `SIGN_IN_DEV_TOKENS` | server setting | scrambled copies of developers' keys, for one shared test account |
> | `on: ["sign-in"]`, then `"marks-copy"`, `"dev-keys"` | the launch file | what the store apps draw |
> | `HIFTH_SIGN_IN_URL` | launch setting of a laptop build | names a server to try against. The release check refuses a store build that holds it |
>
> The steps are in the deploy-site skill.

## What checks hold it?

> [!note]- 366 tests, all with stand-ins
> Counted 2026-12-22 by counting test lines in each file.
>
> | Layer | Tests | Ran today? |
> | --- | --- | --- |
> | The page (the section, its questions to the app, putting two sets of marks together) | 92 in six files | Yes: the two changed files after questions ① and ③ were fixed, the rest in the full check before the morning's push |
> | The built page in a browser | 9 | Yes, after questions ① and ③ were fixed, in four test browsers. (This row said 6 before; it was two short) |
> | The app (Apple's sheet, the keychain, staying signed in, the launch file's switch, the copy, invite codes, developers' keys) | 112 in six files | Yes, after question ① was fixed (all 307 of the apps' unit tests passed, on this Mac) |
> | hifth.app's server, against a local database built from the real table files | 153 in eight files | Yes, after questions ①, ③ and ⑥ were fixed |
>
> **What no test does.** Every layer plays its neighbours: the page's tests play the app, the app's tests play Apple, the keychain and the server, and the server's tests play the device. No test puts the three together. One browser test presses "Delete the copy"; none presses "Keep a copy". Nothing has run against the real Apple, a real keychain or the real hifth.app.
>
> The privacy check lists the three files that may ask the app an account question, and refuses any other.

## What must a person check?

| Check | Where it stands |
| --- | --- |
| The first real sign-in on an iPad: Apple's sheet shows, the section changes, the app stays signed in after a restart, sign-out and delete work, Apple's settings show and then drop Hifth | Never run. On the by-hand list since this page was written |
| A developer's key signs a device in to the shared test account | Never run. On the by-hand ledger, waiting |

### What stands between today and switching it on?

The owner's steps above, the first real sign-in, and the privacy page: it says today "Hifth has no accounts yet", and promises to say what an account stores before sign-in opens. Its new wording is a draft with questions for the owner. Open question ② below should be closed first, because it is a sentence a reader would be shown. Questions ①, ③ and ⑥ were closed the day this page was written.

## Open questions, and what would answer each

### ① A reader with a copy is told "It keeps none of your marks" once the copy is switched off again · **fixed**

```mermaid
flowchart LR
  off["Keeping is switched off<br/>in the launch file"] --> ask["The app asks hifth.app:<br/>is a copy there?"]
  ask -- "yes, kept on a day" --> held["The section names the day.<br/>One button: Delete the copy"]
  ask -- "no copy" --> none["It keeps none of your<br/>marks or notes"]
  ask -- "cannot tell" --> quiet["Nothing is said about the marks.<br/>Nothing is offered"]
```

**The rule, written once.** Pulling a feature back stops new use. It never hides what a reader already has on hifth.app, and never blocks removing it. Question ⑥ is the same rule from the server's end.

> [!note]- What was wrong, what changed, and what checks it
> **What was wrong.** With keeping switched off in the launch file, the app answered "off" to the page's question about the copy without asking hifth.app. The section then said "It keeps none of your marks or notes" and drew no "Delete the copy" button, while the copy was still there. The reader's one way to remove it was "Delete my account". Found 2026-12-22 by reading the code.
>
> **What changed, the same day.**
> - The app answers one more question, for a signed-in reader only: is a copy there? It asks hifth.app and hands the page the day the copy was kept. None of the marks reach the page.
> - The page asks it when keeping is off. "It keeps none" is now said only when hifth.app says so.
> - When the app cannot tell (no connection, hifth.app's own switch off, an older app that does not know the question), the section says nothing about the marks and offers nothing.
> - The section no longer waits for that answer. It is drawn at once, with "Sign out" and "Delete my account", and the line about the marks is added when hifth.app answers.
> - When hifth.app says it no longer knows this device's sign-in, that is not read as "no copy". The section asks the app again and shows signed out. This is what closed question ③.
> - An answer that arrives late, after the reader signed out and in again, is not drawn.
> - Before the copy's table is in the real database, hifth.app answers "no copy" on purpose and writes a log line, and a delete is taken as done. Any other database failure still fails loudly.
>
> **What checks it.** Twenty-two new tests for this question and question ③: eleven for the page, one for the built page in a browser, six for the app, four for the server. Seen failing first, each for its real reason: ten of the page's eleven, the browser test (on a build of the page as it was), the app's six, and the server's test for a read and a delete before the table exists. Passed when written, so they only guard an edge: one page test (the new question is not asked while keeping is offered) and three server tests (keeping before the table exists fails loudly; another database failure is not passed off as "no copy"; a deleted account's other device is refused). The picture above is the real page with a stand-in app, in a test browser.
>
> **Not checked.** No real sign-in has happened, so this state has not been seen in an app, on a device or against the real hifth.app. Readers have none of it: sign-in is switched off, and the app's half needs a new app version.
>
> Backlog row `account-says-no-copy-after-copy-switched-off`.

### ② "Everything hifth.app keeps about you is deleted" leaves out the backups · **open**

The backups hold the account, the ticket and the copy for 30 days. The words on the delete button, the privacy draft and the live privacy page do not mention them. The owner chose 30 days on 2026-12-08, and the backup script records why: a reader who leaves is gone from every copy within a month. This is a promise to readers, so the pick is the owner's:

| | A. Say it | B. Remove from backups at once | C. Leave the words |
| --- | --- | --- | --- |
| What a reader is told | "…deleted now, and gone from our backups within 30 days" | "Everything is deleted", and it is true | "Everything is deleted", which is not yet true for 30 days |
| Cost | Two sentences, in two languages, and one on the privacy page | The backups are locked files: each would be opened, changed and locked again. A new way for a backup to go wrong | None |
| *For a hafiz* | Knows the real date | The plainest promise | Is told something untrue |

Recommended: A. Backlog row `delete-words-leave-out-backups`.

### ③ After "Delete my account" on one device, another device still says "You are signed in" · **fixed**

```mermaid
sequenceDiagram
  participant A as iPad
  participant S as hifth.app
  participant B as iPhone
  A->>S: Delete my account
  Note over S: every sign-in of this account is forgotten
  Note over B: the Account section is opened
  B->>S: is a copy of my marks kept?
  S-->>B: this sign-in is no longer known
  Note over B: the app drops its sign-in.<br/>The section offers "Sign in with Apple"
```

> [!note]- What was wrong, what changed, what is left as it is
> **What was wrong.** The words promise "every device is signed out". On the server that was true at once. But the app answered "signed in" from its own keychain and did not ask the server, so the other device went on saying "You are signed in on this device".
>
> **What changed (2026-12-22, with question ①).** While signed in, the section now asks hifth.app about the copy each time it is drawn, whether keeping is on or off. A refusal makes the app drop its sign-in, and the section asks the app again and shows signed out. It never says "keeps none" on the strength of a refusal.
>
> **Left as it is.** The other device finds out when its Account section is next opened, not before. Nothing else in the app says "signed in". A tester's invite code stays on that device, with its "Forget the invite code" button.
>
> **What checks it.** Three page tests and one app test, each seen failing first. One server test in two cases (with and without the copy's table): a deleted account's other device is refused. It passed when written, because the server already did this. No test puts the two devices and the server together, and it has never been seen on real devices. It needs an app version with this change; no reader has one.
>
> Backlog row `second-device-still-says-signed-in-after-delete`.

### ④ The minute sign-in is switched on, the privacy page would say there are no accounts · **fixed**

The privacy page says "Hifth has no accounts yet", and promises to say what an account stores before sign-in opens. The switch-on steps did not name the page. **Fixed the day this page was written:** an upload whose launch file switches sign-in on is now refused while the privacy page, in either language, still says there are no accounts. Two tests, each seen failing first. Two more things had the same fault: questions ⑩ and ⑪. Backlog row `switch-on-leaves-three-sentences-untrue`.

### ⑤ The copy and the developers' keys cannot be switched on in a store app: the check refuses their names · **open**

The apps wait for the launch file to name the copy, and to name the developers' keys. The check that guards the launch file accepts one name, sign-in, and its test asserts that the copy's name is refused. The check last changed on 2026-11-18; the app learned the copy's name the next day. Nothing says whether the short list is a lock kept on purpose until the copy's table has the owner's yes, or was never widened. It is left as it is. The pick is the owner's: widen it when the copy's table is approved, or now. Backlog row `launch-file-check-refuses-the-copy`.

### ⑥ Turning the server's switch off would lock signed-in readers out of deleting · **fixed**

```mermaid
flowchart TD
  off["The server's switch is turned off again"] --> who{"Who is asking?"}
  who -- "a reader who signed in before" --> take["Still works: see my copy, delete my copy,<br/>sign out, delete my account"]
  who -- "a reader who signed in before" --> stop["Closed: keep a new copy"]
  who -- "anyone else" --> nf["Not found, at every address"]
  off --> apple["Apple says a reader left:<br/>still acted on"]
  off --> new["Nobody can start a new sign-in"]
```

The same rule as question ①, from the server's end.

> [!note]- What was wrong, what changed, what is left as it is
> **What was wrong.** With the server's switch off, every address answered "not found", the deleting ones included. A signed-in reader pressing "Delete my account" would have been told it could not be deleted just now. Found 2026-12-22 by reading the code.
>
> **What changed, the same day.** With the switch off, a request that carries a live sign-in still gets through the four addresses that show a reader their copy or take something away. Keeping a new copy and starting a sign-in stay closed to everyone. Apple's signed word that a reader left is still acted on. Anything else hears "not found", so nothing changes for a stranger, or for today's live site, where nobody has signed in.
>
> **Left as it is.** With the switch off, a device whose sign-in hifth.app no longer knows (it ran out, or the account was deleted on another device) also hears "not found". Its section goes on saying "signed in" and says nothing about the marks, until the switch is on again. With Apple's settings taken away as well, deleting still deletes everything here and tells the reader to remove Hifth in their Apple settings.
>
> **What checks it.** Eight server tests. Five were seen failing first: see and delete the copy, delete the account, delete it without Apple's settings, sign out, Apple's notice. Three passed when written and guard the edges: a stranger still hears "not found" at the delete address, a notice Apple did not sign hears "not found", and nobody can start a new sign-in. Two of the eight replaced older tests that pinned "not found" for everyone.
>
> **Not checked.** Never run against the real hifth.app. The live site gets this with its next upload; it has no accounts, so nothing changes there until sign-in has been on.
>
> Backlog row `server-switch-off-blocks-deleting`.

### ⑦ Stopping Sign in with Apple from Apple's settings leaves the copy of the marks on hifth.app · **open**

When a reader removes Hifth in Apple's settings, Apple tells hifth.app. The server then ends every sign-in and drops the ticket. The account stays, and so does the copy. Signing in again finds both. The privacy draft says the account stays; it does not say the copy does. Whether a reader who cut the link expects the copy to go is the owner's pick. Backlog row `apple-cut-off-keeps-the-copy`.

### ⑧ Two small sentences in the section do not fit what happens · **open**

"Too many sign-ins were started just now. Try again in ten minutes." is fixed, though the server sends the real wait, which is ten minutes at most and usually less. "Signing in is optional, and nothing in Hifth needs it yet." stays the same once the copy is on, when signing in is what the copy needs. Backlog row `account-section-two-sentences-do-not-fit`.

### ⑨ Other older records still describe sign-in as it stood in November · **open**

Checked the day this page was written: the launch design page still heads two items "Sign-in is not built yet" and "A reader could not delete their account inside the app", and both are built and switched off; and the decision index has no row for invite codes, developers' keys and their shared account, backups kept 30 days, or how long a sign-in lasts. A read of the other records listed more: places where the privacy draft, the note on iCloud, two backlog rows and the code map's entry lag the code. Those were not checked here; each is checked when it is corrected. None is on a page a reader is sent to. Backlog row `older-sign-in-records-are-stale`.

### ⑩ The info panel said "No account, no server" beside its own Account section · **fixed**

The panel has a line about Hifth itself, lower down than the Account section: "No account, no server, no tracking." It is true in a browser and wherever sign-in is off. Once the Account section is drawn it is not. The line is inside the app, so no upload of hifth.app could have changed it. **Fixed 2026-12-22, after this page was first published:** while the Account section is drawn, the section hands the panel its own line to say in its place, and takes it back once sign-in is no longer offered. Three page tests and two tests in a browser. The test of the new line was seen failing first, on the page and in a browser. One other page test was red before the fix only because a helper it called was out of its reach, which proves nothing about it. The last two are guards that passed before the fix too.

![The panel's line as it is today: "Hifth is a navigation instrument for the mus'haf: pick an ayah and it takes you to its mutashabihat. No account, no server, no tracking. The pages and the data are loaded onto your device."](accounts-and-marks/line-today.png)

*Today, in a plain browser.*

![The same line while an account is offered: "No tracking. Signing in is optional, and the Account section above says what hifth.app keeps."](accounts-and-marks/line-offered.png)

*While an account is offered. A test browser, with the app's answers played by a script, as above.*

Backlog row `sign-in-on-leaves-two-app-sentences-untrue`.

### ⑪ Sign-in could be switched on while the apps' privacy file still lists nothing collected · **fixed**

Each app carries a small file, read by Apple, that lists what the app collects. Today it lists nothing, which fits: nothing a reader writes leaves the device. [Apple counts data as collected](https://developer.apple.com/app-store/app-privacy-details/) when it is sent off the device and kept longer than it takes to answer the request. An account's number kept on hifth.app is that, and so is a kept copy of marks. An earlier draft already says which lines the file gains and when ([the privacy draft](sign-in-privacy-draft.md), not yet a page of its own). What was missing was anything holding the switch and the file together. **Fixed 2026-12-22:** the upload of hifth.app now refuses a launch file that switches sign-in on while the apps' privacy file lists nothing collected. The test was seen failing first. Its limit: it reads the file as it is checked in, so it catches the switch being flipped before the file was changed. It cannot see which version of the app a reader has; the file must be right in a version readers already have, which is one of the owner's switch-on steps. The store listing draft says "no account" too; that is on [the apps page](the-apps.md), question ③. Backlog row `privacy-file-when-sign-in-is-on`.

### Corrected the day this page was written

- **The owner's steps to switch sign-in on had no row on the waiting list**, and the first real sign-in on an iPad was on no by-hand list. Each now has its line.
- [The page of sign-in options](sign-in-options.md) has a dated box: its drawings show Firefox signing in, which no browser can do in what was built; and it lists highlights among the marks, which the copy does not hold.
- The working note on building sign-in has a dated box over its opening, which still said "None of the sign-in code exists yet".
- The storage decision's dated line, written earlier the same day, said the store apps "have had sign-in since November 2026". The code has; no reader has. It is corrected, and so are two rows on the page for the record of what was opened.
- The code map's entry for accounts named a limit that counts "waiting" sign-ins (it counts every one started in ten minutes) and said the real database waited on a yes it got on 2026-11-18.

### Already asked on other pages

- **No browser can sign in.** The decision's own label is "Your marks follow you to Firefox and a phone". Today the copy moves marks between the iPad, iPhone and Mac apps only. Website sign-in is later work: backlog rows `sign-in-web-before-store` and `sign-in-same-account`.
- **A sign-in ends 60 days after it starts, in daily use or not.** The design said it renews with use. Three options are drawn: backlog row `sign-in-session-length-and-clean-up`.
- **The Mac store app asks for Sign in with Apple, and the release check would call that a permission nobody chose:** backlog row `launch-mac-links-and-sign-in`.
- **A reader's own iPad and Mac keeping in step through their own iCloud** is a separate design: six open questions, two blocked steps, and no code (a search of the apps, the website and the shared code for Apple's iCloud calls found none). It is not this copy.

## What is this not settling?

- Whether sign-in is switched on, and when. That is the App Store launch goal's.
- Sign-in on the website, by email, or with any company other than Apple.
- Locking the copy so that we cannot read it. That was decided on 2026-11-18: not locked, and the button says so.
- Sharing marks with a teacher or another reader.
