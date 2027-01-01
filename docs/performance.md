# Performance and optimization — the open work

*This page was `backlog.md` until 2026-09-29. The name now belongs to
`docs/backlog.md`, the one page that carries every open item in the project in full —
these included, built from here on each machine. Edit the items here; read them there.*

**What this file is, and what it is not.** [`PLAN.md`](PLAN.md) §Status & tracking remains the
roadmap of record: loops, their gates, and their open follow-ups live there and nowhere else.
This file holds the **optimization work that is not yet scheduled into a loop** — items that
are real, that we can name a measurement for, and that would otherwise survive only as a
sentence buried in a decision record or a comment. An item graduates *out* of here the moment
it becomes a loop's exit criterion or a numbered follow-up; at that point PLAN.md owns it and
the row here is deleted rather than duplicated.

The standing rule the validation ledger runs on applies to everything below: **an entry that
cannot name what it would measure is not an optimization, it is a preference.** Each item
therefore says how we would know it worked, and several of them say plainly that we cannot
know yet.

Every item is an `### ⓝ … · **status**` row, the same convention every design doc's open
section uses, so `pnpm gate:issues` reads this file without a special case. The vocabulary is
defined once in [`issues.json`](issues.json).

---

## 0. The verdict everything else waits on

### ① On-device perf verdict — `perf-verdict-on-device` · **blocked**

The keystone. It decides which of the three rendering strategies in §1 gets built, and it
gates **Loop 4b, Loop 6b and Loop 7** (`docs/validation/ledger.json`). It is the oldest open
item in the project — deferred at the end of Loop 1 and carried through six loops — and the
reason it sat is now well understood: the old recipe was pair-over-USB, enable Web Inspector,
find the timeline, read a flame chart, and a check that expensive to run is a check that does
not get run.

That friction is gone. `make phone-perf` serves the probe build over the LAN and the phone
measures itself — three five-second segments driven with real fingers, no cable and no
DevTools:

| segment | what it is actually asking |
|---|---|
| `pan` | steady-state compositing of a mounted ~170 KB inline SVG |
| `pinch` | re-raster when zoom passes the layer's backing store |
| `highlight` | overlay churn on tap — an INP question, not an fps one |

The probe (`apps/web/src/perf/probe.ts`) is behind a build-time flag and never enters a
shipped bundle.

**To run it:** `make validate CHECK=perf-verdict-on-device` prints the full runbook.
**When the JSON lands:** `make record CHECK=perf-verdict-on-device RESULT='…'`, then do the
two things the ledger's `tunes` list names — replace the emulated frame budget in
`apps/web/perf/pan-zoom-trace.mjs` with the measured one, and settle §Loop 4b in PLAN.md.

**Owner: the user.** Nothing here can be done from this machine.

### ② The same measurement on real mid-tier Android · **blocked**

`pan-zoom-trace.mjs`'s baseline is emulated — about 8.3 ms/frame and, suspiciously, flat
under CPU throttle, which is the signature of a measurement that is not seeing the thing it
was written to see. Emulation cannot model the two risks that matter: the initial raster of a
170 KB inline SVG on a low-end GPU, and re-raster on zoom past the backing store.

Loop 4b's exit criterion is *first-page TTI < 2.5 s on mid-Android*. Nobody has held a
mid-Android. The probe removes the tooling dependency for the reader but not the hardware
dependency for the claim.

**Blocked on hardware** (an Android phone; `adb` optional now that the probe is self-serving).
Previously tracked as task #71.

---

## 1. Rendering strategy — three candidates, exactly one survives

The verdict picks one. The other two should die with it rather than linger as options, and
whichever wins gets written into `docs/decisions/` with the numbers that chose it.

**(a) Inline SVG everywhere — the status quo.** Every mounted page is a live DOM tree, which
is what makes per-ayah `role="button"` polygons, the tajweed skin's class swap, and the
highlighter's geometry possible at all. The cost is linear in mounted pages and paid in
raster, not in bytes.

**(b) `content-visibility` virtualization.** Keep inline SVG, let the browser skip layout and
paint for off-screen pages. Cheapest to try; the open question is whether `contain-intrinsic-size`
can be given honestly, since mushaf leaves are uniform enough that it probably can.

**(c) Raster-glyph fallback.** Ship pre-rendered raster for the page and keep only the polygon
overlay as DOM. Fastest to paint, and it costs the thing this app is built on — a raster page
cannot carry the skin, and the accessibility tree would have to be synthesised beside an image
rather than being the page. Genuinely a last resort, and worth naming as one so it is not
reached for casually.

---

## 2. Bounded mounting

### ③ The mounted set has no ceiling · **fixed**

`App.tsx:288` computes `mountedPages` as *the current page plus every vendored hop target of
the current selection*. With three pages vendored the set can never exceed three, so this has
never been wrong. After Loop 4b it is the selection's entire hop fan-out, and a densely
connected ayah can have a lot of it.

Loop 4b's own spec already says what the answer is — *fetch-on-demand, LRU ~6 pages, prefetch
hop targets and adjacent pages* — so this is not a new idea, it is a note that the current
code is the un-bounded special case and the bound is not written yet. `PageStage.tsx:495`
already evicts everything outside `keep`, so the change is one policy function, not a rewrite.

**How we'd know:** a test that selects a high-degree ayah and asserts the mounted count stays
at the cap. Cheap, and it fails today for the right reason (there is no cap).

**Closed by [`PageStage.budget.test.tsx`](../apps/web/src/components/PageStage.budget.test.tsx)**
— *"holds no more than the cap however many hop targets a selection has"*, written as the
entry specified and verified by inducing the old behaviour: with the cap removed it reports
12 mounted where 6 are allowed. The policy is
[`retainPages`](../packages/core/src/mounted-set.ts) in L1, called from the stage's eviction
effect, and `MOUNTED_PAGE_CAP` is the one number the on-device verdict tunes.

**It turned out to be two rules, not one, and the entry only saw the first.** A ceiling alone
would have made the stage strictly worse at the thing it was already good at: the old effect
kept `mountedPages ∪ current` and nothing else, so the stage has never had a *cache* — only a
working set, torn down and rebuilt on every selection. Capping that set without adding recency
means a reader who turns forward and back pays two fetches for a page that was in the DOM a
second ago. So `retainPages` fills the slots the request does not use with pages already
mounted, newest first. Both halves have their own test and each fails without the other; the
recency one fails with *one* page mounted where three were expected.

The 6 is still a guess — Loop 4b's spec said "LRU ~6 pages" before anything was measured, and
this loop did not measure it either. What changed is that the guess is now a named constant in
one file with a test asserting the stage obeys it, instead of an absence.

### ④ The desktop spread mounts two leaves, not one · **fixed**

Above `1024×740` the app mounts both leaves of the spread — deliberately a *mount* and not a
`display: none`, because a hidden leaf still fetches its SVG and builds a `Highlighter`
(`docs/design/desktop.md`). Today at most one leaf is ever real, since no two vendored pages
are adjacent. After 4b every spread is two real leaves, so any cap from ③ is a cap on
**leaves**, and a desktop reader turning pages walks through them twice as fast as a phone
reader does.

Not a defect; a multiplier to apply once ③ has a number.

**Closed by [`mounted-set.test.ts`](../packages/core/src/mounted-set.test.ts)** — the
`spreadBudget` block, which asserts the two shares sum to `MOUNTED_PAGE_CAP` — and by
[`PageStage.budget.test.tsx`](../apps/web/src/components/PageStage.budget.test.tsx)'s *"obeys a
smaller budget than the cap"*, which is the other half: a split nothing honours is arithmetic,
not a budget. Verified by inducing the old behaviour — pinning the stage's eviction to
`MOUNTED_PAGE_CAP` instead of its `pageBudget` prop makes the second test report 6 mounted
where 2 are allowed.

