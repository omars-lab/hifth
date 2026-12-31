/**
 * The three rings of a day (the owner, 2026-12-29: "rounded rings like apple
 * health rings ... one layer for reading, another for review and another for
 * deep reading with meaning"). Each fills toward a daily target the reader sets.
 *
 *   reading   verses opened
 *   review    pages gone through with the mistake pen in hand, or with a mistake marked
 *   meaning   verses whose translation or commentary was kept open
 *
 * Its own module so it loads with the record and not when the app starts. The
 * targets are a setting on this device and leave it by no road.
 */
import type { DayCount } from "@hifth/core";

export type RingKind = "reading" | "review" | "meaning";
/** Outermost first. */
export const RING_KINDS: readonly RingKind[] = ["reading", "review", "meaning"];
export type RingTargets = Readonly<Record<RingKind, number>>;

export const RING_TARGETS_KEY = "hifth.record.ringTargets.v1";
/** About two pages read, two pages reviewed and three verses with their meaning. */
export const DEFAULT_RING_TARGETS: RingTargets = { reading: 30, review: 2, meaning: 3 };
const STEP: RingTargets = { reading: 5, review: 1, meaning: 1 };
const MOST: RingTargets = { reading: 300, review: 40, meaning: 50 };

/** The next target down or up; it never leaves the range a day can hold. */
export function steppedTarget(kind: RingKind, target: number, by: 1 | -1): number {
  return Math.min(MOST[kind], Math.max(STEP[kind], target + by * STEP[kind]));
}

export function savedRingTargets(): RingTargets {
  try {
    const saved = JSON.parse(localStorage.getItem(RING_TARGETS_KEY) ?? "{}") as Partial<Record<RingKind, unknown>> | null;
    const read = (kind: RingKind): number => {
      const v = saved?.[kind];
      return typeof v === "number" && Number.isInteger(v) && v >= STEP[kind] && v <= MOST[kind] ? v : DEFAULT_RING_TARGETS[kind];
    };
    return { reading: read("reading"), review: read("review"), meaning: read("meaning") };
  } catch {
    // Storage refused, or not what we wrote: the defaults.
    return DEFAULT_RING_TARGETS;
  }
}

export function rememberRingTargets(targets: RingTargets): void {
  try {
    localStorage.setItem(RING_TARGETS_KEY, JSON.stringify(targets));
  } catch {
    /* nothing to do: see savedRingTargets */
  }
}

export interface Ring {
  readonly kind: RingKind;
  readonly done: number;
  readonly target: number;
  /** 0 to 1, how much of the ring is drawn. */
  readonly fill: number;
}

/** A day's rings, outermost first. A build with no meanings to open has no ring for them. */
export function ringsOf(day: Pick<DayCount, "verses" | "reviewed" | "meaning"> | undefined, targets: RingTargets, withMeaning: boolean): Ring[] {
  const done = { reading: day?.verses ?? 0, review: day?.reviewed.length ?? 0, meaning: day?.meaning ?? 0 };
  return RING_KINDS.filter((kind) => kind !== "meaning" || withMeaning).map((kind) => ({
    kind,
    done: done[kind],
    target: targets[kind],
    fill: Math.min(1, done[kind] / targets[kind]),
  }));
}
