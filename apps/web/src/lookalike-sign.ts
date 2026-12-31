import { useEffect, useState } from "react";

/**
 * Which sign the look-alike buttons wear, and where the reader's choice is kept.
 *
 * The owner found "≈" then a small arrow an odd pair and asked for a sign made
 * for it (page comment of 2026-12-28; docs/design/lookalike-rows.md, question ⑳).
 * Three drawn signs were built beside today's; the owner picked two rings on
 * 2026-12-29 (waiting-list row D37), since the other two already mean "list" and
 * "copy" in most apps. The rest stay a setting. The way (this surah, earlier,
 * later) stays the smaller part.
 *
 *   today  "≈", as before
 *   lines  two lines of verse alike, each ending in its verse's sign
 *   rings  two rings that overlap, as the two verses' words do (the default)
 *   pages  a page with another behind it: this verse, again, elsewhere
 */
export type LookalikeSign = "today" | "lines" | "rings" | "pages";

/** In settings order. */
export const LOOKALIKE_SIGNS: readonly LookalikeSign[] = ["today", "lines", "rings", "pages"];

/** Versioned: a sign that later changes what it means gets a new key. */
export const LOOKALIKE_SIGN_KEY = "hifth.lookalike-sign.v1";

/** What a device that never chose gets. */
export const DEFAULT_LOOKALIKE_SIGN: LookalikeSign = "rings";

/** The sign this device chose, or two rings when it never chose. */
export function savedLookalikeSign(): LookalikeSign {
  try {
    const stored = localStorage.getItem(LOOKALIKE_SIGN_KEY) as LookalikeSign;
    return LOOKALIKE_SIGNS.includes(stored) ? stored : DEFAULT_LOOKALIKE_SIGN;
  } catch {
    // Safari private mode throws on localStorage; a device we cannot remember gets the default.
    return DEFAULT_LOOKALIKE_SIGN;
  }
}

const heard = new Set<(sign: LookalikeSign) => void>();

export function rememberLookalikeSign(sign: LookalikeSign): void {
  try {
    localStorage.setItem(LOOKALIKE_SIGN_KEY, sign);
  } catch {
    /* nothing to do — see savedLookalikeSign */
  }
  for (const tell of heard) tell(sign);
}

/** The reader's choice, kept current as they change it in settings. */
export function useLookalikeSign(): LookalikeSign {
  const [sign, setSign] = useState<LookalikeSign>(savedLookalikeSign);
  useEffect(() => {
    heard.add(setSign);
    return () => {
      heard.delete(setSign);
    };
  }, []);
  return sign;
}
