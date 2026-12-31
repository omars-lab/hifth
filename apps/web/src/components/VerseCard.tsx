import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Edge, RailChip } from "@hifth/core";
import { useT } from "../i18n";
import { CARD_REM, deskHolds, placeCard } from "../lookalike-place";
import { HopRows } from "./HopRows";
import { RailGlyph } from "./RailGlyph";
import tools from "./VerseDrawer.module.css";
import styles from "./VerseCard.module.css";

interface VerseCardProps {
  /** The verse's own name, "Al-Baqarah 2:48". */
  label: string;
  fromKey: string;
  chips: readonly RailChip[];
  /** The side of the book the verse's page is on: its desk is where the card stands. */
  side: "left" | "right";
  canHop: (toKey: string) => boolean;
  onHop: (edge: Edge) => void;
  onClose: () => void;
  /**
   * Told where it found room. On the desk it holds the verse's tools too; on
   * the page it is only a slim list, so it hides few lines, and the tools stay
   * in the drawer; with no room (null) the buttons come back.
   */
  onRoom: (room: "desk" | "page" | null) => void;
  /** Where a note or list over the page's foot starts, or null: the card ends above it. */
  floor: number | null;
  /** The verse's tools, the same buttons its drawer holds; null when a setting needs the drawer to keep them. */
  children: ReactNode;
}

/** The lit verse's lines, and the page they are on, as they stand on screen now. */
function litNow(): { verse: DOMRect; page: DOMRect } | null {
  const lines = [...document.querySelectorAll("#hifth-overlay .hl-sel")]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth);
  if (lines.length === 0) return null;
  const left = Math.min(...lines.map((r) => r.left));
  const top = Math.min(...lines.map((r) => r.top));
  const verse = new DOMRect(left, top, Math.max(...lines.map((r) => r.right)) - left, Math.max(...lines.map((r) => r.bottom)) - top);
  const middle = (verse.left + verse.right) / 2;
  const page = [...document.querySelectorAll("[data-tool][data-page]")]
    .map((el) => el.getBoundingClientRect())
    .find((r) => r.left <= middle && r.right >= middle);
  return page ? { verse, page } : null;
}

/** What can move the page under the card. */
const MOVERS = ["resize", "wheel", "pointermove", "pointerup", "keydown", "transitionend"] as const;

/**
 * A chosen verse's menu as a card beside it, its look-alikes first and its
 * tools under them (lookalike-rows.md, question ㉑). It stands on the desk by
 * the page, level with the verse, or on the page clear of the verse's lines.
 * Like the drawer it is not a dialog: the page stays live, and a tap on
 * another verse moves it there.
 */
export function VerseCard({ label, fromKey, chips, side, canHop, onHop, onClose, onRoom, floor, children }: VerseCardProps): JSX.Element {
  const { t, dir } = useT();
  const ref = useRef<HTMLElement>(null);
  const [at, setAt] = useState<ReturnType<typeof placeCard>>(null);
  // The whole card, or the slim list. Settled before the card is placed, so it
  // is measured in the shape it will have.
  const [on, setOn] = useState<"desk" | "page">("desk");
  const edges = chips.flatMap((c) => c.edges);
  const told = useRef(onRoom);
  told.current = onRoom;

  // Placed again on every frame until the verse has stood still, then left
  // alone until something that can move the page happens.
  useLayoutEffect(() => {
    let frame = 0;
    let still = 0;
    let gone = 0;
    let last = "";
    const step = () => {
      const el = ref.current;
      const lit = litNow();
      if (el && lit) {
        const bar = document.querySelector("footer[data-keep-clear]")?.getBoundingClientRect().top ?? window.innerHeight;
        const whole = CARD_REM * parseFloat(getComputedStyle(document.documentElement).fontSize);
        const fits = deskHolds(lit.page, side, whole, window.innerWidth) ? "desk" : "page";
        if (el.dataset.verseCard !== fits) {
          setOn(fits);
          still = 0;
          frame = requestAnimationFrame(step);
          return;
        }
        const next = placeCard(fits, lit.verse, lit.page, side, { width: el.offsetWidth, height: el.offsetHeight }, {
          width: window.innerWidth,
          top: Math.max(0, document.querySelector("main")?.getBoundingClientRect().top ?? 0),
          bottom: Math.min(bar, floor ?? bar),
        });
        const seen = next ? `${fits} ${JSON.stringify(next)}` : "null";
        still = seen === last ? still + 1 : 0;
        if (seen !== last) {
          last = seen;
          setAt(next);
          told.current(next && fits);
        }
      } else if (last !== "" && last !== "null") {
        // The verse left the screen: the card goes with it, until it is back.
        gone += 1;
        if (gone > 10) {
          last = "null";
          setAt(null);
          told.current(null);
        }
      } else gone += 1;
      if (lit) gone = 0;
      // The highlight can be drawn a second or more after the verse is chosen
      // (a page opened from a link), so an unlit verse is looked for longer.
      frame = (lit ? still < 30 : gone < 600) ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      still = 0;
      gone = 0;
      if (!frame) frame = requestAnimationFrame(step);
    };
    step();
    const grown = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(wake);
    if (ref.current) grown?.observe(ref.current);
    for (const name of MOVERS) window.addEventListener(name, wake, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(frame);
      grown?.disconnect();
      for (const name of MOVERS) window.removeEventListener(name, wake, { capture: true });
    };
  }, [fromKey, side, floor]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A sheet opened from the card answers its own Escape first.
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector('[role="dialog"]')) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <section
      ref={ref}
      className={styles.card}
      dir={dir}
      aria-label={t.verseTools(label)}
      style={at ? { left: at.left, top: at.top } : { visibility: "hidden" }}
      data-verse-card={on}
    >
      <header className={styles.head}>
        <span className={styles.glyph} aria-hidden="true">
          <RailGlyph glyph="≈" />
        </span>
        <h2 className={styles.title}>
          {t.lookalikesAria(edges.length)}
          <span className={styles.verse}>{label}</span>
        </h2>
        <button type="button" className={styles.close} aria-label={t.close} onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <div className={styles.rows}>
        <HopRows edges={edges} fromKey={fromKey} canHop={canHop} onHop={onHop} />
      </div>
      {on === "desk" && children && <div className={`${tools.tools} ${styles.tools}`}>{children}</div>}
    </section>
  );
}
