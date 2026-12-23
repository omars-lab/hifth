---
name: decide
description: Put an open question in front of a person in a form they can actually answer — what is being decided and why now, what the world outside this repo does about it, what we have already decided that constrains it, the options drawn on real data, and what we are choosing not to consider. Registered in docs/decisions.json. Use when a decision needs making and the choice is not obvious, when writing or reviewing an options page, or when recording a decision that has just been made.
---

# Putting a decision in front of a person

Two failures, and the second is the common one.

The first is a page nobody outside this code can read — written in file names and our own
vocabulary, so it has to be re-derived before it can be used. That is the `CLAUDE.md` tenet,
and the second half of this document is that rule as a checklist.

The second is a page that is *legible and still not answerable*: here are three options, pick
one. A person cannot pick one, because the options are the last thing they need and the first
thing they were given. They do not know why this is being asked now, what happens if nothing
is chosen, whether anyone else has solved it already, or which of our earlier decisions have
quietly ruled half the space out. So they either rubber-stamp the recommendation or defer,
and both of those are the decision being made by whoever wrote the page.

**A decision record answers the questions below, in roughly this order.** Not every one needs
a section, and a short decision should stay short — but each one that goes unanswered should
go unanswered *on purpose*, and you should be able to say why.

## Before anything: the fundamentals, in as few words as it takes

A page can answer every question below and still lose the reader, because it explains the
*machinery* before the *thing*. Say the fundamental first, in a few short sentences, and only then
add anything else.

- **Find the cause before writing the options.** Ask "why do these differ at all?" and measure until
  the answer is one plain sentence. If you cannot say it, you are not ready to present options —
  the options you would list are guesses around a thing you have not seen.
- **Say what is the same before what is different.** "Both lists hold the same text, letter for
  letter; they only cut it into words in different places." One sentence like that removes a whole
  class of worry the reader was about to have.
- **One real example before any number.** "Arabic spells *and he said* as one word, but the page
  shows a gap after *and*" lands where "9,533 segmentation disagreements" does not.
- **Short.** Short sentences, few of them, no word the reader does not need to choose. If a
  sentence is there to sound thorough, cut it.
- **Test:** could the owner repeat the whole choice back in one breath — what differs, why, and what
  each option does about it? If not, the top of the page is not done.

