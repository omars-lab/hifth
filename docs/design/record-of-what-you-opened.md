# What does the app remember about what you opened, and who can see it?

*Written 2026-12-22. It is the seventh of the feature design pages the owner asked for on 2026-12-21 ([the list](feature-design-pages.md)): pictures of the feature, what it does, what feeds it, a sample of the data, the checking it needs, and what is still open.*

*This note is the record. Its page is [record-of-what-you-opened.html](record-of-what-you-opened.html), on the site at <https://design.hifth.app/docs/design/record-of-what-you-opened.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are taken by `scripts/shoot-revision-record.mjs` from a copy of the app built with the first App Store release's settings, in a test browser on a laptop. They are not pictures of a phone or an iPad. The record in them is made up.*

> [!tip] Short version
> **The app keeps a private record of what you opened.** Each verse you pick, each passage you drag across and each mistake you mark is written down with its page and its time. Turning a page writes nothing.
> **One panel shows it three ways:** a map of the whole mus'haf coloured by how long ago each part was last opened, a calendar month, and a list of days.
> **It stays on the device.** It is kept for 400 days in the browser's or the app's own storage. No account, no copy for us, no sync. One way out exists: a tick box on the card at the old web address, which hands it to hifth.app in the same browser.
> **It says "opened", never "revised".** A tap proves you looked at a verse. It cannot prove you recited it.
> **What this page found:** one fault, fixed the same day with two tests, and four gaps, each now on the backlog. The fault: the date under the map, "Active since", was not written when the app opened, so a record nobody had looked at yet read the same as one the phone had just emptied. The largest gap: **a reader cannot delete this record.** The code to forget it exists and no button calls it.

```mermaid
flowchart TD
  act["What you do on the page<br/>pick a verse · drag across a passage<br/>hold a verse · mark a mistake"]
  look["One line in the record<br/>the verse, its page, the time"]
  store["Kept on this device only<br/>one row a day, for 400 days"]
  panel["The panel: What you have opened<br/>Map · Month · Days"]
  out["One way out, only if you tick its box<br/>the old web address hands it to hifth.app<br/>in the same browser"]
  act --> look --> store --> panel
  store -.-> out
```

## What do the words on this page mean?

- **Verse (ayah):** one numbered sentence of the Qur'an. 2:255 is verse 255 of surah 2.
- **Mus'haf:** a printed copy of the Qur'an. Here it means the Madinah print, which has 604 pages.
- **Juz and hizb:** the 30 equal parts the Qur'an is divided into for reading, and their 60 halves.
- **Hafiz:** someone who has memorised the Qur'an and keeps it by revising.
- **A look:** our word, used only on this page, for one line in the record: one verse picked, one passage dragged across, or one mistake marked.
- **The panel:** the sheet titled "What you have opened". It opens from the page number at the top of the screen.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> Revision fails quietly: a part of the book goes weeks without being opened and nobody notices until it is recited badly. The map answers one question at a glance, "which part have I left longest?", and a press on a pale square opens it. The month and the list of days answer a second one: "what did I do on Tuesday, and where did I slip?" Each mistake listed there opens its verse.

## What does a reader see?

![The panel "What you have opened" in a test browser, on its Map view. Under the title is the line "A tap is evidence you opened an ayah, not that you revised it." Three rows of choices follow: Map, Month, Days; Page, Hizb, Juz; All time, This month, Last month. Below is a grid of 60 numbered squares running right to left. Squares 1 and 2 are darkest, 3 and 4 a little lighter, 5 to 12 lighter again, 59 and 60 palest, and the rest plain. Four squares carry a small red dot. Under the grid: "60 of 60 hizb available", a key with three entries, and "Active since Feb 8th, 2026".](record-of-what-you-opened/map.png)

