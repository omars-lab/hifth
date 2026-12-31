# A bookmark you drop by tapping the fold: is it one ribbon or many, and where is it kept?

The desktop triage asked for a bookmark a reader drops by tapping the corner of a page where
it turns — a ribbon that unrolls down the leaf, the way a printed mus'haf's silk marker does.
Before that gesture can be built, two things have to be decided that the animation itself does
not settle: **how many bookmarks a reader can hold at once**, and **where a bookmark is kept
so that tapping the fold still means something a week later.**

*Status: both questions decided 2026-09-02 by the owner. A reader holds **many bookmarks, dropped
and lifted** (B of the first question), each with its own name and its own timeline; and a
bookmark is kept in **a store that can be carried off the phone** (C of the second) — the phone's
own store today, a saved file, and the reader's own cloud file once there is sign-in, following
the [storage model](storage-model.md) the notes and the confusion map also take. The options and
reasoning below stand as drawn; the decision and the owner's added detail are gathered at the end.*

*Changed 2026-09-25 by the owner: the first question is now **C, both** — the folded corners
are the bookmarks a reader keeps, and a red seam down the middle of the book marks where they
left off and moves on its own. See [What changed (2026-09-25)](#what-changed-2026-09-25) at the
end.*

It is drawn on a real page, at the size a phone would show it, so the argument is about a
picture anyone can open:

- **The picture, on the site:** <https://design.hifth.app/docs/design/bookmark-fold-options.html>
- **The same page, checked in:** [`docs/design/bookmark-fold-options.html`](../design/bookmark-fold-options.html), rebuilt by [`scripts/build-bookmark-fold-options.mjs`](../../scripts/build-bookmark-fold-options.mjs) from page 7's shipped outline and the app's design tokens.

## A few words, defined once

- **A bookmark** — a place a reader deliberately marks to come back to, the way a silk ribbon
  hangs from a spot in a printed mus'haf.
- **The fold** — the corner band of a page that appears mid-turn, where the leaf lifts and
  creases. The gesture under discussion drops a bookmark by tapping there.
- **Your place** — where the reader currently is in the book. The app already keeps this; it is
  not the same as a bookmark, because it moves every time you turn a page and you never chose it.
- **Durable storage** — the phone's own private store that survives closing the app and
  reloading. It is not a backup: the phone's system can still clear it after about a week of
  the app going unopened, and a lost phone takes it.
- **The address** — the text in the browser's location bar that names the page you are on. The
  app already writes your place into it, so a copied link reopens the book where you left it.

## What is being decided?

Two questions, in order.

1. **Is a bookmark one ribbon that moves, or many the reader drops and lifts?** — a single mark
   that jumps to wherever you last tapped, or a set the reader adds to and removes from.
2. **Where is a bookmark kept, so tapping the fold still means something next week?** — in the
   address only, in the phone's durable store, or in a store that can also be carried off the
   phone.

## Why is this being asked now?

The gesture was asked for directly in the desktop triage — tap the fold, a ribbon unrolls. But
a gesture that drops a thing has to say what the thing *is* and where it goes, or the first tap
after a reader reopens the app finds nothing there. The animation is the easy half and it is
already drawn; the half that has to be decided before any of it is built is what the tap
persists and how many of them a reader is allowed to hold.

## What happens if nobody decides?

Nothing is blocked behind this — a reader can navigate the whole book today without a single
bookmark, because the app already keeps your place for you as you turn. The cost of leaving it
open is only that the triage item stays open: there is no bookmark gesture, so no reader misses
one they had. But if the gesture is built against the wrong answer here — a single ribbon when
readers wanted several, or a mark kept only in the address when readers expected it to survive
closing the app — the cost is a feature that quietly loses what people trusted it to keep, which
is worse than not having built it.

## What does the app do today, and what is it costing?

**There are no bookmarks today.** The corner fold is only an animation — the band that appears
for a fraction of a second while a page turns — and nothing responds to a tap on it. What the
app *does* keep is your place: every time you turn or jump, it writes where you are into the
address, so closing and reopening the book, or sharing the link, lands you back on the same
page.

That is the whole of the durable state a reader has, and it has one honest weakness the
bookmark question inherits: your place lives in the address and nowhere else. Open the app cold
with no address — a fresh tab, a cleared history — and it starts at the beginning, because there
was nothing to read your place *from*. The one store the app keeps that survives a cold open at
all is its private record of which pages you have opened, and that store is itself fragile: the
phone can evict it after about a week of the app going unused. So the status quo this decision
inherits is the leanest possible answer to the second question — *keep it in the address* — and
its cost is exactly that a bookmark kept there does not survive a reader who closes the tab.

## What do people outside this project do about this?

**A fresh external scan was not done for this page.** The printed reference is the strongest and
it is worth stating plainly: a physical mus'haf usually has one ribbon, sometimes two or three
sewn into the binding — a small, fixed number, each a single silk you move rather than a list you
grow. That is evidence about what readers of *this* book are used to, and it weighs toward the
first question's simpler answers, not its unlimited one. But print has no cold open and no
storage to evict, so it says nothing about the second question — where a digital bookmark is
kept is a problem the ribbon never had. How comparable reading apps persist a bookmark across a
cleared browser, and whether they expect an account to do it, is the relevant prior art for that
half and is owed a proper look before it is settled.

## What have we already decided that touches this?

- **Nothing leaves the phone unless it is in the reader's interest and under their control** —
  the stance the app is sharpening from a flat "nothing leaves the phone". The third storage
  option here, one that can be carried off the phone, is only allowed as a deliberate act under
  that stance, never an automatic upload.
- **A private record stays private by construction** — the revision record's privacy is a gate,
  not a good intention. A bookmark is a lighter thing than a record of where your memory slips,
  but if it is ever carried off the phone it passes through the same gate.
- **Your place is written into the address** — this is how the app already lets a reader reopen
  or share the book at the right page. The first storage option below is that same mechanism,
  named honestly as the status quo rather than a new idea.
- **A reader's authored notes have their own open persistence decision** — the
  [notes-export decision](notes-export.md) asks how a batch of authored notes survives a cleared
  phone and leaves it. A bookmark is a much smaller thing to keep, but the second question here
  is the same question at a lower stakes, and the two should answer it consistently.

## Is a bookmark one ribbon that moves, or many the reader drops and lifts?

Each option below is drawn on the picture linked at the top, on a real page at phone size, so
you can see how many ribbons a leaf carries before you choose.

- **A — One ribbon that moves.** Tapping the fold picks the ribbon up and drops it here; there
  is only ever one. The closest thing to the printed silk marker, and the simplest to hold in
  your head — there is no list to manage, and no question of which bookmark you meant. Its cost
  is that a reader keeping two places at once — a sūrah they are memorising and a page they are
  revising — cannot, and has to choose.
- **B — Many the reader drops and lifts.** Each tap of the fold adds a ribbon; tapping a ribbon
  lifts it off. A reader holds as many places as they like. It matches how a reader with several
  threads actually works, but it is a set to manage — which means a way to see them all, name
  them apart, and remove the ones that are stale, none of which the single ribbon needs.
- **C — Both: one that follows you, several you pin.** Your place is always marked by one ribbon
  that moves as you read, and tapping the fold pins an *additional*, permanent one. This is the
  richest, and it is also two concepts a reader has to tell apart on sight — the ribbon that
  moves on its own versus the ones they placed — which is the thing most likely to confuse.

## Where is a bookmark kept, so tapping the fold still means something next week?

The same three ribbons, now asked where they live between visits. This is the question the
status quo answers with its one weak point, so the options run from that point outward.

- **A — In the address only** *(what the status quo would give)*. The bookmark is the page you
  are on, carried in the location bar — no new storage at all, and a link you can share or
  save in the browser's own bookmarks. But a bookmark that lives only in the address is gone
  the moment the reader closes the tab without saving it, which is exactly the cold-open gap the
  app has today.
- **B — In the phone's durable store** *(the leaner lasting answer)*. The bookmark is kept in
  the app's own private store, beside the record of pages you have opened — so it survives
  closing the app and reopening it cold, with no address needed. It sends nothing anywhere. Its
  one caveat is the one that store already carries: the phone can clear it after about a week of
  the app going unopened, so a bookmark is durable but not permanent, and the reader should be
  told so rather than surprised.
- **C — In a store that can be carried off the phone.** The durable store of option B, plus a
  deliberate way to carry the bookmarks off — a saved file today, a synced copy the day a phone
  app and an account exist. The only option that survives a lost phone, and the only one that
  crosses the privacy gate, so it is off by default and drawn for the far edge of the space.

## What else could we consider, and why is it not here?

- **A bookmark that is a range, not a point** — "I am memorising these ten pages", marked as a
  span rather than a single spot. A richer idea, and a different gesture than tapping one fold;
  left for its own decision if the single-point bookmark proves too blunt.
- **Auto-bookmarking every session's last page.** The app already does the useful half of this
  by keeping your place; a separate automatic bookmark on top would compete with the deliberate
  one and blur what a tap means. Left off.
- **Naming or colouring bookmarks.** Only matters once there are several (the first question's
  option B or C), and it is a refinement of managing them, not a separate storage answer. Folded
  into whichever multi-bookmark option wins, if one does.
- **Bookmarks that sync with the confusion map or the notes.** Tempting to keep every private
  reader record in one place, but a bookmark is chosen and those are recorded or authored, and
  merging their storage would hide that difference. Kept as a sibling that links.

## What would change the answer?

- A reader saying they keep several places at once — a memorising thread and a revision thread —
  which weighs the first question toward many ribbons over one.
- The notes-export decision landing on a durable phone store or a carried-off file — this one
  would follow it for the second question, so a reader's bookmarks and notes persist the same way.
- The offline store's eviction proving to bite readers in practice, which weighs the second
  question toward the carried-off option C over the phone-only B.
- A phone app with accounts arriving, which is what unblocks the synced half of option C.

## What is this not settling?

- The animation itself — how the ribbon unrolls, how fast, what it looks like reduced-motion.
  That is drawn on the page as one motion, but the shape of it is not what this decides; the tap
  and the persistence are.
- Exactly how long the phone keeps a bookmark before eviction, or the saved file's name and
  shape. Tuning, not the decision.
- Whether a bookmark can be a range rather than a point. A separate, larger question, noted above.
- Any sharing of bookmarks between two people. Every option here is a reader marking their own
  places; showing them to someone else is a different decision about identity and consent.

## So what is being decided?

Two things, and the gesture waits on both: **how many bookmarks a reader holds** — one ribbon
that moves, many they drop and lift, or both — and **where a bookmark is kept** — in the address
only, in the phone's durable store, or in a store that can be carried off the phone. The tap on
the fold is drawn and not in question; what it persists, and how much of it, is.

## What was decided (2026-09-02)

- **How many — B, many the reader drops and lifts.** Not the single silk ribbon and not the
  hybrid: a set the reader builds, adds to, and removes from. The cost the option named — a set
  to manage, a way to see them all and tell them apart — is accepted, and the owner said how it
  is paid:
  - **Each bookmark carries a name, embroidered across the middle of the ribbon.** The reader
    names a bookmark, and that text reads along the ribbon itself the way a title is stitched
    into a silk marker — so a set of bookmarks is told apart on sight, on the leaf, without a
    list to open.
  - **Each bookmark has its own timeline.** A bookmark is not only a place; it carries the
    reader's history with that place, so returning to one is returning to a thread, not just a
    page. (What a timeline holds, and how it relates to the confusion map's per-place record, is
    left to the building — noted as open below.)
  - **Tapping a bookmark opens its own drawer**, from which the reader can update it, move it, or
    add another — the management surface option B said it would need, given a shape here.
- **Where it is kept — C, a store that can be carried off the phone.** The bookmarks live in the
  phone's own store today, can be saved to a file, and — once a reader can sign in — keep the
  reader's own cloud file, written all at once whenever the reader changes a bookmark. This is
  the [storage model](storage-model.md); the bookmark decision is one of the records that adopts
  it, so a reader's bookmarks, notes and confusion map all persist and travel the same way.

**Still open, folded into the building:** what a bookmark's *timeline* actually records, and
whether it shares a store with the confusion map's per-place history or stays separate (the
storage model settles *where* it lives, not *what* it is); and the first-sign-in merge — when a
reader who has bookmarks on the phone signs in, the phone's set seeds the cloud file, and a
conflict between two devices is a later question, not this decision's.

