# The ETL: what turns what into what, and what checks it

> The shape of the pipeline, in five diagrams. Every piece of this is already written down
> somewhere — this is the only place the *shape* is. Read it before adding a build script,
> a gate, or a corpus.

**Status:** design of record for the ETL as a whole — the fifteen scripts in
[`packages/etl/scripts/`](../../packages/etl/scripts), the seven vendored sources they read,
the shards they write into `apps/web/public/assets/**`, and the 23 gates that fence them.

## How to read this, and what it is not

**This restates nothing.** Every corpus's provenance is in its own `PROVENANCE.md`, every
licence in [`SOURCES.md`](../../SOURCES.md), every code pointer in
[`docs/map.json`](../map.json), and the two hardest joins have design docs of their own —
[`word-indexing.md`](word-indexing.md) for print↔QAC and
[`encoding-inspector.md`](encoding-inspector.md) for the four encodings. If a number appears
here it is quoted from a pin file, and the pin file is named.

What is missing without this document is the question a newcomer actually asks first, which
none of those five answers: *what runs, in what order, and what would catch it if it were
wrong?* You currently have to read all five and hold them in your head. That is the gap.

**One idea underlies all five diagrams.** A mus'haf page in this app is 604 SVG files of
anonymous outlined `<path>` elements. There is no letter in them, no word, no ayah — nothing
a program can point at. Every script below exists to give those paths names, and every gate
exists because a name that is quietly wrong is worse than no name at all.

---

## ① The spine: source → shard → app

Seven vendored inputs, seven writers, six shard trees. Nothing else in the repo writes
`apps/web/public/assets/**`.

```mermaid
flowchart TB
  classDef src fill:#f6f3ec,stroke:#b8ab8f,color:#3a3428
  classDef script fill:#e8eef5,stroke:#7d94ab,color:#22303c
  classDef shard fill:#eaf2ea,stroke:#7fa383,color:#24352a
  classDef cache fill:#f5eded,stroke:#b89393,color:#3c2626

  subgraph S["vendored sources · packages/etl/data/**"]
    direction TB
    pin_page["quran-svg.pin.json<br/>KFGQPC Hafs pages"]:::src
    pin_lig["ligature-svg.probe.json<br/>ligature corpus pin"]:::src
    mut["mutashabiha_data.json<br/>look-alike ayahs"]:::src
    morph["quranic-corpus-morphology-0.4.txt<br/>QAC morphology"]:::src
    taj["tajweed.hafs.uthmani-pause-sajdah.json<br/>codepoint offsets"]:::src
    meta["quran-data.xml<br/>structural tables"]:::src
    qa["verified-edges.json<br/>human verdicts"]:::src
  end

  cache[("data/pages/.cache/words<br/>380 MB · gitignored<br/>never committed")]:::cache

  vend["vendor-pages.mjs"]:::script
  extr["extract-pages.mjs"]:::script
  bw["build-words.mjs"]:::script
  ba["build-alignment.mjs"]:::script
  badj["build-adjacency.mjs"]:::script
  br["build-roots.mjs"]:::script
  bt["build-tajweed.mjs"]:::script

  pages["assets/pages/hafs-kfqc/*.svg<br/>604 pages"]:::shard
  man["assets/manifest.json<br/>+ data/pages/ayah-pages.json"]:::shard
  words["assets/words/hafs-kfqc/**<br/>91,451 boxes"]:::shard
  align["data/pages/word-alignment.pin.json<br/>print↔QAC"]:::shard
  adj["assets/adj/**<br/>114 shards"]:::shard
  roots["assets/roots/**"]:::shard
  skins["assets/skins/hafs-kfqc/tajweed/**"]:::shard

  app(["@hifth/core reads these at runtime"])

  pin_page --> vend --> pages --> extr --> man
  pin_lig --> cache --> bw
  pages --> bw --> words
  bw --> pinw["word-boxes.pin.json"]:::shard
  morph --> ba --> align
  words --> ba
  mut --> badj --> adj
  man --> badj
  morph --> bvt["build-verbatim-twins.mjs"]:::script --> vtwin["verbatim-twins.json<br/>636 twin pairs<br/>numbers only"]:::src --> badj
  man --> br
  morph --> br --> roots
  align --> br
  taj --> bt --> skins
  man --> bt
  meta --> qm["core: AYAH_COUNTS,<br/>JUZ_STARTS, HIZB_STARTS"]:::shard
  qa -.->|"checked against, never built from"| adj

  pages --> app
  man --> app
  words --> app
  adj --> app
  roots --> app
  skins --> app
  qm --> app
```

