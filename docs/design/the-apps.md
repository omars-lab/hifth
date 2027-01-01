# What do the iPad, iPhone and Mac apps add to the page?

*Written 2026-12-22. It is the ninth of the feature design pages the owner asked for on 2026-12-21 ([the list](feature-design-pages.md)): pictures of the feature, what it does, what feeds it, a sample of its data, and what a person must still check.*

*This note is the record. Its page is [the-apps.html](the-apps.html), on the site at <https://design.hifth.app/docs/design/the-apps.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are retaken by `scripts/shoot-the-apps.sh`.*

> [!tip] Short version
> **The apps are the same pages in a window of their own.** One small Apple app holds the web app and shows it edge to edge. Every page of the mus'haf is inside the app, so reading needs no connection.
> **No reader has an app today.** No build has ever been uploaded to Apple. The website is the only Hifth a reader can open. Everything below is the apps as built and run on this laptop.
> **What an app adds to the website:** the Apple Pencil's double-tap and squeeze on an iPad, a Page menu on a Mac, links from other apps, the system's own share and save windows, and a way to answer a bad version without a new one.
> **What a store app would leave out today:** the recitation, the tajweed colours, the "same root" panel, and the commentary shown in the private demo.
> **What this page found:** eight gaps, each on the backlog. One would have stopped an upload and is fixed: the file that tells Apple what the app uses left out one thing it uses. One a reader would meet is fixed too (2026-12-22): a verse shared from the app carried the old website's address. Three of the eight are fixed.

```mermaid
flowchart TD
  web["The web app<br/>the same one the website serves"]
  copy["A copy of it is put inside the app<br/>every page of the mus'haf with it"]
  app["One small Apple app<br/>one window, one web view"]
  ipad["iPad and iPhone<br/>one app for both"]
  mac["Mac<br/>a real Mac app"]
  web --> copy --> app
  app --> ipad
  app --> mac
```

## What do the words on this page mean?

- **Mus'haf:** a printed copy of the Qur'an, page for page. The app draws its pages.
- **Hafiz:** someone who has memorised the Qur'an and keeps it by revising.
- **The web app:** the Hifth a reader opens in a browser. The apps show this same thing.
- **Web view:** the part of an Apple app that shows a web page inside the app's own window.
- **The store build:** the copy of the app made for the App Store. The builds run on this laptop are not that copy; where they differ, this page says so.
- **The launch file:** a small public file on hifth.app that a store build reads each time it opens.
- **Squeeze, double-tap:** two things a hand can do to an Apple Pencil without touching the screen. A squeeze needs the Pencil Pro.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **Today, nothing:** no app is in a reader's hands.
> **With the iPad app and a Pencil:** a hafiz marking mistakes stops reaching up to the tool bar. A double-tap swaps between the tool in hand and the last one used. A squeeze opens every pen round the Pencil's tip.
> **With any of the apps:** the mus'haf opens with no connection from the first launch, because its pages are inside the app. A verse sent from another app opens on that verse.
> **What the apps do not add:** marks do not follow a reader from one device to another. That is [the accounts page](accounts-and-marks.md), and it is switched off.

## What does a reader have today?

The website, and nothing else. This table says which copies of the app exist and who has them.

| Copy | What is inside | Who has it |
| --- | --- | --- |
| The website | the public web app | every reader |
| The app on this laptop and its simulators | either web build; the laptop's own tools for walking and photographing it | the owner and Claude |
| The app on the owner's own iPad | the private demo, with the commentary | the owner only. It is never photographed for a public page |
| The store build | the public web app without the recitation, the tajweed colours and the "same root" panel | nobody. It can be made and checked on this laptop. The step that sends it to Apple is not written, and no App Store signing certificate is in this laptop's keychain (looked 2026-12-22) |

The owner chose on 2026-12-21 to release without the tajweed colours and the "same root" panel ([the record](store-upload-licence-choice.md)). That choice is not a yes to an upload.

## What do the apps look like?

All four pictures are the real apps, taken on 2026-12-22 on this laptop, holding the public web build made the way the store build is made. The iPad and the iPhone are Apple's simulators, not devices.

![The Mac app: two facing pages of the mus'haf on a tan desk, page 42 on the left and 41 on the right, one verse washed in orange, the tool bar above and the chosen verse's name below with Share and Bookmark.](the-apps/mac-two-pages.jpg)

*The Mac app. Two pages, because the window is wide.*

![The iPad app held upright: one page, magnified, with a ring of nine round pen buttons standing in the middle of the page.](the-apps/ipad-pens.jpg)

*The iPad app, upright, with the pens open as a squeeze of the Pencil would open them. The simulator cannot squeeze, so a script handed the page the same message the app hands it. A real Pencil has not been tried.*

![The iPad app with a small card at the foot of the screen: "This version of Hifth has a problem that a newer version fixes. Please update it from the App Store." and a close button.](the-apps/ipad-update-card.jpg)

*The card a reader would see if their version were below the lowest one the launch file allows. Here the launch file is a made-up one on this laptop. The words are the app's own.*

