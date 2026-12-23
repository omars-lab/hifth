# How does a link open the same place for someone else?

*Written 2026-12-22. It is the tenth and last of the feature design pages the owner asked for on 2026-12-21 ([the list](feature-design-pages.md)): pictures of the feature, what it does, what feeds it, a sample of its data, and what a person must still check.*

*This note is the record. Its page is [links-and-sharing.html](links-and-sharing.html), on the site at <https://design.hifth.app/docs/design/links-and-sharing.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are retaken by `scripts/shoot-links.mjs`.*

> [!tip] Short version
> **A link is a place.** It names a mus'haf and a page, a verse or a passage. Opening it puts the reader on that place, with the verse chosen.
> **Share hands over a link and a few words.** Never a picture, never the verse's words, never the sender's marks or notes.
> **Readers have this today on the website.** hifth.app runs the code this page describes since its upload of 2026-12-22: the share sheet offers two choices and no roots (seen that day in a test browser on a new visit; a reader who had the app open gets it when the app takes its update). The old website address runs the same code.
> **Other apps can send Hifth a link, and ask it where it is.** That half lives in the iPad, iPhone and Mac apps, which no reader has yet.
> **Sending your marks to a teacher is not built.** It is a plan, and the front page says "coming next".
> **What this page found:** four gaps, each on the backlog. The one a reader would care about: a link copied from a verse's menu carries the look-alike verse the sender hopped from, and nothing says so (run in a browser).

```mermaid
flowchart TD
  view["What is on screen<br/>a page, a verse<br/>or a passage"]
  link["A link<br/>the mus'haf and the place<br/>shared or copied"]
  same["The same place<br/>for whoever opens it<br/>the verse chosen"]
  view --> link --> same
```

## What do the words on this page mean?

- **Mus'haf:** a printed copy of the Qur'an, page for page. The app draws its pages.
- **Hafiz:** someone who has memorised the Qur'an and keeps it by revising.
- **Look-alikes (mutashabihat):** verses that read almost the same. The app lists them for a verse and jumps between them.
- **A hop, a trail:** a jump from a verse to one of its look-alikes is a hop. The hops made in one sitting are the trail.
- **Website link:** a link any browser opens.
- **App link:** a link that starts with the app's own name, `hifth:`. Only a device with the app can open it.
- **The link contract:** one file that lists every form an app link may take, with examples. The apps and the tests are held to it.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **Sending a place takes one press.** A hafiz who slips between two look-alike verses can send a friend or a teacher the exact verse, with its look-alikes showing when it opens.
> **A link never tells on them.** It carries where they were. It does not carry their mistakes, notes, bookmarks or the record of what they revised.
> **One thing it can carry without saying:** the look-alike verses they hopped through to get there (question ①).
> **What it does not do yet:** send their marks to a teacher. Nothing built does that.

## What does a reader have today?

