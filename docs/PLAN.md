# Hifth (حفظ) — Implementation Plan

**App identity.** Hifth is a pure navigation instrument for huffaz. Select or highlight an
ayah on a real mushaf SVG page → see typed hop links (similar verses, shared roots, later
hadith/tafsir) → jump. The knowledge graph is the routing table; the page is the
interface. No reader features (audio, translation, tafsir reading). *(Design-phase codename
was "Linker · رابط"; the app is Hifth everywhere.)*

**Platform.** Web app first, mobile-first: touch as the primary input, RTL-native layout,
installable PWA with offline page caching, fully static (no backend). Native iOS/Android
are a gated later track (Capacitor wrap of the same web build), not a v1 concern.

**Source documents** (in `docs/reference/`, kept verbatim for provenance):
- `linker-spec.md` — spec v0.9, the **contract of record**: key grammar, layer contract,
  highlighter API, adjacency shapes, URL grammar, ETL, phases.
- `linker-mock.html` — working mock on 3 real Madani pages (Hafs/KFQC, quranpedia corpus).
- `linker-architecture.html` — sources → ETL → static data → runtime diagram.
- `linker-delivery-plan.md` — the design conversation's week-numbered delivery plan
  (web + iOS tracks); its milestones, budgets, and UX furniture are folded into the loops
  below.

**Research** (`docs/research/2026-07-20-mobile-svg-pwa.md`): a verified deep-research pass
whose findings became the binding design rules in §4. **Re-grounded 2026-07-25** with live
source checks (data sources, licenses, storage policy, Safari status) — links inline in §4
and §7 Loop 4; the strategy change it produced is the Loop 4a/4b split below.

---

## Status & tracking

This section is the **roadmap of record** — it replaces the retired external task tracker;
statuses, gates, and open follow-ups live here and nowhere else. Convention: **every loop
ends by updating this section and writing `docs/decisions/loop-<N>.md`.**

One deliberate exception, and it is a narrow one: [`performance.md`](performance.md) holds
optimization work that is **not yet scheduled into a loop** — the on-device perf verdict and
what it decides, the mounting and prefetch bounds Loop 4b will need, the asset weight nothing
currently gates. Nothing there has a loop or a gate; the moment an item acquires one it moves
into this section and the row there is deleted rather than mirrored, so no item is ever
described in both files. (Both, and every other open item, are copied in full into
`docs/backlog.md`, which `make local-pages` builds on your own copy; that page is read, never
edited.)

