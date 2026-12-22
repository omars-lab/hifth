# Findings (researcher B)

> **Raw research record, researcher B, 2026-12-21. Not legal advice.** One of two researchers who answered the same questions without seeing each other's work. A checker then reopened the sources: **the checked answer is [the consolidated page](2026-12-21-roots-tajweed-sources-consolidated.md), and where the two differ, that page holds.** This file is kept unchanged below this note, as the record it was built from.
>
> Known to be wrong or unproven here, per the checker:
> - "No patent number could be found": the founder's memoir gives two Syrian patent numbers. They remain the founder's account only; no patent-office record was found.
> - Mushaf-Learning's tajweed data: its README says the annotations come from quran-tajweed, so it is the same data with the same open question.
> - MASAQ's roots: the MASAQ version 5 file this project holds has no root column. Our roots are proposed by Camel Morph.
> - Every line marked S (search result only) or M (from memory) is unverified, and so are the concordances' coverage and rights.

Date of all fetches: 2026-12-21. Each entry: URL, fetched or snippet, what it says.

## Data sets: roots / morphology

### MASAQ v5 (Mendeley Data)
- URL: https://data.mendeley.com/datasets/9yvrzxktmr/5 — **fetched**
- Licence shown on the record: "CC BY 4.0". (A search summary claimed the Data in Brief paper says CC BY 3.0; I could not open the paper, see below. The v5 record itself says 4.0.)
- Says the data was "verified by expert linguists using traditional i'rab methodologies" and that "different sets of human experts in Morphology and in Syntax had to be recruited". No number of passes, no agreement figure on this page.
- Text base: Tanzil text (1924 Cairo edition tradition), Uthmani and simple spelling. 20 columns per row; column names not listed on the page; the page does not say whether there is a root column.
- Data in Brief paper: https://www.sciencedirect.com/science/article/pii/S2352340924011739 — **fetch failed (HTTP 403)**; seen only as a **snippet**.

## Data sets: tajweed

