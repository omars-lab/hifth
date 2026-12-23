# What do we ask the two rights holders, so Hifth can go on the App Store?

*Drafted 2026-11-15 for the owner to send; nothing here has been sent. It is step ③ and ④ of the
[launch page](app-store-launch.md), and draws on the [licence brief](testflight-licence-brief.md)
and the [source register](../../SOURCES.md). Written by someone who is not a lawyer.*

*Updated 2026-12-22: the store release no longer waits on these emails. Since the owner's choice of 2026-12-21 it goes out without the "same root" panel and the tajweed colours, and the store build carries neither source's data. A yes is what would let that data into a store build later.*

*Updated 2026-12-23: the owner chose to keep this page on the public design site. The drafts
have been public in the project's repository since 2026-11-15, so the page shows nothing new.
Addresses, filled-in emails, send state and replies stay off it.*

## The short version

- **What:** four emails. The first two go to the rights holders whose licence clashes with Apple's store terms; the other two ask a question and hold nothing up.
- **What you do:** read each draft, fill in the parts in [square brackets], and send it from your
  own address. About ten minutes each.
- **What happens next:** a written yes goes into the repository beside its source, and that
  source's data may then go into a store build. If one says no, or there is no answer by the date
  you set, that source's feature stays out of the store build, as it is today.

| Email | To | What we ask for |
|---|---|---|
| 1 | Kais Dukes, author of the Quranic Arabic Corpus | An added permission under the GPL to ship data built from the corpus in a store app |
| 2 | Collin Fair, author of quran-tajweed | Permission to ship the tajweed colour data in a store app despite Apple's copy protection |
| 3 | Quran.com, run by Quran Foundation | Written consent to play its recitation files verse by verse in the store app, or which route they would rather we take (added 2026-11-17, launch item ⑥) |
| 4 | The authors of MASAQ, the open grammar our own root table is built with | Which licence covers the version 5 file we hold (added 2026-12-21) |

Email 3 does not hold up the upload: the store build leaves the recitation out until it is
answered. It only decides whether store readers can listen along later.

## Where to send each one

The source register names each author, but not an email address. These are the places to find
one. Check them before sending; I did not look up anyone's personal address.

- **Kais Dukes:** the contact or feedback link on corpus.quran.com. The corpus came from the
  University of Leeds, but the licence names him as the copyright holder, so it is his permission
  that counts.
- **Collin Fair:** the contact on his GitHub profile (github.com/cpfair), or an issue on the
  quran-tajweed repository if no address is listed. An issue is public, so email is better if
  there is one.
- **Quran.com:** the contact address in Quran.com's terms of use, or the developer contact on
  Quran Foundation's API site. Their terms ask for written consent, so a reply by email is what
  we need.

## Email 1: the Quranic Arabic Corpus

**Subject:** Permission to use the Quranic Arabic Corpus in a free Qur'an revision app on Apple's App Store

