# Hifth — operational front door.
#
# Two kinds of targets:
#   1. Everyday dev, and the two hook targets (`make pre-commit`, `make pre-push`)
#      that hold every check this repo runs; `make ci` is both.
#   2. The loop workflow from docs/PLAN.md, made executable: start a loop, see
#      the roadmap, verify a loop's gates, serve a phone preview, run the
#      on-device perf capture. The plan feeds these — it is the source of truth;
#      these targets just drive it.
#
# Run `make` or `make help` for the annotated list.

# Use pnpm everywhere; fail loudly on any pipe stage.
SHELL := /bin/bash
PNPM  := pnpm
# `-C <dir>`, not `--filter <pkg>`. Same package, same scripts, but --filter goes
# through pnpm's recursive runner, and that runner replaces the last thing on
# your screen with its own banner when a command fails — for `exec` it prints a
# bare `undefined` where the error should be. The last lines of a failing test
# run are the ones you read. Exit codes propagate identically.
WEB   := $(PNPM) -C apps/web
# The private pitch notes, gitignored; the pitch suite needs them (pitch-e2e).
PITCH_DATA ?= apps/web/public/assets/private/study-quran/1.json
PITCH_REFS ?= apps/web/public/assets/private/references/works.json
CORE  := $(PNPM) -C packages/core
ETL   := $(PNPM) -C packages/etl

# LAN IP so the phone-preview target can print a URL you can open on a device.
LAN_IP := $(shell ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "<your-lan-ip>")
# The built app's port (preview, phone, phone-perf): 7123 in the hubs port plan,
# the same as apps/web/vite.config.ts. The browser tests pick their own
# (scripts/lib/e2e-port.mjs), so this never collides with a test run.
PORT   := 7123

.DEFAULT_GOAL := help

# ---------------------------------------------------------------------------
# Everyday development
# ---------------------------------------------------------------------------

.PHONY: reviews
reviews: ## Review comments left on docs/ in Obsidian (review-md) that are waiting on claude
	@node scripts/hook-reviews.mjs
	@echo "(nothing above = no thread is waiting on claude; \`make reviews-all\` shows every open one)"

.PHONY: reviews-all
reviews-all: ## Every open review thread on docs/, with obsidian:// links to open or answer each
	@node "$$(ls -d $$HOME/.claude/plugins/cache/review-md/review-md/*/bin/reviews.mjs | sort -V | tail -1)" list docs --open --vault hifth0docs0vault01

.PHONY: install
install: ## Install deps + wire the gitleaks pre-commit hook (runs "prepare")
	$(PNPM) install

.PHONY: dev
dev: ## Start the web app in dev mode (Vite HMR) — the main local dev loop
	$(WEB) dev

.PHONY: pitch
pitch: ## Serve the PRIVATE pitch build (Study Quran commentary across the whole Qur'an)
	@# VITE_PITCH turns on the private pitch layer (apps/web/src/pitch/): the
	@# app loads the gitignored held copy under public/assets/private/ and shows
	@# it live. This is the demo we take into a room with the rights-holders; it
	@# is never deployed. Every public build (make build / ci / preview) leaves
	@# the flag unset, so the pitch code is dead-code-eliminated and the held
	@# copy is absent. Run the extractor once first if the JSON is missing:
	@#   node packages/etl/tools/pitch/extract.mjs
	VITE_PITCH=1 $(WEB) dev

.PHONY: contribute
contribute: core ## The contribute site on this laptop, with made-up people and nothing kept (http://localhost:7440/as/admin)
	node apps/contribute/scripts/laptop.mjs

.PHONY: teach
teach: core ## The teacher site on this laptop, with made-up teachers and students and nothing kept (http://localhost:7441/as/teacher)
	node apps/teach/scripts/laptop.mjs

.PHONY: teach-app
teach-app: core ## The reading app with My teachers in it, on this laptop only, beside `make teach`. Open localhost:7441/as/student first to be the made-up student
	cd apps/web && VITE_TEACHERS=1 pnpm exec vite --host localhost --port 5173 --strictPort

.PHONY: teach-walk
teach-walk: core ## Walk a mistake from the app to a made-up teacher's page and back, in a real browser on this laptop
	node apps/web/scripts/teach-walk.mjs

.PHONY: contribute-walk
contribute-walk: core ## Walk a reference from a made-up scholar's page, past its checker, into the app and onto its verse, in a real browser on this laptop
	node apps/web/scripts/contribute-walk.mjs

.PHONY: contribute-pull
contribute-pull: core ## Bring approved references from the contribute site into the repo, as a change to review (FILE=hifth-references.json, saved from its "For the app" page)
	@test -n "$(FILE)" || { echo "Say which file: make contribute-pull FILE=~/Downloads/hifth-references.json"; exit 1; }
	node packages/etl/scripts/pull-references.mjs "$(FILE)"

.PHONY: dev-qul
dev-qul: ## Dev server with the store-over-print overlay mounted (print / store / both pill)
	@# VITE_QUL_OVERLAY is read at build time only (src/main.tsx); it is never set
	@# for `make build`, so the overlay and the store's words stay out of dist/.
	@# The words and the per-page font come from gitignored files served by a
	@# dev-only route — pull a page first: dotenvx run -- node packages/etl/scripts/qul-page-fixture.mjs --page N
	VITE_QUL_OVERLAY=1 $(WEB) dev

.PHONY: dev-tajweed-letters tajweed-letters-e2e
dev-tajweed-letters: ## Dev server with tajweed colours drawn on the letter (rough build; pages 7, 89 and 355 have data)
	@# VITE_TAJWEED_LETTERS is read at build time only (src/main.tsx); it is never
	@# set for `make build`, so the module stays out of dist/. Switch the tajweed
	@# colours on in the app; a pill at the bottom left then offers the choices.
	VITE_TAJWEED_LETTERS=1 $(WEB) dev

tajweed-letters-e2e: core ## Browser check of the tajweed-on-the-letter rough build (built with its switch on)
	@# This leaves a throwaway dist/ while it runs; the last line puts the
	@# ordinary build back, as text-grow-e2e does.
	VITE_TAJWEED_LETTERS=1 $(WEB) build
	HIFTH_TAJWEED_LETTERS=1 $(WEB) exec playwright test e2e/tajweed-letters.spec.ts --project=iphone; rc=$$?; $(WEB) build; exit $$rc

.PHONY: build
build: node-ok ## Production build (core first — package exports resolve to its dist/)
	$(CORE) build
	$(WEB) build

.PHONY: preview
preview: build ## Build, then serve the production bundle locally
	$(WEB) preview --port $(PORT)

.PHONY: etl
etl: core ## Run every default Qur'an-data source (the ones that ship) through the plugin runner
	$(ETL) etl

.PHONY: etl-list
etl-list: ## List every registered Qur'an-data source and what each reads, writes, and needs
	$(ETL) etl:list

.PHONY: clean
clean: ## Remove all build output (the "clean-state" discipline — see loop-0.md)
	rm -rf packages/core/dist apps/web/dist packages/etl/dist \
	       apps/web/dev-dist apps/web/playwright-report apps/web/test-results

# ---------------------------------------------------------------------------
# Quality checks — one at a time; the hooks run them all (see pre-commit below)
# ---------------------------------------------------------------------------

.PHONY: lint typecheck test e2e pitch-e2e
lint:      ## eslint across the workspace (incl. the layer-boundary rules)
	$(PNPM) lint
typecheck: core ## tsc --noEmit in every package
	$(PNPM) typecheck
test: core ## Vitest unit/contract tests in every package
	$(PNPM) test
e2e: core ## Playwright mobile e2e (iPhone WebKit + Android Chromium + golden images)
	$(WEB) build
	$(WEB) test:e2e

pitch-e2e: core ## Playwright check of the PRIVATE pitch commentary (local only — needs the note file)
	@# The one suite `make e2e` cannot run. The public bundle drops the pitch
	@# layer, so the commentary sheet is not in it; and the notes live in a
	@# gitignored file (build it with the extractor below), so CI could not run
	@# this even if it wanted to. HIFTH_PITCH=1 swaps the whole Playwright run for
	@# a single project that builds and serves the pitch bundle on its own port.
	@# A second pass runs the laptop-sized tests in Firefox, the owner's browser;
	@# its phone and iPad tests stay out, as Playwright cannot make Firefox a phone.
	@test -f $(PITCH_DATA) || { \
	  echo ""; \
	  echo "  No private pitch data — $(PITCH_DATA)"; \
	  echo "  Build it first:  node packages/etl/tools/pitch/extract.mjs"; \
	  echo ""; \
	  exit 1; \
	}
	@# Notes built before the extractor or the hand-made fixes changed fail far from the cause
	@# (2026-12-08: an italics count, 16 for more than 17), so say "rebuild" before the browsers start.
	@node scripts/pitch-data-fresh.mjs $(PITCH_DATA) packages/etl/tools/pitch "$(NOTE_FIXES)" --except packages/etl/tools/pitch/sample-references.mjs
	@# The made-up "Discussed in" sample has its own writer and output (2026-12-29: never written on
	@# one copy, two library tests failed and the line above named the wrong rebuild).
	@node scripts/pitch-data-fresh.mjs $(PITCH_REFS) packages/etl/tools/pitch/sample-references.mjs packages/etl/scripts/lib/references.mjs --rebuild "node packages/etl/tools/pitch/sample-references.mjs"
	HIFTH_PITCH=1 $(WEB) exec playwright test --project=pitch --project=pitch-firefox; s=$$?; node scripts/second-tries.mjs; exit $$s

.PHONY: second-tries
second-tries: ## The browser tests that most often passed only on their second try, over the last 20 pushes
	@node scripts/second-tries.mjs --list

.PHONY: pitch-script
pitch-script: core ## The pitch demo, one test per step: prints how many of its steps pass (local only — needs the note file)
	@# The steps are .claude/skills/walk-app/pitch-script.md. Not part of the push
	@# check: a failing step is a fault on the demo path still to fix. The count
	@# goes into .claude/goals/study-quran-pitch.md. In WebKit, the iPad's engine;
	@# HIFTH_PITCH_BROWSER=chromium to compare.
	@test -f $(PITCH_DATA) || { echo "  No private pitch data — $(PITCH_DATA)"; exit 1; }
	@node packages/etl/tools/pitch/sample-references.mjs
	@HIFTH_PITCH=1 $(WEB) exec playwright test --project=pitch-script --reporter=list; \
	  echo ""; echo "  Steps written in .claude/skills/walk-app/pitch-script.md; count the ✓ lines above."

.PHONY: pitch-walk
pitch-walk: core ## The pitch demo walked in the real iPad app on its side, in one start of the app [STEP=3,4] [NO_BUILD=1] [ON="iPhone 17"] [UPRIGHT=1] (local only — needs the note file)
	@# The same steps and checks as pitch-script, asked inside the iPad app
	@# (its WebKit is not Playwright's). Builds the private bundle into the app
	@# first; pictures and answers go to a dated folder in native/shots, which
	@# git never sees, because they show the book's text.
	@test -f $(PITCH_DATA) || { echo "  No private pitch data — $(PITCH_DATA)"; exit 1; }
	@node packages/etl/tools/pitch/sample-references.mjs
	@node .claude/skills/walk-app/scripts/pitch-walk.mjs $(if $(STEP),--step $(STEP)) $(if $(NO_BUILD),--no-build) $(if $(ON),--ipad "$(ON)") $(if $(UPRIGHT),--upright)