Three things this picture is for.

**`manifest.json` is the hub.** Three of the five build scripts read it, because it is where
an ayah key first becomes a page and a polygon. Change its shape and you have changed
adjacency, roots and tajweed at once.

**The ligature cache is a source that never becomes a shard.** 380 MB of per-word SVG,
gitignored, and the only things that leave it are numbers — box geometry in `assets/words/`
and the print↔QAC map. It is also why `build-words.mjs` and both word-facing probes have
nothing to read on a clean checkout, and why none of them is a gate. See ④.

**`verified-edges.json` points the wrong way on purpose.** It is the one input that is never
built from — it is a fixture of human verdicts that `gate:verified-edges` replays against
whatever the ETL just produced. Every other gate is structural and proves the pipeline is
deterministic; this one is the only one that knows whether the output is *true*.

**`build-verbatim-twins.mjs` builds a shard-feeder, not a shard.** It is the one build step
that writes into `packages/etl/data/**` rather than `assets/**`: it reads the morphology
corpus, groups every verse by its rasm skeleton (the same per-word normalisation the edge
builder compares on), and writes `verbatim-twins.json` — 636 pairs of verse *numbers* and
nothing else. `build-adjacency.mjs` then reads that intermediate and joins each pair as a
`twin` look-alike edge, so the existing span pass washes the whole verse. Structurally it is
the twin of `build-alignment.mjs`, which likewise writes a committed pin that a later writer
(`build-roots.mjs`) consumes. Two things make it worth its own box. It closed a real gap —
the app's phrase-built look-alike set had almost none of these whole-verse repeats, the
hardest verses of all for a memoriser to keep apart — and it closed it **from our own
vendored bytes**, so ④'s boundary held: the morphology text was read in memory and only verse
numbers were written. The outside similarity library (`probe-qul-rulers.mjs`) was the ruler
that *confirmed* the set (636 found against its 635), never the source it was copied from. The
decision this implements is [`similar-ayah-enrichment.md`](similar-ayah-enrichment.md).

---

## ② The four encodings, and the three joins between them

The same word is described four times in this repo, in four incompatible units. Everything
hard in the ETL is one of the three joins between them.

```mermaid
flowchart LR
  classDef enc fill:#f6f3ec,stroke:#b8ab8f,color:#3a3428
  classDef join fill:#e8eef5,stroke:#7d94ab,color:#22303c

  e1["① the printed page<br/>anonymous SVG paths<br/>604 files"]:::enc
  e2["② the print's own words<br/>data-hafs + word index<br/>86,965 words"]:::enc
  e3["③ the QAC word index<br/>Buckwalter segments<br/>77,429 words"]:::enc
  e4["④ Tanzil codepoint offsets<br/>{rule, start, end}<br/>60,057 annotations"]:::enc

  e1 -->|"join A · build-words.mjs<br/>91,451 boxes on our frame<br/>gate:words"| e2
  e2 -->|"join B · build-alignment.mjs<br/>6,232 exact + 4 named<br/>9,533 joins, 1 split · gate:align"| e3
  e2 -->|"join C · lib/tajweed-fold.mjs<br/>8 corrections, 99.86%<br/>10 named residual ayahs"| e4
```

| | join A | join B | join C |
|---|---|---|---|
| **relates** | page geometry ↔ print words | print words ↔ QAC words | print words ↔ Tanzil codepoints |
| **written by** | `build-words.mjs` | `build-alignment.mjs` | `lib/tajweed-fold.mjs` |
| **pinned in** | `word-boxes.pin.json` | `word-alignment.pin.json` | `tajweed-words.probe.json` |
| **fenced by** | `gate:words` | `gate:align` | *nothing — it is a probe* |
| **residual** | 0 | 4 named exceptions | 10 named ayahs |