### quran-tajweed (Collin Fair)
- URL: https://github.com/cpfair/quran-tajweed — **fetched**
- Licence: data file "licensed under a Creative Commons Attribution 4.0 International License"; the underlying text file is under Tanzil's own terms.
- Hafs only. Offsets are Unicode code points in the Tanzil Uthmani text (a copy from about April 2017).
- Rules: ghunnah; idgham (with ghunnah, without, mutajanisayn, mutaqaribayn, shafawi); ikhfa and ikhfa shafawi; iqlab; madd (normal 2, 'arid/lin 2-4-6, muttasil 4-5, munfasil 4-5, lazim 6); qalqalah; hamzat al-wasl; lam shamsiyyah; silent letters.
- Method: computed by a program from decision trees (one start tree and one end tree per rule), which rely on the pronunciation marks in the Madani-style text. Reference sources named: ReciteQuran.com, "the Dar al-Maarifah tajweed masaahif", "and others".
- No accuracy figure and no described validation. "Not actively maintained"; author points to the Quran.com API instead. Annotations "do not always start or stop on letter boundaries".
- Nothing about stopping (waqf) cases or other riwayat.

### QUL (Tarteel) FAQ
- URL: https://qul.tarteel.ai/faq — **fetched**
- "The resources available on QUL vary in their copyright status." "Some are in the public domain, while others may be subject to specific licenses." Commercial use allowed "However, please review the licensing terms for each resource."
- "We encourage users to consult qualified scholars or conduct their own research before using resources from QUL."
- No scholar review board named.

### MASAQ Parser paper (Sawalha et al., CLRel workshop at COLING, January 2025)
- URL: https://aclanthology.org/2025.clrel-1.7.pdf — **fetched** (PDF saved by the fetch tool, read with pdftotext)
- Licence wording in the paper: "We released MASAQ under the Creative Commons Attribution 3.0 License". **This conflicts with the Mendeley v5 record, which shows CC BY 4.0.** Both are attribution-only licences; the record attached to the files is the one that governs the download, but the project should cite the version it downloaded and its record page.
- Annotators: "A team of Arabic native speakers proficient in i'rab ... holding postgraduate degrees in Arabic, with a focus on morphology or syntax." A custom annotation tool showed the verse and split words into parts.
- Disputes: "wherever there is difference of opinion on the grammatical function of an item or unit, the simplistic interpretation is favored."
- The annotation layer includes "morphological details (e.g., root, prefixes, suffixes and their types)". So the paper says roots are in the data.
- Counts: 131,930 entries; 77,408 Qur'an words.
- No inter-annotator agreement number. The paper admits some inconsistency in the annotations as a limit.
- Text: Tanzil, "adheres to the 1924 Cairo edition".

### QuranMorph (Akra, Hammouda, Jarrar; Birzeit / SinaLab; arXiv 2506.18148, June 2025)
- URL: https://arxiv.org/html/2506.18148v1 — **fetched**
- 77,429 tokens; "manually lemmatized and tagged with its part-of-speech by three expert linguists". A tool suggested a lemma and tag; the annotators confirmed or replaced it.
- Lemmas and part of speech only. **No roots mentioned.** No agreement figure. No dispute procedure described.
- It "adopted the segmentation and tokenization" of the Dukes and Habash 2010 corpus (that is the Quranic Arabic Corpus). So its word splitting is inherited from the GPL corpus; whether that carries the GPL is a question for the authors. Licence of the data set itself: paper says "open-source and publicly available" at https://sina.birzeit.edu/quran; the arXiv page header "CC BY 4.0" is the paper's licence. Data licence: **not established**.

### Camel Morph MSA (CAMeL Lab, NYU Abu Dhabi)
- URL: https://github.com/CAMeL-Lab/camel_morph — **fetched**
- "The data files accessed through the below links are licensed under a Creative Commons Attribution 4.0 International License." Code is MIT. The compiled MSA database file is in the repository; the source spreadsheets are "only accessible upon demand".
- It is a dictionary-style analyser for Modern Standard Arabic, not a per-word Qur'an table. The page does not say whether roots are in the database (the LREC 2024 paper is the place to check; I did not open it; a search summary said the paper PDF itself is marked CC BY-NC 4.0, which is the paper's licence, not the data's — **snippet**).

### Tanzil text licence
- URL: https://tanzil.net/docs/text_license — **fetched**
- "Permission is granted to copy and distribute verbatim copies of this text, but CHANGING IT IS NOT ALLOWED." Usable "in any website or application" if the source is named and a link to tanzil.net is given. This is a text licence only; Tanzil gives no roots and no tajweed spans.

### Quran Foundation (Quran.com) developer terms
- URL: https://api-docs.quran.foundation/legal/developer-terms/ — **fetched**; page says last updated 2026-11-20
- Licence is "non-exclusive, revocable, non-transferable, non-sublicensable". May not "Cache or store Quran Foundation Content longer than 1 week". "Content Sync is the only permitted path for obtaining and maintaining an offline copy". "The Content Sync storage exception does not itself authorize distributing a prepackaged database or build-time bundle of Quran Foundation Content." "Offering Quran Foundation Content or raw API data to others as data is not permitted." Paid apps and ads are allowed. They may end the terms on 30 days' notice.
- Meaning for us: its tajweed-marked text and word data cannot be shipped inside the app bundle under these terms; it would be a live dependency that can be withdrawn.

### QUL morphology list
- URL: https://qul.tarteel.ai/resources/morphology — **fetched**
- Six SQLite resources: verse-level lemma, root, stem; word-level lemma, root, stem. The list page gives **no source, author or licence** for any of them and does not mention the Quranic Arabic Corpus.

### IslamQA answer 95430 on the coloured tajweed mushaf
- URL: https://islamqa.info/ar/answers/95430 — **fetched**
- Says the Azhar Islamic Research Academy approved the Dar al-Ma'rifah mushaf (citing a copy of the approval shown on the publisher's site), and quotes Muhammad Karim Rajih (shaykh of the reciters of Syria: acceptable, "does not replace receiving from the mouths of the shaykhs"), Muhyi al-Din al-Kurdi, and Wahbah al-Zuhayli. Conclusion: colours are a permitted teaching aid, not an innovation.

### Dar al-Ma'rifah patent: searches
- English query ("Tajweed Quran" Dar Al-Maarifah patent 4474 Syria; the "4474" was my own guess from memory, not a number any source gave, and nothing confirmed it) and Arabic query (براءة اختراع مصحف التجويد دار المعرفة): **no search result showed a patent record**. Bookseller pages only (snippets) credit "Dr. Subhi Taha" for the colour coding and say "Certified by Al-Azhar Islamic Research Academy". See later entries for the publisher's own wording.