A clear cause often *is* the answer: once it was plain that the look-alike word lists differed only
at the gap after "and", a middle option (count the page's words, but treat that gap as no break)
fell out that beat both original options. The first version of that page listed licences, word
counts and a conversion step, and never said why the lists differed — the owner had to ask, twice.
(Omar, 2026-09-26: "why didnt our decsiion explain things this way" — "explain things in a
minimalistic fashion focused on the fundamentals".)

## First, and highlighted: what does it change for a hafiz?

Hifth is for someone memorising the Qur'an, phone in hand, mid-revision. Every decision page
says what the choice does **for that person**, and says it before the options, where a reader
cannot miss it. Setting aside whether the text is correct (that is the validation work, and a
separate track), the one question is: *does this help a hafiz recite without slipping?*

- **Near the top, in a highlighted box:** who this touches, and when in a revision session
  they would notice it. One or two sentences.
- **On every option, a highlighted line** beginning *For a hafiz:* — what that option catches
  or misses, adds or takes away, in the hafiz's terms: a slip caught or not, a look-alike
  offered or not, a thumb's reach, time lost mid-recitation. Not "better data", not "cleaner".
- **Say it when the answer is "barely".** A decision that hardly touches a hafiz is worth
  knowing; it tells the reader to decide it quickly, or leave it.
- **Rank against what a hafiz needs most**, in this order unless evidence says otherwise: the
  look-alike verses and the words that differ between them; marking a slip exactly where it
  happened; seeing what has not been revised lately; getting back to one's place; comfort.

The highlight is the look of a highlighter pen on the page — the class `hafiz` in the pages'
styles — so the reader's eye lands on these lines first, and a page without them is plainly
missing something.

## The questions a record has to answer

**1 · What is being decided?** One question, in plain words, that a person could answer with
one of the options. Not a topic — a question. This is the sentence that goes in the register.

**2 · Why is this being asked now?** What forced it. A measurement that came back, a feature
that cannot be built until this is settled, a defect that turned out to be a design gap.
"It seemed worth thinking about" is a real answer and worth writing, because it tells the
reader they are allowed to say *not yet*.

**3 · What happens if nobody decides?** Say the cost of the status quo out loud, and be
honest when it is small. Some questions can sit open for a year at no cost, and a reader who
learns that from the page will spend their attention on a different one. Say what *else* is
blocked behind it — decisions with nothing waiting on them are cheaper to leave open than
they look.

**4 · What does the app do today, and what is it costing?** Measured, not remembered. The
status quo is always one of the options, and it deserves the same evidence as the others.
Numbers here are the strongest thing on the page: the mark-granularity decision turned on
one — that 83% of what is annotated renders as nothing — and no paragraph would have produced
it.

**5 · What do people outside this project do about this?** Prior art, and name it. Other
mus'haf apps, the printed tradition, published guidance, how comparable software solves the
comparable problem. Link what you find. Two rules:

- **If you did not look, say you did not look.** A record silent about prior art reads as one
  that found none, which is a much stronger claim than the truth.
- **Say why the answer does not transfer**, when it does not. The reference points here are
  often print, and print has no state, no accessibility tree and no 150 KB budget. A
  convention that exists because of a printing press is evidence about readers, not about
  implementations.

**6 · What have we already decided that touches this?** Name the earlier decisions by their
row in the register, and say what each one *constrains* — not just that it is related. This
is the question that most often turns a three-option page into a two-option one, and it is
the one nobody remembers to ask, because the constraint feels obvious to whoever is holding
it and is invisible to everyone else. If an earlier decision would have to be reopened for an
option to work, that option is not on this page; it is on a bigger one.

**7 · What are the options?** Each one **drawn**, on real data, at the size it would really
be used — see the checklist below. Each with what it takes, what it gets, what it costs.
Doing nothing is always on the list and is often right.

*Drawn* means a **screenshot of the real app**, never ASCII art. Where an option adds
something the app does not have yet, add it to the live page with a short HTML and CSS script
kept beside the page (`make drive … ACT="evalfile=<script>"`), photograph it, and lay the
options **side by side in a table**: one column per option, one row per thing a reader does
(tap, hold, get back), a picture in each cell with a line under it. A box drawn in characters
shows what you already imagined; a screenshot shows what the app actually does with it, and
that is where the surprise is (the tap-and-hold note found the top bar had no room for a
button only once the button was put in it). Owner, 2026-09-30: "Why don't we have tables
with html and screenshots? instead of ascii art?"

Where options differ in **timing or gesture** — a tap against a hold, what moves first, how a
menu arrives — a still cannot show the order, so each cell gets a **looping clip** instead:
the real app on a phone, a finger mark showing the tap or the held ring, numbered step labels,
every option the same length, plus one clip under the table with all of them playing side by
side, and each clip's still strip folded under it. The `record-demo` skill makes all of it,
and the script that remakes the clips is kept beside the page. Owner, 2026-10-01: "The
transition/timeline of this cx is unclear".

**8 · What else could we consider, and why is it not here?** The options you thought about
and left off, with the reason. This is where a reader adds the one you missed. A page whose
option list arrives with no visible edge invites the reader to trust that the edge was
somewhere sensible, and it usually was not.

**9 · What would change the answer?** The measurement, the device, the person, or the
upstream change that would make a different option win. This is what makes a decision
reopenable on evidence rather than on mood, and it is what you check against when somebody
asks a year later why it was done this way.

**10 · What is this not settling?** State the gap on the page. An options page that reads as
complete when it is not is worse than one that admits its edge, because the gap gets
discovered after the choice instead of before it.

## The plain-language rule, as a checklist

Run this over anything you are about to publish. Every line is a way a page stops being
answerable by the person it is for.

**Headings**

- [ ] Every section heading is a **question a reader might arrive holding**. "What is it
      leaving out?" — not "Discarded annotations". A noun-phrase heading is describing the
      machinery instead of answering the reader.
- [ ] The last heading is the decision itself: *so what is being decided?*

**Words**

- [ ] The page opens with the fundamental — what differs, why, and what stays the same — in a few
      short sentences with one real example, before any number, licence or option.

- [ ] No file names, paths, function names, gate names, or commands anywhere a reader is
      meant to follow. They belong in the body of the record, where the reasons are.
      The decisions check also refuses an option label holding a mixed-case product name, as
      "names a symbol". Say in plain words what the thing is instead.
- [ ] Domain words stay — *verse*, *tajweed*, *madd*, *ghunnah*, *mus'haf*, *waṣl*. A reader
      of this app knows them, and translating them out makes the page vaguer, not simpler.
- [ ] Our words for our plumbing go — *salience*, *shard*, *skin*, *family*, *pipeline*,
      *annotation*. If one is load-bearing, say the thing it means instead.
- [ ] A short glossary near the top for the domain words. Three or four lines, once.
- [ ] Read the page out loud as if to someone who has never seen the app. Every place you
      would have to add a sentence of explanation is a place the page is missing one.

**Evidence**

- [ ] Each option is **drawn**, at the size it would really be used. Not described.
- [ ] Each option's picture is a **screenshot of the real app**, with anything new mocked into
      the live page by a kept script, and the options sit side by side in a table. No ASCII
      art, no boxes drawn in characters.
- [ ] Options that differ in timing or gesture are **looping clips** of the same length, with
      the finger shown and the steps numbered, a side-by-side clip under the table, and a
      folded strip of stills under each (the `record-demo` skill).
- [ ] An option whose difference is **felt, or seen in motion** — a snap when a control is
      released, a line that tilts as it corrects, a wash that only reads under a moving thumb —
      is **built live** as an interchangeable component (`OptionA` … `OptionN` behind one
      interface) and mounted on the decision page, not only drawn. A reader decides it by doing
      it. The winner graduates into the app as the default; the others stay as a setting the reader can switch to. Purely structural or
      policy options — which label a page carries — may stay drawn. The `design-iterate` skill is
      this build-render-look-iterate loop in full: reach for it whenever the options are felt.
- [ ] It is drawn on real data from this project, not a mock. A mock cannot surprise you, and
      the surprise is the reason to draw it — a wash that turns out invisible at print size
      has answered the question no paragraph would have.
- [ ] Any number on the page can be re-derived by running the generator.
- [ ] No option is written to lose. If one is obviously worse, either it is not a real option
      or the page is arguing rather than presenting.

## Building it

The page is generated from committed data by a script, so the numbers stay true and anybody
can rebuild it. Split the generator when the data needs something not in the repo: an
`--extract` mode that reads whatever large local cache is involved and writes a small JSON of
findings, and a default mode that renders from **committed bytes only**. Then the page
rebuilds on a fresh clone and the expensive half runs once.

**A page written as a note.** When the options page is mostly words and process drawings, write
it as one Markdown note in `docs/design/` and build the page beside it with
`node scripts/build-design-note.mjs --note docs/design/<name>.md --title "<tab title>"`. A
research note the page links to gets its own page the same way (`--note docs/research/<name>.md`),
so the link works on the site, and it is held to the same checks. The
note's Mermaid drawings are drawn into the page at build time, so the note and the page cannot
disagree. In those drawings a moving line is a step that happens, a thick line is the reader's
marks, and a dotted line is a step that does not happen. A drawing with no lines lays its boxes
out in a jumble; chain them with `~~~` to keep their order. Styling Mermaid's lines from the
page's CSS needs `!important`, because Mermaid writes the dash pattern on the line itself.
`scripts/build-design-note.test.mjs` checks every built page in Chrome and Firefox.

**Pictures of options need no app change.** Open the real built app, lay each option's few lines
of style over it, and screenshot one element. It is cheap to redo when an option changes. If the
options look the same at the size the reader sees, that is the answer: say so, and drop the
pictures rather than ship filler.

**Build a new page only after another branch in the same folder is pushed.** The push check
looks at every built page under `docs/`, committed or not. One untracked page with a bad link
stopped the push of an unrelated branch. Or check the new page's links before that push.

Two addresses, and the gate refuses one without the other:

- **the checked-in page**, under `docs/`, a full HTML document — a fragment renders in quirks
  mode from `file://`, which is where it is read from in a clone
- **the public copy**, the same file on the design pages' own site at the same path,
  `https://design.hifth.app/docs/…` — after the merge, `make design-site-publish` from main
  uploads every page under `docs/` there and checks each one answers

Reference the vendored artwork relatively, as `../../apps/web/public/assets/…` from
`docs/design/`, so the page opens from a clone; the staging step rewrites those references to
where the site serves the same files, and rewrites a link to a markdown record to where the
repository host renders it. Any other relative link fails the build. No external hosts, no CDN
fonts: a page that needs something the site does not carry is a page that will one day render
nothing. Where the same picture repeats, define it once and reference it rather than embedding
several copies. A copy put on another host for a conversation is allowed and goes in
`docs/artifacts.json`, but it is a copy, not the address.

Before publishing, check what the bytes carry. This repo ships **no Qur'an text** — a
standing rule kept by the shipped bytes, not only by policy. A page built from mus'haf assets
must contain zero Arabic codepoints and no text elements; the vendored print is outlined
paths, so it does not, but verify rather than assume.

## Registering it

A decision that is not in the register does not exist — nothing counts it as open, and
nothing notices when it goes stale.

```
  add a row to docs/decisions.json     question, status, options, artifact, page, builtBy, screen, doc, related
  make decisions-doc                   re-render docs/decisions/README.md
  pnpm gate:decisions                  the check
```

`screen` is `{ device, zone }` from the short list in `scripts/screen-icon.mjs`: the front door draws
that phone with the part this decision changes filled in, and the check refuses a page without it.

The row stores **one sentence of its own**: the plain-language question. Everything else it
points at. Do not summarise the decision into the register — the record owns the answer, and a
copy would be right for a while and then quietly stop being right.

`artifact` is the page's address on the site — the site plus the page's path and nothing else;
the gate derives it and refuses a row that differs. `page` is the same page checked in here.
Both, always: a link with no copy dies when the host does, and a copy with no link cannot be
sent to anybody.
The record named in `doc` has to link to each, or its argument is about a picture the reader
cannot reach.

The owner's waiting page (`docs/waiting-on-you.md`) lifts the recommendation out of the record,
but only from a heading ending "— recommended" (for example "## A. Follow the phone — recommended")
or a line starting "**Recommended**". A recommendation only inside a callout is not seen; check
the count `make -s issues-doc` prints ("N with a recommendation") went up.

`related` lists the ids of decisions that constrain or are constrained by this one — question
6, made machine-checkable. It is the one piece of a decision that no single record can hold,
because relatedness is a fact about a pair, and the second half is usually written months
after the first. Fill it in **both** directions; the gate says so, since a link a reader can
only follow one way is one they will not find from the end they are standing at.

When the decision is made: set `decided` to the option that won, `status` to decided, and `by`
and `date` to who chose and when. The losing options stay on the page. They are the reason the
choice was a choice, and the next person to reopen this will want them — along with question
9's answer, which is what tells them whether anything has actually changed.
