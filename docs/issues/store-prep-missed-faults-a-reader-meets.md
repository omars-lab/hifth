# The store-launch checks missed faults a reader meets in the first minutes

*Written 2026-12-28, after the owner asked: "how did we not catch all these usability concerns as
we were preparing for store launch … these are all things that will get users to doubt the
quality of our app as they use it".*

## What happened

On 2026-12-28 the owner used the app the way a reader would: turning pages by the edge and the
corner, and dropping bookmarks. In one sitting they found faults that every check had passed:

- Carrying a page's top corner across, to turn it, dropped a bookmark instead.
- A page lifted by its edge showed blank paper on its back, and no heading, until it landed.
- The page uncovered beneath it had no heading either, mid-turn (found while fixing the first).
- With the iPad upright, a corner carried across turned nothing at all.
- The line counting the pages ("604 of 604") showed even when no page is missing.

None of these is rare. Each one a reader meets in their first minutes.

## Why the checks did not see them

```mermaid
flowchart LR
  A[A feature is built] --> B[Its test drives it alone,<br/>in a browser, with a script]
  B --> C[The walk checks a list<br/>of faults found before]
  C --> D[Store checks: Apple's rules,<br/>privacy, crashes, size]
  D -. "no step" .-> E[Someone just reads and turns<br/>on the real iPad, as a reader]
```

- **Each gesture was tested alone.** The corner was tested as a bookmark, and the edge as a page
  turn. Nothing tested a hand on the corner that means to turn the page: two gestures sharing one
  place.
- **The corner and the edge were tested in browsers, not in the iPad app.** The app's own tests
  swiped a page on the small iPhone, but until 2026-12-28 none touched a corner or an edge in the
  app's own web view. The upright corner fault was found by the first such test, on its first run.
- **The walk looks for what it knows.** The walk checklist grows by one line per fault found, so
  it checks faults that already happened. It never asked "does this feel right?"
- **Store preparation looked at the store's questions.** Apple's rules, privacy, crash reports,
  the listing and the build were checked. "Would a reader trust this after ten minutes?" was on
  no list.

## What changes

- **Done 2026-12-28:** the iPad app's own gesture tests (corner pulled down, corner carried
  across, upright and on its side) run with every push that changes the reading screen.
- **Done 2026-12-28:** each fault above has a test that fails if it comes back, and a line on the
  walk checklist.
- **New:** before any upload to Apple, one "read like a reader" sitting on the real iPad: twenty
  minutes of reading and turning, by every way there is (edge, corner, swipe, keys, the bar),
  upright and on its side, dropping and lifting bookmarks, with no checklist in hand. Each snag
  becomes a backlog row and a test. It is named on the App Store launch goal's checklist.
- **New:** a gesture added where another already lives (the corner, the edge, the page's middle)
  gets a test of each meaning the place now has, side by side.