### QUL "Word root" resource page
- URL: https://qul.tarteel.ai/resources/morphology/quran-word-roots — **fetched** (page only; no data downloaded)
- Licence line on the page: "GNU GPL + Corpus terms". Credit: "Quranic Universal Library, by Tarteel and contributors." Last updated 9 July 2025.
- Reading: QUL's per-word root file carries the same GPL as the Quranic Arabic Corpus, so it does not solve the App Store problem. (The page does not spell out the origin; "Corpus terms" is the only hint.)

### Dar al-Ma'rifah tajweed mushaf: patent claim
- URL: https://almuneerquran.com/engb/ — **fetched** (a Dar al-Ma'rifah product site; footer "All Rights Reserved for Dar Almmarifah")
- "This idea was patented in 1994." and "The original Tajweed Quran, issued by Dar Al Maarifah in Damascus, has held a registered patent since 1994". Colours: shades of red for lengthening (madd), green for ghunnah, dark blue for heavy letters, light blue for qalqalah, grey for silent or merged letters.
- No patent number, no issuing country, no licence terms on the page.
- Publisher's own sites https://easyquran.com/en/ , https://www.dar-al-maarifah.com/en/intro.html , https://easyquranstore.com/about-dar-al-maarifah/ — **fetch failed (HTTP 403)**; **snippets** say the work was published 1991 to 1994, "obtained a patent given to engineer Subhi Taha", Azhar approval 1999, and a second patent in 2006 for a digital pocket Qur'an.
- Patent-office record (WIPO, US, Syrian): **not found**. My inference, not a finding: a patent filed in 1994 would normally have run out after 20 years, and a Syrian patent would not bind in the US anyway; the copyright in the publisher's own coloured pages and their exact colour choices is a separate matter and still stands.

### King Fahd Complex fonts and text
- Search results only (**snippets**): the Complex's font page says the fonts are free of charge; a third-party copy of the "Uthmanic Script" font licence (https://scancode-licensedb.aboutcode.org/kfgqpc-uthmanic-script-hafs.html) says the font "may not be reproduced, modified without the express written approval of the Complex".
- The Complex publishes text and fonts. I found **no** Complex release of per-word roots or per-letter tajweed spans.

## How published projects annotated and checked

### Dukes, Atwell, Habash, "Supervised collaboration for syntactic annotation of Quranic Arabic" (Language Resources and Evaluation 47(1), 2013)
- URL: https://eprints.whiterose.ac.uk/id/eprint/81650/1/SupervisedCollaborationSyntacticAnnotation.pdf — **fetched** (the paper about the corpus, read with pdftotext; the corpus data itself was not opened)
- Stages: automatic rule-based tagging, then initial manual correction, then online proofreading by about 100 unpaid volunteers; later "a small number of expert annotators are promoted to a supervisory role" with power to veto.
- Instead of an agreement score between annotators, they measured against books: "it is possible to use a collection of certain key reference works as a form of gold standard". Primary reference: Bahjat Salih, al-I'rab al-Mufassal li-Kitab Allah al-Murattal (12 volumes, over 10,000 pages, covers each of the 77,430 words). That book "does not cover several morphological features"; "For verifying the annotation of derived Arabic verb forms and roots, as well as for grammatical gender, Lane's Lexicon ... and Wright's reference grammar ... are used."
- Disputes: first the written guidelines; then each side must cite the literature; if both cite support, "the analysis from the gold standard reference texts is adopted as definitive".
- Measured accuracy of the word-level layer by stage: automatic 77.2%; after first offline correction 89.6%; after 3 months of volunteers 92.5%; after 6 months with supervisors 96.9%; at 12 months 98.7%. Adding supervisors raised the share of valid suggestions by 22%.
- Also cites a Haifa University morphological analysis of the Qur'an (Dror et al. 2004) at about 86% (not opened by me; licence not established).

