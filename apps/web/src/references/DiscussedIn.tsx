import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { LeafSide, ShownPerson, ShownReference, ShownWork, Spot } from "@hifth/core";
import { leafStyle, useOverLeaf } from "../components/over-leaf";
import frame from "../components/RootLens.module.css";
import { useShortBand, useSideCover, type CardSpan } from "../components/short-band";
import { useT } from "../i18n";
import type { Catalog } from "../messages/references/catalog.gen";
import { spokenName } from "../spoken-name";
import styles from "./DiscussedIn.module.css";
import { behindThem, referencesFor, type Behind } from "./load";
import { useReferenceWords } from "./words";

/** An open book with a mark on its page, drawn on the tool icons' 24-unit grid. */
function BookIcon(): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 7v13M12 7c-2-2-5-3-9-3v13c4 0 7 1 9 3 2-2 5-3 9-3V4c-4 0-7 1-9 3ZM16 10h2" />
    </svg>
  );
}

/**
 * The button among a verse's tools. The app draws it only for a verse with a reference.
 * Where a book's note opens in place of the tools (the pitch build), it stands in the note's heading.
 */
export function DiscussedInTrigger({ verseKey, count, onOpen, inNote = false }: { verseKey: string; count: number; onOpen: () => void; inNote?: boolean }): JSX.Element | null {
  const { t } = useT();
  const w = useReferenceWords();
  if (!w) return null;
  const label = w.refOpen({ verse: t.ayahLabel(verseKey) ?? verseKey, n: count, nText: t.num(count) });
  if (inNote)
    return (
      <button type="button" className={styles.inNote} aria-label={label} title={w.refCaption} onClick={onOpen} data-discussed-in>
        <BookIcon /> {t.num(count)}
      </button>
    );
  return (
    <button type="button" aria-label={spokenName(label, w.refCaption, t.sep)} onClick={onOpen} data-discussed-in>
      <span aria-hidden="true"><BookIcon /></span>
      <span data-caption="">{w.refCaption}</span>
    </button>
  );
}

const GROUPS = [
  ["refKindTafsir", ["tafsir"]],
  ["refKindBook", ["book", "chapter"]],
  ["refKindArticle", ["article"]],
  ["refKindPost", ["post"]],
  ["refKindLecture", ["lecture"]],
] as const;
const RELATION = { story: "refStory", explains: "refExplains", cites: "refCites", discusses: "refDiscusses" } as const;

type View = { at: "verse" } | { at: "people" } | { at: "person"; id: string; from: "verse" | "people" };

/**
 * "Discussed in": where a verse is spoken of outside the mus'haf, who gave each place, and who
 * opened the pages (docs/design/books-and-references.md). It stands where the note and the other
 * lists of a verse stand, and the page moves clear of it the same way. Pressing a name shows what
 * that person has given; from there, everyone who has.
 */
