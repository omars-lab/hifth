import styles from "./RailGlyph.module.css";
import { arrowFor, useLookalikeArrows } from "../lookalike-arrows";
import { useLookalikeSign, type LookalikeSign } from "../lookalike-sign";

/**
 * A similar-verses sign: "looks like" (≈, or the drawn sign the reader chose),
 * then a smaller mark for which way (↻ this surah, ← earlier, → later). Held
 * left to right, so on the mus'haf's right-to-left side the arrow still comes
 * after the sign, as it does in the verse menu. A one-character glyph (the
 * roots' ⬡) is drawn as it is.
 *
 * The arrow points the way the reader chose: with the book by default, so a
 * later surah's arrow points left, where the later pages lie (lookalike-arrows.ts).
 */
export function RailGlyph({ glyph }: { glyph: string }) {
  const [sign, ...rest] = Array.from(glyph);
  const mark = arrowFor(rest.join(""), useLookalikeArrows());
  const drawn = useLookalikeSign();
  return (
    <span className={styles.glyph} dir="ltr">
      {sign === "≈" && drawn !== "today" ? <DrawnSign sign={drawn} /> : <span data-sign="">{sign}</span>}
      {mark && (
        <span className={styles.mark} data-mark="">
          {mark}
        </span>
      )}
    </span>
  );
}

/**
 * The three drawn signs, in the line style of the tool bar's icons, at the
 * size of the text around them. Each verse's sign sits at the line's left end,
 * where a verse ends on the mus'haf's page.
 */
function DrawnSign({ sign }: { sign: Exclude<LookalikeSign, "today"> }) {
  return (
    <svg className={styles.drawn} viewBox="0 0 24 24" aria-hidden="true" data-sign={sign}>
      {sign === "lines" ? (
        <>
          <circle cx="5" cy="7.5" r="2.5" />
          <circle cx="5" cy="16.5" r="2.5" />
          <path d="M10.5 7.5H21M10.5 16.5H21" />
        </>
      ) : sign === "rings" ? (
        <>
          <circle cx="9" cy="12" r="6" />
          <circle cx="15" cy="12" r="6" />
        </>
      ) : (
        <>
          <rect x="4" y="7" width="11" height="14" rx="1.5" />
          <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h8A1.5 1.5 0 0 1 20 4.5v11a1.5 1.5 0 0 1-1.5 1.5H15" />
        </>
      )}
    </svg>
  );
}
