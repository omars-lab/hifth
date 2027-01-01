# Hifth · حفظ

[![Open the app](https://img.shields.io/badge/app-live-1f6f63)](https://blog.bytesofpurpose.com/hifth/)
[![Deploy](https://github.com/omars-lab/hifth/actions/workflows/deploy.yml/badge.svg)](https://github.com/omars-lab/hifth/actions/workflows/deploy.yml)
[![Offline-first PWA](https://img.shields.io/badge/PWA-offline--first-1f6f63?logo=pwa&logoColor=white)](docs/PLAN.md)
[![TypeScript](https://img.shields.io/badge/TypeScript-React_18-1f6f63?logo=typescript&logoColor=white)](apps/web)
[![License: GPL v3](https://img.shields.io/badge/license-GPL_v3-1f6f63)](LICENSE)

A pure navigation instrument for huffaz: select an ayah on a real mushaf SVG page,
see typed hop links (similar verses, shared roots, and later hadith/tafsir), and jump.
The knowledge graph is the routing table; the page is the interface.

Web app first, mobile-first, fully static — no backend.

[![A verse marked on a mushaf page, with a card listing the similar verses in the same surah](apps/landing/shots/feature-lookalikes.jpg)](https://blog.bytesofpurpose.com/hifth/)

> **Right now this is a personal proof-of-concept, not a release.** The near-term goal is a
> qualitative demo to present to the team behind *The Study Quran*, to earn their buy-in to
> collaborate — see [CLAUDE.md → What we are building right now](CLAUDE.md#what-we-are-building-right-now).
> That pitch build is private and shown to the rights-holders; the public site below stays
> clean of held text, as its gates enforce.

**Live: <https://blog.bytesofpurpose.com/hifth/>** — installable; open it on a phone. Every
push to `main` that clears all four CI jobs publishes there.

## Quick start

The `Makefile` is the front door — it wraps everyday dev, the checks the git hooks run, and the
loop workflow. `make help` lists everything.

```bash
make install        # deps + gitleaks pre-commit hook (Node 20+, pnpm 9)
make dev            # dev server (apps/web) with HMR
make ci             # every check the git hooks run (pre-commit + pre-push)
make status         # the roadmap: Status & tracking table + open follow-ups
make loop N=2       # print a loop's kickoff prompt + its plan section
make phone          # build + serve on your LAN; prints the URL to open on a phone
```

Deploying is automatic and needs no command — see [§Where it deploys](docs/PLAN.md#where-it-deploys)
for how the alternative host works if that ever has to change.

Under the hood these call pnpm (`pnpm dev`, `pnpm build`, `pnpm test`,
`pnpm --filter @hifth/web test:e2e`, `pnpm gates`) — use those directly if you prefer.

## Layout

- `apps/web` — Vite + React 18 + TS, the mobile-first RTL PWA shell.
- `packages/core` — framework-free TS: keys, resolver, highlighter, router (L2).
- `packages/etl` — Node: asset extraction, corpus audit, and (later) adjacency/roots/skins.

## Status

Pre-v1.0 and usable. What works today, on a phone:

- **Select** — tap an ayah on a real Madani mushaf page, or drag across a range; the mark is
  laid down like a highlighter, right to left, one line at a time.
- **Hop** — a rail of similar verses (mutashabihat) and shared roots, nearest page first;
  tap through to another page and a bead brings you back.
- **Read** — plain ⇄ tajweed skin with identical geometry, pan and pinch-zoom, jump to any
  surah/juz/page, and visited pages survive going offline.
- **Share** — a link cold-opens on someone else's phone restored to the exact view, with the
  two verses diffed; screen readers announce the hop.

Deliberately not done yet: the full 604-page corpus and pinned-juz offline packs both wait on
one on-device rendering measurement (follow-up ①), and there is no beta.

**The roadmap of record is [`docs/PLAN.md`](docs/PLAN.md) §Status & tracking** — loop
statuses, gates and open follow-ups live there and are deliberately not restated here.
`make status` prints it. Each loop's record is in [`docs/decisions/`](docs/decisions/).

## Docs

- **Implementation plan:** [`docs/PLAN.md`](docs/PLAN.md) — built in vertical loops, each ending on a phone
- **Loop records:** [`docs/decisions/`](docs/decisions/) — what each loop decided, measured, deferred
- **What is still open:** [`docs/roadmap.md`](docs/roadmap.md) — every open item, sorted now,
  next and later
- **Backlog:** `docs/backlog.md` — every open item and question in full, on one page that reads
  on its own, ordered by whose turn it is. Start a session here. It and the next one are built on
  your own copy and not checked in: `make local-pages`
- **Open items, worst first:** `docs/issues.md` — the same items as a short index, from the pages that own them (the plan's follow-ups, the speed notes in
  [`docs/performance.md`](docs/performance.md), each design doc's open questions, the
  manual-check ledger); `make issues` prints it
- **Manual-check register:** [`docs/validation/ledger.json`](docs/validation/ledger.json) — the
  checks no CI job can make (a phone, a screen reader, a printed mushaf), each with a runbook
  and a recorded verdict; `make validate` in the terminal, `make guide` on the phone
- **Spec of record:** [`docs/reference/linker-spec.md`](docs/reference/linker-spec.md) (design-phase codename "Linker")
- **Data sources & licensing:** [`SOURCES.md`](SOURCES.md)
- **Licensing map:** [`LICENSES.md`](LICENSES.md) — how our terms compose with the vendored data's
- **Interactive mock:** [`docs/reference/linker-mock.html`](docs/reference/linker-mock.html) — open directly in a browser
- **Architecture diagram:** [`docs/reference/linker-architecture.html`](docs/reference/linker-architecture.html)