export function DiscussedIn({
  verseKey,
  side = null,
  onClose,
  onCover,
  onSide,
  shelf,
}: {
  verseKey: string;
  side?: LeafSide | null;
  onClose: () => void;
  onCover?: (top: number | null) => void;
  onSide?: (span: CardSpan | null) => void;
  shelf?: BookShelf | undefined;
}): JSX.Element | null {
  const { t, dir } = useT();
  const w = useReferenceWords();
  const [got, setGot] = useState<{ list: ShownReference[]; behind: Behind } | "failed" | null>(null);
  const [view, setView] = useState<View>({ at: "verse" });
  const beside = side !== null;
  const ready = w !== null && got !== null;
  const sheet = useRef<HTMLDivElement>(null);
  const place = useOverLeaf(ready, side);
  const band = useShortBand(ready, beside, sheet, onCover);
  useSideCover(ready, beside, sheet, onSide);

  useEffect(() => {
    let live = true;
    Promise.all([referencesFor(verseKey), behindThem()]).then(
      ([list, behind]) => live && setGot({ list, behind }),
      () => live && setGot("failed"),
    );
    return () => {
      live = false;
    };
  }, [verseKey]);

  // Takes the keyboard as it appears and gives it back as it goes.
  useLayoutEffect(() => {
    if (!ready) return;
    const opener = document.activeElement as HTMLElement | null;
    sheet.current?.focus();
    return () => opener?.focus?.();
  }, [ready]);
  // A new view starts at its top, with the keyboard on it: the pressed name is gone.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    sheet.current?.scrollTo?.(0, 0);
    sheet.current?.focus();
  }, [view]);

  if (!w || !got) return null;
  const verse = t.ayahLabel(verseKey) ?? verseKey;
  const back = view.at === "person" && view.from === "people" ? ({ at: "people" } as const) : ({ at: "verse" } as const);
  const person = view.at === "person" && got !== "failed" ? got.behind.people.get(view.id) : undefined;
  const title = view.at === "verse" ? w.refTitle : view.at === "people" ? w.refPeople : (person?.name ?? w.refSomeone);
  const openPerson = (id: string) => setView({ at: "person", id, from: view.at === "people" ? "people" : "verse" });

  return (
    <div
      ref={sheet}
      className={frame.sheet}
      style={leafStyle(place, "content")}
      data-over-leaf={place ? "" : undefined}
      data-band={band ? "" : undefined}
      data-panel="discussed-in"
      data-side={side ?? undefined}
      role="dialog"
      aria-modal={false}
      aria-label={view.at === "verse" ? w.refPanel({ verse }) : title}
      dir={dir}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        if (view.at === "verse") onClose();
        else setView(back);
      }}
    >
      {side ? null : <div className={frame.grip} aria-hidden="true" />}
      <header className={frame.head}>
        {view.at === "verse" ? (
          <span className={frame.glyph}><BookIcon /></span>
        ) : (
          <button type="button" className={frame.close} onClick={() => setView(back)} aria-label={w.refBack}>
            <span aria-hidden="true">{dir === "rtl" ? "→" : "←"}</span>
          </button>
        )}
        <h2 className={frame.title}><bdi>{title}</bdi></h2>
        <button type="button" className={frame.close} onClick={onClose} aria-label={t.close}>✕</button>
      </header>
      {got === "failed" ? (
        <p className={frame.empty} role="alert">{w.refFailed}</p>
      ) : view.at === "verse" ? (
        <>
          <p className={styles.lede}>{w.refLede}</p>
          {GROUPS.map(([name, kinds]) => {
            const rows = got.list.filter((r) => (kinds as readonly string[]).includes(got.behind.works.get(r.work)?.kind ?? ""));
            return rows.length === 0 ? null : (
              <section key={name}>
                <h3 className={styles.group}>{w[name]}</h3>
                <ul className={frame.list}>
                  {rows.map((r) => <Row key={r.id} r={r} behind={got.behind} w={w} onPerson={openPerson} shelf={shelf} />)}
                </ul>
              </section>
            );
          })}
          <button type="button" className={styles.link} onClick={() => setView({ at: "people" })}>{w.refEveryone}</button>
        </>
      ) : view.at === "people" ? (
        <ul className={frame.list}>
          {[...got.behind.people.values()].map((p) => (
            <li key={p.id} className={styles.row}>
              <button type="button" className={styles.link} onClick={() => openPerson(p.id)}><bdi>{p.name ?? w.refSomeone}</bdi></button>
              <PersonCounts p={p} w={w} />
            </li>
          ))}
        </ul>
      ) : person ? (
        <Person p={person} works={got.behind.works} w={w} />
      ) : null}
    </div>
  );
}

const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s) % 60].map((n) => String(n).padStart(2, "0")).join(":");

/** The books this app can show beside a verse, when the build has a library. */
export interface BookShelf {
  /** "open": the reader has it. "listed": the library offers it. Null: only its website, if any. */
  readonly has: (work: string) => "open" | "listed" | null;
  readonly onBook: (work: string) => void;
}