### Basharat and Amin, "An Ontology for the Tajweed of the Quran" (Semantic Web journal submission swj2768)
- URL: https://www.semantic-web-journal.net/system/files/swj2768.pdf — **fetched** (read with pdftotext)
- Wrote the tajweed rules as formal rules, Hafs only, and ran them over the whole Qur'an. Checked the letter facts with five experts "selected based on Tajweed certifications obtained from a well established institute", one after another, fixing between each (81% → 93% → 94% → 100% → 100%).
- Checked the computed rules against the quran-tajweed data file: overall F1 0.94, recall 0.99, precision 0.89. Iqlab, ikhfa, qalqalah, ikhfa shafawi, idgham without ghunnah and idgham shafawi matched exactly. The misses were ghunnah versus idgham-with-ghunnah overlaps and the known exception words where nun sakinah meets waw or ya inside one word (izhar mutlaq), which they had not coded.
- Reading: the common rules are computable from the marked text; the errors cluster in a short list of named exceptions. (Note the comparison ruler was quran-tajweed, itself unreviewed.)

### Alfaries et al. 2013 (King Saud University), rule-based tajweed annotation with GATE
- URL: https://fac.ksu.edu.sa/ar/aalfaries/publication/73021 — **snippet** only: reports 100% precision and recall for the rules it implemented, against its own gold text.

## Scholarly review: what projects say in public

### Quran Foundation (Quran.com)
- URL: https://quran.foundation/ — **fetched**
- Names Dr. Sohaib Saeed as "Resident Scholar & Chief Content Officer" who "oversees Quran.com's content, ensuring accuracy, depth, and clarity". Names Shaykh Hammad Fahim for review of community reflections. No advisory board and no described process for checking the text, the roots or the tajweed colours.

