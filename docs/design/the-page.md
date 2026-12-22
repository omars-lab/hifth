# How does a hafiz see the printed page in Hifth, and get to any of its 604 pages?

*Written 2026-12-22. It is the fifth of the feature design pages the owner asked for on 2026-12-21 ([the list](feature-design-pages.md)): pictures of the feature, what it does, what feeds it, a sample of the data, the checking it needs, and what is still open. It serves no goal of its own; it is here because every other feature sits on top of the page.*

*This note is the record. Its page is [the-page.html](the-page.html), on the site at <https://design.hifth.app/docs/design/the-page.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are taken by `scripts/shoot-the-page.mjs` from a copy of the website built the way the first App Store release is, in a test browser on a laptop: a computer window 1280 wide, a phone-sized screen and a tablet-sized screen. None is a picture of a real phone or iPad. The iPad and Mac apps carry a build of the same reader; what only a real device can show is under "What must a person check?".*

> [!tip] Short version
> **The page on the screen is the page in the hand.** Hifth shows the Madinah print page for page: 604 pages, the same lines in the same places. On a wide screen it opens like a book, two pages with a fold.
> **There are three ways to move, by how far.** Turn to the next page. Drag the bar under the page to anywhere in the book. Or name a place in "Go to".
> **It is shipped:** in the website today and in the build for the first App Store release. It needs no account, and nothing is worked out on a server.
> **On the website, a page read once opens again with no connection.** The last 32 pages read are kept on the device, and a reader can keep a whole juz for good.
> **What this page found:** "Go to" takes no page number, though a decision record says it does. Two of the owner's picks were never written up as decisions. Four older records said the opposite of what the app does; each now carries a dated correction.

```mermaid
flowchart TD
  far{"How far is the<br/>place I want?"}
  far -- "the next page" --> turn["Turn<br/>swipe · edge · arrow<br/>key · wheel"]
  far -- "somewhere<br/>in the book" --> bar["The page bar<br/>drag, or press<br/>a juz mark"]
  far -- "a place<br/>with a name" --> goto["Go to<br/>a surah, a juz<br/>or a verse"]
  turn --> page["The printed page"]
  bar --> page
  goto --> page
  page -- "too small to read" --> zoom["Make it bigger<br/>buttons or a pinch"]
```

## What do the words on this page mean?

- **Verse (ayah):** one numbered sentence of the Qur'an. 2:255 is verse 255 of surah 2.
- **Surah:** one of the Qur'an's 114 chapters.
- **Hafiz:** a person who has memorised the Qur'an. *Huffaz* is the plural.
- **Mus'haf:** a printed copy of the Qur'an. Here it means the Madinah print of the King Fahd Complex, in the reading of Hafs from 'Asim, which has 604 pages.
- **Juz:** one of the 30 equal parts the Qur'an is divided into for reading. A **hizb** is half a juz, so there are 60.
- **Opening:** the two pages a book shows when it lies open. The 604 pages make 302 openings.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **A hafiz remembers a verse by where it sits on the page:** top of the left page, third line. That memory only works if the screen shows the same page they memorised from. So the app never re-flows the text. It shows the print's own page, and every way of moving lands on a whole page.
> **A page number is how huffaz name a place** ("page 255", "the third page of juz 9"). The page bar and the juz marks serve that. Typing a page number does not work yet (open question ①).

## The printed page

