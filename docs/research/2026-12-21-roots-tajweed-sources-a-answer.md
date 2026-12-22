# Research A: books, annotation and a shaykh, for the root panel and the tajweed colours

> **Raw research record, researcher A, 2026-12-21. Not legal advice.** One of two researchers who answered the same questions without seeing each other's work. A checker then reopened the sources: **the checked answer is [the consolidated page](2026-12-21-roots-tajweed-sources-consolidated.md), and where the two differ, that page holds.** This file is kept unchanged below this note, as the record it was built from.
>
> Known to be wrong or unproven here, per the checker:
> - The 2005 Lebanese ruling. The founder's memoir, read by the checker, says it voided a rival publisher's patent, not Dar al-Ma'rifah's. No court text was opened by anyone.
> - The patent details rest on the publisher's and its founder's own words. No patent-office record was found.
> - QUL's word-root file: its page does state a licence ("GNU GPL + Corpus terms") and names the Quranic Arabic Corpus as the origin.
> - "MASAQ's annotations include the root": the MASAQ version 5 file this project holds has no root column. Our roots are proposed by Camel Morph.
> - Every line marked S (search snippet) or B (background knowledge), and every "my reading" or "my estimate", is unverified.

Marks: **F** = I opened the page and read it. **S** = search snippet only. **B** = my background knowledge, not checked. Sources and wording are in [the findings file](2026-12-21-roots-tajweed-sources-a-findings.md).

## The short answer

- **No book you can buy gives the right to turn it into app data.** A book is the reference a scholar checks against. The data must come from an open licence, a written permission, or our own work.
- **Roots:** keep building our own table. Buy Abd al-Baqi's concordance as the checking reference.
- **Tajweed:** compute our own from the Madinah text's marks, and have a qualified reciter check it. Send the permission email as well.

## Q1. Books and data sets

### Roots

| Source | What it holds | Machine-readable | Rights |
|---|---|---|---|
| **المعجم المفهرس لألفاظ القرآن الكريم**, al-Mu'jam al-Mufahras, M. F. Abd al-Baqi (d. 1968), Cairo 1945; reprints by Dar al-Hadith | Words traced to roots, each with its verses (S). Most particles left out (B). | Not found | Egypt: life plus 50 years (S), so likely free there since 2019; may still be protected in the US (my reading). |
| **المعجم المفهرس الشامل**, A. Jalghum, Tafsir Center | Every word including particles; 1,458 pages (S) | Not found | Recent; copyrighted |
| **معجم ألفاظ القرآن الكريم**, Cairo Arabic Language Academy, 1989 | Word meanings (S); root order (B) | Not found | Copyrighted |
| **المفردات في غريب القرآن**, al-Raghib al-Isfahani (d. about 1108) | Meanings by root; not every occurrence (B) | Text copies online (B) | Old text free; modern editions claim rights |
| **المعجم الاشتقاقي المؤصل**, M. H. Jabal (d. 2015), Maktabat al-Adab | About 1,700 Qur'anic roots with core meanings (S) | Not found | Copyrighted |
| **الجدول في إعراب القرآن وصرفه**, Mahmud Safi, Dar al-Rashid | Grammar and word form of each word (S) | Text on Shamela (S) | Copyrighted |
| Fluegel, *Concordantiae Corani Arabicae*, 1842 | By root (S) | Scan only | Public domain (S). Old verse numbering; poor fit. |
| MASAQ v5 (University of Jordan) | Annotations include the root (F) | Yes | Deposit says CC BY 4.0 (F); authors' paper says 3.0 (F) |
| Camel Morph MSA (NYU Abu Dhabi) | General Arabic word analyser | Yes | CC BY 4.0 data, MIT code (F) |
| QuranMorph (Birzeit) | Dictionary form and word class; no roots (F) | Yes | No licence named (F) |
| Tarteel QUL "word root" | Root per word (F) | Yes | Source and licence not shown (F) |
| Zekr root list | The Quranic Arabic Corpus imported its roots from it (F) | Yes | GPL (S) |
| Tanzil roots | Credited to a Qom research centre (F). Link to Zekr's list unverified. | Yes | Not found |

### Tajweed