### Azhar mushaf review committee (print)
- URL: https://www.youm7.com/story/2019/5/29/... (Youm7, 29 May 2019) — **fetched**
- One committee (specialists from the Qur'an faculty and the qira'at institutes), meets weekly. Stage 1, before printing: three checks (the text, the spelling/rasm, the vowel and other marks/dabt); errors noted, publisher fixes, committee rechecks; then permission to print only. Stage 2: printed bound copies checked again; then a circulation permit. Apps are not mentioned.
- Ahram, July 2026 (https://gate.ahram.org.eg/News/5810693.aspx) — **snippet**, fetch failed (403): the Academy's Qur'an committee discussed protecting the mushaf in the digital setting and documenting electronic copies. No app approval procedure found.

### Dar al-Ma'rifah approval pattern
- From IslamQA 95430 (fetched, above): Azhar Academy approval plus named senior reciters; and the caveat that it does not replace a teacher.

### Apps
- Search of App Store listings — **snippets** only: one app ("Learn Quran Tajwid") says it was "checked by prominent Quran scholars who have the Sanad", unnamed. Tarteel's listing says its mistake detection "does not include Tajweed or pronunciation correction". I found **no** app that publishes a named, dated sign-off of its tajweed colour data or its root data.
- King Fahd Complex page on the Hafs mushaf (https://qurancomplex.gov.sa/en/?p=2144) — **fetch failed (404)**. The Complex's review committee is well known but I did not read its own statement.

## Where scholars differ

### Hafs pauses and routes
- URL: https://islamqa.info/ar/answers/298693 — **fetched**
- Four required short pauses of Hafs (18:1, 36:52, 75:27, 83:14) and two allowed ones. "هذا السكت لحفص مختلف فيه بحسب الطرق إليه" (this pause of Hafs differs by the route of transmission). Some routes shorten the separated madd and have no pause. So "Hafs" alone does not fix every rule; the route (commonly the Shatibiyyah) must be named.
- Madd lengths in quran-tajweed's own rule names show ranges (2/4/6, 4/5), i.e. the data marks the class and leaves the length to the route (fetched, above).

### Colour schemes differ between sources
- Dar al-Ma'rifah: reds for madd by length, green ghunnah, dark blue heavy letters, light blue qalqalah, grey silent (fetched, almuneerquran.com).
- quran-tajweed: finer classes (separate ikhfa, five kinds of idgham, iqlab, hamzat al-wasl, lam shamsiyyah), no heavy-letter class (fetched).
- A South Asian "Colour Coded Quran" on archive.org: red ghunnah, green heavy letters, blue qalqalah (**snippet**).

### Roots
- MASAQ paper (fetched): where grammarians differ "the simplistic interpretation is favored"; admits ambiguity "introduces potential inconsistency".
- Dukes paper (fetched): roots were checked against Lane's Lexicon, because the main i'rab book does not give them.
- Examples of words with two defensible roots (ism; insan; nabiyy; shaytan; mala'ikah; dhurriyyah; foreign proper names with no Arabic root): **from general knowledge of Arabic lexicography, not fetched**. A shaykh or Arabic linguist should confirm the list.

## Books

### Abd al-Baqi, al-Mu'jam al-Mufahras li-Alfaz al-Qur'an al-Karim (المعجم المفهرس لألفاظ القرآن الكريم)
- **Snippets** only (usul.ai survey text; library catalogue; Egyptian journal article whose PDF fetch failed): first published 1364 AH (1945) (snippet); first publisher Dar al-Kutub al-Misriyyah is **from memory, not checked**; reprints by Dar al-Hadith, Cairo (1996, 872 pages) and others. Author died 1388 AH / 1968. Built to correct Flügel (snippet). Covers nouns and verbs and leaves out particles and pronouns (snippet, from the description of the supplement below). "Arranged by root" is **from memory, not checked online**.
- Machine-readable copy on Shamela or Turath: **not found** by search.
- Rights: no rights statement found. Egyptian law 82/2002 art. 160: life plus 50 years (**snippet**, Wikipedia/Commons summaries). My arithmetic, not a finding: Egyptian term ended at the end of 2018. US status not established. A new typeset edition may claim its own layout rights.
- Buying a copy: no source says purchase grants data rights; none would be expected.

### Supplements to it
- Amayra and al-Sayyid, Mu'jam al-Adawat wa al-Dama'ir fi al-Qur'an al-Karim (معجم الأدوات والضمائر في القرآن الكريم), Mu'assasat al-Risalah, Beirut, 1986, 813 pages — **snippet**. Covers the particles and pronouns Abd al-Baqi left out. A forum review calls it "great effort, absent accuracy".
- Jalghum, al-Mu'jam al-Mufahras al-Shamil li-Alfaz al-Qur'an al-Karim (المعجم المفهرس الشامل), Markaz Tafsir (Tafsir Center for Quranic Studies), two volumes, 1,458 pages per a bookseller listing — **snippet** (PDF host did not resolve; city "Riyadh" and edition number are **not established**). Built on Abd al-Baqi, corrects its errors, includes nouns, verbs, particles and pronouns. In copyright (recent).

### Flügel, Concordantiae Corani Arabicae (نجوم الفرقان في أطراف القرآن), Leipzig 1842
- **Snippet** (Halle library record; page itself blocked by a bot check): arranged by root ("ad literarum ordinem et verborum radices"); Halle's scan carries a Public Domain Mark. Uses Flügel's own verse numbers, which differ from the Madinah print, and has known errors (the reason Abd al-Baqi redid it). Scan only; no clean text found.

### Cairo Academy of the Arabic Language, Mu'jam Alfaz al-Qur'an al-Karim (معجم ألفاظ القرآن الكريم)
- **Snippet**: Dar al-Shuruq edition, Cairo, about 1982, 755 pages (Penn catalogue); classed as a dictionary of words. Arrangement by root with meanings: **from memory, not verified online**. Institutional work; 50 years from publication under the Egyptian rule for works of a legal person (snippet), so later editions are likely still protected. Machine-readable copy: not found.

### al-Raghib al-Isfahani, al-Mufradat fi Gharib al-Qur'an (المفردات في غريب القرآن)
- **Snippet**: on Shamela (author page lists the Dawudi edition, Dar al-Qalam / al-Dar al-Shamiyyah, Damascus and Beirut, 1992, 2nd ed. 1997). Arranged by root; explains meanings; does not list every occurrence. Author died about 1108 CE (**from memory, not checked**), so the text is public domain by age (my inference); the modern editor's notes and layout are not.

### Jabal, al-Mu'jam al-Ishtiqaqi al-Mu'assal li-Alfaz al-Qur'an al-Karim (المعجم الاشتقاقي المؤصل)
- **Snippet**: Maktabat al-Adab, Cairo, 1st ed. 2010, four volumes, about 2,415 pages; about 2,300 roots of which about 1,700 underlie Qur'an words; ties each root to a core meaning. Author recent, so in copyright. A dictionary of roots and meanings, not a per-word list.

### Works of i'rab
- Bahjat Salih, al-I'rab al-Mufassal li-Kitab Allah al-Murattal, 12 volumes: word-by-word grammar; no roots (Dukes paper, fetched). In copyright (modern author).
- Lane's Arabic-English Lexicon: used by Dukes for roots (fetched). Publication dates 1863 to 1893 are **from memory, not checked**. Public domain by age (my inference).

### English works
- Kassis, A Concordance of the Qur'an (University of California Press; a review snippet says 1982, I had 1983 from memory) — **snippet**: by Arabic root, verses in translation. In copyright.
- Badawi and Abdel Haleem, Arabic-English Dictionary of Qur'anic Usage (Brill, 2008) — **snippet**. In copyright.

### Tajweed books
- Dar al-Ma'rifah Tajweed Mushaf: see above. The only item here that marks every letter. Machine-readable licensed data: not found.
- Ayman Suwayd, al-Tajwid al-Musawwar (التجويد المصور), two parts, Dar al-Ghawthani (Damascus) / Maktabat Ibn al-Jazari — **snippet**. A teaching book with diagrams; explains the rules; does not mark the whole Qur'an. In copyright.
- Tuhfat al-Atfal (al-Jamzuri, 18th century) and al-Muqaddimah al-Jazariyyah (Ibn al-Jazari, died 1429): the standard teaching poems. Public domain by age. They state the rules; they do not mark each letter. **From general knowledge, not fetched.**

## Other tajweed data sets seen
- Mushaf-Learning/quran-tajweed — https://github.com/Mushaf-Learning — **fetched** (organisation page): "Character-level tajweed rule annotations for the entire Quran with configurable color mapping", label "MIT", updated February 2026. No stated method, text base or review. One-person-scale project (0 forks).
- alquran.cloud "quran-tajweed" edition and its parser — **snippet**: origin and data licence not established.
- obadx quran-muaalem — fetch failed (404); not assessed.

## Fetch failures (so the checker does not assume I read them)
sciencedirect MASAQ paper (403); easyquran.com, dar-al-maarifah.com, easyquranstore.com (403); opendata.uni-halle.de (bot check); static.tafsir.net (DNS); mala.journals.ekb.eg (reset); gate.ahram.org.eg (403); qurancomplex.gov.sa ?p=2144 (404); obadx.github.io (404).

## Added after review of my own draft

### QUL Quran script list (tajweed-marked scripts)
- URL: https://qul.tarteel.ai/resources/quran-script — **fetched** (list page only; no data opened)
- Four entries mention tajweed: "QPC Hafs Script - With Tajweed" (word by word), "QPC Hafs Tajweed" (verse by verse), "V4 Glyphs (With Tajweed) - Word by word" (codes for the per-page fonts), "Tajweed Images (Old)". The list page shows **no source, licence or attribution** for any of them. "QPC" points to the King Fahd Complex as the origin of the text; who added the tajweed marks and on what terms is **not established**. Detail pages not checked.

### Jalghum concordance, second search
- **Snippet**: published by the Tafsir Center for Quranic Studies; two volumes; a bookseller (sifatusafwa.com) lists 1,458 pages. Covers nouns, verbs, particles and pronouns; built on Abd al-Baqi.

### Corrections to how I read two papers
- Dukes paper: the second stage is "initial manual verification" / "initial offline correction". The paper mentions paid annotators when describing other treebanks; I did not confirm that this stage was paid.
- Basharat and Amin: the five certified experts checked the facts about letters (where each is pronounced, its qualities). The per-letter rule marks across the Qur'an were compared only with the quran-tajweed file, which is itself the output of a program with no described review. So the 94% is two programs agreeing. **I found no published project in which a qualified reciter checked per-letter tajweed marks across the Qur'an.**

### Note on quran-tajweed and Dar al-Ma'rifah
- The quran-tajweed README (fetched) names "the Dar al-Maarifah tajweed masaahif" as one of its sources. Permission from the data's author would cover his licence only. It would not settle any claim the publisher might make.

### MASAQ licence: wording of the mismatch
- The brief said CC BY 4.0, and the version 5 record I opened says CC BY 4.0. The paper by the same authors says 3.0. This is a mismatch between the authors' paper and their record, not an error in the brief.