![Two pages of the mus'haf open like a book on a computer: page 7 on the right, page 8 on the left, with the bar of tools above and the page bar below](the-page/book.png)

*A computer window, in English. The page drawings are the King Fahd Complex's print.*

### What does it do?

- **It shows one print, whole.** All 604 pages of the Madinah print ship with the app. Three other prints are listed in the app as not available yet, each with its reason.
- **Each page is a drawing, not typed text.** The letters are the print's own shapes. Nothing on the page is a font the device could swap or a line the screen could re-wrap. A check in the build refuses a page file that holds typed text.
- **Every verse can be pressed.** Each page carries an outline for each verse with its number. That outline is what the tools, the look-alike links and the marks hang on ([marks](marks-notes-bookmarks.md), [look-alike verses](look-alike-verses.md)).
- **The page prints its own surah, juz and page number**, as the paper does.
- **The first two pages are larger text in a frame**, as in the print. A setting shows them at the usual size instead.

> [!note]- What a reader sees when a page cannot be shown
> - "Loading…" while the page arrives.
> - "Could not load page 7. Try again." when it did not arrive.
> - "The page stopped working" with a button "Open the page again", if the page's own code fails.
> - "A new version of Hifth is ready. Reload to start using it. Your marks stay as they are." A new release never replaces a page that is open; the reader presses Reload.

### What works with no connection, on the website?

| What | Kept on the device? | For how long |
|---|---|---|
| The app itself (its code, its wording, the index of pages) | Yes, from the first visit | Until the next release |
| A page the reader has opened | Yes | The last 32 pages opened |
| A juz the reader chose to keep ("Keep juz 3 here") | Yes, with its look-alike links | Until the reader removes it |
| A page never opened, in a juz not kept | No | |

All 604 pages are not saved at the first visit on purpose: they are 92 MB.

This table is the website's. The iPad and Mac apps carry the reader inside the app, and how they hold the pages belongs on the apps' own design page, which is not written yet.

## One page or two

![The same page on a phone-sized screen and on a tablet-sized screen held upright: one page each](the-page/phones.png)

*A phone-sized screen (left) and a tablet-sized screen held upright (right), in a test browser.*

### What does it do?

| The screen | What shows |
|---|---|
| A phone | One page |
| A tablet held upright | One page |
| A tablet on its side, 1024 wide and 775 tall or more | Two pages, like an open book |
| A computer window, 1024 wide and 600 tall or more | Two pages |
| Any wide screen, after the reader presses "One" | One page, with room beside it for a list |

- **The odd page is on the right and the even page on the left**, as in the bound book. Page 1 faces page 2.
- **The rule for "wide enough" protects the size of the text.** A page of the open book is never narrower than the page on the narrowest phone. A short laptop screen is the one exception, by the owner's pick on 2026-10-23: it keeps the open book down to 600 tall. Measured that day, one page was no bigger there than each of two, and its last lines sat under the bars.
- **Turning the device changes it,** until the reader has pressed "One" or "Two" once. After that their pick stands.
- **A link can ask for one page or two.**
- **The pick is not remembered.** After a reload the screen's shape decides again (open question ②).

> [!note]- Settings a reader has here, each kept on the device
> | Setting in the info panel | Choices (the first is the default) |
> |---|---|
> | How big a verse's page opens | A little closer · The whole page |
> | Turning the iPad back upright | The size it opened at · The whole page |
> | Where the page goes when a list opens beside it | Page moves aside · Page stays in the middle |
> | The first two pages | Large text · Usual size |

## Turning a page

![A page lifting from the outer left edge of the open book, with the next pages showing under it](the-page/turn.png)

*A computer window: the pointer has grabbed the book's outer left edge and is pulling the page across.*

### What does it do?

| Way to turn | Where | What it does |
|---|---|---|
| Swipe across the page | A phone or a tablet, one page showing | A finger moving right goes to the next page, as a leaf travels in the bound book. It does not flip with the app's language |
| Grab the outer edge | A computer or a tablet, two pages showing | The left edge goes forward, the right edge goes back. A drag in the middle of a page does not turn |
| The two arrow buttons on the page bar | Everywhere | "Next page" is on the left, "Previous page" on the right |
| Left and Right arrow keys, Page Down and Page Up | A keyboard | Left is the next page |
| The mouse wheel, or two fingers on a trackpad | A computer | Down is the next page, one page for each movement |
| Shift with the wheel | A computer | Jumps to the next or the previous juz |

- **With two pages open, one turn moves a whole opening:** from pages 7 and 8 to pages 9 and 10 (the owner, 2026-09-28).
- **At either end nothing moves,** and the app says "First available page" or "Last available page".
- **A swipe has to mean it.** It turns when dragged a quarter of the page's width, or flicked. A stroke that starts within 24 pixels of the screen's edge is left for the phone's own "back" swipe. On a page made bigger than the screen, a sideways drag moves the page and does not turn it.
- **The words never move while the page turns,** in any of the three looks below. Letters that slide or bend are harder to trust than letters that stay still.
- **With motion turned down on the device, the page just changes.** The edge can still be grabbed; nothing is drawn lifting.

> [!note]- Three looks for a turn; the reader picks one
> The owner chose on 2026-09-26 to keep three of four as a setting, "Turning the page" ([the options, to try](page-turn-curl-options.html)).
> | Look | What a reader sees | |
> |---|---|---|
> | Flat seam | A band passes over the page | the default |
> | Curl | The leaf curls over carrying grey lines; the words appear once it lies flat | |
> | Shadow | A shadow lifts off the edge and the page changes under it | |
>
> The fourth, a leaf that curls carrying the real words, was ruled out: it is the only one that moves the letters.
>
> Two more settings: "Turning a page bigger than the screen" (Start at the top · Keep the same height) and "Turning with a card open" (Grab the edge through the card · Card stops short of the edge · Arrows and keys).

## The page bar and "Go to"

![The page bar with a pointer resting on it: the bar spreads open there, names three juz and the page under the pointer](the-page/bar.png)

*A computer window: the pointer rests on the bar, a little left of the middle. The bar spreads open under it and names juz 20, 19 and 18 and the page under the pointer, page 364. The round handle at the right has not moved: the book is still on page 7. This picture shows the magnifier, not a drag.*

### What does the page bar do?

- **It is as long as the book.** Page 1 is at the right end and page 604 at the left, in both languages.
- **Thirty marks show where each juz opens.** Each mark is a button: press it and the app goes to that juz. Letting go of a drag near a mark does not pull the page onto it (the owner, 2026-09-02; [the options](page-bar-options.html)).
- **The page changes when the reader lets go,** not while dragging. While dragging, a read-out says the page, the juz and the surah.
- **Four pages belong to two juz,** because a juz begins partway down them: pages 62, 121, 201 and 502. The read-out names both, "Juz 3 → 4".
- **With a mouse, the bar spreads open under the pointer** like a magnifier, and names the juz, the hizb and the page under it ([the options](page-bar-numberline-options.html); [the plan it was built to](page-bar-zoom-plan.md)). A setting turns this off.
- **With a thumb, sliding up slows the handle:** half speed from 50 pixels above the bar, a quarter from 100, a tenth from 150. A strip of page marks above the thumb zooms in as it slows, so one page out of 604 can be hit ([the options](page-bar-phone-scrub-options.html)).
- **After a long jump there can be a way back.** A "Back" button beside the bar returns to the page left. It is a setting, off today.

### What does "Go to" do?

![The "Go to" panel: a box to type in, and the thirty juz as a grid of buttons](the-page/goto.png)

| Typed | Goes to |
|---|---|
| A surah's name, in Arabic or in English letters | The surah's first verse |
| A surah's number, for example 19 | The surah, and juz 19 is offered beside it |
| "juz 9" | Where juz 9 opens |
| 2:255 | That verse, on its page |
| Nothing | The thirty juz, as buttons |
| "page 19" | **Nothing: a page number is not understood** (open question ①) |

The key `/` opens it on a keyboard.

## Making the page bigger

![The open book at 150%: both pages larger, the same size, joined at the fold](the-page/zoom.png)

*A computer window after two presses of the "+" button. The read-out says 150%.*

### What does it do?

- **Two buttons and a read-out,** on a wide screen: nine steps from 80% to 500%.
- **Two fingers on the glass** pinch the page bigger or smaller, within the same limits.
- **A pinch on a laptop's trackpad** does the same, since 2026-11-07.
- **The mouse wheel never changes the size.** It turns pages. The owner chose this on 2026-08-06: size on a wheel put the two pages out of step.
- **With two pages open, both grow together** to the same size and stay joined at the fold (the owner, 2026-09-01). The open book slides so that the starts of the lines stay in sight.
- **A turn keeps the size. A jump does not.** Checked in a browser on 2026-12-22: at 150% with two pages open, two turns later it is still 150%. A link, a hop to a look-alike or a first open starts from the whole page.
- **The size is not remembered** after a reload (open question ②).
- **"Full screen" hides the app's own bars** so the page fills the window. The key F switches it and Escape leaves it. It is not the browser's full-screen mode.

> [!note]- Settings a reader has here, each kept on the device
> | Setting in the info panel | Choices (the first is the default) |
> |---|---|
> | Zooming with the buttons | Grow from the chosen verse · Grow from the middle |
> | Zooming in on the page | Keep the line starts in sight · Grow from the fold |
> | In full screen, the tools (a computer) | Stay down the side · Hide at the edge until the pointer comes · A small dock that opens out · Go away with the bars |
> | In full screen, the tools (a touch screen) | A Tools button in the corner · The bottom line stays · Go away with the bars |
> | Bars while reading | Always there · Hide while I read |

## Arabic and English

![The same open book with the app in Arabic: the buttons and the page number are in Arabic, the page is unchanged](the-page/arabic.png)

*A computer window with the app in Arabic.*

### What does it do?

- **The app's own wording comes in two languages.** Each holds the same 875 entries, and 47 more for the account section (counted 2026-12-22). A check in the build refuses an entry one language has and the other lacks, and an Arabic plural with a form missing.
- **It opens in the device's language,** and in Arabic when the device's language is neither. A reader's own choice is kept on the device and wins.
- **The switch changes buttons and menus only.** The app says so under it: "The mus'haf and the verse text are always Arabic."
- **What follows the language:** the words, the digits, how a surah's name is spelled, the comma.
- **What never follows it:** the page, and the direction of the book. The next page is to the left, the page bar runs right to left, and the Left arrow key goes forward, in English as in Arabic.

## What feeds all of this?

```mermaid
flowchart LR
  print["The Complex's print<br/>as page drawings,<br/>checked by our build:<br/>shapes, no typed text"] --> files["604 pages, and<br/>an index of which page<br/>each verse is on"]
  files --> device["The reader's device<br/>draws the page,<br/>and keeps their settings"]
```

> [!note]- What the diagram cannot say
> - **The page drawings come from an open project that published the Complex's print.** They were fetched once, and a fingerprint of every file is kept, so the build can tell if one ever changes.
> - **Nothing is worked out on a server.** The website is a folder of files. Which page a verse is on, where a juz opens and what "Go to" finds are all worked out on the device.
> - **Whose print it is, and on what terms we show it,** is in the project's sources file and in the app's own credits (the info panel). This page adds nothing to either.
> - **At most six page drawings are held on screen at once,** four for the page being read and two for the facing page, so a turn has the next page ready without holding the book in memory.

### What does the data look like?

These three samples are hand-written to show the shape. They are not copied from the app's files.

```text
The index of pages (one file, 24 KB)
  the print:        the Madinah print, Hafs
  a page's shape:   345 wide by 550 tall (pages 1 and 2: 235 by 235)
  page of verse:    1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, …   one number for each of 6,236 verses

One page (one drawing; page 300 is 154 KB)
  the letters:      about 25 drawn shapes, no typed text
  the verses:       one outline for each verse on the page, carrying "surah:verse"

A link to a place
  …/read/#/hafs-kfqc/p7             page 7 of this print
  …/read/#/hafs-kfqc/p7?view=two    the same, asking for two pages
```

## What must a person check?

What a machine can check here is checked by tests in real browsers, on this laptop, before every push. These are what a test cannot settle. All are parked; none is done.

| Check | Why a test cannot do it | Where it stands |
|---|---|---|
| Moving, pinching and turning on a real mid-range Android phone and an older iPhone | Speed on a real device is the question | Pending in the by-hand ledger; it also decides how many pages are held at once |
| A kept juz still opening after 8 days with no connection, installed and in a browser tab | It takes 8 days and a real phone | Pending in the by-hand ledger |
| Choosing a verse and turning with a screen reader's own gestures | Only a person can say if it is usable | Pending in the by-hand ledger; tagged for the App Store launch |
| A pinch on a Mac's trackpad inside the Mac app | No test can make a real trackpad pinch | Parked, by-hand list item 9. The owner, 2026-11-08: not tried yet |
| Pressing a juz mark with a real mouse while the bar spreads under it | The mark moves as the pointer nears it | Parked, by-hand list item 27 |
| The Arabic wording of counts, read by an Arabic speaker | Grammar a check cannot judge | Parked, by-hand list item 4 |
| Reading with the bars hidden, and the Back button, on a real iPad and phone | Whether it feels right is the question | Parked, by-hand list item 24 |
| Grabbing the page's edge through a note with a mouse, in the Mac app | The Mac app's own window | Parked, by-hand list item 20 |

### What stands between today and shipping?

Nothing is left to build: it is in the website and in the first App Store build as it stands. One check above is on the App Store launch's own list: the screen-reader walk, whose machine half is done and whose by-hand listen waits on the owner. The other by-hand checks are owed, and hold no release.

## Open questions, and what would answer each

### ① "Go to" takes no page number, though a decision record says a reader can type one. Should it? · **open**

*What we know.* Tried on 2026-12-22: "page 19" and "p19" find nothing, and 19 alone means surah 19. It never did take one. The record of the phone's page bar (2026-09-25) names "type the page number" as what a thumb can fall back on; it now carries a correction.

*What it changes for a hafiz.* A teacher says "open page 255". Today that is a drag along the bar and a few presses of the arrows.

*What would answer it.* A rough build where "p255", "page 255" and the Arabic for it go to that page, tried on a phone. The one thing to settle by hand is a bare number: surah, juz or page first.

### ② The pick of one page or two, and the size, are forgotten when the app is reloaded. Should it remember them? · **open**

*What we know.* Every other pick on this page is kept on the device. These two are not: a reload starts from the screen's shape and the whole page.

*What would answer it.* Build both ways behind a setting and let the owner use each for a day. Remembering the size has a cost: a reader could reopen the app to a page they cannot see the whole of.

### ③ Two of the owner's picks were never written up as decisions. Write them up · **open**

*Which two.* Two pages on a short laptop screen, down to 600 tall (2026-10-23). One turn moving a whole opening when two pages show (2026-09-28). Neither is in the decision list. The first has a write-up of its measures and sets aside a rule an earlier decision kept; the second is recorded only beside the code.

*What would answer it.* Two short records in the decision list, each saying who chose, when, and what was given up.

### ④ The running record of how a computer differs from a phone is out of date in six rows. Bring it up to date · **open**

*What we know.* It still says two pages begin at 740 tall, that an arrow key turns one page, that the size buttons are off with two pages open, and that a trackpad pinch does nothing. Since 2026-12-22 a dated box at its top lists the six rows and what the app does today; the rows are left as written.

*What would answer it.* Rewrite each of the six rows against the app, with a test named for each.

### Corrected the day this page was written

Four more records said the opposite of what the app does. Each now carries a dated line; what was decided is left as written.

- **Two pages magnified together:** the record said a magnified open book cannot slide sideways and that the size is dropped at a turn. Both changed later.
- **The phone's page bar:** the record leaned on typing a page number (question ①).
- **Where two pages begin:** the record did not know the later rule for a short laptop (question ③).
- **The app's wording:** the record's counts were of July.

Two older design notes about the computer layout and about turning a page were written before the app was built. They stay in the repository as a record of the thinking, each with a dated box saying it no longer describes the app. They are not published as pages.

### Already asked on other pages

- **Where the app's buttons, settings and help should live,** including moving "Go to", the size buttons and one page or two onto the page bar: [the layout plan](app-layout.md), thirteen items. A rough build is in the app behind a setting, "The new layout", off today. Three of its items are the owner's picks and are on the waiting list.
- **Does the magnifier make a juz mark hard to press with a mouse?** [The magnifier's plan](page-bar-zoom-plan.md), item ①.
- **When a reader makes their phone's text larger, should the bars around the page grow?** [Larger text](larger-text-options.md). The page itself is never touched by that choice; it has its own size control.

## What is this not settling?

- **Other prints.** Warsh, Qalun and the Indo-Pak print are named in the app as not available. Each waits on a source we may ship.
- **The tajweed colours and the "same root" panel.** Both are off in the first App Store build and have [their own page](left-out-features.md).
- **How the page bar looks.** Its look was chosen on 2026-09-25 (a thin track cut into thirty pieces, a round handle). The pictures that choice was made from were not kept, and this page did not check the bar against the record.
- **The iPad and Mac apps' own windows, menus and links.** They show this reader; what the apps add around it is theirs.