The multiplier ③ was waiting on turned out to be exactly 2, and the remedy is to stop the cap
being per-leaf: `spreadBudget()` splits the one number into `{ reading: 4, facing: 2 }`, and
`App.tsx` hands each `PageStage` its share. So the book costs 6 leaves, not 12, and the
desktop reader and the phone reader hold the same amount of paper.

The split is uneven on purpose. Hop targets only ever arrive at the leaf the reader is on —
the facing leaf is asked for exactly one page, always — so its share is one page plus one slot
of recency, enough to make turning back a spread free, and everything else stays where the
hops land. Below the breakpoint there is no second leaf and the reading stage takes the whole
cap, which is why the phone number in ③ did not change.

### ⑭ The page bar drew one node per vendored page · **fixed**

③ and ④ are about the *pages* the DOM holds. This is the same shape one layer out, in a
control that holds no pages at all: `PageSlider` rendered its inventory as one `<span>` per
vendored page. At three pages that is three marks and a true picture. Loop 4b made it 604.

Two costs, and the second is the one that makes it a defect rather than an untidiness:

- **It stopped saying anything.** On a phone-width track, 604 marks are about half a pixel
  apart and two pixels wide, so they overlap into a solid rail. A picture of *which pages are
  here* became a second track — and it is drawn on the one surface whose entire argument is
  that it never claims more of the book than the build holds.
- **It was reconciled per value of a drag.** `setScrub` hangs off React's `onChange`, which
  on a range input is the `input` event — every value the thumb passes over. So 604 spans
  were diffed on each of them, in the one interaction that is a continuous drag, on the
  component whose commit-on-release design (`docs/design/desktop.md`, and the doc-block in
  `PageSlider.tsx`) exists precisely to avoid paying per value.

Nobody wrote this down before it shipped; it was found by sweeping the code for premises that
scarcity had made true. That is the generalisation worth keeping: **a picture whose node count
is the size of the corpus has only ever been tested on a small corpus.** ⑬ answers the same
question about bytes and gets a different answer, because bytes on disk are not reconciled 60
times a second.

**Closed by [`pages.test.ts`](../packages/core/src/pages.test.ts)** — the `pageRuns` block,
whose *"draws a complete edition as one bar, not as 604 of them"* row is the one that fails if
the per-page rendering returns — and by
[`PageSlider.test.tsx`](../apps/web/src/components/PageSlider.test.tsx)'s *"costs one node for
a complete edition, not 604"*, which asserts the same thing about the rendered DOM rather than
about the helper.

The fix is a new core export, `pageRuns(available)`: the inventory as contiguous **runs**
rather than as pages, so the node count follows the number of *gaps* — which is what the
reader is being shown — rather than the length of the book, which they can already see. A
complete edition is one node; the pre-4b inventory is three; a corpus with two holes is three.
It also decomposed two jobs that had been sharing one element: a run says *these pages are
here*, and a separate mark says *you are on this one*. They only looked like the same thing
while a single held page and a single-page run drew the identical 2 px tick.

---

## 3. Bytes

### ⑤ Bundle headroom, and who is going to spend it · **fixed**

**106.6 KB gz against the 150 KB budget** as of `3962fc3` — 43 KB of headroom. Loop 4b spends
none of it (pages are assets, not bundle), but Loop 6b's pack manager and manifest, and Loop
7's polish, both land in the bundle. `gate:budget` is the only thing that will notice, and it
notices at the cliff rather than on the slope.

Worth considering: have the gate print the delta against `main` rather than only the absolute,
so a PR that adds 9 KB is visible as *adding 9 KB* instead of as "still under budget".

**Closed by [`scripts/gate-budget.mjs`](../scripts/gate-budget.mjs)** and the committed
[`budget-baseline.json`](../scripts/budget-baseline.json) beside it. Every run now prints a
delta per chunk, and a move of more than **1 KB in either direction** fails until the baseline
is re-accepted with `make budget-update`.

**The delta is against a committed baseline, not against `main`.** The entry's phrasing was the
obvious design and it was rejected on where the number ends up. Building the merge base gives a
number in a CI log, which is a place nobody looks; the committed file gives

```diff
-    "assets/index.js": 100246,
+    "assets/index.js": 109458,
```

in the diff a reviewer is already reading. It also doubles the build in CI and cannot run on an
offline or detached checkout, neither of which the log-line version was buying anything for.
The cost is one `make budget-update` on the PRs that actually move bytes — the same trade the
golden images make, and the same warning printed with it: an accepted baseline is the gate
agreeing with you, which is worth nothing unless you looked.

Two decisions inside that are not obvious. **A tolerance rather than an exact match**, because
the chunk hash is not stable even where the bytes are — three builds of the app chunk, one in
CI and two here, came out `index-CywQJkCX.js`, `index-C_PRj0XG.js` and `index-M-HaqE5a.js`, all
97.9 KB gz. So the baseline is keyed on the name with the hash stripped, and the size is
compared with a kilobyte of room. And **a shrink fails too**, which reads as pedantry and is not: unrecorded
headroom is headroom the next change spends without anyone seeing it go, which is the original
complaint with the sign flipped.

Still 108.7 KB gz against 150. The entry's 106.6 KB at `3962fc3` has become 108.7 across the
nineteen merges since — 2.1 KB, or about 110 bytes a merge. That is the slope it was worried
about, and it is a gentle one; the value of measuring it was never the number, it was that
until now nobody could have told you whether it was gentle.

### ⑥ The vendored corpus is the largest thing we ship, and nothing watches it · **fixed**

A vendored page is **~47 KB gz** (measured: 48.6 / 42.6 / 48.5 KB for pages 7, 9, 19). At 604
pages that is roughly **28 MB gz** of mushaf — two orders of magnitude past the JS bundle,
and the actual weight of this application.

`gate:budget` watches JS. `gate:golden-size` watches committed baseline PNGs. Nothing watches
`public/assets/`, where `roots` is already 2.4 MB, `skins` 952 KB and `adj` 932 KB before a
single extra page lands. Loop 4b should not be the first time anyone measures this.

**Proposal:** a `gate:assets` in the same shape as the others — per-directory ceilings, printed
every build, failing on the cliff. It is the cheapest item on this page and the one most likely
to be regretted if skipped.

**Closed by [`scripts/gate-assets.mjs`](../scripts/gate-assets.mjs)**, which prints this on
every `make ci`:

```
   450.7 KB gz  147 files  roots/hafs-kfqc  (ceiling 768.0 KB)
   207.7 KB gz  115 files  skins/hafs-kfqc  (ceiling 384.0 KB)
    55.8 KB gz  114 files  adj/hafs-kfqc  (ceiling 128.0 KB)
   136.4 KB gz    3 files  pages/hafs-kfqc  (heaviest 47.4 KB 7.svg, mean 45.5 KB)
    26.8 MB gz  604 pages projected from that mean  (ceiling 32.0 MB)
     0.5 KB gz    3 pages  manifest.json  → 108.7 KB gz at 604 pages (ceiling 256.0 KB)
```

