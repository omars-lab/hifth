---
name: find-contributors
description: Start from a gap in Hifth's references (a surah, a subject or a language with few or none) and suggest scholars, PhDs or teachers whose published work fits it, who among our trusted contributors might know them, and a draft invitation for the owner to send. Use for "who could help with surah Yusuf", "find scholars to invite", "we have nothing in Urdu", "suggest contributors", "who writes on this". Not for checking one named person's credentials (research-contributor), and it never contacts anyone.
---

# Finding people to invite

Hifth grows through people we trust: someone we know introduces someone they know. This skill
finds who to ask about. It opens no door by itself. The rules are in
`docs/design/contributor-trust.md`, "How does someone join?".

## Steps

1. **Name the gap.** Approved references are in `packages/etl/data/references/by-surah/`, one
   file per surah; a missing file is a surah with none. Say the gap in one line: "no Urdu
   work on any verse of surah 12". While the folder is empty, every surah is a gap, so ask
   which subject matters most.
2. **Look for the work first, then the person.** Search library catalogues, university
   repositories, journals and publishers for books, theses and articles on that surah or
   subject. The work is the reason to invite someone.
3. **Keep the list short:** five people at most. For each:
   - the work that fits, with its link;
   - the post they hold, from the institution's own page;
   - which trusted contributor might know them, and the public fact that suggests it (same
     department, same book, same conference). Say "might": a shared page is not a friendship.
4. **Keep the list wide.** Look in more than one country, language and institution, and for women
   as well as men. Never sort by school of thought or note anyone's. If all five come from one
   circle, say so: people in one circle can't check each other's work.
5. **Draft one message for each person the owner picks,** in plain words: who we are, the exact
   work of theirs that led us to them, what we ask (a reference: book, pages and one line of their
   own), that a second person checks every one, and that they choose whether their name is shown.
   Don't promise pay, or say that a scholar or institution backs Hifth.
6. **Write the list to** `private/contributors/ideas-<gap>.md`. Git ignores that folder. Delete it
   once the owner has chosen.

## Rules

- **Never send, post or fill in a form.** The owner sends, or asks a trusted contributor to.
- **Public professional facts only.** The "never collect" list in the research-contributor skill
  applies here too.
- **Leave a site that refuses automated reading.** Name it for a person to open.
- **No names in a commit, a pull request, an issue or a memory file.**
- Someone who says no is not asked again.
