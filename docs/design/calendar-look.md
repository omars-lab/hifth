# How should the calendar show a day?

*Asked 2026-11-12: every day you opened anything was the same flat colour, so a day of two verses and a day of forty-five looked alike. Decided 2026-12-29 by the owner; built 2026-12-31.*

> [!tip] Decided: three rings, one inside the other
> The outer ring is **reading**, the middle one **review**, the inner one **meaning**. Each fills toward a daily target you can change. The other four looks stay as a setting in the info panel, under "How the calendar shows a day".

![A month on a phone: three rings round each date, teal outside, amber in the middle, purple inside, with a key and today's numbers under it](calendar-look/phone-three-month.png)

*This note is the record. Its page is [calendar-look.html](calendar-look.html), on the site at <https://design.hifth.app/docs/design/calendar-look.html>, rebuilt from this note by `scripts/build-design-note.mjs`. The choice is in the decision index as `calendar-day-look`, and the feature it belongs to is on [the record's design page](record-of-what-you-opened.md).*

---

## A few words, defined once

- **The record** — the sheet that opens from the page number at the top, "What you have opened" (corrected 2026-12-22: this said "the book icon"). It has three views: Map, Month and Days.
- **A day's step** — how much you opened that day, in four steps: a few verses (1–4), about a page (5–14), up to two pages (15–29), more (30 or more). A page of the mus'haf is about fifteen verses.

## What changes for a hafiz?

> [!important] For a hafiz mid-revision
> Revision lives on not letting days go thin. A month where a light day looks the same as a full one hides exactly that. Each look makes the light days stand out from the full ones at a glance. Shades, rings and cards keep the red number on a day (mistakes marked); dots swaps it for a small red ring, and the count shows when you tap the day.

## The four looks before it, side by side

The same made-up month on a phone, in each look from left to right: today, shades, rings, cards, dots.

![The same month in five looks: today, shades, rings, cards, dots](calendar-look/side-by-side.png)

| | Today | Shades | Rings | Cards | Dots |
| --- | --- | --- | --- | --- | --- |
| How much was opened | Not shown; every day is the same colour | The deeper the teal, the more you opened | A ring round the date fills; full at two pages | A bar along the bottom grows; full at two pages | One to three dots under the date; a green tick at two pages |
| Mistakes | A red number under the date | A red number in the corner | A red number under the ring | A red number in the corner | A small red ring after the dots; no number |
| Height on a phone | Same as today | Same as today | One row taller | A little taller | A little taller, plus a one-line key under the month |
| *For a hafiz* | A light day hides among full ones. | Light days stand out at a glance; the exact amount is four steps, not a count. | The most exact at a glance, and the most like a phone's activity rings. Busier to look at. | Calm and tidy; the bar is small, so how much is the last thing you notice. | Plain paper with small marks: the month reads like the calendar on your Mac or phone, and a mistake day stands out by its red ring. The count waits for a tap. |

Each look on a phone, one at a time (laid out this way on 2026-12-22, so the pictures can be read on a phone):

**A. Shades** (the default until 2026-12-31)

![The month in shades: each day with work on it is tinted, deeper for more](calendar-look/phone-shades-month.png)

**B. Rings**

![The month in rings: a ring round each date fills as more is opened](calendar-look/phone-rings-month.png)

**C. Cards**

![The month in cards: each day a tile with the date in its corner and a bar along the bottom](calendar-look/phone-cards-month.png)

**D. Dots**

![The month in dots: the date on plain paper with one to three small dots under it, a tick on a full day and a red ring on a day with mistakes](calendar-look/phone-dots-month.png)

> [!note]- Before any of them
> ![The month as it was: every day with work on it in the same flat colour](calendar-look/phone-before-month.png)

> [!note]- The whole sheet, on an iPad and a computer
> | | Shades | Rings | Cards | Dots |
> | --- | --- | --- | --- | --- |
> | iPad | ![Shades](calendar-look/ipad-shades.png) | ![Rings](calendar-look/ipad-rings.png) | ![Cards](calendar-look/ipad-cards.png) | ![Dots](calendar-look/ipad-dots.png) |
> | Computer | ![Shades](calendar-look/wide-shades.png) | ![Rings](calendar-look/wide-rings.png) | ![Cards](calendar-look/wide-cards.png) | ![Dots](calendar-look/wide-dots.png) |
>
> Before: [phone](calendar-look/phone-before.png), [computer](calendar-look/wide-before.png).

## What fills each ring?

```mermaid
flowchart LR
  tap[You tap or drag over verses] --> reading((Reading<br/>30 verses a day))
  pen[Half a minute on a page<br/>with the Mistake pen,<br/>or a mistake marked on it] --> review((Review<br/>2 pages a day))
  note[A verse's commentary<br/>open for ten seconds] --> meaning((Meaning<br/>3 verses a day))
```

The owner's words (2026-12-29): "one layer for reading, another for review and another for deep
reading with meaning". The numbers are where each target starts; "Change daily targets" under the
month moves them. Leafing past a page with the pen in hand counts for nothing. An open book holds
two pages, so its second page counts after a full minute.

## What does it change for a hafiz?

> [!important] For a hafiz mid-revision
> A day of reading and a day of revising no longer look the same. A week with full outer rings and empty middle ones says "you read, but did not revise", which no other look can say.

## What did trying the three rings show?

| | What we saw |
| --- | --- |
| Good | The kind of day shows before any number is read, on a phone too, in English and Arabic. |
| Good | The key under the month gives the day's real numbers, so no one has to judge a ring by eye. |
| Cost | It is the busiest look, and the month is a row taller on a phone than shades. |
| Limit | The app can't hear you recite. Review means "stayed on the page with the pen", and the panel still says that a tap is not a revision. |
| Limit | The public app has no commentary to open, so it draws two rings. The pitch build draws three. |
| Limit | Days before 2026-12-31 kept no kind of work, so their review ring shows only pages with a mistake marked, and their meaning ring is empty. |

## What did building the first four show?

- **The picked day lost its outline on the deepest shade.** The outline was the same teal as the day. It is now a paper gap with an ink ring, so it shows on any shade.
- **White numbers only work on the deepest step.** On the third step, white numbers were hard to read, so only the deepest step has them.
- **Dots need a key.** A dot, a tick and a ring mean nothing until someone says so, so this look alone has a one-line key under the month. The menu-bar calendar it comes from can do without one, because its dots are your own calendars' colours.
- **Dots leave out the week numbers.** The Mac's calendar has a column of week numbers; a hafiz counts revision by days and pages, not by week of the year, so they are not here.
- **Four dots would be one too many.** The fullest step is a tick, not a fourth dot, so a full day reads as done rather than as a longer row, and a day with mistakes still fits its ring on a phone.
- **Rings need square cells.** A ring in a wide cell is still a circle, so on a phone each row grows to the width of a column. That is where the extra row of height comes from.

## What else could we have tried?

- **A count in every day** ("12 v"). Exact, but a month of numbers is harder to scan than a month of colours, and the mistake count is already a number.
- **Colour by juz or by surah.** It would show *where* you revised, but the Map view already does that.
- **A streak line across the week.** Pleasing, but it rewards opening something every day over revising well, and the record says plainly that a tap is not a revision.

## What would change the answer?

- If the rings feel like a score to chase, shades says less and asks for nothing.
- If three rings are too small to read on a real phone in the hand, two rings (reading and review) would be the next try.

## What is this not settling?

- **The Days list** (the third view) is not restyled here. It is already words and numbers, and it got a count of each kind of mistake when the mistake pen started asking the kind.
- **The Map view** is unchanged.

## Where it lives

- The three rings: `apps/web/src/day-rings.ts` (what fills them, the targets), `apps/web/src/components/DayRings.tsx` (the drawing and the key), `apps/web/src/use-work.ts` (what counts as a stay). Tests: `day-rings.test.ts`, `use-work.test.tsx`, and in `apps/web/e2e/record-days.spec.ts` "the sheet opens on the month…" and "half a minute on a page with the Mistake pen…".
- The setting: `apps/web/src/calendar-look.ts` (the key `hifth.record.calendarLook.v1`), offered in the info panel by `apps/web/src/components/Colophon.tsx`.
- The looks: `apps/web/src/components/RevisionDays.module.css`, keyed on `data-look` on the month and `data-level` on each day. The dots look's marks come from `dayMarks` in `apps/web/src/calendar-look.ts` and are drawn by `Marks` in `apps/web/src/components/RevisionDays.tsx`.
- The tests: `apps/web/src/calendar-look.test.ts`; `apps/web/e2e/record-days.spec.ts`, "the month shows how much each day held, in the look chosen in the info panel".
- The pictures are a made-up month (no real record), taken from the dev server at 390 × 844, 820 × 1180 and 1280 × 900.
