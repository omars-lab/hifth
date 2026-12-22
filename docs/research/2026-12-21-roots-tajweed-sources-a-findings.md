# Research A: raw findings

> **Raw research record, researcher A, 2026-12-21. Not legal advice.** One of two researchers who answered the same questions without seeing each other's work. A checker then reopened the sources: **the checked answer is [the consolidated page](2026-12-21-roots-tajweed-sources-consolidated.md), and where the two differ, that page holds.** This file is kept unchanged below this note, as the record it was built from.
>
> Known to be wrong or unproven here, per the checker:
> - The 2005 Lebanese ruling. The founder's memoir, read by the checker, says it voided a rival publisher's patent, not Dar al-Ma'rifah's. No court text was opened by anyone.
> - The patent details rest on the publisher's and its founder's own words. No patent-office record was found.
> - QUL's word-root file: its page does state a licence ("GNU GPL + Corpus terms") and names the Quranic Arabic Corpus as the origin.
> - "MASAQ's annotations include the root": the MASAQ version 5 file this project holds has no root column. Our roots are proposed by Camel Morph.
> - Every line marked S (search snippet) or B (background knowledge), and every "my reading" or "my estimate", is unverified.

Date of all access: 2026-12-21. "fetched" = I opened the page and read the claim there (through a fetch tool that summarises the page; where I asked for exact wording I quote it). "snippet" = seen only in a search result.

## Open data sets