## What changed (2026-09-25)

Once the folded corner was drawn as a real turned-down corner of the paper, the owner looked at
it and moved the first answer from B to **C — both kinds, and they look nothing alike**:

> i like the corners, thats a good bookmark option ... the other one is the red seam that should
> be down the middle ... that is a "continuation" bookmark - the corners are permanent unless
> unfolded, the seam transitions from one page to the next based on latest page it applies on

- **A folded corner is a bookmark you keep.** Folding a page's corner marks it, and it stays
  marked until you unfold it. Everything decided on 2026-09-02 about these still holds: each has
  a name along its ribbon, its own history, and its own drawer.
- **The red seam is where you left off.** One red ribbon lies down the middle of the book, in
  the fold between the two pages, on whichever page you were last reading. You never place it;
  it moves itself as you read.

Option C's own warning was that a reader would have to tell a ribbon that moves on its own from
ones they placed. The owner's answer removes it: the two are different objects on the page — a
bent corner at the outside edge, a red seam at the spine — so there is nothing to tell apart.

Assumptions made while building it, to be corrected on sight:

- **"The latest page" means the last page you stayed on**, not every page you passed. The seam
  moves to a page once you have stayed on it for a few seconds, so a quick jump to look at
  another ayah and back does not drag it away from your reading.