| Loop | Status | Exit criterion (short) | Record |
|---|---|---|---|
| 0 — Skeleton | complete | Installable RTL shell showing page 7; CI green with gates | [loop-0.md](decisions/loop-0.md) |
| 1 — Select + perf | complete-with-deferral | Tap-to-select on-device; RTL page-turn decided; perf verdict → follow-up ① | [loop-1.md](decisions/loop-1.md) |
| 2 — The hop | complete | Tap 2:48 → rail → popover → cross-page hop → bead back, one-handed | [loop-2.md](decisions/loop-2.md) |
| 3 — Diffs, share, a11y | complete | Teacher link cold-open restores exact view; screen reader announces hops | [loop-3.md](decisions/loop-3.md) |
| 4a — Edge-data ETL | complete | Deterministic full-corpus edge ETL; 100% valid keys; shards <50KB gz | [loop-4a.md](decisions/loop-4a.md) |
| 4b — Page corpus + streaming | complete | All 604 pages vendored + QUL-checked; every ayah navigable; TTI <2.5s mid-Android | [loop-4b.md](decisions/loop-4b.md) |
| 5 — Highlight + roots | complete (a word run now *searches*, and says how many places it is about — word-D, 2026-08-05; the segmentation blocker ⑬ named is measured and mapped, and ⑮'s keyboard path is in) | Drag-range → merged hop list; root lens nearest-page-first | [loop-5.md](decisions/loop-5.md), [word-selection.md](decisions/word-selection.md), [word-search.md](decisions/word-search.md) |
| 6a — Skin, editions, wayfinding | complete | Instant plain⇄tajweed toggle (identical geometry); jump anywhere; visited pages survive offline; Lighthouse ≥90 | [loop-6a.md](decisions/loop-6a.md) |
| 6b — Pin-a-juz packs | complete-with-deferral (the 8-day half is a user check) | Airplane-mode revision of a pinned juz works after 8+ days | [loop-6b.md](decisions/loop-6b.md) |
| 7 — Polish + beta | in flight — its four engineering items are all in (popover ordering, keyboard map, shard prefetch, the 5-page golden sweep, 2026-08-07); what remains is not a loop but a person | Hafiz revision session, zero friction notes → **web v1.0** | — |
| Track B — Capacitor | gated on web v1.0 | Same web build wrapped for iOS/Android; Universal Links | — |

### Desktop UI triage — a running thread under Loop 7 (opened 2026-09-01)

A hafiz using the desktop spread reported a run of paper-cuts and asked for a few new
surfaces. These are being worked as a **task list** (the session-tracked kind, the one the
"track the task files" commit made survive a clean open), not as loop items, because each is
small and none blocks web v1.0. The task list is the working copy; **this section is the one
that survives a session**, so when the two disagree, bring this one current. An audit on
2026-09-01 found it two defects stale and eight asks short, which is how this paragraph came
to be written.

**What this thread is for.** Every paper-cut a hafiz meets on the desktop spread gets fixed
with a guard, and the *class* of defect behind it gets a tool, so the next one of its kind is
caught before a reader meets it. The thread is done when the open list below is empty or
every remaining item is waiting on a decision the owner has been asked for. Its state lives
in three places: this section (the record), the session task list (the working copy) and
`docs/backlog.md` (the rendered page, built on each machine; it was `docs/tasks.md`
until 2026-09-29).

**Done, each with its guard** (all 2026-09-01):

- **Zoom the open book.** The magnify buttons work with two pages showing and grow both
  leaves together, from the fold outward, so the middle gap is kept and a modest step clips
  nothing. It reverses an earlier "disabled while open" finding, on the reader's own call.
  Record: [`spread-zoom.md`](decisions/spread-zoom.md); the reversal is noted on
  [`wheel-and-zoom.md`](decisions/wheel-and-zoom.md).
- **Turn a leaf by grabbing its outer fore-edge** (a hand cursor on a rail that widens at the
  corners); a drag across the middle pans and selects, never turns. `b90b450`.
- **The two leaves stay level** after a juz jump (`b90b450`) and after a turn (`ba436e6`).
  Two fixes of one rule at two of its four sites — the rule now has one home, below.
- **One home for "the leaves land level and centred."** Every road onto a page — a cold
  open, a deep link, a hop, a turn's landing — now ends in one settle step in the stage,
  where four had each copied its three lines by hand; the fifth copy, hidden inside the
  fade under a turn's band, was found by looking for the other four. Two guards: a unit
  test that counts the sites and refuses a new road that centres by hand, and a desktop
  e2e that drives eight roads (cold open, deep link, page bar, turn, juz jump, zoom step,
  closing and reopening the book, a resize across the breakpoint) through one measurement.
  *A finding on the way:* that e2e first failed the reopen road by 313 px — a frame in
  which both leaves still wear their one-leaf transforms when an animation-frame callback
  measures them, and which the resize observer corrects before it is painted. A reader never
  sees it, so the rig reads after paint; the two older guards read inside the frame and
  pass only because their roads happen to settle earlier. `0035a4d`.
- **A turned leaf moves the address** in the URL bar, as a jump already did. `c1d702c`.
- **Ayah boxes drawn wrong.** 2:249's six-line middle inked as one slab, and 10:44 dropped
  to the coarse fallback because the print rounds to a tenth — with **110 other boxes**
  silently on the same fallback. `b2ffce3`. Nothing yet sweeps the book for the next one;
  see the follow-ups.
- **The revision map**: a number on every cell, "not in this build" keyed only when a cell in
  fact is, a date a person would write, and a picker for all time / last month / this month.
  `7d4402e` `631278b` `0ab9619` `ae8d01d`.
- **Zoom on the spread grew one leaf and left the other.** A fault of the dev server's
  double-mount only — the built app never had it — but the dev server is what a developer
  previews in. Fixed and guarded. `ff81f8e`.
- **The page bar redrawn**: thirty green detents, one per juz; a page-icon handle over the
  native slider (kept for its keyboard and screen-reader contract); a popover that names
  page · juz · surah while dragging. With seven tests, `3a9396a`.
  Two calls were made without a record — whether a detent is a landmark or a magnet, and
  which juz a boundary page belongs to — and a decision is owed for the pair.
- **The ayah's options rise over the facing leaf.** On a spread, each of the three sheets an
  ayah can raise — the hop list, the highlighted passage's menu, the root lens — lands over
  the leaf the ayah is *not* on, in either chrome language; a phone keeps its bottom sheet
  and a book closed to one leaf keeps its corner card. Found by rendering rather than
  reading: the card followed the chrome's direction, so in English every ayah on the
  right-hand page raised its options over its own highlight, and the Arabic chrome hid the
  same defect on the left-hand page. Guard: four rows in
  [`desktop.spec.ts`](../apps/web/e2e/desktop.spec.ts) — the hop list and the passage menu
  each land opposite the ayah for either leaf in both languages, neither leaf moves when a
  sheet rises, and no side is named with one leaf or below the breakpoint. The rule is
  written up in [`desktop.md`](design/desktop.md) §5.

**Still open, worst-first:**

- **A desktop page turn that peels from the corner** — asked for, and **refused by the
  page-transition record** (§8 ①: a curl necessarily moves the glyphs, and it cannot draw
  the difference between a crease and a gap). The ask and the record conflict, and only the
  owner can settle it: reopen that record with a curl drawn that expresses all four fold
  states, or improve the turn inside the fold vocabulary it already has. **Blocked on that
  answer.** Interim: the grab plays the current flip on release.
- **A tafseer section** inside those options, with sourced text and its provenance checked.
  **Reopens a v1 non-goal (§10: tafsir reading), so it is a decision before it is code:**
  `docs/decisions/tafseer.md` puts the two questions — whether and where, then which text
  and how its provenance is shown — with every option drawn on page 7 at real size
  (`docs/design/tafseer-options.html`) and the sources found, with licences. Open, for the
  owner. The only openly licensed reviewed text found is Arabic al-Muyassar (Tafsir
  Center, CC BY 4.0); every English tafseer found reserves its rights.
- **Comment-style mistake marking.** Zoom in, click a letter, a harakah or a marker, and
  drop a note anchored to that glyph; colour by kind (a comment, a correction, a note to the
  developers); icons shown only past a zoom threshold; hover reveals the span. A drag across
  text must **select rather than turn the page**. Recorded as a two-question decision, each
  option drawn on page 7 at the zoom it would be used (`docs/design/mistake-marking-options.html`):
  first, what a note can pin to — nothing, a verse, a word or run, or a letter/mark, where the
  last reopens the settled choice to ship the page as anonymous shapes; second, which kinds
  there are and whether any leaves the phone. Open, for the owner: both questions reopen a
  position the project has already taken (finer-than-word geometry is built but unshipped; a
  private record does not leave the phone by reflex). The word-grain option inherits the
  already-built drag-selects-not-turns gesture.
- **Keeping marks and comments on the device, and exporting them in a batch** (a file, or
  email). Drawn as two questions, its own decision: how a batch leaves the phone — nothing
  leaves, a file the reader saves, an email they send, or cloud sync — and, since a note
  points at a *spot* and not a whole verse, what an export contains so it is legible without
  shipping the Qur'an — a plain list, a list with an outlined picture of each spot, or a
  portable annotation file. Sibling to the confusion map's own export decision, and
  conditional on the mistake-marking note layer existing at all.
- **A bookmark you drop by tapping the fold**, animating downward like a ribbon, and every
  bookmark action written to a calendar. Now drawn as a two-question decision — is a bookmark
  one ribbon that moves or many the reader drops and lifts, and where is it kept so tapping the
  fold still means something next week (the address only, the phone's durable store, or a store
  that can be carried off the phone). The gesture is drawn and not in question; what it persists,
  and how much, is. Sibling to the notes-export persistence decision.
- **An activity calendar in the menu bar** — a day's reading, interactions and pages counted —
  and, inside it, **managing bookmarks** (clear a surah's, clear all, with a guard on the
  destructive ones). This is the long-planned revision record reaching the chrome; the shape
  is sketched in [`.claude/plans/interaction-calendar.md`](../.claude/plans/interaction-calendar.md).
  Needs its own decision, and it touches the revision-privacy question.
- **A highlighter setting** — outline vs. filled, and how see-through the fill is. Now drawn as
  a two-question decision on real ayahs at reading size: whether a reader chooses the mark's
  *shape* (the marker swipe the app draws today, a translucent fill, or an outline — never a box
  around a whole multi-line run, which the per-line grammar already rules out), and whether a
  reader tunes its *strength* or it stays fixed. The picture makes the point a paragraph would
  hide — at the app's real strength a fill is much fainter than the swipe, which is why the swipe
  exists — so the two questions are coupled. Constrained by the settled per-line grammar; the
  strength control is the same idea the tajweed-colour decision already set aside once.

**What the thread taught, as follow-ups** — the pattern under the paper-cuts, filed so the
next one is caught by a tool:

- **One home for "the leaves land level and centred"** — done, above.
- **A whole-book sweep for ayah boxes** — done. Three box defects were each found by a
  reader on one page, and the fix for one uncovered 110 more nobody had reported. Now
  `pnpm gate:boxes` runs the app's own pen over all 6,236 boxes (12,350 rectangles) and holds
  the count of boxes it cannot draw as lines at 8, all on the decorated pages 1–2, and the
  count of rectangles off the page's line grid at 2 — as ceilings *and* floors, so a pen that
  starts accepting something is as visible as one that starts refusing. It also counts, but
  does not hold, the 582 rectangles that fuse several lines (up to 13) and the 99 one-word
  dots. `make box-sweep` draws every flagged box on its real page at twice print size in
  `docs/design/ayah-box-sweep.html`. The two off-grid boxes are a new class, filed as
  follow-up 17.
- **A recipe for seeing a change** — done: the `run-app` skill now says which server is which,
  that a hash-only navigation is not a reload, and to rebuild before e2e. Two sessions had
  lost turns to each.
- **The page-bar decisions** — record and page done, and public on the site since the merge. Two open rows in the
  decision register, *juz-detents* (does a marker pull the release onto it) and *boundary-juz*
  (which juz a page carrying a seam is in), one record `docs/decisions/page-bar.md`, one drawn
  page `docs/design/page-bar-options.html` rebuilt by `scripts/build-page-bar-options.mjs`
  from the manifest and the bar's own stylesheet. The bar is 1.34 px a page on a laptop and
  0.4 px on a phone; four pages (62, 121, 201, 502) carry a juz seam, and on those the bar's
  bubble and the pack shelf already name different juz. The page's address is its own on
  the site, so the decision gate is green and the two rows wait only on the owner's answers.
- **The goldens were stale before this thread touched them.** Verifying the settle step ran
  the whole Chromium suite, and twelve phone goldens failed — all of them at a clean checkout
  of the branch head, and all of them since `b90b450`, the commit that made a hop land the
  leaves level. That fix reaching the phone framing, one pixel lower; the owner looked at
  the diff, accepted it, and darwin and linux were re-baselined together in `75db3cd`.
  Follow-up 16 under §Open follow-ups, closed.
- **A register went stale at a commit and nothing said so until now.** The use-cases page
  had not been re-rendered since `b90b450`; its gate failed at a clean checkout of the branch
  head, so that commit shipped with the gate red. Re-rendered (only line-number pointers had
  moved). The commit had edited `docs/use-cases.json` itself, and the pre-commit hook let it
  through: the hook ran the use-cases gate *scoped to the staged files*, which asks whether
  each pointer still resolves and never whether the page was re-rendered. Fixed in the hook,
  which now runs the use-cases, issues and tasks stale checks unscoped on every commit (three
  hash comparisons, under a second) and names `make render-docs`, a new target that rebuilds
  all four generated pages. The decisions README was already covered, since its hash depends
  only on its register. Not a new Claude-side hook: the failure was at the commit, and that
  is where the numbers freeze.
- **The bundle grew 2.2 KB and the baseline now says so.** The bar redesign and the settle
  step together moved the main bundle from 117.9 to 120.1 KB gzipped, past the 1 KB the
  budget gate absorbs quietly; 29.9 KB of headroom remains. The baseline was re-recorded
  so the number lands in the diff a reviewer reads.

- **The adjacency tree now names its third parent.** 510 of 3,002 shipped pairings carry a
  same-juz flag computed from the core package's juz table, which is Tanzil's structural
  metadata under CC BY, and neither the licensing map's row nor the shipped notice said so
  (what-we-depend-on ③). Named by hand in the notices gate's declaration, so the row and the
  notice must both carry "Tanzil" or the gate fails; the adjacency builder writes a paragraph
  into the notice, and a rebuild changed only that notice. The half still open is whether the
  trace should follow imports into core, now a question rather than a defect.

- **The licensing map is organised by door.** Three tables — repository, deployed site, store
  — each row saying what goes out, through which, under whose terms, with the measured numbers
  from the distribution audit (what-we-distribute ①, answered). Rows keep the shape the notices
  gate parses, and every gate that reads the file is green. Answered, not fixed: nothing checks
  that the tables stay sorted by door.

- **Every design is public, on the site — a tenet now, 2026-09-01.** Asked whether there was
  an admin page to put the designs on instead of publishing copies to another host, and the
  owner's answer was that all of them should be public-facing, for transparency, and that this
  should be a tenet of the repo. So: the web build now stages every page under `docs/` onto the
  site at the same path, with a generated front door at `/docs/` and a link to it from the
  colophon; the decision gate derives each decision's public address from its path and refuses
  any other; the eight decision rows with a page now carry the site address, and the records
  link it (earlier other-host copies stay named as copies); the tenet is in `CLAUDE.md` and the
  decide skill follows it. The page-bar page is therefore published by merging, and the
  decisions gate is green without anything being put on another host.

**Landed on main 2026-09-01** as the squash of PR #88, `243b37e`, after the owner accepted
the post-hop framing and the goldens were re-baselined on both platforms: the page bar
redesign and its seven tests; the settle step, its unit test and the every-road e2e; the
`run-app` recipe; the box sweep (its library, gate, page builder, the drawn page and its
wiring into the gates, the Makefile, CI and the map); follow-ups 16 and 17 and their index
rows; the page-bar decision record, its drawn page, its builder and its two register rows;
the re-rendered use-cases page; the bundle baseline; the by-door `LICENSES.md`, the adjacency notice and
builder, the notices gate declaration, the two design-doc markers with their index rows; the
public-designs tenet (the staging step and the site module, the build and CI wiring, the
service-worker denylist, the derived decision addresses in the gate, the eight register rows
and their records, the colophon link and its strings, the `CLAUDE.md` section, the decide
skill, the map and artifact-register notes); this section and the tasks page it re-renders.

### Open follow-ups

Each of these is indexed in [`issues.json`](issues.json) alongside the design docs' open
questions, `performance.md` and the validation ledger, and `make issues` prints all four
registers in one list. They are indexed by *number only*: unlike every other register, a
follow-up here carries no status marker, because these are compound narratives whose job is
to record how a thing was believed over time — ② keeps its own retracted licence claim beside
the correction, ⑩ carries three successive re-measurements — and a single word cannot stand
in for that. `pnpm gate:issues` checks the number still exists and reads no further.

1. **On-device perf verdict** (formerly external-tracker task #24) — decide
   inline-SVG-everywhere vs content-visibility virtualization vs raster-glyph fallback.
   The emulated baseline (~8.3 ms/frame, flat under CPU throttle) cannot see the real
   risks: initial raster of a 170 KB inline SVG on a low-end phone, and re-raster on zoom
   past the layer's backing store. **To run it: `make validate CHECK=perf-verdict-on-device`**
   — the phone measures itself, no cable and no DevTools. The old recipe (pair over USB,
   enable Web Inspector, find the timeline) is a fair description of why this sat open for
   six loops: a check that expensive to run is a check that does not get run. The probe
   ([`src/perf/probe.ts`](../apps/web/src/perf/probe.ts)) is behind a build-time flag and
   never enters a shipped bundle. **Gates Loop 4b only**
   (page vendoring + streaming — the rendering-scale decision). Loop 4a (edge data) is
   pure data work, orthogonal to the rendering verdict, and proceeds ungated; Loop 6
   inherits the gate through 4b.
2. ~~**License confirmation**~~ — **substantially closed 2026-07-26**, and it caught a
   live defect. The overlay half is now read at the source rather than summarised:
   quran-svg's own contributions are **CC0 1.0**, which is the half the resolver depends
   on and it carries no obligation at all. The Complex's terms are read from that repo's
   [`NOTICE.md`](https://github.com/quranpedia/quran-svg/blob/main/NOTICE.md), which
   quotes them verbatim and cites Royal Decrees 136/8 and 9/B/46356 — the restriction is
   on **printing physical masahif for commercial sale**, not on digital or commercial use.
   The primary-source glance at [qurancomplex.gov.sa](https://qurancomplex.gov.sa) is
   still owed and still trivial: the origin refused connections from this environment
   (`ECONNREFUSED`, both `/en/` and `/en/terms/`) and the Wayback mirror is not fetchable
   here, so it needs an ordinary browser — `make validate CHECK=kfgqpc-terms-primary-source`.
   Nothing in the build depends on the answer.
   **The defect:** the colophon shipped in `74d5226` told every reader the mushaf pages
   were "إتاحة حرّة للاستعمال غير التجاري" — *non-commercial use only*. That is the
   **Libyan Endowments** edition's term, carried over to an edition we do not vendor; it
   claimed a restriction on the artwork that its publisher does not impose. Corrected in
   [`Colophon.tsx`](../apps/web/src/components/Colophon.tsx) and
   [`SOURCES.md`](../SOURCES.md). Worth naming as a pattern: a licence *summary* written
   into user-facing copy is a claim about someone else's terms, and the failure mode is
   silent — a too-strict paraphrase reads as caution and nobody files a bug about it.
   **Still live, for a later loop:** the **Libyan Endowments** editions (Qālūn/Warsh)
   *are* non-commercial-only, and commercial use needs the Ministry's prior approval —
   so `EditionPicker` may not grow one of those rows on the strength of `hafs-kfqc`'s
   terms. Per-edition licence review, per the Loop 0 gate.
3. Loop-assigned deferrals (already scoped in their loop sections; details in the decision
   records): full corpus vendoring + QUL validation → **done, Loop 4b**;
   **word-granularity roots + `?w=` UI** and **word-granularity tajweed painting** — both
   said "after 4b", and 4b's answer is that the shipped corpus has no word geometry at all,
   so they move behind **follow-up 13** rather than behind a loop (the tajweed spans are
   still vendored verbatim, so that one stays a rendering change once geometry exists).
   13 is answered as of 2026-08-04 — the candidate corpus is our print — so what stands
   between here and both features is no longer a corpus hunt but registering its word boxes
   onto our page frame and vendoring the result;
   **and as of 2026-08-06 that registration is two loops behind us and this entry had not
   noticed.** The boxes shipped (word-B) and so did the alignment (word-D), so
   **word-granularity roots + `?w=` UI is done** — the param is documented in
   [`query-params.md`](query-params.md) and the run announces its own outcome. Word-granular
   **tajweed** painting is the half that is left, and its wall is not the one written above:
   the annotations are codepoint offsets into a Tanzil Uthmani text this repo does not hold
   and will not. That is its own row — [`word-indexing.md` ⑤](design/word-indexing.md) —
   because a deferral re-pointed four times is a register asking to be split, and the split
   is what made the remaining work visible instead of merely deferred. **⑤ is answered the
   same day it was split, and it answered against its own prediction:** it expected a third
   segmentation and got a build change. `pnpm probe:tajweed-words` reconstructs the Tanzil
   string from the print's own per-word `data-hafs` — nothing vendored, the no-text rule
   intact — under eight corrections: three **structural** ones the corpus states rather than
   guesses (basmala prefix, the print's split conjunction waw which it flags itself, pause
   marks the print numbers as words) and five **orthographic** ones found by bracketing each
   failing ayah between its last correct annotation and its first wrong one — a tatweel
   carrying a small high mark, «أٓ», the small high madda, the hamza below, and the sakta
   seen where it ends a word. It lands **99.86%** of a character oracle on the exact expected
   letter — over **all 60,057 annotations**, since every one of the source's eighteen rules
   now names its letters, and **93.65%** of that once each check is weighted by the chance it
   could have failed — with **83.31%** of annotations inside one print word and **16.69%**
   across two adjacent ones — the cross-word phonology, paintable as a range. What is left is
   an ordinary bake with a **ten-ayah exception list, every entry named** (three of them names
   the repo already carries in `lib/segmentation.mjs`), not a corpus hunt. `pnpm
   probe:encodings` ([encoding-inspector.md](design/encoding-inspector.md)) is the instrument
   those corrections were read off, and where a ninth would be. The beta label is unaffected
   either way, because it hangs on the palette, not the geometry; **hafiz
   sign-off on the tajweed skin → Loop 7** (the beta label stays until then). **Done:**
   golden-image visual regression, Lighthouse CI, and the **⬡ chip vs ⬡ lens** collision —
   all Loop 6a ([loop-6a.md](decisions/loop-6a.md)); marquee drag-select (Loop 5);
   per-polygon a11y labels + keyboard hop path (Loop 3); `navigateTo` animation (Loop 2).
4. **On-device VoiceOver/TalkBack pass** (Loop 3 exit named it; automated axe + the
   keyboard hop tour cover the machine-checkable floor, both green in CI). The manual
   screen-reader gesture walkthrough on a real iOS/Android device is the remaining
   confirmation — `make validate CHECK=screen-reader-walkthrough`, run alongside
   follow-up ① on the same phone, **before Loop 7**.
5. ~~**Hifth's own license**~~ — **DECIDED 2026-07-25: GPL-3.0-or-later.** Opened by Loop 5,
   which vendored the [Quranic Arabic Corpus](https://corpus.quran.com/download/) morphology
   (**GPL + its own terms of use** — *not* CC-BY-SA, as this plan previously said; corrected
   in `SOURCES.md` and [loop-5.md](decisions/loop-5.md)) and so made the derived root shards
   a GPL-covered derivative work under a strict reading. The stated goal was that
   improvements come back, so: copyleft. **The plain GPL, not the AGPL** — a fully static,
   backend-free PWA hands the browser its whole bundle, so a modified deployment already
   *conveys* the code and owes its users source; §13 closes a network-service hole this
   architecture does not have. Licensing our code GPL also collapses the code/data seam, so
   the story is "GPL, except vendored assets under their own terms". Shipped as `LICENSE`
   (canonical gnu.org text, SHA-256 `3972dc97…b36986`) plus
   [`LICENSES.md`](../LICENSES.md), the per-path map.
   ~~**One live obligation, earlier than "public beta":**~~ — **discharged in the app**
   (`74d5226`). Publishing the site *is* distribution: a static app hands the browser real
   copies of `assets/roots/**`, so §6 owes whoever loads the page the Corresponding Source
   **for that build**. The commit is resolved at build time (`CF_PAGES_COMMIT_SHA` →
   `GITHUB_SHA` → `git rev-parse HEAD` → `"dev"`) and baked in through
   [`vite.config.ts`](../apps/web/vite.config.ts) →
   [`src/provenance.ts`](../apps/web/src/provenance.ts), so the link points at *that tree*
   rather than at a branch that moves under the reader; with no commit to name it degrades
   to the repository root instead of minting a link to nothing. It surfaces in
   [`Colophon.tsx`](../apps/web/src/components/Colophon.tsx), opened from the wordmark —
   the chrome already carries ⌖, ▤, the skin switch and its legend, and a fifth
   control would cost stage height on a phone. The same sheet finally pays the three
   attributions the vendored data has been owed since Loop 4a (corpus.quran.com's mandatory
   link, quran-tajweed's CC BY, the mutashabihat licence's "mention in your app"), which is
   the surface `SOURCES.md` has been promising.
   ~~**Still true, and now the only thing standing between us and the deploy:**~~ —
   **discharged 2026-07-29.** The offer is only real if `SOURCE_REPO` resolves, and it did
   not: the repository was private, so the colophon named an address that 404s to everyone
   who is not us. **The repository is now public**, which was one of the two ways out —
   repointing that one constant at wherever the source is actually served was the other, and
   nothing else in the code changes either way. Followed anonymously, the repo root, the
   exact build tree and all four attribution links now resolve; recorded in the ledger with
   `make record`. **The deploy is no longer blocked on licence grounds.**
   **`make source-offer` answers this in seconds** — it follows the offer with no `gh`, no
   token and no credentials, deliberately, because signed in as ourselves a private repo
   looks exactly like a public one and the check would have passed every day it was wrong.
   That is the shape of the whole obligation: it can only be tested by ceasing to be
   privileged. `make source-offer URL=<deployed>` additionally reads `SOURCE_REPO` and the
   build's commit out of the deployed bundle, so it checks what a reader is handed rather than
   what the branch declares. The half a machine cannot do — that a reader can *reach* the offer
   from inside the running app — stays at `make validate CHECK=source-offer-resolves`.
6. ~~**`--ink-faint` contrast sweep**~~ — **closed** (`68746bf`). The token was redefined
   `#9c9284` → `#6b6255`, clearing 4.5:1 on all four surfaces it lands on; fixing it at the
   token rather than across 23 call sites, since every one of them is a `color:`.
   The sweep is not by hand and not axe: `e2e/contrast.spec.ts` opens **fifteen** surfaces and
   measures each with `e2e/contrast.ts` (WCAG luminance, compositing semi-transparent layers
   to find the colour actually behind the text). Axe could not do this job — it filed most of
   this app's chrome under `incomplete` as `nonBmp` (every glyph control) or
   `shortTextContent` (every hop count), and `incomplete` never fails a build. **Any new
   sheet or popover needs a row in `SURFACES` or nothing is checking it.**
   Three of those fifteen are the field itself (`?field=`), which needed the instrument
   taught to read a *gradient* first: a wash was returning `unmeasured` and so the app's
   largest surface was its least checked one. It now measures every stop of the ramp, which
   measures every pixel of it — sRGB interpolation is per-channel linear and luminance is
   monotone per channel, so the extremes of the ramp are its stops. That upgrade caught the
   reference mus'haf's own field carrying `--ink-soft` at 2.39:1, and produced the rule the
   remaining fields ship under: **a field is a wash *and* the ink that survives it.**
   Five candidates shipped behind the parameter to close `page-transition.md` §7 ④; `tan`
   won, `dark` stayed as a night desk, and the rest were removed — which is why this count
   went eleven → eighteen → fifteen in two commits.
7. **The merge pass is a step, not a formality.** Loop 6a ran three agents into one tree and
   the protocol held — no lost edits, no rebase — but the defect it produced was *semantic*
   and existed only once both halves were mounted (two in-flow chrome strips, each correct
   alone, together eating a third of a phone's stage). Composition defects are invisible
   until the whole product runs at once, so **every parallel loop budgets a merge pass with
   its own `make ci` + `make e2e` on the merged tree** before the decision record is written.
   See [loop-6a.md](decisions/loop-6a.md) §The merge pass.
8. **The tajweed golden row** — the `SKINS` axis in `e2e/golden.spec.ts` is a live seam with
   one entry. Adding tajweed is gated on **two** preconditions, both of which must hold:
   the hafiz sign-off on the palette (or the gate's first firing is an expected wall of red
   that teaches everyone to `--update-snapshots` past it), and a **test-only** way to drive
   the skin — a production-readable `skin=` param would ship a shareable link that turns a
   beta annotation layer on for a reader who never saw the badge. Opened by Loop 6a;
   **after Loop 7's sign-off**. See [loop-6a.md](decisions/loop-6a.md) §Deferred.
9. **The revision record** (interaction calendar — per page, per juz, and now per hizb).
   Planned in [`.claude/plans/interaction-calendar.md`](../.claude/plans/interaction-calendar.md);
   three constraints decide its shape and none is a rendering question. Hizb used not to
   exist in this repo at all — not a constant, not a comment — and the obvious shortcut
   (half a juz) is wrong, because hizb boundaries are their own text division; a heatmap
   labelled «الحزب ١٢» over the wrong ayahs is #80's off-by-one wearing a new coat, and no
   test here would catch it. **That condition is now met**: `HIZB_STARTS` is sixty vendored
   `[surah, ayah]` pairs derived from every fourth `<quarter>` of the Tanzil metadata
   (`packages/etl/data/meta/quran-data.xml`, CC BY), `hizbOf` is exported beside `juzOf`,
   and `pnpm gate:quran-meta` re-derives all three tables from those bytes on every CI run
   so a mistyped digit fails the build. The measurement that made the shortcut refusable is
   pinned as a test: only **4 of 30** even hizbs land on their juz's arithmetic midpoint,
   and the worst misses by **39 ayahs**. **iOS ITP deletes script-writable storage after 7 days of no
   interaction** (see [`storage.ts`](../apps/web/src/storage.ts)) — which is precisely the
   history a "what have I not touched in weeks" view exists to report, deleted by the very
   condition it reports on; the record therefore carries a `since` stamp and says how young
   it is, because an emptied log rendered as a true one tells a hafiz they have revised
   nothing. And **a heatmap over three vendored pages of 604** draws a mostly-cold book, so
   the *picture* is **gated on Loop 4b** while the recording — a pure core module, an
   IndexedDB store, and a gate forbidding the log from being imported by anything that
   builds a URL — can ship now, since a day not recorded is a day that does not exist later.
   A log of when a person read Qur'an never leaves the device.
   **The recording shipped** (map feature [`revision-record`](map.json), gate
   `pnpm gate:revision-privacy`): [`revision.ts`](../packages/core/src/revision.ts) is pure
   and clockless, and each event carries the reader's UTC offset rather than taking one at
   read time — a single offset applied when the picture is drawn silently re-files every look
   recorded on the other side of a DST change or a flight. Two signals are wired and three are
   deliberately not: a tap that toggles a selection *off* means «dismiss», a hop arrival
   credits the ayah the corpus pointed at rather than the one the reader chose, and a share
   link was somebody else's choice — record all of those evenly and the result maps app usage,
   not revision, and the two diverge exactly where the record was meant to be useful. All
   three exclusions are asserted through the real UI in
   [`App.test.tsx`](../apps/web/src/App.test.tsx), because they hold by how `App.tsx` is wired
   and nothing else would notice them being rewired. What no test here can reach is a phone:
   ledger check `revision-record-lands-on-a-phone` covers the clock, the process killer and
   the seven-day sweep. The rule written here was that **#91 must not draw a picture until it
   has been run**, because the one unacceptable outcome is an emptied log rendered as a true
   one.

   **The picture shipped ahead of that check, and this is the argument.** The rule was
   protecting an invariant, not a schedule, and the invariant is now enforced in code and
   asserted where it can be: the sheet renders `since` on every open — empty record or not —
   so a log emptied by a sweep is visibly a *young* record rather than a year of revision
   that never happened, and [`revision.spec.ts`](../apps/web/e2e/revision.spec.ts) takes the
   record with the same CDP call the eviction specs use and proves the map still says how old
   it is afterwards. What the phone check still owns is the other half — whether an installed
   PWA on real hardware keeps the record across eight days at all — and no picture drawn in
   this repo can answer that. So the check stays open and stays blocking for
   Loop 6b; it no longer blocks the picture, because the failure it guards against
   is now a test rather than a promise. The map's second honesty problem is its own: 3 of 604
   pages are vendored, so **absent** — no paper in this build — is drawn as a different kind
   of thing from **cold**, no fill and a dashed hairline against sunk paper, and absent
   divisions are counted out of every total. Grey at lower opacity would tell a hafiz they had
   abandoned 99.5% of the Qur'an, which is false and entirely an artefact of the build. Design
   note: [`revision-record.md`](design/revision-record.md).

10. **The stage's coordinate model is doubled, and the page sits in a corner.** `holdAxis`
    returns an *absolute* top-left for an axis that fits
    ([`view.ts:76`](../packages/core/src/view.ts)) and `.layer` is `place-items: center`
    ([`PageStage.module.css:24-29`](../apps/web/src/components/PageStage.module.css)), so the
    centring offset lands twice: measured at 1440×900 the leaf is 245.8 px from the left of
    its layer and −0.2 from the right — flush against the spine of the spread — and at
    834×1194 it sits in the bottom-right corner of an otherwise empty field. This is the
    same defect `centerCurrent`'s own comment says was fixed in Loop 6a
    ([`PageStage.tsx:344-354`](../apps/web/src/components/PageStage.tsx)); the fix moved the
    arithmetic from the stage rect to the layer rect, which removed the padding term and not
    the centring term. It is invisible to CI for a structural reason worth keeping:
    `e2e/stage-fit.spec.ts` runs on the `iphone` and `android` projects only, and those are
    exactly the two viewports where the host is as wide as its layer and the doubling is
    zero. The same root cause makes part of the page unreachable below the fold (108.4 px at
    320×568, 271.9 px with the storage notice up) and makes `ctrl`+wheel zoom drift ~9 px
    horizontally and ~25 px vertically away from the pointer. **The first two faces are
    fixed** (§7 ①–②): `.layer` no longer centres and no longer grows past the stage, it
    places the host at its own physical top-left and does nothing else, and
    `e2e/stage-fit.spec.ts` now runs on `desktop` too with a 320×568 case that drags the foot
    of the page into view. Deleting the CSS centring was *not* the whole fix, which is the
    part worth carrying forward: the grid's default in a `dir="rtl"` subtree lays the host
    out flush to the **right**, so a physical `translate3d` moved it 240 px further right,
    and `place-items: center` had been masking that second mechanism all along. **Zoom's
    anchor (§7 ⑨) is now closed too**, and the prediction made when it was left open — that
    its vertical error would be the padding alone — was right to the pixel: −6.4 px on a
    1.0 → 1.4 zoom at 390 × 844, which is `16 × (k − 1)`. Two things only the re-measurement
    could show. The horizontal error is *structurally* zero, because
    [`page-transition.md`](design/page-transition.md) §2.4 drops the stage's padding on the
    leaf's bound side; and the whole defect is absent at 1440 × 900, because the spread
    neutralises `--stage-pad`. It was live on the acceptance device and gone on the one a
    developer looks at, which is the shape of every finding in this follow-up.
    Eleven findings, ordered by severity with reproductions and file:line, are in
    [`docs/design/page-turning.md` §7](design/page-turning.md); the presentation and gesture
    proposals in §3–§4 of that document are **not** scheduled here — they wait on
    follow-up ① and on a ceiling for the mounted set
    ([`docs/performance.md`](performance.md) §2). The hardening is independent of both.
    **The hardening is done.** Ten of the eleven are closed — ①② in `88cce9f`, ⑨ in
    `21f6380`, ③④⑤⑧ in `b1c24c2`, and ⑥⑦⑪ not by work aimed at them but as consequences of
    [`page-transition.md`](design/page-transition.md): the resting-edge system took the drop
    shadow away and gave the corner something to clip against (§2), and the fold gave reduced
    motion something to actually remove (§3–§4) — and the eleventh is
    ⑩, the mounted-set ceiling, which is not part of this follow-up but the thing §3–§4 were
    already said to be waiting on; it is indexed on its own and stays open. What holds the
    fix is [`apps/web/e2e/stage-fit.spec.ts`](../apps/web/e2e/stage-fit.spec.ts), which
    asserts both regimes on every axis — an axis the page *fits* must be centred, an axis it
    *overflows* must stay covered — and runs on `desktop` as well as the two phone projects,
    which is what the original defect needed and did not have.
    Re-measured at `89fe3dd`, at the two viewports this entry reproduced on. At 834 × 1194,
    where it recorded the leaf in the bottom-right corner of an otherwise empty field, the
    480.0 × 746.9 leaf now sits in an 818.0 × 912.4 layer with **169.0 px either side and
    82.7 / 82.8 top and bottom** — centred to a tenth of a pixel on both axes. At 1440 × 900
    the 245.8 / −0.2 asymmetry is gone for a second reason worth writing down: the layer no
    longer grows past its stage, so the leaf and its layer are both 406.7 px wide and the
    horizontal slack the offset used to be applied to twice is now *zero*. The defect could
    not recur there even if the arithmetic came back — which is exactly why the assertion
    that guards it runs at a viewport where the slack is real.

11. **A page turn should say what is between the two pages, and today it says nothing.**
    The transition effect — the leaf's edges at rest and the fold that crosses during a turn
    — is designed in [`docs/design/page-transition.md`](design/page-transition.md), measured
    against a reference mus'haf application at 430×932 CSS px. Two halves, sequenced apart.
    The **resting edge system** (§2) is what actually cures the floating leaf: no drop
    shadow, an asymmetric ≈20 px corner radius on the free side only, a 10 px fore-edge stack
    on the free side, the bound side bled off the screen, and a field the page is not.
    **Shipped.** `leafSideOf` in `packages/core` is the only thing that answers "which edge
    is free" — page parity, never a stylesheet's `:nth-child` or a logical property, since
    the free side flips with parity and logical properties flip with reading direction. Two
    corrections came out of building it and are recorded where they were claimed: `.host`
    **keeps** its `--paper-raised` background (the vendored SVGs have no background rect, so
    that fill is the paper, not a card — `page-turning.md` §3.1 ③ overreached), and **every
    golden baseline moved on both platforms**, which §6.4 had predicted would not happen —
    the new marks are outside the shot, but the shot's subject got 2 CSS px wider. One thing
    §2.4 describes is **not** done: on the desktop spread the leaf still floats ~150 px from
    the crease, because it fits its half and `holdAxis` centres what fits. Closing that gap
    means making core's centring rule conditional on being in a spread, which conflicts with
    the invariant that fixed the double-centring defect; it is tracked on its own. The
    **fold** (§3–§4) is **shipped too**. Its rule is the part worth reading: **a crease means
    the two pages face each other in the print, a gap means a leaf turned, sunk paper behind
    a dashed edge means the print has a leaf here and this build does not, and nothing at all
    means it was not a turn** — resolved by `foldBetween` in `packages/core` from `spreadOf`
    alone, never by parity in a stylesheet, so a correction to the print's pairing corrects
    every fold at once. That is not hypothetical: writing this document is what caught
    `spreadOf` pairing the wrong two leaves, and one line in `pages.ts` moved every spread at
    once. The predicate takes **no inventory parameter**, and the first draft's was the
    document's own worst idea: adjacency is a fact about the paper, and a predicate that
    could see what we vendored would be one array away from calling 7 | 9 a gap — the exact
    lie the section exists to prevent. With three non-adjacent pages vendored, **every turn
    in the shipped build is a hole and no crease can be drawn until Loop 4b** — which is the
    design working, not a limitation. One glyph never moves: the band is a third object
    crossing two stationary pages, asserted per frame in `page-turn.spec.ts`, and under
    `prefers-reduced-motion` it is not inserted at all rather than inserted-and-instant. Two
    things surfaced only because the turn got tests: a failed turn was naming the page still
    on screen rather than the one that failed, and on a desktop spread the band has to be
    portalled into the open book or it stops at the gutter. The visual half is the twin of
    follow-up ⑩'s §7 ④ (the turn is silent about the page it skipped) and they landed
    together. **Drag-to-turn** (§4) was held back to be designed on its own rather than as a
    detail of the visual half, and is now **shipped too**. `PointerIntent` has a `"turn"`
    verdict, and the whole safety argument is the *order* of the ladder: two pointers ⇒
    pinch, a completed 350 ms hold ⇒ marquee, and only then *sideways across a page that
    fits* ⇒ turn. Rules 1–2 keep absolute precedence, so **the marquee never paid for the
    turn** — a stroke cannot both hold for 350 ms and move before it. The slot the gesture
    spends is the one §4.1 measured: at fit-zoom a horizontal drag moves the page by zero,
    because `holdAxis` centres an axis that fits. `viewFitsAcross` asks that of **one axis
    only**, and that is not a shortcut — on a 390×844 phone the leaf overflows *vertically*
    at rest, so a two-axis predicate would report "does not fit" at fit-zoom and the gesture
    would be dead on the one device it was written for. Two numbers in it are **guesses and
    are labelled as such in the code**: the 2:1 axis ratio and the 25 % commit distance are
    §4.2–4.3's proposals, unmeasured there and unmeasured here (`page-transition.md` §7 ⑥
    already answered whether to reopen that: no). What the finger actually drags is **the
    fold** — the same single band the wheel turn already used, moved 1:1 with no easing — so
    §4.3's per-page `.leaf` wrapper stayed withdrawn and no glyph moves during a turn. The
    tracked band is *handed over* rather than replaced: `runTurn` finds it armed and
    re-targets it, which is why one gesture leaves exactly one `data-fold` in the DOM. Two
    things came out of building it. The desktop divergence in
    [`desktop-vs-mobile.md`](decisions/desktop-vs-mobile.md) row 19 said "Nothing" on a
    pointer, justified by *"a pointer drag already means marquee"* — false, since a marquee
    needs the hold; the rule is device-blind and the row is corrected in place. And a fold
    has an appearance before it has a destination: `crease`/`gap`/`hole` must be drawn while
    the finger is still moving, so the stage now asks its owner *which page comes next*
    (`turnTargetOf`) instead of guessing `page ± 1`, which with 7 | 9 | 19 vendored would
    have drawn the wrong band for the whole stroke. **Closed by**
    [`packages/core/src/gestures.test.ts`](../packages/core/src/gestures.test.ts) for the
    ladder and the commit rule, and
    [`apps/web/e2e/page-turn.spec.ts`](../apps/web/e2e/page-turn.spec.ts) for the band that
    follows a finger, the short drag that springs back, and the long horizontal drag that is
    still a marquee.

12. **A gate that enumerates from git has a smaller tree on the machine that writes the code
    than on the machine that gates it.** `gate:text-sources` listed `git ls-files`, which is
    the *index*, so a brand-new source file that had not been `git add`ed yet was outside the
    gate entirely. Reproduced rather than reasoned: a `packages/core/src/*.ts` carrying a NUL
    byte passed `pnpm gate:text-sources` while untracked and failed the same gate the moment
    it was staged. The boundary was exactly `git add`, which is the wrong boundary, because
    `make ci` is the mirror people run *before* staging — that is what it is for. CI never
    saw the gap and structurally could not: a checkout has no untracked files, so everything
    in the commit is tracked and the two machines disagree in the direction only the quieter
    one can see. The cost was a round trip — write a file, `make ci` green, push, CI red —
    for the one gate whose entire subject is a byte that makes a file unreviewable.
    **Closed by** [`scripts/gate-text-sources.mjs`](../scripts/gate-text-sources.mjs), which
    now lists `--cached --others --exclude-standard`: the index *and* what is on disk but
    neither tracked nor ignored. The count on a clean tree is unchanged at 166, which is the
    result to want — the fix adds files only when a working tree has them. One thing it also
    cost, and the reason the exclusion list grew: `apps/web/dist/assets/index-*.js` matches
    the source pattern, and until now the only thing keeping build output out of this gate
    was that it is untracked. `--exclude-standard` still keeps it out, but a gate whose scope
    is defined by `.gitignore` changes meaning when somebody edits `.gitignore` for an
    unrelated reason, so `dist`, `coverage`, `playwright-report` and `test-results` are named
    in the gate. This is the only gate in `scripts/` that enumerated from git; the others
    walk the tree or read a manifest, and were never in scope.

13. **Word geometry is a second corpus, not a layer, and the print is the question.** Loop 4b
    was the loop that was supposed to settle word granularity, and it settled half of it by
    arriving: `mushafs/hafs/kfqc/json/*` — the metadata behind the 604 pages now shipping —
    carries one polygon per **ayah** and nothing finer. So word-level selection cannot come
    from the pages the app shows, and the candidate named in §Loop 4b,
    [MushafDatabase-Ligature-Based-SVG](https://github.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG),
    is the only route left. Its README (read 2026-08-03) is encouraging on everything except
    the one thing that decides it: per-ligature groups with `data-text`, 604 pages, KFGQPC
    Hafs, a permissive Sadaqa-e-Jaria grant — **and no statement of which print**. Loop 4a's
    finding is why that is fatal rather than untidy: V1/1405H and V2/1421H disagree on 36
    pages, our corpus is V2, and a V1-paginated word corpus would silently invalidate
    `ayah-pages.json`, every edge's `dPage`, and every share link already in someone's notes.
    **What would answer it:** run 4a's own arithmetic against the candidate — check whether
    5:77 sits on its p120 and 5:83 on its p121, the two boundaries where V1 and V2 first
    diverge. That is an afternoon, not a loop, and it must happen before any word-granularity
    work is scheduled, because a NO means this feature needs a different corpus and a YES
    means it needs a second ~600-file vendoring with its own pin and gate. Blocks external
    task #65 (word-level selection → refined mutashabihat search) and the word-granular
    roots/tajweed painting Loops 5 and 6a left as ayah-fallback.
    **Answered 2026-08-04 — it is V2, and the blocker moved.** The arithmetic ran, wider than
    the two boundaries proposed above: not 5:77/5:83 on two pages but every page in all four
    known divergence bands (120–123, 144–145, 531–534, 564–600) plus controls on either side
    of each band and at both ends of the book — 56 pages, **56/56 with an ayah span identical
    to `ayah-pages.json`**. Two pages would have been enough to be right and not enough to
    know it: a probe that only ever looks at contested pages cannot tell "this corpus is V2"
    from "our own table is wrong in exactly the contested places", which is why the controls
    are in the set. So the answer is the YES branch — a second vendoring — and it is
    reproducible rather than remembered:
    [`probe-ligature-print.mjs`](../packages/etl/scripts/probe-ligature-print.mjs) against a
    pinned commit, with every fetched page's SHA-256 written to
    [`ligature-svg.probe.json`](../packages/etl/data/pages/ligature-svg.probe.json), so a
    rerun either reproduces or says loudly that upstream moved. Three things the probe found
    that this entry did not predict, and they are what the next scheduling decision actually
    turns on. **Weight:** 595 KB raw / 114 KB gz per page → **67 MB gz for 604**, 2.6× the
    26.2 MB the whole app ships today and more than double `gate:assets`' 32 MB projection
    ceiling. **Shape:** `<g id="md-word-NNN" data-surah data-aya data-word-index-in-ayah
    data-hafs data-imlaey data-line-number>` wrapping per-ligature `<path data-text>` — paths,
    not rects, so a word's box is measured or precomputed, never read off an attribute.
    **Coordinates:** our p120 is `viewBox="0 0 345 550"` under
    `matrix(1.3333 0 0 -1.3333 -115 640)`; theirs is `viewBox="0 0 382.68 547.09"` with
    `data-rect="90.91,72.17,338.10,474.94"` on `#md-page-inner`. Same print, different frame —
    a word box does not transfer without a per-page registration against the text block. Taken
    together those point away from "vendor a second set of pictures" and toward *vendor the
    boxes*: derive per-word rectangles in ETL, register them onto the shipped page's frame,
    and ship a manifest beside `ayah-pages.json` rather than 604 more SVGs the app never
    draws. The print question is closed; **the open question is now registration**, and it is
    arithmetic on two pages the way this one looked like arithmetic on two pages.
    **Registration answered 2026-08-04 — and the sentence above is wrong twice.** It is not
    per-page, and it is not against the text block.
    [`probe-word-registration.mjs`](../packages/etl/scripts/probe-word-registration.mjs) fits
    `ours = s·theirs + t` and *measures* the residual rather than assuming one exists. The key
    is a correspondence neither corpus was built to provide and both already carry: the
    **ayah-end ornaments**. Ours are `<g ayah:x ayah:y>`, theirs `<g id="md-aya-mark-NNN"
    data-surah data-aya>` — 5–20 exact point pairs per page, no fonts, no rendering, no
    judgment, which is the standard the print probe held itself to. `#md-page-inner`'s
    `data-rect` is never read. The answer over 61 pages: **scale 1.3333 in both axes
    everywhere**, `ty` a constant near **−88.6**, and `tx` one of exactly two values — **−114.6
    on even pages, −54.6 on odd** — which is the recto/verso binding margin, and *the same two
    constants already sitting in our own SVGs' `matrix(1.3333 0 0 -1.3333 -115 640)` /
    `… -55 …`*. The registration was in the repo the whole time; nobody had put the two frames
    side by side. Marker residual **median 0.104, max 0.506 viewBox units** — at 320–430 px
    that is 0.10–0.63 **device pixels**, so the per-page fit is a check, not a necessity, and
    "vendor the boxes, not the pictures" survives intact with the 67 MB never fetched.
    Two things the fit had to be taught, both recorded because both produced confident wrong
    answers first: **document order is not reading order** (our markers come out reversed on
    p120 and scrambled within a line on p577; pairing on emitted order fits a *mirror*, giving
    a negative x-scale and a residual of 157 on p575), and **the polygons are not under the
    flipping matrix** — registering against them rather than against the ink is what makes this
    a positive scale instead of a flip. Both sides are now sorted into canonical reading order
    before pairing. What the probe found on the way is follow-up 14, and it is a defect in
    **our** data, not theirs.
    **Closed 2026-08-04 — the boxes are vendored, and the plan held.** 378 MB was read to write
    2.2 MB: [`build-words.mjs`](../packages/etl/scripts/build-words.mjs) transfers **91,451**
    word rectangles onto our frame and writes them as 604 shards under
    `apps/web/public/assets/words/hafs-kfqc/` (**886 KB gz**, ceiling 1,792 KB) with a SHA-256
    per upstream page and per shard in
    [`word-boxes.pin.json`](../packages/etl/data/pages/word-boxes.pin.json). The 67 MB was
    never fetched into the repo, not one upstream byte ships, and the pages remain the
    quranpedia print unchanged. Residual over all 604: **median 0.089, max 2.722** — the max
    being p1, which is the override frame and a known-displaced page, so the two ceilings are
    2.0 standard / 3.0 override, measured rather than picked. Three things worth carrying
    forward. **One:** the fit is a *check* and not a necessity, exactly as predicted, but the
    check earns its keep — a handful of pages cannot pair their ornaments and borrow their
    parity group's median transform rather than guess, and they say which. **Two:** the word
    index is the **print's**, not the Quranic Arabic Corpus's, and the two disagree on
    **4,499 of 6,236 ayahs** because the print counts pause marks as words. Painting roots or
    tajweed at word granularity therefore needs an alignment between the two segmentations —
    that is now the one open piece of task #65, and it is a task, not a lookup. **Three, and
    the reason to have fetched a second print at all:** [`gate:words`](../scripts/gate-words.mjs)
    re-measures every box offline against the polygon it claims, with its own parser, and found
    a defect `gate:pages` structurally could not — on p577 the ink of `75:5`'s first word *was*
    covered by a tappable box, the **wrong ayah's**. No orphan ink, so no orphan check could
    ever fire. Of 86,965 lexical words exactly one was misplaced; it is repaired in
    `vendor-pages.mjs` as a fourth defect shape ("the stranded first word") and the count is
    now zero. Two witnesses see what one cannot, which is why both gates run rather than one
    standing in for the other.
    **The alignment landed 2026-08-05, and it is smaller than "a task, not a lookup" implied
    — because the two indices turned out to be monotone.** They never cross; they only group
    differently. Block alignment on a folded consonant skeleton succeeds on **6,232 of 6,236
    ayahs**, and the whole mus'haf reduces to three shapes: **1→1 67,853**, **2→1 9,533** (the
    print splitting a proclitic — وَ بِ لِ فَ — off the rasm), and **1→2 exactly once**, at
    15:7, where QAC holds `لَّوۡ` and `مَا` apart and the print writes them joined. 86,965
    print words ↔ 77,429 QAC words. The four that do not align are **orthographic, not
    segmentational** — 2:72, 12:39, 12:41, 37:130 — each named with its reason in two places
    that a gate holds against each other. The hamza fold is itself measured rather than
    assumed: without it 276 ayahs fail, every sampled one the same shape; with it, 4. Three
    things worth carrying. **One:** the map is stored as a **delta over the shipped word
    shards**, not a table — a table would restate the shards 86,965 times and make it possible
    for the two to disagree, and a delta can only fail to apply. **Two:** it is checked without
    the corpus it came from. The 380 MB upstream is not vendored, so
    [`gate:align`](../scripts/gate-align.mjs) **applies** the delta to the committed shards and
    compares the result against the vendored QAC morphology — a third witness neither side
    controls. That is precisely the shape 12 lacked. **Three:** it is queryable —
    `pnpm align 2:4 [--print N | --qac N]` answers in a second, offline. The record is
    [`docs/design/word-indexing.md`](design/word-indexing.md); what is still open there is
    where the *app* reads the map, and that waits for the first caller.
    **Tajweed was the one consumer this alignment could not serve**, because its offsets
    address a third text — Tanzil's — and not either index here. Measured 2026-08-06 by
    `pnpm probe:tajweed-words`, which reconstructs that text from the print's own `data-hafs`
    instead of vendoring it, and audited to the end on 2026-08-07: **99.86%** on a character
    oracle covering **100% of annotations** (93.65% weighted by what each check risks),
    **83.31%** of annotations inside one print word, **16.69%** across two adjacent
    ones, and an orthographic residual of **ten ayahs — each one named**, one of them
    drifting more than ±2 codepoints and the rest not. Same finding as above and for the same
    reason — the disagreement between two Uthmani segmentations is spelling, not structure —
    and the proof is that two of the ten are the *same* two ayahs `lib/segmentation.mjs` already
    names for the print↔QAC alignment, reached from a third text neither of those involves.
    So the tajweed bake is priced ETL work rather than a corpus hunt.

14. **An ayah polygon does not always cover the ayah.** Found by 13's registration probe, and
    the reason to state it separately is that it is not a word-selection problem — it is wrong
    in the app **today**, at ayah granularity, on pages a reader opens now. With the transform
    fitted, every word on 61 pages was mapped into our frame and its centre tested against its
    own ayah's polygon. 287 of 8017 fall outside. 42 are single waqf/hizb marks (ۖ ۗ ۚ ۛ ۞),
    which the corpus makes separate words that sit superscript above the line so their centres
    land in the line above — benign, counted separately, not a defect in either corpus. The
    remaining 245 are two real defects, and **both are detectable from our own shipped SVGs
    with nothing downloaded at all**, which is what makes them gateable:
    **(a) Missing line fragments.** An ayah's polygon covers only some of the line bands its
    words occupy — always the *leading* ones, always where the ayah flows in from the previous
    page. Ten pages: 2, 431, 545, 551, 554, 564, 566, 575, 594, 599. The worst is **p545**,
    where `58:22` runs across five full lines that carry no polygon whatsoever and the ayah's
    only rect sits on line 6 — 50 words untappable; then **p575** (`73:20`, six lines, 77
    words). Internally the signature is exact: the page's topmost polygon sits a line or more
    below the median 7.3, *and* the first polygon is a mid-surah ayah rather than an `X:1`
    (a genuine surah header also pushes the first polygon down, which is why the second half
    of the test is needed and why a naive "top is low" scan flags 57 pages instead of 10).
    **(b) Pages 1 and 2 are malformed outright.** `1:4` has **zero height** (y 76.2–76.2) and
    can never be hit by anything; `1:5`, `1:6` and `2:2` carry rects running to y 382 and
    x −19.6 inside a **235×235** viewBox. This is Al-Fatiha — the most-opened page in the book.
    It is also why p1 is the worst fit in the probe (residual 2.72 against a median of 0.10):
    the ornament markers it is fitted on are displaced exactly as the polygons are, so the bad
    fit is a *symptom* and not a cause.
    Two further scans came back clean and are recorded so nobody re-runs them: no page has a
    missing *trailing* fragment, and the 42 uniform ~11.8-unit horizontal gaps inside line
    bands are **ayah-end ornaments** sitting in the seam between two polygons — systematic,
    benign, and not a hole (verified on p577, where the gap is exactly where `75:5`'s ornament
    lands).
    **What would answer it:** the defect is upstream in the polygon metadata
    `vendor-pages.mjs` reads, so the fix is either a repair pass there or a re-derivation of
    the missing fragments from the line grid — and either way the check belongs in
    `gate:pages`, which already cross-checks the print but has never once asked whether a
    polygon covers its own ayah. That gate is the deliverable; the numbers above are its
    fixtures. Blocks nothing, breaks reading today.

    **(b) is withdrawn, and half of (a)'s page list with it — 2026-08-04, building the gate.**
    Pages 1 and 2 are fine. `1:4` is a clean quadrilateral 116 × 27 units; nothing on either
    page leaves its viewBox. The report above came from a scan that decomposed every polygon
    into axis-aligned rectangles, which is what the `M…h…v…H…Z` form on nearly every page
    actually is — but **118 polygons in the corpus are general polygons**, L-shaped where an
    ayah wraps mid-line, and 11 of those 118 are on pages 1 and 2, whose surah-frame layout
    uses almost nothing else. Bounding a general polygon by its rectangles invents area it
    does not have and edges it does not have; that is the whole of the finding. The lesson is
    in `subpaths()` in `gate-pages.mjs`, which fails on a curve command rather than guessing:
    a parser that quietly tolerates a shape it was not written for reports the shape, not the
    data. p1's 2.72 residual is unexplained again — 7 markers inside a decorative frame is a
    plausible cause, and it is not a polygon defect.
    **That count read 189 here until 2026-08-04, and the correction is the same lesson a
    second time.** Re-measured against the assets of the commit that first wrote it, it was
    118 there too — so it was never drift, it was float equality. The corpus writes its
    rectangles relative (`M80.6 153h184v36h-184Z`), 80.6 + 184 − 184 is 80.59999999999997,
    and under `===` the closing edge of a perfectly good rectangle is neither horizontal nor
    vertical: 71 of the 189 were rectangles that missed by 3e-14. A parser that quietly
    tolerates a shape it was not written for reports the shape; a comparison that quietly
    demands more precision than the data carries reports the comparison. `gate:pages` now
    counts both figures on every run and prints them, so neither can be carried in prose
    again.
    Rescanned with a parser that reads the polygons as polygons: **zero** zero-area subpaths,
    **zero** slivers, and three subpaths outside the viewBox by 0.8–1.5 units at the bottom
    edge (p187 `9:6`, p429 `34:14`, p515 `49:4`) — rounding at the page foot, not a defect.
    Eleven pages fail, not ten, and the (a)/(b) split was the wrong cut. The right one is by
    **signature**, because that is what a gate can test:
    **leading** — the topmost band sits a full line below where pages start while the first
    polygon is mid-surah: **545, 551, 554, 564, 566, 575, 594, 599**. p545 and p575 are as
    described above and are the two that cost a reader real ayahs.
    **gap** — an uncovered strip between two bands where the band below is not an `X:1`:
    **431** (21 units, `34:23`'s single band straddling two lines instead of tiling them),
    **602** (25.5, `106:4` reduced to two 4.4-unit slivers) and **604** (27.5, `114:6`, the
    same). A surah header leaves a 63–80 unit gap on 64 pages and that is the print; the ayah
    number, not the width, is what separates a header from a hole.
    Page 2 was in the list only through the withdrawn (b). It has no defect.
    **The gate landed 2026-08-04** in `gate-pages.mjs`: the two signatures above, thresholds
    read off the corpus (median page top 7.3, median line height 36) rather than written down,
    and the eleven pages as an *allow-list* — a twelfth fails, and so does a page that stops
    failing, so the repair cannot land without deleting its entry in the same commit.
    **What is still owed:** the repair itself. It is upstream in the polygon metadata
    `vendor-pages.mjs` reads (confirmed against `545.json` at the pinned commit: `58:22` really
    does carry one rect there), so it needs a declared repair pass beside `ID_REPAIRS`, a
    re-vendor, and a re-pin. Blocks nothing, breaks reading today.

    **The repair landed 2026-08-04 — and eleven pages turned out to be seven short.**
    Writing a repair means deciding where a missing rect goes, and that number has to come
    from the page rather than from taste. It comes from the page's **line pitch**, taken as
    the *modal* rect height and not the median: a squashed or stretched rect is itself the
    defect being repaired, so a median would let the defect lead the measurement. Every
    full-size page reads back 36 units — including p227 whose rects are 28.8, p468 whose are
    46.2 and p560 whose are 29.3 — and `(bottom − top)/36` rounds to **15 lines** on 534 of
    602 pages, 13 on the ~40 that open with a surah header. So the top of a page's text block
    is `lastRectBottom − 15 × pitch`, which is what a leading repair extends up to.
    Before writing any of it the *detector* was rebuilt, on the principle that a repair
    validated by the signatures that found the defect proves only that the signatures were
    satisfied. The new one measures the thing itself: map every glyph through the page matrix
    and ask whether its centre falls inside some polygon. Run across the corpus it found
    **seven more pages**, and the reason eight of the original signatures' near-misses got
    through is one line — `bands[0].ayah !== 1` excused any page whose first polygon is an
    `X:1`, on the correct observation that a surah header pushes the first polygon down. It is
    correct about headers and wrong about **542** (`58:1`, one abandoned line), **549**
    (`60:1`, four) and **558** (`65:1`, three), which have a header *and* an abandoned run
    above the ayah's only rect. The other four are a shape the old rule did not model at all:
    a rect off the line grid, so its top edge cuts through a line instead of sitting between
    two — **227**, **294**, **468**, **560**. Repairing one of those moves the neighbouring
    ayah's rect too, since the strip between them belongs to exactly one of them and both
    boxes must agree where; hence 21 edits across 18 pages.
    Two things had to be learnt the hard way and are recorded so they are not re-learnt.
    First, **the left-margin sliver**: upstream gives a surah's `X:1` polygon a ~12-unit rect
    at the *left margin* on the line where the previous surah ended — **above** the header, not
    below it (p106 `5:1` starts at y152.25 while its header band is 188.25–260.25). So "where
    the ayah-1 polygon starts" is not where the surah's text starts, and a furniture window
    anchored there measures 0.00 lines tall and invents 69–99 orphans on p106, p255, p440,
    p467 and p515. Furniture is therefore defined as a *gap in the tiling* that some ayah-1
    rect picks up directly below — no anchor, no page list. Second, **the tolerance is
    measured, not chosen**: benign glyphs sit at most 8.8 units outside their box (a fatha
    rides above the line it belongs to), real defects a median 36 out, so 12 separates them and
    lets the gate demand **zero** rather than carry a count that would absorb the next defect.
    Six other detector designs were tried and discarded — a span/orphan heuristic whose
    margins were 211 against 226, a glyph-count fingerprint that did not survive the full
    corpus, band grouping that double-counts because upstream merges consecutive full-width
    lines into one tall rect.
    `gate-pages.mjs` now carries two tests, ORPHAN and BAND, both demanding zero, and **no
    allow-list at all** — it knows nothing of the repair table, so a regressed repair and a
    newly-broken upstream fail identically. Eighteen pages before, zero after. The repairs are
    `POLYGON_REPAIRS` in `vendor-pages.mjs`, declared as the third transform beside svgo and
    `ID_REPAIRS`, each carrying the exact upstream `d` it replaces so a fixed upstream dies
    loudly; they run *before* svgo, because svgo rewrites path data at `floatPrecision 1` and a
    `from` written against optimized output would be matching our own rounding. The re-vendor
    changed exactly those 18 files and nothing else, the Loop 0 self-test still reproduces
    pages 7, 9 and 19 byte-for-byte, and the pin moved only in its `vendored` hashes.
    **The proof is 13's own probe**, which is where this started: 245 ordinary words adrift
    before, **7** after — all of them on **page 1**, the decorated Fatiha frame, the one page
    with its own override transform and the 2.72 residual noted above as still unexplained. It
    is also the page the coverage gate skips by name, because it is set as a decorated frame
    rather than a fifteen-line block and every line-pitch statement here is false of it.
    Closed.

    **The re-run also explains the 2.72, and the probe's own record needed correcting.**
    Re-running the probe against the repaired corpus and writing the result — because a
    recorded measurement whose subject has changed will, on the next run, raise the alarm it
    exists to raise for a reason that is not "upstream moved" — put the ordinary residue at
    **7 of 8017** and left one hole, `1:4` on page 1. p1's residual was left "unexplained
    again, 7 markers inside a decorative frame is a plausible cause" when (b) was withdrawn.
    The fitted constants now say more than plausible: the override group fits **sx 1.163
    against sy 1.137**, a scale that differs between the axes, where every one of the 59
    standard pages fits 1.3333 in both. The decorated frames are not the fifteen-line block at
    a different offset; they are a different geometry, which is a property of the print and not
    a defect in anything. What did need correcting is the probe result's own `$residue`, which
    still carried (b) as fact and claimed both defects were "filed in docs/performance.md and
    docs/issues.json" — performance.md never carried either. It now records the withdrawal beside
    the original, including the detail that makes it worth recording: the false positive was
    produced **twice, by two independently written parsers** — one assuming the axis-aligned
    `M…h…v…H…Z` rect form, one reading svgo's relative commands as absolute pairs — and two
    wrong parsers agreeing is not a confirmation.

15. **Word selection is finger-only, and it is the first thing this app can do that a
    screen-reader user cannot.** Shipped 2026-08-04 with word-C (task #65). Every other way
    of selecting has a keyboard path and an announced result: an ayah is a `role="button"`
    named «الآية ٢:٤٨» that Tab reaches and Enter selects, and a hop announces where it
    landed. The descent to word granularity has neither. It begins with a 350 ms press
    *inside* an already-lit ayah — a gesture with no key that stands for it — and what it
    produces is ink in `#hifth-overlay`, which is decorative by design and adds no node, no
    role and no name to the tree. `e2e/word.spec.ts` asserts exactly that, before and after,
    and the assertion is deliberately double-edged: it protects the ayah buttons from being
    buried under overlay nodes, and it is also the proof that a reader who cannot see the
    page gets nothing from this feature at all.

    **Why it shipped anyway, rather than waiting.** Nothing above the stage consumes a word
    run yet — `onSelectWords` has no listener, because the hop still searches at ayah
    granularity until ⑬'s print-vs-QAC segmentation alignment lands. There is, today,
    no *outcome* to announce; a keyboard path would reach a state that does nothing, and an
    `aria-live` region would read out a phrase and then fall silent. Building the access
    path before the thing it accesses would mean designing the announcement twice.

    **What would answer it,** and the order matters: ⑬'s alignment first, so a word run
    means a refined search rather than a highlight; then the two halves together — a key
    that descends from a selected ayah (Shift+Arrow is the obvious candidate, and it is
    already the shape a reader expects from every text field they have ever used), and an
    announcement of what the run *is* («من «الحمد» إلى «العالمين»» — the first and last
    word, not a count), since «٤ كلمات» tells a memoriser nothing they wanted to know. Both
    are cheap once there is something to say. Indexed as
    `plan-word-selection-is-finger-only` in [`issues.json`](issues.json), owned by an agent,
    blocked by ⑬ rather than by a human.
    [`decisions/word-selection.md`](decisions/word-selection.md) is the record of what the
    gesture is and what proved it.

    **Answered 2026-08-05 by word-D, and the prediction above is half right in a way worth
    keeping.** The order held: ⑬'s alignment landed first (`word-alignment.pin.json`, and
    §11 ① of [`design/word-indexing.md`](design/word-indexing.md) records where the app
    reads it), so a word run now *means* something before it was given a key. The key is a
    second `Enter` on the ayah that is already selected, not `Shift+Arrow` — the reasoning
    above was that a reader expects the text-field grammar, and they do, but `Shift+Arrow`
    is the *extend* half of that grammar, not the *enter* half, and it is what extends a run
    here too. The rule the app teaches is instead the pointer's own: a further action on the
    current selection means words. One sentence for both hands. `←`/`→` carry the run,
    `Shift` grows it, `Escape` climbs exactly one rung.

    **The announcement went the other way, deliberately.** This item asked for «من «الحمد»
    إلى «العالمين»» — the first and last word — on the grounds that «٤ كلمات» tells a
    memoriser nothing they wanted to know. That is right about the count of *words* and it
    is why the shipped announcement does not count them: it says «٧ مواضع مشابهة» — how many
    places in the mus'haf this run turns out to be about. The outcome, not the selection.
    Naming the words would mean reading scripture back to the reader through a UI string,
    which is the one thing the word grain exists not to do (§10 of the word-indexing design,
    and `gate:notext` behind it), and the reader can already see what they selected — what
    they cannot see is the answer. The identity half the alignment unblocked stays unspent.

    **What is proven, and what is still owed.** `apps/web/e2e/word.spec.ts` drives the
    descent from a real focus ring on both devices and asserts that the arrows never reach
    the page-turner underneath; a second test asserts the live region says an outcome. What
    no automated check can say is whether a count is *enough* — that is the ledger's
    `screen-reader-walkthrough`, owned by a human, and it is the only thing that could
    reopen the phrasing. [`decisions/word-search.md`](decisions/word-search.md) is the record
    of what a span claims, why a run has three outcomes rather than two, and what the refined
    search still does not do — the rail beside the page is not filtered, only counted.

16. **The golden baselines predate the spread triage, and twelve shots fail at a clean
    checkout.** Found 2026-09-01 while verifying the settle step of the desktop-triage thread,
    which ran the whole Chromium suite. The phone goldens (`e2e/golden.spec.ts`, Chromium; the
    darwin baselines under `e2e/__screenshots__/darwin`) were last written in `259fde0`
    (2026-08-07). Twelve now fail: the selection, breadcrumb and phrase states on pages 1, 7, 9,
    19 and 604, and the page-7 marquee. The signature is one change, not twelve — the whole
    page sits a few pixels lower after a hop, so every shot taken after a hop differs, from
    2,624 px (0.01 of the image) on the page-9 breadcrumb to 59,475 px (0.12) on the page-7
    selection, and the marquee shot grew one row, 574 → 575 px. Attributed by bisection, one
    build per commit: the page-7 selection shot passes at `7d4402e` and fails at `b90b450`
    with the identical 59,475-pixel count, and every commit since inherits it; the working tree
    adds nothing (the same counts with the whole tree stashed at `ff81f8e`). `b90b450` is the
    spread-triage commit that, among other things, made a hop re-centre the page so the two
    leaves land level — so the shift is most likely that fix reaching the phone framing, which
    is what a golden exists to make *deliberate*, not to forbid. **What would answer it:** the
    owner looking at one diff (`npx playwright show-report` after a `--project golden` run) and
    saying whether the new framing is the wanted one. If it is, `make golden` rewrites the
    darwin baselines and `make golden-linux` the linux ones in the pinned image, in one commit
    that says why; if it is not, the fix goes back into `b90b450`'s stage change. Not
    re-baselined silently: twelve shots changing under a commit that never mentions them is
    exactly the event the goldens are for. The linux baselines were not checked here — they
    run only in the image. Blocks nothing; the rest of the Chromium suite is green (176
    passed, 1 skipped, the iphone project not run — WebKit is not installed on this machine).
    **Closed 2026-09-01.** The owner looked at the diff — the whole page one pixel lower,
    every glyph edge different, the highlight bands themselves unchanged — and accepted the
    framing. Both sets were rewritten in one commit: darwin by `make golden-update`, linux by
    `make golden-linux UPDATE=1` in the pinned Playwright image, twelve shots each, the same
    twelve on both platforms and nothing else. **Closed by**
    [`apps/web/e2e/golden.spec.ts`](../apps/web/e2e/golden.spec.ts) against the new
    baselines: the next shift of the framing fails the same twelve shots again, on both
    platforms, which is the event these exist to make deliberate.

17. **Two ayah boxes are cut short of the line, and the pen draws them thin.** Found
    2026-09-01 by the whole-book box sweep (`pnpm gate:boxes --list`), the first thing it
    flagged that no reader had reported. Of the 12,350 rectangles that make up the 6,236 ayah
    boxes, two are not a whole number of lines tall: 68:3 on page 564 (27.9 units on a 36-unit
    line, 0.77 of a line) and 107:2 on page 602 (28.3 units, 0.79). Both are the same shape —
    an ayah's short tail at the left margin, where the polygon layer cut the box some 8 units
    short of the line and started the *next* ayah's box that much early, so the two boxes
    still tile the column but the seam is in the wrong place. The pen accepts them (they are
    rectangles) and draws a band 0.72 of the *rectangle's* height rather than the line's, so
    the lit tail is a little thinner and sits a little higher than its neighbours; at print
    size in `docs/design/ayah-box-sweep.html` it is hard to see, and a reader would sooner
    notice the next ayah's band starting above its own first word. Every other rectangle in
    the book is on the grid within 0.2 of a line, which is what makes two worth a row: this is
    a print quirk, not a class the pen has to learn. **What would answer it:** either a repair
    in the vendoring step — a `POLYGON_REPAIRS` entry in `scripts/vendor-pages.mjs` that
    stretches each tail to the line and pulls the next box back, then re-vendor and re-pin the
    two pages — with `OFF_GRID_COUNT` in `scripts/gate-boxes.mjs` lowered to 0 in the same
    change; or a decision to tolerate it, written here, in which case the gate keeps holding
    2 so that a third is still an event. Not chosen here because the fix is a corpus edit, and
    corpus edits are owner-visible in the pinned pages. Blocks nothing. **Fixed, 2026-09-06:** the
    first answer was taken. The vendoring step now carries a repair entry for each tail that
    stretches it from ~28 units to its line's foot (36); the two pages were re-vendored and
    re-pinned so the change lives in the pinned bytes, and the box gate's off-grid count was
    lowered to 0 in the same change, holding as ceiling and floor so a third off-grid box is
    again an event. Only the two target boxes moved — each is invisible until its ayah is
    tapped, so no plain-page render changed and the goldens were untouched — and the owner saw
    the before/after of both pages before it was committed. **Closed by** the box sweep gate,
    which now refuses any rectangle off the line grid. The 348 MB upstream fetch that had
    blocked this was run once, under `--fetch`, and reproduced all 604 pages byte-for-byte
    before the two repairs were applied, so the two changed pages are the whole diff.

18. **The page-bar's two questions are answered, and the app now does what they say — save one phone-only corner.**
    Both were settled by the owner on 2026-09-02, and both chose the same option. A juz marker
    is a **button**: a tap on it jumps to that juz, and the page-drag is untouched by it — with
    one refinement the owner asked for, that a marker **grows as the pointer nears it**, small
    and clear of its neighbours at rest and up to about two-and-a-half times its size under the
    thumb, so it is easy to hit yet can never eat the drag; it never grows while a drag is under
    way. And a page that carries a juz **seam belongs to both juz** — on the four such pages
    (62, 121, 201, 502) the bar names the juz before the seam *and* the juz after it, rather
    than picking one. Both winners are already built as the interchangeable component the
    live-options tenet asks for — the growth is a pure, unit-tested function and the tap-button
    strategy carries its reach and peak — and both are mounted live on the decision page
    (`docs/design/page-bar-options.html`), which now also records the two answers in its own
    face. **Graduated, 2026-09-02:** the app's own bar now carries the winner. Each marker is a
    button that jumps to its juz; on a pointer device it grows as the pointer nears it and never
    while a drag is under way (a touch device, which has no hover, gets the plain button); and
    the bubble under the thumb names both juz on a seam page — the pack shelf and the wheel keep
    one juz each, exactly as the `boundary-juz` decision scopes it, so "both" is the bar's answer
    only where the seam is visible and nothing else has to widen its sentence. Per the
    `graduation-losers` decision (option A) the two losing strategies and their live-page wiring
    stay in the core module and on the decision page, so a reader can still feel why the winner
    won; the bar imports only the winner. The tap-to-navigate and the growth are covered by a
    desktop end-to-end spec against the real corpus and by the component tests, and the whole
    desktop suite and both decision gates are green.
    **What is left:** the one part the desktop live page cannot prove — a
    phone-bar layout that can carry a two-juz
    seam label where the bar is 0.4 px a page and there is no pointer to grow a marker for. It
    needs the owner's phone (or a WebKit run local darwin cannot launch), so it stays open as a
    device-bound check rather than something drawn here. Blocks nothing shipped; the bar works
    today.

19. ~~**A developer can now lay the outside library's page beside ours — and a toggle that lays
    it *over* ours, in the running app, is what comes next.**~~ — **closed 2026-09-30**: the
    toggle is built, gated and eye-checked as recorded below, and the two sibling decision rows
    it waited on have merged decided; follow-ups 20 and 21 carry what comes next. Opened 2026-09-08, from the
    direction given the same day: a development-only switch that compares a page powered by
    the outside library with the page this app has always shipped.
    **Why:** our shipped pages are outline drawings, and until now nothing in the building
    tools could say whether page N shows the right verse on the right line — only a person's
    eye could, page by page. The held copy of the library exists to be the second draughtsman
    that can ([qul-store-purpose](decisions/qul-store-purpose.md), option B): draw the same
    page from the library's word-by-word plan and stand it against ours, so a slipped line or
    an ayah ending one line early is *seen* rather than assumed away. That decision left "how
    the check is shown" to the tool, and this follow-up is the tool's answer.
    **What is built (2026-09-08):** a reader that pulls one page out of the held store into a
    gitignored fixture (`packages/etl/scripts/qul-page-fixture.mjs`); a development-only page,
    `apps/web/qul-diff.html`, that is not a build input and stands the shipped print beside the
    store's page; the structure layer — each line's verse and word run, a medallion where an
    ayah ends — checked by eye on pages 1 and 300, both registering **line for line** with the
    print. First finding: the store carries an explicit surah-name line that the print folds
    into its decorative frame; a difference of convention, not an error. Then the print's own
    word-shape font fetched into the ETL's gitignored cache and served in dev only, so the
    store's page is drawn in the letters the print uses, not only in labels — and both pages
    re-checked with the letters in place: every word on the line the print has it on. One
    wrong turn worth keeping: the first font fetched was the library's general Nastaleeq
    text face, and it drew every word as an unrelated ligature, because the print's font is
    *one file per page* — page N's words are a run of private code points that only page N's
    file maps to those words. The right resource is the library's per-page pack (604 files,
    69 MB zipped, the tajweed-coloured cut; licence cleared to hold 2026-09-08).
    **What is decided here about shape — overlay, not swap.** The in-app toggle lays the
    store's page *over* the print at identical geometry and lets a developer flip between
    print, store, and both, rather than replacing the print. Reason: swapping the page out
    would take with it everything the app does *with* a page — the tappable ayah shapes, the
    highlighter, marks, hops — so the developer would be comparing a page nobody can use. An
    overlay keeps the app whole, and flipping two drawings in one place is how a printer's eye
    catches a registration slip in the first place. The side-by-side page stays as the
    instrument for a page-at-a-time audit; the overlay is for seeing the store's page in the
    real frame, zoomed and turned.
    **What keeps "development only" a fact and not a promise** — three legs, the same three
    the sibling branch's open record names: the words and the font never enter tracked files
    (gitignored fixtures and cache; the scripture gate reads the tree) — *done*; the
    development path is compiled out of the public build (a separate entry that is not a build
    input, a server route that exists only in dev, and the in-app toggle behind a build-time
    flag like the perf probe in follow-up ①) — *done*, page and toggle both, 2026-09-08; and a
    gate that reads the **built** bundle and fails on the store's held letters or on the loader that
    reaches for it — *done*, 2026-09-09. The two older gates never covered this:
    `gate:scripture` reads the tree, and `gate:notext` is a Safari rendering check wearing a
    scripture name.
    **The overlay, built (2026-09-08):** one drawing of the store's page, shared by the
    side-by-side page and the app (`apps/web/src/qul-diff/storePage.ts`), and the in-app
    toggle behind the build-time flag (`make dev-qul`; a pill in the corner flips print /
    store / both, and says for the page in view whether its lines paired). Two things had to
    be worked out for the store's words to land *on* the print rather than near it, and both
    come from the print's own measurements, not from a guess. **Where the lines are:** the app
    ships every page's word boxes, and those boxes fall into rows; the rows *are* the print's
    lines, so each store line is placed at the row it pairs with, and a line with no boxes of
    its own (a surah name, a basmala) at the position a straight line through the others
    predicts. The pairing had to learn to ignore the few boxes that are not a word tall — the
    small signs that sit in the gutter between two lines bridged two rows into one on page 300
    until they were set aside. **How big the letters are:** the library's font is cut so that
    every full line of a page fills the same measure at one size, so the size is *measured*,
    once the drawing is on the page — the one size at which a line's natural width is the
    width the print gave that line — and the page's short centred lines (the two opening pages)
    are each set to their own row's width. Checked by eye on pages 1, 2, 3, 300 and 604: every
    line pairs, and on 300 the store's letters sit on the print's stroke for stroke. A bonus for
    follow-up ⑳: the pairing gives every store word a measured position in the app's own frame.
    **What closed it (2026-09-09):** a gate that weighs the built bundle. It does not fail on any Arabic letter — the app's own interface has an Arabic locale, and a gate that refused it would be switched off in a week. It fails on the two things that can only be the store: the store's font encodes each printed word as one private character (a presentation form or a private-use code point), which the interface's locale never uses; and the loader's own words — the dev-fixture route, the overlay module, the dev font, the build-time flag — which a normal build drops with the branch that names them. Measured zero of both on a real build, and it fails when a fake glyph or route is planted. One register loose end: branch `graduate-page-bar-winners` opened two
    rows this branch does not carry — *could a developer draw a page from the other library
    without a reader receiving it* (its option B is exactly this) and *should we build a fine
    check against the library's page map* — so whichever branch merges second stamps the first
    one decided B and points it here. Blocks nothing shipped; the app's pages are unchanged.

20. **Compare not only how the two pages look, but where a reader can tap.** Asked for
    2026-09-08, the same day the side-by-side view began drawing the library's page in the
    print's own letters: "beyond comparing masahif, I also want to compare selectable area."
    **Why:** the app does two things with a page — it shows it, and it answers a tap on it with
    an ayah. Follow-up ⑲ checks the first against the outside library; nothing checks the
    second. Each ayah's tappable shape was drawn from the print's own ink, ayah by ayah, and the
    only test of whether it encloses exactly the words that belong to it has been a person's
    eye. The library's page gives a second opinion at the word: it says which words make up
    each line and each ayah, and once those words are drawn in the print's per-page font at the
    print's geometry, every word has a measured box.
    **What it would do:** in the development view, lay the app's own tappable ayah shapes over
    the library's page and count, per page, every word whose box falls outside the shape of the
    ayah it belongs to, or inside a neighbour's. Zero is the expected answer on most pages; a
    non-zero count is a shape to look at, and a word that lands in the *wrong* ayah's shape is a
    reader tapping one ayah and being told another. Then a sweep by tool across all 604 pages,
    the way the highlight sweep in follow-up ⑩ replaced page-by-page looking.
    **What it depends on:** the shared drawing component and the overlay in ⑲, because the word
    boxes have to be measured at the print's geometry, not the workbench's, to mean anything
    against the tap shapes. Blocks nothing shipped.
    **What it found (2026-09-09):** the sweep is built and run across all 604 pages. Of 83,196
    store words, **96.3% tap their own ayah's shape**; 3.6% land in a neighbour's and 0.06% (47
    words) outside every shape. The flags are not misplaced tap shapes — they **concentrate at ayah
    boundaries**, and a page's count scales with how many boundaries it has (the worst pages are the
    short-surah pages where ayahs are one to three words: page 585 alone throws 131). On a line where
    one ayah ends and the next begins, the store's justification and the tap-shape edge disagree
    about which side of the split a boundary word sits, by about one word's width. No word lands on
    the wrong *line* — vertical registration is exact everywhere, which is the thing the shapes have
    to get right. Confirmed three ways: against the browser's own hit-test (zero disagreements on 738
    words), by structure, and by eye on three rendered pages. The 47 "outside" words are 15 the store
    justifies past the column edge plus 32 in the hairline between two shapes — neither a reader being
    told the wrong ayah. The story, the numbers and the reproduction are in
    [`docs/issues/qul-tap-sweep.md`](issues/qul-tap-sweep.md), the text-free evidence beside it. The
    tap shapes stand: the app answers a tap with the right ayah, page after page. A tighter next
    instrument would compare each store word against the app's *own* print words rather than the
    store's re-justification, removing the two-justifications hair; the boxes for that already ship.

21. **Can the library's page pick out a single harakah, and should it?** Asked 2026-09-08. The
    short answer is no, not as the page is drawn today, and the longer answer is a question for
    the owner rather than a build.
    **Why not today:** the per-page font draws each printed word as *one* character with its
    vowel and reading marks already part of the shape. There is no separate character for a
    fatha or a shadda to select, hide or colour; the tajweed colouring in the library's cut is
    baked into each word's shape by the font itself.
    **What it would take:** the library's plain Unicode word text (where a word is letters plus
    combining marks, each mark its own character) and its single Unicode Hafs face (resource
    245), neither of which is held. With those, marks can be filtered by kind at the text level —
    show or hide every sukun, every shadda — cheaply; colouring one mark on its own in a browser
    is not cheap, because a browser will not style half a shaped word, so it means drawing the
    text ourselves. Both files are Qur'an text and would join the held copy under the same
    licence read and the same never-in-the-tree rule.
    **What is open:** what the owner wants a selectable harakah *for* — a reading check, a
    tajweed lesson, a comparison against the print's own marks — decides whether the cheap
    filter is enough or the expensive drawing is needed, and whether either earns holding two
    more files. Nothing is fetched until that is said. Blocks nothing shipped.
22. **Should the outside library get its own command-line tool?** Parked 2026-09-29 when the
    session task list was cleared before the large refactor. The idea: one tool that signs in to
    the library, runs our checks against it, and pulls a page's HTML and its audio, instead of
    today's scattered scripts and hand steps in a signed-in browser. It is a new project rather
    than tidying up, and its shape is the owner's to set.
    **What is open:** whether it is wanted at all, and if so which of those four jobs it does
    first. Anything it downloads stays in the held store, never the repository, under the same
    licence reads as the rest of the library. Blocks nothing shipped.
23. **The commentary sources are merged but not on screen: how do they and the pitch's own
    drawer become one?** Found 2026-09-29 when every branch was brought back to main.
    **Done 2026-09-30.** The pitch's Study Quran notes are now one more commentary source
    behind the same shape as the others, so there is one drawer and one ✎. The drawer names
    whichever source it is reading, in its heading, its credit line and its button. The
    branch's second panel, which was never on screen, was deleted. The public app still shows
    no commentary: the drawer is only built into an app that has a source, which today means
    only the private pitch build. The story is in
    [`issues/tafsir-seam-not-wired.md`](issues/tafsir-seam-not-wired.md).
24. ~~**The commentary drawer can only read English, left to right.**~~ Left over from 23, found
    2026-09-30. The drawer's own words ("Surah introduction", "Hop to", the credit line) are
    English only, and it is set to read left to right, because the only source on screen is
    The Study Quran. The live tafsir service and a reader's own book can be Arabic.
    **What is open:** before any of those sources is switched on for readers, the drawer's
    words go into both languages, its reading direction follows the source's language, and a
    browser test opens the drawer on a live source. Nothing a reader sees today is affected:
    no public build has a commentary source switched on.
    **Done 2026-10-02**, test first. The drawer's own words are in both languages and its
    frame follows the app's direction; each source says the language it is written in (the
    live service through its build setting, a loaded book through its header, The Study
    Quran as English), and its words read in that direction whatever the app's language. A
    source that never says lets the browser judge each paragraph by its letters. The browser
    test is in the private pitch suite, the only build where the drawer exists: the app in
    Arabic, the drawer laid out right to left, the book's English still left to right.
25. ~~**Long-press a verse for a small menu of what you can do with it.**~~ Asked 2026-09-30, from
    another reading app the owner uses. Holding a finger on a verse opens a small menu headed
    with the surah and verse ("Al-Baqara: 174"): play it, play from it to a later verse, its
    translation, mark it, a note on it, share it, copy it.
    **What is open:** how this sits beside what a tap already does here (select the verse and
    open its drawer), and which of those actions this app has or wants. Share in it is the
    tray settled in the share-sheet-builder decision. Also open, found recording the options
    on 2026-10-01: a finger's tap on a verse draws a thin blue box around it as well as the
    orange (the outline that shows a keyboard user where they are), which on a phone looks like
    a stray mark; whether a touch should show it is settled when this is built. Built test first.
    **Done 2026-10-01, as a setting:** the owner asked for what a tap and a hold do to be a
    reader's choice in the info panel, with C as the default ([the options](design/verse-tap-and-hold.md)).
    A: a tap hides or shows the bars, a hold opens the verse menu with four more buttons. B: a
    tap opens that fuller menu, and full screen is a button. C: a tap opens the menu as before,
    and a hold opens a small menu beside the verse (never over it) with Play to, Mark, Note and
    Copy. On a computer a click always opens the menu, and F switches full screen.
    Translation and Share stay in the menu a tap opens. Still open, as item 30: the thin blue
    box a finger's tap draws.
26. **Print the surah name, the juz and the page number on the page itself.** Asked 2026-09-30,
    from the same app: the surah's name in one top corner, the juz in the other, the page
    number centred at the bottom, all in the print's brown, as part of the page rather than
    the app's bars. **Done 2026-09-30:** a thin band above the text and one below it, in the
    reader's language. They make a page taller, so in the two-page view every page is about 7%
    smaller; the owner kept them on the paper and the two-page view now starts at 775 px tall
    rather than 740.
27. ~~**Long-pressing the page number, the surah name or the juz gives each its own menu.**~~ Asked
    2026-09-30. Holding the page number acts on the page (share the page, and so on), the
    surah name on the surah, the juz on the juz, and a verse on the verse (25), so each shares
    and offers what fits what was held. Waits on 26, which puts those three on the page.
    **Done 2026-10-02**, test first. Each menu is titled with what was held. The page's: play
    the page, bookmark it, copy or share its link. The surah's and the juz's: play all of it,
    go to where it starts, copy or share a link to its first verse. A quick tap opens nothing.
    Two things the build found: the folded corner that drops a bookmark lay over half the juz
    on a right-hand page, so the top labels now keep a touch's width clear of it; and on a
    phone the bottom bar covers the page number, so it is held in full screen.
28. ~~**A plain tap on the text hides the app's bars for reading full screen; another brings
    them back.**~~ Asked 2026-09-30, from a pair of pictures: with the bars, a top bar (the page
    number, translation, contrast, bookmark) and a bottom bar (play, the reciter, the layout);
    without, the bare page. **What is open:** a tap on a verse already selects it here, so
    which gesture does which has to be settled by trying both in the hand before building.
    Built test first. **Done 2026-10-01** with 25: under A a tap hides the bars; under B and C
    full screen is a button in the bottom line, and a small "Show the bars" button brings them back.
29. ~~**Notes that gather verses from one part of the Qur'an.**~~ Asked 2026-09-30: a note is
    given a scope when it is made (a surah, a juz, a hizb, a page, or the whole Qur'an), can
    take any verse inside it, and when a verse is added the app offers the notes that can take
    it, the one used last first. The design is [scoped-notes.md](design/scoped-notes.md),
    seven build steps; its first three questions are answered. **Done 2026-10-01:** step 1,
    the rules and their tests, and step 2: today's notes move across on the device the first
    time the app opens, the old record is kept as a backup, the saved file carries the new
    notes, and the pins look as before. **Answered 2026-10-02:** [how adding a verse should feel](design/scoped-notes-feel.md),
    C and A (a new note with your three likeliest notes as choices in its box; a dot by the
    verse number). **Done 2026-10-02:** step 3, the note tool's box offering those notes, with
    an Undo. Step 4's first half: **your notes** in the page map, newest first, and a tap on
    one follows it verse by verse in a bar above the bottom line (its words a tap on its name
    away). Step 4's second half: a **small dot by the verse number** of each verse in a note
    with no pin on it, with a count when it is in more than one; a tap on it lists those notes
    beside it, and a tap on one follows that note from this verse. **Done 2026-10-03:** step 6,
    holding the juz name, the surah name or the page number offers the notes about that part
    and a new note about it, which starts with no verse. **Done 2026-10-03, which finishes it:**
    step 5's test (the verse menu's Note, on the computer and both phones); step 7, the part a
    note is about is a button in its box that widens it, or narrows it unless a verse would be
    left outside, and a note with no verse has it too, its choices drawn around the page open
    now; and the older note tests run on phones too, starting their notes with a hold and
    "Note". The parts are picked from their own small drawing (owner, 2026-10-03), from one
    harakah, a word and an ayah up to the whole Qur'an, each with a letter key; it has six
    looks chosen in the about sheet, the default a row of short lines, the whole Qur'an the
    longest on the left. A line of text per verse stays out, as the owner answered (question 5, one text per
    note for now); it comes back the day a real look-alike note feels cramped.
30. ~~**A finger's tap on a verse draws a thin blue box around it.**~~ Found recording the
    tap-and-hold options, 2026-10-01: besides the orange, a tapped verse gets the outline that
    shows a keyboard user where they are, which on a phone looks like a stray mark.
    **Done 2026-10-01:** only the keyboard shows it, the way every other control in the app
    already worked. A tap or a click still puts focus on the verse, so the arrows carry on from
    it, but Chrome's own blue ring no longer draws; a verse reached with the arrows keeps the
    app's ring. Safari never drew it on a tap. Tested on the computer and both phones.
31. **A wavy arrow for the places your memory jumps.** Asked 2026-10-03: a new tool that
    draws a wavy arrow from the word where your recitation left a verse to the verse it went
    to, and puts a small icon by the verse number counting the different verses you have
    jumped to from it, the icon also showing at "the next wasl". The design is
    [confusion-jumps.md](design/confusion-jumps.md): what is saved (from, to, and every time
    it happened, with the day and the device), the icon beside the note dot, the phone way in,
    the list behind the icon, the saved file's version 3, and nine build steps starting with a
    rough build. The owner answered the five questions on 2026-10-03 (the icon below the
    verse number, the note dot above; it counts different verses; next wasl is the next pause
    sign in the verse; the arrow stays faintly, to be tried by hand against "on request"; a
    device is a random id with a name you can change). **Built on the computer (steps 1-4):**
    the record and its rules, keeping jumps on the device, the red count by the verse number,
    and the Jump tool (J): drag from a verse to another, or let go anywhere to be asked where
    you went, with Undo. **Phones (step 5):** the Jump tool is in the Tools tray, and holding a
    verse offers "Jump…", which asks where you went with no arrow to draw. **The list (step
    6):** a tap on the icon lists where you went, most often first, with Go, Compare, Again,
    Beaten, Delete (with Undo), and Say where for a jump not named yet. **The saved file:**
    jumps go into it, as version 3 (a file with no jumps keeps its old number, so an older
    copy of the app still reads it); loading joins each pair's times, never doubles them.
    **The page map:** "Your jumps" lists every jump from every verse, the most often first,
    beaten ones greyed, and a tap goes to the verse you left. **The next wasl:** a smaller
    copy of the mark sits by the first pause sign after the word you left at, the place you
    would next stop and start again, with a count of the verses gone to from there.
    **The saved arrows:** a faint wavy arrow under the word you left at, with a label for each
    verse gone to. The owner chose on 2026-10-03 that they stay, faint, and asked for the other
    way (arrows only while the list is open or the tool is on) to be a setting: it is in the
    info panel as "Saved jump arrows", kept on the device. Both are recorded in
    [jump-arrows-options.md](design/jump-arrows-options.md).
    **Dismissed jumps:** Dismiss in a verse's list takes a jump off the page, with Undo, and
    a folded "Dismissed" group under "Your jumps" keeps it, each with Bring back. Nothing is
    deleted unless you press Delete. **Labels fixed the same day:** about 9 points on a phone,
    bare letters with a paper edge instead of a filled pill, in the gap between the lines, and
    near the left edge the arrow is cut shorter so its labels stay beside it (findings 3 and 4).
    **The list stands clear of its arrow, the same day:** opened low on the screen, it stands
    above the whole verse, or below the mark when the verse starts at the top, never on the
    lines that hold the arrow (finding 1). Every step of the design is built.
32. ~~**A surah's introduction in the pitch ended on the surah's opening verse, and some began
    partway through.**~~ Found 2026-10-03 walking the pitch as a scholar would: every
    introduction ended with the basmala in the book's English, the line the print sets under it as the
    surah's first verse, shown as if it were the introduction's last paragraph; Al-Kahf's
    began on "Finally," and Ta Ha's was the end of one word. **Fixed the same day** in the
    script that builds the pitch notes: the opening verse is left off, a broken-off word is
    dropped, and an introduction that begins partway through starts with "…" the way a printed
    excerpt does. The words themselves are never changed.
33. ~~**Most surahs have no introduction in the pitch, because the book's capture does not hold
    them.**~~ Found with 32: 61 of the 114 surahs have none, Al-Ma'idah's and Ta Ha's were lost
    whole, and Al-Kahf's is only its last paragraph. The capture only took each surah's
    introduction from the pages it captured, so where an introduction runs over earlier
    pages they are missing. The fix is in the capture, not here: capture the first pages of
    each surah's introduction again, then rebuild the pitch notes.
    Looked closer the next day: the clean text read from the reading app missed them, but the
    page pictures taken at the same time hold 59 of them. Reading words off a picture got
    about 92% of them exactly as printed (97% after fixing them from the book's own
    spellings); the rest were accents read wrongly, a commentator's initials misread and words
    split at line ends. **Owner's call (2026-10-04): capture them again from the reading app**,
    so an introduction is as exact as the verse notes beside it, rather than fill them from
    the pictures.
    **Fixed the same day.** The reading app only gives the text of the left page of an open
    pair, and these surahs all begin on the right one. With its window narrowed to one page at
    a time, the app gives that page's text whole, accents included. All 65 were read again that
    way, in the book's own project, so every one of the 114 surahs now has its introduction,
    and the three that were cut short are whole. Al-Tawbah, which has no basmala, is checked
    by hand against its page. The pitch tests open three that had been missing or cut short
    and check each one is there in full.
34. ~~**A surah's introduction sat on top of its first verse's note, not beside its name.**~~
    Owner, 2026-10-04: the surah's context belongs next to the surah's name, above the
    basmala, as a badge of its own. **Done the same day:** a small ⓘ is drawn on the page
    just left of each surah's name, and tapping it (or Enter on it) opens the introduction
    by itself, with no verse in it. Verse 1's note is now only verse 1's. The first two pages
    draw no line for the name, so there the badge sits beside the basmala. Tested in
    the pitch browser tests (Ya-Sin, At-Tawbah, the first two pages, the keyboard) and in
    unit tests of where the badge goes.
35. ~~**On a phone, a link to a long verse opened it with its lines cut off at both edges.**~~
    Found on 2026-10-04 walking the pitch as a scholar would: a link to Ayat al-Kursi
    zoomed in so far that every full line ran past both sides of the screen, and only the
    verse's first words were kept in view. **Fixed the same day:** a jump now zooms in only as
    far as the verse still fits across the screen with a small margin each side, and never
    out past the whole page. A short verse still lands at the full zoom, and a reader who
    zoomed in themselves keeps their zoom. Tested in the phone browser tests (links to 18:10
    and 2:255 must show the verse whole across) and unit tests of the zoom; the ten saved
    pictures of a verse after a jump were taken again, with the owner's OK.
36. ~~**The surah's name and each verse's number should be what you press, not a separate ⓘ.**~~
    Owner, 2026-10-04: the surah's name should feel like something you can press, and
    pressing it should give the surah's introduction; a verse should have the same, opening a
    choice of what to read on it. **Done the same day, in the pitch build:** the ⓘ is gone
    where a page draws the surah's name; the name itself carries a soft green wash and is the
    button (the first two pages, which draw no name line, keep the ⓘ by the basmala). Each
    verse's number is a button too: pressing it selects the verse, washes its number, and
    opens a short list beside it — the Study Quran note, similar verses in this surah, in
    earlier and in later surahs (with counts), words from the same roots, listen, and the
    surah's introduction. Pressing the verse's words still opens the note at once. Two faults
    found on the way and fixed: on a two-page spread the strip you grab to turn the page
    covered the number at the end of the bottom line, so it could not be pressed (a click on
    the strip that is not a drag now reaches what is under it); and the small menu lost the
    keyboard, because it tried to focus its first line while still hidden. **Not yet:** a
    line for a classical tafsir, which waits on the open choice of which tafsir edition to
    carry. Tested in the pitch browser tests (the name at Ya-Sin and At-Tawbah, every line
    of the menu, each pick, the keyboard, the bottom-corner number pressed with the mouse)
    and unit tests of where the wash and each number's ring go.
37. ~~**On a phone, a link to the book's first verse blew page 2 up past both edges.**~~
    Found on 2026-10-10 walking the pitch on a phone: the first two pages already draw their
    text about one and a half times larger than the rest, so it fills their paper, and a
    jump's closer look went on top of that. 2:1, one word long, landed at more than twice the
    size of every other page's type, with the basmala and the opening lines running off the
    left edge. **Fixed the same day:** on those two pages a jump takes off what the page has
    already enlarged, so it lands at the same size of type as on any other page, and never
    out past the whole page; with the setting that keeps the opening text at the usual size
    nothing changes. Tested in the pitch phone browser tests (a link to 2:1 keeps page 2's
    lines on the screen, which failed first, 171 pixels off the left edge) and unit tests of
    the rule.
38. ~~**On a phone held sideways, sharing a verse ran its last line off the page's foot.**~~
    Found on 2026-10-10 walking the pitch on a phone on its side: the share card stands in
    the window's corner beside the page, and the look-alike buttons, with nowhere else to
    go, stood over the top of the page's column, so the page moved the verse down beneath
    them, and its last line ran a few pixels past the page's foot. A first try sent the
    buttons to the other corner instead, and still clipped the line. **Fixed the same day:**
    the buttons now ride the card's own top row, as they ride a phone's tray, and the card
    leaves them room above its close button. Two timing faults kept the page from moving the
    verse back once they had gone: it only looked again when a tray had moved, not a card in
    the corner, and the card reporting its same place again as it settled cancelled the move
    already asked for. Tested in the share tests on phone browsers in English and Arabic (all
    lines whole, and still whole once the page comes to rest) and a pitch phone test, which
    failed first, the last line 2 pixels past the foot.
39. ~~**On an iPad mini on its side, the share card covers the start of the verse it shares.**~~
    Found on 2026-10-10 on a window that size (1133 by 744): the verse shows from top to
    bottom, but the card in the corner covers about 20 pixels of the page's right edge, which
    is where a line of the mus'haf begins, so the first letters of the verse's second line sit
    under it. Measured again the same day, more carefully: the page does move aside, about 200
    pixels, but at the size a link lands it is about 715 pixels wide and the room beside the
    card is about 650, so the verse's first word is kept clear (the rule in
    [look-alike rows ⑩](design/lookalike-rows.md)) and about 27 pixels of the second line's
    first letters stay under the card. What should give was
    [look-alike rows ⑯](design/lookalike-rows.md). **Fixed 2026-10-13, by item 92:** a verse only
    a little wider than the room beside a card is drawn a little smaller, so the whole verse now
    shows beside the share card, in English and in Arabic, in the browser and in the iPad mini app.
    A browser test that waits for the page to stop moving checks it.