**Join C is the one without a gate, and that is deliberate.** It is measured by
`probe-tajweed-words.mjs` rather than enforced, because it reads the gitignored cache and
would fail on any clean checkout for reasons that have nothing to do with correctness. The
compensating discipline is that its residual is *named* rather than rated: `residual.named`
lists every one of the ten ayahs, and the probe prints `⚠` for any residual ayah the list
does not cover, so a moved pin announces itself instead of quietly widening.

**Why the counts differ at all.** 86,965 print words become 77,429 QAC words through 9,533
joins and 1 split — the print splits words the corpus keeps whole (and flags most of those
splits itself, `data-waw-alatf="true"`) and numbers pause marks as words where the corpus
has none. None of it is disagreement about the text. It is four groups of people making
different tokenisation choices for four different purposes, and the ETL's job is to measure
where they diverge rather than to smooth it over. [`word-indexing.md`](word-indexing.md) and
[`encoding-inspector.md`](encoding-inspector.md) carry the details this table compresses.

---

## ③ Where the gates sit

23 gates. Overlaying them on ① answers the question that matters when you are about to
change something: *if I break this, what tells me?*

```mermaid
flowchart TB
  classDef gate fill:#f7efe4,stroke:#c39a63,color:#3d2f1c
  classDef stage fill:#eef1f4,stroke:#96a3b0,color:#26303a

  subgraph V["the vendored bytes"]
    direction LR
    g_pages["gate:pages<br/>the SVGs are the pin, unedited"]:::gate
    g_assets["gate:assets<br/>the corpus has a number"]:::gate
    g_notext["gate:notext<br/>no &lt;text&gt; in any page"]:::gate
    g_license["gate:license<br/>every edition has a source"]:::gate
    g_lcopy["gate:license-copy<br/>the app's licence = SOURCES.md"]:::gate
  end

  subgraph B["the build output"]
    direction LR
    g_words["gate:words<br/>shards re-derive; boxes land"]:::gate
    g_align["gate:align<br/>print↔QAC still applies"]:::gate
    g_edges["gate:edges<br/>a hop shares words with its source"]:::gate
    g_vedges["gate:verified-edges<br/>human verdicts still hold"]:::gate
    g_qmeta["gate:quran-meta<br/>the hand-typed tables are the source"]:::gate
  end

  subgraph A["what the app ships and does"]
    direction LR
    g_budget["gate:budget<br/>150 KB gz"]:::gate
    g_i18n["gate:i18n"]:::gate
    g_params["gate:params"]:::gate
    g_priv["gate:revision-privacy<br/>the record never leaves the device"]:::gate
    g_gold["gate:golden-size"]:::gate
  end

  subgraph D["the documents"]
    direction LR
    g_map["gate:map"]:::gate
    g_uc["gate:use-cases"]:::gate
    g_iss["gate:issues"]:::gate
    g_val["gate:validation"]:::gate
  end

  subgraph M["the gates themselves"]
    direction LR
    g_gates["gate:gates<br/>every gate is actually invoked"]:::gate
    g_cia["gate:ci-artifacts<br/>every uploaded artifact exists"]:::gate
    g_tsrc["gate:text-sources<br/>no NUL byte in a source file"]:::gate
  end

  s1["vendored sources"]:::stage --> V --> s2["build scripts"]:::stage --> B --> s3["assets/** → the app"]:::stage --> A
  s2 -.-> D
  M -.->|"guard the guards"| V
  M -.-> B
  M -.-> A
```

**Three of them exist because something shipped broken and nothing noticed**, and those are
the ones worth understanding before adding a gate of your own:

- **`gate:edges`** — the hop corpus was off by one for four loops. 47.8% of edges pointed at
  the wrong ayah, and every structural gate passed the whole time, because the shards were
  perfectly deterministic renderings of a wrong answer. Determinism is not correctness.
- **`gate:gates`** — `gate:pages` shipped and then did nothing, because it was written but
  never wired into all three invocation lists. A gate nobody runs is a comment.
- **`gate:ci-artifacts`** — CI uploaded artifacts the repo had stopped producing, in plain
  sight, for several loops.

