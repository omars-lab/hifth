# How does a reader choose which tools stand on the bar?

*Written 2026-12-28, the day the owner asked for the tool bar to be the reader's own ("reader can choose what they see in terms of tools") and for the mistake marker to have an icon of its own. It serves the pitch ([study-quran-pitch](../../.claude/goals/study-quran-pitch.md)): a bar with only the tools a scholar needs is calmer to be shown.*

*This note is the record. Its page is [choose-your-tools.html](choose-your-tools.html), rebuilt from this note by `scripts/build-design-note.mjs`. The pictures are of the real app, taken by `scripts/shoot-choose-tools.mjs`.*

> [!tip] Short version
> **The settings now have a list, "Tools on the bar".** A reader shows, puts away and moves each tool, or takes a ready-made set in one tap: Revise, Study or Teach.
> **It is built** on computers, tablets and phones, in English and Arabic, and is remembered on the device.
> **Left for the owner:** pick the Mistake tool's icon from four new drawings, and say whether the three sets hold the right tools.

```mermaid
flowchart LR
  set["A ready-made set:<br/>All, Revise, Study, Teach"] --> choice["The reader's choice,<br/>kept on this device"]
  list["The list: show, put away,<br/>move earlier or later"] --> choice
  choice --> bar["Every tool bar,<br/>computer and phone"]
```

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **Five tools in place of eight or nine.** Someone who only marks slips and look-alikes no longer hunts past Highlight, Crop and Note for the pen they use every day.

## What does it look like?

![The list of tools with the Revise set chosen](choose-your-tools/list-1280.png)

*The list in the settings on a computer, with the Revise set on.*

![The page with the shorter bar](choose-your-tools/bar-1280.png)

*The bar that set makes. The page is the King Fahd Complex's print.*

![The same list on a phone](choose-your-tools/list-390.png)

*On a phone.*

![The same list on a phone in Arabic](choose-your-tools/list-390-ar.png)

*On a phone, in Arabic.*

## What does it do?

- **Read and Select always stay.** They are how every other tool is put down.
- **A tool put away still works from its key** on a computer, and stands on the bar while it is on, so it can be seen and put down.
- **Note, Harakat and Word go and come back together** while one button stands for the three.
- **A tool added in a later version** appears beside the one it usually follows. It is never lost at the end or hidden without the reader knowing.
- **All tools** brings everything back in the usual order.

| Set | Tools it shows |
|---|---|
| Revise | Read, Select, Mistake, Jump, Bookmark |
| Study | Read, Select, Highlight, Note (with Harakat and Word), Bookmark |
| Teach | Read, Select, Mistake, Note (with Harakat and Word), Highlight, Crop |

On a computer the eraser is part of every set. On a phone it stays beside Undo.

## Which ways were weighed?

| | Way | Good | Bad |
|---|---|---|---|
| **Built** | Ready-made sets on top of a list with show and move buttons | One tap for most people, full control below, works by keyboard and by voice | The settings panel grows by one section |
| Not built | Press and hold the bar, then drag the tools | Right where the tools are | A long press already locks a tool on; dragging can't be done by keyboard alone |

## Open questions, and what would answer each

### ① Which icon should the Mistake tool have? · **open**

![Today's icon and four new drawings](choose-your-tools/mistake-icons.png)

*Drawings, not in the app yet. From the left: today's, then the four new ones.*

- **Today:** a Latin A over a wave. The page is in Arabic, so the letter is the wrong script.
- **1, script (recommended):** joined Arabic writing over a wave. It keeps the meaning readers know, "a slip in the writing", in the page's own script.
- **2, ring:** a word circled in a line, the way a teacher marks paper. Clear, but the highlighter can also be read that way.
- **3, cross:** a cross above a word. The strongest "wrong", and the harshest to see every day.
- **4, wave:** one word in a line with a wave under it. The quietest, and the hardest to read when small.

**What would answer it:** the owner's pick.

### ② Do the three ready-made sets hold the right tools? · **open**

The agent chose them. **What would answer it:** the owner or a hafiz using each set for one sitting and naming a tool they missed or never touched.

## What is this not settling?

- Whether tools from add-ons (a bought commentary, say) join this bar. They belong with the verse, not with the pens: [books, references and the people behind them](books-and-references.md).
- The row of page icons at the side, which has its own record.
