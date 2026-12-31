# Does the App Store release go out now, without the "same root" panel and the tajweed colours, or wait for the two written permissions?

*Asked 2026-12-21 by the goals loop, for the owner. Written by someone who is not a lawyer. Nothing has been uploaded, and nothing will be until the owner says yes.*

**Decided 2026-12-21 by the owner: B.** The App Store release goes out without the "same root" panel and the tajweed colours, and each comes back in an update. The owner's words the same day: "i want to prep a release without both those features". What this choice does not do: it is not a yes to an upload. Sending a build to Apple still needs the owner's yes at the time, and the store certificates.

*This note is the record. Its page is [store-upload-licence-choice.html](store-upload-licence-choice.html), on the site at <https://design.hifth.app/docs/design/store-upload-licence-choice.html>, rebuilt from this note by `scripts/build-design-note.mjs`.*

> [!tip] Short version
> **What differs:** two features rest on other people's data, and each of those two licences clashes with Apple's store terms. The ways differ only in whether the store app waits for the two owners to say yes, or goes out first without those two features.
> **What is the same in every way:** the mus'haf pages, the look-alike verses, the marks and the bookmarks. None of them is made from either data set. The website keeps the tajweed colours whatever is chosen.
> **Recommended: B, release now without the two, and send the two emails the same week.** A hafiz gets the app on an iPad weeks sooner. Each feature comes back in an update when its answer arrives.

```mermaid
flowchart TD
  lock["The upload to Apple is locked on two data sets"]
  lock --> roots["Word-root data (GPL):<br/>feeds only the 'same root' panel.<br/>Off in every build since 2026-12-15"]
  lock --> taj["Tajweed colour data (CC BY 4.0):<br/>feeds only the colours a reader can switch on.<br/>The store copy can be made without them"]
  roots --> clean["A store copy with neither<br/>can be made today"]
  taj --> clean
  clean --> A["A. Keep the lock until<br/>both owners say yes"]
  clean ==> B["B. Release now without the two.<br/>Send the emails. Add each back later"]
  clean --> C["C. Send the emails, wait four weeks,<br/>then release with whatever has a yes"]
```

## What do the words on this page mean?

- **The "same root" panel:** the panel that lists other verses holding a word from the same Arabic root as the word a reader chose.
- **Tajweed colours:** the colouring of letters by recitation rule (madd, ghunnah, qalqalah and the rest). In Hifth a reader switches them on; the page is plain ink until they do.
- **The store copy:** the app as it goes to Apple for iPad, iPhone and Mac. It is not the website, and it is not the private demo.
- **Written permission:** a reply from the data's owner saying the data may ship inside an App Store app.
- **The GPL** and **CC BY 4.0:** the two licences. Each lets anyone use the data, on conditions. Apple's store terms break one condition of each.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> The "same root" panel is already off everywhere, so no way here changes it. **The real loss is the tajweed colours.** A hafiz who revises with the colours on would not find that switch in the store app until the author says yes. The page, the look-alike verses and the marks, which catch the most slips, are the same in every way. What the ways change is **when** a hafiz can have the app on an iPad or iPhone at all: now, in about a month, or not until two strangers reply.

## Why is this being asked now?

Until this month the question could not be asked, because the store copy still carried word-root data. Three things changed.

- **2026-12-15:** the owner switched the "same root" panel off in every build until our own root table is checked.
- **2026-11-20:** a way to make the store copy without the tajweed colours was built and tested, and left off.
- **2026-12-21:** a check was added that stops any part of the data build from reading the word-root data, and the shipped data was rebuilt with it on. The result is under "What does the app do today".

So a store copy that holds neither data set can be made today. The lock was written for a copy that held both.

## What happens if nobody decides?

Way A, by default, and without its emails. The two permission emails were drafted on 2026-11-15 and have not been sent, so no answer is on its way. The upload stays locked with no date. Nothing breaks: the website works, and the demo is shown in the room. The App Store goal does not move.

## What does the app do today, and what does it cost?

- **The store copy has not been uploaded.** The release steps refuse the upload while the lock is on.
- **The lock waits on two emails that have not gone out.** The answers were expected to take weeks from the day they are sent.
- **Checked 2026-12-21, with the word-root data locked away:** the mus'haf pages, the look-alike links and the tajweed colour data each rebuild to exactly what is committed, byte for byte. The look-alike links stopped reading that data on 2026-09-26. That check now runs before every push.
- **The slower folders (word boxes, mark places, letter lines):** checked the same day, the same way: all 604 pages of each rebuild to exactly what is committed. A slower check repeats this before a store release.