- **On a phone, one page shows at a time**, so the seam lies along that page's inner edge — the
  side that would be bound into the spine.
- **The seam is kept on the phone** beside the kept bookmarks. It does not go into the saved
  bookmarks file yet; it is your place, not a bookmark you chose, and a file carried to another
  phone arguably should not move that phone's place. Open to change.
- **A bookmarked page keeps its corner folded down**, well deeper than the small curl every
  page shows, so a glance at the corner says whether the page is marked.
- **Tapping a folded corner unfolds it**, and that lifts every bookmark on the page at once.
  Nothing is asked first; instead a line at the foot of the screen says what was lifted and
  offers **Undo** for a few seconds. A second bookmark on a page that is already folded comes
  from the first one's drawer ("Add another here"), since the corner itself now unfolds.

## What changed (2026-10-10)

- **A ribbon is short now, and stops above the first line.** Walking the live site, the long
  ribbon with its name written along it hung over the first words of the first three lines, the
  words a hafiz reads to find their place. The short ribbon is the default; its name is still its
  tooltip and what a screen reader says, and opening it shows the name in its drawer.
- **The long ribbon stays as a setting** in the info panel, for a reader who would rather see the
  names on the page.
- **It still covers the small juz label** in the head margin. The page bar shows the juz too, so
  that is accepted.

