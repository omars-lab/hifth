---
date: 2026-12-02
repo: hifth
session: sign-in-setup-questions
branch: word-stack-tap-settles (not pushed)
folded: no
---

## Snags
- `apps/web/e2e/word-stack.spec.ts`: three fixes were tried and run at 170 tests each before anyone measured what the page saw. Recording the press and release times inside the page (20 taps) found the cause in one short run: Playwright's Firefox click reached the page as a 20 to 400 ms press, and 350 ms is the hold limit. Measure first, then fix.
- `docs/issues.json`: a row set back to "open" must drop its `closedBy`, and `docs/issues.md` must be redrawn too (`make issues-doc`), or the commit hook's issue gate refuses it. `make issues tasks-doc` alone does not redraw that page.

## Didn't work
- Skipping a test whose click arrived late: under load a third of the runs skipped, so the check quietly stopped checking.
- A tap built inside the page: the drag library takes pointer capture on the press, which throws for a press the browser did not make.
- Handing the loop page to its session by the name in its log: that name was stale. `~/.claude/sessions/<pid>.json` has the name `SendMessage` takes.