<details>
<summary>What still touches the word-root data, said plainly</summary>

- **A thank-you.** The app's credits still thank the word-root data's project and link to it. That is a credit, not data. Whether it stays in a store copy that holds none of the data is a small follow-up.
- **Three hand-typed links.** The look-alike list's hand-written starting examples hold three "same root" links (between 2:40, 2:47 and 2:122). They were typed by hand, not read from the data, and they are hidden while the panel is off.
- **One list used only for checking.** The data build still makes a list of verses that repeat word for word from the word-root data. Only a test and a measuring script read it. The app's own list is found from the print's words, and the test holds the two equal.
- **The lock reads the wrong decision.** The release steps open the upload when an older decision, about sending the private demo to testers, says so. That is a different question. If this one is decided, the release steps should read this one instead. That change is not made yet. *(2026-12-22: it is made. The check that opens the upload now reads this choice, and the older question opens nothing there.)*

</details>

## What do people outside this project do about it?

Apps that carry GPL work on Apple's platforms (Signal and OsmAnd are the two our earlier note names) do it by having every rights holder give an added permission for the store. That is what way A asks for. **I did not look further for this page.** I did not look for how other mus'haf apps handle tajweed colour data under CC BY, or whether any of them asked its author. The earlier research is reused, not redone: the Track B note for the GPL, and the 2026-12-09 research that found no ready replacement for the word-root data.

Why the usual answer only half transfers: those projects could not remove the licensed part, because it was their own code. Hifth can, because each data set feeds exactly one feature.

## What have we already decided that constrains it?

- **The "same root" panel is off until our own root table is checked** (decided 2026-12-15). So no way here costs a reader that panel; it is gone either way. It returns from our own table, which needs no one's permission.
- **The private demo stays on the owner's own devices** (decided 2026-10-11, the TestFlight question). This page is about the public store copy, which never holds The Study Quran's text. It does not reopen that choice.
- **The tajweed colours stay in the app, with the reader's own switch, and the store copy is made without them if the permission does not come** (the owner, 2026-11-20). Ways B and C use exactly that fallback.
- **The public site's rules do not change.** No Qur'an text and no held commentary in anything shipped.

## What do the ways look like?

