# Roots and tajweed colours: the checked answer

Checked on 2026-12-21. Two researchers (A and B) answered the same three questions without seeing each other's work. This page re-opens the sources behind the claims that matter and says which claims hold.

**How each claim is marked**

- **Opened**: I downloaded the page or paper and read the sentence myself.
- **Archive**: the live page blocked me, so I read a copy kept by the Internet Archive.
- **Third-party copy**: someone else's copy of a licence, not the owner's own page.
- **Snippet**: seen only in a search result. Not proof.
- **Not re-checked**: I did not open it; the researchers' mark stands.

This page reports what licence pages and terms pages say. It is not legal advice, and it draws no legal conclusion.

> **Added 2026-12-21 by the session that ran this research, after the checker finished.** The checker was not allowed to open the project's files, and asked for one look. Here it is.
>
> - **The MASAQ file this project holds is version 5,** pinned by its fingerprint, so a different file stops the tool. The root validator's own notes already record that version 6 carries a non-commercial label on the same file.
> - **It has 19 columns and none is a root:** an id, the chapter, verse, word and piece numbers, the word with and without its marks, the piece, and eleven columns of grammar, ending with an English gloss.
> - **So our root table takes no root from MASAQ.** MASAQ supplies the split of each word into pieces. Camel Morph proposes the roots. A person settles the rest.
> - **What stays open** is which licence label covers the version 5 file, and what Camel Morph's older sources mean for its release. Both are in "What this does not settle", and the first is on the list of things waiting on the owner.
> - The two researchers' files are kept beside this one: [A's findings](2026-12-21-roots-tajweed-sources-a-findings.md), [A's answer](2026-12-21-roots-tajweed-sources-a-answer.md), [B's findings](2026-12-21-roots-tajweed-sources-b-findings.md), [B's answer](2026-12-21-roots-tajweed-sources-b-answer.md).

## The short answer

1. **Books and data.** No book found gives a right to turn it into app data, and no root concordance was found as licensed data. Books are what a scholar checks against. Data must come from an open licence, a written permission, or our own work.
2. **Annotation.** Roots need one recorded decision per unsettled word, with the book it rests on. Tajweed needs an agreed rule list, a named route of Hafs, a list of exception words, and a letter-by-letter check of sample pages. No project found says a qualified reciter checked its per-letter tajweed data.
3. **A shaykh.** Seventeen merged questions are below. Each says what a yes or a no changes in the build.
4. **Do first: settle MASAQ.** Its newest version (6) is labelled non-commercial. Version 5 is labelled CC BY 4.0. The authors' two papers say CC BY 3.0. The data paper names 18 of the record's 20 columns, and none is a root. Write to the authors, and read the header of the file we hold.
5. **Tajweed: build our own rules and our own colours.** Three ready-made data sets name the Dar al-Ma'rifah coloured mushaf as a source. The others forbid bundling, show no licence, or carry a King Fahd Complex label we could not confirm at the Complex.

## What both found and the source confirms

| Claim | Source | What the page says (Opened unless marked) |
|---|---|---|
| MASAQ version 5 is labelled CC BY 4.0 | [registry record for v5](https://api.datacite.org/dois/10.17632/9yvrzxktmr.5), [Mendeley v5](https://data.mendeley.com/datasets/9yvrzxktmr/5) | Rights field: "Creative Commons Attribution 4.0 International". Published 11 Nov 2024. |
| The MASAQ authors' parser paper says CC BY 3.0 | [MASAQ Parser paper](https://aclanthology.org/2025.clrel-1.7.pdf) | "We released MASAQ under the Creative Commons Attribution 3.0 License". |
| MASAQ was annotated by postgraduates in Arabic grammar, with no agreement score given | same paper; [data paper](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11741905/fullTextXML) | Team: one PhD holder, two PhD candidates, one Master's holder. The data paper claims "improved inter-annotator agreement" but gives no number. |
| MASAQ's authors admit some inconsistency | [data paper](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11741905/fullTextXML) | Its limits section says inconsistencies remain after expert review. |
| Camel Morph MSA: data CC BY 4.0, code MIT | [README](https://github.com/CAMeL-Lab/camel_morph) | The README asks for the notice "Camel Morph MSA v1.0 © 2024 by New York University Abu Dhabi is licensed under CC BY 4.0". Code: MIT. The source spreadsheets are "only accessible upon demand". |
| Camel Morph is a general Arabic word analyser, not a Qur'an word list | [paper](https://aclanthology.org/2024.lrec-main.240.pdf) | Describes a Modern Standard Arabic analyser with over 100,000 dictionary forms. |
| quran-tajweed's data file is CC BY 4.0 | [README](https://github.com/cpfair/quran-tajweed) | "This data file is licensed under a Creative Commons Attribution 4.0 International License". The text file it sits on is under Tanzil's terms. |
| quran-tajweed names the Dar al-Ma'rifah coloured mushaf as a source | same README | "This project was built using information from ReciteQuran.com, the Dar al-Maarifah tajweed masaahif, and others." |
| quran-tajweed is made by a program, is not maintained, and describes no checking | same README | Rules come from decision trees run over the text. First line: "not actively maintained". No word about accuracy, review or testing anywhere in the README. |
| Dar al-Ma'rifah says the colour idea was patented in 1994 and reserves all rights | [publisher's device site](https://almuneerquran.com/engb/) | "This idea was patented in 1994." Footer: "All Rights Reserved for Dar Almmarifah". No number, office or country on this page. |
| Al-Azhar's research academy approved the Dar al-Ma'rifah mushaf in 1999 | [publisher's page (Archive)](http://web.archive.org/web/20221014190657/https://easyquran.com/en/intro.htm); [IslamQA 95430](https://islamqa.info/ar/answers/95430) | Publisher: approved and adopted in 1999. IslamQA repeats the approval and quotes three named Syrian scholars; one says the colours do not replace learning from a teacher. |
| Quran Foundation's terms do not allow shipping its content inside the app | [developer terms](https://api-docs.quran.foundation/legal/developer-terms/), updated 2026-11-20 | The licence is revocable. Content may not be stored over one week except through its sync service. The sync exception "does not itself authorize distributing a prepackaged database or build-time bundle". They may end the terms on 30 days' notice. |
| Tanzil's text: copy unchanged, credit, link | [text licence](https://tanzil.net/docs/text_license) | Labelled "License: Creative Commons Attribution 3.0". Terms: verbatim copies only, "CHANGING IT IS NOT ALLOWED"; name the source and link to tanzil.net. |
| QUL says each resource has its own licence | [QUL FAQ](https://qul.tarteel.ai/faq) | Resources "vary in their copyright status". It tells users to review each resource's licence and to consult qualified scholars. |
| QuranMorph has no roots | [paper](https://arxiv.org/html/2506.18148v1) | Three expert linguists; dictionary form and word class only; about 400 hours. It reuses the Quranic Arabic Corpus's word splitting. No licence for the data is named in the paper or on [its page](https://sina.birzeit.edu/quran). |
| Egyptian copyright runs for the author's life plus 50 years | [Law 82 of 2002, Article 160](https://www.wipo.int/wipolex/en/text/190001) | Both researchers had this from a snippet. I opened the law's English text; Article 160 says life plus 50 years. |

## Where the two disagree

| Claim | A | B | What the source says | Which side holds |
|---|---|---|---|---|
| Licence of QUL's word-root file | "Source and licence not shown" (read the list page only) | "GNU GPL + Corpus terms" (read the resource page) | [Resource page](https://qul.tarteel.ai/resources/morphology/quran-word-roots) (Opened): licence "GNU GPL + Corpus terms". The page's licence details call it "Open data from the Quranic Arabic Corpus" and say it is based on that corpus with later corrections. | **B.** The page says more than B reported: it names the Quranic Arabic Corpus as the origin outright. |
| Patent number and country | Syrian patent 4474 of 31 May 1994 (snippet of the founder's memoir) | No number or country found; "4474" was B's own guess from memory | [Memoir, pages 101 to 150 (Archive)](http://web.archive.org/web/20200206210833/http://fliphtml5.com:80/dktw/lfmh/basic/101-150): it quotes a Syrian ministry letter giving Syrian patent no. 4474 dated 31 May 1994, and a second patent no. 5274 dated 3 June 2003 for optional pause spaces. | **A** on the number. Caution: this is the founder's own book quoting a letter. No patent-office record was opened by anyone. |
| The 2005 Lebanese court ruling | Said the memoir reports a ruling "declaring the patent void", read as the Dar al-Ma'rifah patent | Did not find it | Same memoir (Archive): the 2005 Lebanese ruling voided the patent of a **rival publisher** of another coloured mushaf. The memoir says Dar al-Ma'rifah won its own appeals and that its patent was upheld. | **Neither.** A's snippet reversed whose patent was voided. One side's account only; no court text opened. |
| Later patents | 2000, 2003, 2013 (snippet) | 2006, for a digital pocket Qur'an (snippet) | Memoir (Archive) confirms 2003 (no. 5274). The archived publisher page mentions a separate patent for its reading devices. 2000, 2006 and 2013 were not found on any page I opened. | 2003 confirmed. The rest stay snippets. |
| Where the Quranic Arabic Corpus got its roots | Imported from the Zekr browser's root list, not annotated by hand (2010 paper) | Checked against Lane's Lexicon (2013 paper) | Both papers Opened. [2010](https://aclanthology.org/www.mt-archive.info/LREC-2010-Dukes.pdf): "These roots were imported from the open source Zekr Quran browser". [2013](https://eprints.whiterose.ac.uk/id/eprint/81650/1/SupervisedCollaborationSyntacticAnnotation.pdf): Lane's Lexicon and Wright's grammar are used to verify verb forms and roots. | **Both.** Imported first, then checked against Lane. Not a real conflict. |
| King Fahd Complex terms | "Terms conflict: free for software against written approval" (snippets) | "No copying or change without written approval" (snippet) | The Complex's old terms pages are gone. Its [own page for the Hafs font](https://fonts.qurancomplex.gov.sa/fonts/hafs) (Opened) shows a download and no usage terms on the page; a licence may sit inside the download, which I did not open. Two third-party copies differ: [scancode](https://scancode-licensedb.aboutcode.org/kfgqpc-uthmanic-script-hafs.html) says no reproduction or change without written approval; [QUL's copy of a 2010 font licence](https://qul.tarteel.ai/resources/quran-script/qpc-hafs-tajweed) says use, copy and distribute free of cost, but never sell or modify. | **A's wording** ("conflict") is the accurate one. Neither is confirmed from the Complex itself. |

## What only one found, or rests on a snippet

| Claim | Who | Verdict and why it is flagged |
|---|---|---|
| **MASAQ version 6 is labelled CC BY-NC 3.0 (non-commercial)** | Neither. Found in this check. | **Opened.** [Registry record for v6](https://api.datacite.org/dois/10.17632/9yvrzxktmr.6) and [Mendeley v6](https://data.mendeley.com/datasets/9yvrzxktmr/6), published 9 Dec 2024. Versions 4 and 5 say CC BY 4.0. The data paper points readers to version 6. Both researchers wrote that the deposit's licence field is the one that goes with the files; that field changed one month after v5. |
| The MASAQ data paper says CC BY 3.0 | Both, snippet | **Now Opened** through [Europe PMC](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11741905/fullTextXML): "made available under the Creative Commons Attribution 3.0 License". So there are three labels: 4.0 (v5 record), 3.0 (both papers), non-commercial 3.0 (v6 record). |
| MASAQ holds a root for each word | Both, from one phrase in the parser paper | **The authors' two papers differ.** The [parser paper](https://aclanthology.org/2025.clrel-1.7.pdf) lists "root" as an example of what the annotations include. The [data paper](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11741905/fullTextXML) says "18 columns" and names them; none is a root, and the word "root" does not appear in it. The [record](https://data.mendeley.com/datasets/9yvrzxktmr/5) says 20 columns and names none, so two columns are named nowhere I opened. I did not open the data. **Read the header of the file we hold.** |
| MASAQ's roots are independent of the Quranic Arabic Corpus | B raised it as "not established"; A silent | **Not stated either way.** The [data paper](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11741905/fullTextXML) says annotators reviewed "the automatic morphological analysis output" and does not name the tool. It cites the corpus only as earlier work. Ask the authors. |
| Camel Morph's database holds roots | Both: "not confirmed" | **Now Opened.** [Paper](https://aclanthology.org/2024.lrec-main.240.pdf): root is one of the extra fields of each dictionary entry, and roots "were manually checked". Flag: its dictionary forms were first drawn from two older analysers (CALIMA-Star, which extends SAMA). The README still labels the release CC BY 4.0. |
| quran-tajweed's program code has no licence | A only | **Opened.** GitHub's [record](https://api.github.com/repos/cpfair/quran-tajweed) shows no licence, and the repository has no licence file. The CC BY 4.0 sentence speaks only of "this data file". |
| Quran.com's tajweed font colours are based on the Dar al-Ma'rifah mushaf | Neither. Found in this check. | **Opened.** [QUL's page for that font data](https://qul.tarteel.ai/resources/quran-script/v4-glyphs-with-tajweed-word-by-word) says the colours are "based on" the Dar al-Ma'rifah Tajweed Quran, and that the maker allows free non-commercial use; commercial use needs his written permission. [Quran.com's note](https://quran.com/product-updates/introducing-the-new-tajweed-mushaf) (A only, Opened) names the same maker and no reviewer. |
| Quran Foundation lets apps bundle font files and page images | Neither. Found in this check. | **Opened.** Same [terms](https://api-docs.quran.foundation/legal/developer-terms/): fonts and page images may be cached or bundled with credit and an active developer account. This is narrower than "nothing may be bundled", and it does not settle the font maker's own terms above. |
| Mushaf-Learning tajweed data: "no stated method, text base or review" | B only | **The source says something else.** [README](https://github.com/Mushaf-Learning/quran-tajweed) (Opened): "Primary annotations: cpfair/quran-tajweed (CC BY 4.0)". It also ships a "Dar Al-Maarifa standard" colour set. Labelled MIT. So it is quran-tajweed's data under a new label, and it carries the same open question. |
| Tanzil credits its root list to a research centre in Qom | A only | **Opened.** [Credits page](https://tanzil.net/docs/credits): "Quran Roots: Computer Research Center of Islamic Sciences". Twelve named people verified the text. |
| Zekr's root list is under the GPL | A only, snippet | **Snippet.** A's source was a search result for [a repository built on Zekr's list](https://github.com/AbstractThinker0/quran-roots). Not opened. The [2010 corpus paper](https://aclanthology.org/www.mt-archive.info/LREC-2010-Dukes.pdf) (Opened) calls Zekr "open source" and names no licence. |
| quranic-phonemizer: MIT code that computes tajweed for Hafs and Warsh, built on QUL's text | A only | **Opened.** [Repository](https://github.com/QUD-Technologies/quranic-phonemizer): MIT; credits QUL's Qur'an script. Its README describes no reciter review; I did not read its paper. |
| Basharat and Amin: rules written as a program matched quran-tajweed at 94% | B only | **Opened.** [Paper](https://www.semantic-web-journal.net/system/files/swj2768.pdf): five tajweed experts, most chosen for their certificates, checked facts about letters. The rule marks were compared only with the quran-tajweed file (overall score 0.94). B's reading holds: that is two programs agreeing. It is a journal submission; I did not confirm it was published. |
| "Where scholars differ, the simplest reading is used" (MASAQ) | B only | **Opened, but misplaced.** The sentence is about grammatical roles, not roots. B also listed it under roots. |
| Abd al-Baqi's concordance is arranged by root | Both, from memory | **Opened, one source.** [IslamOnline article](https://islamonline.net/archive/%D9%85%D8%AD%D9%85%D8%AF-%D9%81%D8%A4%D8%A7%D8%AF-%D8%B9%D8%A8%D8%AF-%D8%A7%D9%84%D8%A8%D8%A7%D9%82%D9%8A-%D9%88%D9%81%D9%87%D8%B1%D8%B3%D8%A9-%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86/): words in alphabetical order, each traced to its root; built on Flügel; the Egyptian national library approved its printing. Their agreement was not evidence; this page is. |
| Abd al-Baqi leaves out particles and pronouns | A from memory, B from a snippet | **Snippet.** A search summary of [Jalghum's introduction](https://static.tafsir.net/publication/7057.pdf) says so. The file did not load for me. |
| Jalghum's concordance includes particles and pronouns; 2 volumes, 1,458 pages | Both, snippet | **Snippet.** [The publisher's file](https://static.tafsir.net/publication/7057.pdf) did not load for me either. |
| A 1986 supplement covers the particles and pronouns (Amayra and al-Sayyid) | B only, snippet | **Snippet.** [The article about it](https://mala.journals.ekb.eg/article_383111_00a42b832749ea56fef189356816da52.pdf) refused the request. |
| No concordance exists as open data | Both: "not found" | **Not found** by either, or by me. An absence, not a proof. |
| Flügel's 1842 concordance scan is public domain | Both, snippet | **Could not open.** [The Halle library's site](https://opendata.uni-halle.de/) answers automated readers with a bot check. Neither researcher gave the record's address. |
| IslamQA 126897: copying the coloured mushaf needs the publisher's permission | A only | **Opened.** [Page](https://islamqa.info/en/answers/126897): a religious opinion. It treats the colour method as the makers' right, with an exception where the publisher offers no such format. It also says specialists have pointed out mistakes in that mushaf. |
| US copyright does not cover ideas, methods or systems | A only | **Opened.** [Circular 33](https://www.copyright.gov/circs/circ33.pdf) lists "any idea, procedure, process, system, method of operation". What that means for colour coding is A's reading, not the circular's. |
| Indonesian colour schemes differed until a 2011 guideline | A only | **Opened.** [Journal article](https://jurnalsuhuf.kemenag.go.id/suhuf/article/download/587/219), abstract. |
| Hafs has routes that differ on pauses and madd length | B only | **Opened.** [IslamQA 298693](https://islamqa.info/ar/answers/298693) says the pause of Hafs differs by route. |
| Al-Azhar reviews a printed mushaf in two stages, three checks | B only | **Opened.** [Youm7, 29 May 2019](https://www.youm7.com/story/2019/5/29/%D8%A7%D9%84%D8%A8%D8%AD%D9%88%D8%AB-%D8%A7%D9%84%D8%A5%D8%B3%D9%84%D8%A7%D9%85%D9%8A%D8%A9-%D9%8A%D9%88%D8%B6%D8%AD-%D9%85%D8%B1%D8%A7%D8%AD%D9%84-%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D8%A7%D9%84%D9%85%D8%B5%D8%AD%D9%81-%D8%AD%D8%AA%D9%89-%D8%A5%D8%B5%D8%AF%D8%A7%D8%B1-%D8%AA%D8%B5%D8%B1%D9%8A%D8%AD-%D8%A7%D9%84%D8%AA%D8%AF%D8%A7%D9%88%D9%84/4264095): text, spelling, marks; then a permit. Apps are not mentioned. |
| Quran Foundation names one resident scholar | B only | **Opened.** [quran.foundation](https://quran.foundation/). No checking process for text, roots or tajweed is described. |
| alquran.cloud shows 14 colour classes and no licence | A only | **Opened.** [Page](https://alquran.cloud/tajweed-guide): 14 distinct colours across 17 rule names, so A's count holds. No licence; footer "© Islamic Network and contributors". |
| An app says it was "checked by prominent Quran scholars who have the Sanad", unnamed | B only, snippet | **Snippet.** An app-store listing; self-reported; no names, no scope. No link was recorded. |
| The "Quran Majeed" app says it is accredited by the King Fahd Complex and al-Azhar's mushaf committee | A only, snippet | **Snippet.** Self-reported in an app-store listing. No link was recorded, and no published approval route for apps was found by either researcher. |
| Quran Foundation: "Our scholarly team reviews our content" | A only | **Opened.** The sentence is in the [developer terms](https://api-docs.quran.foundation/legal/developer-terms/). It names no one and describes no process for tajweed or roots. |
| The King Fahd Complex has a scholarly committee and reviews digital copies | A only | **Not re-checked.** A opened [Saudipedia](https://saudipedia.com/en/king-fahd-glorious-quran-printing-complex), which is not the Complex's own page. |
| arXiv 2509.00094 encodes tajweed rules in a "phonetic script" and uses expert reciters' audio | A only | **Opened (abstract).** [Abstract](https://arxiv.org/abs/2509.00094v1): recordings come from expert reciters. It does not say who checked the rule encoding. |
| obadx/quran-muaalem has its own licence with extra terms | A only | **Partly opened.** GitHub's [record](https://api.github.com/repos/obadx/quran-muaalem) shows a non-standard licence. I did not read the terms. B could not open the project. |
| الجدول في إعراب القرآن وصرفه (al-Jadwal fi I'rab al-Qur'an wa-Sarfih), Mahmud Safi, gives the word form of each word | A only, snippet | **Not re-checked.** A's source was a [Shamela card](https://shamela.ws/book/22916). A reference a reviewer might use; not data we may copy. |
| A 2013 King Saud University study reports 100% for the tajweed rules it coded | B only, snippet | **Snippet.** [Listing](https://fac.ksu.edu.sa/ar/aalfaries/publication/73021). Measured against its own answer text. |
| A Haifa University analysis of the Qur'an scored about 86% | B only | **Opened.** The [2013 corpus paper](https://eprints.whiterose.ac.uk/id/eprint/81650/1/SupervisedCollaborationSyntacticAnnotation.pdf) cites that figure. The Haifa work itself and its licence were not opened. |
| A South Asian "Colour Coded Quran" uses another scheme (red for ghunnah, green for heavy letters) | B only, snippet | **Snippet.** No link was recorded. It supports "schemes differ", which is already confirmed from opened pages. |
| Al-Azhar's committee discussed digital copies of the mushaf in July 2026 | B only, snippet | **Could not open** ([Ahram](https://gate.ahram.org.eg/News/5810693.aspx) refused B). No approval route for apps was found. |
| "A 1994 patent has run out", "a Syrian patent does not reach the US", "Abd al-Baqi is free in Egypt since 2019" | Both, as their own sums | **Inference, not a finding.** See "What this does not settle". |
| Cost and hour estimates (books under $200 to $300; 20 to 100 reviewer hours) | Both, as their own estimates | **Not checked.** No source. |
| Words with two argued roots (ism, insan, shaytan and others) | Both, from memory; A has one snippet | **Not checked.** A list for the shaykh to confirm, not a finding. |
| Titles, dates and publishers of the other books (al-Raghib, Jabal, Cairo Academy, Suwayd, Kassis, Badawi, the teaching poems) | Both, snippet or memory | **Not re-checked.** Low risk: they are references to buy, not data. |

## Could not open

- The King Fahd Complex's own usage terms. The old pages ([font introduction](https://fonts.qurancomplex.gov.sa/wp02/en/?p=19), [digital mushaf](https://qurancomplex.gov.sa/en/?p=138)) return "not found" and have no archive copy. The [new site](https://fonts.qurancomplex.gov.sa/fonts) is in trial launch. Its font list and its [Hafs font page](https://fonts.qurancomplex.gov.sa/fonts/hafs) show no terms, and its developer platform is marked "coming soon". I did not open the font download itself.
- Dar al-Ma'rifah's live sites (easyquran.com, easyquranstore.com, fliphtml5.com): blocked. Read through archive copies from 2020 and 2022, so they may be out of date.
- The publisher's Arabic store pages (tajweedquran-store.com, easyquran-lb.com): server error. A's "28 rules" line is confirmed on [almuneerquran.com](https://almuneerquran.com/engb/) instead.
- Jalghum's concordance on the Tafsir Center site (static.tafsir.net, tafsir.net): did not load.
- The journal article on the particles supplement (mala.journals.ekb.eg): refused.
- The Halle library record for Flügel's scan: bot check.
- Any patent-office record, and any court text, for the colour-coding patents. Nobody found one.

## Q1 Books and data sets

### Roots

| Source | What it holds | Data or print | Rights (as the page states them) | Checked how |
|---|---|---|---|---|
| المعجم المفهرس لألفاظ القرآن الكريم (al-Mu'jam al-Mufahras li-Alfaz al-Qur'an al-Karim), Muhammad Fu'ad Abd al-Baqi, Cairo 1945 | Each word traced to its root, with its verses. Said to leave out particles and pronouns. | Print | No rights page found. Author died 1968; Egyptian term is life plus 50 years. | Arrangement Opened (one article). Particles: Snippet. |
| المعجم المفهرس الشامل لألفاظ القرآن الكريم (al-Mu'jam al-Mufahras al-Shamil), Abdullah Jalghum, Tafsir Center | Said to add particles and pronouns and to correct Abd al-Baqi | Print | Recent work | Snippet |
| معجم الأدوات والضمائر في القرآن الكريم (Mu'jam al-Adawat wa al-Dama'ir), Amayra and al-Sayyid, 1986 | Said to cover the particles and pronouns | Print | Recent work | Snippet (B only) |
| نجوم الفرقان في أطراف القرآن (Nujum al-Furqan), Gustav Flügel, Leipzig 1842 | By root; old verse numbers | Scan | Scan said to carry a public-domain mark | Could not open |
| المفردات في غريب القرآن (al-Mufradat fi Gharib al-Qur'an), al-Raghib al-Isfahani | Meanings by root; not every occurrence | Print; text copies online | Old text; modern editions carry their own claims | Not re-checked |
| المعجم الاشتقاقي المؤصل (al-Mu'jam al-Ishtiqaqi al-Mu'assal), Muhammad Hasan Jabal | Core meaning for each Qur'anic root | Print | Recent work | Not re-checked |
| Lane's Arabic-English Lexicon | Root dictionary; the Quranic Arabic Corpus team verified roots against it | Scans | Not checked | Use by the corpus: Opened |
| MASAQ (University of Jordan) | Word parts and grammar for every word. **Root column in doubt.** | Data | v5 CC BY 4.0; v6 CC BY-NC 3.0; papers say CC BY 3.0 | Opened |
| Camel Morph MSA (NYU Abu Dhabi) | General Arabic analyser; entries hold a root | Data | Data CC BY 4.0; code MIT | Opened |
| QUL word-root file (Tarteel) | Root per word | Data | "GNU GPL + Corpus terms"; from the Quranic Arabic Corpus | Opened (page only) |
| Quranic Arabic Corpus | Roots imported from Zekr, then verified against Lane | Data | [Its licence page](https://corpus.quran.com/license.jsp) shows the GNU General Public License | Opened (papers and licence page only) |
| Tanzil root list | Credited to a research centre in Qom | Data | Not stated | Credit Opened |
| QuranMorph (Birzeit) | Dictionary form and word class. No roots. | Data | None named | Opened |

**What to buy as a checking reference.** Abd al-Baqi's concordance is the reference both researchers chose, and the one article I opened supports how it is arranged. Whether it skips particles rests on a snippet, so confirm that with the book in hand before buying a second one. If it does, Jalghum's concordance or the 1986 supplement fills the gap; neither was opened. For words with two argued roots, both researchers suggest al-Raghib and Jabal; B adds Lane, which the Quranic Arabic Corpus team used for the same job.

**What can power the feature as data.** Only our own table. Camel Morph's licence is confirmed. MASAQ's is not settled: three labels, the newest non-commercial, and no root among the 18 columns its data paper names. QUL's root file and the Quranic Arabic Corpus are under the GPL, which is the problem the project already knew about.

**What must not be copied.** No source says that buying a book gives a right to build data from it. Do not key in or scan a concordance to make the table. Do not take QUL's root file as "a different source": its own page says it is the Quranic Arabic Corpus.

### Tajweed

| Source | What it holds | Data or print | Rights (as the page states them) | Checked how |
|---|---|---|---|---|
| مصحف التجويد (Mushaf al-Tajwid), Dar al-Ma'rifah, Damascus | Every letter coloured: reds for length, green, blues, grey; "28 rules" | Print | "Patented in 1994"; all rights reserved. Memoir: Syrian patents 4474 (1994) and 5274 (2003). | Opened; memoir via Archive |
| التجويد المصور (al-Tajwid al-Musawwar), Ayman Suwayd | Teaching book with drawings; not letter by letter | Print | Recent work | Not re-checked |
| تحفة الأطفال (Tuhfat al-Atfal) and المقدمة الجزرية (al-Muqaddimah al-Jazariyyah) | The rules, as teaching poems | Text | Old texts | Not re-checked |
| quran-tajweed (Collin Fair) | Rule spans for Hafs, made by a program | Data | Data file CC BY 4.0; code has no licence; built using the Dar al-Ma'rifah mushaf among others | Opened |
| Mushaf-Learning/quran-tajweed | The same data, relabelled; includes a Dar al-Ma'rifah colour set | Data | Labelled MIT | Opened |
| Quran.com tajweed font (on QUL as "V4 Glyphs with Tajweed") | Per-page fonts with coloured letters | Fonts and codes | Colours based on Dar al-Ma'rifah; non-commercial; commercial use needs the maker's written permission | Opened |
| QUL "QPC Hafs Tajweed" text | Text with tajweed marks, for the Complex's Hafs font | Data | [QUL's page](https://qul.tarteel.ai/resources/quran-script/qpc-hafs-tajweed) credits it to the King Fahd Complex and labels it with the Complex's font licence, which QUL sums up as free to use, copy and distribute, including in commercial work, and never to sell or change. It credits no one for the tajweed marks. | Opened (page only). The Complex's own terms: could not open. |
| Quran Foundation API | Tajweed-marked text, live | Live service | Revocable; one-week storage limit; no prepackaged bundle | Opened |
| alquran.cloud | 17 rule names in 14 colours | Live service | No licence shown | Opened |
| quranic-phonemizer | Program that works out rules for Hafs and Warsh | Code | MIT; built on QUL's text | Opened |
| Tanzil text | The text the letter positions sit on | Data | Unchanged copies, credit, link | Opened |
| King Fahd Complex text and fonts | The Madinah text | Data and fonts | Own terms not found; third-party copies differ | Could not open |

**What to buy as a checking reference.** The Dar al-Ma'rifah mushaf, for a reciter to read beside ours, and a teaching book the reciter trusts. Both are for checking by eye, not for copying.

**What can power the feature as data.** Our own rules, written from the classical teaching texts and run over our own page text. Both researchers reach this. The sources support the reason for most ready-made sets: three name Dar al-Ma'rifah as a source (quran-tajweed, its relabelled copy, the Quran.com tajweed font), one forbids bundling (Quran Foundation), one shows no licence (alquran.cloud). One does not fit: QUL's "QPC Hafs Tajweed" text carries a label that QUL reads as allowing free copying. Neither researcher examined it, and the Complex's own terms could not be opened, so it is a lead to ask the Complex about, not a source to ship. quran-tajweed and quranic-phonemizer are useful to compare against.

**What must not be copied.** The Dar al-Ma'rifah pages and its exact colour set. The Quran.com tajweed font in a paid or commercial app without its maker's written yes. Quran Foundation text inside the app bundle.

## Q2 Annotation

### Roots

**What a qualified person confirms**

1. The root of each of the roughly 1,600 unsettled words.
2. For a word with two argued roots: both roots, and which one the panel shows.
3. What to do with words that have no root: particles, pronouns, borrowed names.
4. A random sample of the words the two sources agreed on (B suggests 500), to measure how often agreement is still wrong.

**Shape of each record**

Word position (chapter, verse, word) · root chosen · other argued root, if any · book and entry relied on · who decided · date · status (settled, disputed, no root).

**How other projects checked theirs**

| Project | What they did | Source |
|---|---|---|
| Quranic Arabic Corpus | A program first. Two people in turn: the first changed 28% of words, the second 1.3%. Then over 2,000 approved corrections from volunteers, each reviewed by a linguist. Roots were imported, not typed in. | [2010 paper](https://aclanthology.org/www.mt-archive.info/LREC-2010-Dukes.pdf), Opened |
| Quranic Arabic Corpus, later | About 100 volunteers; a few promoted to supervisors with a veto. No agreement score; they measured against reference books. Accuracy on a fixed sample rose 77.2% → 89.6% → 92.5% → 96.9% → 98.7% over a year. In a dispute each side cites a book; if both do, the reference book wins. Roots are verified against Lane's Lexicon. | [2013 paper](https://eprints.whiterose.ac.uk/id/eprint/81650/1/SupervisedCollaborationSyntacticAnnotation.pdf), Opened |
| MASAQ | Four postgraduates reviewed a program's word analysis, then added grammar roles in a custom tool, then an error-correction pass. No score published. | [data paper](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11741905/fullTextXML), Opened |
| QuranMorph | Three linguists confirmed or replaced a tool's suggestion for each word. No roots, no score, no dispute rule. | [paper](https://arxiv.org/html/2506.18148v1), Opened |

None of the three publishes an agreement score between reviewers. Both researchers suggest the same improvement: two reviewers work apart, a third rules on splits, each ruling cites a book, and the score is published.

### Tajweed

**What a qualified reciter confirms**

1. The rule list and the name of each rule.
2. The route of Hafs the colours follow, and so each madd's length and the pause places. (Routes differ: [IslamQA 298693](https://islamqa.info/ar/answers/298693), Opened.)
3. The exception words that no general rule covers. The one study that tested this traced its misses to a few such words it had not coded, and to overlaps between two nasal-sound rules ([Basharat and Amin](https://www.semantic-web-journal.net/system/files/swj2768.pdf), Opened).
4. Stopping: the colours assume the reader carries on. Decide what a verse end shows. (B only.)
5. A sample of every rule, then whole pages letter by letter.
6. The colour key.

**Shape of each record**

Verse · start and end letter position in our own page text · rule · length class where it applies · whether it holds only when continuing or also when stopping · who checked · date.

**How other projects checked theirs**

| Project | What they did | Source |
|---|---|---|
| quran-tajweed | A program. No checking described. | [README](https://github.com/cpfair/quran-tajweed), Opened |
| Basharat and Amin | Five tajweed experts checked facts about letters. The rule marks were compared with the quran-tajweed file only. | [paper](https://www.semantic-web-journal.net/system/files/swj2768.pdf), Opened |
| Quran.com tajweed font | Names its developers. Names no reciter. | [QUL page](https://qul.tarteel.ai/resources/quran-script/v4-glyphs-with-tajweed-word-by-word), Opened |
| quranic-phonemizer | A program. Its README describes no review. | [repository](https://github.com/QUD-Technologies/quranic-phonemizer), Opened |
| Dar al-Ma'rifah (print) | Al-Azhar academy approval in 1999, and letters from named Syrian reciters. | [publisher (Archive)](http://web.archive.org/web/20221014190657/https://easyquran.com/en/intro.htm); [IslamQA 95430](https://islamqa.info/ar/answers/95430), Opened |

**Did any project report a qualified reciter checking per-letter data?** None found for per-letter data. A found none, B found none, and one more search of mine found none. That is three searches, not a proof that none exists. Two apps claim a scholarly check or an accreditation in their store listings; both are self-reported snippets with no names and no scope. The print mushaf is the only item with a named scholarly approval.

Colour schemes differ between sources (Opened: Dar al-Ma'rifah colours heavy letters and groups by length; alquran.cloud and quran-tajweed colour by rule name). So our key is a choice to put to the reciter, not a standard to look up.

## Q3 Questions for a shaykh

### Roots

| # | Question | If yes | If no |
|---|---|---|---|
| 1 | Which book should settle a root when ours is unsure? | That book becomes the reference in every record, and we buy it. | We keep two references and record which one each ruling used. |
| 2 | When a word has two argued roots, should a hafiz see both families? | The record holds two roots, and the panel shows both, marked. | One root is shown; the other is kept in the record only. |
| 3 | Should particles, pronouns and names (of Allah, of prophets) appear in the panel? | We need the particles reference, and the panel needs a way to handle very common words. | Those words are marked "no root" and the panel skips them. |
| 4 | Does "same root" risk suggesting a shared meaning where there is none? | The panel's wording changes, or it adds a short note. | The plain label stays. |
| 5 | Is this list of two-root words right, and what is missing? | The list becomes a fixed set we handle by hand. | We correct it before any ruling starts. |

### Tajweed

| # | Question | If yes | If no |
|---|---|---|---|
| 6 | Is colouring letters by rule acceptable to you as a revision aid? | We build it. | Tajweed colours stay out, or stay a setting that is off. |
| 7 | Which book should be our written reference for the tajweed rules? | Our rules are written from that book, and each rule cites it. | We cite the classical teaching poems and record the reciter's own ruling for each rule. |
| 8 | Which route of Hafs should the colours follow, and what should the app call it? | One route is named in the app and fixes every madd length and pause. | We cannot ship lengths; we colour the rule class only. |
| 9 | Which rules help a hafiz who is revising, and which must not be shown? | The rule list shrinks to those. | We show the full list with a way to switch groups off. |
| 10 | Should colours show continuing recitation only? | Verse ends keep the "continuing" colour, with a stated note. | We need a second set of marks for stopping. |
| 11 | Here is our list of exception words. Is it complete? | The list is fixed and tested. | We add the missing words before the sample check. |
| 12 | Is our own colour key acceptable? | We ship it. | We change it to what the reciter can read, still not the publisher's set. |
| 13 | Will you read these sample pages letter by letter and mark every error? | The error count becomes our published accuracy. | We find another reviewer before saying anything about checking. |

### The app as a whole

| # | Question | If yes | If no |
|---|---|---|---|
| 14 | What do huffaz get wrong most when revising, and what do apps get wrong? | The answer reorders what we build first. | No change. |
| 15 | What wording keeps the app from looking like a replacement for a teacher? | That wording goes in the app. | We write our own and show it to them. |
| 16 | May we name you, and what must you see before we say "reviewed by"? | A named, dated sign-off with its scope. B found no app that publishes one (search results only). | We describe the method and name no one. |
| 17 | How should readers report a suspected error, and who rules on it? | An in-app report route and a named person to decide. | Reports come to us and wait for the next review. |

A's question "what would make you refuse to recommend this app?" is kept as the closing question; its answer feeds every row above.

## What this does not settle

These are open. Each needs a written answer from the rights holder, or a lawyer.

- **Which MASAQ licence applies to the files we hold.** Version 5 says CC BY 4.0, version 6 says CC BY-NC 3.0, the papers say CC BY 3.0. Whether a version 5 download keeps its label after the newer version changed is a legal question. Ask the authors in writing.
- **Whether MASAQ holds roots at all, and where they came from.** The data paper names 18 of 20 columns and none is a root. If our table takes roots from MASAQ, find out which column, and ask the authors whether any of it came from the Quranic Arabic Corpus.
- **Whether Camel Morph's older sources limit its release.** Its paper says entries were first drawn from two earlier analysers. The README labels the release CC BY 4.0. No page says more.
- **Whether quran-tajweed's CC BY 4.0 label can cover data built from the Dar al-Ma'rifah mushaf.** The author's permission covers what he owns. No page answers the rest.
- **Whether any patent on colour coding is in force anywhere.** Only the publisher's own statements and its founder's memoir were found. No patent-office record, no country besides Syria, no expiry date. "It has run out" and "it does not reach the US" are the researchers' own inferences.
- **Whether the 2005 Lebanese ruling matters to us.** By the memoir it concerned a rival's patent. No court text was opened.
- **Whether copyright in the publisher's pages reaches a colour scheme or a rule list.** A cites the US Copyright Office on methods and systems. Applying that here is a legal judgement.
- **Whether Abd al-Baqi's concordance is free to use.** The Egyptian term is confirmed. Its status in the US, and any rights in a modern reprint's layout, are not.
- **What the King Fahd Complex allows.** Its own terms could not be opened, and the copies differ. Ask the Complex in writing.
- **How far the King Fahd Complex font licence reaches.** QUL puts the tajweed-marked Hafs text under that label. Whether the label covers the marked text, and an app that ships it, is for the Complex to say.
- **How Tanzil's label fits its terms.** The page says "Creative Commons Attribution 3.0" and also forbids changes. Follow the stricter line until Tanzil says otherwise.
- **Whether using the Quran.com tajweed font in a free app counts as non-commercial** if the app later charges. Ask its maker.
- **The religious question.** IslamQA 126897 is one opinion, and it says to seek the publisher's permission. A shaykh may answer differently.