*The map by hizb, with a made-up record of six weeks. Darker means opened more recently. A red dot means a mistake was marked there. The square with the gold ring holds the page the reader is on. The key under the grid names only the darkest colour; that is open question ③. Below the record, the same panel also lists bookmarks, notes and jumps, which are other features.*

![The same panel on its Month view, showing March 2026 with arrows to earlier and later months. Days 8 to 20 are tinted in three strengths, day 13 is plain, and days after the 20th have dashed edges. Four days carry a small red number. Day 19 is ringed, and under the month it is spelled out: "Mar 19th, 2026 · 3 mistakes marked", "33 verses · 8 pages · Juz 1", a line counting the mistakes by kind and page, and three red-edged buttons, each naming a verse and what went wrong.](record-of-what-you-opened/month.png)

*The month. A deeper tint means more different verses were opened that day. A red number counts the mistakes marked that day. Days still to come have dashed edges and cannot be pressed. Pressing a day spells it out underneath, and each mistake there is a button that opens its verse.*

| The map by page | The list of days |
| --- | --- |
| [![At a phone's width, the panel on its Map view with Page chosen: numbered squares for pages 1 to 132 are in view, eleven to a row, running right to left. Pages 2 to 21 are darkest, 22 to 41 lighter, later pages lighter again, and scattered pages are plain. Five squares carry a red dot and page 7 has a gold ring.](record-of-what-you-opened/map-phone.png)](record-of-what-you-opened/map-phone.png) | [![At a phone's width, the panel on its Days view: a list with the newest day first. "Mar 20th, 2026 · 1 mistake marked", then "31 verses · 10 pages · Juz 1", then one red-edged button. Below it March 19th with three mistakes and three buttons, then "Mar 18th, 2026 · no mistake marked".](record-of-what-you-opened/days-phone.png)](record-of-what-you-opened/days-phone.png) |

*At a phone's width, in a test browser. Left: the map by page, 604 squares, of which the first 132 are in view. Right: the list of days, each with its counts written out. Press a picture to open it at full size.*

## What gets written down, and what does not?

| What you do | Written down? |
| --- | --- |
| Pick a verse (a tap or click, its number, or the keyboard) | Yes: one look |
| Drag across a passage | Yes: one look for the whole passage, first verse to last |
| Hold a verse | Yes: one look |
| Mark a mistake with the Mistake pen | Yes: one look, flagged as a mistake, with its kind when you said it |
| Tap the same verse again to put the selection out | No |
| Arrive at a verse by a look-alike jump or a shared link | No. The verse you jumped *from* was your choice; the one the app took you to was not |
| Turn a page, stay on a page, zoom, listen | No |
| Press a square on the map | No |
| Clear a mistake's mark from the page later | The mistake stays in the record: clearing says "I have it now", not "I never slipped" |

> [!note]- Three things a reader might not expect
> - **One setting changes what a tap does.** The app has three choices for what a tap on a verse does on a touch screen. With the first, a tap only hides or shows the bars, so it writes nothing; a hold still does. The default choice writes a look on a tap.
> - **Nothing switches the record off.** No setting stops it being written.
> - **A tap with a tool other than Select or Highlight in hand writes nothing,** except the Mistake pen, which writes a mistake.

### What does one day of the record look like?

> [!warning] These rows are written by hand to show the shape. They are not copied from anyone's record.

```json
{ "day": "2026-03-19",
  "events": [
    { "key": "quran/hafs-kfqc/2:40", "page": 7, "at": 1773900000000, "tz": 180 },
    { "key": "quran/hafs-kfqc/2:58", "endKey": "quran/hafs-kfqc/2:61", "page": 9, "at": 1773900240000, "tz": 180 },
    { "key": "quran/hafs-kfqc/2:60", "page": 9, "at": 1773903600000, "tz": 180, "slip": true, "what": "sign" }
  ] }
```

