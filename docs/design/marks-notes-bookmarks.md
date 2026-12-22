# What can a hafiz mark on the page, where are those marks kept, and who else can see them?

*Written 2026-12-21. It is the fourth of the feature design pages the owner asked for that day ([the list](feature-design-pages.md)): pictures of the feature, what it does, what feeds it, a sample of the data, the checking it needs, and what is still open. It serves no goal of its own; it is here because marking a page is what a hafiz does with the app after opening it.*

*This note is the record. Its page is [marks-notes-bookmarks.html](marks-notes-bookmarks.html), on the site at <https://design.hifth.app/docs/design/marks-notes-bookmarks.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are taken by `scripts/shoot-marks.mjs` from a copy of the app built the way the first App Store release is built: no recitation, no tajweed colours, no "same root" panel. Every mark in them was made by that script pressing the app's own buttons in an empty browser; the note's words and the bookmark's name are made up.*

> [!tip] Short version
> **A hafiz can sweep a passage, mark a mistake, pin a note, drop a bookmark and cut a picture out of the page.** One bar holds the tools. An eraser and Undo take any mark back.
> **It is shipped:** in the website today, and in the build for the first App Store release. None of it uses the tajweed data or the root data that release leaves out.
> **Every mark is kept on the reader's own device, and nowhere else.** It leaves only when the reader presses a button that says so. Today there are three such buttons, and a check in the build guards the place the marks are stored.
> **A highlight is the one thing not kept.** It lasts while the page is open, and travels only as a link.
> **What is still owed:** the owner's picks between layouts that are already built (three ways to ask about a mistake, four looks for the "left off" ribbon, four ways to pull a bookmark), and two things decided in September that were never built: a choice of highlight shape and strength, and two of the four kinds of note.

```mermaid
flowchart LR
  hl["Highlight a passage"] --> hl2["Not kept.<br/>Lasts while the page is open"]
  mk["Mistake · Note · Bookmark"] --> dev["Kept on this device only.<br/>Leaves only when the reader<br/>presses a button that says so"]
  crop["Cut-out"] --> crop2["A picture. Kept only<br/>if the reader saves it"]
```

## What do the words on this page mean?

- **Verse (ayah):** one numbered sentence of the Qur'an. 2:40 is verse 40 of surah 2.
- **Hafiz:** a person who has memorised the Qur'an. *Huffaz* is the plural.
- **Mus'haf:** a printed copy of the Qur'an. The app shows the Madinah print page for page.
- **Vowel sign (harakah):** a small sign above or below a letter that says how it is voiced: fatha, damma, kasra and others. *Harakat* is the plural.
- **Makharij:** the places in the mouth and throat each letter is said from. A letter said from the wrong place is a makharij mistake.
- **Tajweed:** the rules of reciting. *Madd* (a lengthened vowel), *ghunnah* (a nasal sound), *idgham* (one letter merged into the next) and *qalqalah* (a small bounce on a stopped letter) are four of them.
- **Mark:** on this page, anything the reader puts on the printed page: a mistake, a note's pin, a bookmark.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **The page remembers where they slipped, the way a pencil mark in their own mus'haf does.** A teacher says "you said a fatha there". One tap on the word, one tap on the sign, and the page carries it next week. A note holds the reminder that goes with it. A bookmark holds tomorrow's starting place. None of it is seen by anyone else unless the hafiz sends it.

## The bar of tools

![The tool bar above the page, with the highlighter chosen, its four pens, a passage swept in green and the list that sweep opens](marks-notes-bookmarks/highlight.png)

| Tool | Key | What it does | Is it kept? |
|---|---|---|---|
| Read | R | Taps do nothing, so a stray touch opens nothing | |
| Select | V | Choose a verse; its look-alikes open ([their own page](look-alike-verses.md)) | No |
| Highlight | H | Sweep across a passage to colour it | No |
| Bookmark | B | Drop a named ribbon on a page | Yes |
| Note | N | Pin a note to a word | Yes |
| Mistake | M | Mark the word, sign, letter or rule that went wrong | Yes |
| Cut-out | C | Drag a box; get a picture of that part of the page | Only if saved |
| Jump | J | Draw from the verse you left to the verse you went to ([its own note](confusion-jumps.md)) | Yes |
| Eraser | E | Tap a mark and it goes | |