40. ~~**On an iPad held upright, the share card covered the verse it shares.**~~
    Found on 2026-10-10 walking the pitch on both iPad sizes held upright: the card stands in
    the window's lower corner, over the foot of the page, and the page was never told it was
    there, so one or two of the verse's lines, its first word included, sat under the card.
    **Fixed the same day:** held upright, the page is told where the card's top is and lifts
    the verse above it, as it does for a phone's tray. Tested in the share tests on both iPad
    sizes in English and Arabic (no line of the verse under the card), which failed first, two
    lines under it on the large iPad and one on the mini.
41. ~~**On an iPad mini held upright, the share card covered the row of tools it opens from.**~~
    Found on 2026-10-10 on the same walk: narrower than a laptop, the card stood at the
    window's very foot, over the tool row and the page ticks under the page. **Fixed the same
    day:** on a window that narrow but tall, the card stands above the bars, as it does on a
    laptop; a phone on its side is too short for that and keeps the old place. Tested in the
    same share tests (no button outside the card under it), which failed first, 26 buttons
    covered in English and 24 in Arabic.
42. ~~**On a phone held sideways, the share card covers the tool row and the foot of the top bar.**~~
    Found on 2026-10-10 on an 844 by 390 window: the card runs nearly the window's full
    height, so the tool row under the page (its look-up, share and bookmark buttons and the
    page ticks) and the lower edge of the top bar sit under it while it is open. The room
    between the two bars is only about 185 pixels, too little to stand the card inside it as
    an iPad does, so this needs a choice of shape (a shorter card, the card replacing the tool
    row, or the bars stepping aside) rather than a quick fix. **Fixed the same day for the top
    bar:** the card is only that tall in the private build, where the commentary is a fourth
    thing a link can open; on a window that short its rows now sit closer and the "open with
    it" label starts the row of choices, so the card stands below the top bar with every one of
    its buttons in sight. Tested in the pitch's sideways phone tests (the card clear of the bar,
    none of its own buttons cut), which failed first, the card 21 pixels over the bar, and the
    public share tests check the same. **Left as it is:** the card still lies over half the
    verse's tool row. The room between the bars cannot hold it, and what it covers are the
    verse's other tools (bookmark, the outside site), which a reader does not need while sending
    a link; the card closes with its own button.