Each look holds the verse, the page it was read on, the time to the millisecond, and how far the reader's clock was from world time at that moment. A passage holds its last verse too. A mistake holds a flag and, when the reader said it, its kind: a vowel sign, a letter, a tajweed rule, or going into another verse. A mistake with no kind is "the whole word". One more row holds the day the record began.

## Where is it kept, for how long, and who can see it?

| | What is true today | Checked how |
| --- | --- | --- |
| **Where** | In the browser's own database on the device. In the iPad, iPhone and Mac apps, in the app's own web storage | The code, and the test browser |
| **How long** | 400 days. A day older than that is dropped, and the record's start date moves forward to match | The code; three unit tests |
| **Who sees it** | Only the reader, on that device. It is not sent to us and we hold no copy | A check at every commit lists the six files allowed to read the record and refuses any way out inside them |
| **Signing in** (built, switched off in every build a reader has; no reader has signed in) | Would not touch it. The copy of marks a signed-in reader could keep on hifth.app holds marks, notes and marked mistakes, not this record; the server refuses a file with any other part | The code; the same check |
| **Deleting the account** (the same: built, switched off) | Would not touch it. It clears the sign-in and the invite code on the device | The code, read; no test |
| **Other devices** | It does not sync. Each device has its own record | The code |
| **Saving to a file** | Not possible. The marks file does not carry it | The code |
| **Deleting it** | **Not possible from the app** (open question ①). Clearing the browser's data for the site removes it. What deleting the iPad, iPhone or Mac app does to it was not checked | A search of the app's code for every caller, and for any general wipe |

> [!note]- The one way out, and what happens after it
> Hifth moved from an older web address to hifth.app. At the old address only, in a browser only, a card offers to carry the reader's marks across. The card has a second, unticked box: "Also send what I have opened: which ayahs, when, where I marked a mistake, and what I reviewed or read the meaning of. It goes to hifth.app in this browser, and nowhere else." Only with that box ticked is the record read and handed to the new tab. It is a message between two tabs in the same browser, not an upload. A browser test holds this end to end.
>
> The new address checks every look, drops what does not fit the shape or is older than 400 days, and skips what it already has. The old address keeps its own copy, and keeps the date it sent. Nothing at either address lets the reader see that it went, or forget either copy (open question ①).
>
> The card never shows in the iPad, iPhone or Mac apps, so there the record has no way out at all.

> [!note]- What can make the record vanish, and how the reader would know
> Safari's makers say it deletes everything a website has stored by script, the kind of storage this record uses included, "after seven days of Safari use without user interaction on the site" ([WebKit, 24 March 2020](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/), read 2026-12-22). The seven days are days Safari was used, not days on the calendar. The same page says a web app added to the home screen has a counter of its own, which its own use resets, and that they do not expect its data to be deleted. It does not speak of web pages shown inside an app, which is how the iPad, iPhone and Mac apps show Hifth; whether their storage can be cleared this way was not checked.
>
> We have not seen this happen to the record: the by-hand check for it has never been run. A record emptied that way does not shrink, it resets to nothing, which would read as "you have opened nothing".
>
> The defence is the date under the map, "Active since". A record that began a month ago and holds nothing means the reader did not tap. A record that began this morning and holds nothing means it was lost. No words in the panel explain this; the date is the only sign.
>
> Whether the iPad or Mac app's stored data rides along in a device backup was not checked.

## What do the colours mean?

**On the map,** a square's colour says how many days ago that page, hizb or juz was last opened. It never says how often.

| Last opened | Colour |
| --- | --- |
| Today or yesterday | Darkest |
| 2 to 6 days ago | Second |
| 7 to 29 days ago | Third |
| 30 days ago or more | Palest |
| Never | Plain paper |
| Not in this copy of the app | No fill, dashed edge (all 604 pages ship today, so this does not show) |

The numbers 2, 7 and 30 were a first guess by the person who wrote the map. The code says so itself. They wait on a hafiz's judgement (see "Already asked on other pages").