![The iPhone app: one page of the mus'haf filling the width, the chosen verse washed in orange, its name below with Share and Bookmark.](the-apps/iphone-one-page.jpg)

*The iPhone app. One page: a phone is never wide enough for two. The plain strip at the top is where the clock sits; the app photographs only its own page.*

## How is an app put together?

One Apple app, with one window, holding one web view. The web view shows the web app. The app has two forms made from the same code: one for iPad and iPhone together, one for the Mac. It needs iPadOS or iOS 17, or macOS 14. Its version today is 0.1.0.

- **The pages are inside the app.** The web app's files, and every page of the mus'haf, are copied into the app when it is built. The app answers the page's requests for them itself, from that folder. There is no web server inside the app, and a page never comes from the internet.
- **The page has its own address inside the app.** It is fixed for good: a reader's bookmarks and notes are kept under it, and a change would leave them behind.
- **A link that leaves goes to another app.** A website link or a mail link is handed to the system. Anything else is dropped.
- **If the page's part of the app stops, the app loads the page again** and writes one line in the system's log.

<details>
<summary>What the page and the app say to each other</summary>

The page can tell the app four things:

| The page says | What the app does |
| --- | --- |
| "I am ready" | starts what waits on the page: a link that arrived early, the once-a-launch reads |
| "this is the place on screen" | shows it in the Mac window's title, and answers another app that asked where Hifth is |
| "share this" | opens the system's own share window |
| a question, with a name | always answers, a "no" included. Only the Account section and its copy of marks ask, and both are switched off |

The app can tell the page four things: which platform it is on and its version (before the page starts), "go to this place", "turn one page" (from the Mac's menu), and "the Pencil was double-tapped or squeezed". It also answers each question.

A check that runs with the others keeps a closed list of the page files allowed to ask the app a question, so a new way for words to leave the page is a deliberate act.

</details>

## What does the Apple Pencil do?

| With the Pencil | What happens, as built |
| --- | --- |
| Tap, drag, hold | the same as a finger. No code treats the Pencil's tip differently |
| Double-tap its side | the app hears it and tells the page, with the choice the reader made in the iPad's own Pencil settings |
| Squeeze (Pencil Pro) | the same, once, when the reader lets go |
| Setting "switch to eraser" or "switch to last used" | swaps between the tool in hand and the last tool used. With no last tool yet, it opens the pens |
| Setting "show tool palette" | opens Hifth's own pens at the tip |
| Setting "show colour palette" | picks the highlighter, and opens the pens at the tip |
| Setting "show ink attributes" | the same |
| Setting "off", or "run a shortcut" | nothing in Hifth |
| Where the pens open | at the tip if it is near the screen, else where it last hovered, else the middle of the screen |
| Drawing or handwriting | none. Marks are made with the same tools a finger uses |

The pens can stand as rings round the tip (the default) or as a row beside it; the reader picks in the info panel. A page of the info panel shows every pen and what it does, on any device.

A web page is never told about a double-tap or a squeeze; only an app is. That is why this needs the app. The owner chose this way on 2026-10-12. The research behind it is an older note that is not published as a page (see the end).

**Not checked:** a real Pencil. The simulator cannot send either gesture. It is by-hand check 19.

## What is different on each device?

The web app picks the layout from the window's size. The Apple app sets the window, the menus and the turning rules.

| | iPad | iPhone | Mac |
| --- | --- | --- | --- |
| Pages side by side | two when held on its side, one upright | one | two; the window opens wide |
| Turning the device | all four ways | upright and both sides, not upside down | does not apply |
| Menu of its own | none | none | a Page menu: Next Page and Previous Page |
| Pencil double-tap and squeeze | yes | no Pencil works with an iPhone | no |
| A hifth.app link opens the app | asked for; not tried on a device | the same | not asked for yet |
| A link from another app | yes | yes | yes |
| Share | the system's share window | the same | the system's share picker |
| Recitation with the silent switch on | plays, in a build that has recitation | the same | no such switch |

On the Mac, Next Page is Command and the left arrow, because the mus'haf reads to the left.

What each asks Apple's permission for: the iPad and iPhone app asks for Sign in with Apple and for hifth.app links to open it, and nothing else. The Mac store build asks for the sandbox, the network, files the reader picks, and Sign in with Apple. No build asks for the camera, the microphone, photos, location, contacts or notifications.

## What does an app keep, and what leaves it?

| What | Where it is kept | When |
| --- | --- | --- |
| The reader's marks, notes, bookmarks and settings | the web view's own storage, on the device | as the reader makes them. The Apple app does not read them |
| Which notices the reader closed (the last 20) | the app's saved settings | when a notice is closed. Only a build that reads a launch file |
| Apple's reports of a crash or a freeze (the last 5) | the app's own folder | when Apple's system hands one over |
| A sign-in, and a tester's invite code | the device's keychain, this device only | only once sign-in is on. It is off |

> [!warning] These lines show the shape only. They are written by hand; no reader's device was read.

```text
closed notices:   ["made-up-notice-1", "made-up-notice-2"]
a kept report:    2026-12-20 08:30 crash (exception 1, signal 11), app 0.1.0 (1)
```

What leaves the app, and when:

| What goes | To where | Carrying |
| --- | --- | --- |
| One read of the launch file, each time a store build opens | hifth.app | nothing about the reader or the device |
| A link the reader shares | wherever the reader sends it | the place on the page, and the look-alike verses hopped through this sitting, if any |
| An answer to another app that asked where Hifth is | that app | the place and its website address. Not the look-alike verses hopped through this sitting (since 2026-12-22) |
| A problem report | the reader's own mail app, and only if they press send | [what the report holds](report-a-problem.md) |
| Sign-in and the copy of marks | hifth.app | [the accounts page](accounts-and-marks.md). Switched off |

The app sends no crash report by itself, and has no analytics. The builds run on this laptop read no launch file at all unless a tool names one.

## What can be changed without a new version?

A store build reads one small file from hifth.app each time it opens. It is how a bad version is answered without waiting for Apple's review. The file on hifth.app today is the same as the one checked in (compared on 2026-12-22, by reading it):

```json
{"format":1,"lowest":{"ios":"0.1.0","macos":"0.1.0"},"notice":null,"off":[]}
```

| The file can | What a reader would see |
| --- | --- |
| name the lowest version still allowed | the card in the third picture above |
| carry a notice, in English and Arabic | the same card with the notice's words; closed once, it stays closed |
| switch off the Pencil's double-tap and squeeze | those two do nothing. Taps and drags are untouched |
| switch off links from other apps | a link only opens the app |
| switch on sign-in | the Account section offers it |

If the file cannot be read, nothing changes: no card, nothing switched off, nothing switched on. Before the file is published, a check refuses one the apps would misread, and one that would tell everyone to update.

## How does a problem reach us?

A "Report a problem" button in the info panel shows the reader the whole report, then opens their own mail app with it filled in. Nothing is sent by the app. In the apps the report also lists the last few crash and freeze reports Apple's system kept on the device. The full account is [its own page](report-a-problem.md).

## What checks hold it?

Counted on 2026-12-22.

| Check | How many | Run today? |
| --- | --- | --- |
| Tests of the app's own code, on the Mac | 296, in 33 groups (307 when counted again late on 2026-12-22: four changes since the first count added 11) | yes: every group passed |
| Tests that drive the real app | 20 (23 on 2026-12-23) | no (since 2026-12-23 a push that changes the app's code runs two of them, Share and Save: question ⑫) |
| Script tests of the app's settings and build steps | 115, in 20 files | yes, with every commit |
| Saved pictures of the app to compare against | 4: three of the iPad, one of the iPhone, none of the Mac (5 since 2026-12-23, with one of the Mac) | no (run on 2026-12-23: the four older ones do not match, question ⑪) |

Two things the table hides. The day this page was written, the tests of the app's own code were not part of the checks a push runs; they ran because this page asked. Since 2026-12-22 a push that changes the app's code runs them (question ④). And until 2026-12-23 they were built for the Mac only, so code that exists only on the iPad and iPhone was in none of them. They now also run inside the iPad app in the simulator (question ⑨), there is a fifth saved picture, of the Mac, and the four older pictures turned out not to match today's app (question ⑪).

## What must a person check?

The by-hand list has 21 items about the apps, by a researcher's count that was not rechecked item by item. None has a result yet. The ones that matter most:

- **The Pencil** (check 19): double-tap and squeeze on a real iPad, each Pencil setting, both layouts of the pens.
- **A hifth.app link opening the app** (check 26): only Apple's servers and a real device decide.
- **The silent switch** (check 28): a recitation heard with the switch on, on a real iPhone or iPad.
- **A crash report reaching "Report a problem"** (check 29), and now a press of Copy there.
- **The Mac app by hand** (checks 9, 14, 15, 20, 25): a pinch on the trackpad, a dragged window, loading and saving a file.
- **The first real sign-in** (check 35).
- **Hifth beside another app on a real iPad** (check 37, added 2026-12-23; not in the count above).

## Open questions, and what would answer each

### ① The apps' privacy file left out the saved settings the app uses · **fixed**

Each app carries a small file that tells Apple what the app uses and collects. [Apple asks](https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api) that it name each of a short list of system features the app uses, with a reason, and does not accept an upload that leaves one out. The file listed none. But the code that remembers a closed notice keeps it in the app's saved settings, which is on Apple's list. That code arrived the day after the file. **Fixed 2026-12-22:** the file lists it, with Apple's reason for an app's own settings. A test now reads the app's code for each of the five features and fails when one is used and not listed; it was seen failing first. Apple's page names iPhone and iPad; whether the rule reaches the Mac was not found there, and listing it does no harm. Backlog row `privacy-file-leaves-out-saved-settings`.

### ② A verse shared from the apps carries the old website's address · **fixed**

**Fixed 2026-12-22.** The website link the apps hand out, and the address in an answer to another app, now start with the reader on hifth.app, the one site whose links the apps open. The link builder and the link contract changed with it. Two tests, seen failing first: a link the app shares must be one the app itself opens, and the contract must name the app's address. The info panel's link to the design pages now names the design pages' own site, and is no longer relative anywhere (the old site and this laptop included). That is held by a unit test with a stand-in for the app; the link was not tapped in an app (by-hand check 36 now asks for it). The link had a second fault, found on the way: in a browser on hifth.app it pointed at a page that does not exist (the link read in the live site's script that day, and that address answered "not found"). hifth.app has the fix since its upload of 2026-12-22: on a new visit the link names the design pages' own site, and that address answers (seen that day; the link was not clicked). Run: the apps' own tests on this laptop (298 tests, six of them one per shape of link the share sheet writes) and one test in an iPad simulator. Not run: anything on a device, and the script that sends a request through macOS, which opens browser tabs.

The apps hand out two links for a verse: the app's own, and a website link. The website link is built on the address the web app lived at before hifth.app (seen in both apps on 2026-12-22). That address still answers. But of website links, the apps open only hifth.app ones, so a link one reader shares from the app cannot open the app for the next. The link to the design pages inside the info panel points at the old copy too. The move to hifth.app is decided; no record says when the apps' links follow. To answer it: change the address in the app, the page and the link contract together, with their tests. Backlog row `apps-hand-out-old-site-links`.

### ③ The store listing draft has three sentences the store build would not match · **fixed**

**Fixed 2026-12-22.** The draft no longer offers recitation, in English or Arabic, and its notes for Apple's reviewer now say what the app reads at each launch. The listing's own check refuses both sentences if they come back, and refuses "no account" from the day the apps' privacy file lists what an account keeps. Four tests, seen failing first. The Arabic boxes are checked by shape only (the two descriptions have the same number of list lines), not by their words.

The draft of the App Store page says "Hear a verse recited", but the store build has no recitation. It says the app "asks nothing of the internet", but a store build reads the launch file from hifth.app each time it opens (the same draft says so further down). And it says "no account", which stops being true the day sign-in is switched on. Nothing has been entered at Apple yet. To answer it: correct the first two now, and hold the third with the release check the way the privacy page is held. Backlog row `store-listing-draft-stale-sentences`.

### ④ No test of the app's code ran before a push · **fixed**

Fixed 2026-12-22. A push that changes the app's code now runs the app's own tests first, and a push that changes nothing there skips them and says so.

```mermaid
flowchart TD
  A["A push"] --> B{"Does the branch change<br/>the app's code?"}
  B -- "no" --> C["Skipped, with a line saying so"]
  B -- "yes" --> D{"Are Xcode's tools here?"}
  D -- "no" --> E["Refused, naming the tool and the fix"]
  D -- "yes" --> F["The app's tests run, built for the Mac"]
  F --> G{"Did every group pass,<br/>and did at least one run?"}
  G -- "yes" --> H["The push goes on"]
  G -- "no" --> I["Refused, naming the group"]
```

| Tried on 2026-12-22 | Result |
|---|---|
| This branch, which changes nothing in the app | skipped, with its line |
| Run by hand on today's code | 33 groups passed (307 tests), in 7 seconds once built |
| One Swift test broken on purpose | refused, and the broken group was named |

<details>
<summary>What counts, and what the check cannot see</summary>

- The app's code is everything in the app's folder, and the one file outside it that the tests read (the app's link rules).
- The result is read from the groups that ran. Xcode's older counter always prints "Executed 0 tests" for these tests, so a run that ends well with no group run is a failure, not a pass.
- The first push that changed the app's code was on 2026-12-23 (the Pencil's setting, question ⑤): the check ran by itself and 33 groups passed. Before that the run was proved by hand, the way the push runs it.
- The tests still build for the Mac only. That is question ⑨.

Backlog row `swift-tests-not-in-push-checks`, closed.

</details>

### ⑤ The setting for the pens at the Pencil's tip showed on an iPhone · **fixed**

**What it changes for a hafiz:** on an iPhone, settings no longer offer a choice that does nothing there. On an iPad nothing changes. Found 2026-12-22 by reading the code; fixed in the code on 2026-12-23. No reader has a build with it yet.

The app told the page only "the iPad and iPhone app". It now also names the device, and the page offers the setting on an iPad alone.

| Looked at on 2026-12-23, in the simulators, English | Before | After |
|---|---|---|
| iPhone 17: settings offer "The pens at the pencil's tip" | yes | no |
| iPad Pro 13-inch: settings offer it | not looked at | yes |
| The device the app names to the page | none (read from the code, not looked at) | "iphone" on the iPhone, "ipad" on the iPad |

- Tests seen failing first: a browser test of the iPhone app's settings, a test that the page keeps the device the app names, and two tests of the app's own code. A third page test (an unknown device is left out) passed at once and is a guard.
- Not looked at: a real iPhone or iPad, and the Mac app, which names no device and never had the setting.

Backlog row `pen-layout-setting-on-iphone`, closed.

### ⑥ In a window that shares the screen, iPadOS's own buttons sat on the app's top bar · **fixed**

**What it changes for a hafiz:** on an iPad with iPadOS 26, a reader who keeps Hifth in a window beside another app can reach every button in the top bar. Fixed in the code on 2026-12-23; no reader has a build with it, because no build has gone to Apple.

iPadOS 26 draws three window buttons (close, minimise, full screen) over the top-left corner of any window that does not fill the screen. They sat on the app's name in English, and in Arabic on the mus'haf button and the edge of the "Go to" button. The page cannot see them, so the app now measures the room they take and the top bar starts past it.

![Three strips of the top of the smallest iPad window. First, before the fix, in Arabic on page 7: the three window buttons sit on the left end of the bar, over the mus'haf button. Second, after, in Arabic on page 604: the buttons stand alone and the bar's first button starts to their right. Third, after, in English: the app's name starts to the right of the buttons.](the-apps/ipad-window-buttons.jpg)

| Looked at on 2026-12-23, iPad Pro 13-inch simulator, iPadOS 26.5, a build made as the store build is | Before | After |
|---|---|---|
| The smallest window (375 by 486 points upright, 375 by 734 on its side) | buttons on the bar | clear, Arabic and English upright; Arabic on its side |
| Half the screen (511 points wide upright, 683 on its side) | buttons on the bar | clear, Arabic and English upright; Arabic on its side |
| Slide Over (375 points wide) | buttons on the bar | clear, Arabic and English upright; Arabic on its side |
| The window fills the screen | no buttons, no fault | the bar is where it was |
| The info panel, opened in the smallest window | not looked at | opens under the bar, clear of the buttons |
| The app's own Full screen, in the smallest window | not looked at | the bar goes and the page's corner starts about 20 points clear of the buttons; "Show the bars" is at the foot |
| The app started cold in a small window kept from the last use | not looked at | the bar opens already clear |
| The app told that the iPad is in Arabic | not looked at | clear; the buttons stayed on the left (an iPad whose own language is Arabic draws them on the right: question ⑩) |
| The iPhone app | no buttons, no fault | its page is told of no buttons, and the mus'haf button is in its bar |

- **In a narrow window the bar has less room than the narrowest phone.** So in a window up to 460 points wide the mus'haf button steps aside in both languages, as it already does in English on a 320-point phone; "Choose the mus'haf" in the info panel is the way to it. In English the line under the name goes in a window up to 560 points wide.
- **An iPadOS 26 window can be any width, so every width is tried.** A browser test tries each point from 375 to 640 and every fifth to 760, in both languages, with the buttons on the left and on the right. My first tests tried two widths and passed while the bar grew a line just past each cut-off (426 to 437 points in Arabic, 522 to 536 in English). A second reader of the change asked for the sweep, and it found them.
- **The page keeps its size in the smallest window, so its lower lines start under the bottom bars.** The reader drags it up, as on a phone on its side. Seen in a touch test browser at that size, and held by a test; not tried by hand in the simulator.
- **Moving the bar down under the buttons was not built.** It would take 43 of the about 276 points the page has in the smallest window, and moving sideways fits.
- **Apple's kit reports the corner's size even when the window fills the screen and shows no buttons** (66 by 53 points every time, on iPadOS 26.5). So the app compares the window with the screen, and tells the page of no buttons when they match.
- Tests seen failing first: four in the browsers (one for each language and side, each trying every width; seen failing before the fix in their first form, and again as the sweep against the first cut-offs), four of the app's own (which side, a full-screen window, the script, when the page is told), three for the make target, and the simulator look, which failed with the fix switched off (two of the app's buttons under the buttons) and passes with it on. Three are guards that passed when written: the bar is unchanged with no buttons, the page drags up in the smallest window, and a window with no buttons sends the page nothing.
- The simulator look is `make app-shared-screen`; it runs only when asked. The part of the app that measures the corner exists only on the iPad, so no automatic test runs it (question ⑨).

Backlog row `ipad-split-view-never-tried`, closed. What was not looked at is question ⑩.

### ⑦ One record says the Apple team's number is never written into the repo, and it is · **fixed**

The launch note says so, and ten checked-in files held the number (an older plan held another one). It is not a password: it is printed inside every signed app and in the link file Apple reads. On 2026-12-29 the owner chose to take it out all the same, because the repo should carry no account detail. Done on 2027-01-01.

- **The builds needed no change.** They already read the number from the laptop's signing certificate. Only notes held it.
- **A test now refuses it**: no checked-in file may hold this laptop's number, or give any team number in a sentence.
- **Older versions in the history still hold it**, and that is expected.

Backlog row `team-number-in-tracked-files`, closed.

### ⑧ Older records describe the apps as they stood in the autumn · **open**

Found by reading them against the code on 2026-12-22. They are listed, not fixed, apart from the four under "Corrected" below.

- The first design note says the page tells the app three things and that the app has "no screens of its own, and no data". Today it is four things, a card of its own, and what the table above lists.
- The same note says "the Mac and iPad app". The iPhone is the same app as the iPad's.
- The code map names 13 of the app's 33 code files.
- The launch note still has the heading "Sign-in is not built yet", says the Mac app is not archived, and waits on hifth.app's first upload. All three have happened or are built.
- Three records tie the lock on uploading to a lawyer's answer or to the two permission emails. The code that holds the lock reads one thing: the owner's choice of 2026-12-21. Which of these is meant to hold is the owner's to say; nothing here was changed to agree.
- The by-hand list opens with "nothing here is waiting on the owner today". Two rows of the waiting list point at its items.

Backlog row `older-app-records-are-stale`. It serves no goal, and waits.

### ⑨ Nothing tested the code that only the iPad and iPhone have, and there was no saved picture of the Mac app · **fixed**

Split from question ④ on 2026-12-22. Fixed on 2026-12-23.

| | Before | Now |
| --- | --- | --- |
| The app's own tests | built for the Mac only, which leaves the iPad-only code out | built twice: for the Mac (34 groups), and into the iPad app, run in the simulator (35 groups) |
| A push that changes the app's code | ran the Mac build of the tests | runs both, 20 seconds in all once built; a failure on the Mac stops there |
| Tests of the iPad-only parts | five, of the half that also builds for the Mac: what the app sends the page for a Pencil gesture, and the sound's two names as text | seven more, which run the real code: the silent-switch setting as the system holds it, each Pencil setting's name, the Pencil's listener on the web view, how the web view is set up, what the page is told |
| Saved picture of the Mac app | none | one: the two-page spread with a verse chosen |

![The Mac app at 1280 by 800: the two-page spread, one verse washed in orange, the tools above the page and the verse's panel below.](the-apps/mac-saved-picture.jpg)

- **The seven new tests passed the moment they were written**, so each was seen failing another way: five deliberate faults were put into the app for one run, all seven went red, and the app's files were put back exactly.
- **The Mac picture is taken by the app of itself**, at a fixed window size, in the light look, in English, with an empty store, so nothing of the laptop's or the owner's is in it. Two takes were the same, pixel for pixel. It opens the Mac app for a moment and presses no key.
- **Taking the pictures found two more things**: the four older pictures no longer match (question ⑪), and the comparing script gave the wrong reason for two of them (fixed, with tests).
- **Still held by no automatic test**: question ⑫.

Backlog row `ipad-only-app-code-untested`, closed.

### ⑩ The iPad app in a window had been looked at on one iPadOS only · **answered**

**What it changes for a hafiz:** a reader on an older iPad (iPadOS 17 or 18) who keeps Hifth beside another app, and a reader whose iPad is set to Arabic, get a top bar with every button in reach. Looked at in the simulator on 2026-12-23. Three faults turned up on the way and are fixed (questions ⑬, ⑭ and ⑮). None of it is in a reader's hands: no build has gone to Apple.

![Two pictures of an iPad on iPadOS 18.5. Left: Hifth on the wider side of Split View with Safari beside it; the top bar holds the app's name, the page number, Go to and the mus'haf button. Right: Hifth as a narrow Slide Over strip over Safari; the bar holds the name, the page number and Go to, and the whole page shows below.](the-apps/ipados-18-shared-screen.jpg)

| Looked at on 2026-12-23, simulator only, a build made as the store build is | The app's width, in points | What the top bar held | Result |
|---|---|---|---|
| iPadOS 18.5, iPad Pro 11-inch: a plain start, upright | 834 | name, page, Go to, mus'haf | starts; every part inside |
| iPadOS 18.5: Split View beside Safari, upright, the wider side | 504 | the same four | every part inside, none overlap |
| iPadOS 18.5: Split View beside Safari, on its side | 600 | the same four | every part inside |
| iPadOS 18.5: Slide Over, English | 320 | name, page, Go to (the mus'haf button steps aside under 360 points in English, as on a narrow phone) | every part inside |
| iPadOS 18.5: Slide Over, Arabic | 320 | four parts | every part inside, none overlap |
| iPadOS 17.4, iPad Pro 12.9-inch: a plain start, then Slide Over over Safari | 1024, then 375 | seven parts, then four | starts; every part inside |
| iPadOS 26.5, the iPad's own language set to Arabic: the smallest window | 375 | three parts | iPadOS draws its window buttons on the right, and the bar makes room there |
| iPadOS 26.5, settings as a page of their own, smallest window | 375 | the bar is covered | the window buttons sat on the page's heading: fixed, question ⑬ |
| iPadOS 26.5, the app's own Full screen, smallest window (again) | 375 | the bar is hidden | the whole page shows; nothing of the app's under the buttons |

![Two strips of the top of the smallest window on an iPad set to Arabic. The three window buttons are at the right end. In the first strip the app's Arabic name ends before them; in the second, with the one-button settings switched on, the same.](the-apps/ipad-arabic-ipad-window.jpg)

- **On iPadOS 17 and 18 there are no window buttons**, so the look's own check has nothing to fail on there. I read each part's place from the look's files and looked at every picture.
- **Not done: the narrower side of Split View on iPadOS 17 and 18.** The look could not drag the divider. The narrow widths were reached through Slide Over (320 and 375 points); the widths between are held by the browser tests only.
- **The look's text said the bar was hidden on the Arabic iPad while the picture showed it.** iPadOS names the bar in the iPad's own language, and the look knew only the English name. It now knows both.
- Everything here is the simulator. iPadOS 27 and a real iPad are question ⑰.

Backlog row `ipad-window-other-versions-not-looked-at`, answered.

### ⑪ The four saved pictures of the iPad and iPhone app are from October, and none matches today's app · **open**

Found on 2026-12-23, when the pictures were taken again to add the Mac's. The four were last saved on 2026-10-08. Nothing runs the comparison by itself, so nobody saw them go out of date. In each pair below, the saved picture is on the left and today's app is on the right.

![The iPad app with a verse chosen. Saved: a row of tools under the top bar, and five buttons in the verse's panel. Today: no row of tools, and two buttons in the panel.](the-apps/saved-vs-today-ipad-verse.jpg)

| What differs | Why | Traced to |
| --- | --- | --- |
| The row of tools under the top bar is gone; a "Mark up" button sits at the bottom right | on a touch screen that never chose, the tools now live behind that button | the code's default, changed on 2026-10-11 |
| "Full screen" has left the bottom left | Full screen is entered from the page bar now | a note in the page's code; no date found |
| The verse's panel has Share and Bookmark only | Listen is left out of a store build (its source allows personal use only); "Same roots" is off until the root review; the outside-library link is a developer's tool now | each one's switch in the code |
| The red ribbon on page 45 is gone | a picture run starts with an empty store on every device, so no saved place is drawn | the code, added on 2026-11-17 |
| "Tajweed beta" reads "Tajweed unchecked" | the label was reworded | the app's words, merged on 2026-11-17 |
| On the iPhone, the line under the app's name is gone | the narrow top bar was refitted | not traced to one change |
| **On the iPhone, the page sits differently behind the verse's panel** | **not traced** | **nothing: look at this pair** |

![The iPhone app with a verse chosen. Saved: the page's first line is hidden under the top bar and its foot shows above the verse's panel. Today: the page starts under the top bar and the panel covers its last two lines. The chosen verse is whole in both.](the-apps/saved-vs-today-iphone-verse.jpg)

The last row is the one that could be a fault. In October the page moved up when the panel opened, so its foot stayed in view and its first line went under the top bar. Today the page stays put and the panel covers the last two lines until it is closed. The chosen verse is whole both times. I did not find the change that did this, so I cannot say it was meant.

> [!note]- The other two pairs
> ![The iPad app on page 45. Saved: tools under the top bar, a red ribbon at the page's edge, "Full screen" at the bottom left. Today: none of the three, and "Mark up" at the bottom right.](the-apps/saved-vs-today-ipad-page.jpg)
>
> ![The same page on the dark desk, with the same three differences.](the-apps/saved-vs-today-ipad-dark.jpg)

How much differs, counted by the comparing script: 10.4%, 6.5% and 8.1% of the three iPad pictures, 9.4% of the iPhone's. The allowance is 0.5%.

**The question for the owner: may the four be re-taken from today's app?** Five of the seven differences trace to a change in the code, one to no single change, and one to nothing. None traces to a decision of yours, so look at the pairs first, the iPhone's above all. All five of today's pictures start from an empty store, so nothing left over from a morning of walks in the simulator is in them.

- **Yes.** The saved pictures match the app again, and the next change in its look is caught. It commits us to nothing else.
- **No, or not yet.** The comparison stays red, and it cannot tell a new fault from these old differences.

Either way, the comparison still runs only when someone asks. To answer the rest: run it as one of the first steps of the store release, so a store build is never made from an app whose look nobody compared. Backlog row `app-saved-pictures-out-of-date`.

One more difference since this comparison: the pale square behind the page slider's handle is gone (question ⑮). Of the five pictures the last comparison took, the two of the iPad on page 45 show the slider, each with the pale square, so both will differ by it. In the other three (the iPad, the iPhone and the Mac on a chosen verse) the verse's panel is in front of the slider.

### ⑫ No automatic test pressed Share or Save in the iPad app · **fixed**

**What it changes for a hafiz:** nothing they see. If a change to the app's own code breaks sharing a verse or saving the bookmarks in the iPad app, a test now fails before the change leaves this laptop. Before, only a person pressing the buttons would have found it.

![Two of Apple's own windows over the iPad app. Left: the share window, with the app's icon, the caption hifth.app, and Reminders, Copy and Add to Reading List. Right: the save window, with On My iPad chosen and "Save as hifth-bookmarks" at the bottom.](the-apps/ipad-share-and-save-windows.jpg)

```mermaid
flowchart TD
  push["A push that changes<br/>the app's code"] --> mac["The app's own tests,<br/>built for the Mac"]
  mac --> ipad["The same tests,<br/>inside the iPad app"]
  ipad --> web["New: put this branch's<br/>public page in the app"]
  web --> press["New: press Share and Save<br/>in the iPad app"]
  press --> share["Apple's share window,<br/>caption hifth.app"]
  press --> save["Apple's save window,<br/>file hifth-bookmarks"]
```

- **Share.** The test opens a verse, presses Share, then Website link, and finds Apple's share window with the caption hifth.app inside it.
- **Save.** The test drops a bookmark, opens the list of what was opened, presses Save to a file, and finds Apple's save window with the bookmarks file's name in Apple's own name box. Then it cancels and lifts the bookmark.
- **Seen failing first, for the real reason.** With the one line of the app that presents each window switched off (never committed), each test failed with "Apple's window never opened". Then three runs of three passed, about 35 seconds each.
- **A push runs them** when it changes the app's code, after the two runs of the app's own tests. It first puts this branch's public web build in the app (8 seconds), so the buttons pressed are this branch's own. All of it took 71 seconds on 2026-12-23.
- **A change to the page alone presses nothing.** The run starts only when a push changes the app's code. A push that only renames a button on the page is not caught then; it fails at the next push that changes the app's code (question ⑱).
- **The store build only.** In the pitch build a verse opens the commentary and no Share is on screen (seen in a picture on 2026-12-23), so sharing from the pitch build is not covered by this test. Run by hand with the pitch build in the app, the run stops and names the command that fixes it.
- **Simulator only, iPadOS 26.5.** The names the test looks for are Apple's, read from the simulator that day. Other iPadOS versions, the iPhone and a real device were not run. Sending the link and tapping it stay by hand (check 36).

Backlog row `ipad-share-and-save-untested`, closed.

### ⑬ With settings as a page of their own, iPadOS's window buttons sat on the page's heading · **fixed**

**What it changes for a hafiz:** a reader who switched on the row of page icons (off unless chosen) and keeps Hifth in a window on iPadOS 26 can read the heading of the settings page. Before, the window buttons covered its first letters. Fixed in the code on 2026-12-23; no reader has a build with it.

![Three strips of the top of the smallest iPad window with the settings page open. First, before: the three window buttons sit on the word Settings. Second, after, in English: the heading starts to the right of the buttons. Third, after, on an iPad set to Arabic: the buttons are at the right and the Arabic heading ends before them.](the-apps/ipad-settings-page-window.jpg)

- The settings page covers the top bar, so the room the bar makes for the buttons (question ⑥) did not help it. The page's heading now takes that room itself, and only as much as the page's own side room does not already give. In a window wide enough for the page's 640-point column that is nothing.
- Found by the simulator look, which failed by itself: "iPadOS's window buttons sit on 1 of the app's buttons (Settings)".
- Tests: four in the browsers (English and Arabic, buttons on the left and on the right), each at every width from 375 to 640 points and every fifth to 760. The two with the heading on the buttons' side were seen failing first. The other two are guards: they passed before the fix.
- Seen after, in the simulator on iPadOS 26.5: in English; in Arabic with the buttons on the left; and on an iPad set to Arabic, with the buttons on the right.
- What else could sit under the buttons, looked at in the same smallest window on 2026-12-23: the app's own Full screen hides the bar and puts nothing there. Go to, the list of what you have opened, a verse's tools and the info panel all rise from the bottom and leave the bar showing, so their close buttons are nowhere near. The look passed by itself on each.
- The mus'haf picker: its button is not in the bar in the smallest window, in English or Arabic. In a window 699 points wide it is, and the picker rises from the bottom like the others (looked at later on 2026-12-23; the look passed by itself).
- Not looked at: the developer page, which exists only on this laptop's dev server.

Backlog row `settings-page-under-window-buttons`, closed.

### ⑭ The iPad app drew the settings gear as a colour emoji · **fixed**

**What it changes for a hafiz:** nothing in revision. The settings icon now matches the icons beside it, follows the dark theme, and takes the tint that marks the page showing. Fixed in the code on 2026-12-23; no reader has a build with it.

![Two strips of the row of page icons in the iPad app. Before: the settings icon is a grey shaded emoji gear beside a line-drawn book. After: both icons are line drawings, and the settings icon is tinted because its page is showing.](the-apps/ipad-row-settings-icon.jpg)

- iOS draws some characters as a colour emoji unless the app asks for the text form. The app has had a check for this since 2026-10-09 (the "go to this verse" arrows), with its list of characters kept by hand. The gear was not on the list.
- The check now asks Unicode's own list, which the browser engine carries, so no character can be missing from it. It then found three more bare gears: the one-button settings in the top bar (a setting, off unless chosen), and the sentence in each language that explains that setting. All three now ask for the text form.
- The row's icon is a line drawing, like the book beside it.
- Tests: the row's icons are drawings in the row's colour (seen failing first), and the wider check (seen failing first on the three places). Two more are guards.
- Seen in the simulator on iPadOS 26.5: the row's icon and the top bar's gear, in English and Arabic, and the sentence in settings, in English. Not seen: that sentence in Arabic. Not looked at: iPadOS 17 and 18.
- The same check run once by hand over the style sheets and the page file, which it does not read: 69 files, none with such a character.

Backlog row `gear-drawn-as-emoji`, closed.

### ⑮ The page slider's handle had a pale square behind it in the iPad app · **fixed**

**What it changes for a hafiz:** nothing in revision. The slider under the page looks as it was drawn. Fixed in the code on 2026-12-23; no reader has a build with it.

![The slider's round handle, enlarged, twice. Before: a pale square with a soft shadow sits behind the round handle. After: the round handle alone.](the-apps/ipad-slider-handle.jpg)

- The slider keeps the browser's own handle for the keyboard and for screen readers, made see-through, and draws its round knob over it. iOS gives a slider's handle a shadow, and a see-through square still casts one.
- The style rule now says no shadow. A test holds the rule (seen failing first). It holds the rule, not the pixels: the square shows only in iOS's browser engine, so the fix was checked by picture.
- Seen in the simulator before any change that day, on iPadOS 26.5 and 18.5. Seen gone after, on 26.5. When it first appeared was not traced.
- Not looked at: the iPhone app, and Safari on a real iPhone or iPad. They use the same engine, so they may have had it too. The one saved picture of the iPhone app does not settle it: a verse's panel is in front of the slider there.

Backlog row `ipad-slider-handle-pale-square`, closed.

### ⑯ In English, the app's words are drawn in a different face on iPadOS 18.5 · **open**

**What it changes for a hafiz:** nothing in revision. In English, the app's name and the words under the slider were drawn in a sans-serif face on iPadOS 18.5, and in a serif face on 17.4 and 26.5 (simulator, 2026-12-23; the two faces show in the pictures under questions ⑩ and ⑬). Arabic is not affected.

The app asks for its Arabic faces first, in either language. Those faces do not hold Latin letters on every system, so each iPadOS falls back to a face of its own. To answer it: name a Latin face for the English words, look at it on each simulator, then compare the saved pictures. A change of face shows in the saved pictures, so re-taking them needs the owner's yes. Not checked on a real iPad. Backlog row `english-face-differs-by-ipados`.

### ⑰ Not looked at: iPadOS 27, and a real iPad beside another app · **open**

- **iPadOS 27.** No simulator for it is on this laptop. When one is, repeat the walk's window looks there.
- **A real iPad.** Parked on the by-hand list (check 37): Hifth beside another app, and as a narrow strip, on the owner's iPad.

Backlog row `ipad-window-ipados-27-not-looked-at`, waiting on a simulator.

### ⑱ Three iPad-only parts are held by no automatic test, and a page-only change presses nothing · **open**

What question ⑫ left:

- **Saving a cropped picture.** It uses the same save window as the bookmarks file, by another button. No test presses it.
- **A Pencil squeeze.** A test cannot make one; a double-tap is tested through the older call only. Both stay on the by-hand list (check 19).
- **The small part that reads the room iPadOS's window buttons take.** The simulator look of question ⑥ checks it, only when someone runs it.
- **A push that changes only the page's code.** The Share and Save run does not start, so a renamed button is found one push late.

To answer the first: one more click-through test that crops a picture and presses its Save. To answer the last: start the run when a push changes the page's code too (about 70 seconds more on such a push). Backlog row `ipad-crop-save-and-two-parts-untested`.

### Corrected the day this page was written

- **Three comments in the page's code said the page inside the apps has no clipboard and no share call.** The app's own probe says it has both, in the Mac app and in the iPad simulator. So the Copy button in "Report a problem" shows inside the apps, as the report's page says. The comments now say what was measured. Whether a press of Copy works on a real device is added to by-hand check 29.
- **A backlog row asked for recitation to be heard with the silent switch on.** That was built on 2026-11-16, and its test passed today. The row is closed; the check on a real device stays on the by-hand list.
- **The code map called the apps "the Mac and iPad app".** Its entry now names the iPhone too and points at this page.
- **A skill and a backlog row said the Mac store build does not ask for Sign in with Apple.** Its permissions file has asked for it since 2026-11-18. Both now say so. Links from hifth.app opening the Mac app are still not asked for.
- **Added later on 2026-12-22, from [the links page](links-and-sharing.md):** the table of what leaves the app said a shared link and an answer to another app carry the place. Both can also carry the look-alike verses the reader hopped through; the table now says so, and the links page asks whether they should. (Later the same day the answer to another app stopped carrying them; the table says so.) Three more comments, in two files, that said the page inside the apps has no clipboard were corrected.

### Already on other pages

- Sign-in, the copy of marks, and what switches them on: [the accounts page](accounts-and-marks.md).
- Rings or a row for the pens: both are built, and the owner picks with a real Pencil (backlog row `pencil-pens-as-rings`).
- Recitation with the screen locked, on the lock screen, over AirPlay, and by asking Siri: plans only. None is in the code, none serves a goal today, and each waits.

## Which older notes is this page built on?

Read on 2026-12-22. Only one has a page of its own.

| Note | Linked? | Why |
| --- | --- | --- |
| [How a reader tells us something is wrong](report-a-problem.md) | yes | read whole against the app today. Its picture predates two parts of the report, as the note says |
| The first design note for the apps | no | its opening says the opposite of the app today (question ⑧). Its long list of fixed faults is history |
| The iPhone app note | no | it carries the app's Apple number, and half of it is plans for recitation |
| The Pencil research note | no | its answers are on this page. Its research half was not rechecked |
| The App Store launch note, the tester plan | no | written before the owner's choice of 2026-12-21 |

## What was decided, and what has no record?

Decided, with a record: [the private demo goes to the owner's own devices only](native-testflight-options.html) (2026-10-11), and [the store release goes out without the two features](store-upload-licence-choice.md) (2026-12-21).

No row in the decision index, by a search of its 87 rows: showing the web app in an Apple window at all; the address the page has inside the app; the Pencil's double-tap and squeeze (the owner's answer of 2026-10-12 is in the research note); the form of the links other apps send; keeping Apple's crash reports on the device. Their reasons are in notes and in the code's comments.

## What is this not settling?

- Whether and when anything is uploaded to Apple. That is the owner's yes.
- Which record of the upload lock is meant to hold.
- How the apps feel in the hand. Every by-hand check is still to do.
- Whether marks follow a reader between devices, by sign-in or through their own iCloud.