43. ~~**On an iPad mini held upright, the look-alike buttons stand on the start of the page's top lines.**~~
    Found on 2026-10-10 on a 744 by 1133 window, with no card open: the buttons at rest sit in
    the top corner over the first letters of the page's first two lines. The large iPad had
    the same fault after a link or a hop and sends them into the bars; the mini's narrower
    page leaves them on the paper. **Fixed the same day:** on a screen wider than a phone
    but narrower than a laptop, the buttons leave the page as they do on the large iPad:
    into the head of the verse's drawer while it is up, and into the bottom bar once it is
    put away. A phone keeps its row above the first line. Tested on the iPad mini upright in
    English and Arabic (no button on the paper, either way), which failed first, one button
    on the page's top lines in each language.
44. ~~**On an iPad mini held upright, the verse's drawer cut into the bottom bar's buttons.**~~
    Found on 2026-10-10 while fixing item 43: the drawer stood as a card in the middle of the
    bottom bar, and the bar's buttons either side of it (full screen, the verse's name and the
    page's tools) were half under it. **Fixed the same day:** below the width where the room
    either side of the card can hold those buttons, the drawer covers the whole bar, as it
    does on a phone. Tested in the same iPad mini test (every bar button is either clear of
    the drawer or wholly under it), which failed first, the page's tools button half under it.
45. ~~**On a laptop, a press of + just after a link landed drew the page smaller.**~~
    Found on 2026-10-10 chasing a pitch test that failed one run in twenty in Firefox: a link
    lands the page at 155%, but the zoom readout says 100% until the landing has finished, up
    to a second later, and the buttons stepped from the readout, so + asked for 125%.
    **Fixed the same day:** the buttons step from the level the page is drawn at the moment
    of the press. Tested in the zoom buttons' unit tests (a stale readout under a page at
    155%: + asks for 200%), which failed first; the pitch test then passed 40 of 40. The
    write-up is [the zoom press write-up](issues/zoom-press-stepped-from-stale-readout.md).
46. ~~**At a desk, a dozen lines still told a mouse to tap.**~~
    Found on 2026-10-10 walking the live site on a laptop: the line under the page said
    "Tap an ayah" to a mouse, and so did each tool's line on the desk tools bar, the first
    tips, the current verse's button name, the empty notes list, two spoken lines, and the
    line over a note's related verses in the private build. In Arabic the same lines said
    "click" to a finger on an iPad held sideways. **Fixed the same day:** each line now has
    a finger wording and a mouse wording, picked by whether the screen is touched. Tested on
    a laptop in English and Arabic, on an iPad on its side, and in the private build; each
    test failed first.
47. ~~**With two pages open and magnified, a turn left the facing page at its normal size.**~~
    Found on 2026-10-10 walking the live site on a laptop: zoom in to 125% on an open book,
    turn, and the page being read grew while the page beside it came back small. The page
    beside is drawn afresh for every opening, and a fresh page opened at its normal size once
    its picture loaded, undoing the matching the turn had just done. **Fixed the same day:**
    a fresh page beside the one being read now opens at that page's size. Tested on a laptop
    by turning forward twice and back once while magnified; the test failed first.
48. ~~**On a phone, the red "where you left off" ribbon covered the ends of the lines.**~~
    Found on 2026-10-10 walking the live site on a phone: on a page bound on its left (page 7,
    say), the lines start closer to the bound edge than the ribbon is wide, so the ribbon lay
    over the last letters of every line. **Fixed the same day:** on one page alone the ribbon
    now lies across the bound edge, half on the paper, as it already did on an open book. A
    phone test on a page bound on each side checks the ribbon is clear of the writing; it
    failed first on the left-bound page.
49. ~~**A dropped bookmark's ribbon covered the first words of the page.**~~
    Found on 2026-10-10 walking the live site on a phone and a laptop: a bookmark's ribbon
    hung from the head of the page well down over the starts of the first three lines, so the
    words a hafiz looks at to find their place were the ones it hid. **Fixed the same day,
    built two ways:** the ribbon is now short by default and stops in the margin above the
    first line, with its name kept as its tooltip and spoken name; the long ribbon with its
    name written along it stays as a setting in the info panel. It still covers the small juz
    label in the head margin, which the page bar repeats. A phone test on a page bound on each
    side checks the ribbon ends above the writing; it failed first on both.
50. ~~**On a phone, the open tools hid the card a highlight opens.**~~
    Found on 2026-10-10 walking the live site on a phone: with the tools open, highlighting a
    passage slid its card up behind the tool row, which cut the card's title in half and hid
    what lay under it. The tools were drawn on the layer kept for passing messages, above
    every card. **Fixed the same day:** the tools now sit above the rest of the app's frame and
    below every card. A phone test highlights with the tools open and checks the card is on top
    wherever the two meet; it failed first on both phones. The word tool's card had the same
    fault and has its own test, which failed first on both phones too.
51. ~~**On a phone, the harakat magnifier came back after the finger had lifted.**~~
    Found on 2026-10-10 walking the live site on a phone: tapping a vowel-sign rang it and
    opened its note box, and a moment later the magnifier came back and stayed over the page,
    showing a sign nobody was pointing at any more. It was put up again once the page's signs
    had loaded, which on a tap is after the finger has gone. **Fixed the same day:** a finger's
    tap pins its note and leaves no magnifier behind; a mouse, still over the page, keeps it.
    A phone test taps a sign and checks the note box opens and the magnifier is gone; it failed
    first on both phones.
