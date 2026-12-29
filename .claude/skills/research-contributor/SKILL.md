---
name: research-contributor
description: Gather the public professional facts about one person who wants to contribute references to Hifth, or whom someone vouched for, and write a private brief an admin can decide from - what they say they studied, what public sources confirm, what nobody could confirm, and whom to ask. Use for "look into this contributor", "check this scholar's credentials", "is this ijazah real", "research the applicant", or before an admin answers an application on contribute.hifth.app. Not for finding new people to invite (find-contributors), for judging a reference (a second person opens the pages), or for anyone who is not a possible contributor.
---

# Researching one contributor

The brief helps an admin decide. It never decides, scores or ranks. The rules behind it are in
`docs/design/contributor-trust.md`, "Who reviews credentials?".

## Before you start

You need the person's name, their subject, and what they or their voucher said about their
training. If the person has not applied or been vouched for, ask why they are being looked up. If
the reason is a dispute or curiosity, stop.

## What to look for

Only what the person's work makes public:

- posts they hold or held, on the institution's own pages;
- degrees, on the institution's pages or in a library's thesis record;
- ijazahs, and the name of the teacher who gave each one;
- books, articles and editions, in library catalogues or on the publisher's page;
- the subject they teach or write on.

**Never collect:** home address, private phone or email, family, health, politics, photographs,
or what someone says about their beliefs or school of thought. If a page shows it, leave it out,
and do not mention that you saw it. School of thought is never a reason, for or against.

## Steps

1. **Settle who it is.** Many scholars share a name. Tie each source to this person by two facts,
   such as institution and subject. If you can't, say "may be another person of the same name".
2. **Go to the source itself.** A university's page about its own staff counts. A biography
   written by the person, or a page copied from one, repeats the claim: mark it "their own word".
3. **Leave a site that refuses automated reading.** Do not try again under another name. List it
   under "for a person to open".
4. **Find how to ask.** For each claim that matters, give the institution's or teacher's public
   contact page, found by you. Never use contact details the applicant gave: false reviewers
   have been set up that way.
5. **Draft the question** the admin could send to that contact. Never send it.
6. **Write the brief** to `private/contributors/<id>.md`. Git ignores that folder. Use the
   contributor's id from the site as the file name, or the application's id, not their name.

## The brief

```markdown
Looked up on <date>. Asked for by <admin>. Delete on <date + 90 days>, or once decided.

## What they say
- <claim>, from <their application / their voucher>

## What public sources show
| Claim | What the source says | Source | How sure |
|---|---|---|---|
| | | link, date read | confirmed by the institution / their own word / may be another person |

## Not confirmed
- <claim>: where I looked, and what I found or didn't

## Whom to ask
- <claim>: <institution or teacher>, <public contact page>, and the question to send

## Links to other contributors
- Same teacher, institute or employer as <id>, if a source shows it
```

"Not found" is not "false". Many good teachers have no web page, and no degree is not a bar.

## After

- Tell the admin in the chat what is confirmed, what isn't, and the one question worth asking
  first. Leave out any verdict on the person.
- The admin confirms with the source and records the result on the site, under "Record what I
  confirmed". The brief is not the record: delete it once they have decided.
- Never put the brief, or a line of it, in a commit, a pull request, an issue or a memory file.
