import { useEffect, useState } from "react";

/**
 * One setting the reader picks from a short list, kept on this device: how it is
 * read, saved, and followed while it changes. Every such setting had its own
 * copy of these lines until 2026-12-31.
 *
 *   saved     the choice this device made, or `fallback` when it never chose
 *   remember  keeps a choice, and tells every part of the page that follows it
 *   use       the choice, kept current as the reader changes it in settings
 */
export function keptChoice<T extends string>(
  key: string,
  options: readonly T[],
  fallback: T,
): readonly [saved: () => T, remember: (choice: T) => void, use: () => T] {
  const heard = new Set<(choice: T) => void>();
  const saved = (): T => {
    try {
      const stored = localStorage.getItem(key) as T;
      return options.includes(stored) ? stored : fallback;
    } catch {
      // Safari private mode throws on localStorage; a device we cannot remember gets the default.
      return fallback;
    }
  };
  const remember = (choice: T): void => {
    try {
      localStorage.setItem(key, choice);
    } catch {
      // Private mode: the choice lasts until the page is closed.
    }
    for (const tell of heard) tell(choice);
  };
  const use = (): T => {
    const [choice, setChoice] = useState<T>(saved);
    useEffect(() => {
      heard.add(setChoice);
      return () => {
        heard.delete(setChoice);
      };
    }, []);
    return choice;
  };
  return [saved, remember, use];
}