52. ~~**The squares of the reading record's map ran into each other.**~~
    Found on 2026-10-10 walking the live site on a phone: in the record of what you have
    opened, the hizb and page squares were drawn larger than their places on the map, so each
    lay over its neighbours and the last ones ran past the sheet's edge; on a laptop the page
    squares did the same. Every button in the app is at least a thumb's width, and these
    squares are smaller than that on purpose. **Fixed the same day:** the map's squares keep
    their own size, the smallest still above what a pointer needs. Tests on both phones (every
    division) and on a laptop check each square fits its own place; they failed first.
53. ~~**On a laptop, the reading record's sheet cut a line of the page bar in half.**~~
    Found on 2026-10-10 walking the live site in Firefox and Chrome on a laptop: the record of
    what you have opened stood a little above the window's foot, and its bottom edge ran
    through the page bar's line counting the pages held, so the lower half of the letters
    showed under the sheet and read as the sheet's own text cut off. **Fixed the same day:**
    on a wide window the sheet sits on the window's foot, as it does on a phone, and the map
    gets the extra height. A laptop test checks that no line is sliced by the sheet's foot; it
    failed first.
54. ~~**In Firefox, every highlighted line stopped short of its first word.**~~
    Found on 2026-10-10 walking the live site in Firefox on a laptop: a highlight dragged
    across a page left the first word of each line unwashed, and in Chrome the same drag
    covered it. The highlight is trimmed to the page's block of words, and Firefox measured
    that block about a ninth too narrow, because the two browsers answer one question about
    the page's scale differently. **Fixed the same day:** the block is measured the way both
    browsers agree on. The highlight tests now run in Firefox too and failed there first; a
    unit test gives the page Firefox's answer. Running them in Firefox also showed its test
    browser does not restyle an open page when the "more contrast" setting is switched, so
    that test opens the page again under each setting.
55. ~~**With no internet, the listen button looked as if the tap had been missed.**~~
    Found on 2026-10-10 asking what the pitch does in a meeting room with no wifi. The
    recitation is the one thing the app fetches from outside, and when it would not load,
    the only message went to screen readers: the button's warning colour named a colour that
    was never defined, so it looked exactly as it did before the tap. And once the wifi came
    back, a second tap on the same verse asked the failed player to carry on, which never
    fetches the file again, so the verse stayed silent until another was chosen. **Fixed the
    same day:** the button turns red and its caption says "Offline", and a tap on a
    verse that failed starts it over. Both have tests, on the phone in both engines, and both
    failed first. The first version said "Offline" only when the browser reported being
    offline, but on a wifi with no internet behind it the browser says it is online, and that
    is the likelier meeting room; a test stages it and the caption now says "Offline" for every
    failure, since the network is the only place the file comes from.
56. ~~**A run of verses could not be paused, and a press started it over.**~~ Found on
    2026-10-10 asking what a presenter does mid-run: pick "Play to" across three verses, then
    stop to say something about the second. Picking where to stop sets the verse's tools
    aside, and they stayed aside, so there was no Pause anywhere on the screen. And the play
    button belongs to the selected verse, which stays the run's first: once the second was
    playing the button read Play, and a press started the first verse alone and dropped the
    rest. The same press after a verse in the run failed to load also ended the run. **Fixed
    the same day:** the tools come back once the run starts, the button speaks for the verse
    being recited, and pausing, resuming or retrying that verse keeps the run going; a press
    on any other verse still ends it. Three tests on the computer (the phones share the same
    buttons, so that group runs once), two of them watched failing with the old rule. *Why the button follows the recitation and the
    selection does not:* moving the selection opens that verse's note in the pitch build,
    brings its tools back up and closes the surah's introduction, so a selection that moved
    with the run would open a note on every verse. What is left is item 57.
