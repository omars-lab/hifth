# How does Hifth know who to trust with a reference, and what happens when that trust is in doubt?

*Written 2026-12-28, for the owner's ask that contributors vouch for one another, that every contribution leads back to a person, and that the whole be modelled on the chain of narrators behind a hadith.*

*This note is the record. It rests on two separate pieces of research and [a check of both against the sources](../research/contributor-trust/checked.md). Nothing described here is built, so there are no pictures. Nothing here is a religious ruling, and no line is a verdict on any living person or group. Where a rule has a source, the link is beside it. **A rule with no link is Hifth's own choice.***

> [!tip] Short version
> **Every reference carries its chain:** who gave it, how they got it, who opened the pages to check, who vouched for them and who admitted them.
> **The book is the judge.** A reference reaches readers only after a second person has opened the pages. A good name never replaces that.
> **A vouch opens the door. Two later yeses do the rest:** an admin admits the person, and a separate yes makes them trusted.
> **Enough reports do mean there is an issue.** Three separate, explained reports open a review of the person, and no admin can skip it. They open a look, not a verdict. One report with proof is enough to act on.
> **The person is told, can answer and can appeal.** Readers see the state of a reference, never a judgement on a person.
> **Where it stands:** a design. The next step is the owner's: name a second person to share decisions (nothing can start without one), and a hadith scholar to read the list near the end.

```mermaid
flowchart LR
  v["A trusted contributor<br/>vouches"] --> a["An admin<br/>admits"] --> g["The new contributor<br/>gives a reference"] --> c["A second person<br/>opens the pages"] --> r["Readers see it"]
  r --> p["Someone reports<br/>a problem"] --> c
```

## What do the words on this page mean?

- **Reference:** one line that says where a book discusses a verse: this verse, this book, this edition, these pages.
- **Contributor:** a person invited to add references. **Admin:** a person who runs the site and decides about contributors.
- **Vouch:** a named, dated statement: "I know this person, in this way, for this subject".
- **Tafseer:** a commentary on the Qur'an.
- **Hadith:** a report of what the Prophet said or did. **Narrator:** a person who passed one on.
- **Isnad:** the chain of narrators behind a hadith. This is the exact word for what the owner described.
- **Silsila:** Arabic for "chain". On its own it usually means a [Sufi lineage](https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/silsila), so this page uses *isnad*. The owner's phrase does have a root: Ibn al-Salah, who wrote a standard manual in the 13th century, writes of [the silsila of the isnad](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%A3%D9%88%D9%84).
- **Jarh and ta'dil:** criticising a narrator, and declaring one sound.
- **Ijazah:** a teacher's licence to pass something on. A vouch is not an ijazah.

## What changes for a hafiz?

> [!important] For a hafiz who opens a reference
> **They can see that a named person gave it and that someone else opened the book.** If the pages are wrong, one press sends it back to be checked. While that happens, the reference says so. The app says where a book discusses the verse. It does not say the book is right.

## What comes from the tradition, and where does the likeness stop?