| Where | What it has | Who has it |
| --- | --- | --- |
| The website, hifth.app | links for every place, and the share sheet with two choices, no roots (seen 2026-12-22 on a new visit, after that day's upload) | every reader |
| The old website address | newer code, under a "Hifth has moved" card: its sheet offers two choices, no roots (seen 2026-12-22). It still gets a copy on each merge | anyone who opens an old link |
| The iPad, iPhone and Mac apps | the same, plus Apple's own share window, app links, and answers to other apps | nobody: no build has been uploaded ([the apps page](the-apps.md)) |

## What does it look like?

The pictures are a test browser at a phone's width, taken on 2026-12-22. They are not a phone. The first is the live website. The rest are today's code served on this laptop, so the address in the preview card is the laptop's own; on hifth.app it reads hifth.app.

![The live website on a phone: a verse washed in orange, and below it a sheet titled "Share this ayah as a link" with a preview card, three choices (The ayah as it is, Its look-alikes, Its roots) and two buttons, Website link and App link.](links-and-sharing/share-today.jpg)

*What a reader has today, on hifth.app. Three choices for what the link opens with.*

![The same sheet from today's code: two choices, The ayah as it is and Its look-alikes.](links-and-sharing/share-next.jpg)

*Today's code. The roots choice is gone, because the "same root" panel is off until its table is checked.*

![A verse with a list under it titled "Similar in this surah", showing two look-alike verses and where each differs.](links-and-sharing/arrive-lookalikes.jpg)

*What the receiver sees when the sender picked "Its look-alikes": the verse chosen and its look-alikes already open.*

![The share sheet after a hop: its title reads "Share the trail as a link" and the address in the preview ends with the verse the hop came from.](links-and-sharing/trail.jpg)

*After a hop between look-alikes, the Share button says "trail", and the link carries the verse the hop came from.*

![A page of the mus'haf with one line above it: "This link does not point to a page or verse", and a Hide button.](links-and-sharing/nowhere.jpg)

*A link to a verse that does not exist. The app says so in one line and opens its usual page.*

## What can a link say?

A link is the site's address, then the mus'haf's short name, then the place. A few extras can follow.

| The link names | Written as | Kept as the reader moves on? |
| --- | --- | --- |
| A page | `p45` | yes |
| A verse | `2:255` | yes |
| A passage inside one surah | `2:47-2:48` | yes |
| The verse the last hop came from, and the hops before it | `via`, `trail` | yes |
| The colour of the desk under the page, when it is not the usual one | `field` | yes |
| A panel to open on arrival (11 of them: the look-alikes, the info panel, the revision record and others) | `open` | no: read once |
| A tool in hand on arrival (9 of them) | `tool` | no: read once |
| One page or two on a wide screen | `view` | no: read once |
| Words inside the verse to mark on arrival | `w` | no: read once |

A link holds nothing else of the reader's. There is no place in it for marks, notes, bookmarks, mistakes or zoom. Share never writes the app's language into a link; a link written by hand can ask for one, before the `#`.

> [!warning] These lines show the shape only. They are written by hand.

```text
https://hifth.app/read/#/hafs-kfqc/2:255
https://hifth.app/read/#/hafs-kfqc/2:47-2:48
https://hifth.app/read/#/hafs-kfqc/2:48?open=lookalikes
https://hifth.app/read/#/hafs-kfqc/2:123?via=2:48
hifth:///hafs-kfqc/2:255
```

The part after the `#` stays in the browser. A browser does not send it to the site ([MDN on the part after the `#`](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment)), so hifth.app's server is asked for the reader page, not for a verse.

**A link that cannot be read** changes nothing and shows one line saying so (the fifth picture). A reader mid-sitting stays on their page; a fresh opening lands on the app's usual page. Run in a browser on 2026-12-22 for three kinds: a place that is no place, a verse past the end of its surah, and a bad value for a key that must be exact. A link that names a mus'haf the app does not have opens the same place in the one it has, and the address is rewritten to match (run in a browser on 2026-12-22). In the apps, the link contract says such a plain link is ignored; not run.

**One key is read and then ignored.** A link can carry a key for the tajweed colours. The link reader checks it and the app does nothing with it. A note in the code gives the reason: the colours are chosen afresh each sitting, so that they cannot arrive by someone else's shared link. Run in a browser on 2026-12-22: the colours stayed off and the key left the address. Three records still say the key works (question ③).

## What does Share hand over?

Three things: the link, the title "Hifth", and one short phrase: "An ayah", "A passage" or "A mutashabihat trail". The phrase is in the sender's app language. Sharing from a page's corner hands over the place's name in place of the phrase.

The sheet asks one question first: what should the link open with. Then it offers two links.

| Button | What it does in a browser | Inside the Apple apps |
| --- | --- | --- |
| Website link | opens the browser's own share sheet; where there is none, copies the link | opens Apple's share window |
| App link | copies the link | opens Apple's share window |

Four ways a link leaves, and what each carries:

| Way out | Carries the hops? | Says so? |
| --- | --- | --- |
| The Share button on a verse | yes, when there are any | yes: the button and the phrase say "trail" |
| "Copy" on a verse's menu (it copies the verse's name and the link) | yes, when there are any | yes, in the code since 2026-12-22: the button reads "Copy trail" (question ①). On hifth.app since its upload of 2026-12-22 (seen in the hold menu on a new visit) |
| Copy or share from a page's corner (the page, the surah or the juz) | no | does not apply |
| The answer to another app that asks where Hifth is (apps only) | no, since 2026-12-22: the place only (question ②) | does not apply |

The sheet can be drawn three ways (a preview card, tiles, or plain); the reader picks in the info panel, and the preview card is the default. Which one stays the default waits on the owner.

A picture of the verse and a QR code were considered and not built.

## How do other apps open Hifth?

This half is in the iPad, iPhone and Mac apps only. No reader has them.

```mermaid
flowchart TD
  a["A plain app link<br/>from Notes, Messages, anywhere"]
  b["A hifth.app link<br/>iPad and iPhone only"]
  c["A request from another app<br/>Shortcuts, a script"]
  app["Hifth opens on that place"]
  ans["Hifth answers the caller<br/>the place, and its website link"]
  subgraph ways["Three ways in"]
    direction LR
    a
    b
    c
  end
  ways --> app
  app -->|"a request only"| ans
```

- **A plain app link** opens the place. Nothing is answered.
- **A hifth.app link** opens the app in place of the browser, for the reader's address only. The file on hifth.app that tells Apple so is live (read 2026-12-22: one app, three addresses, all the reader's). The Mac app does not ask for this yet. A tap on a real device has not been tried; it is by-hand check 26.
- **A request** follows a common convention between Apple apps. Any app may send two: "open this place, then tell me" and "where are you now". Three more exist for the tools on this laptop; a store build refuses them by name.

The link contract lists all of it: 6 forms, 34 worked examples, 9 error codes and 4 mus'hafs, of which the app has one. [The contract's page](app-url-scheme.html) has a form that writes a link three ways as you pick:

![A form titled "Build a link": what to open, which mus'haf, how to show it, who to tell; under it three links and a line saying what the app will do.](links-and-sharing/builder.jpg)

*The link builder on the contract's page. Its "site link" starts with the reader on hifth.app (picture retaken later on 2026-12-22, after the address moved; see "Already on other pages").*

A launch file on hifth.app can switch links from other apps off for one version, if one turns out to be harmful ([the apps page](the-apps.md)).

## What does a link reveal?

| It shows | It never shows |
| --- | --- |
| the place the sender was on | their marks, notes, bookmarks, mistakes or highlights |
| the look-alike verses they hopped through, if they hopped | the record of what they revised and when |
| that they use the night desk, if they do | a name, an account, a device or a version |
| which language their app is in (from the short phrase) | the verse's words |
| which panel they chose in the share sheet | zoom, the tool in hand, one page or two |

A check that runs with the others guards the reader's three private records (what they opened, where they slipped, what they used). It refuses any file but a short named list from reading them, and no share file is on that list. Its limit: the link is built inside one large file that is on the list, so that check cannot see it. Since 2026-12-23 a browser test covers it instead: it reads every link the app hands out with and without a bookmark, a note and a mistake mark on the page, and each must be the same (question ④, which also says what it proves about the record of what was opened).

## Can a reader send their marks to a teacher?

No. Nothing built does it. The app's code was searched on 2026-12-22 for a teacher's view and for iCloud sharing: the words appear only in comments. A locked link and a share server were searched for by a helper; not checked again.

It is a plan. An older note lays out three ways: a file sent by hand, a live link locked with a key only the two people hold, and accounts. Which comes first is an open question there. The owner's rule already governs it: the reader decides who sees their data, by a button that says what goes and to whom, with a place to see who has it and take it back. The owner said it comes after the Study Quran demo. The front page lists it under "Coming next". That note is not linked here: its other half is behind the code, since marks following a reader between their own devices were later built another way, by signing in ([the accounts page](accounts-and-marks.md), switched off).

## What checks hold it?

Counted on 2026-12-22 by the lines that start a test. Loops mean more cases run than lines counted.

| Check | How many | Run today? |
| --- | --- | --- |
| Tests of the link reader, the link builder, the contract's lists and the share links | 98, in 8 files | yes, with every commit |
| Tests in a browser: opening links, the share sheet, the builder | 65, in 7 files. One more file with one test since 2026-12-23: every link read with and without the reader's marks | yes, in the full check before the last push |
| Tests of the apps' link reader and answers | 76, in 7 files | yes, earlier today; nothing runs them before a push |
| A check that every key a link can carry is written back, and is in the catalogue (since 2026-12-23 it also names a key the app reads and ignores) | 1 | yes, with every commit |

The contract is held from four sides: the apps' tests read it, a JavaScript copy of the rules is tested against it, the web app's lists of panels and tools are compared with it, and a test fails when its readable page is not what the contract renders today.

## What must a person check?

- **A hifth.app link opening the iPad app** (check 26): needs a store build on a real iPad.
- **Links leaving the Mac app** (check 25): a website link opens the browser, never inside the app.
- **Sharing a verse from the app on a real device** (new, check 36): Apple's share window shows the link and the phrase, a message arrives, and the link opens on the verse. Since 2026-12-23 a test opens Apple's window in the iPad simulator and finds the hifth.app caption in it ([the apps page](the-apps.md), question ⑫); no test sends the message, taps it or runs on a real device.

## Open questions, and what would answer each

### ① "Copy" on a verse's menu carries the hops, and does not say so · **fixed**

**Fixed 2026-12-22, the recommended way: Copy keeps the whole view and says so.** After a hop the button reads "Copy trail", as the Share button reads "Share trail", in the hold menu and in the drawer under the settings that keep Copy there. The spoken message after it says the link carries the trail too. The button had to change, not only the message: the "copied" message is spoken to a screen reader and never shown, so a sighted reader would have been told nothing. Two browser tests, each seen failing first; run in a test browser (Chromium) at laptop width, in English. Looked at: the laptop menu in English and Arabic, and at 390 and 360 wide in English, where the menu stacks and the drawer's label wraps like its neighbours; the Arabic was measured there, and nothing leaves the screen. Not run on a real phone or in the apps. **Who has it:** the old address since the merge, and hifth.app since its upload of 2026-12-22: after a hop the hold menu on the live site reads "Copy trail" (seen that day in a test browser on a new visit; the drawer's button was not looked at there).