## Open questions, and what would answer each

### ① Can a reader tell a bookmark from the red "where you left off" ribbon? · **open**

**What would answer it:** a rough build of the options below, tried on the laptop by the owner.

**Asked by the owner, in a comment left on the app's page:** *"these bookmarks are confusing
with the red one"*. On an open book, each page that holds a bookmark shows a short navy tab at
its head. A red ribbon also runs down the middle of the book where the reader left off. Both are
drawn as ribbons, and nothing on the page says which is which, so the red one reads as one more
bookmark.

**What it changes for a hafiz:** coming back to the mus'haf, they should see at a glance where
they stopped, and not mistake it for a page they bookmarked on purpose, or the other way round.

**Options to build and try, each a setting if it loses:**
- the red one stops looking like a ribbon, for example a small "you left off here" mark at the
  edge of the page;
- the red one says what it is, as a short label on hover and a first-time hint;
- the bookmarks change shape instead, for example tabs with their name, so only the red one is
  a ribbon.

**If nobody decides:** both stay ribbons, and the reader has to learn that red means "where you
left off".

**Built 2026-11-13, all of them, as a setting** in the info panel, under "Telling where you left
off from your bookmarks":
- **The red ribbon says "Left off"** (the default for now): it keeps its place down the fold, and
  a small red label at its head says what it is. It changes the least about the look the owner
  chose on 2026-09-25.
