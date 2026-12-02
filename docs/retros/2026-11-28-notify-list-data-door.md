---
date: 2026-11-28
repo: hifth
session: plan-mac-landing-page
branch: front-page-next
folded: no
---

## Snags
- `apps/landing/lib/notify.test.mjs` and `supabase/tests/notify_list.test.sql` each passed while
  the list could never work: one stands in for Supabase, the other skips the web door. A suspected
  row sat open for 13 days. A test that reads the real settings beside the database changes
  (`list-door.test.mjs`) is what closes that kind of gap; other features that call the database
  over the web want the same.
- `qul-store.mjs posture` (the store check) needs the linked real project, so it can't check a local copy. Its SQL
  had to be piped through psql by hand. It wants a `--db-url` option.
- `scripts/gate-decisions.mjs` runs `builtBy` with no arguments, so a page builder can't take the
  note's name. Renaming the builder to a list of notes (`build-note-pages.mjs`) worked around it.
- 2026-12-01: `supabase start` output saved to a file was a table, not name=value lines, so
  `cut -d= -f1` on it printed the throwaway local keys. Send `supabase start` output to /dev/null
  and read only key names from `supabase status -o json | jq keys`.
- 2026-12-01: `make hifth-app-tidy-try` said "no local copy of the list is running" when the
  real cause was `docker` missing from a hand-set PATH (`/usr/local/bin`). The script threw away
  the status command's error text; it now prints it (`noLocalCopyReason`, with a test).
- 2026-12-01: merging main brought a renamed setting (`[auth.email] enabled`) that this branch's own
  test sample still spelled the old way; the commit hook's full test run caught it.
- 2026-12-02: the PR, the backlog row and the decision page said live visitors get "that didn't
  go through". They get "not open yet": `handleNotify` in `apps/landing/lib/notify.mjs` answers
  that first when no mail sender is set, before the database is ever called. Before saying what a
  user sees, read the handler from its first early return, not from the failing call.
- 2026-12-02: the push's full browser run failed on two specs that fail on main too. In
  `e2e/word-stack.spec.ts`, Firefox under load delivered `page.mouse.click`'s press and release
  more than 350 ms apart, so the app read it as a hold; the press and release are now sent
  together from the page, and the word's drawer gets 20 s for its first load. My first guess (the
  verse still sliding) was wrong; the failure picture showed the hold menu. Run a flaky spec at
  `--workers=6 --repeat-each=3` and open its picture before guessing the cause.
- 2026-12-02: the size buttons lost a press made while the page was still loading, two ways: a
  press before the page's stage existed was dropped (`App.tsx`, now held in `heldZoomRef`), and
  the first landing put the page back at its fitted size (`PageStage.tsx`, `pressRef`). A test that
  holds the page's picture back 1.5 s makes both happen every time.
- 2026-12-02: a guess that an arrow pressed just as a turn lands is lost was wrong. A throwaway
  test that pressed at 12 delays from 0 to 700 ms all passed, so no app fix went in. Sweep the
  timing before writing the fix.
- 2026-12-02: stress runs at 8 Firefox workers are meaningless while other sessions load the
  laptop (load average 121). Check `uptime` first, and judge a flake at the push's own 2 workers.
  The page-lift tests did have two real timing faults: a frame watch with a fixed 4 s that began
  before the drag, and a demand for more than 3 frames in a 420 ms turn.
- 2026-12-02: once the frame watch ran long enough, it caught a real fault the short watch had hidden:
  after a page lift, the laid-down leaf's 1.5 s backup timer lifted it off a page whose drawing had not
  arrived, so the left page showed only "loading". `EdgeGrabRails.tsx` now lets the timer act only when
  no new pages are being waited for, with a 15 s cap that warns. A test that holds page 10's drawing back
  failed in Chrome and Firefox before the fix. A frame list with "null" in it: open the failure picture
  before deciding it is the test's fault.
- 2026-12-02: the commit hook's unit test run failed 3 tests that passed alone minutes earlier: a
  5 s limit covered a fresh import of the whole app, and the timed-out test ran on into the next
  one's shared setup (`pwa.test.ts` uses one module-level harness). The web tests now get 20 s
  (`apps/web/vitest.config.ts`).
- 2026-12-02: the press-and-release-too-far-apart fault from `word-stack.spec.ts` showed up again in
  `verse-gestures.spec.ts`: a quick click on a page corner opened its hold menu in Firefox under
  load. The fix was a copy inside one spec, so the next spec repeated the fault. It is now one shared
  helper, `e2e/quick-click.ts`, used by both. A fix for a kind of test fault goes in a shared helper,
  not one spec.
- 2026-12-02: the two tests that failed on push (a page turned by hand during a run) passed 9 of 9
  locally. The same runs failed two other tests in the file, so a flaky spec gets run whole, not
  only the lines the push named.
- 2026-12-02: moving `verse-gestures.spec.ts`'s `tap()` to `e2e/quick-click.ts` broke the focus-ring
  test 3 of 3: a click sent from inside the page moves no focus. `tap()` uses the real mouse again;
  only the corner quick tap needs the in-page click.
- 2026-12-02: the iPad zoom test that failed on push was an app fault, not test timing. The app always
  opened on page 7 and moved to the address's page once the verse lookup loaded, so page 7's drawing
  was fetched anyway and could land on the open leaf, showing page 7 twice. A page link now opens on
  its own page (`apps/web/src/first-page.ts`); a test in `e2e/deeplink.spec.ts` fails if page 7 is
  fetched for a page-19 link. A throwaway test that logged each frame's pages found it in one run.
  A test that slowed the first data file, page 7's drawing, or both, could not make the double show
  on demand: 18 runs without the fix, never two copies in any frame. It passed both ways, so it was
  not kept. The guard is the fetch test, which does fail without the fix; the push's own iPad runs
  are the watch for the rest.
- 2026-12-02: merging main (#675) clashed with this branch's database change in four ways no file
  conflict showed. Both sides had used the date number 20261201000001 for a change, so ours was
  renamed to run after main's. Main's store check and catalogue test looked only at `public` and
  `notify`, not the list's new section. `scripts/supabase-migrations.test.mjs` did not follow a
  function moved with `set schema`, so it saw main's grants under the old name until it was taught to
  (with a test). And main's `supabase/tests/logins.test.sql` called the list's function by its old
  place; only running the SQL tests on the scratch copy found that. After a merge that touches
  `supabase/`, run `make notify-db-test` on a scratch copy, not only the offline tests.

## Worth copying
- A scratch local Supabase with its own `project_id` and ports (5832x) proved the fix end to end,
  including planted strays the store check must catch, without touching the paused real project.