After a hop between look-alikes, the Share button says "trail" and the link carries the verse the hop came from. "Copy" on a verse's menu builds its link the same way. Run in a browser on 2026-12-22, on today's code: after a hop from 2:48, a hold on another verse and a press of Copy put that verse's name and a link ending in the hop's verse on the clipboard. Its message, read in the code, says only "Copied a link to" the verse. That a link carries the trail is decided: the record of 2026-07-25 says a link restores the exact view, trail included. What is not settled is the telling. The hops are this sitting's path, not the saved record of slips. No test holds either behaviour. To answer it: Copy's message says "trail" as Share does (recommended), or Copy carries the place only; either way with a test. Backlog row `copy-link-carries-hops-unsaid`.

### ② Another app that asks where Hifth is gets the hops too · **fixed**

**Fixed 2026-12-22: the answer is the place alone.** An app that asks where Hifth is gets the place on screen and how it is shown (chosen words, an open panel), and never the look-alike verses hopped through this sitting. The reader is not asked before that answer goes, so the hops leave only by a button the reader presses: Share trail, Copy trail. An app that asks Hifth to open a place still gets back the place it sent. Six cases in the apps' own tests, the three that carry hops seen failing first; run on this laptop, not on a device. The two requests only a script on this laptop can make (keep a capture, write the place to a file) still record the whole view; they exist only in builds made from this laptop, and a release build ignores them. The link contract's words for the request now say what the answer leaves out. The decision of 2026-07-25 (a link restores the whole view, trail included) is about a link a person sends; it was made before the apps could answer another app, and no decision covers that answer.