- **A small red mark, not a ribbon:** the red one shrinks to a short pointed mark at the head of
  the fold.
- **Bookmarks become named tabs:** each bookmark is a small tab at the head of its page with its
  name written on it, so only the red one is a ribbon. This look sets the bookmarks' length
  itself, so the ribbon-length setting does nothing while it is on.
- **Both stay ribbons,** as before.

One change from the options above, made without asking: the label is always shown, not only on
hover with a first-time hint. A hover does nothing on the iPad, and a hint shown once is gone by
the second time the reader is confused. All three new looks were checked by eye on the laptop at
1440 and sit clear of the writing; the browser tests hold that.

**Left:** the owner tries the four on the laptop and the iPad and says which becomes the default.

### ② Should a reader be able to pull a ribbon down, or push it back up? · **open**

**What would answer it:** a rough build of a pull-down and a push-up on the laptop and on the
iPad, tried by the owner beside today's clicks.

**Asked by the owner, in a comment left on the app's page (2026-11-07):** *"how do I interact
with the bookmark? how do I pull it down? pull it up?"* Today nothing is pulled. A click on the
page's top outer corner folds it and drops a ribbon, and opens a box to name it. A click on a
ribbon opens that box again, to rename it or lift it. A click on the folded corner unfolds it and
lifts that page's bookmarks, and Undo puts them back. The same holds in full screen. The owner
expected the ribbon to move by hand, the way a silk marker does.

**What it changes for a hafiz:** marking a place to come back to should feel like marking a real
mus'haf, with no instructions needed. A ribbon you can pull is one you would try without being
told.

**Options to build and try, each a setting if it loses:**
- pull a ribbon down from the head of the page to drop a bookmark, and push it back up to lift
  it, beside today's clicks;
- keep the clicks, and make the folded corner easier to find: it is small and faint in full
  screen;
- both.

**If nobody decides:** bookmarks stay click-only, and a reader who tries to pull one finds
nothing happens.

**Built 2026-11-13, all of them, as a setting** in the info panel, under "How you drop and lift
a bookmark":
- **Pull it out, push it back, and a clearer corner** (the default for now): press the top
  corner and draw it down, and a ribbon comes out with your hand; let go past a short way and
  the bookmark drops and its name box opens, as a tap does. Press a ribbon and push it up
  past half its length, and it lifts; the Undo bar puts it back. A shorter pull or push lets
  go and does nothing. The corner also rests a little further folded (24 instead of 16
  points), so it is easier to find in full screen.
- **Pull it out and push it back:** the same, with the corner as small as before.
- **Taps only, with a clearer corner.**
- **Tap only,** as before.

A tap still does what it did in every way, so nothing a reader already knows stops working. On
a touch screen, a finger on the corner or on a ribbon pulls it instead of moving the page; a
finger anywhere else still moves the page. Looked at on the laptop at 1280 and 500 wide: the
pulled ribbon hangs from the corner and follows the hand. The browser tests hold the pull, the
push, the short ones that do nothing, the four ways and a finger pull on a phone.

**Left:** the owner tries the four on the laptop and the iPad and says which becomes the
default.

### ③ Does lifting the top corner to turn the page drop a bookmark instead? · **fixed**

**Found by the owner, in a comment left on the app's page (2026-12-28):** dragging the right
page's edge dropped a bookmark instead of turning the page. On a computer the page turns by its
outer edge, and the pull-out corner sits over the top of that edge. The corner counted any drag
that went a short way down as a pull, however far it went across. So a page lifted by its top
corner and carried across, the way a page is turned, dropped a bookmark and opened its name box.

**What it changes for a hafiz:** a reader turning pages by the corner, mid-revision, gets a
bookmark they did not want and a box to close, and stays on the same page.

**Fixed 2026-12-28:** a drag from the corner that goes more across than down is handed to the
page edge, and the page turns, with the corner lifting in the hand as it does from the edge. A
drag that goes more down than across still pulls out a ribbon. A drag straight down the edge
below the corner still does nothing: a page turns by going across. The browser test for the
corner turn runs in Chrome and Firefox and was watched failing first. Looked at on the laptop at
the window size of the comment: the drag that dropped a bookmark now turns back one opening.

