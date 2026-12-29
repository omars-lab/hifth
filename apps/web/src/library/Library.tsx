import { useEffect, useRef } from "react";
import { useT } from "../i18n";
import frame from "../components/RootLens.module.css";
import { mayOpen, putBack, read, take, type AddOn, type Shelf } from "./add-ons";
import styles from "./Library.module.css";
import { useLibraryWords } from "./words";

/** A way in to the library, in its own words, for the settings and the foot of a note. */
export function LibraryDoor({ change = false, onOpen }: { change?: boolean; onOpen: () => void }): JSX.Element | null {
  const w = useLibraryWords();
  if (!w) return null;
  return (
    <button type="button" className={styles.door} onClick={onOpen} data-library-door>
      {change ? w.libChange : w.libOpen}
    </button>
  );
}

/**
 * The library: every book there is, which ones the reader has, and which one stands beside the
 * verse (docs/design/books-and-references.md, ②). A demo so far; real purchases wait for the
 * publishers' written permission and an App Store release.
 */
export function Library({
  addOns,
  shelf,
  onShelf,
  onClose,
}: {
  addOns: readonly AddOn[];
  shelf: Shelf;
  onShelf: (shelf: Shelf) => void;
  onClose: () => void;
}): JSX.Element | null {
  const { t, dir, lang } = useT();
  const w = useLibraryWords();
  const sheet = useRef<HTMLDialogElement>(null);
  const ready = w !== null;
  // The browser's own dialog keeps the keyboard inside and gives it back on close.
  useEffect(() => {
    if (ready) sheet.current?.showModal?.();
  }, [ready]);
  if (!w) return null;
  // The pressed button goes away with the press, so the row keeps the keyboard.
  const change = (next: Shelf, id: string) => {
    onShelf(next);
    sheet.current?.querySelector<HTMLElement>(`[data-book="${id}"]`)?.focus();
  };
  // Every way out goes through the dialog's own close, which gives the keyboard back to what opened
  // it. That may be gone, when choosing a book drew the note again: then to the way in that is there.
  const shut = () => sheet.current?.close();
  const closed = () => {
    const at = document.activeElement;
    // Just closed, the browser can still name a button inside the library.
    if (at === null || at === document.body || sheet.current?.contains(at))
      [...document.querySelectorAll<HTMLElement>("[data-library-door]")].find((el) => el.offsetParent !== null)?.focus();
    onClose();
  };
  return (
    // The role and "modal" are written out because the page's keys look for them (App.tsx).
    <dialog
      ref={sheet}
      role="dialog"
      aria-modal="true"
      className={styles.sheet}
      aria-labelledby="library-title"
      dir={dir}
      data-panel="library"
      onClose={closed}
      onKeyDown={(e) => e.key === "Escape" && e.stopPropagation()}
      onClick={(e) => e.target === e.currentTarget && shut()}
    >
      <div className={styles.inside}>
        <header className={frame.head}>
          <h2 className={frame.title} id="library-title">{w.libTitle}</h2>
          <button type="button" className={frame.close} onClick={shut} aria-label={t.close}>✕</button>
        </header>
        <p className={styles.lede}>{w.libLede}</p>
        <ul className={styles.list}>
          {addOns.map((a) => {
            const { id, label } = a.book.source;
            const open = mayOpen(shelf, id);
            return (
              <li key={id} className={styles.book} data-book={id} tabIndex={-1}>
                <h3 className={styles.name}><bdi>{label}</bdi></h3>
                <p className={styles.by}><bdi>{a.by}</bdi></p>
                <p className={styles.about}>{lang === "ar" ? a.aboutAr : a.about}</p>
                <div className={styles.acts}>
                  {!open ? (
                    <button type="button" className={styles.get} onClick={() => change(take(shelf, id), id)} aria-label={w.libGetLabel({ book: label })}>
                      {w.libGet}
                    </button>
                  ) : (
                    <>
                      {shelf.reading === id ? (
                        <span className={styles.reading}>{w.libReading}</span>
                      ) : (
                        <button type="button" className={styles.get} onClick={() => change(read(shelf, id), id)} aria-label={w.libReadLabel({ book: label })}>
                          {w.libRead}
                        </button>
                      )}
                      <button type="button" className={styles.back} onClick={() => change(putBack(shelf, id), id)} aria-label={w.libPutBackLabel({ book: label })}>
                        {w.libPutBack}
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <p className={styles.demo}>{w.libDemo}</p>
      </div>
    </dialog>
  );
}