### MASAQ v5 (Mendeley Data)
- URL: https://data.mendeley.com/datasets/9yvrzxktmr/5 : **fetched**
- Licence field on the page: "CC BY 4.0". Version 5 published 11 Nov 2024, DOI 10.17632/9yvrzxktmr.5.
- Page says the raw text came from Tanzil "in compliance with the Creative Commons Attribution 3.0 License".
- Page says "different sets of human experts in Morphology and in Syntax had to be recruited"; annotations "verified by expert linguists using traditional i'rab methodologies". 20 columns per row; a row is a word or a segment.
- Conflict to flag: search snippets of the Data in Brief article and the ACL 2025 MASAQ Parser paper say "Creative Commons Attribution 3.0" (snippet: https://aclanthology.org/2025.clrel-1.7 and a library record of the Data in Brief article). The Mendeley v5 licence field says 4.0. See later entry for the article itself.

### quran-tajweed (Collin Fair)
- URL: https://raw.githubusercontent.com/cpfair/quran-tajweed/master/README.md : **fetched**
- Licence sentence: "This data file is licensed under a Creative Commons Attribution 4.0 International License." The Tanzil text it points at is under Tanzil's own terms.
- Rules covered: ghunnah; idgham (with ghunnah, without, mutajanisayn, mutaqaribayn, shafawi); ikhfa and ikhfa shafawi; iqlab; madd (2; arid/leen 2-4-6; muttasil 4-5; munfasil 4-5; lazim 6); qalqalah; hamzat al-wasl; lam shamsiyyah; silent letters.
- Method: a decision tree per rule (rule_trees/*.json) and a script (tajweed_classifier.py) that reads the Tanzil Uthmani text and writes the annotations. So the data is COMPUTED from the text. README says the trees depend on the Madani text's pronunciation marks.
- Sources it names: ReciteQuran.com, the Dar al-Maarifah tajweed masahif, "and other sources".
- No accuracy claim, no description of checking. Marked no longer maintained; points to the Quran.com API.

### Tanzil text licence
- URL: https://tanzil.net/docs/text_license : **fetched**
- "License: Creative Commons Attribution 3.0". "Permission is granted to copy and distribute verbatim copies of this text, but CHANGING IT IS NOT ALLOWED." Source must be "clearly indicated" and "a link is made to tanzil.net to enable users to keep track of changes".
- Says text is "carefully produced, highly verified and continuously monitored by a group of specialists in Tanzil Project".

### Camel Morph MSA
- URL: https://raw.githubusercontent.com/CAMeL-Lab/camel_morph/main/README.md : **fetched**
- Code: "available under the MIT license". Data: "The data files accessed through the below links are licensed under a Creative Commons Attribution 4.0 International License." Asked notice: "Camel Morph MSA v1.0 (c) 2024 by New York University Abu Dhabi is licensed under CC BY 4.0."
- The compiled database file is in the repo; the Google Sheets specifications are "only accessible upon demand".
- README does not say whether roots are included (the LREC paper would; not checked at this point).

## Tajweed mushaf (Dar al-Ma'rifah)

### IslamQA 126897
- URL: https://islamqa.info/en/answers/126897 : **fetched**
- Question: may I copy the coloured tajweed mushaf into phone software; the publisher forbids copying and threatens prosecution.
- Answer (a religious opinion, not a legal one): the Qur'an text is not owned, but "the invented method" of presenting it with colours is treated as an intangible right the makers may protect. General rule: not without permission. Exception offered: if the publisher has no phone edition, a (free) one does not compete. Also says the coloured mushaf "contains some mistakes that specialists have pointed out".
- Page does not name Dar al-Ma'rifah and does not quote the publisher's notice.

### Dar al-Ma'rifah's own sites
- https://easyquran.com/en/the-founder-of-dar-almarifa-... and https://easyquran.com/en/intro.htm and https://easyquranstore.com/about-us.html : **not fetched** (HTTP 403 to the fetch tool and to curl). Seen as **snippets**: publisher says it worked on the Tajweed Quran 1991 to 1994, "patented by Dr. Subhi Taha"; a 2013 patent for "verbal translation keys"; al-Azhar review committee recommendation in 1999.
- https://almuneerquran.com/engb/ (the publisher's device site): **fetched**. "This idea was patented in 1994." The original Tajweed Quran "issued by Dar Al Maarifah in Damascus, has held a registered patent since 1994". Footer: "All Rights Reserved for Dar Almmarifah". No patent office, country or number on the page.
- https://www.alquranonline.com/color-coded-tajweed.html (US distributor): **fetched**. "We are honoured to own the patent of the Color Coded Tajweed Quran." Colours: red = lengthening, green = nasal sound, dark blue = heavy letters, light blue = qalqalah, grey = not pronounced.
- Publisher's Facebook post (m.facebook.com/Mushaf.Tajweed/...): **snippet**. Says Subhi Taha holds the patent for "the idea and method of time and colour coding of letters subject to tajweed rules", mushaf issued 1994; other patents 2000, 2003, 2013.
- Founder's memoir on fliphtml5 (https://fliphtml5.com/dktw/lfmh/basic/101-150): **snippet** at this point. Search summary says: Syrian patent no. 4474 dated 31 May 1994; and that the memoir itself reports a Lebanese court ruling in 2005 declaring the patent void. See later entry if fetched.

### IslamQA 95430 (Arabic)
- URL: https://islamqa.info/ar/answers/95430 : **fetched**
- Names Dar al-Ma'rifah. Says the publisher shows an approval from al-Azhar's Islamic Research Academy. Quotes Shaykh Muhammad Kurayyim Rajih (acceptable; does not replace learning from a teacher), Shaykh Muhyi al-Din al-Kurdi, Dr Wahbah al-Zuhayli (a welcome modern method that does not conflict with the transmitted text and spelling). No mention of a patent.

### QuranMorph (Birzeit, Jarrar)
- URL: https://arxiv.org/html/2506.18148v1 : **fetched**
- 77,429 tokens. "Each token in the QuranMorph was manually lemmatized and tagged with its part-of-speech by three expert linguists." Tool: Tawseem, which suggests and the annotator confirms. About 400 working hours. Lemma and part of speech ONLY: no roots. No agreement figure reported; no dispute process described. Corpus called "open-source and publicly available" but no licence named in the paper (the CC BY 4.0 on the page is the paper's arXiv licence).
- Says annotators often had to read tafsir to choose the right lemma.

### Quran Foundation developer terms
- URL: https://api-docs.quran.foundation/legal/developer-terms/ : **fetched** (page says last updated 2026-11-20)
- Grant: "non-exclusive, revocable, non-transferable, non-sublicensable license to access and use the APIs".
- May not "Cache or store Quran Foundation Content longer than 1 week"; "Content Sync is the only permitted path for obtaining and maintaining an offline copy"; it "does not itself authorize distributing a prepackaged database or build-time bundle".
- No selling or redistributing content "as data". App may charge or show ads. Must credit Quran Foundation.
- "Our scholarly team reviews our content, and we publish updates and corrections as that work continues."
- Nothing specific on tajweed text or morphology.

### Tarteel QUL FAQ
- URL: https://qul.tarteel.ai/faq : **fetched**
- "The resources available on QUL vary in their copyright status." "We recommend reviewing the licensing information provided by each resource's author before use." Commercial use: "Yes ... However, please review the licensing terms for each resource."
- Accuracy: "sourcing data from reliable and reputable sources"; user reports. No named reviewers.

### quranic-phonemizer
- URL: https://pypi.org/project/quranic-phonemizer/ : **fetched**
- MIT licence. Author Ahmed Ibrahim, org QUD-Technologies. Computes from text, for Hafs and Warsh: noon/meem rules, idgham kinds, lam shamsiyyah/qamariyyah, qalqalah (sughra/kubra/akbar), tafkhim/tarqiq, madd kinds, hamzat al-wasl, stopping effects, imalah/tashil/ishmam. Uses QUL's Qur'an script (licence of that text not stated on the page). No statement of review by reciters.

### MASAQ licence: 3.0 or 4.0? (resolved as far as I can)
- DOI registry record https://api.datacite.org/dois/10.17632/9yvrzxktmr.5 : **fetched** (read the rights field directly). It says "Creative Commons Attribution 4.0 International", identifier cc-by-4.0.
- MASAQ Parser paper, https://aclanthology.org/2025.clrel-1.7.pdf : **fetched** (PDF text extracted and read). It says "We released MASAQ under the Creative Commons Attribution 3.0 License". It also says the Tanzil text is used "in accordance with the Creative Commons Attribution 3.0 License".
- Data in Brief article (Elsevier, Feb 2025): **snippet** only (library record page gave 404). Snippet says CC BY 3.0.
- So: the deposit you download says 4.0; the authors' papers say 3.0. Both are attribution-only licences. The deposit's own licence field is the one that travels with the files. Worth one email to the authors (Majdi Sawalha, University of Jordan) to confirm, and credit Tanzil too since the text inside it is Tanzil's.
- Same paper: annotations include "morphological details (e.g., root, prefixes, suffixes and their types)". So MASAQ does carry a root. 
- Same paper, on who annotated: "A team of Arabic native speakers proficient in i'rab was assembled. Their expertise comes from holding postgraduate degrees in Arabic, with a focus on morphology or syntax." A custom tool showed the verse and pre-split each word. No agreement figure and no number of passes found in the passages I read. Limitation stated by the authors: "the inherent ambiguity of i'rab, which is tied to the interpretation of meaning in the Quran. This subjectivity introduces potential inconsistency in the annotations."

### How the Quranic Arabic Corpus was annotated (papers only; no corpus data opened)
- Dukes and Habash, LREC 2010, https://aclanthology.org/www.mt-archive.info/LREC-2010-Dukes.pdf : **fetched** (PDF text extracted and read).
- Steps: automatic tagging, then "two annotators manually verified the results in turn, with the second annotator reviewing the text after the initial set of corrections by the first annotator", then online corrections where "Suggestions are reviewed by an Arabic linguist before being incorporated".
- Numbers: first annotator changed 21,550 words (28%), working about three months full time; second annotator ("a trained Arabic linguist") changed 1,014 words (1.3%); then "over 2000 approved corrections" from website users.
- Roots: "It was possible to automatically annotate the root for each word. These roots were imported from the open source Zekr Quran browser (http://zekr.org), which contains an accurate verified root list". So that corpus's roots were not hand-annotated by its own team; they came from Zekr's list.
- Checked against published grammar books of the Qur'an (the paper cites several).
- Dukes, Atwell, Habash, "Supervised collaboration for syntactic annotation of Quranic Arabic", https://eprints.whiterose.ac.uk/id/eprint/81650/ : **fetched** (abstract). About 100 unpaid volunteers suggest corrections; a few expert annotators are made supervisors who can review or veto. No agreement figure in the abstract.

### Books (roots): first pass
- Abd al-Baqi, al-Mu'jam al-Mufahras: **snippet**. Died Cairo 1388 AH (1968). Book came out 1364 AH (1945). Words traced back to their roots, arranged alphabetically by root, each word listed with its verses. Original publisher not confirmed in the snippet (my background knowledge says Dar al-Kutub al-Misriyyah press, Cairo: unverified).
- Fluegel, Concordantiae Corani Arabicae (Nujum al-Furqan fi Atraf al-Qur'an), Leipzig 1842: **snippet**. Title page says arranged by letter order and word roots. A scan at Halle University library carries "Public Domain Mark 1.0". Uses Fluegel's own verse numbering, which differs from the Cairo/Madinah numbering.
- Cairo Academy, Mu'jam Alfaz al-Qur'an al-Karim: **snippet**. Academy edition 1989 in two parts; a Dar al-Shuruq printing catalogued [1982?]. Root ordering not confirmed by snippet.
- Jabal, al-Mu'jam al-Ishtiqaqi al-Mu'assal: **snippet**. Maktabat al-Adab, Cairo; author died 1436 AH (2015); about 2,300 roots treated of which about 1,700 are Qur'anic roots.
- Egyptian copyright term: **snippet** (Wikimedia Commons / Wikipedia summaries of Law 82 of 2002): life plus 50 years (Art. 160); works by a legal body 50 years from publication (Art. 162). The WIPO Lex page I opened (https://www.wipo.int/wipolex/en/text/205661) turned out to be the regulations, not the law, so the article text itself is NOT fetched.

### Patent search for the colour coding
- Search for a US/WIPO patent under "Subhi Taha / Sobhi Taha": **not found** (one web search only; I did not query a patent office database directly).
- https://tajweedquran-store.com/عن-دار-المعرفة/ (publisher's store): **fetched**. Says the Tajweed Mushaf (1991 to 1994) holds a patent of Dr Eng. Subhi Taha; 1999 al-Azhar Islamic Research Academy approved it; footer "all rights reserved". No number or office.
- https://easyquran-lb.com/عن-مصحف-التجويد/ (Lebanon branch): **fetched**. Says the work was registered as a patent; says the coding lets a reader apply 28 tajweed rules through red, green and blue; cites the King Fahd Complex mushaf approval committee and named scholars.

### More tajweed data and tools
- alquran.cloud tajweed guide, https://alquran.cloud/tajweed-guide : **fetched**. 14 colour classes (hamzat al-wasl/silent/lam shamsiyyah; four madd kinds; qalqalah; ikhfa; ikhfa shafawi; idgham shafawi; iqlab; idgham with and without ghunnah; mutajanisayn/mutaqaribayn; ghunnah). No source credit and no licence on the page; footer "(c) Islamic Network and contributors".
- Quran.com "Introducing the new Tajweed mushaf", https://quran.com/product-updates/introducing-the-new-tajweed-mushaf : **fetched**. Dated 15 Sep 2024. A "color-unified Quran font with Tajweed rules for every single letter", "developed and contributed by Ayman Siddiqui". No reviewer named, no licence stated.
- obadx/quran-muaalem, https://github.com/obadx/quran-muaalem : **fetched**. Licence "Quran Muaalem License 1.0": Apache 2.0 plus extra terms (AI disclosure, no advertising, commercial use needs a free path). Its phonetic script (from quran-transcript) "describes all tajweed rules except ishmam". No named reviewers.
- GitHub repository metadata (api.github.com/repos/...): **fetched**. cpfair/quran-tajweed: NO licence file detected at repo level (the README's CC BY 4.0 sentence covers "this data file"; the classifier code has no stated licence), last push Oct 2021. QUD-Technologies/quranic-phonemizer: MIT, described as "G2P converter and tajweed annotator in Hafs and Warsh". obadx/quran-transcript: non-standard licence. CAMeL-Lab/camel_morph: MIT (code).
- arXiv 2509.00094 (abstract), https://arxiv.org/abs/2509.00094v1 : **fetched**. Recitation-error detection using a "Quran Phonetic Script" that encodes tajweed rules; about 850 hours of audio from "expert reciters". Abstract does not say who checked the rule encoding.
- Quran.com tajweed text: where it came from and who checked it: **not found**.
- A tajweed-coloured release from the King Fahd Complex itself: **not found** (one search).

### QUL morphology resources
- https://qul.tarteel.ai/resources/morphology : **fetched**. Six SQLite resources: word root, word lemma, word stem, and the same by verse. No source, author or licence shown on the listing page. (I did not open the resources themselves.)
- https://qul.tarteel.ai/resources : **fetched**. No tajweed category on the listing (tajweed is offered only as a feature of some scripts/fonts per the FAQ).

### Tanzil credits
- https://tanzil.net/docs/credits : **fetched**. "Quran Roots" credited to the "Computer Research Center of Islamic Sciences" (noorsoft.org, Qom). Twelve named people verified the text against the Madinah mushaf.
- Zekr (GPLv2) root list lineage; a derived repo warns its "root list has not been fully verified for accuracy": **snippet** (github.com/AbstractThinker0/quran-roots).

### King Fahd Complex
- https://saudipedia.com/en/king-fahd-glorious-quran-printing-complex : **fetched**. A scholarly committee checks the calligrapher's manuscript for reading, script, pause marks and so on, and approves printing; it also evaluates copies sent in by official bodies. A digital research centre reviews "digital versions of the Holy Quran" on programs, devices and sites.
- Complex's digital mushaf terms: page https://qurancomplex.gov.sa/en/?p=138 gave 404: **snippet** only (says free digital copy, usable in websites and software). A licence text for the "Uthmanic Script Hafs" font saying no reproduction or modification without written approval: **snippet** (scancode-licensedb). Conflicting; written permission is the safe reading.
- App-store claim by "Quran Majeed" that it is "accredited by King Fahd Complex ... and the Mushaf Committee of Al-Azhar": **snippet**, self-reported.
- A published procedure for al-Azhar or the Complex to approve a third-party app: **not found**.
- Tarteel: a named scholarly review team or process: **not found** (one search).

### Copyright rule on methods (US)
- US Copyright Office Circular 33, https://www.copyright.gov/circs/circ33.pdf : **fetched** (PDF text extracted and read). Copyright excludes "any idea, procedure, process, system, method of operation, concept, principle, or discovery". Example given: a book explaining a new system "does not give the author the right to prevent others from employing the system". Copyright covers the book's own wording and pictures.
- My reading (not legal advice): tajweed rules and the idea of colouring letters by rule are a method; a particular printed mushaf's pages are protected expression. A patent is a separate right, national, and normally lasts about 20 years; whether any patent on the colour coding exists outside Syria, or is still in force anywhere, I could not establish.

### Colour schemes differ between prints
- Harits Fadlly, "Tajwid Warna dalam Mushaf Al-Qur'an Standar Indonesia", Suhuf vol. 13 no. 2, Dec 2020, https://jurnalsuhuf.kemenag.go.id/suhuf/article/download/587/219 : **fetched** (PDF text extracted; abstract read). Coloured tajweed mushafs appeared in Indonesia in 2005; "publishers printed the Mushaf with different tajweed colors from one publisher to another, causing confusion in the community"; the ministry's review board then issued "Color System Tajweed Guidelines" in 2011.
- Compare fetched schemes: Dar al-Ma'rifah uses three colour families (red shades = lengthening by duration, green = nasal sound, blue = heavy letters and qalqalah, grey = not pronounced); alquran.cloud uses 14 classes by rule name; quran-tajweed lists about 20 rule kinds.

### Other books (roots), second pass
- al-Mu'jam al-Mufahras al-Shamil li-Alfaz al-Qur'an al-Karim, Abdullah Ibrahim Jalghum, Tafsir Center for Qur'anic Studies: **snippet** (static.tafsir.net PDF, sifatusafwa listing). Covers all words including particles and pronouns; two volumes, 1,458 pages; built on Abd al-Baqi's work and aims to fix gaps in it. Year not confirmed.
- al-Jadwal fi I'rab al-Qur'an wa-Sarfih wa-Bayanih, Mahmud Safi, Dar al-Rashid (Damascus) / Mu'assasat al-Iman (Beirut): **snippet** (Shamela card https://shamela.ws/book/22916). Gives grammar and the word-form analysis of each word; text is on Shamela. Author's death year not confirmed.
- Badawi and Abdel Haleem, Arabic-English Dictionary of Qur'anic Usage, Brill 2008: **snippet**. Based on the Hafs reading. Root arrangement not confirmed by snippet (my background knowledge says it is by root).
- al-Tajwid al-Musawwar, Ayman Rushdi Suwayd, Dar al-Ghawthani (also Maktabat Ibn al-Jazari), two parts (310 and 265 pages): **snippet**. Teaching book with drawings of the speech organs and colour used to highlight points. Not a per-letter marking of the Qur'an.
- Tuhfat al-Atfal: Sulayman ibn Husayn al-Jamzuri, alive in 1198 AH, 61 lines: **snippet** (IslamQA 372355). al-Muqaddimah al-Jazariyyah by Ibn al-Jazari: death year 833 AH is from my background knowledge, not confirmed in this search.
- "al-Ma'ajim al-Mufahrasah li-Alfaz al-Qur'an al-Karim" by Abd al-Rahman al-Hujayli, King Fahd Complex: **fetched** (usul.ai page): a study ABOUT the concordances, including root order versus spelling order; not itself a concordance.

### Things I could not establish
- A machine-readable, openly licensed copy of Abd al-Baqi's concordance: not found.
- Any book that marks every tajweed rule on every letter AND grants reuse rights: not found.
- Published critique listing specific errors in the Dar al-Ma'rifah colouring: not found (IslamQA 126897 says specialists have pointed out mistakes, without listing them).
- Inter-annotator agreement figures for any Qur'an morphology data set: none reported in the papers I read (QuranMorph, MASAQ Parser, Dukes and Habash 2010).
- Whether Camel Morph's database carries roots: not confirmed from the README.
- Examples of words with two defensible roots (ism, shaytan, mala'ikah, insan, dhurriyyah and proper names): shaytan is supported by a **snippet** (wikishia: sh-t-n versus sh-y-t); the rest are from my background knowledge of the classical dictionaries, not fetched.

### quran-tajweed README, exact sentences (second read, raw file via curl)
- https://raw.githubusercontent.com/cpfair/quran-tajweed/master/README.md : **fetched** (raw text read directly).
- "This project was built using information from ReciteQuran.com, the Dar al-Maarifah tajweed masaahif, and others."
- "This data file is licensed under a Creative Commons Attribution 4.0 International License, while the original Tanzil.net text file linked above is made available under the Tanzil.net terms of use."
- "NOTE: This project is not actively maintained".
- The trees "rely on the prescence of pronunciation markers (e.g. maddah) that may not be present in other texts".
- Consequence (my reading): permission from Collin Fair covers his data file. It does not answer whether Dar al-Ma'rifah has any claim over data that drew on its mushafs.