**Checked in the iPad app too (2026-12-28):** a real finger in the iPad simulator, sideways,
carries the right page's corner across and the page turns, and the page it was pressed on holds
no bookmark afterwards; pulled straight down, the corner drops one. The same test, run on the
code from before the fix, failed: the page did not turn. The push runs these with the app's
other click-through tests, and since that day any change to the reading screen's code starts
them, not only a change to the app's own folder.

### ④ Upright, does a corner carried across turn the page? · **fixed**

*Fixed (2026-12-29):* when no page edge takes the press, a corner carried across and let go now
turns the page by the same rule a swipe does (far enough, or a flick), and drops no bookmark. The
browser test at large-iPad size watched failing first; the iPad app's corner test now passes
without its expected-failure mark (it passed in both full runs; the upright pull-down beside it
failed in one of them, item ⑤).

**Found by the new iPad test on its first run (2026-12-28):** with the iPad upright, one page
shows and it has no edge strips to grab, so the corner hands its drag to nothing. A finger that
lifts the top corner and carries it across turns nothing and drops nothing; the same swipe from
the middle of the page turns it. Seen in the iPad simulator and in a browser at iPad size.

**What it changes for a hafiz:** a reader holding the iPad upright who turns by the corner, as
with a paper mus'haf, finds the page will not move, and has to learn to swipe from the middle.

**What would answer it:** the corner handing an across drag to the page's own swipe when no edge
strip is there. The iPad test for it is in place and marked as an expected failure, so it turns
red to say so the day this is fixed.

### ⑤ Why does the iPad's upright pull-down test fail one run in four? · **open**

**Seen 2026-12-28:** in the iPad simulator, the test that pulls the corner straight down with the
iPad upright failed once ("the corner stayed unfolded") in four runs of the whole set of corner
tests, and passed both times it ran alone. It runs right after the sideways pull-down. The launch
had checked the screen was upright, so the turn of the screen is not the cause. Cause not checked.

**What it changes for a hafiz:** nothing yet that we know of; if a real pull sometimes drops no
bookmark, a reader would pull again and wonder.

**What would answer it:** the failing run's pictures (the test attaches one after the pull), and
whether the bookmark card opened at all.

**Seen again 2026-12-29:** it failed in one of two full runs and one of three runs alone, with the
carry fix in. That fix cannot reach a pull straight down (it acts only on a mostly sideways carry
judged "spring back"), and the sideways browser and iPad tests still pass. The failing run's picture
shows the page as before the pull: corner flat, no card, same page. The screen recording's last frame
shows WebKit's grey tap square over the corner as it is pressed, so the press did reach the corner,
and nothing followed it. Cause still not checked; the grey square itself was a fault (⑦).

**Later on 2026-12-29:** it passed 18 runs in a row, one of them with the laptop's load at 74, so
load alone does not explain it. The test now puts the laptop's load in the name of its picture
after the pull and in its failure messages, so the next failure says what the load was.

### ⑥ Should the push restart the iPad simulator when it stops turning sideways? · **fixed**

**Seen three times on 2026-12-28:** the simulator reported sideways but stayed upright, and the
sideways corner tests failed on their own guard ("a stuck simulator does this, restart it"). Once
it refused a push. Each time, shutting the simulator down and starting it again cleared it.

**What it changes for a hafiz:** nothing directly; a push held up by a stuck simulator delays the
fixes that reach them.

**Fixed 2026-12-28, after a fourth time.** On that guard's message only, the push's app-test step
starts the simulator again once (`make app-restart-ipad`), runs the click-through tests once more and
says so in its log. Any other failure still refuses the push. It leaves the simulator alone when
another session's tests are using it.

**Seen twice more on 2026-12-29,** refusing two of one branch's pushes before this fix reached it;
the second came after a restart by hand and a push whose app tests all passed. That branch first
made every click-through run restart the simulator before it started; it took that back on merging
this fix, because that restart came before the wait for another session's tests and could cut
them off.