Two things the proposal above got slightly wrong, both worth recording. **First, a
per-directory ceiling is the wrong instrument for `pages/`** — it is the one kind that grows,
so a total ceiling would have to be raised by the very change it exists to watch, and raising
it is indistinguishable from noticing. The invariant that survives Loop 4b is *per-page* weight,
so that is what is gated, and the whole-mus'haf figure is **projected from today's mean** rather
than measured. Three vendored pages now say something about six hundred and four. The other
three kinds are complete — one shard per surah, one corpus-wide root index — so for them the
proposal's absolute ceiling is exactly right, and a breach there means the ETL started emitting
something new rather than that the book got longer.

**Second, the estimate in this entry was 15% high.** «~28 MB gz» came from averaging the three
measured pages by hand; the gate's mean is 45.5 KB, so the projection is 26.8 MB. The direction
of the argument is unchanged, which is the useful thing to notice about it: two orders of
magnitude past the bundle either way.

The gate also fails on an **unknown kind directory, a loose top-level file, or an edition
directory whose `EDITIONS` status is not `vendored`.** That is not tidiness. The defect being
closed is *bytes shipping that nothing weighs*, and a gate that quietly skips what it does not
recognise reintroduces it one directory at a time. It reads `public/assets` and the
`concordance.ts` **source** — never `dist/` — for the reason `gate-quran-meta.mjs` states: the
failure must land on the commit that causes it, and in CI's gate job nothing is built.

### ⑦ Both locales ship at first paint — deliberate, revisit at four · **answered**

`messages/catalogs.gen.ts` statically imports every locale, and says why: the chrome is a few
KB and must be on screen at first paint, offline, with nothing to wait on. That reasoning is
correct for two locales and does not obviously survive being multiplied — Urdu, Turkish,
Indonesian and French are all plausible, and the file's own doc comment advertises that adding
one is "a JSON catalog plus a row".

Not work today. The trigger to revisit is a **fourth** locale, and this entry exists so that
whoever adds it finds the decision rather than the consequence.

### ⑪ The manifest is one whole fetch, and it grows with the book · **fixed**

Weighing the corpus for ⑥ turned up the file that is not like the others. `manifest.json` holds
a polygon list per page and is fetched **entire**, at
[`assets.ts:16`](../apps/web/src/assets.ts), before the first page can be resolved — it is not
sharded, not lazy, and not skippable. Today it is 553 bytes gz, which is 184 bytes per page.
At 604 pages that is **~109 KB gz in front of first paint**, on a phone, offline-first, ahead of
the page SVG it exists to locate.

That is not fatal and it may well be acceptable: it is one request, it caches, and 109 KB gz is
under the JS budget. What makes it worth an entry is that nothing about the current design will
*tell* us — the manifest is the last remaining asset with no per-page fetch, so it converts the
whole book into a fixed cost paid on every cold start.

**How we'd know:** cold-cache time-to-first-page on the mid-tier Android of ①, with the manifest
at full size, against the same measurement with a per-page or per-juz shard. `gate:assets`
already prints the projection and fails past 256 KB gz, so the number is visible every build
rather than discovered during Loop 4b.

Not work today — three pages make it 553 bytes. The trigger is **Loop 4b**, which is also the
loop that would fix it, since sharding the manifest by juz is the same work as pinning a juz
offline (Loop 6b).

**Closed by [`manifest.test.ts`](../packages/core/src/manifest.test.ts)** and the shape it
tests — [`CompactManifest`](../packages/core/src/manifest.ts), the form the ETL now writes and
`loadManifest` expands. `gate:assets` keeps the number honest on every build.

**The projection was right and the remedy was wrong, which is the useful part.** 604 pages of
the old shape really is ~109 KB gz. But it is 109 KB of *restated arithmetic*: the corpus has
exactly one polygon per ayah, and every polygon's id is `verse-<absolute ayah>` — so `number`,
`surah`, `ayah`, `key` and `elementId` are all recoverable from a position in a 6236-long
array, and the only irreducible fact is which page each ayah sits on. The wire form is that
array plus a viewBox and its two overrides:

```
24,471 bytes raw · 1,333 bytes gz · the whole print
```

**1.3 KB.** Sharding a 1.3 KB file by juz would add thirty requests to save nothing, so the
entry is closed by deletion of the problem rather than by the fix it proposed — and Loop 6b's
pin-a-juz work loses the "same work as" argument along with it. What it does instead is inherit
a *proof*: `compactManifest` **refuses** a corpus where an ayah spans two pages or an id is not
its own verse, and `extract-pages.mjs` re-derives the manifest from the committed SVGs on every
CI run. The compression is not a trick; it is those two invariants written down.

### ⑬ The corpus is 92 MB of outlines and 47% of it repeats · **answered**

Loop 4b put **604 page SVGs, 92 MB on disk** into the tree, and the obvious question on the
commit is whether they should be stored some other way — generated at build time, deduplicated,
or pushed out to LFS. Measured before answering, so nobody re-derives it:

| | |
|---|---|
| One page (p50) | 157,734 B raw · 45,971 gz · **37,117 brotli** |
| Of that, path `d` data | 155,502 B — **98.6%** |
| Largest single `<path>` | `d` of 138,630 B — the page's entire scripture, one element |
| Elements per page | 28 paths; **zero** `use`, `defs`, `symbol` or `text` |
| Exact-shape reuse, 51-page sample | 70,706 subpaths → 37,380 unique — **1.9×, 47.1% repeats** |
| Whole corpus, git-packed | 92 MB → **28 MB** |

Three readings. **The file is not a document, it is a photograph of one** — the print's glyphs
arrive as flattened outlines with no font, no shaping and no reusable symbol, which is exactly
why svgo cannot get it below ~46 KB gz and why there is no smaller *faithful* form lying around
unused. **Nothing here is on the critical path**: pages are fetched one at a time on demand,
brotli, ~37 KB each — the corpus is a repository cost, not a reader's cost, and the TTI that
matters went *down* this loop. **And the repeats are real but not free**: every ligature in the
book is drawn from a small alphabet, so an idealised glyph sprite (`<defs>` + `<use>`, one
outline per distinct shape) is the obvious win — but 1.9× is the *ceiling measured on the bytes
we actually have*, not the ceiling in principle, because svgo rounds coordinates after they have
been placed, so the same ligature at two different x-offsets is two different strings. Recovering
the true reuse means re-deriving glyph identity from unrounded geometry, i.e. re-running the
outline extraction ourselves — a second ETL that owns the typography, against an upstream we
currently only *verify*.

Which is the case against doing it today, in one line: **we would be trading a pin we can prove
for a pipeline we would have to trust.** `vendor-pages.mjs` reproduces the upstream bytes
byte-for-byte through a pinned svgo, `quran-svg.pin.json` carries three SHA-256s per page, and
`gate:pages` re-hashes all 604 offline on every run. That is the strongest guarantee in the repo
about the correctness of scripture on screen. A sprite build sits *downstream* of it, so exactness
would have to be re-established against a rendered image rather than a hash — and the day a
rounding change silently thickens one letter, the gate that catches it is the one we deleted.

**Git LFS is the wrong tool for the same reason, plus a worse one.** LFS stores blobs
uncompressed and outside the pack, so 92 MB stays 92 MB where packed git already made it 28,
and it converts a clone from *works offline, anywhere, forever* into a clone that needs a
working LFS endpoint. This project's whole claim is that it survives without a network.