The pattern is the same each time: the failure was not in the check, it was in the space
*between* checks. That is the argument for this document existing at all.

---

## ④ The one-way boundary

The repo's load-bearing rule, stated once in `morphology.mjs`:

> Nothing this project vendors, and nothing it ships, is Quran text.

It survives contact with an ETL whose whole job is comparing texts, and the way it survives
is the most interesting structural fact in the pipeline.

**It used to be written unscoped** — *"there is no Quran text in this repo and there will not
be"* — and about the repository as a whole it was false. Twelve verses were typed into a source
file and shipped in the bundle; a pipeline test held a four-word phrase. Neither crossed this
boundary, which is exactly why the boundary did not catch them: they arrived by being typed.
The rule about the pipeline was true the whole time and is what the diagram below draws. The
rule about the tree needed a check of its own, and now has one — `gate:scripture`, which fails
on any run of three consecutive fully-vowelled words in any source file.

```mermaid
flowchart LR
  classDef out fill:#f6f3ec,stroke:#b8ab8f,color:#3a3428
  classDef inside fill:#eaf2ea,stroke:#7fa383,color:#24352a
  classDef wall fill:#f5eded,stroke:#b04a4a,color:#4a1f1f,stroke-width:2px

  subgraph OUT["outside · fetched, never committed"]
    lig["the ligature corpus<br/>380 MB of per-word SVG"]:::out
    tanzil["the Tanzil Uthmani text<br/>never fetched at all"]:::out
  end

  wall{{"gate:notext · gate:text-sources<br/>text may enter memory.<br/>only numbers may be written."}}:::wall

  subgraph IN["committed · numbers only"]
    boxes["box geometry<br/>x, y, w, h"]:::inside
    idx["word indices<br/>print ↔ QAC"]:::inside
    offs["codepoint offsets<br/>{rule, start, end}"]:::inside
    counts["counts and rates<br/>the pin files"]:::inside
  end

  lig -->|"read into memory,<br/>folded, discarded"| wall
  tanzil -.->|"reconstructed from the print's<br/>own data-hafs — never read"| wall
  wall --> boxes
  wall --> idx
  wall --> offs
  wall --> counts
```

**The dotted arrow is the part worth pausing on.** The tajweed annotations are codepoint
offsets into a Tanzil text this repo does not hold and will not fetch. The obvious way to
check whether an offset lands on the right letter is to read that text. Instead the fold
*reconstructs* it — folding the print's own per-word `data-hafs` into one string per ayah, in
memory, under eight named corrections — and writes only the arithmetic. So a question that
looks like it requires vendoring the text is answered without the text existing anywhere on
disk.

That is the shape of the constraint generally: it does not forbid the comparison, it forbids
the *residue*. Every script here reads more than it writes, and the difference is the rule.

---

## ⑤ The scripts that build nothing

Diagram ① is the whole of what writes `assets/**`. Most scripts in
`packages/etl/scripts/` never do — they measure, report, or are read *by* the ones that
build. Their outputs are pins, reports and a human's afternoon. The authoritative census of them
is [`etl-scripts.md`](etl-scripts.md), generated straight off the filesystem so it cannot go
short the way a hand-kept count did (see ⑦①); the diagram below draws only the ETL core, as an
illustration and not a tally, and a second family — the mark-registration harness that scores a
reader's marks into the validation ledger — grew up beside it and is listed in that generated
census rather than redrawn here.