| The website today (and ways A, or C with a yes) | The store copy made without the two (way B, or C without a yes) |
| --- | --- |
| ![The same mus'haf page with a Tajweed switch in the top bar](store-upload-licence-choice/web-plain.png) | ![The same page with no Tajweed switch](store-upload-licence-choice/store-copy.png) |

Taken 2026-12-21 at phone width, from the web copy and from a store copy built that day with neither data set. The page, the chosen verse and its tools are the same. The store copy has no Tajweed switch in the top bar, and no colour-key button (the circled i) beside it. (It also has no Listen button: the recitation is already left out of store copies.) **Still owed:** a picture with the colours switched on, taken from the app run the usual way.

| | A. Wait for both | B. Release now without the two | C. Wait four weeks, then release |
| --- | --- | --- | --- |
| When a hafiz can install it | Unknown; after two replies | As soon as the other release steps are done | About a month later than B |
| Tajweed colours in the store app on day one | Yes | No | Only if the author has said yes |
| "Same root" panel on day one | No (off everywhere) | No | No |
| Emails sent | Yes | Yes | Yes |
| Rests on a licence reading by a non-lawyer | Least | Some: that our own code may go to Apple | The same as B |

## A. Keep the lock until both owners have said yes

> [!important] For a hafiz
> Nothing to install from the App Store until two people the project has never spoken to reply. When it does arrive, it has the tajweed colours from the first day.

- **Good:** the first store version is whole. No licence reading of our own is leaned on.
- **Costs:** no date. A no, or silence, from either owner leaves the app out of the store until something else replaces that data. The word-root permission buys little now, since the panel is off and returns from our own table.
- **Commits us to:** sending both emails, setting the date we stop waiting, and choosing again on that date.

## B. Release now without the two, send the emails, add each back in an update — recommended

> [!important] For a hafiz
> The app on an iPad or iPhone weeks sooner, with the page, the look-alike verses and the marks. No tajweed colour switch in the store app until the author says yes; a hafiz who wants the colours uses the website for that until then.

- **Good:** the licence lock lifts on the owner's yes, not on a stranger's reply. The first release is the part of the app that is wholly ours or openly usable. Each yes later becomes an update, which is also news worth sending to the people on the list.
- **Costs:** the store app and the website differ for a while, and a reader may ask where the colours went. Two flavours of the store copy to keep working until the colours return.
- **Commits us to:** a line in the store notes and on the support page saying the colours are on the website for now; sending the tajweed email (the word-root email becomes optional); pointing the release steps' lock at this decision.
- **Why recommended:** it takes away the only wait with no end date, and what it gives up comes back without a new release of the whole app.

## C. Send the emails now, wait four weeks, then release with whatever has a yes

> [!important] For a hafiz
> The same app as B, about a month later. If the tajweed author says yes inside those weeks, the colours are there on the first day and nobody ever sees a store app without them.

- **Good:** one clear date. A chance of a whole first release. This is the plan the emails page already describes.
- **Costs:** four weeks with nothing in the store, for a yes that may not come. If it does not, the result is B, a month late.
- **Commits us to:** sending both emails this week and holding the date.

## What else could be considered, and why is it not here?

- **Keep the colours in the store copy and rely on the data staying free on the website.** That is a reading of the licence in our own favour, and the author is one email away. It reopens the 2026-11-20 choice, so it is not on this page.
- **Fetch the colour data from the website after install, so it is not inside the app Apple protects.** Named on the emails page as a possible fallback. Whether it is enough is its own question, and it should be asked before it is built.
- **Work out the colours ourselves.** The tajweed data's licence covers its data file only. The author's own rule-finding code carries no licence, so we could not reuse it; we would write our own. That is weeks of work and a correctness risk on the page. Not now.
- **Release without the two and never ask.** Sending the emails costs about ten minutes each, so this only loses.

## What would change the answer?

- **A lawyer's reading.** The app's own code is under the GPL by the owner's own choice. My reading, as a non-lawyer, is that the owner, as the only holder of the rights in that code, may also give it to Apple on Apple's terms. If a qualified reader says otherwise, B and C wait on that answer too. This is the question the backlog already holds for a lawyer, now much narrower.
- **The slow check failing.** If the word boxes, mark places or letter lines turn out to need the word-root data, the store copy is not yet free of it, and B waits until they are rebuilt without it.
- **A quick yes from the tajweed author.** Then B and C become the same thing.
- **A no from the tajweed author.** Then the colours need our own rule set or the fetch-after-install route, whatever was chosen here.

## What is this not settling?

- **The other release steps.** The store certificates, the App Store Connect answers and the listing are still the owner's steps. "Release now" means the licence lock lifts, not that the upload happens the same day.
- **Where the verse-number rings on our pages came from,** and whether the page table needs its own credit. Both are open on the launch page and are not licence questions about these two data sets.
- **The recitation.** The store copy already leaves it out; its email is separate.
- **The private demo,** which stays as decided on 2026-10-11.
- **Whether the credits keep thanking the word-root project** in a copy that holds none of its data.

## So what is being decided?

Whether the App Store release waits for two written permissions (A), goes out now without the "same root" panel and the tajweed colours and adds each back later (B), or waits four weeks for the replies and then goes out with whatever has a yes (C).

## Open questions, and what would answer each

### ① Can one page say which build carries which feature, and can each build prove a left-out feature is gone? · **fixed**

*Asked by the owner, 2026-12-29:* "we should have feature flags to make sure … they aren't present in
the app build itself … different builds with different features".

**What exists:** each left-out feature is a switch read when the app is built, so its code drops out
of the bundle, not only out of sight: the website, the private pitch build and the store build each
set their own. The store release turns off the recitation and the tajweed colours itself, the copy step
stops if the tajweed data came along, and the "same root" panel is off unless a build asks for it.

**Fixed 2026-12-31.** [One page](builds-and-features.md) says which of the three builds carries which
of the nine optional features. It is written from the same table the check reads. Each time the
website, the store app's or the private demo's web files are made, the check reads the finished files:
a left-out feature's code or data in them fails the build, and so does a feature that should be there
and is not. Tried on three real builds: each passed as itself and failed as another. It also found
that a public build written to a folder other than the usual one kept the private notes' files on this
laptop; the app's copy step already removed them, and now the build does.