Not work today. **The trigger is a second corpus.** One print packs to 28 MB and nobody notices;
what changes the arithmetic is adopting a *second* set of 604 pages — the ligature-based corpus
of PLAN follow-up 13 (needed for word granularity, external task #65), a second riwāyah, or a
second layout version — because that is the point where the sprite stops being a compression
trick and starts being the thing that lets two prints share one glyph table. Two concrete
numbers to reach for instead of a feeling: **packed history past ~100 MB**, or a cold `git clone`
past ~2 minutes on the connection someone actually contributes from. Until one of those, the
92 MB is the price of being able to prove what we ship.

### ⑮ Pinning a juz writes every file twice · **fixed**

Found while writing the pack e2e (6b-D), which is the only place it is visible: the assertion
"page 15 is now in `hifth-pack-v1` and nowhere else" came back with `hifth-pages` in the list
too.

`pinPack` ([`packs.ts`](../apps/web/src/packs.ts)) fetches each URL with an ordinary `fetch`
from the page. The service worker sees an ordinary page request and its `hifth-pages`
CacheFirst route stores the response as well, so a 21-page juz lands twice. Two costs, both
measured in the direction that matters on a phone:

- **The bytes are paid twice** — juz 1's ~3.1 MB becomes ~6.2 MB until the LRU works the
  duplicates back out. The reader was shown one number in the offer.
- **It evicts the reader's own trail.** `hifth-pages` is capped at 32 entries (performance.md ③'s
  neighbour, and the reason `PACK_CACHE` exists at all). Pinning a juz pushes 21 of those 32
  out — so the act of *keeping* a juz for later throws away most of what the reader was
  reading last week.

Not a correctness bug, and that is worth stating plainly: `packedFetch` reads the pack first,
so nothing serves stale or missing bytes, and every 6b test passes with or without this. It is
waste plus a surprise, and the surprise is the part that could reach a reader.

Two candidate fixes, neither obviously right, which is why this is an entry and not a patch.
Pin through `fetch(url, { cache: "reload" })` and have the SW's route decline requests it can
see are a pin — a header or a URL marker, both of which put pack knowledge into the worker.
Or let the double-write stand and have `unpinPack` sweep the runtime caches too, which is
narrower but only cleans up after the fact. **The trigger is a second pinned juz**: one juz of
duplicate is 3.1 MB and annoying, but a reader who pins three has spent ~9 MB on copies and
has no browsing cache left at all.

**A third candidate was measured and does not exist — 2026-08-04.** The attractive one, the
one that needs neither pack knowledge in the worker nor a sweep afterwards, is to write with
`cache.add(url)` instead of `fetch` + `cache.put`: the Cache API does its own fetching, so it
might plausibly not be the page's request at all. It is. Probed against the built app with the
worker in control — clear both caches, `caches.open("probe").add(url)`, then ask every cache
who holds it — and the answer is `["probe-add", "hifth-pages"]`, the same pair an ordinary
`fetch` produces. A page-initiated `cache.add` is routed through the service worker like
anything else.

Recorded so it is not re-run, and because it settles the shape of the entry rather than just
one attempt: **from a controlled page there is no fetch the worker cannot see.** Every fix
therefore either tells the worker something (candidate 1) or cleans up behind it (candidate 2),
and the choice between those two is a design question, not a search for a third door.

Tested around, deliberately: `dropOutsidePack` in `e2e/offline.spec.ts` deletes the outside
copy before the offline assertion, so the pack has to answer. That helper is where this entry
will be found by whoever fixes it — and the assertion just above it now names both caches
exactly, so the day the double-write stops the suite says so instead of quietly passing.

**Fixed — candidate 1, and candidate 2 was never a fix.** `pinPack` sends `X-Hifth-Pin` and
both `runtimeCaching` routes decline anything carrying it. The design work is written up in
[`decisions/pin-marker.md`](decisions/pin-marker.md); the three measurements that decided it:

- **Sweeping afterwards cannot work.** `ExpirationPlugin` evicts at *write* time
  (`cacheDidUpdate` → `expireEntries`), so the trail is gone before any sweep can run. Probed
  against the live worker: clear `hifth-pages`, read 32 pages → 31 entries; fetch 21 pages as a
  pin → **11 of the 31 survive**; delete all 21 duplicates → still **11**. The evicted do not
  come back. That retires candidate 2 on a number rather than on taste.
- **No fetch option avoids the store**, extending this entry's own finding: `{}`,
  `cache:"reload"`, `no-store`, `no-cache` and a marked fetch all land in `hifth-pages` under
  today's worker. The route change is the whole fix; the marker is only how the route
  recognises it. A request no route matches is not stored at all (`/_headers` → zero caches),
  which is the mechanism the fix rests on.
- **The marker survives into the worker.** Wrapping `Cache.prototype.put` inside the running
  worker: an ordinary read files `{cache:"default", pin:null}`, a marked one
  `{cache:"reload", pin:"1"}`. The request workbox files is the one the matcher was handed, so
  what is visible at the write is visible at the match.

The stated cost — pack knowledge in the worker — was mispriced. The worker gains one bit of
*static provenance*, and never learns `PACK_CACHE`'s name, which URLs a pack holds, or that a
register exists; `planPack` can change shape forever without `sw.js` moving. `unpinPack` is
untouched: a pin now writes nothing outside its own cache, so there is nothing to sweep.

`dropOutsidePack` survives, re-scoped — the app opens *inside* juz 1, so the reader's own
trail legitimately holds part of the juz being pinned, and that copy is still what would let
the offline assertion pass without a pack. The assertion above it is now `[PACK_CACHE]` alone,
and a new test, *keeping a juz does not spend the reader's browsing cache*, asserts the harm
directly: the `hifth-pages` key set is identical across a pin. Negative control run and
reverted — with the clauses stripped, exactly those two go red.

One thing this does not cover: whether WebKit and Gecko surface a custom header on
`FetchEvent.request`. The suite is Chromium-only by construction, and the failure mode if one
does not is exactly the old behaviour — a duplicate, not a broken pack. It belongs on the
iPhone, in the `offline-survival-8-day` runbook.

### ⑱ The library that draws every component is the biggest single part of the start-up script · **fixed**

