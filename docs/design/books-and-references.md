# How does Hifth become a shelf of books, with references on each verse and the people who gave them?

*Written 2026-12-28 from the owner's asks of that day. It holds the plan for five pieces of work and what is still open on each. It serves the pitch ([study-quran-pitch](../../.claude/goals/study-quran-pitch.md)) up to the contributors' site; the teachers' site serves no current goal and comes last.*

*This note is the record. Its page is [books-and-references.html](books-and-references.html), rebuilt from this note by `scripts/build-design-note.mjs`. Each question below says what is built.*

> [!tip] Short version
> **A book is an add-on.** The Study Quran, or one shaykh's commentary, sits on a shelf in the app and can be opened beside any verse.
> **A verse says where else it is discussed:** this book, this edition, pages 10 to 15; this article; this lecture.
> **Every reference carries the name of the person who gave it** and the person who checked it. They work on their own website, contribute.hifth.app. The app stays for readers.
> **The Qur'an itself is never paid for.** For now the shelf is a demo that takes no money.

```mermaid
flowchart LR
  scholar["Scholar or PhD"] --> site["contribute.hifth.app"]
  site -- "checked by a second person" --> files["Approved references"]
  files --> verse["On the verse:<br/>Discussed in"]
  verse --> person["Contributors page"]
  shelf["The shelf of books"] --> note["The commentary<br/>beside the verse"]
  verse --> shelf
  app["The reading app"] <-- "what a student chooses<br/>to send, and answers" --> teach["teach.hifth.app"]
```

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> **A verse that keeps going wrong can be understood, not only repeated.** One press shows which books and lectures explain it, and who vouches for that. A teacher they chose can see their mistakes and answer a question, on the verse it is about.

## What was decided on 2026-12-28?

- **The pitch comes first,** before anything a store would sell.
- **The app is for readers.** All adding, checking and running of references is on contribute.hifth.app.
- **Each new site stands on the same base,** so teach.hifth.app is not built from nothing. The sites never share people, databases or sign-ins.
- **Contributors come through people we trust.** A trusted contributor vouches for someone; an admin decides.
- **Every contribution links back to its contributor.** Contributors review each other's credentials and work. If enough of them report the same person's work, that is treated as a real problem.
- **The model is how hadith scholars trace and judge a report.** Two researchers and a checker look into it before any rule is built.
- **Huffaz may share their mistakes with registered teachers from the app,** and perhaps ask them questions.

## Rules this keeps

- **A reference points; it never copies.** It holds the book, the edition, the pages and one line in the contributor's own words.
- **An add-on is data, never code.** Apple does not allow an app to download new features (App Store guideline 2.5.2).
- **A machine may suggest a link; only a person can approve one.** This covers linking stories to verses.
- **Nothing of a reader's leaves the device until they press a button that says what goes and to whom.** They can see who has it and take it back.

## Open questions, and what would answer each

### ① How does a verse show where else it is discussed, and who said so? · **open**

**Built, with made-up references (2026-12-28).** A "Discussed in" button stands among the verse's tools. It works with no book installed and puts nothing on the printed page. Where a book's note opens in place of those tools, as in the private demo, the same button stands in the note's heading.

![Where a verse is discussed, on a computer](books-and-references/discussed-1280.png)

*A copy built with the made-up references. No such book, talk or person exists. The page is the King Fahd Complex's print, here and below.*

Each place names the work, the printing and its pages, who gave it and who checked the pages. A name opens what that person gave.

