# Powering the "same root" panel and the tajweed colours (researcher B)

> **Raw research record, researcher B, 2026-12-21. Not legal advice.** One of two researchers who answered the same questions without seeing each other's work. A checker then reopened the sources: **the checked answer is [the consolidated page](2026-12-21-roots-tajweed-sources-consolidated.md), and where the two differ, that page holds.** This file is kept unchanged below this note, as the record it was built from.
>
> Known to be wrong or unproven here, per the checker:
> - "No patent number could be found": the founder's memoir gives two Syrian patent numbers. They remain the founder's account only; no patent-office record was found.
> - Mushaf-Learning's tajweed data: its README says the annotations come from quran-tajweed, so it is the same data with the same open question.
> - MASAQ's roots: the MASAQ version 5 file this project holds has no root column. Our roots are proposed by Camel Morph.
> - Every line marked S (search result only) or M (from memory) is unverified, and so are the concordances' coverage and rights.

Every source, and whether I opened it, is in [the findings file](2026-12-21-roots-tajweed-sources-b-findings.md). "F" = I opened the page. "S" = search result only. "M" = from memory, not checked.

## Short answer

- **No book can be bought to power either feature.** No source says a purchased copy gives a right to build app data from it. No book exists as licensed, machine-readable data.
- **Books are the ruler a scholar checks against.**
- **A mismatch to settle:** MASAQ's download page says "CC BY 4.0"; its paper says "Attribution 3.0" (F).

## Q1. Books and data sets

| Item | What it holds | Machine-readable? | Rights | Use for us |
|---|---|---|---|---|
| **Abd al-Baqi**, al-Mu'jam al-Mufahras (المعجم المفهرس لألفاظ القرآن الكريم), Cairo 1945; Dar al-Hadith reprints | By root (M). Nouns and verbs with their verses; no particles or pronouns (S) | Not found | Author died 1968 (S). Egypt: life plus 50 years (S), so likely free there since 2019 (my sum). US: not established | Main ruler for roots |
| **Amayra and al-Sayyid**, Mu'jam al-Adawat wa al-Dama'ir (معجم الأدوات والضمائر), al-Risalah 1986 | The particles and pronouns left out above (S) | Not found | In copyright | Ruler for the gap |
| **Jalghum**, al-Mu'jam al-Mufahras al-Shamil (المعجم المفهرس الشامل), Tafsir Center, 2 vols | Abd al-Baqi corrected, plus particles and pronouns (S) | Not found | In copyright | Best single modern ruler |
| **Flügel**, Concordantiae Corani (نجوم الفرقان), 1842 | By root; old verse numbers (S) | Scan only | Public domain (S) | Free fallback |
| **al-Raghib**, al-Mufradat (المفردات في غريب القرآن), Dar al-Qalam | By root, meanings (S) | On Shamela (S) | Old text free; modern edition not | Settle disputed roots |
| **Jabal**, al-Mu'jam al-Ishtiqaqi al-Mu'assal (المعجم الاشتقاقي المؤصل), Maktabat al-Adab 2010 | About 1,700 Qur'an roots, each with a core meaning (S) | Not found | In copyright | Settle disputed roots |
| **Lane's Lexicon** | Root dictionary; the Quranic Arabic Corpus team checked roots against it (F) | Scans | Public domain by age (M) | Settle disputed roots |
| **MASAQ v5** | Every word; paper says roots are included (F) | Yes | CC BY 4.0 on record, 3.0 in paper (F) | Base of our table |
| **Camel Morph MSA** | Modern Arabic word analyser, not a Qur'an list (F) | Yes | Data CC BY 4.0 (F) | Second vote |
| **QUL word-root file** | Root per word | Yes | "GNU GPL + Corpus terms" (F) | Same problem as before |
| **Tanzil** | Text only | Yes | Copy unchanged, credit, link (F) | Text base |
| **King Fahd Complex** | Text and fonts. No roots or tajweed spans found | Yes | Font: no copying or change without written approval (S) | Not a source for either feature |
| **Dar al-Ma'rifah Tajweed Mushaf** (مصحف التجويد), Subhi Taha | The only book that colours every letter | No licensed data found | "Patented in 1994", "All Rights Reserved" (F, publisher's site). No number or country found | Do not copy pages or colours. A shaykh may read it beside ours |
| **Suwayd**, al-Tajwid al-Musawwar (التجويد المصور) | Teaches the rules with drawings (S) | No | In copyright | Shaykh's reference |
| **Tuhfat al-Atfal, al-Jazariyyah** | The rules, as poems (M) | Yes | Public domain by age | Source of our own rules |
| **quran-tajweed** (Collin Fair) | Hafs letter spans, made by a program; no review described; unmaintained (F) | Yes | CC BY 4.0 (F) | Ruler; ship only with permission |
| **QUL tajweed scripts** (four entries) | Text with tajweed marks (F) | Yes | List page shows no source or licence (F) | Not usable until terms are known |
| **Quran Foundation API** | Tajweed-marked text | Live only | No bundling, one-week cache, revocable (F) | Cannot ship offline |

