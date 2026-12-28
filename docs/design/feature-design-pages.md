# Which groups of features have a design page a stranger could follow, and which is written next?

*Written 2026-12-21 for the owner's ask of that day: "each of the main buckets of our features should have these sorts of designs with mocks and arch diagram, in the hub".*

*This note is the record. Its page is [feature-design-pages.html](feature-design-pages.html), on the site at <https://design.hifth.app/docs/design/feature-design-pages.html>, rebuilt from this note by `scripts/build-design-note.mjs`.*

> [!tip] Short version
> **One page has the full shape today:** [the two features left out of the store release](left-out-features.md). Real pictures of the feature on, what it does, what feeds it as a diagram, a sample of its data, what a person must check, and what stands between today and shipping.
> **Nine more groups cover the rest of the app.** Most have notes already, written to choose between options. None was written to explain the feature to someone new.
> **Order: what a scholar would be shown first.** The commentary beside the page, then the look-alike verses, then the marks.
> **How each is written** is now a skill in this repository (`design-feature`), so every page comes out the same shape.

```mermaid
flowchart LR
  done["① Done: roots and<br/>tajweed colours"] --> c["② Commentary<br/>beside the page"] --> l["③ Look-alike<br/>verses"] --> m["④ Marks, notes<br/>and bookmarks"] --> p["⑤ The page and<br/>getting around"]
  d["⑥ Where the data<br/>comes from"] --> r["⑦ The revision<br/>record"] --> a["⑧ Accounts and marks<br/>on every device"] --> n["⑨ The iPad, iPhone<br/>and Mac apps"] --> s["⑩ Links and<br/>sharing"]
```

## What is in each group, and what exists already?

The groups come from the code map, which lists 37 features. "Notes today" are the pages a new one starts from; each is read against the outline first, and what it already says is linked, not rewritten.