| Source | What it holds | Machine-readable | Rights |
|---|---|---|---|
| **مصحف التجويد**, Mushaf al-Tajwid, Dar al-Ma'rifah, Damascus (Subhi Taha) | Every letter coloured: red shades, green, blue, grey; "28 rules" (F) | Print only | Publisher claims a patent since 1994 and all rights (F). Syrian patent 4474 of 31 May 1994, and a 2005 Lebanese ruling voiding it, both per the founder's memoir (S). |
| **التجويد المصور**, Ayman Suwayd, Dar al-Ghawthani | Teaching book with diagrams (S); not letter by letter | No | Copyrighted |
| **تحفة الأطفال** (al-Jamzuri), **المقدمة الجزرية** (Ibn al-Jazari) | The rules, as teaching poems | Yes | Free by age |
| quran-tajweed (Collin Fair) | Rule spans computed by decision trees (F) | Yes | Data CC BY 4.0; code unlicensed; unmaintained; no checking described (F) |
| Quran Foundation API | Tajweed text | Yes | Revocable; no build-time bundling; one-week cache (F) |
| alquran.cloud | 14 colour classes (F) | Yes | No licence stated (F) |
| quranic-phonemizer | Code that computes the rules for Hafs (F) | Yes | MIT; relies on QUL's text, licence unstated (F) |
| Tanzil text | The text the offsets sit on | Yes | CC BY 3.0, unchanged copies only (F) |
| King Fahd Complex text and fonts | The Madinah text | Yes | Terms conflict: "free for software" against "written approval" (S; its page gave a 404) |

**Where to buy:** the Arabic books are sold by Islamic booksellers; Dar al-Ma'rifah sells through easyquranstore.com. I did not check prices.

**Does buying a copy give rights?** No source says so. US copyright excludes "any idea, procedure, process, system, method of operation" (F). So the rules are free, and a printed page is not. A 1994 patent would normally have run out (my reading). IslamQA calls the colour method the publisher's right and says to get permission, with one exception: a free phone edition where the publisher has none (F). None of this is legal advice.

## Q2. Annotation

**Roots. What a qualified person confirms:**
1. The root of each of the 1,600 unsettled words, with the book and page relied on.
2. Words with two defensible roots: record both, pick which to show.
3. Names and borrowed words: root or "none".
4. A random sample of words the sources agreed on.

**What projects report:**
- The Quranic Arabic Corpus: two annotators in turn, then public corrections approved by a linguist. Its roots were imported, not annotated (F).
- MASAQ: postgraduate grammarians with a custom tool. The authors warn that grammar "is tied to the interpretation of meaning" (F).
- QuranMorph: three linguists, about 400 hours (F).
- None reports an agreement score (F). We can do better: two reviewers, a third to settle, a published score.

**Where scholars differ:** *shaytan* has two proposed roots (S). *Ism* and *mala'ikah* are further cases (B).

**Tajweed. Can it be computed?** Two open projects do it from the text's marks (F). Neither reports accuracy or a reciter's check (F). So treat computed output as a draft until checked.

**What a qualified reciter confirms:**
1. The rule list and each rule's name.
2. Which path of Hafs we follow, and so each madd's length.
3. The special words no general rule covers.
4. A sample of every rule, then a full page-by-page read.
5. The colour key.

**Where they differ:** by reading and path, and by print. Indonesian publishers' colours differed until the ministry set a guideline in 2011 (F). Dar al-Ma'rifah colours by duration; open data sets colour by rule name (F).

## Q3. Asking a shaykh

**What others say publicly:**
- Dar al-Ma'rifah shows an al-Azhar approval and letters from named Syrian reciters. One says it does not replace a teacher (F).
- Tanzil names twelve people who checked its text (F).
- The King Fahd Complex has a scholarly committee and reviews digital copies (F).
- Quran Foundation says "our scholarly team reviews our content" (F).
- For Tarteel and quran-tajweed I found no named reviewer.

**Questions to bring:**
1. Which book should be our reference for roots, and which for tajweed?
2. When two roots are defensible, what should a hafiz see?
3. Is colouring by rule acceptable to you? Which rules must be shown, and which must not?
4. Which path of Hafs and which madd lengths should be the default?
5. What must the app say so no one treats it as a replacement for a teacher?
6. Will you review a sample, and may we name you? What wording would you sign?
7. For revision: what do huffaz get wrong most, and how do you test them?
8. What would make you refuse to recommend this app?

## Recommendations

**Roots: our own table, checked against Abd al-Baqi.**
- Cost (my estimate): books under $200; 40 to 60 hours of reviewer time.
- Commits us to: credit lines for MASAQ, Camel Morph and Tanzil; a per-word note of who decided and from which book; one email to MASAQ's authors about 3.0 versus 4.0.

**Tajweed: our own rule engine, checked by a reciter.**
- Build our own, not adopt quranic-phonemizer: its text source has no stated licence, and our offsets must match our own page text. Use it and quran-tajweed only to compare against.
- Send the drafted email now. It costs nothing. But the README says the data "was built using information from ... the Dar al-Maarifah tajweed masaahif" (F). So a yes from Collin Fair may not settle the publisher's claim.
- Do not copy the Dar al-Ma'rifah colours or pages.
- Cost (my estimate): one to three weeks of building; 20 to 40 hours of a reciter's time.
- Commits us to: a named path of Hafs, a named reference book, our own colour key, a public checker.
