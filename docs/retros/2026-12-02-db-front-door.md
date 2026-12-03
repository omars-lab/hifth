---
date: 2026-12-02
repo: hifth
session: sign-in-setup-questions
branch: db-tests-before-push
folded: no
---

## Snags
- Before opening the web door I did not check the open decision `notify-list-data-door` or its pull request (#663). The narrow door, option A, was already built there, and I had drafted a wider one. Look in `docs/decisions.json` and `gh pr list` for the subject first.
- `supabase start` fails with a 503 from the web interface when the settings serve a section the kept local database lacks. The fix is written in `.claude/skills/manage-database/SKILL.md` step 5.
- The gitleaks `supabase-project-address` rule flags a made-up 20-letter id in a `.supabase.co` address inside a test. Test samples need text that is not shaped like an address.
- I ran `git commit -F -` without the heredoc, so all the commit checks ran and then the commit was refused for an empty message: one full check run wasted.

## Worth copying
- Proving an outside test red by changing the real thing (a grant, a table, a served section) and then putting it back caught a gap: GraphQL "not served" (406) was an unknown answer before.
- When two branches fixed the same flaky test in different ways, the kept side was the one whose own notes ruled the other out.