57. ~~**Nothing on the page shows which verse a run is reciting.**~~ Found with item 56 on
    2026-10-10: during "Play to" the page keeps the run's first verse lit, and the verse
    tools' heading names it too, while the second and third are heard. A hafiz listening
    along, or a room watching, cannot see where the recitation is. Moving the selection with
    the run is ruled out (item 56 says why), so it wants a mark of its own on the verse being
    heard. **Fixed the same day, two ways, a setting in the info panel ("The verse being
    recited"):**
    - *The light moves* (the default): the verse's light goes to each verse as it is recited
      and comes back to the run's first when the run is over. One mark, readable from across a
      room, and what a listener knows from other Qur'an players that follow along.
    - *A ring moves*: the first verse stays lit and a solid ring goes round the verse being
      recited. Two marks, so where the run began is never lost.

    What building them showed that a list beforehand did not: with the moving light, the
    verse's tools under the page still name the run's first verse (their heading, Share,
    Bookmark), because those act on the chosen verse, which does not move; so the lit verse
    and the tools' verse disagree until the run ends. The ring has no such gap, at the price of
    a second mark. The light stays the default for the single mark; switching it is one line in
    the setting's module. Known edge: a run that carries on onto a page that is not showing
    draws its mark nowhere until the reader turns there. Four tests on the computer, the two
    marks' tests and the setting's watched failing first, and both looked at in Firefox.
    The owner kept the moving light as the default on 2026-10-13; the ring stays the setting.
58. ~~**A run that goes past the page leaves the page behind, and a note can hide the verse being
    recited.**~~ Found 2026-10-10 asking what happens in the room when a presenter plays a
    whole surah from the corner menu: the recitation carried on past the page, but the page
    stayed where it was, so the room watched a page nobody was reciting (the known edge item
    57 named). And on the private build, with a note open on an iPad held upright, the run's
    later verses could sit under the note, so the moving light was drawn where nobody could
    see it. **Fixed the same day:** the page now follows the run. It turns, as a page turn,
    when the verse being recited is on the next page or opening, and jumps when it is further
    away (the surah's first verse, say). It does this quietly, without saying the page number
    over the recitation; the chosen verse is let go without stopping the sound; and the
    verse's tools stay up, named for the verse being recited, so Pause is still in reach. And
    while a run plays, the page keeps the verse being recited clear of the note or the
    look-alike list, the way it already kept the chosen verse clear. Tests for both, watched
    failing first; looked at at iPad and phone size.
59. ~~**A page turned by hand during a run was pulled straight back.**~~ Found 2026-10-10,
    the day after item 58, asking what a presenter does mid-surah: they turn ahead to show the
    room another page while the recitation plays on, and with the next verse the page jumped
    back to the recitation, so no other page could be shown while a run played. **Fixed the same
    day, two ways, a setting in the info panel ("Turning away during a recitation"):**
    - *Stay where I turned* (the default): a page turned by hand stays turned while the
      recitation plays on, Pause still in reach, and the page picks the run up again once the
      recitation reaches the page being shown. A presenter who turns away means to show that
      page.
    - *Go back to the recitation*: the next verse recited brings the page back to it, so the
      page never drifts from the recitation.

    A run started straight after another (a juz played while a surah still plays) counts as
    new and always takes the page to where it starts; building it found that the two runs
    looked the same from the page until the sound code counted them. Two things item 58 left,
    written down rather than changed: once a run has taken the page off the page it started
    on, the chosen verse is let go, so when the run ends nothing is lit and the verse's tools
    close (the light does not come back to the first verse, which is pages away; item 60 has
    since lit the verse the run ended on instead); and with the
    ring picked, the first verse's light goes with it, leaving only the ring. Tests for both
    ways, the default watched failing first; the setting looked at in English and Arabic, at
    phone and computer width. The same evening the tests learned to turn by a swipe on the two
    phones, since a finger is how the page turns in the room, with one more for a verse that
    ends while the hand is still down, by a swipe on the phones and by the open book's outer
    edge on a computer; all held, and all fail when the page goes back. Whether a finger
    pulling that edge turns the open book, as on an iPad held sideways, is tested apart, with
    real touches sent through Chromium at that size (WebKit's own touches cannot be driven by a
    test without a screen).
60. ~~**A run that took the page along ended on a plain page.**~~ Found 2026-10-10 asking what
    the room sees when a presenter plays a short surah from its corner and lets it run out: the
    page went to the surah's start and turned with the recitation, and when the last verse
    ended the page went plain, nothing lit and the verse's tools closed, so there was no Play in
    reach to hear it again and nothing told the room where the recitation had stopped (the gap
    item 59 wrote down). **Fixed the same day:** when a run that took the page along ends by
    itself, the verse it ended on is lit, with its tools up, the way a run that stays on its
    page ends with its first verse lit. Only then: a run stopped, or cut short by a tap on
    another verse, leaves the page as it was; so does one ended while the reader had turned to
    a page the run never reached or lit a verse of their own. A browser test on the computer and both phones,
    and four tests of when the sound code says a run has ended, all watched failing first.
61. ~~**On the private build, a run's lit end opened a note nobody asked for.**~~ Found
    2026-10-10 walking item 60 in the iPad app held upright: on the private build, lighting a
    verse also opens its commentary, and the commentary takes the place of the verse's tools.
    So when a surah played from its corner ran out, the last verse's note came up over the page
    on its own, with no Play in reach. **Fixed the same day:** the end lights the verse with its
    tools up and leaves the note shut, as a verse picked by its number already does; the note
    is a press away. A private-build test at iPad size, watched failing first, and walked again
    in the iPad app: the last verse lit, Play on it, no note.
62. ~~**While a verse was still loading, its play control offered to play.**~~ Found 2026-10-11
    walking a whole visit in the iPad app: in the moment between a press and the first sound,
    the button still read Play, and in the verse's menu the item still showed the play arrow
    and the word Listen, yet a press then stops the sound, as it does once the verse sounds. On
    a slow connection a reader who sees Play taps again, thinking the first tap was missed, and
    silences the verse before it began. **Fixed the same day:** while the file opens the control
    says Pause, counts as pressed, and the menu item turns as the bar's button does. A unit
    test, watched failing first.
63. ~~**On a poor connection, a run of verses goes quiet for over a second between verses.**~~ Found
    2026-10-11 walking a run in the iPad app: each verse's recitation is fetched only once the
    one before it ends, so the silence between them is the time to open the next file. Measured
    on the live site at iPad size, four gaps each: about 0.1 s at home speed, about 0.5 s on a
    slow wifi (a 0.3 s delay), and about 1.3 s on a poor one (a 0.6 s delay and a slow
    download). A meeting room's wifi may be the poor one. Starting the next verse's file while
    the one before still plays would shorten it on a slow but working connection; with no
    connection at all only carrying the recitations inside the app helps, and that is the
    owner's question, since the reciters' site sets the terms. The iPad's browser may also ignore
    a request to fetch early, so any fix is measured in the iPad app, not only in a browser.
    **Fixed the same day,** built three ways and kept as a setting in the info panel ("The next
    verse in a recitation"): while one verse of a run plays, the next one's file is fetched and
    kept, and the next verse plays from that copy (the default); or the file is only asked for
    early and the next verse still plays from the network; or off. Measured with the walk
    skill's gap scripts, four gaps each. In Chromium both early ways bring the gap to about
    0.03 s at every speed, against 0.5 s (slow wifi) and 1.3 s (poor) with it off. In the iPad
    app, at home speed, keeping the copy gives about 0.03 s, while only asking early gives
    about 0.15 s, the same as off: the iPad's player does not reuse the early fetch, as feared.
    Unit tests and a browser test on every engine, watched failing first.
64. ~~**On a poor connection, a short verse followed by a long one still leaves a gap.**~~ Found
    2026-10-11 measuring item 63: on the poor wifi, one gap in four stayed at 1.3 s, where the
    next verse's file had not finished arriving before the short verse before it ended. Only
    the next verse is fetched early. Fetching further ahead, one file after another so they do
    not share the slow line, would cover it; measure with the gap scripts as for item 63.
    **Fixed the same day.** The gap script now names the file each gap waited for and how long
    the verse before it ran, which confirmed the cause: the 1.3 s fell before a verse of about
    16 s that follows one of about 5 s. A run now asks for up to three verses ahead, one file
    after another, and keeps each copy until its verse has played; the setting covers all of
    them. On the poor wifi in Chromium that gap fell to about 0.03 s, like the rest, and in the
    iPad app, at home speed, all four verses played from copies already in hand (about 0.03 s
    each). The simulator shares the laptop's connection, so the iPad app on a slow line is a
    by-hand check, parked on the manual-testing list. Unit tests and a browser test on every
    engine, watched failing first.
65. ~~**On a poor connection, the first verse of a recitation takes about a second and a half to
    start.**~~ Found 2026-10-11 measuring item 64: the gap walk now also times the press of Play
    to the first verse sounding, in Chromium at iPad size: about 0.3 s at home speed, 0.6 s on
    a slow wifi and 1.4 s on a poor one. The control says it is loading meanwhile, so nothing
    is hidden, but it is the first thing a room hears, or does not. Fetching ahead cannot help,
    since nothing played before it. One way is to ask for the first verse's file as soon as the
    menu that offers Play opens, so the press finds it in hand; carrying the recitations inside
    the app stays the owner's question.
    **Fixed the same day.** The verse a control offers to play is now asked for as that control
    comes into reach: a corner's menu, a verse's menu, the tools bar. A press that finds the copy
    ready plays it; one that finds it still on its way lets it go and plays from the network,
    because making the press wait for the whole file measured up to three times slower on a poor
    line (docs/issues/first-verse-wait-for-copy.md). In Chromium the first verse fell from about
    0.18 s to 0.1 s at home speed with a 0.6 s pause before the press, and from about 0.6 s to
    0.01 s on slow wifi with a 2 s pause; in the iPad app at home speed from 1.73 s to 1.07 s,
    with every gap after it about 0.03 s. The limit, measured: on a poor line the first verse
    still streams unless the reader lingers longer than the download. Unit tests and a browser
    test, watched failing first.
66. ~~**With a verse chosen, the zoom buttons carry it off the screen.**~~ Found 2026-10-11 walking
    the hand-off in the room: with a note open on an iPad on its side, three presses of the zoom
    button (to 200%) left the verse the note is about wholly below the bottom of the screen, its
    last line about 160 px under it. The buttons grow the page from the middle of its height,
    whatever is chosen, and a verse near the page's foot moves down and out as the page grows. A
    laptop or Mac in the room zooms with these buttons. One way: with a verse chosen, grow from the
    verse's own height, so it stays where it was as it grows; growing from the middle stays as a
    setting in the info panel.
    **Fixed the same day.** With a verse chosen, the + and − buttons now grow the page from the
    middle of that verse, and with the book open both pages grow from that one height, so they
    stay level at the fold. With no verse chosen, they grow from the middle as before. "Grow from
    the middle" stays as a setting in the info panel. At 200% at the same verse, all three of its
    lines stay on the screen in Chromium and WebKit, in the Mac app and in the iPad app on its
    side, and the two pages sit level. Across the page nothing changed: an open book still grows
    from its fold. A unit test and two browser tests, watched failing first; handing the other
    page the middle instead put the two pages 273 px apart, and the level check caught it.
67. **Zoomed in on the open book, a verse's first words go off the screen's right edge.** Found
    2026-10-11 with item 66: at 200% on an iPad on its side, each page grows outward from the fold,
    so on the right-hand page the start of each line, where the Arabic begins, is off the screen
    and the end stays in sight; the reader slides the page to see it. That is how the open book
    has zoomed since both pages were made to grow together, so this is a question, not a fault:
    should the right-hand page keep the starts of its lines in sight instead? Upright on one page
    the same thing happens past 155%, evenly: at 200% both ends of a full line are off the screen
    by about the same amount, so the question holds upright too.

    Chosen 2026-10-13 by the owner: keep the starts of the lines in sight. The build is item
    100. The question named the right-hand page of the open book and, past 155%, the upright
    page, so both get it. Growing evenly from the fold (or the middle) stays as a setting.
68. ~~**Upright, with a note open, the zoom buttons slip the verse's last line under the note.**~~
    Found 2026-10-11 checking item 66's fix the other way up: on an iPad held upright the note lies
    across the page's foot, and growing from the verse's middle carried its last line under the
    note at 250% (and at 200% in Chromium).
    **Fixed the same day.** When growing, the height the page grows from now moves just as far as
    keeps the grown verse between the top of the stage and the top of the note; if the verse has
    grown taller than that space, its first line stays at the top, where a hafiz starts reading.
    Shrinking still goes from the verse's middle. The highlight drawn over the verse reaches a
    little past its letters, so the measure takes both. Only the page under the note is told where
    the note is, so it picks the height and the other page of an open book grows from the same
    one, and they stay level. Upright at 35:44, the verse is clear of the note at 200% and 250% in
    Chromium, WebKit and the iPad app; at 300% its first line sits at the top of the stage. On its
    side and in the Mac app, nothing changed and the pages stay level, zoomed in and back out. A
    unit test and a browser test, both watched failing first.
69. **Turned to the open book and back upright, the iPad shows the page at 100%, not the level it
    opened at.** Found 2026-10-11 checking item 68 with the iPad turned: held upright the page
    opens a little magnified (155%); turned on its side the open book shows both pages whole
    (100%), and turned back upright it stays at 100% instead of going back to 155%. The chosen
    verse and its note stay in sight either way, so nothing is lost; the question is which a
    hafiz handing the iPad across a table expects: the page as it first opened, or as it was
    left. Should a turn back upright bring back the level the page opened at?

    Chosen 2026-10-13 by the owner: yes, back to the size the page opened at. The open book made
    the page 100%, not the reader, so turning back upright brings back the size set under "How
    big a verse's page opens" (item 98). Staying at 100% stays as a setting. The build is item
    99.
70. ~~**Upright, with a note open, tapping the verse above leaves its first lines hidden over the
    page's top.**~~ Found 2026-10-11 walking the hand-off: a reader moves from verse to verse with
    the note open by tapping the next one, and on an iPad held upright, at the level the page
    opens at, the verse above came up lit with its first line or two above the top of the page.
    The note turned to the new verse, but its new note was the same height, so nothing that moves
    the page into sight ever ran again; the tap changed the chosen verse and nothing else.
    **Fixed the same day.** Choosing another verse while a note is up now brings it into the part
    of the page the note leaves, the same way the note's own arrival does; a verse already in
    sight does not move, so on its side, where the note lies over the facing page, nothing
    changed. Upright at 35:44, tapping the verse above now shows every line of it, clear of the
    note, at the opening level and at 200%, in Chromium, WebKit and the iPad app. A browser test,
    watched failing first.
71. ~~**Closing the note on an upright iPad drops the page some 400 px in one frame.**~~ Found
    2026-10-11 walking the hand-off. With the note across the page's foot, the page may sit higher
    than the screen otherwise allows, so a verse low on it shows above the note. Closing the note
    took that room away at once, and the very first frame of the glide back was held to the new
    room, so the page fell the whole way in one frame, the verse the reader was on with it. On a
    laptop with one page, a note opening or closing beside the page threw the page sideways about
    240 px the same way. **Fixed the same day.** A glide that starts outside the room the page now
    has may stay outside by what is left of the distance, shrinking to nothing as it runs, so the
    page leaves from where it was and lands where it did before. Upright, the page now eases down
    about 400 px over half a second (never more than about 40 px in a frame) in Chromium, WebKit
    and the iPad app, and on a phone about 170 px over the same time; beside the page on a laptop
    it eases across both ways. Every other glide is
    unchanged, since it starts inside its room. A unit test and a browser test, watched failing
    first. What it leaves: the note still goes in one frame, so for that half second the strip it
    covered shows the desk below the page (item 72).
72. ~~**When the note closes on an upright iPad, the desk shows below the page for half a second.**~~
    Found with item 71's fix, 2026-10-11. The note leaves in one frame while the page glides down
    to fill the screen, so the strip the note covered, about 400 px on a 13-inch iPad held upright,
    shows the brown desk for about 0.46 s. Brief, but in the room it is the moment the reader's
    eyes are on the page. **Fixed the same day, both ways built.** When the note across the page's
    foot closes, a copy of it, which nobody can press or hear, stays where the note stood and
    slides down off the screen over the same half second and with the same easing as the page, so
    the page follows it down and nothing shows between them. The worst frame went from about 400
    px of desk to none beyond what shows at rest, in Chromium, WebKit and the iPad app; on a phone
    from about 230 px to about 60 px more than at rest. Going at once stays as a setting in the info
    panel. A card standing in a corner beside one page (a laptop) still goes at once: the page
    moves sideways there, and a copy sliding down ended half off the screen before it went. With
    reduced motion both go at once. Unit tests and browser tests, watched failing first.
73. ~~**A long press with the note up on an upright iPad leaves its menu over the wrong verse.**~~
    Found walking the hand-offs, 2026-10-11. The note gives way to a long press's menu, so the
    page glides about 400 px down to fill the screen, and the menu stayed where it opened: over
    a verse two lines up, about 400 px from the one it is for. **Fixed the same day:** the menu
    finds its verse again while the page settles, as the verse number's menu already did, and
    "Jump…" starts from where the verse is now. A browser test, watched failing first (406 px).
74. ~~**A look-alike list taking the note's place rises under the note as it slides away.**~~
    Found walking the hand-offs, 2026-10-11, with item 72's fix: with the note up on an upright
    iPad, a look-alike chip opens its list in the note's place, and the list rose into it while
    the copy of the note was still sliding down over it, two drawers stacked for a moment. **Fixed
    the same day:** the sliding note stands one layer under every drawer, so the list rises in
    front of it, and it still slides over the page's own bars on its way off the screen. A unit
    test and a browser test, watched failing first (the copy over the list in 29 frames).
75. **Upright on an iPad, turning from the foot of a page opens the next one on its lower half.**
    Found walking the hand-offs, 2026-10-11. Held upright the page opens a little taller than
    the screen (155%, item 69), so a hafiz reads down to its foot and turns; the next page then
    opens at the same height, on its lower half, and they slide it down to start at the top. That
    is on purpose: a turn keeps the same lines in view, for a reader who zoomed in to read the
    third line of one page and wants the third line of the next (docs/design/page-turning.md,
    §4.5). Measured at 2:46, page 7 sat 383 px above the screen's top and page 8 opened 382 px
    above it, with the note up or not. The question is for the opening level only: should a turn
    forward from a page shown at the level it opened at land at the top of the next page (and a
    turn back at the foot of the one before), the way reading carries on?

    Chosen 2026-10-13 by the owner: yes, the top of the next page. At the size the page opened
    at, a turn forward lands at the top of the next page and a turn back at the foot of the one
    before. A page the reader zoomed in on still keeps the same lines in view. Today's way stays
    as a setting. The build is item 97; the owner also asked for the upright opening size to be
    a setting, which is item 98.
76. ~~**Tapping the number of the verse being recited stopped the recitation.**~~ Found walking a
    note opened mid-run, 2026-10-11: a presenter plays a surah from its corner and, while a
    verse is heard, taps that verse's number to show the room its note. The sound stopped at
    the tap, before the menu was even up; a long press on the same verse stopped it too. Choosing
    a verse stopped whatever was playing (item 56's rule), and it made no exception for the
    very verse being played. **Fixed the same day:** choosing the verse a run is reciting, by
    its number or by a long press, leaves the recitation going; its menu offers Pause instead
    of Listen, its note opens over the sound, and the run carries on to the next verse, which
    the page lifts clear of the note (item 58). A tap on any other verse still ends the run, and
    a tap on bare page never did. A private-build test at iPad size, watched failing first, and
    walked in Safari's engine, Firefox and the iPad app: the sound ran through the tap and the
    note, and the next verse rose above the note within half a second.
77. ~~**With the note up while a surah plays, stopping the sound closed the note.**~~ Found with
    item 76, 2026-10-11: the note takes the place of the verse's tools, and Pause lives on those
    tools, so while the note was open over a recitation the only way to stop it was the number of
    the verse being heard, whose menu offers Pause. Walked in the private build, that tap closed
    the note the presenter was showing before the menu came up, so stopping the sound always cost
    the note. First filed as a question for the owner; it is a fault, because a presenter has no
    way to quiet the room and keep the note. Fixed: while a surah or a "Play to" run plays, the
    note carries the recitation's Pause on its title row, beside Close, named for the verse being
    heard; pressed, the sound stops, the same note stays up and the button turns to Play, which
    picks the run up where it stopped. The number's menu keeps its Pause. A browser test, watched
    failing first; walked in Safari's engine, Firefox, a phone's size, Arabic, the iPad app and
    the Mac app.
78. ~~**When a surah playing with a note up reaches the next page, the note closes.**~~ Found
    walking a run past a page turn in the iPad app, upright and on its side, 2026-10-11: a
    presenter plays a surah from its corner, opens the note on the verse being heard and reads
    from it to the room. When the recitation reaches the next page, the page turns with it, the
    note's verse leaves the screen, and the note closes with it, perhaps mid-sentence. The run
    plays on with Pause in reach, and every verse recited before the turn stays clear of the note.
    This follows what a turn by hand already does (a turn closes the note, since its verse has
    left the page; the note design page, item 26), but here the presenter did not turn. The
    question for the owner: should the note stay up when the recitation, not the presenter,
    turns the page (the way a page turned away during a recitation stays turned, item 59), or
    is closing it with its verse right? Today's way stays until then. Answered by the owner,
    2026-10-11: keep the note up. Built: when the recitation turns the page, a note that is up
    stays up on its verse, the recitation plays on with Pause in the note, and the note offers
    the way back to its verse while the verse is off the page shown. A turn by hand still
    closes the note with its verse. A browser test, watched failing first; seen on an iPad-sized
    screen. Walked in the iPad app, the first build left the new page's first verse lit above
    the top of the screen until the next verse began: the page had been raised to keep the
    last page's verses clear of the note, and the turn carried that over. A turn that lands
    with a note up now places the page again; the same test, made to wait for the page to
    rise first, failed in Chrome before that and passes in both engines; walked again in the
    iPad app, the verse is lit and in sight a moment after the page lands.
79. ~~**With the note up while a surah plays, turning the page by hand stopped the sound.**~~
    Found walking the note's hand-offs with a recitation going, 2026-10-11: a presenter opens the
    note on the verse being heard, then turns the page by key or by swipe. The page turned and
    the note closed with its verse, as a turn by hand always does, but the recitation stopped
    too, though a page turned by hand during a recitation is meant to leave it playing (item
    59). The turn let go of the chosen verse, and letting go of a verse stopped whatever was
    playing; only the run's own turn was spared that (item 58). Fixed: when the verse let go is
    the one being recited, a hand turn leaves the recitation playing too. Closing the note, its
    grip, a look-alike chip and a long press already kept the sound; a hop to another verse and
    a tap on another verse's number still end it, on purpose. A browser test, watched failing
    first, in Chrome's, Safari's and Firefox's engines; walked in Arabic, the iPad app (a swipe)
    and the Mac app (the arrow key).
80. ~~**The fix for item 79 held only while the note's verse was still the one being heard.**~~
    Found again one verse later, 2026-10-11: a presenter reads a note while the recitation goes
    on, so by the time they turn the page the note is on a verse already heard and the sound is
    on the next one. That turn still stopped the sound, because the fix spared only the verse
    being recited, and the walks behind it had turned the page the moment the note opened.
    Fixed: a page turned by hand during a recitation never stops it, whichever verse was chosen,
    since a turn is not choosing another verse. A browser test, watched failing first, in all
    three engines; walked with the recitation a verse past the note in a browser, Arabic, the
    iPad app and the Mac app. The walks now wait a verse before the hand-off, and say which
    verse is heard against the note's, read off the recitation's Pause.
81. ~~**A hop from a note during a recitation stopped the sound only by luck of timing.**~~
    Found while checking item 80, 2026-10-11: the rule that lets a hand turn keep the sound was
    loose enough to keep it for anything chosen on the way, and a hop to another verse from the
    note stopped the recitation only because the hop arrives a moment after the turn's leftover
    allowance was used up. Fixed by making the rule say what it means: a recitation is kept
    when nothing is chosen (the page was left) or the verse being recited is chosen; any other
    verse chosen, a hop among them, ends it. A browser test, watched failing against the loose
    rule first, in all three engines; walked every hand-off with the sound on, in English and
    Arabic: a hop ends the sound, pressing the number of the verse being heard keeps it, and the
    rest keep it.
82. ~~**The first verse on each page a recitation reached was not lit.**~~ Found walking a surah
    played from its corner with a note open, 2026-10-11: the page went to the surah's start and
    the recitation played, but its first verse sat unlit, and so did the first verse of every
    page the recitation turned onto, each for its whole length, until the next verse lit up.
    With or without a note, upright and on its side, in every engine. The light was drawn on
    the page showing at the moment the recitation moved on, which is a moment before the page
    follows it, so it went onto the page being left. Fixed: the light goes on the page that
    carries the verse being heard, and a page that arrives after the verse was set draws it
    itself. A browser test, watched failing first on a laptop and a phone (the jump and the
    turn); walked in the iPad app upright, on its side and in Arabic, lit within a fifth of a
    second of each jump and turn (the walk looks every 150 ms, so it cannot say closer).
83. ~~**The ring had the same gap as the light.**~~ Found checking item 82, 2026-10-11: with
    "a ring moves" chosen in the info panel, a recitation that turned onto the next page left
    that page's first verse without its ring for its whole length, because the ring was only
    drawn when the verse changed and the page was not there yet. Fixed: a page that arrives
    after the verse was set draws the ring itself, as it does the light. A browser test with
    the ring chosen, watched failing first on a laptop (the turn); walked in the iPad app
    upright and on its side, the ring on each page's first verse within a fifth of a second
    of the jump and the turn.
84. ~~**In Arabic, a note kept up over a recitation covered the page being recited.**~~ Found
    walking the visit in the iPad app on its side in Arabic, 2026-10-12: with a note open, a
    surah played from its corner took the book to the surah's first pages, and the note,
    kept up (item 78), had no verse of its own on the open pages to stand opposite. It fell
    back to the side the chrome reads from, which in Arabic is the left page, the one being
    recited, and it hid 60% of the lit verse. In English it fell on the other page by luck.
    Fixed: with its own verse off the open pages, the note stands opposite the verse being
    recited. A browser test in both languages on a sideways iPad, watched failing first in
    Arabic; walked in the iPad app in Arabic, the card on the other page and none of the lit
    verse under it. The rule places every card that opens beside a verse on the open book,
    not only the note: with no verse chosen and a recitation running, the look-alike list,
    the verse menu, the roots list and the share card now open opposite the verse being
    recited too, where before they took the chrome's side.
85. **Does the kept note jumping across the gutter read as moving out of the way, or as not
    sitting still?** Follows item 84: with the note kept up, the card now stands opposite the
    verse being recited, so as the recitation crosses from one page of the open book to the
    other the card changes sides, about once a page. Before, in English, it stayed on the
    right the whole run, and covered the recited verse whenever that verse was on the right
    page. To answer: walk the visit in the iPad app on its side in English, and let the
    recitation run past the turn onto the next opening, watching the card. If it reads as
    restless, the fix is to keep the side the card has until the verse being recited would
    land under it, and only then move; that one would be built beside this one and kept as
    a setting.

    Walked 2026-10-12 in the iPad app on its side, English, for a hundred seconds from the
    start of the surah (pages 1 to 4). The card moved three times: once as the book turned to
    the next opening, and once in the middle of each opening, at the moment the recitation
    reached the other page. It never covered any of the verse being recited, and it moved
    nowhere else. The same walk in Arabic gave the same three moves at the same moments. The second way, keeping the side until the verse would land under it, moves
    at exactly the same three moments: a recitation always goes from the right page to the
    left page, so the page the card is over is always the next one to be read. It would only
    differ when the recitation jumps somewhere, so it is not being built. Whether one move a
    page reads as restless is a matter of feel, which only a person can judge; it is parked on
    the manual-testing list as item 16. If it does read as restless, the next thing to try is a
    different way of keeping out of the way, such as a smaller card while the recitation plays,
    not a stickier side.

    **Owner, 2026-11-08: it reads as getting out of the way.** Closed; the card keeps moving
    to the page opposite the verse being recited.
86. ~~**A second quick flick, made while the first turn is still landing, was lost.**~~ Found
    fixing a flaky browser test, 2026-10-12: on a phone, after a flick is let go the page
    takes about a fifth of a second to land, with the arriving page already in sight beside
    the one leaving. A flick that starts on the arriving page in that time turns nothing.
    Seen in a browser at phone size (a page-by-page log of the turn), not yet on a phone in
    the hand; a hafiz flicking quickly through pages to find one would lose every other
    flick if they flick about four times a second. The test that found it now waits for each
    turn to land; the fix wants its own test of two quick flicks, watched failing first.
    The cause: the new flick took the turn over before the page it was landing had
    arrived, so the first flick was undone and the second turned only one page from where
    the first had started. Fixed: a flick that starts while a page is still landing lands
    that page at once, then turns from it. Two browser tests at phone size, one with the
    turn slowed so the second flick starts inside the landing and one with the second flick
    made the moment the first is let go, both watched failing first (12 of 12 and 3 of 24)
    and passing 96 of 96 after, in the iPhone and Android browsers. Not yet felt on a phone
    in the hand.

87. ~~**In English, the first screen's hint ran into the Mark up button.**~~ Found on a fresh
    install of the iPad app on its side, 2026-10-12: "note", the hint's last word, ended
    against the button's edge with no space, on the first screen a visitor sees. The bottom
    row is laid out right to left for the mus'haf whatever the app's language, and the
    button kept its space on the side its own language ends: in Arabic that faces the hint,
    in English the screen's edge. Fixed: the space is always on the button's left, where the
    hint is. A browser test on a sideways iPad in both languages, watched failing first in
    English; seen again in the iPad app, the hint now clear of the button.
88. ~~**The page slider's two end arrows did not match.**~~ Found walking the first screen in
    Firefox, 2026-10-12: in English the left arrow was a third the size of the right one, and in
    Chrome one was short and wide and the other tall and narrow. Each was a text mark drawn from
    whichever font on the machine had it, and no two marks came from the same one. Fixed: both are
    one drawn triangle, mirrored, pointing the same ways as before (earlier in the book is to the
    right). A browser test in Chrome, Firefox and both phones, in both languages, watched failing
    first; seen again in Chrome and Firefox, the pair now matching.
89. ~~**On an iPad mini on its side, a note read to its end covered its verse.**~~ Found walking
    the visit in the iPad app on the mini held sideways, 2026-10-12: the screen is wide enough for
    the note to stand as a card in a corner but too short for the laptop layout, so the page lifts
    the verse above the card and the card opens clear of it. Read to its end, the card grows to the
    full height of its corner, and nothing moved the page out from under it: it covered a quarter
    of the verse in English and half in Arabic, where the card is on the left. Fixed: grown, the
    note covers the page's side, as the share card does on that screen, and the page slides aside
    for it. The leftover is the share card's own (look-alike rows ⑯): the verse's first word is
    clear, and about 27 pixels of its second line's first letters stay under the card in English,
    or past the screen's edge in Arabic. A browser test at the mini's size in both languages,
    watched failing first (23% and 48% covered); seen again in the iPad app, 2% and none.
90. ~~**On an iPad mini on its side, the roots list covered its verse, and the look-alike buttons sat
    on the lists' close buttons.**~~ Found opening each corner card in turn on the mini held
    sideways, 2026-10-12, after item 89. The roots list stands the full height of its corner from
    the moment it opens, so the page's lift above the card's top did nothing, and it covered about a
    third of the verse. With the roots list or a look-alike list open, the two look-alike buttons sat
    on the list's close button; in English the second one also stuck out past the card's edge, and
    in Arabic they stayed on the right while the list stood on the left. A look-alike list is
    shorter, and in the browser the page lifted the verse above it; but the iPad app keeps the
    iPad's own bars above and below the page, about 40 pixels of that short screen, and there the
    verse did not fit above the list either (6% of it under the first list, 15% once its heading
    moved down a row). Fixed: any list there moves the page aside, as the note and the share card
    do, and the buttons ride the card's top row, with the list's own heading starting a row lower,
    as on the share card. Browser tests at the mini's size in both languages, and at the app's
    shorter room, watched failing first; a walk script that opens each corner card and reports what
    is covered (look-alike rows ⑱); measured again in the iPad app, 2% in English and none in
    Arabic.
91. ~~**A check on the pitch build failed whenever the laptop was busy: the one that follows a second
    link while the first is still moving.**~~ Found when the checks before a push failed it twice,
    2026-10-12, while the Firefox checks ran beside it; run twelve at once it failed all twelve. The
    check holds the verse's note back until the second link is followed, so the note rises while the
    page is moving, and it said the page must never zoom in further than where it ends. On a busy
    laptop the note rose only after the move had ended, at the zoom that suits a page with no note,
    and the page then rightly zoomed out a little to make room for it, which from the zooms alone
    looks just like the fault the check guards. Fixed in the check, not the app: it notes the moment
    the note rose, and from then on the page must head straight to where it ends. Thirty-two at once,
    sixteen side by side, all pass; with the old fault put back in the app it fails four in four.
    (Holding the note inside the page instead was tried first and dropped: the check then lost its
    page part-way through now and then.)
92. ~~**On an iPad mini on its side, the demo's headline verse, 2:255, was a quarter under its
    note and a tenth under the roots list.**~~ Found walking the corner cards on the mini held
    sideways, 2026-10-12, after items 89 and 90. At the zoom its link lands at, 2:255 is too tall
    for the room above a freshly opened note, so the lift could only start it at its first line, and
    the note covered the ends of its lower lines: 24% of it in English, 14% in Arabic. With the
    roots list open the page moved aside, but the verse was wider than the room beside the list,
    and the ends of its lines stayed under the card (8% in English). Fixed in two parts. A verse
    only a little wider than the room a card beside the page leaves is drawn a little smaller,
    within the same fifth as one a little too tall. And when the page cannot show the note's verse
    whole above the note, the page moves aside for it at once, as it already did once the note was
    read to its end; it stays aside until the note closes. A short verse such as 2:48 still opens
    as before, lifted above the note. On this screen that also overrides the setting that opens
    the note shorter, when even the shorter note would cover the verse. Once the page had moved
    aside for the note, the look-alike buttons stayed where they stand over an open page, so on
    a look-alike verse (3:84) they sat on the page in Arabic and just past the card in English;
    they now ride the note card's top row, as they already did for the roots list and Share. The
    width rule reaches the laptop too: closed to one page and zoomed a little wider than the room
    beside the roots list, the page is drawn a little smaller when the list opens; zoomed further,
    it keeps the reader's size and only the verse's start is kept in sight. Browser tests at the
    mini's size in both languages, and on the laptop, watched failing first; measured again in
    the iPad app on its side, none under either card.

93. ~~**Closing the roots list left the page smaller than the reader had zoomed it.**~~ Found
    walking the laptop in Firefox, 2026-10-12, right after item 92. Closed to one page and zoomed
    to 250%, opening the roots list drew the page a little smaller (234%) so the whole verse
    showed beside it, as item 92 meant; but closing the list left it at 234%, and the reader's
    own size was gone. The same held for a note that had drawn the page a little smaller to fit
    above it. Now the page remembers the size it was drawn smaller from, and goes back to it
    once nothing covers the page, unless the reader has zoomed since. A desktop test in both
    languages, watched failing first (the page stayed at 87% of the reader's size); measured
    again in Firefox, back to 250%.
94. ~~**On a large iPad held upright, the verse's drawer slid over the verse's name in the bar.**~~
    Found walking the demo, 2026-10-12. From 900 pixels wide the drawer stands as a card in the
    middle of the bottom bar, with the bar's ends meant to show either side. Upright on a large
    iPad (1024 to 1112 wide), the bar's far end holds the verse's name, the look-alike buttons
    and Mark up, wider than the room beside the card, so the verse's name sat under the card
    with only its top edge showing. A short window 1024 wide did the same in English, whose
    words are longer. Now the drawer works out where it would stand, and covers the whole bar,
    as on a phone, whenever a bar button would be cut; where there is room it stays a card, as
    before. While it covers the bar, the look-alike buttons ride its head, as on the iPad mini,
    instead of hiding under it. An iPad test at both sizes in both languages, watched failing
    first (a bar button cut, then no look-alike button a tap could reach).
95. ~~**Let the reader move the pens and Mark up to the left.**~~ Chosen 2026-10-12 by the owner
    ([notes-style-toolbar ④](design/notes-style-toolbar.md)): on an iPad held sideways the pens
    down the side and the Mark up button stay on the right by default, in both languages,
    because most readers mark with the right hand. A setting in the info panel puts both on the
    left instead, mirrored, so a hafiz reading in Arabic can try the screen fully mirrored. Its
    test: each side in both languages, the pens and Mark up wholly on that side and clear of the
    page. Built 2026-10-13: "Which side the pens stand on" in the info panel, Right or Left. On
    the left the pens down the side stand at the window's left edge with the highlighter's
    colours on the book's side of them, and Mark up stands at the left end of the bottom row,
    past Full screen. Browser tests on an iPad held sideways, in English and Arabic, each side,
    watched failing first; and one that the setting moves them at once and is remembered.
96. ~~**Let the pencil's double-tap and squeeze open Hifth's pens at the tip.**~~ Chosen 2026-10-12
    by the owner ([pencil gestures ①](design/pencil-gestures.md), option B): the iPad app hears
    the pencil's double-tap (2nd generation pencil) and squeeze (Pencil Pro) and hands them to
    the page, which opens its own pens beside the pencil's tip; a web page alone never hears
    either. Its tests: a Swift test that each gesture becomes one message to the page, and a
    browser test that the message opens the pens at the point it names. The feel on a real iPad
    with a real pencil goes on the manual testing list, because the simulator cannot send these
    gestures. Built 2026-10-13: the app hands each gesture to the page with the reader's own pencil
    setting and, when the pencil hovers, its tip. A squeeze (or a double-tap set to show the tool
    palette) opens Hifth's pens beside the tip, whole on the screen; picking one puts it in hand and
    puts the pens away. A double-tap set to switch to the eraser or to the last tool picks up the
    last tool used, or, with one in hand, puts it down; with none used yet it opens the pens. The
    colour palette setting opens the highlighter's pens. Off and run shortcut do nothing. Swift
    tests, browser tests on an iPad both ways up in both languages, and a walk in the real iPad app
    on both sizes; the real pencil is parked (manual testing 19).
97. ~~**Upright on an iPad, a turn from the page's foot opens the next page at its top.**~~ Chosen
    2026-10-13 by the owner (item 75). Only at the size the page opened at: a turn forward lands
    at the top of the next page, a turn back at the foot of the one before. A page the reader
    zoomed in on keeps the same lines in view, as before. Keeping the same height on every turn
    stays as a setting in the info panel. Its test: a browser test on an upright iPad that turns
    from the foot of a page and finds the next one's top at the screen's top. Built 2026-10-13: the
    setting is "Turning a page bigger than the screen" in the info panel, and the browser test
    (watched failing first) also checks that the same-height way still lands at the same height.
98. ~~**Let the reader choose how big the page opens on an upright iPad.**~~ Asked 2026-10-13 by the
    owner while answering item 75. Today it opens a little bigger than the screen (155%), so the
    letters are larger and the page slides. A setting in the info panel offers that, and the
    whole page at once (100%), at least. Its test: a browser test that each choice opens the
    page at its own size, and a unit test for the saved choice. Built 2026-10-13: "How big a
    verse's page opens" in the info panel, "A little closer" by default or "The whole page". It
    also governs a phone, which opens a verse the same way. Both tests watched failing first.
99. ~~**Turned back upright, the iPad brings back the size the page opened at.**~~ Chosen 2026-10-13
    by the owner (item 69). Turned on its side the open book shows both pages whole; turned back
    upright, the page comes back at the size set under "How big a verse's page opens", not at
    100%. A size the reader zoomed to while it was on its side stands. Staying at 100% stays as a
    setting in the info panel. Its test: a browser test that turns an iPad on its side and back
    and finds the page at its opening size. Built 2026-10-13: "Turning the iPad back upright" in
    the info panel, "The size it opened at" by default or "The whole page". Building it found the
    open book replacing the page a moment before the app hears the iPad has turned, so the size
    is now told by the page as it lands rather than asked for afterwards. On an 11-inch iPad,
    turning back resets the page to whole first, so there a size zoomed to on its side gives way
    to the opening size. A settings test and the browser test (both ways) watched failing first.
100. ~~**Zooming in keeps the starts of the lines in sight.**~~ Chosen 2026-10-13 by the owner (item
    67). With the zoom buttons or keys, the page grows across from where its lines begin, the
    right-hand edge, so a hafiz reads each line from its first word without sliding. On the open
    book that is the right-hand page's outer edge; upright, the page's right edge. A pinch still
    grows from the fingers. Growing evenly from the fold, as before, stays as a setting in the
    info panel beside "Zooming with the buttons". Its test: a browser test that zooms to 200% on
    an iPad on its side and upright, and finds the line starts on the screen. Built 2026-10-13:
    "Zooming in on the page" in the info panel, "Keep the line starts in sight" by default or
    "Grow from the fold". The open book keeps its two pages meeting at the fold, so the right-hand
    page cannot grow from its outer edge without the two drawing over each other; instead, once
    that page grows past the screen's edge, the whole book slides over so its lines still begin
    on the screen, and slides back as it shrinks. A page on its own grows from its right edge.
    A pinch on the open book slides the book the same way; a pinch on a page on its own still
    grows from the fingers. There are no zoom keys, and an upright iPad has no zoom buttons, so
    upright the rule only reaches the sizes the app sets itself (the opening size and turning
    back upright), which were measured to fit the width on the 11- and 13-inch iPads; the test is on an iPad on its side, both pages
    at 200% and 300%, the next opening, back at 100%, a page on its own at 400%, and the fold
    setting. The settings test and the browser tests watched failing first.
101. ~~**A surah's recitation can be kept on the reader's own device, with one button.**~~ Chosen
    2026-10-13 by the owner, asked whether the private demo should carry its own recordings
    (items 63 and 65 left it as the owner's question): neither carrying them inside the app nor
    only streaming, but a button for each surah that saves its verses' recordings on the device
    the reader is holding, so the surah recites with no connection at all and its first verse
    starts at once. The files come from the same recording server the app already plays from;
    nothing lands in this repository or in what the app ships, and the device keeps its copy the
    way a browser keeps what it has played, so this asks nothing of the reciter's rights that
    streaming does not. Asking the rights holder stays the step before anything wider. The button
    is in the surah name's menu at the top of the page, beside Play, and says how much it has
    saved as it goes; the info panel lists what is kept, with its size and a way to remove it.
    A saved verse plays from the copy, whatever the setting for the next verses in a recitation
    says. Its test: a browser test that keeps a short surah, goes offline, and plays it.
    Built 2026-10-13: the line in the surah's menu stays open and counts the verses as they save,
    then offers to remove them with their size, and the info panel lists each kept surah, says
    when the device has let some of its files go, and offers to keep it again. Measured off the
    recording server: Al-Fatihah is 0.71 MB, Ya-Sin 15.2 MB, Al-Baqarah 131.4 MB. A verse that
    fails from the network while its surah is kept plays from the copy instead. The browser test
    keeps Al-Baqarah, cuts the connection, and plays it, and nothing more is asked of the
    recording server; with the copy unhooked from the player it went red. A long surah on a real
    iPad on a slow line is parked for the owner as manual item 18.
102. ~~**A second way to keep a surah: kept once the reader has heard it through.**~~ The one button
    of item 101 is the way the owner asked for. The other way the build showed is a setting in the
    info panel: a surah recited from its first verse to its last is kept without being asked, so a
    hafiz who revises the same surahs every week has them offline without thinking of it. The
    button stays the default. Not built yet, for two reasons the build found: a long surah heard
    through once would quietly take over a hundred megabytes on a phone, so the setting needs the
    space it has used shown beside it; and a run usually starts mid-surah, so "heard it through"
    needs saying exactly before it is built. Its test: a browser test that runs a short surah to
    its end with the setting on and finds it listed in the info panel.
    Built 2026-10-15, off by default, in the info panel under the list of kept surahs, with the
    space already kept shown in its note. "Heard through" means every verse of the surah has
    played to its end on this device, in one sitting or across several and in any order, counted
    from when the setting was turned on; a verse stopped before its end does not count, so a run
    started mid-surah keeps the surah once its opening verses are heard another day. Once a
    surah is kept its count starts again, so a surah the reader removes stays removed until it is
    heard through once more. A keep the reader asked for is waited for, not stopped. The browser
    test plays Al-Ikhlas through with the setting off and finds nothing kept, turns it on, plays
    it again, and finds it listed with its size.
103. ~~**The Mistake pen asks what went wrong.**~~ Chosen 2026-10-13 by the owner, asked whether
    to build the slip half of the confusion-points design: a small first version. Then, the same
    day, reshaped by the owner: there is one way in, the Mistake pen, and each kind of mistake is
    named by what went wrong rather than by our design words. Tap a word with the pen and it asks
    "What went wrong in …?": the harakat (pick the sign), the whole word, or "Went into another
    verse…", which asks where it pulled you with the look-alikes first. Nothing is marked until a
    button is pressed, and closing the question marks nothing. Jump… stays in a verse's menu, as
    a link you noticed rather than a mistake. The word "slip" is gone from what the app says: a
    row in a verse's list of jumps has a switch, "A mistake", and the page map's list says so.
    The old tap that marks at once is kept as a setting in the info panel. Everything saved
    before stays a jump, and an older copy of the app still reads a file that holds mistakes.
    Built 2026-10-13: unit tests for the record, the saved file and the setting, a check that no
    message calls a mistake a slip, and browser tests on the pen, the question, the list and the
    page map, all watched failing first.
104. ~~**A quick second flick always turns the page again.**~~ Found 2026-10-13 on a walk, not
    asked: two quick flicks sometimes turned one page. Two causes. If the next page had not
    arrived yet when the second flick began, the first turn was given up and the second flick
    asked for the same page again; now the second flick waits for that page, lands it, and turns
    on from it. And a flick let go just as the last turn landed could be pulled back by the app
    catching up with where the reader was; now a turn's own landing never resets where the
    reader is going. Built 2026-10-13: a unit test on where the reader is going and a browser test
    that slows the next page down, both watched failing first, and the turn tests ran clean many
    times over with the laptop fully loaded. A test that watched for the fold's short flash on
    screen, and missed it under load, now reads the record the page keeps of every flash.
105. ~~**When nobody has chosen where the pens live, they follow the screen.**~~ Found
    2026-10-13, not asked: the pens' place was settled once, when the app started, so a screen
    that turned out to be touched by a finger after that kept the desk's place. Now, until the
    reader picks a place in the info panel, the pens go where that kind of screen puts them, and
    a place the reader picks always stays. Built 2026-10-13: a unit test that tells a chosen
    place from none, and a browser test that turns on touch after the app starts, both watched
    failing first.
106. ~~**The Mistake pen asks about the words at the outer edges of an open book.**~~ Found
    2026-10-13 on a walk of the iPad on its side, not asked: the first word of each line on the
    right-hand page, and the last on the left-hand page, sit under the strip that turns the page
    by its outer edge, so a tap there with the Mistake pen asked nothing. The strip and the
    bookmark corner already stepped aside for the sign and word pens; now they step aside for the
    Mistake pen too. Built 2026-10-13: a browser test that taps the outer word of both pages,
    watched failing first, and the walk repeated in the iPad app in both languages.
107. ~~**An iPad mini turned upright and back on its side brings its page back at the size it
    opened at.**~~ Found 2026-10-15 on a walk that turns the iPad app by hand, not asked: on its
    side the mini shows one page, a little bigger than the room beside the note; turned upright
    and back, the page came back whole and smaller, its top line cut by the edge. Item 99 kept
    only the upright size, and a page already on screen at the turn was never told the size it
    should come back to. Now the size a page opened at is kept for each way the iPad is held,
    and the same setting in the info panel governs both. Built 2026-10-15: a browser test that
    turns a mini-sized screen upright and back, watched failing first, and the walk repeated in
    the iPad app on both sizes.
108. ~~**The red ribbon marking where you left off comes back on the paper's bound edge after a
    turn forward and back on an upright iPad.**~~ Found 2026-10-15 walking the iPad mini app
    upright, not asked: turned forward and back, the ribbon came back about sixteen points inside
    the paper, over the ends of the lines, and stayed there. The margin round the page sits on its
    free side and moves across when a turn lands on a page of the other side; the turn's last
    frame told the ribbon where the paper was before the margin had moved. Now where the paper is
    gets told again once the page is on the screen, and only that: the page and the book's slide
    stay as the turn placed them. Built 2026-10-15: a browser test on an 11-inch iPad and an iPad
    mini, watched failing first by sixteen points, and the walk repeated in the mini app.
109. ~~**The page slider stays clear of a verse's tools at a desk, on a laptop and on an iPad on
    its side.**~~ Found 2026-10-15 walking the demo at a desk, not asked: on a screen wide enough
    for the verse's tools to rise as a card in the middle of the bar, the slider ran in under one
    side of the card and out of the other, and its marker for the page sat hidden under it. A
    phone already covers the whole bar, and the card in the middle stays (the bar's ends are
    clear beside it), so the track and the page count under it now step out of sight while the
    card is up, and come back when it goes; the arrows at the slider's two ends stay, clear
    beside the card. No setting for this one: it mends a fault, it does not choose between two
    ways of working. Built 2026-10-15: a browser test on three screen sizes in both languages,
    Chrome and Firefox, watched failing first, and the walk repeated at a desk and on an iPad
    on its side.
110. ~~**The buttons on a verse's tools say aloud the words they show.**~~ Found 2026-10-15
    walking the demo at a desk, not asked: the tools card shows a word under each sign, and
    four buttons were named aloud with other words. Listen was named "Play" and the roots
    button "Roots" under its word "Same roots", in English and in Arabic, and in Arabic the
    note button too. A reader driving an iPad by voice says the word they see ("tap Same
    roots"), and nothing answered; a screen reader read a different word from the one on
    screen. Each name now starts with, or holds, the word under its sign, and a button whose
    name never says its word (Listen, while its surah is saved for offline use, shows
    "Offline") has the word put first. No setting for this one: it mends a fault. Built
    2026-10-15: a browser test over every worded button on the tools, in both languages, at
    a desk and on both phones, and in the demo build with its note button, watched failing
    first.
111. ~~**Every named button on the screen says the words it shows, not only the verse's tools.**~~
    Found 2026-10-15, by widening item 110's check to the whole screen: two more buttons were
    named aloud without the words they show. In Arabic the switch between one page and two
    showed one word for "two" and was named with another, and the app's name in the corner
    showed its line about what the app is for but was named only "About Hifth, licence and
    sources", in both languages. The switch's Arabic name now holds its word, and the corner
    button's name starts with the line it shows. A sign with no letters (plus, minus, the
    centring mark) is left alone, since nobody says it aloud. No setting: it mends a fault.
    Built 2026-10-15: the same browser test now reads every named button on the screen, in
    both languages, at a desk, on both phones and in the demo build, watched failing first.
112. ~~**The demo works in a room with no internet: the notes open, and Listen says it is offline.**~~
    Asked 2026-10-15 as the next most important thing for the pitch: the room it is shown in
    may have no wifi, or a wifi with no internet behind it, and the demo build had never been
    tried that way. The notes ship inside the build, so they should open; the recitation comes
    from the internet, so pressing Listen should give up and say "Offline" rather than spin.
    Tried with everything past the laptop refused: the note opens with its words, Listen turns
    red, says Offline and is named "Offline · Listen to …", and nothing else is asked of the
    internet. Nothing needed mending. A surah saved for offline use still plays; that is the
    saved-recitation test's. Built 2026-10-15: a test in the demo build's suite, in Chrome and
    Firefox, checked by letting the internet through once, which made it fail.
113. **Keep a second copy of the hand-made fixes to the demo's notes.** Owner's to do.
    Every correction made by hand to the notes the demo shows (the italics read off the page
    pictures, the slant on transliterated terms, the mended references and spaces) lives in
    one file in the private books folder, `books/study-quran/raw/note-fixes.hand.json`. Git
    ignores that file on purpose, since it holds the book's words, so it is in no commit, and
    the only other copies were in a scratch folder that gets emptied. If the laptop's disk is
    lost, the demo's notes lose every one of those corrections, and they took days to make.
    The copy has to go somewhere private that the owner chooses (an encrypted drive, a
    private backup), never this repository or any public host, so it is the owner's step,
    not the agent's. Asked 2026-10-09; still open 2026-10-16.
    **Owner, 2026-11-08: a private iCloud folder.** `make backup-note-fixes` copies the file,
    dated, to `Private/hifth/note-fixes` in the owner's iCloud Drive (first copy made that day).
    Run it after each round of fixes. Apple holds that copy and can read it unless Advanced
    Data Protection is on.
114. **One iPhone recitation test stalled once in a full run.** Watching, not mending.
    In the full run before a push on 2026-10-16, the phone test that cuts the connection, taps
    Listen and taps again once it is back failed its first try and passed its second. Its page
    nearly stopped drawing for a minute while other phone tests ran normally. It would not
    happen again in 111 tries, including ones that cut the connection mid-fetch on purpose, so
    the likeliest cause is the phone browser stalling, not the app or the test. The one way it
    started differently from its neighbour is mended. The next few full runs are the real test;
    if it fails again, keep its trace before running anything else. The record is
    [docs/issues/iphone-listen-test-stalls-once.md](issues/iphone-listen-test-stalls-once.md).
    **Closed 2026-10-23:** three full runs since the mend (2026-10-16, two on 2026-10-23), every
    phone test passing on its first try. If it comes back, the record says what to keep.
115. **On a short screen the open book shuts to one page, and that page is cut off at its foot.**
    Asked 2026-10-23 as the next thing to try for the pitch: the demo may be shown on a
    laptop with a 768-pixel screen, on a projector, or in a window shrunk to share in a call,
    and it had only been tried on tall screens. The two-page spread needs a window at least
    775 pixels tall inside the browser. Below that, the app falls back to the phone layout: one
    page, in the middle of a wide empty table, with its last lines hidden under the bars. The
    owner asked to see it as a moving picture across screen shapes first;
    [four windows side by side](design/screen-shapes/four-windows.gif) (1920 by 970 and 1440 by
    790 keep the spread; 1366 by 660 and 1280 by 610 do not), remade by
    [its script](design/screen-shapes/record.sh) from the public app. What to do about it
    (let the spread shrink to fit a short window, fit the one page to the height, or both as a
    setting) is the owner's to choose from the picture.
    **Owner, 2026-10-23: both, as a setting.** By default the two pages shrink to fit a short
    window, even though each page then gives less scripture than the smallest phone does. In the
    info panel, a reader can switch to one page sized to the height, so its foot is never cut off.
    **Built 2026-10-23.** Where the screen has a mouse or a trackpad, the open book now holds down
    to 600 pixels tall; a touch screen (an iPad mini on its side) keeps its one page. The switch
    is the one/two page choice in the bar above the book, not the info panel. Measured: each page
    is 197 pixels wide at 1280 by 610 and 226 at 1366 by 660, against 290 on the smallest phone,
    so about a third smaller. One page picked is the same size as each of the two, since the
    height sets it, but its foot is in sight. Full screen (the F key) hides the bars and makes
    each page 340 pixels wide at 1280 by 610, bigger than a phone's: the answer for a projector.
    [After](design/screen-shapes/four-windows.gif), [before](design/screen-shapes/four-windows-before.gif),
    [one page picked](design/screen-shapes/one-page.gif); why the rule moved:
    [issues/short-screen-keeps-the-book.md](issues/short-screen-keeps-the-book.md).
116. **On a short laptop window, the "keep the page in the middle" setting for the roots list
    may draw the pages too small.** Noticed 2026-10-23 while building 115: at 1133 by 744 with a
    mouse, which now opens two pages, the page comes out 276 pixels narrower in that setting than
    in the default, where it slides aside. On an iPad mini on its side (touch) the setting already
    slides the page aside once it would fall below half its size; nobody has checked whether that
    rescue also works on the two-page book. Walk it at 1280 by 610 and 1366 by 660 with the list
    open; if the pages are too small to read, let the same rescue apply.
    **Fixed 2026-10-23.** With two pages the setting changes nothing: the list stands over the
    facing page. With one page picked at 1133 by 744 it drew the page 134 pixels wide, a third of
    its size. The size check read the page while the jump to the verse was still leaving the whole
    page, not arriving at the verse's size, so it judged against the wrong size. It now reads where
    the jump is going, and the page slides aside as the default does. At 1280 by 610, 1366 by 660
    and 1280 by 800 the page stays in the middle as before.
117. **Does the short-window change (115) hold inside the Mac and iPad apps?** It keeps two pages
    down to 600 tall only for a mouse, and the apps' web view could answer that differently from a
    browser. **Checked 2026-10-23:** asked from inside each app, the Mac app says it has a mouse,
    so a short Mac window keeps the two pages as a browser does; the iPad mini app says it is
    touch, so on its side it still opens on one page. The Mac window was not dragged short, since
    that needs a permission to control the app; the answer the rule reads is the same either way.
118. **Does grabbing the page's edge through a note turn the page in the real iPad app?** The
    owner made it the default on 2026-10-23 (knowledge-graph ㉖), proved in the browsers with a
    mouse. **Checked 2026-10-23,** iPad Pro 13-inch on its side, pitch build; read from inside the
    app, its storage held no saved choice, so the default was the one in play: the note at 2:255 lies over the right page and its edge strip; a
    real finger, driven by the app's own UI test, pressed low on that edge and drew left; the
    note closed and the opening turned back from 41–42 to 39–40, as a book read right to left
    should from its right edge. The test went red with the old "arrows and keys" way as the
    default, so it is wired to the real behaviour. The settings panel in the app offers all three
    ways with grab-through picked. Found on the way: naming a UI test wrongly ran nothing and
    still passed; the app test now fails when fewer tests ran than were named. And the whole
    set in the app showed the pinch-with-the-Note-pen test had gone stale when the pens moved
    behind Mark up: it now opens Mark up first, and passes. The Mac app with
    a real mouse is parked for a person (manual-testing item 20).
119. **After a week of changes, does the pitch still read right in the iPad app, look-alikes
    first?** The last whole walk there was 2026-10-15; since then the short-window fit (115),
    the grab-through turn (118) and the roots list's setting (116) have landed, and the
    look-alike and roots lists were last walked in the app on 2026-10-13. Walk them first on
    both iPad sizes, both ways up, in English and Arabic, then the note's lines; each fault
    found gets its fix, its test and a checklist line. **Walked 2026-10-23: nothing wrong.**
120. **On a short laptop screen, does the whole demo still read right?** The pitch may be shown on
    a laptop with a 768-pixel screen or in a window shrunk to share in a call, and since 115 that
    window now opens two smaller pages instead of one. Only the roots list's setting (116) has
    been walked there. Walk the three demo verses (2:255, 2:48, 3:84) at 1366 by 660 and 1280 by
    610, in Firefox and Chrome, English and Arabic: the note, the roots list, the look-alike
    lists, Share and the tajweed key, each with the verse in sight and nothing cut off. Each fault
    found gets its fix, its test and a checklist line.
    **Walked 2026-10-23: nothing wrong.** All three verses at both sizes, in Firefox and Chrome,
    English and Arabic (24 runs): two pages open, the note, the roots list read to its end, the
    look-alike lists and Share each leave the whole verse clear, nothing runs off the screen, and
    no look-alike button sits on the page or on a card's close button. The tajweed key stands
    beside the book at both sizes, both browsers and both languages, and scrolls to its end with
    its close button and title in sight. Checked by eye too: the note on 2:255 and a look-alike
    list on 2:48, in Arabic in Firefox at the smaller size. A note's references, walked
    2026-10-25 at both sizes, both browsers and both languages: from 2:48 two references deep
    (2:123, then 2:47) and back twice, from 2:255 one (3:2, whose note names no further verse) and
    back; each step lights its verse with none of it under the note, the note stays where it
    stood, and back at the start there is no Back. The walk script was mended on the way: in
    Arabic it read a link back to its own start as a second reference, because the links write
    their verses in Arabic digits; the same slip in the recitation-with-a-note script was mended
    too, and a test now refuses any walk script that reads a verse in Western digits only. The
    first screen, walked 2026-10-25 on page 45 in both browsers: two pages with their feet in
    sight above the bars, one page picked keeps its foot in sight, and Full screen grows a page to
    340 (1280 by 610) and 369 (1366 by 660) wide, past a small phone's 290 though at the smaller
    size a little under a 390-wide phone's 360.
    Both sizes, both ways up, both languages: every look-alike row has its reason, an opened row
    stays in sight, Share and the tajweed key are whole, the roots list and the other corner cards
    leave the verse clear, and a note's reference thread goes out and back. The walk script was
    mended where it could mislead: it once measured the note as if it were the tajweed key, and
    counted the look-alike buttons on the Share card's own top row as buttons the card covers.
121. **Two tests about carrying marks to hifth.app stalled for a minute in Firefox.** In the
    full run before a push on 2026-11-13, both failed their first try and passed their second,
    each stuck at the step where the test writes the reader's place straight into the app's
    saved marks. When the test got there before the app had made that store, it made an empty
    one; the app then never added the table it keeps marks in, and the test's write failed in a
    way it never reported, so it waited out the clock. Not a fault a reader can meet, since only
    the test writes there from outside the app. **Fixed 2026-11-13:** the test opens the store as
    the app does, making the table when it is missing. A new test writes the place on a page of
    the site that runs none of the app, then opens the app and finds it; it stalled in Chrome
    and Firefox before the mend. The whole file then passed three times over in both.
122. **A jump marked in the first moment after opening the app was counted as new.** In the
    same push run, the Mistake pen's test passed only on its second try: after a reload it
    marked "went into another verse" a second time, and the app said a plain jump had been
    marked, not a mistake made two times. The app reads the saved jumps in a moment after the
    page shows; a jump marked inside that moment was counted against an empty list. The saved
    one was merged in afterwards, so no time was lost, but the message gave the wrong count, a
    mistake could turn back into a plain jump, and Undo pointed at a record that no longer
    stood. A slow device makes that moment longer. **Fixed 2026-11-13:** a jump marked before
    the read waits for it, then is saved against the real list. A new test keeps the saved
    marks busy for three seconds as the app opens, marks the jump again, and checks the count,
    the kind and Undo; it failed before the mend, and it and the Mistake pen's test then passed
    fifteen times each.
123. **The test that a shared link's breadcrumb survives a slow page failed once on Android.**
    In the same push run it failed in 207 ms and passed on retry: the test holds page 7's
    picture back to make it arrive late, and that time nothing was held. The app's offline copy
    takes charge of the page as soon as it installs, and from then on it fetches page pictures
    itself, where the test's hold cannot see them. Not a fault a reader can meet. **Fixed
    2026-11-13:** the test runs with the offline copy switched off, as the other tests that slow
    a fetch already do. Checked by putting the offline copy in charge first: nothing was held
    and the test failed; with it switched off, the same run held page 7 back and passed.

124. **A link that named words in a verse never showed them.** The address `?w=3-7` was read
    and kept, but the app only selected the verse: no words were marked, so the link said the
    same as one without `?w`. Found while making the feature check read which words a link
    picked. **Fixed 2026-11-13:** the words the link names are laid as word ink, the band a
    hold-and-drag lays, and the page carries the numbers of the words it marked, which the
    walk capture now reads. A link naming words the verse does not have selects the verse and
    marks nothing. Tests: two in the word tests (seen failing first), one capture test in the
    Mac unit tests, and the feature check now fails the word card unless the app shows those
    very words; in the iPad simulator it passes.

125. **Marked words vanish when the book is laid out again.** Open a link that names words
    (`?w=3-5`) in one-page view, then widen the window, or turn an iPad, so the book shows two
    pages: the verse is still selected, but its words are no longer marked. Going from one page
    to two puts the page inside the two-page wrapper, which rebuilds the page component, and
    the marked words lived only inside it; the selection survives because the app above keeps
    it (checked: the page component after widening is a new one). Seen in Chrome and Firefox
    (2026-11-13); words marked by a hold went the same way. **Fixed:** the app now keeps the
    marked words beside the selection and hands them to both pages; each page that is built
    holding the verse marks them again, and a new selection or Escape ends them. Tests: a
    link's words survive one page to two and back, a hold's words survive, and words let go
    with Escape do not come back. Escape also lets go of words a link marked, and of words
    a hold marked before the book went to two pages (both had been ignored, found 2026-11-13).

**The half of these a machine cannot run now has a register — and a runbook.** Follow-ups
① (the phone), ② (the browser glance) and ④ (VoiceOver/TalkBack) still wait on a human, and
prose cannot answer "is that still true, on what device, and when?" — ⑤ (does the source
link resolve for a stranger) was answered on 2026-07-29 and is the register's first closed
entry, which is the point: it is *recorded*, with the commit it was true at, rather than
remembered. Each is an entry in
[`docs/validation/ledger.json`](validation/ledger.json) carrying what it blocks, what its
result **tunes**, and the steps to run it with what to expect on screen at each one. That
runbook renders three ways — `make validate CHECK=<id>` here, `make guide` to a phone-shaped
page served over the LAN, and the `validate` skill drives the session — so it is written
once and cannot drift. A fourth reader is also a writer: `make validate-auto` runs the half
of those steps a command can now do and writes down what happened, so nobody walks a step a
machine has already walked. `gate:validation` fails if the ledger starts lying, including a
pending human check nobody could follow. Recording a result is `make record`, not a
paragraph edit here — see §Testing plan.

### Where it deploys

**GitHub Pages, at <https://blog.bytesofpurpose.com/hifth/>, on every push to `main` that
clears all four CI jobs.** Nothing else publishes; there is no path in this repo that serves
bytes no gate has seen. The deploy job downloads the artifact `build-test-gate` uploaded
rather than rebuilding, so what a reader is handed is literally what the budget gate weighed
and the ETL determinism check matched against the committed assets.

Two things made this a workflow file and not a project. **Nothing in the app needed changing
for a `/hifth/` subpath** — `base: "./"`, a `start_url` and `scope` of `"./"`, and hash
routing were all already in place. And the hash routing in particular was chosen for share
links (a teacher pastes one; it cold-opens on the exact view), which happens to mean a deep
link never asks the server for a path it does not have — so GitHub Pages' total lack of
rewrite rules, normally disqualifying for an SPA, costs nothing here. A convention adopted
for one reason decided which hosts Hifth can live on.

**Cloudflare Pages stays available and stays live**, because the host is the kind of decision
that gets revisited and the worst moment to work out how to publish is the moment you need
to. Same workflow, same artifact, chosen rather than automatic: Actions › CI › Run workflow ›
`target: cloudflare`. Off CI entirely there is `make deploy-cloudflare`, which refuses on a
dirty tree — the bundle bakes the commit its reader is offered under §6 (follow-up ⑤ above),
and publishing uncommitted work would offer corresponding source that does not correspond.
The one thing the alternative host has that the default does not is `public/_headers`; the
note in that file explains why losing it costs almost nothing once a service worker is doing
the caching.

---

## 1. How we build: loops, not a waterfall

The build proceeds in **vertical loops**. Each loop is a thin end-to-end slice with a
demoable exit criterion checked on a real phone (or Playwright mobile emulation) before the
next loop starts. Loops are ordered so the riskiest unknowns — inline-SVG performance at
scale, the touch gesture split — surface earliest. The delivery plan's week-numbered
milestones are imported as loop *exit criteria*, not as sequencing.

Loops are allowed to shrink; they are not allowed to skip their exit criterion, and a loop
never ends without an on-device check and a `docs/decisions/loop-<N>.md` writeup of what
was decided, measured, and deferred.

## 2. Tech stack

| Concern | Choice | Why |
|---|---|---|
| Repo | Light **pnpm workspace** | `packages/core`, `packages/etl`, `apps/web`; pays for itself when the Capacitor track wraps the same web build |
| Build/dev | Vite + TypeScript (strict) | fast, static output, no server |
| UI | React 18 | component model for rail/popovers/menus; mobile-touch ecosystem |
| Core (L2 highlighter, resolver, router, keys) | **Framework-free TypeScript** in `packages/core` | the spec's L2 speaks DOM element IDs + CSS classes only; keeping it React-free preserves the layer contract and keeps it headless-testable. `Gesture` (vanilla @use-gesture) fits here |
| Gestures | **@use-gesture v10** | drag + pinch on one surface, with `touch-action` + `pinching`/`cancel()` disambiguation (research §4) |
| Stage transform | one combined `translate/scale` on the container | children never re-render on pan/zoom (research §7) |
| State (L3) | Zustand (or React context while small) | selection/trail/skin/edition are a tiny store |
| Styling | CSS modules + **design tokens** (custom properties) | tajweed skin is by spec a stylesheet swap — keep styling in CSS, not JS |
| Tests | Vitest + Playwright (mobile viewport) + fast-check + axe | see §6 |
| ETL | Node/TS in `packages/etl` | offline, output = static JSON; shares the key-grammar code with the app |
| Hosting | Static (Cloudflare Pages) | hash routing is static-host friendly |
| PWA | vite-plugin-pwa | offline pages + installable |

Ship artifacts: `public/assets/` (SVG pages, untouched), `anchors/`, `adj/`, `roots/`,
`skins/`, `registry.json`, and the app bundle. No backend.

## 3. Component architecture

The spec's three layers map to three areas with **enforced boundaries** (ESLint
`import/no-restricted-paths`: `core/` may not import from `components/`; nothing imports
from `assets/`).

```
packages/core/                ← framework-free TS (architecture's L2 + shared grammar)
  keys.ts                     parse/format/compare canonical node-keys (spec §1)
  resolver.ts                 key → {page, elementIds, bbox, markerXY} via anchors JSON
  highlighter.ts              highlight/clear (grouped), navigateTo, setSkin,
                              onSelect/onRangeSelect, serializeState/restoreState (spec §3)
  gestures.ts                 pointer-event splitter: text-marquee vs margin-pan
  view.ts                     the pan/zoom transform math — frame a bbox, and clamp the
                              result so the stage always holds page, never blank paper
  router.ts                   hash-link grammar parse/serialize (spec §7) — same path as share
  adjacency.ts                shard loader + edge bucketing by dir (↻◀▶), popover ordering
  quran-meta.ts               ayah counts, juz and hizb starts — the divisions any per-scope
                              view is labelled by; vendored from Tanzil, checked by a gate

packages/etl/                 ← Node: extract-anchors, build-adjacency, build-roots,
                                build-skins, validate (resolution + licensing gates)

apps/web/
  src/state/                  ← L3 store: selection, trail, skin, active edition
  src/components/             ← React, presentational + thin containers
    PageStage.tsx             SVG mount point, pan/zoom viewport, page load/unload
    HopRail.tsx               chips with counts (↻3 ◀1 ▶2 ⬡12), arc-arrow glyphs
    HopPopover.tsx            target list grouped by direction, lazy-loaded
    DiffView.tsx              token-level mutashabih diff, ctx-continuation line
    HighlightMenu.tsx         post-drag context menu (hop / root lens / copy link / clear)
    RootLens.tsx              root occurrences by page distance, lemma sub-groups
    TrailBeads.tsx            subha-bead breadcrumb strip; every bead a back-hop
    ShareSheet.tsx            link + trail share (serializeState → URL)
    SkinToggle.tsx            plain / tajweed
    ArcArrow.tsx              the one hop glyph (mirrored / closed-loop variants)
    EditionPicker.tsx         edition switch + "view in your mushaf" concordance prompt
  src/App.tsx                 shell: stage + rail + trail, mobile-first RTL layout
  public/assets/              immutable SVG corpus
  public/data/                ETL output: anchors/ adj/ roots/ skins/ registry.json
```

**This tree is the plan, not the map.** It was written before the code and says what
was *intended*; nothing fails when the code moves away from it. For where a feature
actually lives today — the ordered path through it, how to extend it, and which gates
judge it — run `make map` (`make map FEATURE=<id>` for one). That reads
[`docs/map.json`](map.json), whose every pointer is checked by `gate:map` on each push
and by the pre-commit hook on the files you staged, so it is true or the build is red.
The `extend` skill ([`.claude/skills/extend/SKILL.md`](../.claude/skills/extend/SKILL.md))
drives that walkthrough. Same rule as the validation ledger: one source, N renderers, and
this document names the command instead of restating it.

Component rules:
- React components never touch SVG internals. `PageStage` is the only one that hands a DOM
  node to the highlighter; everything else calls the highlighter and renders around the stage.
- Every component gets a fixture (plain Vite page) so it can be built before real data exists.
- The edge-type registry (spec §5) drives `HopRail`/`HopPopover`; reserved types
  (hadith ⚭, tafsir ✎, lexicon) render nothing until their `status` flips.

## 4. Binding design rules (from research)

Full evidence in `docs/research/2026-07-20-mobile-svg-pwa.md`. The rules:

1. **DOM budget is the #1 constraint.** Mount only current + adjacent pages;
   `content-visibility: auto` + `contain-intrinsic-size` off-screen; scope highlight
   toggles to small CSS-contained subtrees. CI check: **no asset page contains `<text>`**
   (Safari content-visibility paint bug; quran-svg uses outlined paths, so we stay safe).
   *Re-checked 2026-07:* Safari 18+ supports `content-visibility` and mid-2026 releases
   fixed several of its bugs (find-in-page in skipped content, visible→hidden repaint —
   see [Safari release notes](https://releasebot.io/updates/apple/safari)), but the
   [SVG-`<text>`-never-paints bug](https://dev.to/bryce/a-gnarly-svg-visibility-bug-2j68)
   has no confirmed fix — the no-`<text>` CI guard stays.
2. **Inline SVG at scale is unproven** (no major Quran app does it). Loop 1 runs a
   real-device perf spike; the architecture keeps a **raster-fallback escape hatch**
   (rasterize glyph layer, keep only the polygon hit layer as DOM) behind the unchanged
   highlighter API.
3. **@use-gesture + mandatory `touch-action`**; apply the `pinching`/`cancel()` split.
4. **Offline: quota is a non-issue (~60% disk); eviction is the issue.** iOS install is a
   prerequisite for durable offline (ITP 7-day deletion; installed apps exempt) → the
   install prompt is a first-class iOS feature. Call `persist()`, verify with
   `persisted()`, degrade gracefully. Detect Chrome's clear-on-exit ~300 MB cap. Ignore
   obsolete "Safari 1 GB / 50 MB" numbers. *Re-verified 2026-07 — still current:* the
   7-day script-storage deletion applies to Safari-tab usage only; Home-Screen web apps
   keep [their own days-of-use counter](https://developer.apple.com/forums/thread/710157)
   and are exempt; [`persist()`](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist)
   is still not documented to stop the ITP timer (see also this
   [2026 iOS-PWA survey](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide)),
   so install — not `persist()` — remains the durable-offline mechanism on iOS.
5. **iOS deep-links can't open an installed PWA** — shared links open in Safari tabs;
   pin-a-juz UX lives inside the app; don't promise link-into-app on iOS.
6. **A11y floor:** WCAG 2.2 targets ≥24×24px (our 44px budget clears it); SVG exposed via
   `role="img"` + `aria-labelledby`, per-polygon `aria-label` + `tabindex` for keyboard hops.
7. **Corpus completeness is unverified** — audit quran-svg page-by-page in Loop 0 before
   trusting it as the sole asset source.

## 5. Frontend-design practices

- **Design tokens from Loop 0** (CSS custom properties): paper/ink neutrals so the mushaf
  artwork is the hero; tajweed + plain skins are token layers (matches "skin = stylesheet").
- **Signature element:** the leaping arc-arrow + subha-bead trail (spec §9). One
  orchestrated motion moment — the hop (pan → land → pulse). Everything else quiet.
- **Type:** characterful Arabic display face for chrome (surah names, rail); quiet
  Latin/utility companion; mushaf glyphs are geometry, never restyled.
- **Copy:** user-side vocabulary (Hop, Trail, "Pin this juz"), active voice, one verb per
  flow end-to-end, errors say what to do next, empty states invite action. Arabic-first
  chrome with English support — shipped, and the line worth keeping is where the border
  falls: the UI language moves **chrome only**. The mus'haf, verse text, roots and the
  licence credits stay Arabic and stay RTL in both languages, as does the page-turn
  convention Loop 1 decided — a hafiz whose phone is set to English must not find the book
  running backwards. `make map FEATURE=ui-language` walks it.
- **The chrome's vocabulary is a compiled ICU catalog, not a hand-written table.** The
  original design argued a library would be dead weight for two locales with no plurals to
  negotiate, and it was right about the bundle and wrong about the plurals: Arabic has six
  CLDR categories and `few` is `n % 100 = 3..10`, so the ternary it shipped read «١٠٣ صفحة»
  for 41 of the 603 page distances — grammatical enough that nobody would file it. The fix
  keeps the bundle argument by moving the library to the **build**: catalogs are
  `apps/web/src/messages/*.json` in ICU MessageFormat, `pnpm i18n:build` compiles them to
  committed TypeScript, and the only runtime is twelve lines over `Intl.PluralRules`.
  Measured **+1.8 KB gz** end to end (101.2 → 103.0 of a 150 KB budget) against 9.3–25.2 KB
  for a runtime ICU library. Completeness stays a **build-time** guarantee — each locale is
  `const messages: Catalog`, so a missing key does not compile and there is no fallback
  chain that could render English inside an Arabic sheet — with `gate:i18n` covering what
  `tsc` cannot see. Numerals stay a property of the locale (Arabic-Indic everywhere
  *including* aria-labels, with page numbers Latin in every language, deliberately). The
  forward-looking document, including the checklist for adding a language, is
  `docs/design/i18n.md`; what was decided and measured is `docs/decisions/i18n.md`.
- **The mus'haf fills the stage, always.** A hop centres the ayah it is taking you to, and
  an ayah near the foot of a page cannot be centred without dragging the page past its own
  end — so the reader arrives looking at a fifth of a screen of blank paper, with the last
  line of scripture sitting above it. Framing proposes, `clampView` decides, and it decides
  on *every* write to the transform rather than only on the hop's target: a tween's
  intermediate frames are lerped at a zoom belonging to neither end, and a pan after a
  correct landing would otherwise undo it. The rule this cost is worth writing down: nothing
  in this suite could see it — the ayah was selected, its marks were in the overlay, the
  header and the trail agreed, and the golden shots are cropped to the SVG element, so the
  one thing that was wrong was the space *around* the page. Geometry against geometry is its
  own tier (`e2e/stage-fit.spec.ts`), and the committed baselines had been carrying the
  defect for six loops because a picture of the page cannot show you what is beside it.
- **Quality floor, unannounced:** responsive to 320px, visible focus, reduced-motion
  respected, 44px targets, RTL-native (`dir="rtl"`, logical properties). The logical
  properties are what made the English chrome a one-attribute change — and what makes an
  accidentally *inherited* flip a defect no screenshot would catch, which is why
  `e2e/lang.spec.ts` asserts the computed direction of the stage rather than its markup.
- **Say what the build actually holds.** The page bar (shipped; `make map FEATURE=wayfinding`)
  is the standing example of the rule this project keeps re-learning: its track is the whole
  **604-page print**, because a control that spanned the vendored inventory would quietly
  redefine the mus'haf as whatever is in `public/assets` this week — and *because* the track
  is longer than the build, letting go in the gap lands on the nearest vendored page and
  **announces that it did**, above marks for the stretches it holds and a permanent
  "٣ من ٦٠٤" line. Loop 4b closed the gap, and the line was **kept** rather than deleted —
  the sentence this bullet used to end on ("that caveat is deleted then, not before") had the
  wrong idea of what it is. It is not a warning that expires when the news is good; it is the
  bar saying what is behind it, and it reads "٦٠٤ من ٦٠٤" now
  (`apps/web/e2e/pagebar.spec.ts`). The same failure this codebase has already
  paid for twice — a licence summary that over-restricted (follow-up ②), a header claiming a
  page the stage never loaded — is always the same shape: the UI stating something the build
  cannot back. A gap is a to-do; a gap the interface papers over is a lie.
- **Desktop is room, not permission.** Above `1024×740` the app shows an open mus'haf —
  two leaves and a spine, the lower page number on the right, because the book reads right
  to left. The governing rule, and the thing worth carrying into any later width work: *a
  bigger screen is not a licence to add features, it is room to stop hiding the ones that
  already exist.* Every desktop affordance traces to a named mobile constraint — the
  language switch surfaces in the chrome because `e2e/chrome-fit.spec.ts` holds the header
  inside 320px with seventeen pixels of slack and a sixth control does not fit in seventeen
  pixels; the keyboard map is spoken aloud because a phone has no keyboard and the
  shortcuts have therefore shipped with no discovery surface at all. An addition that
  cannot name its constraint is a new feature and belongs in the loops above, not in a
  media query. Two things about the shape are easy to get wrong later and are written down
  where they are decided: the breakpoint's **binding axis is height**, not width, because a
  mus'haf leaf is portrait and its width is derived from the height the chrome leaves; and
  the spread is gated on **mounting**, not on styling, because a `display: none` leaf still
  fetches its ~170 KB SVG and builds a `Highlighter` — the exact cost follow-up ① is about.
  It also inherits the honesty rule directly above: with pages 7, 9 and 19 vendored and none
  adjacent, *every* spread is one leaf and one hole, and the hole says which page it is and
  how much of the print is here rather than posing as blank paper. The full reasoning, the
  arithmetic behind the breakpoint, and what Loop 4b changes are in
  [`docs/design/desktop.md`](design/desktop.md) — the first document in `docs/design/`,
  which holds what you read *before* touching a feature, as distinct from
  `docs/decisions/`, which records what a finished loop settled. The running per-decision
  table is [`docs/decisions/desktop-vs-mobile.md`](decisions/desktop-vs-mobile.md); future
  width work appends a row there. One later addition is worth naming here because it is a
  correction and not a feature: how many pages are on the desk, and how big, were briefly
  **derived** — the book closed itself when a zoom passed fit — and that derivation leaked
  three ways at once. Both are now explicit controls in the chrome, the wheel navigates and
  never magnifies, and `ctrl`+wheel is bound to nothing on purpose, because on macOS a
  trackpad pinch arrives wearing that modifier. The record is
  [`decisions/wheel-and-zoom.md`](decisions/wheel-and-zoom.md); the general lesson is the
  one the honesty rule above is also about — state with two owners has patches, not fixes.
  `make map FEATURE=desktop-spread` walks the code. Note
  for Track B: the "iPad two-page spread" listed there is now largely a web concern that
  the wrapper inherits, not net-new native work.

## 6. Testing plan

Principle: **the data is scripture — data correctness is tested harder than code.** A
wrong hop or mislabeled ayah is a product-breaking bug for this audience.

### Test pyramid by layer

| Layer | What | Tool | From |
|---|---|---|---|
| `core` unit | keys round-trip (property-based: parse→format→parse); resolver incl. misses; adjacency bucketing (↻◀▶ boundaries: dSurah 0/±1, same-page/juz); every §7 link form round-trips serialize/restore | Vitest + fast-check | Loop 1 |
| Highlighter contract | spec §3 API on fixture pages (jsdom): group isolation (breadcrumb never clobbers selection), navigateTo mounts ≤ current+adjacent, setSkin toggles classes without touching geometry, events carry correct keys/granularity | Vitest + fixtures (mock pages 7/9/19) | Loop 1 |
| Component | each component from fixture data: rail counts match adjacency, popover hifz ordering, diff output for known pairs (2:48 vs 2:123 = شفاعة/عدل), reserved edges render nothing | Vitest + Testing Library | as each lands |
| E2E core loop | scripted hop tours: tap → rail → popover → cross-page hop → bead back; drag → menu → merged hops; cold-open every §7 link and assert restored state | Playwright, iPhone + Android viewports, touch | smoke every push (Loop 2); full nightly |
| Visual regression | golden screenshots, `plain` skin: 5 pages — 1, 7, 9, 19, 604 — each in the highlight states it is *for*, plus a marquee row. Five was always the number; what Loop 7 added is that the five are five geometry classes rather than five pages (`e2e/golden.spec.ts` argues each one), so the fifth can fail in a way the first four cannot. The tajweed half of the axis is live and deliberately empty — follow-up ⑧ | Playwright toHaveScreenshot | Loop 2; the five pages Loop 7 |
| Desktop layout | the one layout no phone project can reach: the spread exists above `1024×740` and does not exist below it (asserted as *absent*, not hidden — a hidden leaf has already paid its ~170 KB), the right-hand leaf carries the lower page number, and the un-vendored facing page reads as absent rather than as blank paper. Geometry against the real RTL flow, because DOM order only becomes *sides* once the flow has run — a `row-reverse` passes every component test and puts the mus'haf on backwards | Playwright `desktop` project, 1440×900 (`e2e/desktop.spec.ts`) | Loop 7 desktop work |
| Stage geometry | the page measured against the stage around it: a hop to either end of a page covers the layer, no drag can uncover it, and at rest the page is centred in the stage rather than flush against an edge. Deliberately not a golden — the crop is the SVG element, so the one thing that can be wrong is outside it | Playwright bounding boxes (`e2e/stage-fit.spec.ts`) | Loop 6a defect fix |
| Perf | Loop 1 spike in CI: trace pan/zoom + highlight-toggle on densest page, assert frame budget; TTI <2.5s throttled; JS <150KB gz; shard <50KB gz | Playwright traces + Lighthouse CI | budgets Loop 0; traces after Loop 1 |
| A11y | axe-core on every screen; keyboard-only hop tour (tab → select → rail → hop → back); manual VoiceOver + TalkBack each loop exit | axe + Playwright + manual | Loop 3 |
| Offline | pin a juz → offline → navigate/hop within it; simulate eviction (clear Cache, keep IndexedDB manifest) → app offers re-pin; persist() denial renders warning | Playwright offline | Loop 6 |

### Data/ETL testing (the scripture layer)

- **Determinism:** two consecutive `pnpm etl` runs are byte-identical (hash outputs in CI).
- **Resolution gate:** 100% of edge endpoints resolve in anchor tables; 100% of SVG
  polygons appear in anchor tables (both directions — no orphans).
- **Cross-source reconciliation:** anchors vs QUL layout DB; any surah/ayah/page
  disagreement fails the build with a diff report.
- **Golden ayahs:** ~30 hand-verified ayahs (first/last of surah, juz boundaries, sajda
  marks, pages 1 and 604) asserted every ETL run.
- **Edge spot-audit (human):** weekly during Loops 4–7, 20 sampled pairs vs a printed
  mushaf; a hafiz signs off mutashabihat diffs before v1.0. Tajweed skin ships behind a
  "beta" flag until hafiz approval. The runbook is `edge-spot-audit` in
  `docs/validation/ledger.json` — read it with `make validate CHECK=edge-spot-audit`.
  Draw with `make audit-edges N=20 SEED=1`: seeded, so a round can be re-run or handed
  to a second reader, and **stratified** by type × provenance × page distance, because
  97% of the corpus is one class and a flat draw of twenty essentially never shows the
  classes no gate covers. `make validate` prints which classes have never been looked at.
- **License gate:** build fails if any source lacks a `SOURCES.md` entry.

### How a manual result becomes a permanent test

The checks a machine cannot run are the expensive ones, and until now their results
lived only as prose in decision records — which cannot answer "is that still true, on
what device, and when?" without reading four documents. Two gates close that loop:

- **`gate:verified-edges`** — every human verdict about an edge, enforced forever.
  `correct` edges must keep shipping; **`wrong` edges must stay gone**, which is the
  half that pays: a rejected edge nobody wrote down returns on the next data refresh
  and costs that reader's time again, and no automated check can tell a wrong edge
  from a right one.
- **`gate:validation`** — the ledger at [`docs/validation/ledger.json`](validation/ledger.json):
  every manual check, what it blocks, what it **tunes**, and the runbook to run it. It does
  *not* fail on outstanding work (a phone nobody has held yet is a fact, not a broken build,
  and a permanently red gate teaches everyone to ignore it); it fails when the ledger lies —
  a `done` with no recorded result, an expired recurring check, a check that tunes nothing,
  or a pending human check with no runbook. `make validate` prints what the project is
  waiting on and what each blocks.

**Running one.** These checks happen with a phone in your hand, so the instructions have to
reach the phone: `make guide` renders the ledger to
[`docs/validation/guide.html`](validation/guide.html) and serves it over the LAN — one card
per check, every step paired with what you should **expect** to see, a screenshot of the
screen the step is describing, and checkboxes that survive a screen lock. The screenshots
are captured from the real build by `make shots`, never pasted in by hand — prose about a
screen is not the screen, and a hand-cropped picture is a second copy of the UI that drifts
silently. `make validate CHECK=<id>` prints the same runbook here;
`make record CHECK=<id> RESULT='…'` banks the verdict, regenerates the guide, and prints the
`tunes` work now owed. One source, three renderers — a runbook restated anywhere else drifts
silently, so this document deliberately names ids instead of steps.

**Run the machine half first.** Parts of these checks stopped needing a human as the
follow-ups landed, and a check may say so: an `evidence` block naming one command, the
runbook step **ids** it discharges, and — required — the `residue` it cannot.
`make validate-auto` runs those commands and writes the real exit code into
`docs/validation/evidence/`, which is what strikes a step off the terminal and the phone.
A run is written, never asserted, and exit 3 ("could not tell") discharges nothing — a
producer that could not reach its subject has proved nothing, and treating that as a pass
is how an automated run comes to look like it did someone's job. The rest is the point:
`gate:validation` rejects an `evidence` block that names no remainder.

**The rule:** a manual result must tighten something automated — a threshold, a
fixture, or a new gate. A check that feeds nothing has to be re-run by hand forever,
and it won't be. The full catalogue of every tier, in cost order, with the traps, is
the `validate` skill: [`.claude/skills/validate/SKILL.md`](../.claude/skills/validate/SKILL.md).

### Device matrix (manual, each loop exit)

Primary: mid-tier Android (the TTI budget device) + iPhone, both installed-PWA and
browser-tab. Secondary each ~2 loops: 320px phone, iPad, desktop. The 8+ day ITP offline
survival test (installed vs tab) runs once in Loop 6.

## 7. The loops

### Loop 0 — Skeleton on a phone (small) — ✅ complete ([loop-0.md](decisions/loop-0.md))
pnpm workspace; ESLint boundaries; Vitest + Playwright mobile; CI (lint, test, **JS-budget
gate**, **license gate** reading `SOURCES.md`); design tokens + `dir="rtl"` shell; PWA
manifest + install-prompt scaffold; Cloudflare Pages deploy. Extract the mock's 3 pages
(7, 9, 19) + polygon metadata from `linker-mock.html` into `public/assets/`; **audit
quran-svg corpus completeness** and record licenses in `SOURCES.md`.
**Exit:** deployed installable shell showing page 7; CI green with gates.

### Loop 1 — Select + the performance verdict (small; de-risks everything) — ✅ interactions complete; perf verdict deferred to on-device ([loop-1.md](decisions/loop-1.md))
`keys.ts`, `resolver.ts` (ayah-polygon adapter over the 3 pages' `verse-N` /
`number="SSSAAA"` attrs); `PageStage` inline SVG; @use-gesture pan/zoom with `touch-action`
+ pinch/drag disambiguation; tap polygon → highlight + `onSelect`.
**Perf spike (the loop's real product):** fps of pan/zoom + highlight toggle on mid/low
Android and an older iPhone across the densest bundled page → decision recorded (inline SVG
everywhere / content-visibility virtualization / raster-glyph fallback). Observe RTL
page-turn conventions in quran.com + Tarteel, record decision.
**Exit:** tap-to-select on-device; written perf verdict + RTL decision in `docs/decisions/`.

### Loop 2 — The hop (medium) ← the product exists after this loop — ✅ complete ([loop-2.md](decisions/loop-2.md))
Adjacency shards for the mock's curated clusters; `adjacency.ts` (dir bucketing, hifz
popover ordering); `HopRail` (arc-arrow chips ↻◀▶ + counts); `HopPopover`; `navigateTo`
(cross-page load, pan, pulse; only current+adjacent mounted); breadcrumb group;
`TrailBeads`. Bottom-sheet popovers <900px; 44px targets.
**Exit:** tap 2:48 → rail → popover → hop to 2:123 cross-page → bead back, one-handed on a phone.
**Shipped it:** `adjacency.ts` + `view.ts` (pure math) in core; the multi-page `PageStage` with
a single-`view` RAF hop-tween (owns the transform); `HopRail`/`HopPopover`/`TrailBeads`;
`build-adjacency.mjs` ETL → committed surah-2 shard, deterministic in CI. Full hop tour green on
WebKit + Chromium. Un-vendored targets surfaced-but-disabled (no ghost page). LRU-6 eviction and
the token DiffView deferred to Loops 4 and 3 respectively.

### Loop 3 — Diffs, share links, a11y pass (medium) — ✅ complete ([loop-3.md](decisions/loop-3.md))
`DiffView` (token diff, twin label, ctx continuation); hash router = spec §7 via
`serializeState`/`restoreState` (same path as live hops); `via`/`trail`/`w`/range forms;
`ShareSheet` (Web Share API + clipboard fallback). A11y: SVG `role="group"` + labels (an `img`
can't hold focusable ayah buttons — axe caught it), per-polygon `aria-label` + keyboard hop path;
VoiceOver/TalkBack on-device check → deferred to follow-up ④ (automated axe + keyboard tour green).
**Exit:** cold-opening a teacher link restores exact view incl. trail; screen reader announces ayahs and hops.

### Loop 4a — Edge-data ETL (medium, pure data work — **ungated**)
*Why the split (2026-07-25 grounding):* edge data is key-space math — it never touches the
rendering hot path, so it does not need the perf verdict (follow-up ①) that gates page
vendoring. Sources verified live:

- **Primary edges:** [Waqar144/Quran_Mutashabihat_Data](https://github.com/Waqar144/Quran_Mutashabihat_Data)
  — `mutashabiha_data.json` with `src` (absolute ayah number or array), `muts` (matching
  absolute ayah numbers), `ctx` (show-context flag; maps to our ctx-continuation line in
  DiffView). License: permissive custom ("free to use as you see fit", attribution
  appreciated) → record verbatim in `SOURCES.md` and put the credit in the app's about
  screen. Battle-tested by the author's own
  [quran_memorization_helper](https://github.com/Waqar144/quran_memorization_helper).
  ETL converts absolute ayah numbers → canonical `quran/<edition>/S:A` keys via the
  known 6236-ayah surah table (already in `keys.ts` domain).
- **Anchor cross-check:** [QUL mushaf layouts](https://qul.tarteel.ai/resources/mushaf-layout)
  (SQLite downloads). Three Madani KFGQPC layouts exist — **V1/1405H (id 15), V2/1421H
  (id 10), V4/1441H (id 19)**; first 4a task is to sample-match our quran-svg pages
  against them to pin *which print* our corpus is, then vendor that layout DB as the
  reconciliation source. Ayah→page agreement is the gate; line-level data is not needed.
- **Demoted: QurSim** ([LREC 2012](https://aclanthology.org/L12-1051/)) — the grounding
  pass showed it is *semantic relatedness* (7,679 verse pairs graded 0/1/2, derived from
  Ibn Kathir), **not** lafẓi mutashabihat, and has no canonical download endpoint. It is
  no longer a Loop 4 source; if it ever lands it is a separate reserved edge type
  (`related ⚯`), someday-scoped.

Work: full-corpus edge ETL → canonical keys → dedupe → dir annotations →
`adj/<surah>.json` shards for all 114 surahs; validation gates (100% of endpoints parse to
valid keys per the surah table — full anchor resolution moves to 4b where the pages exist;
shard <50KB gz; license entries). Edges to un-vendored pages stay surfaced-but-disabled
(the Loop 2 behavior) until 4b vendors the corpus.
**Exit:** `pnpm etl` deterministic in CI over the full mutashabihat dataset; every edge
endpoint a valid canonical key; all shards within budget; hop rail live on real data for
the 3 vendored pages.

### Loop 4b — Page corpus + streaming (large — **complete**, [loop-4b.md](decisions/loop-4b.md))
Vendor all 604 [quran-svg](https://github.com/quranpedia/quran-svg) Hafs/KFQC pages (CC0
overlay + KFQC free-use terms — see follow-up ②); anchors over all 604 pages,
cross-checked against the QUL layout DB pinned in 4a (fail on any surah/ayah/page
mismatch); **asset decision point:** evaluate the word-granular ligature corpus
([MushafDatabase](https://github.com/mushafdatabase/MushafDatabase-Ligature-Based-SVG) is
a candidate) — its resolver adapter fits behind the same L2 API. Page streaming:
fetch-on-demand, LRU ~6 pages, prefetch hop targets + adjacent pages; PWA caching of
visited juz.
**Exit:** every ayah navigable; 100% bidirectional anchor resolution; first-page TTI
<2.5s mid-Android.
**Shipped 2026-08-03.** The asset decision point came out **NO for now, on evidence** — the
vendored corpus is ayah-granular and the candidate does not state its print; follow-up 13
carries the test that decides it. The manifest went the other way from the projection
(1,333 B gz for the whole print, not ~109 KB), which deleted `performance.md` ⑪ instead of
sharding it. Streaming landed as specified plus a rule the spec did not name: the LRU keeps
recency as well as a ceiling, and the desktop spread splits one budget between its two
leaves rather than taking it twice (`performance.md` ③ ④).

### Loop 5 — Highlight gesture + root lens (medium)
`gestures.ts` marquee/pan split (touch-action zones + intent thresholds); amber wash;
`HighlightMenu` (merged deduped edges of the range, range-form copy link); roots ETL
([Quranic Arabic Corpus](https://corpus.quran.com/download/) — **GPL + terms of use**,
attribution mandatory; QUL morphology rejected, no license stated) + `RootLens` (page-distance sort, lemma
sub-groups). Word-granularity if Loop 4b adopted the ligature corpus; ayah-fallback
otherwise — Loop 5 can start after 4a (edges exist) and upgrade granularity when 4b lands.
**Exit:** drag 2:47–2:48 → menu → merged hop list; word/ayah → root lens nearest-page-first.

### Loop 6 — Offline + skin + editions (medium)

Split for the same reason Loop 4 was: **pinning a juz is meaningless while three pages are
vendored**, so the pack machinery inherits 4b's gate, while everything else is ungated and
ships now.

#### Loop 6a — Skin, editions, wayfinding, offline foundation (ungated)
Tajweed ETL (rule spans → element-ID class maps → `skins/`); `setSkin` swap; color-blind
palette; **"beta" flag until hafiz sign-off**. `EditionPicker` + concordance. Surah/juz/ayah
jumper; onboarding coach marks; keyboard map (arrows = pages, `/` = jumper). Service worker:
precache shell + registry, runtime-cache visited pages/shards. iOS install-prompt flow (the
ITP 7-day rule makes install a feature, not a nicety). `navigator.storage.persist()` +
`persisted()` with the graceful-denial UI and Chrome clear-on-exit detection — the *API
surface and its failure paths*, which are testable today. Golden-image regression harness
(moved from Loop 5; the amber wash and marquee need it). Lighthouse CI gate. Resolve the ⬡
collision (rail chip = curated shared-root edges vs lens = corpus-wide roots).
**Exit:** instant plain⇄tajweed toggle with identical geometry; jump to any surah/juz/ayah;
visited pages survive a reload offline; Lighthouse ≥90.

#### Loop 6b — Pin-a-juz packs (gated on 4b, i.e. on follow-up ①) — **complete-with-deferral**
Juz packs over Cache Storage + an IndexedDB manifest; eviction detection and re-pin offer;
the **8+ day ITP offline survival test** (installed vs tab); iOS standalone
state-restoration test.
**Exit:** airplane-mode revision of a pinned juz works after 8+ days.

Shipped in five slices — [`loop-6b.md`](decisions/loop-6b.md) — and the exit criterion is
split, deliberately, along the line the loop turned out to be about. *Airplane-mode revision
of a pinned juz works* is done and proven: `e2e/offline.spec.ts` pins juz 1, deletes every
copy outside the pack, kills the network, and opens a page the reader has never visited.
*After 8+ days* cannot be proven by anything in this repo — only a real phone deciding on its
own schedule can answer it, which is `offline-survival-8-day` in
[the validation ledger](validation/ledger.json) — a check that was *unrunnable* until this
loop, because it had no button to press, and whose runbook now names juz 1 as the thing to
pin. What the loop added in place of waiting is the thing that makes that
answer *legible* when it arrives: a pack that a sweep has taken is detected and said out
loud, and a pack a sweep half took is named `torn` rather than left looking kept.

### Loop 7 — Hifz polish + beta (ongoing) → web v1.0
5–10 huffaz/teachers; interview, don't instrument (privacy-respecting counts only). Weekly
data-QA (20 sampled pairs vs printed mushaf, hafiz sign-off on diffs). Popover ordering
tuning (same page → juz → earlier → later); keyboard map (arrows=pages, `/`=jumper);
golden-image tests on 5 pages; perf pass (shard prefetch on selection).
**Exit:** a revision session with a hafiz produces no navigation friction notes → **web v1.0**.

**All four engineering items are in** (2026-08-07): popover ordering is `orderForHifz` /
`hifzRank` in [adjacency.ts](../packages/core/src/adjacency.ts); the keyboard map is
[keymap.ts](../apps/web/src/keymap.ts); the shard prefetch reaches hop *targets*, not only
mounted pages (performance.md ⑧); and the golden sweep is five pages. The last of those was the
only one still short — the harness had photographed 7, 9 and 19 since Loop 6a, which was
the whole print at the time it was written and became a sample only when 4b vendored 604
pages. Choosing the other two was therefore a decision nobody had had to make, and it was
made on facts rather than on coverage arithmetic: **page 1** is the only viewBox class
besides the default (`235×235` against `345×550`, so the one width-bound fit among
height-bound baselines) *and* the page `gate:pages` skips by name — the corpus's most
irregular page was its least-checked one, and a picture is the one instrument that asserts
no line pitch; **page 604** is the only structural class with surah headers on it (112,
113 and 114 all begin there), so it is the only shot that can see a band swallowed into the
ayah polygon beneath it, which is the exact shape of the defect PLAN 14 found eighteen
pages of. What is left of this loop is not a loop. It is a person: a hafiz, a mus'haf, and
an hour.

### Track B (gated on stable web beta) — Capacitor iOS, then Android
Wrap `apps/web`; bundle the full corpus in-app (offline by default); native share sheet;
**Universal Links** (links open the app — solves research §6 on iOS); haptics on hop-land
and bead taps; state restoration; iPad two-page spread; App Store review notes lead with
KFGQPC provenance. Android fast-follow (~95% shared code). Do not start until web v1.0.

### Someday — Reserved edges
Hadith/tafsir/lexicon edges: data drop + registry `status` flip only. No UI or highlighter
changes, per the additive-only registry design.

### Someday — Post-Sign-On Use Cases

Every reader-record decision that deferred an option to "the day there is sign-in" collects here,
so the sign-on milestone has one place that lists what it unlocks rather than a promise scattered
across five records. **None of these can be a row in `docs/use-cases.json` yet** — that register
refuses a use case with no runnable proof, and none of these can be proven until an account and
the per-reader cloud file behind them exist. They are recorded as wants with a named gate.

**When can we work on these?** All of them wait on the same thing that does not exist today: a
way for a reader to **sign in**, and the **per-reader cloud file** (in R2) that the
[storage model](decisions/storage-model.md) says a reader's records live in once they do —
written all at once whenever the reader changes something. That account system is not scheduled
into a loop; until it is, every use case below stays here. The app's own tracks bound it: a
personal cloud is only reachable at all from the installed phone app (**Track B**), which is
itself gated on web v1.0 and blocked on a licensing question the project is waiting on advice
for. So the honest answer to "when" is: **after sign-on is built, and sign-on is not yet on the
near-term plan.** Each use case below is already decided in *shape* by the record it points at —
what is missing is only the account and the cloud file to hang it on.

- **As a reader, my bookmarks follow me across devices.** On sign-in the bookmark set keeps my
  own cloud file, so a bookmark I dropped on one device is there on another
  ([bookmark-store, option C](decisions/bookmark-fold.md#what-was-decided-2026-09-02)).
- **As a reader, my notes sync to the cloud.** The notes I author survive a lost phone and appear
  on every device, synced on sign-in
  ([note-persistence, option D](decisions/notes-export.md#what-was-decided-2026-09-02)).
- **As a reader, my confusion map is backed up to the cloud.** The private record of where my
  memory slips keeps a cloud copy once I sign in, so it survives a lost phone
  ([confusion-map-export, option C](decisions/confusion-map-export.md#what-was-decided-2026-09-02)).
- **As a reader, my exported record can live in the cloud.** The portable annotation bundle —
  every note, its anchor and kind, plus the bookmarks — can be kept in my own cloud file, not
  only a file I save by hand
  ([note-export-shape](decisions/notes-export.md#what-was-decided-2026-09-02)).
- **As a reader, my first sign-in merges what I already have.** The set I built on the phone
  before signing in seeds my cloud file; a conflict between two devices is a later question
  ([bookmark-fold, folded-into-the-building](decisions/bookmark-fold.md#what-was-decided-2026-09-02)).
- **As a reader, my private question can gather with others' and reach a scholar.** Once there
  are accounts, similar questions across readers can be gathered and answered with references —
  the scholar use case in the next section, which is post-sign-on for exactly this reason.

### Someday — Questions a scholar could answer
A use-case-shaped want the owner raised alongside the mistake-marking decision, recorded here
because it is unbuilt and so cannot yet be a row in `docs/use-cases.json` — that register refuses
a promise with no runnable proof, and this has none. As the owner put it: **as a reader, I can pin
a *question* to a verse; and when enough readers ask a similar question, an answer from a scholar
(with references to the text) can appear against it.** The near-term, buildable slice is already
decided — the "question" kind of note and its anchor, in
[`mistake-marking.md`](decisions/mistake-marking.md#what-kinds-of-note-are-there-and-does-any-leave-the-phone).
What stays *someday* is everything past one reader's private question: gathering similar questions
across readers (which needs the accounts and the cloud the [storage model](decisions/storage-model.md)
waits on), a **new actor — a scholar** — with a way to answer and cite, and the surface that shows
a reader an answer to a question they did not ask themselves. When it is built it becomes a proper
use case: a `scholar` actor in `docs/use-cases.json`, a `hafiz` use case for asking, and a named
test that proves a cited answer reaches the reader — none of which exists to point at today.

## 8. Cross-loop rules

- **Assets are immutable** — never edited, styled only via CSS classes + the injected
  overlay group (`#hifth-overlay`).
- **Edition in every key, always.** No index arithmetic across editions; concordance only.
- **Licensing gate from Loop 0:** `SOURCES.md` manifest; CI fails on a source without an
  entry (QUL terms vary per resource — record each).
- **Mobile is the acceptance device** for every loop, not a retrofit.
- Each loop ends with: on-device demo → `docs/decisions/loop-<N>.md` → (re)scope next loop.

## 9. Execution convention

Two levels, both living in this repo (the external task tracker is retired —
§Status & tracking is the roadmap of record):
- **Roadmap** — the Status & tracking table. One row per loop (+ Track B); the status
  column carries the sequencing (linear through Loop 2; Loops 3 & 4a open after Loop 2;
  4b gated on follow-up ①; Loop 5 after 4a; Loop 6 after 4b; Loop 7 waits on 3+5+6;
  Track B gated on web v1.0).
  Exactly one loop in flight; a loop flips to complete only when its exit criterion and
  testing-plan tiers pass and both its decision record and the table are updated.
- **Per-loop working list** — created fresh at loop start from that loop's plan section
  (one item per deliverable), tracked in-session, closed as items land. The durable
  residue is the loop's decision record (decided / measured / deferred), not the list.
  Discovered work becomes a list item or an Open follow-up above — never silent scope creep.

### Agent strategy per loop

Guidance, not bureaucracy. Modes: **Explore** (read-only fan-out recon), **Plan**
(implementation-plan design), **general-purpose** (multi-step research + code), and
**Workflow** orchestration (deterministic parallel/pipeline fan-out — opt-in per run).

- **Loop 2** — single-context feature work: code inline; one Plan agent for the
  `navigateTo` cross-page mount/pan/pulse design before building.
- **Loop 3** — inline; run the a11y audit as a separate review-style pass (Explore) over
  the finished screens rather than mid-feature.
- **Loop 4a** — inline ETL code; per-surah shard validation is a small fan-out candidate.
- **Loop 4b** — the natural **Workflow fan-out**: per-surah anchor validation,
  cross-source reconciliation vs the QUL layout DB, and golden-ayah checks parallelize
  cleanly; the ETL pipeline code itself stays inline.
- **Loops 5–6** — inline feature work; Loop 6's offline/eviction matrix is a manual
  device checklist, not an agent job.
- **Loop 7** — inline polish; the 5-page golden-image sweep is a small fan-out candidate.

**Several agents writing one tree at once** — the Loop 6a configuration — has its own
protocol: [`PARALLEL-AGENTS.md`](PARALLEL-AGENTS.md). Two rules carry it (take the lock for
anything that builds or stages; commit by explicit path, never `--no-verify`), and the
merge pass in follow-up ⑦ is the third. Everything in that file is a Loop 6a failure
written down, including the thirty minutes of deadlock and the composition defect that no
single agent could see.

## 10. Non-goals (v1)

Audio, translations, tafsir reading, quizzes, user accounts, server backend,
editing/creating SVG assets, exhaustive phrase matching beyond curated hifz sets.

## 11. How to start a loop

One self-contained prompt per loop:

```
Start Loop <N> of Hifth. Read docs/PLAN.md (§Loop <N>) and docs/reference/linker-spec.md
first. Scope: exactly the Loop <N> deliverables — do not pull work forward. Definition of
done: the Loop <N> exit criterion, the applicable testing-plan tiers passing in CI, and a
demo I can open on my phone. Finish by writing docs/decisions/loop-<N>.md and telling me
exactly what to check on my phone.
```

`docs/PLAN.md` is the single source the prompt points at; each loop's `docs/decisions/`
writeup means the next loop needs no conversation memory.

The `Makefile` makes this executable: `make loop N=<N>` prints the prompt above with that
loop's plan section inlined; `make status` prints the Status & tracking table; `make ci`
mirrors the CI gate sequence locally; `make loop-verify N=<N>` runs the full gate + e2e so
a loop only closes green; `make phone` / `make perf` drive the on-device checks.