```mermaid
flowchart LR
  classDef lib fill:#f0ecf5,stroke:#9a8bb0,color:#2e2637
  classDef rep fill:#e8eef5,stroke:#7d94ab,color:#22303c
  classDef out fill:#f7efe4,stroke:#c39a63,color:#3d2f1c

  subgraph L["read by the builders"]
    morph2["morphology.mjs<br/>MORPHOLOGY_PATH · TOTAL_AYAHS = 6236"]:::lib
  end

  subgraph R["reports · run by hand"]
    aud["audit-corpus.mjs<br/>are all 604 pages here and sane?"]:::rep
    smp["sample-edges.mjs<br/>20 stratified pairs, seeded"]:::rep
  end

  subgraph P["the ETL-core probes · read the gitignored cache"]
    p1["probe-ligature-print.mjs<br/>which print does it paginate?"]:::rep
    p2["probe-word-registration.mjs<br/>does a box land on our frame?"]:::rep
    p3["probe-tajweed-words.mjs<br/>do offsets hit print words?"]:::rep
    p5["probe-tajweed-letters.mjs<br/>which printed letters?"]:::rep
    p4["probe-encodings.mjs<br/>where do the four disagree?"]:::rep
  end

  morph2 --> bld["build-alignment · build-roots"]:::out
  aud --> stdout["a report, not an exit code"]:::out
  smp --> human["a paste block for a human<br/>+ verified-edges.json"]:::out
  p1 --> pin1["ligature-svg.probe.json"]:::out
  p2 --> pin2["word-registration.probe.json"]:::out
  p3 --> pin3["tajweed-words.probe.json"]:::out
  p5 --> pin5["tajweed-letters.probe.json"]:::out
  p4 --> html["packages/etl/out/*.html<br/>gitignored"]:::out
```

**The two reports are the pipeline's memory of when it was smaller.**
`audit-corpus.mjs` was written when 3 of 604 pages were vendored and had to keep working
through the gap, so it *reports* missing pages rather than failing on them; `gate:pages` is
what fails now, and the audit kept its original job of describing the corpus rather than
policing it. `sample-edges.mjs` draws the twenty pairs a human checks against a real mus'haf
— seeded so the draw is re-runnable, stratified so a rare edge class is not invisible, and
deduped to unordered pairs because the scarcest input this project has is a human minute
with a mus'haf open.

**Probes are not gates, and the prefix is load-bearing.**

| | `gate-*` | `probe-*` |
|---|---|---|
| runs in | `make ci`, every push | by hand, when asked |
| answers | *did this change break?* | *what is actually true?* | 
| output | pass or fail | a pin file, or an HTML report |
| may read the 380 MB cache | **no** | yes |
| may fail on a clean checkout | never | routinely |

The ETL-core probes drawn above — `probe-encodings`, `probe-tajweed-words`,
`probe-tajweed-letters`, `probe-word-registration`, `probe-ligature-print` — measure things a gate structurally
cannot, because they need bytes that are not in the repo and never will be. Every later probe
reads that same gitignored cache for the same reason, which is why the prefix and not any
count is what carries the rule. Making one a gate would either vendor the corpus
or make CI depend on the network, and both are worse than the thing they would buy.

What replaces enforcement is the pin: each probe writes its findings to a committed
`*.probe.json`, so the last measured answer is in version control even though the
measurement is not reproducible offline. A pin that moves shows up in a diff.
[`encoding-inspector.md`](encoding-inspector.md) §③ argues the same point at length for the
inspector specifically, including why its report is gitignored.

---

## ⑥ Running it

```sh
pnpm --filter @hifth/etl etl     # extract-pages → adjacency → roots → tajweed
pnpm --filter @hifth/etl vendor:pages   # re-fetch the 604 pages from the pin
pnpm gates                       # all 23, the same list make ci runs
pnpm probe:encodings             # the inspector → packages/etl/out/ (gitignored)
pnpm --filter @hifth/etl audit:corpus   # the 604-page report
node packages/etl/scripts/sample-edges.mjs --seed 7   # twenty pairs for a human
```

`build-words.mjs` and `build-alignment.mjs` are deliberately *not* in the `etl` chain: both
read the gitignored cache, so putting them there would make the ordinary path fail on a
clean checkout. Their outputs are committed and their gates re-derive them from committed
bytes — which is the whole trick that lets a cache-dependent build be checked offline.

Repo conventions that apply here and are not restated: run from the repo root through
`./scripts/with-lock.sh`, never hand-edit vendored bytes (`gate:pages` will catch it), and
never rewrite a JSON register programmatically — `map.json`, `issues.json` and `use-cases.json`
are hand-edited, and the `*.probe.json` files carry hand-written prose fields that survive
regeneration.

---

## ⑦ Open questions, and what would answer each

### ① Whether this document should be generated rather than written · **answered**