- **A tool is put down after one use.** Bookmark, Note and Mistake go back to Select once they are used. A double-click keeps one on; on a phone, a long press does.
- **Undo and Redo** sit beside the bar and step through marks made since the page was opened.
- **On a phone** the same tools sit in a bar at the foot of the screen.
- **With an Apple Pencil** the tools can be changed from the Pencil itself. That is the iPad app's part, and group ⑨ on [the list](feature-design-pages.md).

> [!note]- The same tools on a phone
> ![The tools in a bar at the foot of a phone's screen, under the page](marks-notes-bookmarks/phone.png)

## The highlighter

### What does it do?

- **Sweep across a passage.** It is coloured line by line, with a hand-drawn look ([decided 2026-09-30](highlight-options.md), [its texture](highlight-texture-options.html)).
- **A list opens** of the verses that resemble the ones swept. A highlight is a way to choose a passage, not only a colour.
- **Four pens:** green, blue, yellow, pink. A second row sets the colour for a run of words the reader holds a finger on.
- **Share** sends a link that opens the same passage, coloured, on another device.

### Where is it kept?

It is not. The swept passage is held only while the page is open. The pen's colour is remembered on the device. A link to the passage brings the highlight back.

## The Mistake pen

### What does it look like?

![The Mistake pen's question under the page: the whole word, each vowel sign, each letter, and the tajweed rules](marks-notes-bookmarks/mistake-ask.png)

![Three mistakes marked on the page, close up: a whole word, one vowel sign with a small box round it, and a word where a tajweed rule was missed](marks-notes-bookmarks/mistakes.png)

### What does it do?

- **Tap a word.** The app asks what went wrong: the whole word, one vowel sign, one letter (makharij), a tajweed rule left out, or that the reader went into another verse.
- **One tap answers.** The word is washed; a sign gets a small box of its own.
- **Tap a mark again** to change the answer or clear it.
- **"Went into another verse…"** hands over to the Jump tool, which records where memory went.
- **Each mistake is also counted in the revision record,** by day. That record is group ⑦ on [the list](feature-design-pages.md).

> [!note]- Why this works in a build with no tajweed colours
> The seven rule buttons are our own short list of rule names, in colours we chose from a published palette made for colour-blind readers. They do not read the tajweed data the store release leaves out. That data says which letters carry which rule; the buttons only let a reader say which rule they missed.

> [!note]- Three layouts are built; the owner picks one
> The question can ask the kind first, show the kinds as tabs, or show everything at once (today's default). All three are in the info panel. [The three, side by side](mistake-ask.md).

## Notes

### What does it look like?

![A note being typed on a word: a small pin on the page and a box beside it](marks-notes-bookmarks/note.png)

### What does it do?

- **Tap a word and type.** A pin stays on the page. A small dot with a count sits by the verse's number.
- **One note can hold many verses.** The box offers the notes this verse could join, so "the verses about patience" is one note, not twelve ([how that was decided](scoped-notes.md)).
- **A note is about a part of the Qur'an:** a sign, a word, a verse, a page, a surah, a hizb, a juz, or the whole.
- **"Your notes"** in the list of what the reader has opened shows them all and goes to each.

## Bookmarks

### What does it look like?

![A bookmark dropped on a page: a navy ribbon at the top of the page, and a drawer to name it](marks-notes-bookmarks/bookmark.png)

### What does it do?

- **Fold the page's top corner, or pull a ribbon out of it.** A navy ribbon stays on that page.
- **Name it.** A bookmark keeps its own history: when it was dropped, renamed, moved, opened.
- **A red ribbon marks where the reader left off.** It moves by itself. The navy ones stay where they were put ([decided 2026-09-25](bookmark-fold-options.html)).
- **The list** shows every bookmark by surah, and goes to each.

> [!note]- The lists, and the two file buttons
> ![The list of what the reader has opened: bookmarks with "Save to a file" and "Load from a file", then the reader's notes](marks-notes-bookmarks/shelf.png)

## The eraser, Undo, and the cut-out

- **Eraser:** tap a mistake, a note's pin or a bookmark and it goes. Undo brings it back.
- **Undo and Redo** remember only since the page was opened.
- **Cut-out:** drag a box over the page. The app shows that part as a picture, with a line naming the page and the print. Nothing is sent or saved until the reader presses Save or Share.

> [!note]- A cut-out of part of a page
> ![A box dragged over five lines of the page, shown as a picture with "Save image" and "Close"](marks-notes-bookmarks/crop.png)

## Where are a reader's marks kept, and how do they leave the device?

```mermaid
flowchart TD
  page["Marks made on the page"] --> store["The browser's own storage<br/>on this device"]
  store --> a{"The reader<br/>presses a button?"}
  a -- "no" --> stays["Nothing leaves. No server has them"]
  a -- "Save to a file" --> f["One file, on the reader's device.<br/>Load from a file reads it back"]
  a -- "Carry them to hifth.app" --> m["Handed to hifth.app in the same browser.<br/>Offered only at the old blog address"]
  a -- "Keep a copy of my marks on hifth.app" --> c["One copy on the reader's account.<br/>Signed in, in the iPad and Mac apps.<br/>Off in the store build until switched on"]
```

| Way out | What goes | To whom | Can it be taken back? |
|---|---|---|---|
| Save to a file | Bookmarks, notes, mistakes, jumps | A file the reader holds | The file is the reader's; the app cannot call back a file they send on |
| Carry them to hifth.app | The same file. What the reader has opened goes too only if they tick the box that says so | The same browser, at the new address | Nothing to take back: it never leaves the device |
| Keep a copy (signed in) | The same file | The reader's own account on hifth.app | Yes: the account section deletes the copy |

- **A check in the build guards the file that stores every mark.** That file may not reach the network, and only files on a named list may use it; a new one fails the check until someone adds it there with a reason. The check was written for the record of jumps, and covers notes, mistakes and bookmarks because they share that file. What the listed files do with a mark after reading it is held by review, not by the check.
- **Loading a file adds what the device lacks.** The file also lists what was taken away, by id and time only. A mark removed there after its last change goes here too; one changed since stays.
- **Two things that are not marks also leave only on a press:** Share sends a link that names a passage, and a cut-out is saved or shared as a picture.
- **The copy on an account is not locked from us.** The button says so before it is pressed ([decided 2026-11-18](sign-in-options.html)). In the store build the button stays off until it is switched on with sign-in, which is group ⑧ on [the list](feature-design-pages.md).

### What does the data look like?

> [!warning] These rows show the shape only
> They are made up for this page. A reader's real marks are in no build and no file of ours.

```json
{ "kind": "hifth.bookmarks", "version": 3, "savedAt": 1766300000000,
  "bookmarks": [
    { "id": "b1", "key": "2:38", "page": 7, "name": "Morning review",
      "timeline": [ { "at": 1766300000000, "what": "dropped", "page": 7 } ] }
  ],
  "notes": [
    { "id": "m1", "kind": "correction", "what": "sign", "mark": 4,
      "key": "2:40", "page": 7, "word": 31, "text": "" },
    { "id": "m2", "kind": "correction", "what": "rule", "rule": "madd",
      "key": "2:41", "page": 7, "word": 52, "text": "" }
  ],
  "scopedNotes": [
    { "id": "n1", "kind": "comment", "scope": "word",
      "text": "Made-up note: slow down at the pause sign.",
      "verses": [ { "key": "2:40", "addedAt": 1766300000000 } ] }
  ]
}
```

- **A mark names a verse and a word by number.** No file holds any of the Qur'an's text.
- **A mistake is a note of the kind "correction"** that says what went wrong: the word, a sign, a letter or a rule.
- **Each change rewrites the reader's whole set,** so a half-written set is never left behind.

## What must a person check?

| What | How | Who | Where it stands |
|---|---|---|---|
| Each tool makes, shows, changes and removes its mark | 109 browser tests across 13 test files, run in real browsers | A machine, before every push | Automated |
| Marks cross from the old address to hifth.app whole | 13 of those tests | A machine | Automated |
| On the real iPad: pick the Mistake pen, mark a word, erase it, Undo | One line of the iPad walk | The owner, iPad in hand | **Not done.** On the walk's list |
| Which of three layouts the mistake question uses | Try each in the info panel | The owner | **Waiting.** Named below |
| Which "left off" look, and which way to pull a bookmark | Try the four of each on the laptop and the iPad | The owner | **Waiting.** Named below |
| The app's storage, where marks live, survives more than a week unopened | An installed app and a browser tab, left 8 days | A person with the device | **Not done.** On the list of checks only a person can make |
| The bookmark, note and mistake screens with a screen reader | VoiceOver on the iPad, by hand | A person | **Not done.** On the same list |

### What stands between today and shipping?

Nothing on this page holds the store release. The tools are in that build as pictured. The picks above change a default, not whether it ships.

## Open questions, and what would answer each

### ① The highlight's shape and strength were decided in September and never built. Build them, or drop the decision? · **open**

On 2026-09-02 the owner chose a menu: swipe, fill or outline, and three strengths (light, medium, firm) ([the options, drawn](highlight-style-options.html)). The later look of the swipe was built ([its texture](highlight-texture-options.html)); that record still counts on the menu. The app has no such setting today. **Answer:** build the menu as an info-panel setting with the swipe as default, or record that the hand-drawn swipe replaced it. Backlog: `highlight-shape-strength-menu`.

### ② Four kinds of note were decided; the app makes two. What should the other two do? · **open**

The record of 2026-09-02 names four kinds: a comment, a correction, a note to the developers, and a question for scholars ([the options, drawn](mistake-marking-options.html)). The Note tool makes comments. The Mistake pen makes corrections. Nothing lets a reader mark a note as a question or as one for the developers, and nothing would carry either anywhere. **Answer:** the owner says who a question for scholars goes to and how; then a rough build of the picker. Backlog: `note-kinds-question-and-developers`.

### ③ Should the mistake question cut a long word's row of letters at its edge? · **fixed**

**What it changed for a hafiz:** on a laptop, an iPad on its side or a phone, a five-letter word's row of letters ran off the question's edge. The last button, for a reader who cannot name the letter, read "sure which" on the wider screens and was out of sight on a phone. Nothing showed there was more.

**What was done (2026-12-22):** three small ways were tried on the live question and pictured on an iPad on its side and a phone: fade the cut edge; fade it and put "A letter, not sure which" first; pin that button to the row's end. The second won, and it is what the picture above shows. The button is now first in its row in every layout, as "The whole word" is first in the row of signs, so it is always whole. A row with more to scroll to fades on that side. Pinning covered a letter and took a third of a phone's row. Tried on a five-letter word; a longer word only scrolls further. Seen on the iPad's engine, in Firefox and at phone width. Test: the iPad browser tests (the question on its side), seen failing first. Backlog: `mistake-ask-row-cuts-a-button`.

### Already asked on other pages

- **Which layout of the mistake question becomes the default?** The owner's pick, by using them: [the confusion points page, item ⑩](confusion-points.md).
- **Which look tells the "left off" ribbon from a bookmark, and how is a bookmark pulled?** Built four ways each, as settings in the info panel; the owner's pick. Backlog: `bookmark-vs-left-off-ribbon`, `bookmark-pull-by-hand`.
- **Four of the seven tajweed marks on the rule buttons are faint.** An open decision with its options drawn: [the options](tajweed-mark-contrast-options.md).
- **Should marks follow a reader between their own devices, or reach a teacher?** Group ⑧ on [the list](feature-design-pages.md).

## What is this not settling?

- How a reader's marks reach another device or another person. That is sign-in, iCloud and sharing, group ⑧.
- The revision record and its calendar, group ⑦.
- The Apple Pencil's own gestures, group ⑨.
- The Jump tool and the look-alike lists, which have [their own page](look-alike-verses.md).