.PHONY: feature-links
feature-links: ## The features page for the development hub, at /dev-hub/ on the dev server [PICTURES=1 takes pictures from the public build at BASE, default the preview on 7123]
	@# One card per place, tool and panel a link can open (docs/design/feature-links.md).
	@# Pictures refuse a site that hands out the pitch build's private commentary.
	@# The switch is PICTURES, not SHOTS: native/Makefile.native's SHOTS names a folder, so it is always set.
	@node .claude/skills/walk-app/scripts/feature-links.mjs $(if $(PICTURES),--shots --base $(or $(BASE),http://127.0.0.1:7123/))

.PHONY: feature-check
feature-check: ## Does each link on the features page put the debug app where its card says? SIM=<simulator id> or DEVICE=<iPad id> [ONLY=id,id] [WAIT=seconds]
	@# One card at a time: the card's link, then a capture link named after it,
	@# then the capture compared with the card (docs/design/feature-links.md step 4).
	@# Results, no pictures, in native/shots/feature-check/latest.json (git ignores it).
	@test -n "$(SIM)$(DEVICE)" || { echo "  Name the app to check: SIM=<simulator id> (xcrun simctl list devices booted) or DEVICE=<iPad id>"; exit 2; }
	@node .claude/skills/walk-app/scripts/feature-check.mjs $(if $(SIM),--simulator $(SIM),--device $(DEVICE)) $(if $(ONLY),--only $(ONLY)) $(if $(WAIT),--wait $(WAIT))

.PHONY: report
report: ## Open the last e2e run's report — traces, image diffs, the failing screen
	@# Playwright's own report, not a hand-rolled one. It answers "did the
	@# automated tier hold, and exactly where did it break"; `make validate` and
	@# `make guide` answer "what does a human still have to do". Neither restates
	@# the other. Which artifact answers which question: /review-reports.
	@#
	@# It serves on :9323 and holds the terminal until Ctrl-C — the report embeds
	@# the trace viewer, which is a web app and needs an origin to run in.
	@test -f apps/web/playwright-report/index.html || { \
	  echo ""; \
	  echo "  No report yet — nothing has been run in this working tree."; \
	  echo "  Run 'make e2e' first (the report is written whether it passes or fails)."; \
	  echo ""; \
	  exit 1; \
	}
	$(WEB) exec playwright show-report

# The headless eye. NOT a test — it asserts nothing and holds no baselines (the
# `testing` skill owns the suites that do). It opens a server you already have
# up (make dev / make pitch / make preview), deep-links to a screen, runs a few
# steps, and writes a PNG an agent (or you) can open. Every difference rides in
# a make var, so the call site stays one command (CLAUDE.md → "Run one simple
# command, not a compound one"):
#
#   make drive HASH='#/hafs-kfqc/1:1'
#   make drive HASH='#/hafs-kfqc/1:1' ACT='clickrole=button|commentary; settle=400' \
#     EXPECT='div[role="dialog"]' OUT=fatiha-commentary.png LOCALE=en-US
#   make drive BASE=http://localhost:7122 VIEWPORT=1440x900   # the pitch server, desktop spread
#   make drive HASH='#/hafs-kfqc/2:255' DEVICE=ipad-side SEEN_COACH=1 BROWSER=firefox
#     # a reader's hand by name (desktop, laptop, ipad, ipad-side, ipad-big-side,
#     # phone, phone-side), the first-run hint already seen — the walk-app skill
#   make drive HASH='#/hafs-kfqc/p8' VIEWPORT=1280x800 MOUSE=1 \
#     ACT='settle=400; press=ArrowLeft; settle=800' VIDEO=test-results/drive/turn.gif
#     # a moving picture: .gif (needs ffmpeg) or .webm — the record-demo skill
#   make drive HASH='#/hafs-kfqc/p7' MARKS=1 FRAMES=test-results/drive/frames \
#     ACT='step=1|Hold a verse; hold=#verse-52|900; step=2|Let go; settle=800'
#     # a finger mark and step labels, saved as sharp screenshots; the record-demo
#     # skill's make-gif.sh turns FRAMES/frames.txt into the GIF a note embeds
#   make drive ACT='clickrole=button|About Hifth' CLIP=0,135,390,476 OUT=/abs/panel.png
#     # only that part of the screen (x,y,width,height): one panel for a design page
#
# Flags map 1:1 to the driver (apps/web/e2e/tools/drive.mjs). OUT is relative to
# apps/web; the run prints the path to open. --expect makes a silently-wrong
# flow exit non-zero instead of handing back a screenshot of the wrong screen.
DRIVE_OUT ?= $(or $(OUT),test-results/drive/shot.png)
# A path given whole stays whole; a relative one is under apps/web.
drive_path = $(if $(filter /%,$(1)),$(1),apps/web/$(1))
.PHONY: drive
drive: node-ok ## Open the running app at a deep link, do a few steps, save a PNG to look at
	$(WEB) exec node e2e/tools/drive.mjs --out '$(DRIVE_OUT)' \
	  $(if $(BASE),--base '$(BASE)',) \
	  $(if $(HASH),--hash '$(HASH)',) \
	  $(if $(ACT),--act '$(ACT)',) \
	  $(if $(EXPECT),--expect '$(EXPECT)',) \
	  $(if $(LOCALE),--locale '$(LOCALE)',) \
	  $(if $(VIEWPORT),--viewport '$(VIEWPORT)',) \
	  $(if $(DEVICE),--device '$(DEVICE)',) \
	  $(if $(SEEN_COACH),--seen-coach,) \
	  $(if $(BROWSER),--browser '$(BROWSER)',) \
	  $(if $(FULL),--full,) \
	  $(if $(CLIP),--clip '$(CLIP)',) \
	  $(if $(MOUSE),--mouse,) \
	  $(if $(VIDEO),--video '$(VIDEO)',) \
	  $(if $(MARKS),--marks,) \
	  $(if $(MARK_HOLD),--mark-hold '$(MARK_HOLD)',) \
	  $(if $(FRAMES),--frames '$(FRAMES)',)
	@echo "  → open $(call drive_path,$(or $(VIDEO),$(if $(FRAMES),$(FRAMES)/frames.txt,),$(DRIVE_OUT)))"

.PHONY: core
core: node-ok ## Build @hifth/core only (needed before typecheck/test — the Loop 0 lesson)
	$(CORE) build

# Everything slow hangs off `core` or `build`, so guarding those two guards the
# lot. Cheap enough (one `node --version`) to sit in front of every one of them.
.PHONY: node-ok
node-ok: ## Check the running node against .nvmrc + package.json engines
	@scripts/require-node.sh

.PHONY: gates
gates: build ## The static gates: no <text> in SVG, license present, JS budget <230KB gz
	$(PNPM) gates

.PHONY: lighthouse
lighthouse: build ## Lighthouse (all four categories ≥90) — by hand, before a demo or a release
	@# Run by hand, not on every push. It is a score, not a catcher of specific
	@# bugs: it rarely moves in one change and it costs about 1.5 minutes, so it
	@# lives here rather than in pre-push. Run it before showing the demo or
	@# cutting a release (`make loop-verify` runs it too). The ≥90 thresholds and
	@# the TTI budget live in .lighthouserc.json.
	@#
	@# lhci is run via `dlx`, not a devDependency: it drags in Lighthouse and a
	@# Chrome launcher that nothing else here needs. On macOS it cannot find
	@# Chrome by itself; point it at the app bundle.
	CHROME_PATH="$${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}" \
	  $(PNPM) dlx @lhci/cli@0.14.x autorun

# ---------------------------------------------------------------------------
# Golden images — the visual gate (PLAN §Testing plan, "golden-image diff")
#
# Baselines are rasterized geometry, so they are per-platform, and there is one
# committed set: e2e/__screenshots__/darwin, checked on this Mac by the pre-push
# hook. Regenerate it when a highlight's geometry legitimately changes, and
# eyeball the diff before committing it — an accepted baseline is the only place
# a wrong wash can hide forever.
#
# There used to be a second, linux set, rendered in a pinned Playwright
# container and checked by the GitHub e2e job. The checks moved into the local
# hooks on 2026-09-27 (the CI spend plan, items 5 and 6), GitHub stopped running
# e2e, and the linux set lost its only reader, so it was retired with
# `make golden-linux` and the gate that pinned the container.
#
#   make golden        → golden project, this machine → darwin baselines
#   make e2e           → every phone/desktop project + golden, this machine
#   make pre-push      → the same projects, as the pre-push hook
# ---------------------------------------------------------------------------

.PHONY: golden
golden: core ## Run the golden-image diff on this machine (darwin baselines) — phone geometry and the iPad screen
	$(WEB) build
	$(WEB) exec playwright test --project=golden --project=ipad-golden

.PHONY: golden-update
golden-update: core ## Accept new golden baselines for THIS platform — review the diff first
	$(WEB) build
	$(WEB) exec playwright test --project=golden --project=ipad-golden --update-snapshots
	@echo ""
	@echo "  Baselines rewritten. Run 'git diff --stat -- apps/web/e2e/__screenshots__'"
	@echo "  and open the changed PNGs before committing: this is the gate agreeing"
	@echo "  with you, not the other way round."

.PHONY: builds-page
builds-page: ## Rewrite the page that says which build carries which feature, from the switches themselves
	node scripts/build-features.mjs page

.PHONY: budget-update
budget-update: core ## Accept a new JS bundle baseline — review the diff first
	$(WEB) build
	$(PNPM) gate:budget --update
	@echo ""
	@echo "  Run 'git diff -- scripts/budget-baseline.json' and read the numbers."
	@echo "  That diff is the point: it is where 'this PR adds 9 KB' becomes visible"
	@echo "  to a reviewer. Accepting it without reading it makes the gate decorative."

.PHONY: perf-sweep
perf-sweep: build ## Measure start-up time as code is added (slow: ~1 min per amount). ADD=0,25,50,100
	CHROME_PATH="$${CHROME_PATH:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}" \
	  node .claude/skills/optimizing-performance/scripts/perf-sweep.mjs --add "$${ADD:-0,25,50,100}"

.PHONY: perf-compare
perf-compare: ## Measure built copies of the app in turns. COPIES=old=<folder>,new=<folder> OUT=<file> [ROUNDS=5] [KEEP=<folder>]
	@test -n "$(COPIES)" -a -n "$(OUT)" || { echo "perf-compare: give COPIES=old=<folder>,new=<folder> and OUT=<file>"; exit 1; }
	@node .claude/skills/optimizing-performance/scripts/perf-sweep.mjs --compare "$(COPIES)" --out "$(OUT)" --rounds "$${ROUNDS:-5}" $(if $(KEEP),--keep "$(KEEP)")

.PHONY: perf-report
perf-report: build ## Draw the code-size charts into docs/performance/bundle-report.html
	node .claude/skills/optimizing-performance/scripts/perf-report.mjs

.PHONY: secrets
secrets: ## Scan the working tree + history for committed secrets (gitleaks)
	@command -v gitleaks >/dev/null 2>&1 || { echo "gitleaks not installed: brew install gitleaks"; exit 1; }
	gitleaks git --redact --config .gitleaks.toml
	gitleaks dir . --redact --config .gitleaks.toml

# ---------------------------------------------------------------------------
# The two hooks — every check this repo runs, and the only place it runs.
#
# We are the only developers and the local hooks always run, so a check the
# laptop runs before a commit or a push does not run again on GitHub as a
# backup. GitHub keeps only what the laptop cannot do: publishing the site, from
# a fresh clone (.github/workflows/deploy.yml). See the CI spend plan, items 5
# and 6 (2026-09-27).
#
# Each hook file is one line, `make -s <target>`, and gate:gates refuses
# anything else in it. A new check goes into one of the targets below — never
# into a hook file or a workflow — and gate:gates refuses a gate that neither
# target reaches.
#
#   pre-commit  ~25 s   secrets in the staged change, lint, types, unit tests,
#                       every quick gate; the two asset-weighing gates only
#                       when the commit touches apps/web/public/assets.
#   pre-push    ~2 min  the same quick checks again (a rebase or a merge of
#                       main makes code no commit hook saw), then the secret
#                       scan over history, the data rebuild, the asset gates,
#                       the production build, its size, and the browser tests.
#   ci          both, once each (make runs a shared prerequisite once).
# ---------------------------------------------------------------------------

# Missing gitleaks fails. The hook used to skip with a note that "the CI
# secrets-scan job still gates every push"; that job is gone, so a skip here
# would be the only scan quietly not running.
.PHONY: gitleaks-ok
gitleaks-ok:
	@command -v gitleaks >/dev/null 2>&1 || { \
	  echo "  ✗ gitleaks is not installed, and it is the only secret scan this repo has."; \
	  echo "    install it:  brew install gitleaks"; \
	  exit 1; \
	}

.PHONY: secrets-staged
secrets-staged: gitleaks-ok ## Scan only what is staged for a commit (the pre-commit half of the secret scan)
	@# `git --staged` (gitleaks 8.19+; the old `protect` subcommand is gone).
	@# --redact keeps any match out of the terminal. A false positive gets an
	@# allowlist entry in .gitleaks.toml, never a --no-verify.
	@gitleaks git --staged --redact --no-banner --config .gitleaks.toml

.PHONY: secrets-history
secrets-history: gitleaks-ok ## Scan every commit in history (the pre-push half; what the CI job used to do)
	@gitleaks git --redact --no-banner --config .gitleaks.toml

.PHONY: checks-fast
checks-fast: core ## Lint, types, unit tests and every quick gate (shared by both hooks)
	$(PNPM) lint
	$(PNPM) typecheck
	$(PNPM) test
	$(PNPM) gates:fast

RAID := python3 -c 'import json,os,runpy,sys; rec=json.load(open(os.path.expanduser("~/.claude/plugins/installed_plugins.json")))["plugins"]; p=(rec.get("task-management-manager@oeid-claude-plugins") or [{}])[0].get("installPath"); sys.exit("the task-management-manager plugin is not installed; the RAID log needs its raid.py") if not p else None; sys.argv=["raid.py"]+sys.argv[1:]; runpy.run_path(p+"/skills/raid-log/scripts/raid.py", run_name="__main__")'
.PHONY: raid raid-check
raid: ## What waits on the owner (docs/raid.md, open rows, oldest first)
	@$(RAID) list --open

raid-check: ## Check docs/raid.md's shape
	@$(RAID) check

ROOT_VALIDATOR ?= ../quran-root-validator
# The validator's table with the reviewer's answers in it (its `make table`), else its first draft.
ROOT_TABLE = $(or $(TABLE),$(wildcard $(ROOT_VALIDATOR)/out/table.csv),$(ROOT_VALIDATOR)/out/draft.csv)
.PHONY: own-roots
own-roots: ## Root shards from our own root table, into packages/etl/out/own-roots (not shipped; TABLE=, MASAQ= to override)
	node packages/etl/scripts/build-own-roots.mjs --table $(ROOT_TABLE) --masaq $(or $(MASAQ),$(ROOT_VALIDATOR)/data/MASAQ.csv)

.PHONY: own-roots-review
own-roots-review: ## The root review sheet as a page: each place links to the reader at its printed word (packages/etl/out/own-roots/review-links.html)
	node packages/etl/scripts/build-own-roots.mjs --table $(ROOT_TABLE) --masaq $(or $(MASAQ),$(ROOT_VALIDATOR)/data/MASAQ.csv) --review $(or $(REVIEW),$(ROOT_VALIDATOR)/out/review.csv)

.PHONY: own-roots-hub
own-roots-hub: own-roots-review ## Go through the root review sheet one word at a time at http://127.0.0.1:4180/, each place a link into the reader; answers saved in the validator's out/answers.csv
	$(MAKE) -C $(ROOT_VALIDATOR) hub LINKS=$(CURDIR)/packages/etl/out/own-roots/review-links.json

.PHONY: own-roots-sample
own-roots-sample: ## Check the root table's draft blind: its 12 spellings with two roots and 60 words it narrowed on its own, one at a time at http://127.0.0.1:4181/, answers in the same file as the review
	$(MAKE) -C $(ROOT_VALIDATOR) sample
	node packages/etl/scripts/build-own-roots.mjs --table $(ROOT_TABLE) --masaq $(or $(MASAQ),$(ROOT_VALIDATOR)/data/MASAQ.csv) --review $(ROOT_VALIDATOR)/out/sample.csv --review-out $(CURDIR)/packages/etl/out/own-roots/sample-links.html
	$(MAKE) -C $(ROOT_VALIDATOR) hub SHEET=out/sample.csv PORT=4181 LINKS=$(CURDIR)/packages/etl/out/own-roots/sample-links.json

.PHONY: own-roots-try
own-roots-try: ## Root shards from our own table into the private assets folder, so the dev and pitch builds offer them in the info panel (public builds drop it)
	node packages/etl/scripts/build-own-roots.mjs --table $(ROOT_TABLE) --masaq $(or $(MASAQ),$(ROOT_VALIDATOR)/data/MASAQ.csv) --out apps/web/public/assets/private/own-roots/$$(node -p 'require("./apps/web/public/assets/manifest.json").edition')

.PHONY: etl-check
etl-check: core ## Rebuild the shipped data and fail if it differs from what is committed
	@# Reads the working tree, so an uncommitted edit under public/assets fails
	@# this too — commit or stash it before pushing.
	@# The switch makes every reader of the licensed word data (the Quranic Arabic
	@# Corpus file) stop with an error. Only the root shards may read it, so every
	@# other folder is rebuilt with the switch on: a builder that starts reading
	@# that file fails here, the day it does (scripts/licensed-word-data-locked.test.mjs).
	HIFTH_NO_LICENSED_WORDS=1 $(ETL) extract:pages
	HIFTH_NO_LICENSED_WORDS=1 $(ETL) build:adjacency
	$(ETL) build:roots
	HIFTH_NO_LICENSED_WORDS=1 $(ETL) build:tajweed
	@git diff --quiet -- apps/web/public/assets \
	  || { echo "  ✗ the data rebuild differs from the committed assets (run: make etl, then commit)"; exit 1; }

.PHONY: mark-rows
mark-rows: ## Measure every mark in the book (about half an hour) and check the result is the one the mark places were built from; a fresh copy runs it once before etl-check-slow
	@# Writes only packages/etl/out/ (git-ignored). The licensed word data is
	@# locked, as in every store rebuild. Needs the print's cached pages.
	HIFTH_NO_LICENSED_WORDS=1 node packages/etl/scripts/rebuild-mark-rows.mjs

.PHONY: etl-check-slow
etl-check-slow: core ## Rebuild the folders etl-check skips (word boxes, mark places, letter lines: 15 to 45 minutes) with the licensed word data locked, and fail if any differs from what is committed. Run before a store release and after changing those builders
	@# Needs the print's cached pages (packages/etl/data/pages/.cache/words); each
	@# builder says how to fetch them when they are missing.
	@# The mark places also need the whole book's measured rows
	@# (packages/etl/out/mark-rows.line-tilt.json, not committed). On a fresh
	@# copy, run `make mark-rows` first (about half an hour).
	HIFTH_NO_LICENSED_WORDS=1 node packages/etl/scripts/build-print-word-ids.mjs
	HIFTH_NO_LICENSED_WORDS=1 node packages/etl/scripts/build-words.mjs
	HIFTH_NO_LICENSED_WORDS=1 $(ETL) build:mark-placements
	HIFTH_NO_LICENSED_WORDS=1 node packages/etl/scripts/build-letters.mjs
	@git diff --quiet -- apps/web/public/assets packages/etl/data \
	  || { echo "  ✗ a folder rebuilt without the licensed word data differs from what is committed:"; git diff --stat -- apps/web/public/assets packages/etl/data | tail -5; exit 1; }
	@echo "  ✓ word boxes, mark places and letter lines rebuild the same with the licensed word data locked"

.PHONY: pre-commit
pre-commit: secrets-staged env-check-staged checks-fast local-pages ## Everything checked before each commit — the pre-commit hook runs exactly this
	@# The two asset gates weigh all 604 pages (~9 s together), so a commit
	@# pays for them only when it touches the assets. pre-push runs them always.
	@if git diff --cached --name-only | grep -q '^apps/web/public/assets/'; then \
	  $(PNPM) gate:assets && $(PNPM) gate:pages; \
	fi
	@# Who can reach what in the database, when the commit touches supabase/:
	@# its own tests, then the public door tried from outside, on the Mac Studio.
	@SUPABASE_WORKDIR=$(SUPABASE_WORKDIR) node scripts/db-tests-before-push.mjs --staged

.PHONY: pre-push
pre-push: ## Everything checked before each push — the pre-push hook runs exactly this
	@# The script reads the refs git hands the hook and skips the checks in two
	@# cases. A push that only deletes branches sends no code (clearing 352 old
	@# branches cost 5 minutes each, 2026-10-29). A push whose commits already
	@# passed every check here, from a clean tree, has nothing new to check:
	@# GitHub drops a push kept waiting too long (twice on 2026-12-01, after 42
	@# and 56 minutes of passing checks), and the retry used to run them all
	@# again. Anything else, or no refs at all (a hand-run `make pre-push`),
	@# runs every check, and a full pass from a clean tree is recorded, so
	@# running `make pre-push` by hand first makes the push itself quick.
	@# docs/issues/push-connection-drops-during-long-checks.md has the story.
	@# A new check goes in pre-push-checks, not here: added here it would also
	@# run on pushes that skip.
	@node scripts/push-already-checked.mjs || $(MAKE) -s pre-push-recorded

.PHONY: pre-push-recorded
pre-push-recorded: ## Every push check, and a record of the pass when the tree was clean throughout
	@# Three lines, not one: make runs a line that calls make itself even in a
	@# dry run (`make -n`), so a pass recorded on that line would be recorded
	@# without a single check run. Here a dry run only prints them. The record
	@# line runs only when every check passed, since make stops at a failure.
	@node scripts/push-already-checked.mjs --begin
	@$(MAKE) -s pre-push-checks
	@node scripts/push-already-checked.mjs --mark

.PHONY: e2e-port-free
e2e-port-free: ## Is anything already on the ports the browser tests serve the app on?
	@# First of the push checks, because it takes a second and the answer used
	@# to arrive minutes in: a preview server left over from an earlier look
	@# makes the tests' own server fail to start, which reads like a broken
	@# test. It names the port, what holds it and how to stop it.
	@node scripts/e2e-port-free.mjs

.PHONY: pre-push-checks
pre-push-checks: e2e-port-free commit-labels secrets-history checks-fast ## The checks a push that sends code must pass
	@# The database's access tests, only when the branch changes supabase/;
	@# they run on the Mac Studio and refuse, saying so, when it can't be reached.
	$(MAKE) -s db-tests-before-push
	@# The iPad, iPhone and Mac app's own tests, only when the branch changes
	@# native/ (about twelve seconds once built). Until 2026-12-22 nothing ran
	@# them. They refuse, naming the tool, when Xcode's tools are missing.
	$(MAKE) -s app-tests-before-push
	$(MAKE) etl-check
	$(PNPM) audit:corpus
	$(PNPM) gate:assets
	$(PNPM) gate:pages
	$(WEB) build
	$(PNPM) gate:budget
	$(PNPM) gate:builds
	$(PNPM) gate:bundle-notext
	@# All four browser projects, iPhone included: it runs on WebKit, which
	@# needs a one-time `pnpm -C apps/web exec playwright install webkit`, and
	@# it is the project that caught a jump bug the Android one missed. And the
	@# two Firefox ones, the owner's browser (about 30 s): until 2026-10-11 they
	@# were on no list and ran nowhere. scripts/prepush-projects.test.mjs fails
	@# when a project is on no list again. A test that fails and then passes on
	@# its one retry still goes green, so scripts/second-tries.mjs names each one
	@# after the run (pass or fail) and keeps a count, and the push still ends
	@# with the browser run's own result (launch item ㉕).
	@# They run on the Mac Studio, on the site as built above (scripts/browser-tests.mjs), and refuse,
	@# saying so, when it can't be reached. HIFTH_E2E=here runs them on this Mac.
	node scripts/browser-tests.mjs --project=desktop --project=android --project=iphone --project=ipad --project=golden --project=ipad-golden --project=desktop-firefox --project=desktop-firefox-runs; s=$$?; node scripts/second-tries.mjs; exit $$s
	@# The pitch suite, where most faults a walk of the demo finds keep their
	@# test (about a minute). It needs the gitignored notes, so on a machine
	@# without them it is skipped with a line saying so, not failed.
	$(if $(wildcard $(PITCH_DATA)),$(MAKE) pitch-e2e,@echo "  pitch suite skipped: no private pitch data at $(PITCH_DATA)")

.PHONY: commit-labels
commit-labels: ## Which commits on this branch say what they were for, and do the names they give exist?
	@# Refuses a label naming a task, use case, feature or plan that is not in
	@# its list, and (since 2026-11-11) a commit that does not say what it was
	@# for. The plan was to only count those for two weeks first; the count
	@# was already zero and the tool now prints the fix, so it was switched on
	@# early. To go back to counting, take --strict off the line below. The
	@# fix never rewrites a commit: `intent answer <commit> <task>` (or
	@# --none "<why>") adds a line to .intent/links.jsonl; commit it and push.
	@# It runs second of the push checks because it takes a second.
	@# scripts/prepush-commit-labels.test.mjs holds both of those in place.
	@# Without the tool it says so and passes: a silent skip looks like a pass.
	@if command -v intent >/dev/null 2>&1; then intent check --strict; else echo "  commit labels not checked: the intent tool is not installed (the intent-manager plugin puts it on the path)"; fi

.PHONY: intent
intent: ## Draw what each commit was for (use case, feature, plan, task, commits) as one page, and open it
	@# Written to .intent/picture/, a folder that ignores itself: the page is
	@# out of date after the next commit, so it is never checked in. It holds
	@# names, task notes and commit subjects, and none of the book's text.
	@if command -v intent >/dev/null 2>&1; then intent draw --open; else echo "  no picture drawn: the intent tool is not installed (the intent-manager plugin puts it on the path)"; fi

.PHONY: site
site: build ## Build the public site and check it the way the deploy does (the deploy job runs this)
	@# The deploy job runs this on a fresh clone, which is the one build that
	@# proves the published site never held the private pitch folder (it is
	@# gitignored, so a clone does not have it). The size gate also refuses any
	@# public bundle that carries pitch code, and the two text gates refuse held
	@# text, so the three run here as well as in the hooks. The fourth refuses
	@# a bundle carrying the outside library's letters or the developer overlay.
	$(PNPM) gate:budget
	$(PNPM) gate:builds
	$(PNPM) gate:bundle-notext
	$(PNPM) gate:notext
	$(PNPM) gate:scripture
	@test -s apps/web/dist/index.html \
	  || { echo "  ✗ the build has no index.html — refusing to publish an empty site"; exit 1; }
	@test -s apps/web/dist/docs/index.html \
	  || { echo "  ✗ the build has no docs/index.html — the design pages were not staged (scripts/stage-docs.mjs)"; exit 1; }

.PHONY: ci
ci: pre-commit pre-push ## Both hooks' checks, each once — what a commit and a push would run
	@echo ""
	@echo "  ✓ pre-commit and pre-push checks passed."
	@echo "    Lighthouse is by hand, before a demo or a release: make lighthouse"

# ---------------------------------------------------------------------------
# The loop workflow (docs/PLAN.md → executable)
# ---------------------------------------------------------------------------

.PHONY: status
status: ## Show the roadmap: the Status & tracking table + open follow-ups from PLAN.md
	@awk '/^## Status & tracking/{f=1} /^## 1\./{f=0} f' docs/PLAN.md
	@echo ""
	@echo "  Decision records written:"
	@for f in docs/decisions/loop-*.md; do echo "    - $$f"; done

.PHONY: loop
loop: ## Print the kickoff prompt for a loop:  make loop N=2
	@test -n "$(N)" || { echo "usage: make loop N=<loop-number>"; exit 2; }
	@echo "Copy this into Claude Code to start Loop $(N):"
	@echo ""
	@echo "  Start Loop $(N) of Hifth. Read docs/PLAN.md (§Loop $(N)) and"
	@echo "  docs/reference/linker-spec.md first. Scope: exactly the Loop $(N)"
	@echo "  deliverables — do not pull work forward. Definition of done: the"
	@echo "  Loop $(N) exit criterion, the applicable testing-plan tiers passing"
	@echo "  in CI, and a demo I can open on my phone. Finish by writing"
	@echo "  docs/decisions/loop-$(N).md and telling me what to check on my phone."
	@echo ""
	@echo "  This loop's plan section:"
	@awk -v n="$(N)" '$$0 ~ ("^### Loop " n " ") {f=1} /^### Loop /{if(f && $$0 !~ ("^### Loop " n " ")) f=0} f' docs/PLAN.md | sed 's/^/    /'

.PHONY: loop-verify
loop-verify: ci ## Verify a loop is landable: both hooks' checks + Lighthouse (on-device check is manual)
	@$(MAKE) lighthouse
	@echo ""
	@echo "  ✓ hook checks + Lighthouse green. Now do the on-device check in §Loop $(N) of PLAN.md,"
	@echo "    then write docs/decisions/loop-$(N).md and update the Status table."

# ---------------------------------------------------------------------------
# Parallel agents on one tree (docs/PARALLEL-AGENTS.md)
#
# Several agents share this checkout and this branch. Anything that builds,
# installs, or stages takes the lock first — two builds writing one dist/, or
# two agents staging one index, fail as bugs in the code rather than in the
# choreography, which is the expensive kind.
# ---------------------------------------------------------------------------

.PHONY: lock
lock: ## Run a command holding the shared-tree lock:  make lock L=build CMD="pnpm -r test"
	@test -n "$(CMD)" || { echo 'usage: make lock L=<label> CMD="<command>"'; exit 2; }
	scripts/with-lock.sh "$(if $(L),$(L),make)" "$(CMD)"

.PHONY: lock-status
lock-status: ## Who holds the shared-tree lock (a live PID is contention, not a deadlock)
	@if [ -d .git/hifth-agent.lock ]; then \
	  echo "  held:"; sed 's/^/    /' .git/hifth-agent.lock/owner 2>/dev/null || echo "    (no owner file yet — a holder mid-acquire)"; \
	  pid=$$(awk -F= '/^pid=/{print $$2}' .git/hifth-agent.lock/owner 2>/dev/null); \
	  if [ -n "$$pid" ] && kill -0 "$$pid" 2>/dev/null; then \
	    echo "    → alive. This is contention: wait, do not break it."; \
	  elif [ -n "$$pid" ]; then \
	    echo "    → gone. The next 'make lock' run breaks it automatically."; \
	  fi; \
	else \
	  echo "  free."; \
	fi

# ---------------------------------------------------------------------------
# On-device checks (open these on a real phone on the same Wi-Fi)
# ---------------------------------------------------------------------------

.PHONY: phone
phone: build ## Serve the built app for your phone; prints the LAN URL to open
	@echo ""
	@echo "  Open on your phone (same Wi-Fi):  http://$(LAN_IP):$(PORT)"
	@echo ""
	$(WEB) exec vite preview --host --port $(PORT)

.PHONY: microphone-check
microphone-check: ## Is the iPad's microphone good enough for the tilawa coach? Prints the address to open
	@# Only the owner's own devices can open it (Tailscale), and it stops being
	@# offered on Control-C. Saved takes go to private/tilawa/microphone/.
	node scripts/microphone-check/serve.mjs --tailscale

.PHONY: text-grow-e2e text-grow-serve
text-grow-e2e: core ## Browser check of the larger-text rough build (built with its switch on)
	@# The switch is only in a VITE_TEXT_GROW build (src/main.tsx). This leaves a
	@# throwaway dist/: `make build` puts the ordinary one back.
	VITE_TEXT_GROW=1 $(WEB) build
	HIFTH_TEXT_GROW=1 $(WEB) exec playwright test e2e/text-grow.spec.ts --project=iphone --project=android
	$(WEB) build

text-grow-serve: core ## Serve the larger-text rough build on the Wi-Fi, to try it on a phone
	VITE_TEXT_GROW=1 $(WEB) build
	@echo "  On the phone: http://$(LAN_IP):$(PORT)/?grow=phone  (or grow=panels, grow=own&size=1.5, grow=off)"
	$(WEB) exec vite preview --host --port $(PORT)

.PHONY: phone-perf
phone-perf: ## Serve a probe build so the PHONE measures itself — the follow-up ① capture
	@# VITE_PERF_PROBE is read at build time only (src/main.tsx), so this bundle
	@# is a throwaway: never deploy dist/ after running this target. `make build`
	@# or `make ci` overwrites it with a clean one.
	$(CORE) build
	VITE_PERF_PROBE=1 $(WEB) build
	@echo ""
	@echo "  On your phone (same Wi-Fi):  http://$(LAN_IP):$(PORT)"
	@echo ""
	@echo "  A dark bar sits at the top — tap ابدأ, then follow it for 15s:"
	@echo "    pan with one finger · pinch in and out · tap different ayahs"
	@echo "  Then long-press the JSON, copy it, and paste it into the"
	@echo "  perf-verdict-on-device entry in docs/validation/ledger.json."
	@echo ""
	@echo "  Run it TWICE if you can: once as a browser tab, once from the Home"
	@echo "  Screen install. Standalone gets its own compositor path, and the"
	@echo "  JSON stamps which one you were in."
	@echo ""
	$(WEB) exec vite preview --host --port $(PORT)

.PHONY: perf
perf: ## Run the pan/zoom perf harness (emulated baseline; prints the on-device recipe)
	@echo "  Follow-up ① (gates Loop 4): capture real-device fps — see the recipe this prints."
	$(WEB) perf

# ---------------------------------------------------------------------------
# Validation (the "validate" skill drives these; see .claude/skills/validate/)
#
# Automated tiers live above — this section is the half a machine cannot run and
# the ledger that stops those results from evaporating into prose.
# ---------------------------------------------------------------------------

.PHONY: map
map: ## Where each feature lives:  make map  ·  make map FEATURE=<id> for the walkthrough
	@# docs/map.json is the source; this and the /extend skill are its renderers.
	@# It stores symbols, never line numbers — the `file:line` printed below is
	@# computed now, so it is true now. gate:map (CI + pre-commit) fails the build
	@# if any of it stops resolving, which is the only reason it can be trusted.
	@if [ -n "$(FEATURE)" ]; then \
	  node scripts/gate-map.mjs --feature "$(FEATURE)"; \
	else \
	  node scripts/gate-map.mjs --list; \
	fi

.PHONY: use-cases
use-cases: ## Who uses Hifth and what proves it:  make use-cases  ·  make use-cases ACTOR=<id>
	@# docs/use-cases.json is the source. The map answers "where do I change this";
	@# this answers "what did we promise, and what fails if we break it". Every
	@# entry names a test or a gate — gate:use-cases refuses one that names nothing,
	@# and refuses a pointer or a test title that has stopped resolving.
	@if [ -n "$(ACTOR)" ]; then \
	  node scripts/gate-use-cases.mjs --actor "$(ACTOR)"; \
	else \
	  node scripts/gate-use-cases.mjs --list; \
	fi

.PHONY: use-cases-doc
use-cases-doc: ## Re-render docs/use-cases.md (the mermaid map) from docs/use-cases.json
	@node scripts/build-use-cases.mjs

.PHONY: goals
goals: ## Check every goal page in .claude/goals/ follows the outline (# Tasks with ## Done and ## Open, then # Measuring Success), and the README lists each one
	@node scripts/gate-goals.mjs

.PHONY: goal-numbers
goal-numbers: ## Each goal's numbers counted from the backlog, and whether its goal page still shows the same count (JSON=1 for JSON, CHECK=1 to fail when a page is behind)
	@node .claude/skills/issues/scripts/goal-numbers.mjs $(if $(JSON),--json) $(if $(CHECK),--check)

.PHONY: issues
issues: ## What is still open, worst first:  make issues  ·  make issues ID=<id>  ·  PITCH=1, LAUNCH=1 or SITE=1 for one goal's items  ·  NOGOAL=1 for rows naming none
	@# docs/issues.json is the source, and it is an index: no titles, no
	@# descriptions, no reproductions. Those live in PLAN.md's follow-ups,
	@# performance.md, a design doc's open-questions section, or the validation
	@# ledger — whichever owns the item. What this adds is what none of those can
	@# hold: severity, owner, what blocks it, and the fact that two registers are
	@# describing the same thing. Everything printed below is read out of the
	@# owning document at the moment you run it.
	@if [ -n "$(ID)" ]; then \
	  node scripts/gate-issues.mjs --id "$(ID)"; \
	elif [ -n "$(PITCH)" ]; then \
	  node scripts/gate-issues.mjs --list --pitch; \
	elif [ -n "$(LAUNCH)" ]; then \
	  node scripts/gate-issues.mjs --list --launch; \
	elif [ -n "$(SITE)" ]; then \
	  node scripts/gate-issues.mjs --list --site; \
	elif [ -n "$(NOGOAL)" ]; then \
	  node scripts/gate-issues.mjs --list --no-goal; \
	else \
	  node scripts/gate-issues.mjs --list; \
	fi

.PHONY: box-sweep
box-sweep: core ## Draw every ayah box the pen cannot draw as lines, on its page → docs/design/ayah-box-sweep.html
	@node scripts/build-box-sweep.mjs

.PHONY: arabic-number-review
arabic-number-review: ## A hafiz's sheet to confirm the Arabic plural forms → docs/design/arabic-number-agreement-review.html
	@node scripts/build-arabic-number-review.mjs

.PHONY: issues-doc
issues-doc: ## Re-render docs/issues.md from docs/issues.json and its four registers
	@node scripts/build-issues-doc.mjs

.PHONY: tasks
tasks: ## What is still open, by whose turn it is:  make tasks
	@# The same facts as `make issues`, cut the other way. Worst-first is the
	@# order you want when you are choosing what to fix; whose-turn-is-it is the
	@# order you want when you have an hour and are asking what only you can
	@# move. Two of the three registers it reads — the open decisions and the
	@# checks a machine cannot run — appear in the issue index only as bare
	@# identifiers, so this is the only page that shows them by name.
	@node scripts/gate-tasks.mjs --list

.PHONY: backlog
backlog: tasks-doc ## Rebuild docs/backlog.md — every open item in full, on one page

.PHONY: roadmap
roadmap: ## Rebuild docs/roadmap.md: the backlog sorted now, next and later (later = waiting on something)
	@command -v intent >/dev/null || { echo "✗ the intent tool is not installed (intent-manager plugin)"; exit 1; }
	@intent roadmap --print > docs/roadmap.md
	@echo "docs/roadmap.md: $$(grep -m1 'open task' docs/roadmap.md)"

.PHONY: tasks-doc
tasks-doc: ## Re-render docs/backlog.md, every open item in full, and docs/waiting-on-you.md, what only you can move
	@node scripts/build-tasks-doc.mjs
	@node scripts/build-waiting-doc.mjs

.PHONY: local-pages post-merge
local-pages: ## Build the pages that are never checked in: docs/backlog.md, docs/issues.md and docs/waiting-on-you.md
	@node scripts/build-local-pages.mjs

post-merge: local-pages ## Everything done after a pull or a merge — the post-merge hook runs exactly this

.PHONY: board
board: ## Copy the backlog onto the GitHub project board (github.com/users/omars-lab/projects/2), one way
	@node .claude/skills/issues/scripts/sync-project-board.mjs

.PHONY: board-dry
board-dry: ## Say what `make board` would add, change or move to Done, without touching the board
	@node .claude/skills/issues/scripts/sync-project-board.mjs --dry-run

.PHONY: waiting-shots
waiting-shots: build ## Photograph each open decision's options page for docs/waiting-on-you.md, then rebuild the note
	@# The public build, never the pitch one: the pictures are checked in and
	@# served from the site like every other page under docs/.
	@node scripts/shoot-waiting.mjs
	@node scripts/build-waiting-doc.mjs

.PHONY: etl-scripts-doc
etl-scripts-doc: ## Re-render docs/design/etl-scripts.md from the scripts on disk and the code map
	@node scripts/build-etl-scripts.mjs

.PHONY: decisions
decisions: ## What has been decided and what is still open:  make decisions  ·  make decisions ID=<id>
	@# docs/decisions.json is the source, and like the issue catalog it is an
	@# index: the only prose it stores is the question, in plain words, because
	@# the records' own titles are sentences and nobody scans a directory of
	@# sentences to find their question. Everything else — the title, the answer,
	@# the argument — is read out of the record that owns it as you run this.
	@if [ -n "$(ID)" ]; then \
	  node scripts/gate-decisions.mjs --id "$(ID)"; \
	else \
	  node scripts/gate-decisions.mjs --list; \
	fi

.PHONY: decisions-doc
decisions-doc: ## Re-render docs/decisions/README.md from docs/decisions.json
	@node scripts/build-decisions-doc.mjs

.PHONY: app-links-doc
app-links-doc: core ## Re-render docs/design/app-url-scheme.html from the app's URL contract (the OpenAPI file); inlines core's link builder
	@node scripts/build-app-url-scheme.mjs

.PHONY: app-links-ui
app-links-ui: app-links-doc ## Browse the app's URL contract in Swagger UI (serves docs/design on :4175 and opens it)
	@# The readable page is the one that ships; this is the same JSON in the
	@# viewer API readers already know, for checking a change to the contract
	@# by eye. Holds the terminal until Ctrl-C. APP_LINKS_PORT=… to move it.
	@node scripts/build-app-url-scheme.mjs --serve

.PHONY: render-docs
render-docs: use-cases-doc issues-doc tasks-doc decisions-doc etl-scripts-doc app-links-doc ## Re-render every generated register page (the pre-commit hook refuses a stale checked-in one)

.PHONY: validate
validate: ## Outstanding manual checks — or one check's full runbook:  make validate CHECK=<id>
	@# The edge coverage table rides along with the outstanding-checks list
	@# because it answers the same question about the one tier no gate can
	@# reach: not "how much has been audited" but "which kinds of edge has
	@# nobody ever looked at". A class with no verdict in it is a class where
	@# a wrong pair survives every check this repo has.
	@if [ -n "$(CHECK)" ]; then \
	  node scripts/gate-validation.mjs --check "$(CHECK)"; \
	else \
	  node scripts/gate-validation.mjs; \
	  node scripts/gate-verified-edges.mjs; \
	  node packages/etl/scripts/sample-edges.mjs --coverage; \
	fi

.PHONY: rescore
rescore: ## Re-score a committed ruling from its seed and check it against its receipt:  make rescore RULING=<id>  ·  make rescore (lists them)
	@# The one command an outsider runs to get our number, or not. It rebuilds
	@# the sitting from the committed seed, applies the committed answers, runs
	@# the scorer again and prints — recorded beside recomputed — the input
	@# fingerprint, the code fingerprint and the headline. Exit 0 only when all
	@# three agree. A ruling with no receipt beside it is unstamped and stops;
	@# a settled table cannot be rebuilt from committed bytes and says so.
	@# Someone on the project writes the receipt once:
	@#   node packages/etl/scripts/replay-ruling.mjs <id> --record
	@if [ -n "$(RULING)" ]; then \
	  node packages/etl/scripts/replay-ruling.mjs "$(RULING)"; \
	else \
	  node packages/etl/scripts/replay-ruling.mjs --list; \
	fi

.PHONY: validate-auto
validate-auto: ## Run the machine half of the manual checks:  make validate-auto [CHECK=<id>]
	@# Runs each check's declared `evidence.run` and writes the real exit code to
	@# docs/validation/evidence/<id>.json. Those records are what let `make
	@# validate` and the guide strike a runbook step off — so they are produced
	@# by the command, never hand-written, exactly like `make shots`.
	@#
	@# NOT in `make ci` or `pnpm gates`, and it exits 0 even when a producer goes
	@# red. Same reasoning as `make source-offer`, which is one of the producers:
	@# these commands reach the network and the answer is a finding, not a broken
	@# build. `gate:validation` is what fails, and it fails on the ledger lying
	@# about its evidence — never on the evidence being bad news.
	@node scripts/validate-auto.mjs $(if $(CHECK),--check "$(CHECK)",)

.PHONY: guide
guide: ## Render the runbooks to docs/validation/guide.html and serve them to your phone
	@# The checks happen with a phone in one hand; the instructions have always
	@# lived in a terminal the phone cannot see. Same source as `make validate`
	@# CHECK=<id> — docs/validation/ledger.json — rendered for the device.
	@# Diagrams are drawn to SVG first (only new ones), so the page stays one
	@# file that opens offline on a phone.
	@node scripts/render-diagrams.mjs
	@LAN_IP="$(LAN_IP)" node scripts/build-validation-guide.mjs --serve

.PHONY: guide-doc
guide-doc: ## Redraw docs/validation/guide.html and its diagrams, without serving them
	@# What the validation check asks for when the ledger changed. `make guide`
	@# draws the same page and then serves it, which never returns (2026-11-19).
	@node scripts/render-diagrams.mjs
	@node scripts/build-validation-guide.mjs

.PHONY: session
session: ## Work one check with the answers banked as you go:  make session CHECK=<id>
	@# `make guide` is the reading surface — every check, tickable, nothing
	@# written down. This is the writing one: a single check, and every box you
	@# tick and every note you type lands in a transcript under
	@# docs/validation/sessions/ the moment you make it.
	@#
	@# The gap it closes is an ordering problem, not a documentation one. The
	@# ledger's `result` has always been typed on the laptop after the walkthrough
	@# is over, so whatever you noticed at step four survives only if you were
	@# still holding it at step ten. Here the observation is on disk while the
	@# step is still in front of you, and `make record` at the end summarises a
	@# file instead of a memory.
	@#
	@# Resumes an unbanked transcript by default; NEW=1 starts a fresh one.
	@test -n "$(CHECK)" || { echo "usage: make session CHECK=<id>   (ids: make validate)"; exit 2; }
	@# `$(origin PORT)`, not `$(PORT)`. This file already defines PORT := 7123 for
	@# the preview server, so a plain `$(if $(PORT),…)` is always true and pins
	@# every session to the app's own port. That is not just a clash: macOS `open`
	@# reuses an existing tab pointed at the same URL without reloading it, so a
	@# stale preview tab from an earlier `make phone-perf` comes to the front
	@# looking like the session, and the session is what gets blamed. Only a PORT
	@# given on the command line counts as one the user asked for.
	@LAN_IP="$(LAN_IP)" node scripts/session.mjs --check "$(CHECK)" \
	  $(if $(NEW),--new,) $(if $(filter command line,$(origin PORT)),--port $(PORT),)

.PHONY: record
record: ## Bank a manual result:  make record CHECK=<id> RESULT='the verdict, in words'
	@test -n "$(CHECK)" || { echo "usage: make record CHECK=<id> RESULT='<the verdict>'"; exit 2; }
	@node scripts/record-validation.mjs --check "$(CHECK)" --result "$(RESULT)" \
	  $(if $(STATUS),--status $(STATUS),) $(if $(ON),--on $(ON),)

.PHONY: deploy-cloudflare
deploy-cloudflare: ## Publish to Cloudflare Pages from this machine (GitHub Pages is the default; see .github/workflows/deploy.yml)
	@# Not how Hifth normally ships. A push to main deploys to GitHub Pages by
	@# itself, and the same workflow will publish to Cloudflare on request
	@# (Actions › Deploy › Run workflow › target: cloudflare) — from a fresh
	@# clone, which is the safer of the two.
	@#
	@# This target is the third door: a laptop, wrangler's own login, no CI. It
	@# exists because the day you need it is a day GitHub is the thing that is
	@# broken, and a documented command is worth more then than a correct one you
	@# have to reconstruct. Kept in the front door rather than a comment so it is
	@# read occasionally instead of discovered never.
	@#
	@# The dirty-tree refusal is not tidiness. Hifth is GPL-3.0-or-later and a
	@# static deploy conveys the program, so the bundle bakes in the commit its
	@# reader is offered (apps/web/vite.config.ts sourceCommit()). Off CI there is
	@# no CF_PAGES_COMMIT_SHA or GITHUB_SHA, so that falls back to `git rev-parse
	@# HEAD` — which names a commit that does not contain the uncommitted changes
	@# being published. The colophon would then offer corresponding source that
	@# does not correspond, which is the §6 failure this repo already spent a
	@# follow-up closing. Cheaper to refuse than to explain.
	@git diff --quiet && git diff --cached --quiet || { \
	  echo "  refusing: the working tree is dirty, so the commit baked into the"; \
	  echo "  bundle would not be the source it offers its reader. Commit first."; \
	  exit 2; \
	}
	@echo "  deploying $$(git rev-parse --short HEAD) to Cloudflare Pages project 'hifth'"
	$(CORE) build
	$(WEB) build
	cd apps/web && $(PNPM) dlx wrangler pages deploy dist --project-name hifth

# hifth.app: the front page at the root, the app under /read/, on the Cloudflare account
# that holds the domain. The script and its tests live in the deploy-site skill.
RELEASE := node .claude/skills/deploy-site/scripts/release-hifth-app.mjs

.PHONY: hifth-app-check hifth-app-serve hifth-app-publish hifth-app-verify hifth-app-list-count hifth-app-list-door hifth-app-invites hifth-app-dev-keys hifth-app-source db-logins-check
hifth-app-serve: ## Serve hifth.app on this laptop at http://127.0.0.1:7124, with page comments (the app at /read/, the form with test keys); ARGS=--no-build reuses the last build
	@$(RELEASE) prepare $(ARGS)
	@echo "hifth.app on this laptop, with comments: http://127.0.0.1:7124/ (the app is at /read/)"
	@.page-comments/run serve --port 7124 --behind '$(RELEASE) serve --port {port}'

hifth-app-check: ## Build hifth.app's release folder and refuse it if anything but the bare minimum is in it
	@$(RELEASE) check $(ARGS)

hifth-app-publish: ## Check, keep the live release's app files, upload to hifth.app with the saved keys, then look at the live site; ARGS=--no-carry for the very first upload only
	@dotenvx run --quiet -- $(RELEASE) publish $(ARGS)

DESIGN_SITE := node .claude/skills/deploy-site/scripts/design-site.mjs
.PHONY: design-site-setup design-site-publish design-site-scan design-site-verify design-site-behind
design-site-setup: ## The design pages' own site (design.hifth.app): say what is in place; ARGS=--make adds what is missing (project, address, record), never replacing a record
	@dotenvx run --quiet -- $(DESIGN_SITE) setup $(ARGS)

.PHONY: site-setup site-check
site-setup: ## Any Hifth site with a settings file (SITE=contribute, teach): say which parts are in place online; ARGS=--make adds what is missing, never replacing anything
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/hifth-site.mjs setup "$(SITE)" $(ARGS)

site-check: ## Put together what a site's upload would send and build its server code, here on the laptop (SITE=contribute)
	@node .claude/skills/deploy-site/scripts/hifth-site.mjs check "$(SITE)"

design-site-publish: ## Upload the design pages from a clean copy of origin/main (COMMIT=<sha> to try a committed change first) to design.hifth.app with the saved keys, then check every page answers
	@dotenvx run --quiet -- $(DESIGN_SITE) publish $(if $(COMMIT),--commit $(COMMIT))

design-site-scan: ## Look through the design pages for keys, private ids and addresses, sending nothing (COMMIT=<sha> for a committed change); the publish runs it first
	@$(DESIGN_SITE) scan $(if $(COMMIT),--commit $(COMMIT))

design-site-verify: ## Check every design page answers on design.hifth.app
	@$(DESIGN_SITE) verify

design-site-behind: ## Say whether design.hifth.app is behind main: counts the page changes merged since the last upload (no keys needed)
	@$(DESIGN_SITE) behind

hifth-app-put-back: ## Put the previous hifth.app release back, then look at the live site; ARGS=list shows the releases, ARGS="run --dry" or ARGS="run --to <commit>"
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/put-back.mjs $(or $(ARGS),run)

hifth-app-source: ## Put a release's source in the public source repo (TO=<repo address>, COMMIT=<released commit>, default main), as one commit with no history, tagged by release
	@test -n "$(TO)" || { echo "usage: make hifth-app-source TO=<public source repo address> [COMMIT=<released commit>]"; exit 2; }
	@node .claude/skills/deploy-site/scripts/release-source.mjs publish --to "$(TO)" $(if $(COMMIT),--commit "$(COMMIT)")

hifth-app-verify: ## Look at live hifth.app: pages answer, the app is this commit, no development address serves anything
	@$(RELEASE) verify $(ARGS)

hifth-app-list-count: ## How many people are on hifth.app's Mac-app list, and how many still to confirm; never shows an address. ARGS=--local counts the copy on this laptop
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/list-count.mjs $(ARGS)

hifth-app-list-ready: ## Is everything the sign-up list needs in place? The mail record, Resend's records, the saved settings by name, and the database door; one line each, names and states only (also runs at session start)
	@node .claude/skills/deploy-site/scripts/list-ready.mjs

hifth-app-list-door: ## Can hifth.app's sign-up form reach its list? Asks the list's Data API for a function that does not exist; reads and writes nothing, prints the status only
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/list-door.mjs

db-logins-check: ## Does each laptop tool's own database login let it in? One word per saved address (connects, refused, missing); never shows an address
	@dotenvx run --quiet -- node .claude/skills/secrets/scripts/db-connects.mjs --logins

.PHONY: db-login-enable
db-login-enable: ## Turn a tool's database login on with a new password and save its address, never shown: LOGIN=all|loader|reader|counter|backup. Writes to the live database; owner's yes first
	@node .claude/skills/manage-database/scripts/db-login-enable.mjs $(LOGIN)

.PHONY: db-door-log
db-door-log: ## Read the live web door's own log, each kind of line once, ids and addresses blanked; reading only: SINCE=2h
	@node .claude/skills/manage-database/scripts/db-door-log.mjs $(SINCE)

.PHONY: live-check
live-check: ## Run the daily live check now: the store check and the door test, logged to ~/Library/Logs/hifth-live-check.log, alert if wrong; reading only
	@node .claude/skills/manage-database/scripts/live-check.mjs run

hifth-app-apple-key: ## Are the Sign in with Apple key, its id and the team id saved on hifth.app's Cloudflare project? Prints set or not set only. ARGS="--save <AuthKey_<id>.p8>" (owner, own terminal) sends them
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/apple-sign-in-key.mjs $(ARGS)

hifth-app-site: ## hifth.app's project before the first upload: ARGS="[--attach] [--point] [--dmarc] [--spf-tidy] [--google-verify LINE] [--no-counting] [--cache] [--limits] [--send TURNSTILE_SECRET,…]"; names and set or not set only; the account is the saved one
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/site-setup.mjs $(ARGS)

hifth-app-ready: ## Is hifth.app ready for its first upload? One line per thing it needs (project, domain, each site setting, spam-check widget, main's front page), names and yes or no only
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/first-upload.mjs

list-key-rotate: ## New key for hifth.app's email list: its hash to the live list, the key to .env(.encrypted) and the site, never shown.; after the next upload ARGS="--retire" drops older keys
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/list-key-rotate.mjs $(ARGS)

list-settings-save: ## The email list's address and browser key (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY): read from the linked Supabase project, saved to .env(.encrypted) and sent to the site, never shown.
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/list-settings-save.mjs $(ARGS)

hifth-app-invites: ## Makes invite codes for sign-in's tester stage and the line for the SIGN_IN_INVITES setting. The owner runs it; the codes are shown once. ARGS="--count 12"
	@node .claude/skills/deploy-site/scripts/invite-codes.mjs $(ARGS)

hifth-app-dev-keys: ## Makes developers' keys for the shared dev@hifth.app account and the line for the SIGN_IN_DEV_TOKENS setting. The owner runs it; the keys are shown once. ARGS="--count 3"
	@node .claude/skills/deploy-site/scripts/invite-codes.mjs --dev $(ARGS)

# Copies of what readers gave hifth.app (the Mac-app list, and accounts once sign-in is
# merged), kept on this laptop outside every repo. Counts only on screen.
BACKUP := node .claude/skills/deploy-site/scripts/backup-reader-data.mjs
.PHONY: hifth-app-backup hifth-app-backup-drill hifth-app-backup-status
hifth-app-backup: ## Copy readers' data off its hosts to this laptop, check each copy's rows against the store; the owner says yes before the first real one. ARGS="--out <folder>"
	@dotenvx run --quiet -- $(BACKUP) run $(ARGS)

hifth-app-backup-drill: ## Practise the whole copy and restore on made-up rows, here only (needs Docker, and wrangler for the accounts half); ARGS="--accounts-migrations <folder>" practises accounts before sign-in is merged
	@$(BACKUP) drill $(ARGS)

hifth-app-backup-status: ## How old the last copy of readers' data and the last practised restore are; fails past ARGS="--max-days 2"
	@$(BACKUP) status $(ARGS)

# Copies are locked, kept 30 days, and also go to the private iCloud folder, once a day
# (owner, 2026-12-08). The daily job holds only the half of the key that locks.
.PHONY: hifth-app-backup-key hifth-app-backup-open hifth-app-backup-daily hifth-app-backup-install
hifth-app-backup-key: ## The owner, once, in their own terminal: make the key pair copies are locked with, and put the unlock half in LastPass
	@$(BACKUP) key

hifth-app-backup-open: ## The owner: unlock the newest real copy, check it matches what was copied, then delete the opened files
	@$(BACKUP) open $(ARGS)

hifth-app-backup-daily: ## What the daily job runs: copy, check, lock, and send the locked copies to iCloud
	@PATH="$(NVMRC_BIN):$$PATH" dotenvx run --quiet -- $(BACKUP) run --mirror

hifth-app-backup-install: ## Install the daily job (from the main checkout); ARGS=--remove takes it out
	@python3 .claude/skills/deploy-site/scripts/install-daily-backup.py $(ARGS)

# The live database is pushed only through these two, each after a fresh, checked copy of readers'
# data and with a practised restore no older than a month (owner, 2026-12-08: pushes are fine "if
# our script auto backs up / we can easily restore"). They are the only pushes the settings allow.
HIFTH_SUPA := supabase --profile ~/.supabase/profiles/hifth.yaml
.PHONY: permissions-check
permissions-check: ## Every permission rule in .claude/settings*.json has a reason in .claude/permissions.md, and every reason a rule
	@python3 ~/Workspace/git/oeid-claude-plugin-marketplace/plugins/config-manager/skills/claude-permissions/scripts/permissions.py check --dir .claude

.PHONY: db-push db-config-push db-backup-before-push
# wrangler, which copies the sign-in database, refuses the laptop's default Node (v18), so the copy
# runs on the version .nvmrc names, whatever node the shell has.
NVMRC_BIN := $(lastword $(sort $(wildcard $(HOME)/.nvm/versions/node/v$(shell cat .nvmrc).*/bin)))
db-backup-before-push:
	@test -n "$(NVMRC_BIN)" || { echo "ev=node_missing fix='nvm install the version in .nvmrc'"; exit 1; }
	@PATH="$(NVMRC_BIN):$$PATH" dotenvx run --quiet -- $(BACKUP) run --only list
	@PATH="$(NVMRC_BIN):$$PATH" $(BACKUP) status --max-days 30

db-push: db-backup-before-push ## Push new migrations to the live database, after a fresh checked copy of readers' data; previews first
	@$(HIFTH_SUPA) db push --remote --dry-run
	@$(HIFTH_SUPA) db push --remote --yes

db-config-push: db-backup-before-push ## Push supabase/config.toml settings to the live project, after a fresh checked copy; prints the change first
	@echo n | $(HIFTH_SUPA) config push || true
	@$(HIFTH_SUPA) config push --yes

hifth-app-turnstile: ## Does hifth.app's spam-check widget exist? Prints its public site key. ARGS=--make makes it and saves its secret; never prints the secret or the token
	@python3 .claude/skills/deploy-site/scripts/turnstile-widget.py $(ARGS)

# The list's database part (supabase/migrations/*notify_list.sql), checked against a local
# copy as the public key sees it. They run on the Mac Studio, in a new database that is removed
# after. HIFTH_DB_TESTS=here runs them on this Mac: `supabase start` first. Other servers on this laptop
# can hold Supabase's usual ports; run a copy elsewhere and name its folder with
# SUPABASE_WORKDIR (the deploy-site skill says how).
SUPABASE_WORKDIR ?= .
.PHONY: notify-db-test
notify-db-test: ## Check who can reach what in the database, in a test database on the Mac Studio (HIFTH_DB_TESTS=here: on this Mac's copy): its own tests, then the public door from outside
	@SUPABASE_WORKDIR=$(SUPABASE_WORKDIR) node scripts/db-tests-before-push.mjs --always

.PHONY: db-tests-before-push
db-tests-before-push: ## The same database access tests, run by the commit and the push when they change anything under supabase/
	@SUPABASE_WORKDIR=$(SUPABASE_WORKDIR) node scripts/db-tests-before-push.mjs

.PHONY: app-tests-before-push
app-tests-before-push: ## The app's own tests (iPad, iPhone, Mac), run by the push when it changes anything under native/ (ARGS=--always to run them whatever changed)
	@node scripts/app-tests-before-push.mjs $(ARGS)

.PHONY: hifth-app-tidy-live
hifth-app-tidy-live: ## Put the list's daily tidy live on hifth.app's Cloudflare account: upload the Worker, then send its three settings as secrets, never printed
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/tidy-live.mjs

.PHONY: hifth-app-tidy-runs
hifth-app-tidy-runs: ## Did the list's daily tidy run and finish? One read-only question to Cloudflare per day of the last week (ARGS="--days 14"); prints dates and results only
	@dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/tidy-runs.mjs $(ARGS)

.PHONY: hifth-app-tidy-try
hifth-app-tidy-try: ## Run the list's daily tidy once on this laptop, against the local Supabase copy, and say how many it removed; nothing reaches Cloudflare
	@SUPABASE_WORKDIR=$(SUPABASE_WORKDIR) node .claude/skills/deploy-site/scripts/try-tidy.mjs $(ARGS)

.PHONY: shots
shots: ## Recapture the guide's screenshots from the real app into docs/validation/shots/
	@# Two passes, because the perf probe is a build-time flag and not a URL
	@# param (src/main.tsx) — deliberately, so a readable param can never put a
	@# measurement slab over someone's mushaf. So the probe shots need their own
	@# bundle, and it is a throwaway: the plain build at the end is what stops a
	@# probe dist being left behind for `make phone` or a deploy to pick up.
	$(CORE) build
	VITE_PERF_PROBE=1 $(WEB) build
	HIFTH_SHOTS=1 $(WEB) exec playwright test --project=shots --grep @probe
	$(WEB) build
	HIFTH_SHOTS=1 $(WEB) exec playwright test --project=shots --grep @app
	node scripts/build-validation-guide.mjs
	@echo ""
	@echo "  Screenshots refreshed. Review them before committing — they are"
	@echo "  documentation, so a wrong one teaches a wrong expectation."
	@echo ""

.PHONY: landing-shots
landing-shots: ## Retake the front page's pictures from the plain app into apps/landing/shots/
	@# The plain build only: the pitch build can show The Study Quran's text,
	@# and hifth.app is public. The release refuses a picture named for the pitch.
	$(CORE) build
	$(WEB) build
	HIFTH_LANDING_SHOTS=1 $(WEB) exec playwright test --project=landing-shots --retries=0
	@ls -l apps/landing/shots/
	@echo ""
	@echo "  Look at every picture before using it on the front page."
	@echo ""

.PHONY: source-offer
source-offer: ## Follow the GPL §6 offer as a stranger would:  make source-offer URL=<deployed>
	@# NOT part of `make ci` or `pnpm gates`, and the script is named `check-`
	@# rather than `gate-` to say so: it reaches the public internet, and a check
	@# that can go red because GitHub is having a bad morning does not belong in
	@# front of every commit. Same reasoning that cancelled the KFGQPC watcher.
	@#
	@# Anonymous by construction — no gh, no token. Signed in as ourselves a
	@# private repo looks public, which is the exact failure the manual runbook
	@# opens a private window to avoid.
	@#
	@# With URL=<deployed> it also reads what the deployed bundle actually
	@# offers, which is the only form of this question that can be answered
	@# about a build we are not sitting next to.
	@node scripts/check-source-offer.mjs $(if $(URL),--url $(URL),) $(if $(COMMIT),--commit $(COMMIT),)

.PHONY: audit-edges
audit-edges: ## Draw a seeded sample of edges for a mushaf spot-audit:  make audit-edges N=20 SEED=1
	@# node directly, not `pnpm sample:edges --`: pnpm forwards the separator
	@# itself, and the extra "--" lands in argv where the flag parser sees it.
	@#
	@# NEW=1 skips pairs a verdict already settles. COVERAGE=1 shows which
	@# classes have never been looked at. UNIFORM=1 draws flat instead of
	@# stratified — for when the *rate* of bad edges is the question, though
	@# gate:edges already carries the rate on every commit.
	@node packages/etl/scripts/sample-edges.mjs \
	  $(if $(N),--n $(N),) $(if $(SEED),--seed $(SEED),) $(if $(NEW),--skip-verified,) \
	  $(if $(UNIFORM),--uniform,) $(if $(COVERAGE),--coverage,)

.PHONY: probe-reference
probe-reference: core ## A second opinion on the print: make probe-reference [PAGES=1] [ALL=1]
	@# Bare: which published references answer today, measured now. PAGES=1
	@# diffs 24 sampled pages of our ayah→page table against an independently
	@# published one; ALL=1 does all 604 and prints only what disagrees.
	@#
	@# NOT in `make ci` and never will be, for the reason SOURCES.md already
	@# gives about the quran-meta tables: a gate that reaches the network fails
	@# when a host is down, which teaches everyone to skip it. Same reasoning
	@# that cancelled the KFGQPC watcher and named `check-source-offer.mjs`
	@# `check-` instead of `gate-`. This one is `probe-` for the same reason.
	@#
	@# Verse KEYS only — no `fields` parameter, so no Quran text crosses the
	@# wire. See .claude/skills/mushaf-reference/SKILL.md for what a reference
	@# can settle, what it cannot, and which archive.org scans are the wrong
	@# qira'a to compare against.
	@node scripts/probe-reference.mjs \
	  $(if $(PAGES)$(ALL),--page-table,) $(if $(ALL),--all --quiet,)

.PHONY: probe-qul-v2
probe-qul-v2: core ## A fourth witness on the print: make probe-qul-v2 DB=<path to QUL V2 layout SQLite>
	@# Checks every surah's first-ayah page, plus 604 pages / 15 lines, against
	@# QUL's V2/1421H layout authority — the resource PROVENANCE.md matched our
	@# edition to. The opposite direction from `probe-reference`: that one uses a
	@# V1 table as a fingerprint and must DISAGREE on 36 pages; this reads the V2
	@# authority direct and must AGREE everywhere.
	@#
	@# NOT in `make ci`, same as probe-reference: the layout export is a
	@# login-gated download the repo never vendors (zero QUL bytes), so the file
	@# is PASSED IN and read in place. A gate could never see it.
	@#
	@# Needs node's experimental SQLite reader, present in the pinned v22.22.3.
	@node --experimental-sqlite scripts/probe-qul-v2-layout.mjs $(if $(DB),--db $(DB),)

.PHONY: probe-qul
probe-qul: core ## Do the outside library's rulers agree with our numbers? make probe-qul [WRITE=1]
	@# Reads the QUL exports cached in gitignored `.cache/qul*/` and cross-checks
	@# three of them against what we ship: page layout (V2 / id 10, never V1),
	@# juz boundaries, and the two similarity corpora. Bare run prints agreement
	@# numbers; WRITE=1 refreshes the numbers-only pin under packages/etl/data/qul/.
	@#
	@# `probe-`, not `gate-`, for the same reason as probe-reference above: it
	@# needs a local cache the repo does not carry, so it can only pass by being
	@# unable to look. A missing cache makes it skip that section and exit 0. It
	@# ships zero QUL bytes and pins only ids / verse keys / counts — see the
	@# qul-reliance decision and the leverage-qul skill for the guardrails.
	@node packages/etl/scripts/probe-qul-rulers.mjs $(if $(WRITE),--write,)

.PHONY: ingest-qul
ingest-qul: ## Load the held QUL copy into the store: make ingest-qul [PAGES=1] [WORDS=1] [DRY=1] [LICENCE=1]
	@# Fills the database we run (option D of the qul-reliance decision) from the
	@# gitignored QUL cache. PAGES=1 loads the positions-only page map — page,
	@# line, line kind, and each ayah line's first/last word ids, no text — and
	@# runs freely. WORDS=1 loads the one text-bearing table and REFUSES unless
	@# LICENCE=1 is set AND the ledger's per-resource licence check has cleared,
	@# because that copy is bytes we hold and the licence has not been read yet.
	@#
	@# It signs in as qul_loader, whose address is saved as SUPABASE_QUL_LOADER_URL
	@# (make env-set); this target enters no credential. A missing cache makes either half skip and
	@# exit 0, so a clean checkout is never red. DRY=1 prints what it would do and
	@# writes nothing. See the qul-reliance record and the qul-store map node.
	@dotenvx run --quiet -- node packages/etl/scripts/ingest-qul-supabase.mjs \
	  $(if $(PAGES),--pages,) $(if $(WORDS),--words,) \
	  $(if $(DRY),--dry-run,) $(if $(LICENCE),--licence-cleared,)

QUL_STORE := node .claude/skills/leverage-qul/scripts/qul-store.mjs

.PHONY: qul-store-check
qul-store-check: ## Is the store still closed? Row rules, no public rights, no sign-ups, SSL, live settings match supabase/config.toml
	@# Goes through the Supabase command line's own login (the hifth profile), so
	@# it needs no database password. Prints counts and settings, never a row.
	@$(MAKE) -s qul-store-posture
	@# Then the same door tried from outside, as a visitor's browser would.
	@$(MAKE) -s db-front-door-live

.PHONY: qul-store-posture
qul-store-posture: ## The first half of qul-store-check alone: rights, row rules, sign-ups, SSL and settings, without the door test
	@$(QUL_STORE) posture $(if $(PROFILE),--profile $(PROFILE),)

.PHONY: db-front-door-live
db-front-door-live: ## Try the live database's public door from outside with the site's public key: only the sign-up functions answer, every table refuses. Reads only; prints no key or address
	@dotenvx run --quiet -- node scripts/db-front-door.mjs --live

.PHONY: qul-store-fingerprint
qul-store-fingerprint: ## Row count and a content fingerprint per store table: make qul-store-fingerprint [PROFILE=hifth] [WORKDIR=.]
	@$(QUL_STORE) fingerprint $(if $(PROFILE),--profile $(PROFILE),) $(if $(WORKDIR),--workdir $(WORKDIR),)

.PHONY: qul-store-load
qul-store-load: ## Load a data-only backup into an EMPTY store, in one transaction: make qul-store-load BACKUP=<file.sql>
	@test -n "$(BACKUP)" || { echo "usage: make qul-store-load BACKUP=<file.sql>" >&2; exit 2; }
	@$(QUL_STORE) load --backup "$(BACKUP)" $(if $(PROFILE),--profile $(PROFILE),)

.PHONY: qul-store-compare
qul-store-compare: ## Do two stores hold the same rows? make qul-store-compare FROM_PROFILE=<name> FROM_WORKDIR=<dir>
	@test -n "$(FROM_PROFILE)" -a -n "$(FROM_WORKDIR)" || { echo "usage: make qul-store-compare FROM_PROFILE=<name> FROM_WORKDIR=<dir>" >&2; exit 2; }
	@$(QUL_STORE) compare --from-profile $(FROM_PROFILE) --from-workdir "$(FROM_WORKDIR)" $(if $(PROFILE),--profile $(PROFILE),)

# ---------------------------------------------------------------------------

.PHONY: help
help: ## List targets (this)
	@echo "Hifth — make targets:"
	@echo ""
	@grep -hE '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
	  | sort \
	  | awk 'BEGIN{FS=":.*?## "}{printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'
	@echo ""
	@echo "  Loop workflow:  make status | make loop N=2 | make loop-verify N=2"
	@echo "  On device:      make phone | make perf"
	@echo "  Orientation:    make map              (where does each feature live)"
	@echo "                  make use-cases        (what did we promise, and what proves it)"
	@echo "                  make use-cases ACTOR=<id>     (one actor's whole picture)"
	@echo "  Validation:     make validate         (what are we waiting on, and what it blocks)"
	@echo "                  make validate CHECK=<id>      (one check's full runbook, here)"
	@echo "                  make validate-auto            (run the machine half; strikes steps off)"
	@echo "                  make source-offer [URL=…]     (does the GPL §6 offer resolve?)"
	@echo "                  make guide                    (the same runbooks, on your phone)"
	@echo "                  make record CHECK=<id> RESULT='…'  (bank the verdict)"
	@echo "                  make shots                    (recapture the guide's screenshots)"
	@echo "                  make audit-edges N=20 SEED=1  (seeded draw for a mushaf spot-audit)"
	@echo "                  make audit-edges NEW=1        (only pairs no verdict has settled)"
	@echo "                  the full catalogue: .claude/skills/validate/SKILL.md"
	@echo "  Golden images:  make golden        (diff against this platform's baselines)"
	@echo "                  make golden-update (accept new ones — review the PNG diff!)"
	@echo "  Registers:      make render-docs   (re-render the four generated pages the hook checks)"
	@echo "  Bundle size:    make budget-update (accept a new JS baseline — read the diff!)"
	@echo "  Parallel work:  make lock L=build CMD=\"pnpm -r test\" | make lock-status"
	@echo "                  the protocol: docs/PARALLEL-AGENTS.md"

# The Mac / iPad shell: every `app-*` target. Kept in its own file so this one
# stays about the web app; `make help` lists both.
include native/Makefile.native

# The hand-made fixes to the pitch's notes hold the book's words, so git
# ignores them and they live only in the private books folder. This keeps a
# dated copy in a private iCloud folder (owner's choice, 2026-11-08), and
# never anywhere in this repository. Run it after each round of fixes.
NOTE_FIXES ?= $(HOME)/Workspace/git/books/books/study-quran/raw/note-fixes.hand.json
NOTE_FIXES_BACKUP ?= $(HOME)/Library/Mobile Documents/com~apple~CloudDocs/Private/hifth/note-fixes
.PHONY: backup-note-fixes
backup-note-fixes:  ## Copy the pitch's hand-made note fixes to a private iCloud folder, dated
	@test -f "$(NOTE_FIXES)" || { echo "no note fixes at $(NOTE_FIXES)"; exit 1; }
	@mkdir -p "$(NOTE_FIXES_BACKUP)"
	@cp -p "$(NOTE_FIXES)" "$(NOTE_FIXES_BACKUP)/note-fixes.hand.$$(date -u +%Y-%m-%dT%H%M%SZ).json"
	@cp -p "$(NOTE_FIXES)" "$(NOTE_FIXES_BACKUP)/note-fixes.hand.latest.json"
	@echo "backed up to $(NOTE_FIXES_BACKUP)"

.PHONY: letter-lines
letter-lines: ## Drag the lines between a word's letters and see which rule matches them, at http://127.0.0.1:7131/, with page comments (this laptop only)
	@.page-comments/run serve --port 7131 --behind 'node packages/etl/tools/letter-lines/server.mjs --port {port} --front 7131'

# page-comments:begin
.PHONY: comments
comments:  ## Serve the pages with the comment button (development-manager)
	@.page-comments/run serve --target http://127.0.0.1:7122 --port 8767
# page-comments:end

# Adds the Intent- lines to each commit message (intent label-commit).
# Called by the prepare-commit-msg git hook. It never stops a commit.
.PHONY: prepare-commit-msg
prepare-commit-msg:
	@if command -v intent >/dev/null 2>&1; then intent label-commit "$(MSG)" "$(SOURCE)" || true; else echo "intent: the intent tool is not installed, so this commit has no label. Install the intent-manager plugin to label commits." >&2; fi

include env.mk