| # | Group | What a reader sees | Notes today | Why here in the order |
|---|---|---|---|---|
| ① | The two features left out of the store release | the "same root" panel and the tajweed colours | **[written](left-out-features.md)**, with [the review tool](shaykh-review-tool.md) and [what to ask a shaykh](shaykh-consultation-guide.md) | the owner asked for it first |
| ② | Commentary beside the page | a verse's commentary in a panel, from any source | **[written](commentary-beside-the-page.md)**; also [commentary lettering](commentary-lettering.md), [the knowledge graph](knowledge-graph-commentary.md) | it is the pitch: what a partnership would look like |
| ③ | Look-alike verses | choose a verse, see and go to the verses that resemble it | **[written](look-alike-verses.md)**; also [look-alike rows](lookalike-rows.md), [confusion jumps](confusion-jumps.md), [jump arrows](jump-arrows-options.md) | the reason the app exists |
| ④ | Marks, notes and bookmarks | the highlighter, the mistake pen, notes, the eraser, a folded corner | **[written](marks-notes-bookmarks.md)**; also [scoped notes](scoped-notes.md), [the mistake ask](mistake-ask.md), [tap and hold](verse-tap-and-hold.md) | what a hafiz does on every page |
| ⑤ | The page and getting around | the printed page, two pages on a wide screen, the page bar, zoom, Arabic and English | **[written](the-page.md)**; also [the app's layout](app-layout.md), [the magnifier's plan](page-bar-zoom-plan.md). Two older notes (the computer layout, turning a page) are out of date and are not published | everything else sits on it |
| ⑥ | Where the data comes from | nothing on screen: how each page, word box and verse link is made and checked | **[written](data-sources.md)**. Three older notes (the build steps, how marks are placed, checking by eye) are not linked from it: parts of each say the opposite of the app today | a scholar's first question is "how do you know it is right?" |
| ⑦ | The revision record | what was opened, by day and by page, and the calendar | **[written](record-of-what-you-opened.md)**; also [the older note](revision-record.md), [the calendar's look](calendar-look.md) | |
| ⑧ | Accounts and marks on every device | sign in with Apple; marks follow the reader | **[written](accounts-and-marks.md)**; also [sign-in options](sign-in-options.md), [iCloud sync](icloud-sync.md), [sharing between readers](sharing-between-readers.md) | |
| ⑨ | The iPad, iPhone and Mac apps | the same pages in a native window, offline, with the Pencil | **[written](the-apps.md)**; also [how a reader reports a problem](report-a-problem.md). Four older notes (the first design note, the iPhone app, the Pencil research, the launch note) are not linked from it: the page says why for each | |
| ⑩ | Links and sharing | every view has a link; a link opens the same view | **[written](links-and-sharing.md)**; also [the link contract's page](app-url-scheme.html), [the three shapes of the share sheet](share-sheet-options.html). Five older notes (the first link note, the mus'haf names and the builder, the share look, sharing between readers, links for testing) are not linked from it: the page says why for each | |

## Open questions, and what would answer each

Each page is done when it is on the design site in the outline's shape, its pictures are the real app, and its own open questions are in the backlog.

### ① The two features left out of the store release · **done**

Written, merged and published 2026-12-21: [the page](left-out-features.md). Backlog row `two-features-design-page`.

### ② Commentary beside the page · **done**

**Written 2026-12-21:** [the page](commentary-beside-the-page.md). No public build shows commentary, so its pictures come from a copy of the private build whose notes, book name and credit the picture script swaps for made-up ones before any picture is taken. It answers on the design site since 2026-12-21. Its three open questions are rows of their own on that page. Backlog row `design-page-commentary`.

### ③ Look-alike verses · **done**

**It answers on the design site since 2026-12-21:** [the page](look-alike-verses.md). Its pictures are the real app, from a copy built the way the first store release is built. The four older notes it starts from now have pages of their own, so its links to them answer. Backlog row `design-page-look-alikes`.

### ④ Marks, notes and bookmarks · **done**

Done 2026-12-22: [the page](marks-notes-bookmarks.md) answers on the design site, with the four older notes it links. Backlog row `design-page-marks`.

### ⑤ The page and getting around · **done**

Done 2026-12-22: [the page](the-page.md) answers on the design site, with pages for two of the notes it links (the layout plan, the magnifier's plan). Backlog row `design-page-the-page`.

### ⑥ Where the data comes from · **done**

Backlog row `design-page-data-sources`. Written and published 2026-12-22: [the page](data-sources.md).

### ⑦ The revision record · **done**

Backlog row `design-page-revision-record`. Written 2026-12-22 ([the page](record-of-what-you-opened.md)); merged and on the design site the same day.

### ⑧ Accounts and marks on every device · **done**

**It answers on the design site since 2026-12-22:** [the page](accounts-and-marks.md). Sign-in is built and switched off, so one picture is today's info panel and five show the Account section with the app's answers played by a script; the page says so above them. It found ten gaps, each a backlog row of its own on that page. Backlog row `design-page-accounts`.

### ⑨ The iPad, iPhone and Mac apps · **done**

**It answers on the design site since 2026-12-22:** [the page](the-apps.md). No reader has an app, so the four pictures are the apps on this laptop holding the public build; the iPad and iPhone are simulators. It found eight gaps, three fixed the same day. Backlog row `design-page-apps`.

### ⑩ Links and sharing · **done**

**It answers on the design site since 2026-12-22:** [the page](links-and-sharing.md). One picture is the live website, whose share sheet still offers roots; six are that day's code. It found four gaps, each a backlog row of its own on that page. Backlog row `design-page-links`. It was the last of the ten.

### ⑪ Written notes with no page on the design site · **open**

The owner asked on 2026-12-22 why the drafts opened in a code editor and were not on the design site. The cause: a note written in Markdown is on the site only once someone builds its page, and 57 of the 100 notes under the design folder had none (counted from the files that day). The waiting list pointed at the notes themselves, and this Mac opens a Markdown file in a code editor.

Done that day: the three drafts the owner is asked to act on have pages (the permission emails, the privacy wording, the store listing), and the waiting list points at them.

On 2026-12-23 a new waiting-list row linked the page of a note that had none, so the link answered "no page here". That note and the pitch notes' lettering note now have pages, and a test fails when a record (the waiting list, the backlog, the decision list, the loop page, a goal page) links a design-site page that is not checked in. 51 of the 100 notes still have no page (counted from the files that day).

To answer it for the rest: have the design site draw every note as a page when it is published, as the local copy of the site already does, so no note needs a page built by hand. Backlog row `written-notes-have-no-hub-page`.

### ⑫ On a phone, are the words in a design page's diagram too small to read? · **fixed**

Not any more (2026-12-27). Before that, on twelve diagrams, yes. Measured on 2026-12-23 at a phone's width (390 px), on the 39 pages built from notes, which hold 56 diagrams.

- **12 draw their words under 9.6 px, down to 5.9 px.** That is the fault. The page builder lets a diagram shrink to six tenths of its size and then slide sideways in its box, a floor chosen on 2026-12-22. It also caps a diagram at 560 px wide, and for a diagram drawn wider than about 930 px the cap wins over the floor.
- **25 draw at 9.6 px,** the floor itself, as chosen.
- **What decides it is the diagram's direction.** A left-to-right diagram of four boxes is wide; the same boxes top-down draw at full size on a phone.

Fixed on 2026-12-27: the floor now wins over the cap, so no diagram's words go under 9.6 px on a phone; the diagram slides in its box instead, and a test holds every built page to it. Measured on all twelve diagrams drawn wider than about 930 px, at a phone's width and a laptop's; the widest looked at on both. Still worth doing when a note is next edited: turn the widest left-to-right diagrams top-down, so they need no sliding. Backlog row `design-page-diagrams-small-on-a-phone`.

## What is this not settling?

- **Whether an older note is replaced or kept.** Each stays; the new page links it.
- **Any feature's own open choices.** Those stay on their decision pages.