Not useful for roots: Bahjat Salih's 12-volume grammar and QuranMorph hold no roots (F). Not verified: the Cairo Academy's Mu'jam Alfaz al-Qur'an (معجم ألفاظ القرآن الكريم) (M). Untrusted lead: Mushaf-Learning/quran-tajweed, "MIT", no method stated (F).

## Q2. What must a qualified person mark?

**Roots.** For each of the 1,600 unsettled words, record: the root chosen, any other defensible root, the book and entry relied on, who decided, and the date. Decide once: what to do with words that have no root (particles, pronouns, foreign names), and whether a two-root word shows under both.

How others checked:
- **Quranic Arabic Corpus paper (F):** a program first, then a first correction by hand, then about 100 volunteers, then a few expert supervisors with a veto. No agreement score; they measured against books. In a dispute each side cites a book, and the reference book wins. Accuracy rose from 77% to 98.7% in a year.
- **MASAQ (F):** postgraduates in Arabic grammar. Where scholars differ, "the simplistic interpretation is favored". No agreement score.

Where scholars differ (M; confirm with the shaykh): ism, insan, nabiyy, shaytan, mala'ikah and dhurriyyah each have two argued roots.

**Tajweed.** One team wrote the rules as a program and matched quran-tajweed at 94%, with six rules matching exactly (F). That is two programs agreeing. I found no project where a qualified reciter checked letter-by-letter marks across the Qur'an. The misses were a short list of exception words. So the person confirms:
1. The rule list and names.
2. The exception places, such as the four required pauses of Hafs (F).
3. The route: pauses and madd lengths differ by route within Hafs (F).
4. Stopping: colours assume the reader continues. Decide what verse ends show.
5. A sample of pages, letter by letter.

Colour schemes differ (F): Dar al-Ma'rifah colours heavy letters; quran-tajweed does not, and splits idgham into five kinds.

## Q3. Asking a shaykh

What projects say in public:
- Quran Foundation names one Resident Scholar who oversees content (F). No process is described.
- QUL names no reviewer and tells users to "consult qualified scholars" (F).
- Dar al-Ma'rifah cites Azhar approval and named senior reciters. One adds that colours do not replace learning from a teacher (F).
- Azhar checks a printed mushaf in two stages with three checks (text, spelling, marks), then gives a permit (F). I found no such process for apps.
- I found no app that publishes a named, dated sign-off of its tajweed or root data.

Questions to bring:

*Tajweed*
1. Which route of Hafs should the colours follow, and what should the app call it?
2. Which rules help a hafiz who is revising, and which only add noise?
3. Should colours show continuing recitation only? What about verse ends?
4. Here is our list of exception places. What is missing?
5. Is our own colour set acceptable?
6. Will you read these 20 sample pages and mark every error?

*Roots*
7. For a two-root word, do we show both families or one? Which book settles it?
8. Should names of Allah, prophets' names and particles appear in the panel?
9. Does "same root" wrongly suggest a shared meaning?

*The app*
10. What does a hafiz need most when revising that apps get wrong?
11. What wording keeps the app from looking like a replacement for a teacher?
12. May we name you, and what must you see before we say "reviewed by"?
13. How should readers report a suspected error, and who rules on it?

## Recommendations

**Roots: keep building our own table; buy books as the ruler.**
- Buy Jalghum (or Abd al-Baqi plus the particles supplement), al-Mufradat and Jabal. Under $300 (my estimate).
- Two people settle the 1,600 words separately. A third rules on splits. Each ruling cites a book. Check a random 500 other words against the concordance. About 60 to 100 hours of a qualified person (my estimate).
- Commits us to: credit lines for MASAQ and Camel Morph, a public decisions file, and an error-report route.
- First ask MASAQ's authors which licence applies, and whether their roots came from the Quranic Arabic Corpus (not established).

**Tajweed: compute our own, with our own colours; a shaykh signs the exceptions and a sample.**
- Send the drafted permission email anyway. It is free. Note that quran-tajweed names the Dar al-Ma'rifah prints as a source (F), so its author's permission does not settle any claim by that publisher.
- Write our rules from the classical texts. Use quran-tajweed only as a ruler. One to three weeks of building plus 10 to 20 shaykh hours (my estimate).
- Commits us to: Hafs by one named route, a stated policy on stopping, and never copying Dar al-Ma'rifah's pages or palette.
