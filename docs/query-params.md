# The link is the state — every parameter Hifth reads

A hafiz's session is a place in the mus'haf: a page, an ayah, the chain of
similar ayat they walked to get there. Hifth keeps all of it in the address bar
and nowhere else. There is no session store, no server, no account — the URL
*is* the app's state, which is why «share» is a one-line function
(`ShareSheet.tsx`) rather than a feature, and why a teacher's link opens on a
student's phone in exactly the view the teacher was looking at.

This file is the catalog. Adding a parameter without a row here fails
`gate:params`.

## Why the hash, and not `?` before it

Every parameter below lives *after* the `#`. That is not a React-Router habit;
it is the reason the whole design is defensible. **A fragment is never sent to
the server.** Type `?w=3-7` into the path and the span of an ayah a reader is
struggling with travels to the origin server, into its access log, into any CDN
in front of it, and into the `Referer` header of every outbound link. Put it
after the `#` and none of that happens — the browser keeps it. For an app whose
parameters describe *which verses a person is having trouble memorising*, that
distinction is the difference between a shareable link and a disclosed one.
[Cyphrme's URLFormJS notes the same rule in the general
case](https://github.com/Cyphrme/URLFormJS): prefer fragment query parameters
over query parameters when the values are at all sensitive.

The rest of the well-known advice for URL-as-state applies here unchanged and is
worth stating because it is what makes the parameters below *few*: the URL
carries state that describes the view and that a second person could usefully
receive — filters, selections, the current target — and not state that belongs to
one person's device.
[LogRocket's guide to URL state](https://blog.logrocket.com/url-state-usesearchparams/)
calls this shareable state, and it is exactly the line Hifth draws: the UI
language lives in `localStorage` (it is a property of the reader's phone, and a
link should not retune a stranger's chrome), the revision record lives in
IndexedDB (it is personal history, and it is never transmitted — see
`gate:revision-privacy`), and everything in the table below rides in the link.

Two more rules this app holds itself to:

- **One state, one spelling.** `serializeState` emits the keys in a fixed order,
  so a given view has exactly one URL. Links are then diffable, cacheable and
  comparable, and `parseHash(serializeState(s)) === s` is a test rather than a
  hope (`router.test.ts` sweeps every combination of the axes).
- **A key that is absent means the default.** No parameter is ever emitted at its
  default value. Ordinary links stay short, and a reader is never invited to
  think the default is part of the address.

## The path

The path names *what you are looking at*. It is not optional — a hash with no
path is not a link, and `parseHash` returns `null` for it (which the app reads as
"no deep link, open normally").

| Form | Means | Example |
| --- | --- | --- |
| `#/<edition>/<surah>:<ayah>` | Select and navigate to one ayah | `#/hafs-kfqc/2:48` |
| `#/<edition>/<surah>:<ayah>-<surah>:<ayah>` | A highlighted range, within one surah | `#/hafs-kfqc/2:47-2:48` |
| `#/<edition>/p<N>` | A bare page, nothing selected | `#/hafs-kfqc/p7` |

The compact range tail `2:47-48` is still parsed — older links use it — and
normalises to the literal form on the way out. Ranges never cross surahs.

The mus'haf segment names a print the site ships. A name it does not have — one the picker
lists but cannot show yet, or one nobody knows — opens the mus'haf it does ship, and the
address is rewritten to say so. The Mac and iPad app refuses such a link instead, because a
caller is waiting for an answer it can act on; the site has nobody to answer.

## The parameters

| Key | Shape | What it does | If the value is wrong | Failure mode |
| --- | --- | --- | --- | --- |
| `w` | `3-7`, or `5` for one word | Lays the words as word ink inside the selected verse, as a hold-and-drag does; a range the verse does not have marks nothing (spec §7) | The whole link is refused | reject |
| `skin` | `tajweed` | Read and checked, and then nothing: the app does not turn the tajweed colours on from a link, so that they cannot arrive by someone else's shared link (seen in a browser, 2026-12-22; the reason is in the note above `SKINS` in `apps/web/e2e/golden.spec.ts`) | The whole link is refused | reject |
| `field` | one of the ids below | Paints the desk the mus'haf lies on | The value is dropped; the link opens on the default field | fall back |
| `via` | `2:48` | The breadcrumb origin — the single ayah this hop came from | The whole link is refused | reject |
| `trail` | `2:40,2:47,2:122` | The full hop chain, oldest → newest, excluding the selection | The whole link is refused | reject |
| `view` | `one` or `two` | On a computer, opens the book to one page or to the two-page spread, as if that switch had been pressed. A phone always shows one page | The value is dropped; the book opens as it would have | fall back |
| `tool` | `read`, `select`, `highlight`, `bookmark`, `note`, `harakat`, `word`, `mistake` or `crop` — the word on each tool's button | Puts that page tool in hand on arrival, as if its button had been pressed | The value is dropped; Select stays in hand | fall back |
| `open` | `jump`, `about`, `record`, `shelf`, `key`, `editions`, `tips`, `lookalikes`, `roots`, `commentary` or `context` | Opens one panel on arrival: go-to, about, the revision record, the record at juz scope (the saved-offline shelf), the tajweed colour key, the mus'haf picker, the tips strip, or — for a selected verse, once its data has loaded — its look-alike list, its roots, its commentary, or its commentary led by the surah's introduction (`context`). The last two exist only in a build that holds commentary (the private pitch build); the public app drops them. The view underneath is the rest of the link | The value is dropped; the link opens without a panel | fall back |

Unknown keys are ignored, always. A link that has picked up an analytics
parameter on its way through a chat client still opens the ayah.

## Examples — links you can copy

Each of these is run through the app's own link reader on every commit, so the
middle column is what the app actually does, not what we hope it does. *opens*
means the app opens it and writes the same address back; *opens as* shows the
address it settles on; *refuses* means it opens on its own default view instead.
Put any of them after `https://blog.bytesofpurpose.com/hifth/` (the live app)
or `http://localhost:5173/` (a laptop running it).

| Link | The app | What you see |
| --- | --- | --- |
| `#/hafs-kfqc/2:48` | opens | Al-Baqarah 2:48, selected |
| `#/hafs-kfqc/2:47-2:48` | opens | 2:47 to 2:48 highlighted |
| `#/hafs-kfqc/2:47-48` | opens as `#/hafs-kfqc/2:47-2:48` | the same range, from an older link |
| `#/hafs-kfqc/p7` | opens | page 7, nothing selected |
| `#/hafs-kfqc/2:255?w=3-7` | opens | 2:255 with words 3 to 7 marked |
| `#/hafs-kfqc/2:255?w=abc` | refuses | the app's default view |
| `#/hafs-kfqc/2:255?w=3-7&skin=tajweed` | opens | the same; the tajweed key is read and the colours stay off |
| `#/hafs-kfqc/p7?field=dark` | opens | page 7 on the night desk |
| `#/hafs-kfqc/2:48?field=neon` | opens as `#/hafs-kfqc/2:48` | 2:48 on the default desk |
| `#/hafs-kfqc/2:123?via=2:48` | opens | 2:123, with a way back to 2:48 |
| `#/hafs-kfqc/2:123?trail=2:40,2:47,2:122` | opens | 2:123, with the three hops that led there |
| `#/hafs-kfqc/p1?open=record` | opens | page 1 with the revision record open |
| `#/hafs-kfqc/p1?open=shelf` | opens | the record at juz scope, where juz are saved for offline |
| `#/hafs-kfqc/2:48?open=lookalikes` | opens | 2:48 with its look-alike list open |
| `#/hafs-kfqc/2:48?open=roots` | opens | 2:48 with its roots open |
| `#/hafs-kfqc/p19?open=lookalikes` | opens | page 19; no verse is named, so no list |
| `#/hafs-kfqc/2:255?open=commentary` | opens | 2:255 with its commentary open, in a build that holds commentary |
| `#/hafs-kfqc/2:255?open=context` | opens | 2:255 with its commentary open, led by al-Baqarah's introduction |
| `#/hafs-kfqc/2:48?open=nope` | opens as `#/hafs-kfqc/2:48` | 2:48, no panel |
| `#/hafs-kfqc/p7?view=one` | opens | page 7 alone on a computer, the book closed to one page |
| `#/hafs-kfqc/p7?view=three` | opens as `#/hafs-kfqc/p7` | page 7, the book as it would have opened |
| `#/hafs-kfqc/2:48?tool=note` | opens | 2:48 with the note tool in hand |
| `#/hafs-kfqc/p7?tool=harakat` | opens | page 7 with the harakat magnifier in hand |
| `#/hafs-kfqc/p7?tool=sign` | opens as `#/hafs-kfqc/p7` | page 7, Select in hand — `sign` is the code's name, not the button's |

`open`, `tool` and `view` are the three keys the app reads and then lets go of:
once the panel is up, the tool is in hand or the book is laid out, the address
goes back to naming the verse or page, so sharing it later does not hand the
next person a panel, a tool or a layout they did not ask for.

All eight are read by `parseHash` and written by `serializeState`, both in
`packages/core/src/router.ts`. That module is framework-free and never touches
`location`; `apps/web/src/useHashRouter.ts` owns the actual reading and writing
of `location.hash`.

### Why some keys fall back

*Corrected 2026-12-22: this section said exactly one key falls back. Four do (the table above): `field`, and the three that came after it, `view`, `tool` and `open`. The reasoning below was written for `field` and is left as written.*

The four rejecting keys all answer *what are you looking at*. Half-restoring one
of those is worse than refusing it: a link that quietly drops its `trail` puts
the reader somewhere that looks right and is not, and they will not know. So a
corrupt one is refused whole, and the app opens on its own default view.

`field` is the exception because it is the one key that does not describe the
view. It says what colour the desk is. Losing an ayah in order to protect a
background colour has the trade exactly backwards, so an unreadable `field=`
is dropped and the rest of the link stands. The reasoning is written at length in
`packages/core/src/field.ts`, and both halves of the rule are tested in
`router.test.ts` — that a bad `w` refuses, and that a bad `field` does not.

## Settings before the `#`

A few of the app's settings sit before the `#`, in the part of the address a server does see.
They are about the reader or the device, not the verse, which is why they are
not in the link a reader shares, and they stay for the whole visit as the reader
moves through the book: one changes the language of the app's own words, the
others how the app looks while someone tries two or three ways side by side. The
last two rows are not the app's at all: they belong to a developer's workbench
that only runs on a laptop, and are listed so the check can see every one.

| Setting | Shape | What it does | If the value is wrong |
| --- | --- | --- | --- |
| `lang` | `en` or `ar` | The language of the app's own words (menus, buttons, labels) for this visit only; never saved, so the reader's own choice is untouched. The mus'haf is the same in both | Ignored; the saved choice, or else the device's language, stands |
| `phonebar` | `a` or `b` | Picks which of the two phone toolbars to show, for comparing them | Ignored; the usual toolbar shows |
| `share` | `a`, `b` or `c` | Picks which of the three share sheets to show, for comparing them: one tap (a), two links (b), or two links with a question of what the link opens (c) | Ignored; c, the usual sheet, shows |
| `page` | `1` to `604` | Developer workbench only (the page that lays the outside library's page beside ours, run on a laptop with `make dev-qul`; never built into the app): which page to compare | Page 1; a number out of range is pulled back to 1 or 604 |
| `view` | `side` or `overlay` | Developer workbench only: the two pages side by side, or one laid over the other | Side by side |

Examples: `http://localhost:5173/?lang=en#/hafs-kfqc/2:48`, `http://localhost:5173/?phonebar=b#/hafs-kfqc/p1`. `gate:params` finds
every setting the app reads this way and refuses one that is not listed here.

## The fields

Two, and each one is a **wash and the ink that survives it**. That pairing is a
finding, not a detail: `tan`'s `#af8a68` carries this app's `--ink-soft` at
2.39:1, so a darker desk owes its own ink or the one sentence ever written on the
field — the stage's «تعذّر تحميل صفحة ٧» hint — becomes unreadable.

| id | wash (near → far) | ink on it | worst measured ratio |
| --- | --- | --- | --- |
| `tan` | `#af8a68` → `#c9ab8d` | `--ink` | 5.11 |
| `dark` | `#221e1a` → `#35302a` | `--paper` | 11.41 |

`tan` is the default, and it is the reference mus'haf's own field. Measured, not
asserted: `e2e/contrast.spec.ts` opens each field with the hint on screen and
checks the text against **both** stops of its wash — a gradient passes only if its
whole ramp does. [WebAIM's contrast
article](https://webaim.org/articles/contrast/) is the standing reference for the
4.5:1 floor this holds to.

### How the desk was chosen

Five candidates shipped behind this parameter for exactly one purpose: so that a
question `docs/design/page-transition.md` §7 ④ had carried for six loops could be
*looked at* instead of argued. Looking at them produced the measurement nobody
had taken — how far the desk is from the paper, which is what decides whether the
book reads as an object lying on a surface:

(The header cell says `candidate`, not `id`, on purpose — `gate:params` reads the
first table headed `id` as the list of shipping fields, and this one is history.)

| candidate | vs. paper @near | vs. paper @far | note |
| --- | --- | --- | --- |
| `sunk` | 1.10 | **1.00** | the field this app shipped with |
| `linen` | 1.29 | 1.10 | one step out, no ink change |
| `slate` | 1.38 | 1.21 | the cool control |
| `tan` | **2.75** | **1.89** | ← the reference print |
| `dark` | 14.45 | 11.41 | the night desk |

`sunk`'s far stop was `#f4efe6` — the paper's own colour. At the foot of every
page the desk *was* the leaf, which is precisely what §2.2 ④ meant by asking for
"a field the page is not". No standard requires a page edge to clear a ratio, so
this is not a contrast failure; it is a drawing failure, and it shipped unnoticed
because nothing measured that distance.

`tan` won it. `slate` was the counter-example the set needed — the warm-field
argument is a claim, and a claim with no cool option against it is not being
tested — and it lost honestly: a cool desk makes the paper read as yellowed
rather than lit. `linen` was real but timid, its worst separation exactly `sunk`'s
best. All three were removed.

`dark` stayed, because it is not a competing answer to that question. It answers
*reading at night*, and it is the only field that does.

There is still deliberately **no picker**. `dark` is reachable by link and by
nothing else: one desk for one occasion is not a preference the chrome should
grow a control for. If it earns one, that is a decision about the chrome, made on
its own evidence.

The id list lives in `FIELDS` (`packages/core/src/field.ts`) and is the source of
truth for three things `gate:params` keeps in step: the blocks in
`apps/web/src/styles/field.css`, the rows in the table above, and — by
construction, since the spec maps over `FIELDS` — the contrast rows.

## Adding a parameter

1. Add it to `AppState`, to `serializeState` (in a fixed position), and to
   `parseHash` in `packages/core/src/router.ts`.
2. Decide, in writing, whether a bad value rejects the link or falls back, and
   say why in the code. The default is **reject** — falling back needs the
   argument `field` makes.
3. Add a row to the table above, including its failure mode.
4. Extend the round-trip sweep in `router.test.ts` with the new axis.
5. `pnpm gate:params`.