`docs/map.json` already knows every script, and `package.json` already knows every gate.
Diagrams ① and ③ are therefore derivable, and a hand-drawn copy of derivable facts is
exactly the drift this repo gates against everywhere else — `gate:map` exists because
orientation documents rot.

Deliberately not done yet, and the reason is that the *prose* is the point and the prose is
not derivable. A generator would produce four correct diagrams and none of the three
paragraphs under ③, which are the only part that would have prevented the defects they
describe. What would answer it: the cheap version was to cite the scripts by path here and
let `gate:map` catch a rename — under the falsification test that *if a script is ever added
and this document does not mention it, the balance was wrong.*

**Measured on 2026-09-03: the test has fired, and silently.** `packages/etl/scripts/` now
holds 33 scripts; this document enumerates about fourteen and draws four probes where there
are twelve, and an entire mark-registration family — a dozen build-, probe- and score-
scripts — is named nowhere in it. It drifted with nothing noticing, because `gate:map`
validates the pointers that *exist*: it cannot see a script that is *absent*, so the one
check the balance leaned on could never have caught this. §⑤ was first repaired to state a
definition rather than carry a count, and now points at a generated census — but that only
settles the list. Whether the diagrams themselves should be generated from the map, so no
hand-drawn copy of derivable facts survives here at all, is what this question came down to,
and the drift is the evidence that decided it.

**Answered 2026-09-03: the census is generated; the diagrams and the prose are not.** The
list of scripts now lives in [`etl-scripts.md`](etl-scripts.md), built straight from the files
on disk — not from `docs/map.json`, which had itself gone short by nine — and checked by its own
gate on every commit, so a script added without a mention moves a stamped hash and the commit is
refused. The drift measured above cannot recur, because the check now reads the directory rather
than the register, and a directory cannot be missing a file it contains. What stays hand-written
is everything no register holds: the flow diagrams, whose edges are recorded nowhere, and the
three paragraphs under ③, which are the only part that would have prevented the defects they
describe. Generating those would first mean inventing an edge-map to derive them from — another
hand-maintained thing that drifts, the cure carrying the disease. So the split is by what is
actually derivable: the list is, and is now generated and gated; the topology and the reasons
are not, and stay written.

---

## ⑧ The public post derived from this document

A version of this material exists for readers who do not have the repo:
`bytesofpurpose-blog/designs/2026-08-07-mushaf-etl.mdx` in `omars-lab.github.io`, drafted
2026-08-07 and not yet published. It carries four diagrams rather than five, no code
pointers, and a Decisions section this document does not have. It repeats roughly a dozen
figures from here — 604 pages, 380 MB, 91,451 boxes, 86,965 → 77,429 words, 6,232 exact,
99.86%, 60,057 annotations, 23 gates, 47.8%, 150 KB.

**This document is the record. The post is a dated snapshot of it.** That direction is the
whole of the arrangement, and it is deliberately not enforced by anything.

A second derived post now sits beside it, snapshotting a *different* record: the twins reader
page ([`verse-twins.html`](verse-twins.html)) is mirrored at
`bytesofpurpose-blog/designs/2026-09-04-verse-twins.mdx` (drafted 2026-09-04, kind
`design-story`, not yet published). It carries no crops — it links back to the live reader page
for those — and repeats the two figures that page cites from the twins pin file (636 pairs, 208
verses). Same arrangement, same non-enforcement: the reader page is the record, the post is the
dated snapshot. This section names it because the ledger of derived public posts is this one, and
one that is not written down here is one nobody knows to keep in step.

Nothing can enforce it. The two repositories share no CI, and neither build may depend on the
other's checkout or on the network — the same constraint that made four of the ETL's own
measurements probes rather than gates (⑤). So the compensating discipline is the same one the
probes use, applied to prose: the post is **dated**, every figure it repeats is one this
document quotes from a named pin file, and this section exists so the next person editing
this document knows a derived copy is out there. A figure that moves here and not there
leaves the post a correct description of an older measurement, which is what its date already
claims it is.

What that buys and what it does not: it makes staleness *legible* rather than invisible. It
does not make it impossible. If the post is ever repeated a third time, that is the point to
stop hand-copying figures and generate them, and ⑦ ① is where that argument already lives.