function Row({ r, behind, w, onPerson, shelf }: { r: ShownReference; behind: Behind; w: Catalog; onPerson: (id: string) => void; shelf?: BookShelf | undefined }): JSX.Element {
  const { t, lang } = useT();
  const work = behind.works.get(r.work)!;
  const book = work.partOf ? behind.works.get(work.partOf.work) : undefined;
  const title = titleIn(work, lang);
  const note = lang === "ar" ? (r.noteAr ?? r.note) : (r.note ?? r.noteAr);
  const held = shelf?.has(work.id) ?? null;
  // A talk's address is on its recording (rule 17), not on the talk.
  const heard = (r.at.spots ?? []).flatMap((s) => ("recording" in s ? (work.recordings ?? []).filter((x) => x.id === s.recording) : []));
  const web = [...(work.links ?? []), ...heard.flatMap((x) => x.links ?? [])].find((l) => !l.gone)?.url;
  // Pages are kept as printed, "xii" included; only plain numbers take the reader's own digits.
  const own = (s: string) => (/^\d+$/.test(s) ? [...s].map((d) => t.num(Number(d))).join("") : s);
  const spotText = (s: Spot): string => {
    if ("recording" in s) return w.refTime({ from: clock(s.start), to: clock(s.end) });
    const printing = [...behind.works.values()].flatMap((x) => x.printings ?? []).find((p) => p.id === s.printing);
    const pages = s.to && s.to !== s.from ? w.refPages({ from: own(s.from), to: own(s.to) }) : w.refPage({ from: own(s.from) });
    const name = [printing?.publisher, printing?.year?.ce ?? (printing?.year?.ah && w.refYearAh({ year: String(printing.year.ah) }))].filter(Boolean).join(" ");
    return [s.volume && w.refVolume({ volume: own(s.volume) }), pages, name && w.refPrinting({ name })].filter(Boolean).join(t.sep);
  };
  const under = r.at.under && [r.at.under.verse, r.at.under.through].filter((x): x is string => !!x).map((k) => t.ayahLabel(k) ?? k).join(" – ");
  const places = [under && w.refUnder({ verse: under }), r.at.section, ...(r.at.spots ?? []).map(spotText), r.at.whole && w.refWholeWork].filter((x): x is string => !!x);
  const name = (id: string) => (
    <button key={id} type="button" className={styles.link} onClick={() => onPerson(id)}>
      <bdi>{behind.people.get(id)?.name ?? w.refSomeone}</bdi>
    </button>
  );
  return (
    <li className={styles.row}>
      <p className={styles.work}>
        <cite><bdi>{title}</bdi></cite>
        <span className={styles.relation}>{w[RELATION[r.relation]]}</span>
      </p>
      <p className={styles.by}><bdi>{work.by.map((b) => b.name).join(t.sep)}</bdi>{book && <>{t.sep}<bdi>{titleIn(book, lang)}</bdi></>}</p>
      {note && <p className={styles.note} dir="auto">{note}</p>}
      <ul className={styles.places}>{places.map((p) => <li key={p}><bdi>{p}</bdi></li>)}</ul>
      <p className={styles.credit}>
        <span>{w.refGivenBy} {name(r.by)}</span>
        <span>{w.refCheckedBy} {r.checkedBy.map(name)}</span>
      </p>
      {held && (
        <button type="button" className={styles.link} data-read-here={held} onClick={() => shelf!.onBook(work.id)} aria-label={held === "open" ? w.refReadHereName({ title }) : w.refInLibraryName({ title })}>
          {held === "open" ? w.refReadHere : w.refInLibrary}
        </button>
      )}
      {web && (
        <a className={styles.link} href={web} target="_blank" rel="noopener noreferrer" aria-label={w.refOpenWork({ title })}>{w.refOpenWorkShort}</a>
      )}
    </li>
  );
}

/**
 * Everyone who gave or checked a reference, in the settings, so a reader who has no verse open
 * can still find who stands behind them. Nothing is drawn until there is somebody to name.
 */
export function Contributors({ sectionClass, headingClass }: { sectionClass: string | undefined; headingClass: string | undefined }): JSX.Element | null {
  const { t } = useT();
  const w = useReferenceWords();
  const [behind, setBehind] = useState<Behind | "failed" | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    behindThem().then((b) => live && setBehind(b), () => live && setBehind("failed"));
    return () => void (live = false);
  }, []);
  if (!w || !behind || (behind !== "failed" && behind.people.size === 0)) return null;
  const people = behind === "failed" ? [] : [...behind.people.values()];
  return (
    <section className={sectionClass} aria-labelledby="colophon-contributors" data-contributors>
      <h3 className={headingClass} id="colophon-contributors">{w.refPeople}</h3>
      {behind === "failed" ? (
        <p role="alert">{w.refFailed}</p>
      ) : (
        <button type="button" className={styles.link} aria-expanded={open} onClick={() => setOpen(!open)}>{w.refEveryone}{t.sep}{t.num(people.length)}</button>
      )}
      {open && (
        <ul className={frame.list}>
          {people.map((p) => (
            <li key={p.id} className={styles.row}>
              <details>
                <summary className={styles.person}><bdi>{p.name ?? w.refSomeone}</bdi></summary>
                <Person p={p} works={(behind as Behind).works} w={w} />
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const titleIn = (work: ShownWork, lang: string): string => (lang === "ar" ? work.titleAr : work.titleEn) ?? work.title;

function PersonCounts({ p, w }: { p: ShownPerson; w: Catalog }): JSX.Element {
  const { t } = useT();
  const n = p.gave.reduce((sum, g) => sum + g.count, 0);
  return (
    <p className={styles.by}>
      {[n > 0 && w.refGaveCount({ n, nText: t.num(n) }), p.checked > 0 && w.refChecked({ n: p.checked, nText: t.num(p.checked) })].filter(Boolean).join(t.sep)}
    </p>
  );
}

function Person({ p, works, w }: { p: ShownPerson; works: Behind["works"]; w: Catalog }): JSX.Element {
  const { t, lang } = useT();
  return (
    <>
      <PersonCounts p={p} w={w} />
      {p.link && <a className={styles.link} href={p.link} target="_blank" rel="noopener noreferrer">{w.refPersonLink}</a>}
      {p.gave.length > 0 && (
        <>
          <h3 className={styles.group}>{w.refGave}</h3>
          <ul className={frame.list}>
            {p.gave.map((g) => (
              <li key={g.work} className={styles.row}>
                <p className={styles.work}><cite><bdi>{titleIn(works.get(g.work)!, lang)}</bdi></cite></p>
                <p className={styles.by}>{w.refGaveCount({ n: g.count, nText: t.num(g.count) })}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