| In the tradition | In Hifth | Where the likeness stops |
|---|---|---|
| A report comes with [its chain](https://etheses.bham.ac.uk/id/eprint/3405/) | A reference comes with its chain | A lost conversation could not be heard again. A book can be opened again, so the check of the pages carries the weight |
| [A sound chain does not prove the text](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A) | The person and the reference are judged apart | None: same idea |
| [Precision was measured from the work](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86) | Confirmed errors inform the view of a contributor | Only in that direction. A good record never makes a reference right |
| [One qualified critic could be enough](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86), to praise or to criticise | One explained report is enough to re-check a reference | One vouch does **not** admit anyone. That is a modern choice |
| [Criticism had to be explained](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86) | A report must say what is wrong and how to check it | Ibn Kathir accepted [unexplained criticism from recognised masters](https://ar.wikisource.org/wiki/%D8%A7%D8%AE%D8%AA%D8%B5%D8%A7%D8%B1_%D8%B9%D9%84%D9%88%D9%85_%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AB). Hifth gives nobody that standing |
| Unexplained criticism: Ibn al-Salah [paused](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86); Ibn Hajar said it [does not touch an established person](https://etheses.bham.ac.uk/id/eprint/3405/) | It changes nothing until a reason is given | A choice between two views. Hifth can ask the reporter, and can open the book |
| [Rivals' criticism was set aside](https://ukm.my/turath/wp-content/uploads/2024/05/turath_2023_vol.8_no.1_146-155.pdf) unless others agreed | Ties and disputes are declared; linked reports count once | A second student of the same teacher [did count as support](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AE%D8%A7%D9%85%D8%B3_%D8%B9%D8%B4%D8%B1). Counting linked people once is a modern choice |
| Hiding how you got a report meant [only plain wording was accepted](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A_%D8%B9%D8%B4%D8%B1) | "How did you get this?" is a required answer | None: same idea |
| Honest confusion [split the work by date](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A_%D9%88%D8%A7%D9%84%D8%B3%D8%AA%D9%88%D9%86) | Work from the doubtful period is re-checked | None: same idea |
| Lying about the Prophet: [some never accepted the person again](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86); [al-Nawawi disagreed](https://shamela.ws/book/9329/368) | A proven invention ends the role | The old rule is about lying on the Prophet. Whether it bears on a page reference is for a scholar. The rule here is modern |
| [Named books of weak narrators](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AD%D8%A7%D8%AF%D9%8A_%D9%88%D8%A7%D9%84%D8%B3%D8%AA%D9%88%D9%86) were published | No public word about a person | A clear difference, and a modern choice: the people here are alive, and the book settles most questions |

## What is recorded with every reference?

The system writes the record. Nobody types their own history, and a change adds a line; it does not replace one.

| Question | What is stored | Why |
|---|---|---|
| Who gave it? | The contributor, and the date | The owner's rule: every contribution leads back to a person |
| How did they get it? | One of: **opened this edition**, **saw a scan of it**, **took it from another work** (named), **was told by someone** (named), **a tool suggested it** (named) | The tradition had rules for [citing a book you found](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%B1%D8%A7%D8%A8%D8%B9_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86), and against [hiding how you got something](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A_%D8%B9%D8%B4%D8%B1) |
| What exactly? | Verse, book, author, edition, volume, pages | A page number means nothing without the edition |
| Who opened the pages? | The checker, the date, and the copy they used | The check carries the weight |
| Who vouched for the giver? | The voucher, how they know them, for which subject | [An unnamed voucher was not enough](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86) |
| Who admitted the giver? | The admin, and the date | So admins answer for their decisions too |
| What changed later? | Each correction, re-check and withdrawal, with its reason | So a doubt can be dated |

- **Vouching and admission are stored once, on the person.** Each reference shows the chain as it stood that day.
- **"A tool suggested it" is allowed.** Saying "I opened it" when a tool suggested it is not.

> [!warning] These rows show the shape only
> They are made up. No such book, person or reference exists.

```json
{ "reference": "r1", "verse": "0:0", "work": "Made-up Commentary",
  "edition": "Made-up Press, 1st", "volume": 1, "pages": "10-15",
  "givenBy": "contributor-1", "givenOn": "2027-01-05", "howObtained": "opened-this-edition",
  "checks": [ { "by": "contributor-2", "on": "2027-01-07", "copy": "scan", "result": "matches" } ],
  "state": "checked" }
{ "person": "contributor-1", "subject": "Arabic tafseer", "standing": "new",
  "vouches": [ { "by": "contributor-3", "basis": "taught-them", "on": "2026-12-30" } ],
  "admitted": { "by": "admin-1", "on": "2027-01-02" } }
```

## How does someone join?

1. **A trusted contributor vouches.** They give their name, the subject, and how they know the person: "I taught them", "I worked with them", or "I know only their published work".
2. **The person applies.** They state their own training and agree to the rules, including what is stored about them.
3. **An admin confirms the credentials and decides.** The reason is written down, for a yes and for a no.

- **One vouch opens an application. No number of vouches admits anyone.** The manuals [accepted one qualified person's word](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86), so this is our choice, not theirs. The reason is modern: review rings at [SAGE](https://www.scientificamerican.com/article/scams-prompt-attempt-to-plug-holes-in-scientific-publishing-system/) and [Hindawi](https://retractionwatch.com/2022/09/28/exclusive-hindawi-and-wiley-to-retract-over-500-papers-linked-to-peer-review-rings/) worked through reviewers who were not independent of the people they judged.
- **Quoting someone is not vouching for them.** [The manuals say the same](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86).
- **Vouches from one circle count as one.** Friendly praise is a risk too: Stack Overflow once found [over five times more suspicious upvote patterns than downvote ones](https://stackoverflow.blog/2008/12/08/vote-fraud-and-you/). That was votes on one site in 2008, so it is a hint, not a measure.
- **The first contributors have no voucher.** The admin invites them, and the record says "invited by the admin". See "How does it start?"

## How does someone become trusted?

**Being invited is not being trusted.** It takes a second yes.

- **What it needs:** a set number of checked references, no open question about them, and an admin's yes. Where there are two admins, it is not the one who invited them.
- **What it gives:** the right to vouch, to check other people's pages, and to comment on credentials.
- **What it does not give:** a way round the page check. A trusted person's references are checked like anyone's.
- **It is per subject.** Trusted for Arabic tafseer does not mean trusted for law.
- **It is never given under pressure, or for long service alone.** In the xz case, a helpful newcomer [worked for over two years](https://research.swtch.com/xz-timeline), while other accounts pressed the maintainer to share control, before adding a hidden backdoor.

```mermaid
stateDiagram-v2
  [*] --> Applying: one vouch, or invited by the admin
  Applying --> New: an admin says yes
  Applying --> [*]: an admin says no, with a reason
  New --> Trusted: checked work and a second yes
  New --> Review: enough reports or errors, or one with proof
  Trusted --> Review: enough reports or errors, or one with proof
  Review --> New: cleared, was new
  Review --> Trusted: cleared, was trusted
  Review --> Paused: an admin holds new work
  Paused --> Review: the answer is in
  Review --> Ended: two yeses, after the answer
  New --> Left: their own choice
  Trusted --> Left: their own choice
  Ended --> Review: an appeal
```

These states are private. "New" means not yet known. It never means weak: [the tradition kept those two apart](https://ar.wikisource.org/wiki/%D8%AA%D9%82%D8%B1%D9%8A%D8%A8_%D8%A7%D9%84%D8%AA%D9%87%D8%B0%D9%8A%D8%A8/%D8%A7%D9%84%D9%85%D9%82%D8%AF%D9%85%D8%A9) as well.

### How does it start, when nobody is trusted yet?

Only trusted people check pages, and trust needs checked work. So the start needs its own rule.

- **The second decider comes first.** Before launch the owner names one other person: a second admin, or an outside adviser. This is open question ① and it holds up the launch.
- **Those two check the first references.** The one who did not invite the contributor opens the pages.
- **The second yes for the first contributors comes from the second decider.**
- **If the only free checker is linked to the giver,** an admin checks instead. If the admin is linked too, the reference waits.
- **The starting rule ends** once three trusted contributors with no link between them can check.

## Who reviews credentials?

**Contributors comment. An admin confirms.** The owner asked that contributors review one another's credentials. They can say "I know this teacher" or "this date looks wrong". They do not decide. This differs from the owner's words, for one reason: people in one circle can confirm each other.

- **Confirm with the source.** The admin contacts the university or the teacher, using contact details the admin found, not ones the applicant gave. The SAGE ring ran on [contact details that authors supplied](https://www.scientificamerican.com/article/scams-prompt-attempt-to-plug-holes-in-scientific-publishing-system/).
- **Store "stated by the person" and "confirmed by, on, how" as two different things.** On Wikipedia a false professor [used the claim to win disputes](https://en.wikipedia.org/wiki/Essjay_controversy).
- **An institution's email alone is not enough.** [arXiv stopped accepting it alone](https://blog.arxiv.org/2026/01/21/attention-authors-updated-endorsement-policy/) in January 2026.
- **An ijazah is confirmed with the teacher who gave it.** The Muslim World League launched [a certificate that attests ijazahs](https://www.okaz.com.sa/news/local/2211569) in 2025. We found no published account of how it checks a chain, so Hifth records it if shown and does not lean on it.
- **No degree is not a bar.** A vouch that explains the person's training can stand in its place. The admin still decides.
- **Do not keep copies of documents.** Keep the result.

## Who reviews the work?

**A second person opens the pages before any reader sees the reference.** This is the most important rule on the page.

- **The checker is not chosen by the giver.** Most of the retracted SAGE papers had been reviewed [only by people the author named](https://www.scientificamerican.com/article/scams-prompt-attempt-to-plug-holes-in-scientific-publishing-system/).
- **The checker is not linked to the giver** (see "What counts as linked?").
- **The giver's name is hidden during the check.** Reviewers who saw names [favoured famous ones](https://pmc.ncbi.nlm.nih.gov/articles/PMC5715744/) in one study; [others question its method](https://arxiv.org/pdf/1912.13188). Hiding the name costs nothing.
- **Three questions:** Is this the edition named? Do these pages discuss this verse? Are the pages complete?
- **A review is signed and gives its reason.** The giver sees the reason. The admin sees the name; the giver sees it if the checker agrees.
- **A difference of scholarly opinion is a note, not an error.**

```mermaid
stateDiagram-v2
  [*] --> Waiting: given
  Waiting --> Returned: the pages do not match
  Returned --> Waiting: mended
  Waiting --> Checked: a second person agrees
  Checked --> Rechecking: one explained report
  Rechecking --> Checked: right, or corrected
  Rechecking --> Withdrawn: wrong and cannot be mended
  Withdrawn --> Waiting: given again
```

## What does a report do?

**A report is about a reference, and says what is wrong and how to check it.** The form asks: did you open the pages yourself, did someone tell you, or do you see a pattern? One early critic, al-Juzjani, [named much the same three](https://www.cambridge.org/core/product/7AED3A48583488FCE718FA006793B387/core-reader) as the roots of his own criticism. A report about a person goes to an admin only.

| What arrives | What happens to the reference | What happens to the person |
|---|---|---|
| **One explained report** | It is re-checked. Readers see "being re-checked" once an admin sees the report can be tested | Nothing, unless an error is confirmed |
| **Several explained reports**, from separate people, on different references | Each is re-checked | **A review opens by itself.** An admin must decide, within a set time and in writing, whether new work waits |
| **A proven invention:** the person knowingly made up a reference or a credential | It is withdrawn. **Every** earlier reference is re-checked | The role ends, after the person has had the chance to answer and two people agree. One is enough to start |
| **A report with no reason** | Nothing yet | Nothing. The reporter is asked for a reason. Without one it is never counted |

- **Confirmed errors open a review too,** at a set number.
- **The giver hears of a report on their reference** when the re-check starts, with the reason and without the reporter's name.
- **A small slip is thanked and fixed.** Only errors that would send a reader to the wrong place are counted.
- **Reports from readers re-check a reference.** Only contributors' reports count towards a review of a person.
- **Knowingly false reports are a conduct matter** for the reporter. An honest mistake is not.

### How is this different from "enough reports means there is an issue"?

> [!important] The owner's rule is kept, and made harder to abuse
> **Enough reports do open an issue, automatically.** No admin can wave it away. Three things differ from a plain count.

1. **It counts separate sources, not reports.** Ten reports from one circle are one source. Groups do [organise mass reporting](https://purl.stanford.edu/cs867xt4586) to silence people, and [a good trust measure asks for independent sources](https://www.usenix.org/legacy/publications/library/proceedings/sec98/full_papers/levien/levien_html/levien.html).
2. **It counts only explained reports.** The manuals [weighed the reason](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86) before the number.
3. **It opens a look, not a verdict.** A small technical forum works this way: [two flags put an item before the moderators, and nobody is punished automatically](https://lobste.rs/about).

It also works in the other direction. The owner's rule waits for "enough". Here **one** report with proof is enough, because the tradition [accepted one qualified critic](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86). Numbers still matter at the far end: ending a role takes two people, and some critics would not drop a narrator [until all agreed](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86).

### What counts as linked?

Two people are linked if one vouched for the other, if the same contributor vouched for both, or if either declares a tie: same teacher, same institute, same employer, family, or a dispute. Linked reports count as **one source, not zero**, and the pages are still opened. Being invited by the same admin does not link people; if it did, every early contributor would be linked.

### What does a hold do?

New references wait. Checked references stay up, unless the check finds a fault. An admin starts a hold and gives the reason; reports alone cannot. An automatic hold would hand a weapon to anyone who can gather three friends.

## What can the person see and answer?

- **They are told** what was said, about which reference, and what may follow, before any decision about them. In an urgent case a hold may come first, and they are told the same day.
- **They have time to answer.** Their answer stays on the file. [Journals do the same](https://authorservices.taylorandfrancis.com/publishing-your-research/after-publication/what-to-expect-when-raising-a-concern/).
- **They are not told who reported,** unless that person agrees. The admin always knows. What the law lets them ask for is a question for a lawyer.
- **They can appeal.** Someone who did not make the decision hears it.
- **Silence does not stop a correction to a reference.** It is not proof against the person.
- **If the doubt is cleared,** they return to where they were, and the record says so. Ibn al-Salah [also lifts the pause](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86) once enquiry clears it. A formal right to answer and to appeal is modern; we found none in the manuals.

## What happens when someone is removed, and to their earlier work?

Four separate acts: **correct** a reference, **withdraw** a reference, **pause** a person, **end** a role.

| Cause | The person | Their earlier references |
|---|---|---|
| An honest slip | Thanked | That one is corrected |
| Many careless errors | New work gets a closer check; may be paused | A sample is re-checked; all, if the sample is bad |
| A decline from a certain time | Kindly paused | Those from that time on, or of unknown date, [are re-checked](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A_%D9%88%D8%A7%D9%84%D8%B3%D8%AA%D9%88%D9%86) |
| Hid how they got a reference | Asked to say; may be paused | Those that rest on "I opened it" are re-checked |
| Shown an error and [stubbornly repeats it](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86) | A review | Those of the same kind are re-checked |
| Proven invention | The role ends | **All are re-checked.** Meanwhile each says "being checked again", with no name on it |
| Left by choice | Thanked | Checked references stay |

- **Why all of it, after an invention?** Journal editors hold that a fraudulent author's earlier work [cannot be assumed sound](https://icmje.acponline.org/recommendations/browse/publishing-and-editorial-issues/scientific-misconduct-expressions-of-concern-and-retraction.html). One hadith scholar, al-Sam'ani, [held something close](https://ar.wikisource.org/wiki/%D8%A7%D8%AE%D8%AA%D8%B5%D8%A7%D8%B1_%D8%B9%D9%84%D9%88%D9%85_%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AB) about reports, and al-Nawawi [objected](https://shamela.ws/book/9329/368). The rule rests on the first; the second is only a likeness.
- **A reference that passes the re-check stays.** It is right because of the book, not because of the person.
- **The voucher is not guilty.** Their right to vouch pauses while an admin looks again at others they vouched for.
- **Can the person ever return?** The tradition was divided even on its own gravest case. This is left open below.

## What about conflicts of interest, including admins?

- **Nobody checks, reviews or decides on someone they are linked to.** That includes admins.
- **An admin who vouched for or invited the person steps aside** from any review of them.
- **Two people** must agree to end a role, to make an admin, and to clear someone after a claim of invention. Hindawi's rings [included editors](https://retractionwatch.com/2022/09/28/exclusive-hindawi-and-wiley-to-retract-over-500-papers-linked-to-peer-review-rings/).
- **A report about an admin goes to the other admin,** never to the one it names.
- **An admin's own references** get the same check.
- **While there is only one admin,** the second yes comes from an outside adviser named beforehand. If there is nobody in that place for a while, people can be paused but no role can end.
- **School of thought, sect and politics are never a reason** in a vouch, a report or a decision. Ibn Hajar warns that [difference of creed alone is not a good ground](https://etheses.bham.ac.uk/id/eprint/3405/). Say which tradition the *book* belongs to, not the contributor.

## What do readers see?

| Readers see | Readers never see |
|---|---|
| Book, edition, pages | Vouches, and who admitted whom |
| "Added by" and "Pages checked by", with dates, and names only where the person agreed | Reports, or that a person is under review |
| The state of the reference | A person's standing, or why someone left |
| A short note where one was withdrawn, with no name on it | A score, stars or a league table |

**The name comes off while a reference is being checked again,** on every such reference. Otherwise a reader who saw one name beside many of them could guess that the person is under review. It returns when the reference passes.

The full chain is always kept. An admin can follow it from any reference. Readers see the part that helps them judge the reference.

### What are the words on screen?

| Place | Words |
|---|---|
| Heading of the chain | **Source trail** |
| A checked reference | "Added by [name]. Pages checked by [name] against [edition], [date]." |
| Name withheld | "Added by a contributor known to Hifth." |
| Under every reference | "This shows where the book discusses the verse. It does not judge what the book says." |
| Report button | "Report a problem with this reference" |
| During a re-check | "This reference is being checked again." No name is shown. |
| After a fix | "Corrected on [date]: the page numbers were wrong." |
| After a withdrawal | "Withdrawn on [date]: the pages did not match the verse." |
| To a person under review | "Three people raised questions about your references. Here is what they said. Nothing has been decided. You have 14 days to answer, and can ask for more." |

- **Say "checked", never "authentic" or "approved".** A right page can repeat an invented report: Ibn al-Salah [faults some commentators](https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%A7%D9%84%D8%B5%D9%84%D8%A7%D8%AD/%D8%A7%D9%84%D9%86%D9%88%D8%B9_%D8%A7%D9%84%D8%AD%D8%A7%D8%AF%D9%8A_%D9%88%D8%A7%D9%84%D8%B9%D8%B4%D8%B1%D9%88%D9%86) for exactly that.
- **No hadith grades** for people or references: no *sahih* (sound), *da'if* (weak) or *thiqa* (reliable). They are scholars' verdicts, and the app has not earned them.
- **"Isnad" appears once, on the About page,** if a scholar agrees: "inspired by the care of the isnad; not a hadith grading".

## What is stored, and for how long?

| What | How long | Who can see it |
|---|---|---|
| A reference, its checks and changes | As long as the reference is offered, and after a withdrawal as a record | Admins; readers see their part |
| Vouches, admission, standing | While the person contributes, then as below | Admins; the person sees their own |
| Credential result | Same. No copies of documents | Admins; the person |
| A report with no reason | 90 days | Admins |
| A report found wrong | 12 months, marked as found wrong | Admins; the person sees what it said |
| A confirmed finding about a person | 24 months after they leave | Admins; the person |

- **No public ledger, and nothing that can never be deleted.** In 2019 attackers [flooded a system that could not delete](https://gist.github.com/rjhansen/67ab921ffb4084c865b3618d6955275f).
- **A vouch or a report can reveal someone's religion.** European law gives that [extra protection](https://gdpr-info.eu/art-9-gdpr/), asks that data be [kept no longer than needed](https://gdpr-info.eu/art-5-gdpr/), and has rules on [telling the person](https://gdpr-info.eu/art-14-gdpr/). Which law applies is for a lawyer.
- **After someone leaves,** their name can come off what readers see. The internal chain keeps it for as long as the law allows.

## Which numbers does this use?

Every number is **our own choice and a setting**. None comes from the tradition or from a study.

| Setting | Start with | What would change it | Where it comes from |
|---|---|---|---|
| Vouches that open an application | 1 | Poor applications | Our own choice; a setting |
| People who check before readers see it | 1, besides the giver | Errors that slip through | Our own choice; a setting |
| Checked references before someone can be trusted | 10 | Trusted people making errors | Our own choice; a setting |
| Separate, explained reports that open a review | 3 sources, on different references, in 12 months | A group too small to have 3 separate sources | Our own choice; a setting |
| Confirmed serious errors that open a review | 3 in 12 months | A very active contributor: use a share of their work instead | Our own choice; a setting |
| Time for an admin to decide on a hold | 3 days | | Our own choice; a setting |
| Time to answer | 14 days | Illness, travel, language | Our own choice; a setting |
| Time to appeal | 30 days | | Our own choice; a setting |
| People who agree to end a role | 2 | | Our own choice; a setting |
| References sampled after careless errors | 20, or all if fewer | | Our own choice; a setting |
| Credentials looked at again | Every 24 months | | Our own choice; a setting |
| Keeping reports | 90 days, 12 months, 24 months, as above | A lawyer's answer | Our own choice; a setting |
| Trusted, unlinked people before the starting rule ends | 3 | | Our own choice; a setting |

**With under ten contributors, three separate sources may not exist.** Then the "three confirmed errors" line and the "one report with proof" line do the work.

## What must a person check?

| Who | What to confirm |
|---|---|
| **A qualified scholar of hadith** | Is "isnad" fitting for page references, even once on an About page? |
| | Does the allowance for criticising narrators reach private reports about living contributors, and within what limits? |
| | Are Ibn al-Salah and Ibn Hajar described fairly here, against printed editions? Above all on unexplained criticism, where they differ |
| | Is the disagreement over the repentant liar (Ahmad ibn Hanbal and al-Suyuti on one side, al-Nawawi on the other) described fairly? |
| | Does any of that bear on an invented page reference? |
| | What makes an ijazah acceptable, and for which subjects? |
| | How should a commentary known to hold weak or invented reports be marked? |
| | The manuals used are Sunni. What must change if Shi'i works or contributors are included? |
| **A lawyer** | Which countries' laws apply, and on what basis may reports about people be kept? |
| | Does a vouch or report count as data about religion? |
| | What may a person see about who reported them? |
| | How long may each kind of record be kept, and what must go when someone asks? |
| | Is the wording for withdrawals and removals safe? Who is liable for what an admin writes? |
| | What must contributors agree to on joining, and may anyone under 18 join? |

## What should be built first?

1. The starting rule, the record with every reference, and the check by a second person.
2. What readers see, with the report button.
3. Vouching and admission, done by hand by an admin, with the record kept.
4. The automatic review. It is needed once there are enough contributors for three separate sources.

## Open questions, and what would answer each

### ① Who is the second person for large decisions? · **open**

**This holds up the launch.** Checking the first references, the first second yes, ending a role and hearing an appeal all need someone besides the first admin. An appeal against both needs a third. **Answer:** the owner names a second admin or an outside adviser, and says who hears an appeal against both. Backlog: `contributor-second-decider`.

### ② Can someone who invented a reference ever return? · **open**

Never; after a set time, starting as new; or case by case. **Recommended:** the role ends, and one request to return may be heard after two years. **Answer:** the scholar's view, then the owner's choice. Backlog: `contributor-return-after-invention`.

### ③ Do contributors' names show to readers? · **open**

The owner wants every contribution linked to a person. The record always does that. Showing the name is a separate step. **Recommended:** shown if the person agrees, and otherwise "a contributor known to Hifth". **Answer:** the owner's choice, after the lawyer's. Backlog: `contributor-names-shown`.

### ④ Does the word "isnad" appear at all? · **open**

**Recommended:** once, on the About page. **Answer:** a hadith scholar's yes or no. Backlog: `isnad-word-on-about-page`.

### ⑤ What is lawful to keep about a person, and for how long? · **open**

The times above are guesses. **Answer:** a lawyer's reading of the storage table, before the first real report is stored. Backlog: `contributor-records-lawful`.

### ⑥ Is three the right number of separate reports? · **open**

It is a guess. **Answer:** try it on made-up cases with the first contributors, then look again after six months of use. Backlog: `contributor-report-threshold`.

### ⑦ Do commentaries known to hold weak reports carry a note? · **open**

The line under every reference says the app does not judge the book. That may not be enough for some books. **Answer:** a scholar's advice on wording, and on who would decide which books. Backlog: `note-on-weak-reports-in-commentaries`.

## What is this not settling?

- Which scholars are invited first, and which books.
- Whether a book's interpretation is right, or whether a report in it is authentic.
- How contributors sign in, and what the site looks like.
- Payment or public thanks for contributors.
- Any religious question. Those are on the scholar's list.