![A contributor's page, on a phone](books-and-references/person-390.png)

*The same copy on a phone, after pressing a contributor's name.*

![The same list in Arabic, on a phone](books-and-references/discussed-390-ar.png)

*The same copy in Arabic.*

- **Not built:** a list under the note, and a small mark in the margin. The first hides at the foot of a long note. The second adds ink to the printed page.
- **The research** two researchers and a checker did on how others link verses to books is in [the checked findings](../research/verse-references/checked.md), and the record's shape follows it.

**What would answer it:** the owner trying it in the demo, and the first real references.

### ② What does the shelf of books look like, and how is a book opened? · **open**

**Built, in the private demo only (2026-12-28).** The library opens over the page from the verse's note ("Change book") and from the settings. A "Get" button opens a book on that device and takes no money, and one press changes which book stands beside the verse. A reference to a book in the library leads to that book.

There is no picture here: the demo shows a real book that is not ours to publish. It is walked step by step in the browser and in the iPad app before each showing.

**What would answer it:** the owner trying it in the demo. Real purchases wait on three things: the store licence answer, a first App Store release, and each publisher's written permission.

### ③ What must contribute.hifth.app do before the first scholar is invited? · **open**

**Built, on the laptop only, with made-up people (2026-12-28).** `make contribute` opens it. A contributor adds a reference or imports a sheet of them; someone else opens the pages and checks each one; admins invite people and settle reports. Nobody approves their own. Checked references leave as one file, and `make contribute-pull` brings it into the repo as an ordinary change to review.

![A sheet of references looked over before it is sent](books-and-references/import-1280.png)

*The contribute site on the laptop, with a made-up book. The site says row by row what it understood, and keeps nothing until "Send" is pressed.*

- **One set-up serves every Hifth site.** `make site-setup` says which parts are in place online, and the same shared base runs the teachers' site.
- **Waiting for a need:** suggestions found by a program, and merging a book entered twice. Neither can happen before there are real references.

**What would answer it:** the owner's yes to put it online, and the questions in ④ and ⑥.

### ④ How is a contributor trusted, and what happens when others report them? · **open**

The research is done, and the rules drawn from it are on their own page: [who to trust with a reference](contributor-trust.md). **What would answer it:** a build that follows those rules with made-up people, and the owner's answers to the questions on that page.

### ⑤ How does a hafiz share mistakes with a teacher, and ask a question? · **open**

The teacher works at teach.hifth.app and is approved by an admin before their class code works. The hafiz joins with the code, chooses what to send, and can stop.

**Sharing is built, on the laptop only, with made-up people (2026-12-28).** `make teach` opens the teachers' site, `make teach-app` opens the reading app beside it with "My teachers" in the info panel, and `make teach-walk` checks the whole way there and back in a browser. No other build carries it, and the size check fails one that does.

- **What goes:** the verse, the word and the kind of each marked mistake, and each pair of verses the hafiz mixes up, with how many times. The hafiz can read every line before pressing Send.
- **What never goes:** when they read, on what device, and any other note. Their words on a mistake go only with a tick of their own, asked each time. The site refuses a copy that holds anything else.
- **What stopping does:** the copy is deleted from the site. Leaving a teacher deletes the questions too.
- **What the teacher sees:** the mistakes on the printed page, or as a list. The list shows the word itself, cut from the page, because the print counts a joined "and" as a word of its own and a number would lead to the wrong word.
- **Chosen for now:** the hafiz sends each time. "Keep my teacher up to date" is the other way, not built yet. Our server could read what is sent; the way where only the teacher could is not built either.

**Asking a question is built too, on the same terms (2026-12-28).** The hafiz writes in the note box and presses "Ask my teacher". The box says what goes and to whom, and a second press sends it. The answer shows among that verse's tools, with a dot while it is new.

![Asking a teacher, from the box a note is typed in](books-and-references/ask.png)

*The reading app built with teachers switched on, and a made-up teacher. The first press sends nothing; it says what would go.*

![The teacher's answer on its verse](books-and-references/answer.png)

*The same copy after the teacher answered.*

- **The app looks for answers only when the hafiz opens something of their teacher's.** Asking at every start would tell our server when they read. So a new answer waits until they look.
- **Report and block stand beside every answer** and beside every teacher. A report shows a person at Hifth the question and the answer, never the mistakes that were sent. Blocking deletes everything, and neither side can write again.
- **Links, mail addresses and phone numbers are refused both ways,** so nobody is drawn to a place where they can't report or block. Someone set on it can still write around that; a report is for that.
- **One question, one answer,** and at most 20 waiting with one teacher. The hafiz can take a question back.

Apple requires reporting, blocking, filtering and a way to reach us where people write to each other (guideline 1.2). **What would answer it:** a build on the laptop with made-up people. Before a real student uses it: sign-in switched on, a privacy page, and an answer on whether children may join.

### ⑥ Under what terms do contributors give their references, and are they paid? · **open**

Suggested: an open licence with credit, because this repo is public. **What would answer it:** the owner's pick, before the first scholar is invited.

### ⑦ Do these four small choices, made on 2026-12-29, feel right? · **open**

Each was built without asking, and each can be undone on its own.

| What to look at | What was chosen, and why | To undo it |
|---|---|---|
| Blocking a teacher with a report half typed (`make teach-app`) | The button reads "Send the report and block", so the words are not lost. If the report is refused, the reader is told the teacher is not blocked yet, and the next press blocks without it | `TellUs` in `TeacherAnswers.tsx`: block only, and drop the report |
| A question's link in My teachers | It closes the panel, because the verse opened behind it | `onGo` in `MyTeachers.tsx` |
| Two rows of one sheet with the same place (`make contribute-walk`) | The second is named as a repeat, so the person keeps the note they want | `readSheet` in `apps/contribute/lib/actions.mjs` |
| The teachers' site when its list of pages does not load | It waits five seconds before asking again, so a long list does not ask once a line | `once` in `apps/teach/public/site.js` |

**What would answer it:** the owner's yes, or the one to change. Nothing waits on this.

## What is this not settling?

- Real purchases. They wait on the store licence answer and each publisher's written yes: [paid features](paid-features.md).
- Prices. $9.99 for The Study Quran and $5.99 for one commentary are the owner's starting ideas.
