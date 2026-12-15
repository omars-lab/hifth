# Waiting on a person (RAID log)

One row per decision, action, risk, assumption or issue. A row is an index: `where` points at
the backlog line, page thread, PR or plan section that holds the detail. Edit it with
`raid.py` (task-management-manager, raid-log skill) or by hand; `raid.py check` keeps the shape.
Open rows waiting on Omar are counted on the status line.

| id | kind | status | who | asked | times | question | recommend | where | until | outcome |
|---|---|---|---|---|---|---|---|---|---|---|
| D1 | decision | decided | omar | 2026-12-10 | 1 | Should Cloudflare build and publish hifth.app and the design pages by itself on each merge? | No: keep uploading from the laptop, now that a forgotten upload is caught at session start | backlog hifth-app-builds-itself; docs/design/hifth-app-site.md ⑫ |  | 2026-12-10: Hold: keep uploading from the laptop; Cloudflare does not build on each merge; why: Owner, 2026-12-10: agreed with the recommendation. A forgotten upload is now caught at session start, and building on Cloudflare would mean two new sites, both addresses moved, and connecting the repository in Cloudflare's dashboard. |
| T1 | action | open | omar | 2026-12-10 | 1 | Go through the root review sheet (1,601 words, each decided once): yourself on the page `make own-roots-hub` opens, or someone who knows Arabic morphology | The "same root" panel is off in every build until this is done (2026-12-15). Start with the 88-word blind check of the draft (`make own-roots-sample`): it says whether the 40,608 places the draft settled alone can be trusted. Then do the words you are sure of yourself; leave the hard ones for a scholar | backlog own-root-table, roots-panel-back-on; docs/design/own-root-table.md step 4 and "how does it come back?" |  |  |
| D2 | decision | open | omar | 2026-12-10 | 1 | May each release's source go to a public source repo, until the root panel stops reading the corpus? | Yes, until the review sheet is done | backlog laptop-publish; docs/design/laptop-publish.md |  |  |
| T2 | action | open | omar | 2026-12-10 | 1 | Sign in to Google Postmaster Tools for hifth.app and paste its verification line |  | backlog notify-mail-lands-in-junk |  |  |
| T3 | action | open | omar | 2026-12-10 | 1 | Three test sign-ups to the hifth.app list (Gmail +, Outlook, iCloud Hide My Email), each ended with its leave link |  | backlog notify-mail-lands-in-junk |  |  |
| D3 | decision | open | omar | 2026-12-10 | 1 | Move hifth.app's DMARC from watch-only to quarantine after a month of clean reports? | Yes, if the reports are clean | backlog notify-mail-lands-in-junk | 2027-01-06 |  |
| D4 | decision | open | omar | 2026-12-10 | 1 | May the public root validator compare our root table's totals with the corpus's (counts only, never word by word)? | Wait for the licence reader's answer (question 7 in the licence brief); the validator reads no corpus until then | backlog root-validator-corpus-totals; docs/design/own-root-table.md ②; docs/design/testflight-licence-brief.md question 7 |  |  |
| T4 | action | open | omar | 2026-12-12 | 1 | Open hifth.app in Chrome on an Android phone and see whether the verify-you-are-human box under the sign-up form shows whole (1 minute) | Look once; a picture if it is cut | backlog notify-check-box-cut-on-phone; manual-testing item 32 |  |  |