**What it cost.** React's page-drawing library was about 42 KB of the start-up script
(measured 2026-09-27, the table in the optimizing-performance skill's trims list). Preact's
compatibility layer does the same job in a few kilobytes.

**What changed (2026-10-03).** The build now hands every component Preact instead of React.
The components themselves did not change: they still say "react", and the build points that
name at Preact. Measured on this Mac, five Lighthouse runs each on a simulated mid-range
Android phone, main against the branch the same way:

| | before (main) | after |
| --- | --- | --- |
| start-up script, compressed | 132.4 KB | 96.4 KB |
| everything the size check counts | 172.7 KB | 137.7 KB |
| time until the page answers a tap (median) | 2554 ms | 1956 ms |
| Lighthouse performance score | 0.96 | 0.99 |
| first paint | 1803 ms | 1578 ms |

That is about 600 ms sooner to answer a tap, four steps of the 150 ms the keep rule asked
for. It also put the app back under its own 2.5 s limit, which main had quietly drifted past.

**What it took.** Two things React did for free had to be put back by hand, and the full
browser suite is what found both:

- React finishes what a tap or a key set off before the next one arrives; Preact waits for
  the next frame. So a sheet opened by a key did not yet have focus when the next key came,
  and seven tests went red. A small file now gives Preact React's timing after input and
  keeps its own after anything else, with a unit test that fails without it.
- Two Escape handlers on the window ran in the order they happened to be added, and under
  Preact that order flipped. The word-run one now listens on the way down, so it runs first
  by design. It was failing 3 runs in 16 on the iPhone; it passed 224 of 224 after.

The tests' own helper changed with it, from React's testing library to Preact's, and four
unit tests needed small fixes for how Preact's helper names a slider release. All of it,
with the evidence, is in [the Preact swap write-up](issues/preact-swap.md); a browser test
checks that the start-up script carries Preact and not React, so the swap cannot quietly
revert.

### ⑲ The app is 0.7 KB under its size limit, and three features are about to add code · **fixed**

**Where it stood (2026-11-10).** 199.3 KB of the 200 KB limit was used. The trims still on
the list only move code between files, so they do not lower the total. The start-up
measurement before this one was taken with other things running and was too noisy to justify
raising the limit.

**What answered it (2026-11-10, night).** Start-up was measured again with nothing else running
on the laptop: 2306 ms as built, 2450 ms with 25 KB added, 2451 ms with 50 KB added and
2746 ms with 100 KB added, against the 2500 ms goal. 25 KB fits cleanly; 50 KB fits by only
49 ms. The limit went from 200 KB to 210 KB, under half of the room that held cleanly, which
leaves 10.7 KB for the three features. The numbers are written at the top of the trims list
and in the limit's history, both in the optimizing-performance skill, and a test now fails if
the limit moves without a line of history beside it.

**What it leaves.** Start-up as built has crept from 2138 ms a month ago to 2306 ms. The next
time the limit is reached, a trim or a faster start comes first, not another raise. Finding
what slowed it is item ⑳.

---

### ⑳ Start-up got about 150 ms slower in a month. What did it? · **fixed**

**The answer (2026-11-11).** Features did, by adding about 22 KB to what a reader downloads
before the first page can be used. Nothing that runs at start-up got slower. The full account,
with every run, is in [issues/startup-slowed-in-a-month.md](issues/startup-slowed-in-a-month.md).

- **Start-up time goes up in steps, not smoothly.** On the modelled slow phone it reads about
  2140 ms, then about 2290, then about 2440, each step being one more trip to the server. The
  build of 2026-10-11 stayed at 2140 with 10 KB of padding added and jumped to 2290 with 15.
- **Today's build is one step up.** It downloads 170 KB at start-up where the October build
  downloaded 148, so it sits about 10 KB past that step. The October build with 25 KB of
  padding read 2287 ms; today's reads 2294.
- **No single change did it.** Twenty-two merges changed the size, none adding more than
  1.6 KB to the main script. In all it grew 16.4 KB, the English words 3.9 and the style
  sheet 1.7.
- **It is the whole start-up download that counts.** Padding the style sheet instead of the
  main script crossed the same step.
- **No extra work.** Measured side by side today, the two builds spend the same time running
  script at start-up (about 100 ms on the modelled phone) and neither has a long pause.
- **The earlier note here was wrong twice.** It said the app grew about 10 KB (it was 22), and
  so concluded that something at start-up had got slower.
- **One reading of five can mislead.** The October build reads either 2140 or 2550 on the same
  code, depending on whether the first page's drawing lands before or after its image is asked
  for, a few thousandths of a second either way. Its middle of five was 2138 in October and
  2553 today. Compare the lower group, not the middle.

**What now notices the next creep.** The size check has a second limit: the start-up download
(main script, English words, style sheet) may not pass 185 KB. Today's build with 20 KB of
padding still read 2292 ms, so the next step up is past 190. A limit on size was chosen over
comparing two times, because a time flips between groups and a size does not.

**What it leaves.** Getting back to about 2140 ms is item ㉑.

---

### ㉑ Moving about 12 KB out of start-up would make the app usable 150 ms sooner · **fixed**

**Fixed (2026-11-14): 159.7 KB, about 2107 ms.** Moved out of start-up:
- the laptop's page-edge strips and pen homes, into a file a phone never asks for;
- the highlight menu and the moved-address card, which now load when they are first shown;
- the commentary's styles, which the public build shipped though it shows no commentary.

Measured beside the old build, 7 rounds each: the new build read 2105 to 2111 ms in 6 of 7
rounds, and the old one 2255 to 2259 in 6 of 7. The start-up limit is now 161 KB, between this
build and 162.6 KB, the size that still read the slower step. A test refuses 163 KB. A part
whose file fails to load now shows nothing in its place instead of blanking the app. Details are
in the trims list's "Trimmed 2026-11-14" entry.

**Where it stands (2026-11-11).** The start-up download is 171 KB and the step down is near
160 KB (somewhere between 158 and 160). So about 12 KB has to load later, not at start-up, and
then stay out. The two candidates already on the trims list are the page-edge strips for the
laptop (about 3 KB, which a phone never uses) and the zoom and edge-turn parts of the page
stage (part of 15 KB). They do not lower the total the size cap counts, which is why they were
passed over; they do lower start-up, which is what this item is about.

**2026-11-13: 163.0 KB.** Switching the minifier to terser (item ㉒) took 9.7 KB off start-up
with no code moved. About 3 to 5 KB more is left to reach the step; the page-edge strips alone
may be enough. Measure start-up again before taking one.

**Why it matters.** A hafiz opening the app on a slow connection waits 2.3 seconds where it
was 2.1. The goal is 2.5, so this is margin, not a broken promise.

**What to do.** Take the trims one at a time with the checklist in the optimizing-performance
skill. After each, measure this build beside the last with the compare mode of the start-up
script. When the reading drops to about 2140, lower the start-up limit to just above the new
size so it cannot drift back.

**Done when:** start-up reads about 2140 ms in the lower group of five, and the start-up limit
sits just above the new size.

### ㉒ Is there room left under the size limit for the next feature? · **fixed**

**Fixed (2026-11-13): 195.9 KB, 14 KB of room.** Deleting unused code freed 0.8 KB. Shrinking
the scripts with terser instead of Vite's default freed 13.6 KB with no code changed, and cut
the start-up download from 172.7 to 163.0 KB, most of the way to item ㉑'s step. The recorded
size is the test: a build that went back to the old minifier comes out 13.6 KB bigger, and the
size check refuses it. Details are in the trims list's "Trimmed 2026-11-13 (2)" entry.

**Where it stood (2026-11-13).** After the hifth.app front-page work merged, the app was 209.6
KB against its 210 KB limit: 0.4 KB of room. The next feature of any size could not go in.

**Why it matters.** Every redesign the owner asks for (a look for the calendar, the share menu,
the mistake question) adds a little. With no room, each one waits on a trim first.

**What to do.** Free 3 to 4 KB with nothing a reader sees changed: first delete what no code
reaches any more (unused messages, unused code), then look at whether the gesture library can
ship only the gestures the app uses. Shorter setting explanations, or counting only one
language toward the limit, change what a reader sees or what the check measures, so they are
offered to the owner, not done.

**Done when:** the size check shows at least 3 KB of room, the baseline is recorded, and the
trims list has a dated entry saying what was taken.

### ㉓ The size limit is full again, and the launch still has code to add · **fixed**

**Fixed 2026-11-16 (night), by measuring again.** Start-up came out at 2111 ms as built, and still
2408 ms with 50 KB added, so the limit went up by the skill's rule from 210 to 220 KB. The new
layout on the page bar took 1 KB of it, which leaves about 9 KB for the three launch items below.
The numbers are in the cap history in the optimizing-performance skill and in the trims list. The
start-up download's own limit stays at 161 KB.

**Where it stands (2026-11-16).** The error card and "Report a problem" took the app to 210.0 KB
against its 210 KB limit: no room. Moving parts out of start-up kept the first download under its
own limit (159.8 of 161 KB), but moving code between files never lowers the total.

**Why it matters.** Three launch items still add code to the web app: the app's own log, the
remote off-switch and the new-version prompt. None of them can land until there is room.

**What to do.** One of two ways, or both:
- **A trim that makes the app smaller overall**, with nothing a reader sees changed (the
  checklist in the optimizing-performance skill).
- **Measure start-up again, with nothing else running on the laptop.** The 2026-11-10 entry in
  the trims list allowed the next raise after "a trim or a faster start first", and start-up has
  since dropped from about 2257 to about 2107 ms. If the sweep still meets the 2.5 s goal with
  room to spare, the limit can go up by the skill's rule.

**Done when:** the size check shows at least 3 KB of room, and the trims list says which way it
was found.

### ㉔ The first download is full: the next thing a reader sees at start-up cannot go in · **fixed**

**Fixed 2026-11-17.** The first download is 159.4 KB, 1.6 KB of room. Three moves, nothing a
reader sees changed: what the share sheet holds now loads the first time it opens (its button
stays), the tajweed colour key loads the first time it opens (its switch stays), and a build
setting that had folded the update watcher back into start-up was lowered. The trims list has the
dated entry. The browser test of slow first loads now also opens the colour key while its file is
held back.

**Where it stood (2026-11-17, before).** The app as a whole has about 7 KB of room, but what a reader
downloads before the first page can be used is at 161.0 KB of its own 161 KB limit. The app's log
(launch item 19) took it over by a few bytes once the other launch work was merged; the step names
it keeps were moved into the report, which loads later, and that was just enough.

**Why it matters.** Anything that has to work before the first page (a change to the page stage,
the address handling, the first-run screens) now fails the size check, however small. Each time,
someone has to find bytes in a hurry, as happened here.

**What to do.** Take the next trim that moves start-up code to a file that loads later, with the
checklist in the optimizing-performance skill: the candidates already named there first. Measure
start-up side by side before and after.

**Done when:** the first download has at least 1.5 KB of room, and the trims list has a dated
entry saying what moved.

---

---

### ㉕ Larger text would push the app 0.8 KB past its size limit · **fixed**

Split out of the launch page's larger-text item (㊾) on 2026-11-19. Building in the larger-text switch adds about 1.0 KB, taking the app from 219.8 to 220.8 KB against a limit of 220. Three trims were measured and ruled out on 2026-11-20: the gesture library already ships only drag and pinch; the React stand-in is needed; and rewriting the 170 short word helpers as a table saves about 0.3 KB, because compression already folds the repetition.

*Fixed (2026-11-20):* a fresh start-up timing run gave 2106 ms as built and 2406 ms with 50 KB added, still under the 2.5 s goal, so there is about 50 KB of room. The limit went from 220 to 225 KB, a tenth of that room, and the larger-text build now passes the size check with 4.2 KB spare. The size check fails the push if the app ever passes 225 KB. The cap's history is in the speed guide (the optimizing-performance skill).

### ㉖ The first download had too little room, and small fixes were spending it · **fixed**

*Fixed (2026-12-29), by measuring, not trimming.* Only two parts could still load later without
loading at first paint (the jump picker and the listening options, under 1 KB together; the share
sheet and the look-alike chips' popover are always drawn and run before they show nothing), so no
trim was worth a pass. The start-up timing on the phone the checks pin gave 2106 ms as built, 2256 with 25 KB added and
2407 with 50 KB, the same as 2026-11-20 to within 1 ms (a build overlapped this run, so the match is
what vouches for it). So the whole app's limit went from 225 to 230 KB, a tenth of that room. A
second run, alone, added filler to the main script in small steps to find the first download's
150 ms step. In compressed sizes: every run was fast up to a first download of 163.4 KB (2104 to
2110 ms), 164.5 KB was mixed (2137), and 166.7 KB was on the slow step (2255). So the step is
between 163.4 and 164.5 KB. It is not a fixed point on the three files the limit adds up: on
2026-11-14 a build of 162.6 KB, split differently between the files, read slow. That limit went
from 161 to 162 KB, 1.4 KB under the last all-fast point. Room after the upright corner fix and the
tap-square fix (0.2 KB): 2.0 KB on the first download, 8.1 KB on the whole app. After merging
main's library and teacher work the same day: 1.2 KB and 6.0 KB (160.8 and 224.0 KB). The cheapest look
the speed guide lists, the build settings, was not tried this time. Both runs are in
`docs/performance/sweep.json`, drawn on the bundle report.


**Measured again 2026-12-28:** the Real page turn style, the page-count setting and the heading on
the uncovered page added 2.1 KB, recorded with `make budget-update` when the size check refused the
push. The first download is now 159.8 KB of 161 (1.2 KB of room), the whole app 221.7 KB of 225
(3.3 KB). Those features went in without the trim this item asks for first, so the trim, or a new
start-up timing, comes before the next feature that adds code.

Measured 2026-12-22, after the kept-juz fix took another 0.5 KB: the first download is 159.0 KB against its 161 KB limit, the tighter of the two, and the whole app is 220.1 KB against 225. Nothing is failing. The last 1.1 KB went on several small fixes (the data-file fix, new sentences in the Account section, the copy question), each too small to notice alone; the size check stopped the push only when they added up. A feature that adds more than 2.0 KB to the first download, or 4.9 KB anywhere, would be refused.

To answer it: before the next feature that adds code, either take the next trim on the speed guide's list, or run the start-up timing again and raise the limit only if it shows room (the rule in the optimizing-performance skill). Not started: no feature is waiting on it today. Backlog row `size-limit-5-kb-of-room`.

## 4. Prefetch

### ⑧ Shards prefetch by mounted page, not by hop target · **fixed**

`App.tsx:301` prefetches adjacency shards for every surah *visible on a mounted page*, so the
rail is ready the instant an ayah is tapped. That is the right eager step for the tap, and it
is the wrong one for the hop: a mutashabihat edge very often points into a different surah, so
the shard for the place the reader is about to go is exactly the one not prefetched.

Loop 7 names this as "perf pass (shard prefetch on selection)". The comment at `App.tsx:299`
already says 4b widens it. Recording it here so the widening is a task rather than a comment.

**How we'd know:** time from hop-chip tap to rail-populated, with a cold shard cache.

**Closed by `apps/web/e2e/hop.spec.ts`** — *"the shard for where the rail can send you is
fetched before you go"*. A second effect walks the selection's `hopsForKey` and `rangeHops`
and calls `ensureShard` on each target's surah, beside the page-keyed loop rather than
replacing it: the two sets are different and both are wanted.

The comment that deferred this to 4b was wrong about *when*, not about *what*. Nothing here
needed a streamed corpus — the hop list is already computed for the rail, so the widening
costs the walk and nothing else. It was deferred because the prefetch was read as a
page-mounting concern, which is the frame the bug lives in.

Targets on unvendored pages are prefetched too, which is the one judgement call in it.
`canHop` disables those chips today, so the shard buys nothing a reader can see this loop;
what it buys is a truthful count on the far side the day 4b vendors the page, and filtering
by `resolver` here would push the inventory's shape into a cache decision that should not
know about it.

**The measurement in *How we'd know* was not taken, and the test is not it.** A timing
assertion against a cold cache is flaky by construction in a suite that runs three projects
on one machine, so the row asserts the *cause* instead: with no chip opened and no hop taken,
2:120's rail offers 13:37 and surah 13's shard has already been requested. It also asserts
`< 5` shards — a rule that fetched all 114 would satisfy the first claim while being the same
bug pointing the other way.

---

## 5. Measurement gaps

### ⑨ TTI on mid-Android is an exit criterion with no instrument · **fixed**

Lighthouse CI gates ≥90 on a desktop runner. Loop 4b's exit says *< 2.5 s on mid-Android*.
These are not the same claim, and the second one currently has nothing behind it. Either the
criterion acquires an instrument (a throttled Lighthouse profile chosen to stand in for the
class of device) or it should be restated as something CI can actually assert. An exit
criterion nothing evaluates is the interface-papering-over-a-gap failure this project has
already paid for twice.

**Closed by the `interactive` assertion in [`.lighthouserc.json`](../.lighthouserc.json)**,
which fails CI at a median TTI above 2500 ms.

**The instrument was already running, and that is the part this entry got wrong.** The entry
reads as though Lighthouse were profiling a desktop, and half of that is true — the *runner*
is desktop-class hardware. But the *emulation* has been mid-Android the whole time, because
that is Lighthouse's default and nobody had looked: a Moto G Power (2022) at 412×823, Slow 4G,
**4× CPU slowdown**. It has been reporting TTI on every push since Loop 6a. It was reporting
**2.27 s**.

So the gap was never the profile. It was that **nothing read the number**, and the four
category assertions structurally could not: in Lighthouse 12 the TTI audit carries **weight 0**
and sits in the `hidden` group. A build can score a perfect 100 on performance with a TTI of
any size. `≥90` was never making the claim we were reading into it — which is the same failure
the entry names, one layer further in than the entry looked.

Two things were needed, then, and neither was a new harness:

- **Assert it.** `"interactive": ["error", { "maxNumericValue": 2500, "aggregationMethod": "median" }]`.
- **Pin the device.** The profile is now written out in the config rather than inherited, with
  every number copied from a report. Inherited, a Lighthouse upgrade that retunes its default
  preset would silently change *which phone* the criterion is about — a criterion whose device
  can move underneath it is the same shape of gap as one with no instrument at all.

**What measuring it turned up.** Fifteen runs across two machines whose `benchmarkIndex` spans
2142 to 3403 (this laptop and `ubuntu-latest`) landed inside **2266–2437 ms**, one cold CI run
at 2794 aside. Lantern's simulation is far more host-independent than the hardware under it,
which is what makes an emulated number worth asserting at all.

It does not scatter, though — it **steps**. Nine consecutive runs of one unchanged build came
out bimodal: three at 2279–2284, six at 2429–2437, nothing in between. The gap is 150 ms, which
is `rttMs` to the millisecond. The LCP resource simply lands one simulated round trip later in
some runs. `numberOfRuns` went 3 → 5 for that reason and not out of a general taste for more
samples: a median has to come from enough runs that one step plus one cold start cannot carry it.

And **TTI was identical to LCP in all nine**, because total blocking time is 0. Nothing on this
path is compute-bound. Whatever eventually moves this number will be a network waterfall — a
resource added in front of the largest paint — not a script that got slower. That is worth
knowing before the first red.

**Half of that stopped being true in Loop 4b, and the half that broke is the half that read
like a law.** TTI is still identical to LCP, so the conclusion survives; the *reason* given for
it does not. Blocking time is no longer 0 — `expandManifest` rebuilds 6236 entries at load and
costs a median 85 ms of TBT, which is the first compute this path has ever carried. "Nothing
here is compute-bound" was an observation about a build with three pages in its manifest, and
it was written in the voice of a property of the architecture. The step it describes also
vanished: five post-corpus runs span six milliseconds where nine pre-corpus runs straddled a
150 ms round trip. Numbers in ⑫.

The reading is in ⑫, because it is not good news and it is not this entry's subject.

### ⑫ The exit criterion has 71 ms of margin, on three pages · **fixed**

⑨ gave *< 2.5 s TTI on mid-Android* an instrument. The instrument says the app passes, and by
how much: the worst honest median measured is **2429 ms against 2500** — 71 ms, or **half a
simulated round trip**. The best is 2281. Both are passes; one of them is a pass that a single
extra request in front of the largest paint would end.

This is on **three vendored pages**. Loop 4b vendors the other 601, and ⑪ adds ~109 KB gz of
manifest fetched whole before the first page can resolve. Neither is on the critical path
today, and the point of writing this down now is that "not on the critical path" is a claim
with an expiry date and no alarm on it.

**One of those two threats did not arrive.** ⑪'s ~109 KB was the old `AssetManifest` shape
projected to 604 pages; Loop 4b ships the compact wire form instead, and the manifest in front
of the first paint is **1,333 bytes gzipped for the whole print** — smaller than the
three-page file this margin was measured against. So the fetch ahead of LCP did not grow. The
604 pages did, and they are fetched one at a time on demand, which is the thing left to
re-measure.

What would answer it: the numbers already collected are the *pre-4b* baseline, so the work is
to look again immediately after the corpus lands rather than at the end of the loop — the
criterion is a Loop 4b exit, and discovering a breach at the exit is discovering it too late to
choose differently. If it does breach, the lever is the waterfall in front of LCP (TBT is 0, so
there is nothing to make faster, only things to stop fetching first), and the honest fallback
is to restate the criterion against real hardware — which is ② — rather than against Lantern.

Not blocked: the measurement is repeatable today with `make lighthouse`. It is `confirmed`
rather than `risk`-flavoured guesswork because the 71 ms is measured, from fifteen runs, and
recorded above.

**The margin is host-dependent, and the two CI runs since say so.** 71 ms is the worst case and
it belongs to *this laptop*, whose runs are bimodal; CI has now produced ten samples across two
pushes and every warm one landed in the lower mode:

```
PR #50   2278  2279  2281  2281   ·  2768 (TBT 344)      median 2281   219 ms of margin
main     2273  2274  2276  2277   ·  2806 (TBT 318)      median 2276   224 ms of margin
```

Two things to take from that and one not to. The cold run is real and it is *why*
`aggregationMethod` is `median` — it appeared once in each set, both times on the runner with
the lowest `benchmarkIndex`, and both times it is the only sample in either set with a non-zero
blocking time. And the honest margin on the machine that actually gates merges is closer to
**220 ms than to 71**. What not to take from it is comfort: 220 ms is still under a tenth of the
budget, both numbers are for three pages, and neither says anything about the run after 4b. The
worst figure stays in this entry's title deliberately, because the entry exists to be read
before the corpus lands rather than after.

**The post-corpus reading, taken the hour the corpus landed** (2026-08-03, `make lighthouse`,
604 pages vendored, same laptop as the 71 ms worst case). Five runs:

```
TTI   2268  2264  2262  2264  2265      median 2264      236 ms of margin
TBT    100    85   100    84    84      median   85      was 0
LCP  identical to TTI in all five
```

The margin did not shrink. It **widened**, on the machine that produced the worst number in
this entry's title, from 71 ms to 236 — and the bimodality widened out of existence with it:
nine runs of the pre-4b build stepped between 2279–2284 and 2429–2437 with nothing in between,
and these five span **six milliseconds**. That step was one simulated round trip (`rttMs` 150,
to the millisecond), which is what a resource landing in the next RTT window looks like; the
manifest ahead of the first paint went from a three-page `AssetManifest` to 1,333 bytes gz, and
it stopped straddling the boundary. So the compact wire form did not merely avoid ⑪'s 109 KB —
it took a request off the edge of a round trip that the old one sat on.

Two things not to take from that. **TBT went from 0 to 85 ms**, which is `expandManifest`
rebuilding 6236 entries at load, and it is the first compute this path has ever had; the
statement above and in ⑨ that "nothing here is compute-bound" is now false, and the next thing
that moves TTI could be a script after all. And this is still Lantern on a laptop — ② is still
the real-hardware check and is still blocked on hardware. What *is* settled is the question
this entry was opened to ask: the 604 pages did not cost the exit criterion anything, because
they are fetched one at a time on demand and never in front of the largest paint.

Closed by `.lighthouserc.json`'s `interactive` assertion — median of five, 2500 ms, which has
gated every push since ⑨ and now has the post-corpus distribution written beside it.

### ⑩ The CI frame budget is a number from an emulator · **blocked**

`pan-zoom-trace.mjs` asserts against 16.7 ms with an emulated ~8.3 ms baseline. Item ① replaces
that number with a measured one — listed separately because it is the *only* part of ① that is
mechanical, and it must not be forgotten once the interesting part (the strategy decision) is
settled.

---

## 6. Delivery

### ⑯ The site answers on plain `http`, so the offline app silently isn't one · **blocked**

Measured 2026-08-06 against the deployed site:

```
curl -I http://blog.bytesofpurpose.com/hifth/   → 200, text/html, served
curl -D - https://blog.bytesofpurpose.com/hifth/ → no Strict-Transport-Security
```

Not a redirect — a **200**. An `http://` arrival is served the whole app in cleartext,
and there is no HSTS header to stop the next visit doing the same.

The security half is ordinary and needs no argument here. The half that belongs in *this*
file is that it quietly deletes the feature three loops were spent on: **a service worker
needs a secure context.** In an insecure one `navigator.serviceWorker` is `undefined`, so
[`pwa.ts:270`](../apps/web/src/pwa.ts)'s `if (!("serviceWorker" in navigator)) return`
takes the early exit and says nothing — by design, because that same branch is how the
app tolerates a browser without service workers at all. The reader gets a mushaf that
paints, scrolls, hops and looks entirely correct, and has **no precache, no pinned juz
and no offline**, with nothing on screen distinguishing it from the version that does.
Loop 6b's whole promise is absent and unfalsifiable from the inside.

This is also why it cannot be gated from here. Every offline check we own —
`e2e/offline.spec.ts`, the eviction rows, `make source-offer` — runs against
`localhost`, which browsers treat as secure **regardless of scheme**, so the entire
suite is green on a configuration that would fail in the field. It is a blind spot of
exactly the kind `/validate`'s probes section describes: our bytes are fine and the
premise is wrong.

**The fix is not in this repo.** It is two toggles in the Cloudflare zone — SSL/TLS ›
Edge Certificates › **Always Use HTTPS**, and **HSTS** once the redirect is confirmed
working. Owner: the user; there is no token here and there should not be one.

**How we'd know:** `curl -sI http://blog.bytesofpurpose.com/hifth/` returns **301** with
a `location:` on `https://`, and the `https` response carries
`strict-transport-security`. Both are one line and neither needs a browser, which is why
this row states them rather than describing a dashboard.

**Why it is not a gate:** it reaches the network, and the deployed origin is not
reproducible from a commit — the same reason `probe-reference` and `source-offer` are
`probe-`/`check-` scripts a human runs. If it earns a script it belongs beside those,
never in `pnpm gates`.

---

### ⑰ Saved pages can be cleared when a browser will not promise to keep them · **blocked**

**What happens.** A browser decides by itself whether to promise this site's saved
pages will be kept. When it will not, and there is no install offer to make, the
pages are kept only on a best-effort basis: if the device runs short of space, they
may be cleared first. They come back the next time each page is opened with a
connection, but a reader who is offline at that moment finds them gone.

**Why the reader no longer hears about it.** Until 25 September 2026 the app showed a
banner, "Offline storage is not guaranteed". The owner took it out: it gave the
reader nothing to do, and a risk the reader cannot act on is ours to fix, not
theirs to read. The banner still appears where the reader can act: a storage cap
they set themselves, an install offer, and a kept juz that has already been cleared.

**What could close it.**
- Ask for the promise at a moment the browser rewards, such as after the reader
  keeps a juz or installs the app, rather than only on first load.
- Measure how often it is refused in practice, per browser, before building more.
- If a kept juz is cleared anyway, the "kept juz is gone" notice already says so and
  offers to fetch it again; check that path on a real phone.

**Where it stands (30 September 2026).** The first is done: the app asks again when a
juz is kept and when it is installed, each with a test. The second is dropped: the
app sends nothing home, on purpose, so refusals across readers cannot be counted. The
third waits on a person with a phone; it is item 9 on the by-hand checklist.

**How we'd know:** on a phone where the promise was refused, a kept juz survives a
week of normal use, or the app fetches it back without the reader noticing.

**Narrowed 2026-09-30.** Counting how often the promise is refused, per browser, would
need the app to send something home, and it sends nothing on purpose; that line is
dropped rather than left looking pending. What remains is the phone check of the
recovery path, item 9 on the by-hand checklist (`.claude/skills/manual-testing/checklist.md`).

### ㉗ The info panel's words load before the first page, and nobody has opened it yet · **fixed**

The info panel (settings, sources, sharing marks) already loads the first time it is opened. Its
words do not: 267 messages, 8.9 KB of the 161.0 KB first download (measured 2026-12-31). As a set of
their own, like the account section's and the record panel's, they would free about 8 KB and may win
back a start-up step.

**The catch:** the language switch lives in that panel, so changing language must fetch the panel's
other language before it redraws, or the panel goes blank under the reader's finger.

**Fixed 2026-12-31:** the words are a set of their own, 343 of them with the problem report's, fetched
when the panel first opens (`info-words.ts`). The first download went from about 161 KB to 151.1 KB.
While the other language is fetched the panel stays in the one it had. Two languages in two files
each repeating 343 key names put the whole app 0.3 KB over its 230 KB cap, so every set now keeps its
names in one file its languages share, and the whole app is 228.3 KB. Not timed yet on the slow-phone
run, which needs a quiet laptop. Test: `info-words.test.tsx`; the size check refuses the words at
start-up.

### ㉘ Small points the reviews left about page turns and panels · **open**

A corner that may jump for a few frames when a page at 80% size lands; a page-number button that does
nothing until the app is reloaded if the record's words fail to load; and an undo line that may lie
about 3 points over the bar above it on a phone with a home bar. The first and last were worked out
from the code, not seen. Five more came from a second review the
same day, listed on the backlog row. They ride with the next change near them.

### ㉙ In Firefox, a reload in the first second of a first visit can wait on the offline worker · **open**

The website saves itself for offline use as a first visit opens. In Firefox, a reload while that
is going on now and then waits for it. Measured 2027-01-01 on this laptop, busy (load 60 to 90),
with the built public site: 1 of 32 reloads took longer than 12 seconds, and in a second round 1
of 50 took 9 seconds and then came back. With the worker off, 0 of 16; in Chrome, 0 of 32. Two
pushes stopped on a reload that never finished, in the private tests, and this is the most likely
cause but not a proved one; those tests now run Firefox without the worker. Not
measured: an idle laptop, a phone, or Firefox outside the test tool. The apps have no such worker.

---

## Considered and deliberately not doing

- **Precaching the mushaf corpus in the service worker.** Ruled out at `vite.config.ts:35` —
  604 pages would blow the install precache. Visited pages are runtime-cached instead, which
  is the correct shape and is already built.
- **A batteries-included i18n runtime.** Rejected during the i18n work: 9.3–25.2 KB on top of
  the same catalogues we compile ourselves for ~180 B of `Intl.PluralRules`
  (`docs/decisions/i18n.md`).
- **Raster pages as the default.** See §1(c). It is a fallback, not a preference, and it costs
  the skin and the accessibility tree.