**In the month,** a day's tint says how many different verses were opened that day.

| Different verses that day | Step |
| --- | --- |
| 1 to 4 | A few verses |
| 5 to 14 | About a page |
| 15 to 29 | Up to two pages |
| 30 or more | More |

The month can draw these steps in four looks, chosen in the info panel: shades (today's default), rings, cards and dots. Which should be the default is an open decision for the owner: [How should the calendar show a day?](calendar-look.md)

> [!note]- How a day is counted
> - A look belongs to the day it was on the reader's own clock when it happened. A look at 23:40 and one at 00:20 are two days. Travelling later does not move old looks.
> - A passage dragged across is one look, however many verses it covers. It counts in every hizb and juz it crosses.
> - The calendar is the Gregorian one. The week starts on Sunday in English and Saturday in Arabic.
> - There is no streak, no goal and no percentage, on purpose: a count of days in a row rewards opening something every day over revising well.
> - The panel remembers which of Map, Month and Days was last chosen. It does not remember Page, Hizb or Juz, or the time range; those go back to Hizb and All time when the app is reloaded.

## What checks hold it?

> [!note]- By machine, at every commit or push
> - **What becomes a look.** Tests through the real screen: a tap is recorded on the page it was read on; the tap that puts a selection out is not; a look-alike jump credits the verse jumped from and never the one arrived at; a passage reached by a shared link records nothing.
> - **Days.** A late-night session and the small hours after it are two days; the clock offset used is the one in force when the look happened.
> - **The 400 days.** A day is kept to the edge of the window and dropped after; the start date moves to match.
> - **The start date.** The record knows its age before any look is written, and from the day the app was first opened (new on 2026-12-22, see below).
> - **In a browser.** A tap is still on the map after a reload; a record wiped from the browser reads as a young record with a date, not as an empty one; a day's counts in the month and in the list; mistakes on two days counted by kind, each opening its verse; in Arabic the month's arrows sit the right way round.
> - **Privacy.** One check lists the only files allowed to read the record, forbids anything that reaches the network inside the record's own files, and names each way out. Today it names one.
> - **The way out.** The record goes only when its own box is ticked.

## What must a person check?

| Check | Where it stands |
| --- | --- |
| **Two days of real revision on a phone:** are both days in the record, on the right dates, and does a tap survive the app being swiped away at once? | **Never run.** On the by-hand list (item 5, four phone checks) |
| **Leave the phone alone for eight days:** is the record whole, or empty *and* dated today? Never empty with an old date | **Never run.** Part of the same check |
| **Are 2, 7 and 30 days the right places for the map's colours to change?** | Waits on a hafiz |
| **The panel in the iPad app, both ways up** | Recorded as walked on 2026-11-11, when the month and the list of days were built. Not walked again for this page |

The first check's first step would have caught the fault this page found. It was never run.

### What stands between today and shipping?

Nothing. The record is in the first App Store release as it is in the website; the two left-out features do not touch it. The gaps below are about what a reader can do with the record, not about whether it works.

## Open questions, and what would answer each

### ① A reader cannot delete the record of what they opened. Give the panel a button that forgets it · **open**

The project's rule is that the reader decides who sees their data, and can take it back. Two older notes say a button forgets this record. None does: the code that forgets it exists and only tests call it. The neighbouring usage counts do have a "Forget the counts" button. After the record is carried from the old address, the old address still holds its copy too. What would answer it: a button in the panel that says what it deletes, asks once, and empties the record on that device; a line on the old address's card saying a copy stays there until forgotten; a test for each. Backlog row `record-has-no-forget-button`.

### ② The record cannot be saved to a file, and the phone can clear it. Should it be savable? · **open**

Every other private record in the app follows one model: kept on the device, with a file the reader can save and load. This record is the exception, and the record of that model does not list it. Leaving it out of the marks file was deliberate: a log of when someone read is more private than their bookmarks. But it is also the record a phone is most likely to empty. What would answer it: the owner's choice between a save file of its own, the reader's own iCloud (already asked, see below), or writing down that it is an exception on purpose. Backlog row `record-has-no-save-file`.

### ③ The map's key explains one colour of four. Say what the paler colours mean · **open**

The key under the map has an entry for "Opened recently", drawn in the darkest colour. The three paler colours have no entry, and the numbers of days behind them are shown nowhere. A reader who uses a screen reader does hear each square's day count. Only one of the colour steps has a test: two days ago. What would answer it: a rough build of a key with all four steps and their days, looked at on a phone, and tests at each edge (0, 1, 2, 6, 7, 29, 30 days). Backlog row `map-key-names-one-colour`.

### ④ Some of what the panel does has no test. Add the missing ones · **open**

The Month and Days views are held only by browser tests. No test reloads the app to prove the chosen view was saved. No test checks that the month's arrows stop at the record's first month and at this month. Every clock in the automated tests is on world time, so a look on another clock has never been run in a browser. Nothing in the iPad or Mac app's own tests names the record. And whether Page, Hizb or Juz and the time range *should* be remembered is not written down anywhere. What would answer it: those tests, and one line saying which choices are remembered on purpose. Backlog row `record-panel-thin-tests`.

### ⑤ The record's start date was not written when the app opened · **fixed**

The code's own note, the older design note, the code map and the by-hand check all said the date is written when the app opens. It was written by the first tap or the first look at the map instead. So a reader who opened the app for a week and then opened the map was told the record began that day, the very line an emptied record shows. Found by running a built copy in a test browser on two made-up dates. The app now starts the record's clock a beat after it opens, with a browser test and a unit test, each seen failing first for want of the date. The upload of 2026-12-22 carries the fix (the live app carries that day's commit); the date itself was not looked at on the live site. Backlog row `record-start-date-not-written-at-start`.

### Corrected the day this page was written

- [The older note on this feature](revision-record.md) has a dated box listing eleven lines that are out of date. It is left as written below the box, because it is the record of how the early choices were made.
- The note on the calendar's looks said the panel opens from "the book icon". It opens from the page number.
- Two notes said one button forgets this record: the note on the usage counts and the note on sharing between readers. Each now says none does yet.
- The decision on where a reader's records live said there is no account, and did not list this record. It has a dated box.
- The decision that put the offline shelf in this panel refused a dot on the map's squares, saying a third meaning on a square is one too many. Since 2026-09-26 a square carries a red dot for a mistake. It has a dated line.
- The record of how a computer differs from a phone gave the wrong grid for the map by page.
- The by-hand phone check said the app has no picture of the record yet.
- The code map's entry said the record never leaves the device and named two acts that write to it. There are six, and one way out.
- Three comments in the code said the calendar has three looks. It has four.

### Already asked on other pages

- **Are 2, 7 and 30 days the right steps for the map?** Waits on a hafiz. [The older note](revision-record.md), item ①.
- **Which should the panel favour, the month or the list of days?** Both are built, since 2026-11-11. Waits on the owner. [The older note](revision-record.md), item ⑤.
- **Which of the four calendar looks is the default?** Waits on the owner. [How should the calendar show a day?](calendar-look.md)
- **Should the record follow a reader to their other Apple devices through their own iCloud?** Waits on the owner. The note on iCloud sync asks it.
- **Where does a reader see who has their data, and take it back?** The note on sharing between readers, item ⑮. It waits on the first way out to another person; question ① above covers the copies the reader's own browser holds.

## What is this not settling?

- **Whether a tap should count as revision.** It does not, and the panel says so in its first line. A record of real recitation would need the app to listen, which it does not do.
- **Sharing the record with a teacher.** Named once as a possible paid extra; nothing is built.
- **The bookmarks, notes and jumps lists and the offline shelf** that sit in the same panel. They are other features with their own pages.