In the apps, any other app may ask "where are you now", and Hifth answers at once with the place on screen. The place includes the hops. Nothing asks the reader first. A reader would have had to install the app or the shortcut that asks; and the launch file can switch such requests off for a version. Read in the code; whether iOS itself asks before one app opens another was not checked. To answer it: answer with the place alone, or record why the hops belong in the answer. Backlog row `current-answer-carries-hops`.

### ③ Three records say a link can turn on the tajweed colours · **open**

The app ignores that key on purpose, and a note beside the saved-picture tests says why. But the link reader still accepts the key, the contract passes it through, and the first link note still lists it as working. The catalogue of keys was corrected today. To answer it: either stop reading the key at all, or keep it for a test-only switch and say so in the contract. Since 2026-12-23 the catalogue's row for the key begins "Read and ignored", and the key check names it each time it runs (question ④). Whether to stop reading the key is still open. Backlog row `tajweed-link-key-read-and-ignored`. It serves no goal, and waits.

### ④ Three holes in the checks · **fixed**

**What it changes for a hafiz:** nothing they see. The promise that a link they send shows the place and none of their own marks was held by reading the code. It is now held by a test that fails if a link changes when their marks are on the page.

```mermaid
flowchart LR
  h1["A key the app reads<br/>and ignores passed"] --> f1["The key check<br/>names it"]
  h2["No check saw inside<br/>the file that builds<br/>the link"] --> f2["A test reads every link,<br/>with and without<br/>the reader's record"]
  h3["No test opened<br/>Apple's share window"] --> f3["A test finds it<br/>in the iPad simulator"]
```

- **Every link, with and without the reader's marks.** The app's code builds a link in three places: the share sheet (two links), Copy on a verse, and Copy or Share for a held page number, surah name or juz number. A browser test reads those nine texts and the address bar twice over (eleven in all) with nothing kept, then again with a named bookmark, a written note and a mistake mark on the same page. The marks must be drawn on the page before each read. Each text must be the same, letter for letter. It also copies a link with the Mistake tool in hand, and that link is the same too.
- **The record of what was opened is proved less.** Opening a page writes that record, so it is never empty when a link is read. The test checks it holds a day at both reads. That shows a link carries none of it; it does not compare a reader who has a record with one who has none.
- **Seen failing first.** With a change (never committed) that added a count of the page's notes to the link, the test's first version showed all four of its texts differ, and today's version fails at its first read after the marks are added.
- **The key the app ignores.** The key check now also asks whether the app reads each key from a link. The tajweed key is the one it does not, and the check refused it until its row in the catalogue began "Read and ignored". The check now ends by naming it.
- **Apple's share window.** Closed for the iPad simulator and the store build on [the apps page](the-apps.md), question ⑫. By-hand check 36 keeps the real device.
- **Limits.** The browser test runs on the desktop only, with one bookmark, one note and one mistake mark. Copy on a verse is pressed from the hold menu, not from the verse drawer's own Copy, which runs the same code. Highlights and a link made after a hop between look-alikes are not in it (question ① covers what a hop adds, on purpose). The key check reads the code as text: it catches a key that was never wired, and is not proof a key works.

Backlog row `link-checks-three-holes`, closed.

### Corrected the day this page was written

- **The front page's share picture and its caption named the roots choice.** The caption is corrected, and all the front page's pictures are retaken from today's code, in English and Arabic (eighteen changed; all twenty were looked at on contact sheets, and the two share pictures at full size). Only the share picture had to change; the rest were retaken so the pictures match one another. The upload of 2026-12-22 holds all twenty new pictures and the corrected caption (the upload's own address was compared with the code, picture by picture, and the live front page is the code's page). Minutes after the upload hifth.app's plain address still served eighteen of the old pictures, and told browsers to keep a picture four hours; it was not looked at again after that (backlog row `site-cache-holds-files-after-upload`).
- **The catalogue of link keys said the tajweed key turns the colours on.** It now says the key is read and the colours stay off. It also said exactly one key falls back on a bad value; four do, and it and the code map now say so.
- **Three more comments, in two files, said the page inside the apps has no clipboard**, after the three corrected with the apps page. They now say what was measured. A fourth comment, in the speed probe, says a preview over plain http on the home network has no clipboard. That one is about a different case and was left as it is.
- **A comment in the apps' code said three requests are for any app.** Two are; three are for this laptop's tools.
- **The apps page's table of what leaves the app** said an answer to another app carries "the place and its website address". It now says the hops too. Later the same day the answer stopped carrying them (question ②), and the table says the place and its address again.