> Assalamu alaykum Dr Dukes,
>
> My name is [your name]. I build Hifth, an app that helps people who have memorised the Qur'an
> revise it. It shows the pages of the Madinah mus'haf and points out verses that are easy to
> confuse with each other. One of its features shows which words on a page share a root, and that
> feature is built from your Quranic Arabic Corpus (morphology version 0.4).
>
> **How we use it today.** We keep your file exactly as it came, never edited. When we build the
> app, we read the root and lemma tags from it and save a small table of which words share a
> root. The app carries that table, not your file, and shows no Qur'an text from it. Every page
> that uses it credits the corpus, links to corpus.quran.com, and repeats your licence notice. Our
> own code is public under the GPL, version 3 or later.
>
> **What we would like to do.** Offer the app on Apple's App Store for iPad, iPhone and Mac.
> [It is free / It is free, with optional paid extras later. Choose one before sending.]
>
> **Why we are asking.** Apple's store terms add conditions the GPL does not allow a distributor to
> add, such as limits on how many devices a copy may run on, and copy protection. Other GPL
> projects on the store solve this by having the copyright holder grant an added permission, which
> section 7 of the GPL allows. Only you can grant it for the corpus.
>
> **What we are asking for.** Your written permission to distribute data derived from the
> Quranic Arabic Corpus inside Hifth through Apple's App Store, under Apple's standard terms. A
> reply to this email saying so is enough. If you would prefer narrower wording, for example only
> for Hifth, only for the root table, or only while the app stays free, that would still help us.
>
> **What stays the same either way.** The credit, the link to corpus.quran.com, and your licence
> notice stay on every page that uses the data, and on a citations page listing every source the
> app uses. The data stays unchanged, and our code stays public.
>
> If the answer is no, we will leave the root feature out of the store version, and nothing
> changes on our website.
>
> JazakAllahu khayran for the corpus. It has been a pleasure to build on.
>
> [your name]
> [a web address for Hifth, for example https://hifth.app]

## Email 2: quran-tajweed

**Subject:** Permission to use quran-tajweed in a Qur'an revision app on Apple's App Store

> Assalamu alaykum Collin,
>
> My name is [your name]. I build Hifth, an app that helps people who have memorised the Qur'an
> revise it on the pages of the Madinah mus'haf. It colours the tajweed rules on each page, and
> those colours come from your quran-tajweed data.
>
> **How we use it today.** We keep your files unchanged in our repository, at a fixed commit, and
> build the colour layer from them. Every page that shows the colours credits quran-tajweed, links
> to your repository, and says the data is under CC BY 4.0. Our own code is public.
>
> **What we would like to do.** Offer the app on Apple's App Store for iPad, iPhone and Mac.
> [It is free / It is free, with optional paid extras later. Choose one before sending.]
>
> **Why we are asking.** CC BY 4.0 says the material may not be shipped with technical measures
> that stop people doing what the licence allows. Apple wraps every store app in its own copy
> protection, which may count as such a measure. We would rather ask than guess.
>
> **What we are asking for.** Your written permission to ship the quran-tajweed data inside Hifth
> through Apple's App Store, even though Apple's copy protection applies to the app. A reply to
> this email saying so is enough. Your data stays freely available from your repository, and
> anyone can still get it there under CC BY 4.0.
>
> **What stays the same either way.** The credit, the link and the licence name stay on every
> page that uses the colours, and on a citations page listing every source.
>
> If the answer is no, we will leave the colours out of the store version, and the website keeps
> them as today.
>
> Thank you for making the data open. It has saved a great deal of work.
>
> [your name]
> [a web address for Hifth, for example https://hifth.app]

## Email 3: the recitation from Quran.com

**Subject:** Permission to play Quran.com's verse-by-verse recitation in a free Qur'an revision app

> Assalamu alaykum,
>
> My name is [your name]. I build Hifth, an app that helps people who have memorised the Qur'an
> revise it on the pages of the Madinah mus'haf. On our website, a reader can play a verse, or
> play from one verse to another, and the sound is Minshawi's murattal recitation, fetched verse
> by verse from verses.quran.com. Each verse is fetched when the reader plays it, or a moment
> before so there is no pause. We keep no copy on our side, and every page that plays it credits
> Quran.com and links to it.
>
> **What we would like to do.** Offer the app on Apple's App Store for iPad, iPhone and Mac,
> with the same recitation. [It is free / It is free, with optional paid extras later. Choose
> one before sending.]
>
> **Why we are asking.** Your terms allow personal, non-commercial use, and ask for written
> consent for other public display. A store app is public, so we have left the recitation out of
> the store version until we hear from you.
>
> **What we are asking for.** One of these, whichever you prefer:
>
> 1. Your written consent to play the recitation from verses.quran.com inside Hifth, as the
>    website does today, with the credit and link kept; or
> 2. Your advice on the route you would rather we take, for example registering for Quran
>    Foundation's developer access and fetching the audio through it. We are happy to do that,
>    and to use the credit wording your developer terms give.
>
> We also understand the recordings themselves may belong to others. If you know who we should
> ask about Minshawi's recording, that would help us too.
>
> If the answer is no, the store version stays without recitation, and we will look again at our
> website.
>
> JazakAllahu khayran for Quran.com. It has been a great help to us and to many others.
>
> [your name]
> [a web address for Hifth, for example https://hifth.app]

## Email 4: MASAQ

*Added 2026-12-21. It holds up nothing in the first store release: the "same root" panel is off in every build. It matters before the panel comes back, because our own root table uses MASAQ to split each word into its pieces. What was found, with links: [the research](../research/2026-12-21-roots-tajweed-sources-consolidated.md).*

**Where to send it:** the corresponding author named on the data set's page and in its paper. I did not look up anyone's personal address.

> Subject: Which licence covers MASAQ version 5?
>
> Assalamu alaykum,
>
> Thank you for MASAQ. I am building Hifth, a free app that helps people who have memorised the Qur'an revise it. I use MASAQ's division of each word into its parts, with credit to you, to help build a table of word roots. The roots themselves come from another open source and from a human reviewer.
>
> I downloaded version 5 from Mendeley Data in [month, year], where it is labelled CC BY 4.0. I have since seen that version 6 is labelled CC BY-NC 3.0, and that your papers describe the release as CC BY 3.0. I want to follow your wishes exactly, so may I ask:
>
> 1. Which licence do you intend for the version 5 file?
> 2. May the app, which is [free and carries no advertising], use it and be offered on Apple's App Store and on the web, with the credit you ask for?
> 3. Was any part of MASAQ taken from, or checked against, the Quranic Arabic Corpus? I ask because that corpus has terms of its own that I must also respect.
> 4. How would you like to be credited?
>
> If the answer to 2 is no, I will stop using MASAQ and tell you so.
>
> Jazakum Allahu khayran,
> [your name]

**What each answer changes:** a yes is saved beside the source and the table goes on as it is. A no means the split of each word must come from somewhere else before the panel returns, which is a real piece of work. An answer to 3 that names the corpus goes to whoever reads the licences for us.

## Before you send: three things to choose

1. **Free, or free with paid extras later?** Pick one line in each email. Asking for the wider
   one now saves a second email later, but it may make a yes less likely.
2. **Your name and a web address.** hifth.app is live since December 2026, so use it.
3. **The date we stop waiting.** I suggest four weeks after you send. After that we follow the
   fallback below.

## What do we do with each reply?

```mermaid
flowchart TD
  send["You send an email"] --> wait{"A reply by the date you set?"}
  wait -- "yes, written" --> keep["Save the reply beside its source<br/>in the source register"]
  keep --> back["That source's data may go into a store build"]
  wait -- "no, or no reply" --> out["That source's feature stays out of the store build,<br/>as it is today"]
```

- **A yes:** save the reply's words, the date and who sent it in the source register, under that
  source. A summary is not enough; keep the words.
- **A no, or no reply by the date:** that source's feature stays out of the store build, as it is
  since 2026-12-21: the "same root" panel for email 1, the tajweed colours for email 2. Another fallback is to fetch that
  data from hifth.app after install, so it is not inside the app Apple protects. Whether that is
  enough is its own question, and should be asked before it is built.
- **A question back:** answer it plainly. If it needs a decision from you, it goes on your list.

## Open questions, and what would answer each

### ① One table on this laptop that shows each email and whether it was sent · **blocked**

Asked by the owner on 2026-12-22. Nothing is built yet.

```mermaid
flowchart LR
  D["The drafts on this page<br/>(blanks, no address)"] --> J
  A["An addresses file<br/>on this Mac only"] --> J["One job file<br/>on this Mac only"]
  J --> O["The mail helper's Outbox page<br/>(this Mac only)"]
  O --> S["You open the email, read it,<br/>and press Send yourself"]
  S --> T["The table shows: not sent,<br/>opened, sent, marked sent"]
```

- **Who builds it.** The mail helper is a private tool on this Mac (a panel in the mailbox, a
  small local server, a list of jobs). Another session owns it. Hifth supplies its list of four
  emails.
- **What it waits on.** One pick that is the owner's: how to send from iCloud Mail. A script
  inside iCloud Mail's own page may break Apple's terms for that service, so the other ways are
  to send from Yahoo with the helper as it is, or an Outbox page whose links open the Mac's Mail
  app with the email filled in. The helper's session is asking this; it is on the waiting list.
- **Nothing sends by itself.** The helper fills a draft. The owner presses Send. The table only
  records what it saw, and the owner's own mark is the record.

**What never enters this repo or this site:** a recipient's address, a filled-in email, whether
an email was sent, and any reply. Those stay on this Mac. Since 2026-12-23 the check before each
commit refuses a real mail address in a file.

Backlog row `email-outbox-icloud`.

## What is this not asking?

- **The page pictures.** The King Fahd Complex's terms were read on 2026-11-17 (⑤ on the launch
  page, and the [terms research](../research/2026-11-17-store-terms.md)). What follows from them
  is its own question, ㊺, and may need a fourth email.
- **Tanzil's text inside the corpus file.** The app shows none of it, and we do not change the
  file.
- **The Study Quran's text.** It is never in a store build.