### ⑦ Does a grey box flash over the corner when a finger presses it? · **fixed**

**Seen 2026-12-29** in the iPad app test's screen recording: pressing the bookmark corner laid
WebKit's own grey tap square over it. Safari and the iPad app's web view draw that square, 40%
grey, over anything pressable, and Chrome on Android draws a blue one, unless the page turns it off.
The app never did, so every button flashed it.

**What it changes for a hafiz:** a grey or blue box blinking over each button and the corner reads
as a glitch, not as the button's own pressed look.

*Fixed (2026-12-29):* the whole app turns the square off. Whether each button's own pressed look
shows well enough without it has not been looked at on a device yet.
A browser test on the iPhone and Android runs reads the setting on the corner and a toolbar button,
watched failing on both first.


### ⑧ Why did both corners blink when a page turned? · **fixed**

*Seen by the owner (2026-12-29):* "when I turn a page, both sides blink … (edges)".

**What it changed for a hafiz:** the two folded corners at the book's top outer corners went away
for the length of every turn and came back after it. A reader turning page after page saw the book's
corners flicker on each turn.

**Cause, measured frame by frame in a recording of one turn:** a turn lays pictures over the book (the
page uncovered beneath the leaf, the page on the leaf's back, and that page once the leaf lies flat),
and none of them had the corner. That hid both corners for about 0.4 seconds. Then, on the frame the
turn landed, the page that had just arrived drew its corner before it was laid out, so the corner
stood ten points too high for about three frames.

*Fixed (2026-12-29):* the turn copies the corner onto each picture, where the live one stands, folded
as that picture's own page is: deep on a page that holds a bookmark, shallow on one that does not.
How deep a corner is folded is now set on the corner itself, not on the page around it, so the copy
carries it. Until a newly arrived page is laid out, its corner takes its height, size and zoom from
the facing page, which at rest match; its place across is its own, since zoomed in the two pages
stand apart. Browser tests in Chrome and Firefox follow every frame: a turn by the edge, the arrow
keys forward and back, and the same zoomed in; a bookmarked page coming in shows its deep corner
beneath the leaf. Before the fix they failed for each reason. The bookmark ribbons are the next
section.

### ⑨ Zoomed in, why does the page that comes in stand off its place for a moment? · **fixed**

*Found 2026-12-29 by the test for ⑧:* zoomed in, after an arrow turn, the page that comes in stands
about 80 points off its place across for some 40 milliseconds (three frames), then moves to it; its
corner moves with it. It is older than the fix for ⑧ (the app on main does the same).

**What it changes for a hafiz:** a reader who reads zoomed in sees the new page jump sideways a
little as each turn ends. Backlog row zoomed-arrow-turn-page-stands-off.

**The cause, and the fix (2026-12-31).** A magnified book turns without the lifted leaf, so it used
the older fade. The fade drew page 9 where page 8 had stood, beside the old page 7, and moved it to
its own side a quarter of a second later. Now a magnified book lands on the new opening at once, at
the reader's size, the way a turn by hand does. A corner whose page has not arrived yet also stands
where the magnified page will be. Browser tests in Chrome and Firefox follow every frame: no page of
one opening stands beside a page of another, and no corner moves. Both failed before the fix.

### ⑩ Why does a bookmark's ribbon vanish while its page turns? · **fixed**

*Found 2026-12-29 in a picture taken mid-turn for ⑧:* the turn's pictures carry each page's corner
now, but not its ribbons. A page that holds a bookmark shows its deep corner beneath the leaf with no
ribbon hanging from it, and the ribbon appears only once the turn lands; the page turning away loses
its ribbon the same way.

**What it changes for a hafiz:** a reader turning onto the page they marked sees their ribbon pop in a
moment late, and the page they leave drops its ribbon early. Backlog row turn-pictures-leave-off-ribbons.

**The fix (2026-12-31).** The turn's pictures now copy the page's whole bookmark layer, not only its
corner, and hang that page's own ribbons on it. A browser test turns onto a bookmarked page and
checks its ribbon hangs mid-turn exactly where the live one does after. It failed before the fix.