### Already on other pages

- **A link shared from the apps is built on the old website's address**, and the apps open only hifth.app links ([the apps page](the-apps.md), question ②). Seen today in a browser: such a link opens the old site on the right verse, with the "Hifth has moved" card over it. The receiver's app would not open. The link builder and the contract write the same old address, and the contract does not mention hifth.app links at all. They change together, before the first store upload.
  **Fixed later on 2026-12-22.** The apps, the link builder and the contract now build website links on the reader at hifth.app, which is the one site whose links the apps open. A test holds the app's address to one the app itself opens, and another holds the contract to the app. Run: the apps' own tests on this laptop, with one case for each shape of link the share sheet writes (a verse, a passage, chosen words, look-alikes showing, a trail, a page), and one test in an iPad simulator; not on a device (by-hand check 36). Two links of the new shape, one carrying a hop, opened the right verse on the live hifth.app in a test browser. A link shared before today still lands on the old site under the "moved" card. The contract still does not list hifth.app links as a way to open the app.

![The old website on a phone: the verse chosen, and over the page a card saying "Hifth has moved to hifth.app" with a button to carry bookmarks and notes across.](links-and-sharing/moved-card.jpg)

*Where a link shared from the apps lands today. Nothing was pressed.*

- **The look of the share sheet** waits on the owner's pick (backlog row `share-menu-too-plain`, now on the waiting list).
- **Sending marks to a teacher**: the plan's open questions are backlog rows of their own, and none serves a goal today.

## Which older notes is this page built on?

Read on 2026-12-22, by a helper and then checked. Two have pages of their own.

| Note | Linked? | Why |
| --- | --- | --- |
| [The link contract's page](app-url-scheme.html) | yes | rebuilt from the contract and held to it by a test. Its site links start with the reader on hifth.app since 2026-12-22 |
| [The three shapes of the share sheet](share-sheet-options.html) | yes | it runs the real app three times. Its words still name roots as a choice |
| The first link note | no | it opens with "Nothing here is built yet"; five link forms were built. It names a key and a check that were never made under those names |
| The note on mus'haf names and the builder | no | it says the apps refuse a plain link that names a mus'haf they do not have. They open the place in the one they have |
| The share look note | no | accurate but for roots; its eleven pictures were taken in November and were not looked at today |
| The note on sharing between readers | no | its teacher half is accurate; its other half is behind the code |
| The note on links for testing each feature | no | it carries the app's Apple name, and it is about tools on this laptop |

## What was decided, and what has no record?

Decided, with a record: the Share button asks one question first and then offers two links ([the options](share-sheet-options.html), 2026-09-30, the owner's pick with one condition: the verse stays in sight). An earlier record (2026-07-25) settled that a teacher can send a link that opens exactly what they were looking at, the trail of hops included.

No row in the decision index, by a search of its 87 questions for links, sharing and teachers (two rows found, both above): the app link's form and the requests between apps; which mus'haf names a link may use and where the builder lives (three picks by the owner on 2026-09-29, written in a note); the look of the share sheet; sending marks to a teacher. Their reasons are in notes.

## What is this not settling?

- Whether Copy should carry the hops. That was question ①: it does, and since 2026-12-22 its button says so.
- Which look of the share sheet stays the default. That is the owner's.
- Whether, when and how marks go to a teacher.
- When the apps' links move to hifth.app. That is on the apps page.
