import { useState } from "react";
import { useRecordT } from "../record-words";
import { RING_KINDS, rememberRingTargets, steppedTarget, type Ring, type RingKind, type RingTargets } from "../day-rings";
import styles from "./RevisionDays.module.css";

/*
 * The three rings of a day, one inside the other (docs/design/calendar-look.md):
 * reading outermost, then review, then meaning. The drawing is for the eye only;
 * `RingKey` says the same in words, for the day pressed or for today.
 */
const RADIUS: Record<RingKind, number> = { reading: 21, review: 17, meaning: 13 };

export function DayRings({ rings }: { rings: readonly Ring[] }): JSX.Element {
  return (
    <svg className={styles.rings} viewBox="0 0 48 48" aria-hidden="true">
      {rings.map(({ kind, fill }) => (
        <g key={kind} data-ring={kind} data-fill={fill.toFixed(2)}>
          <circle className={styles.track} cx="24" cy="24" r={RADIUS[kind]} />
          {fill > 0 && (
            <circle
              className={styles.arc}
              cx="24"
              cy="24"
              r={RADIUS[kind]}
              pathLength="1"
              strokeDasharray={fill < 1 ? `${fill} 1` : undefined}
              transform="rotate(-90 24 24)"
            />
          )}
        </g>
      ))}
    </svg>
  );
}

/** What each ring is, how far it got on the day named, and the target it fills toward. */
export function RingKey({
  day,
  rings,
  targets,
  onTargets,
}: {
  day: string;
  rings: readonly Ring[];
  targets: RingTargets;
  onTargets: (next: RingTargets) => void;
}): JSX.Element {
  const { t } = useRecordT();
  const [setting, setSetting] = useState(false);
  const name: Record<RingKind, string> = { reading: t.ringReading, review: t.ringReview, meaning: t.ringMeaning };
  const note: Record<RingKind, string> = { reading: t.ringReadingNote, review: t.ringReviewNote, meaning: t.ringMeaningNote };
  const step = (kind: RingKind, by: 1 | -1) => {
    const next = { ...targets, [kind]: steppedTarget(kind, targets[kind], by) };
    rememberRingTargets(next);
    onTargets(next);
  };
  return (
    <div className={styles.ringKey}>
      <p className={styles.ringDay} aria-hidden="true">{day}</p>
      <ul aria-label={day}>
        {RING_KINDS.map((kind) => rings.find((r) => r.kind === kind)).map(
          (r) =>
            r && (
              <li key={r.kind} data-ring-row={r.kind}>
                <span className={styles.swatch} data-ring={r.kind} aria-hidden="true" />
                <span className={styles.ringName}>{name[r.kind]}</span>
                <span className={styles.ringDone}>{r.kind === "review" ? t.ringPages(r.done, r.target) : t.ringVerses(r.done, r.target)}</span>
                {setting && (
                  <span className={styles.steps}>
                    <button type="button" className={styles.step} aria-label={t.ringLess(name[r.kind])} disabled={steppedTarget(r.kind, r.target, -1) === r.target} onClick={() => step(r.kind, -1)}>
                      −
                    </button>
                    <button type="button" className={styles.step} aria-label={t.ringMore(name[r.kind])} disabled={steppedTarget(r.kind, r.target, 1) === r.target} onClick={() => step(r.kind, 1)}>
                      +
                    </button>
                  </span>
                )}
              </li>
            ),
        )}
      </ul>
      {setting && <p className={styles.line}>{rings.map((r) => note[r.kind]).join(" ")}</p>}
      <button type="button" className={styles.setTargets} aria-expanded={setting} onClick={() => setSetting((s) => !s)}>
        {setting ? t.ringTargetsDone : t.ringTargets}
      </button>
    </div>
  );
}
