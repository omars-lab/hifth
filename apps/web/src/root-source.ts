import { useEffect, useState } from "react";
import { PITCH } from "./pitch/pitch";

/**
 * Which root files the "same root" panel reads (docs/design/own-root-table.md,
 * step 5).
 *
 *   today  the files the app has always shipped (the default)
 *   draft  the files `make own-roots-try` builds from our own root table, for a
 *          scholar to look at before any reader sees them
 *
 * The draft files sit in the private assets folder, which git ignores and every
 * public build drops (vite.config.ts, dropPrivateUnlessPitch). So the choice is
 * only offered where those files answer: the laptop's dev server and the
 * private pitch build. Everywhere else the panel reads today's files whatever
 * this device once picked.
 *
 * Its own module, free of React components and CSS, so tests import the key.
 */
export type RootSource = "today" | "draft";

/**
 * Whether this build may look for the draft at all: the dev server and the
 * pitch build. A literal in a public build, so everything behind it, the
 * choice's words included, is dropped from what readers download.
 */
export const DRAFT_ROOTS_POSSIBLE: boolean = PITCH || import.meta.env.DEV;

/** In settings order. */
export const ROOT_SOURCES: readonly RootSource[] = ["today", "draft"];

/** Versioned: a choice that later changes what it does gets a new key. */
export const ROOT_SOURCE_KEY = "hifth.roots.source.v1";

/** The folder under assets/ that holds each choice's files. */
export function rootFolder(source: RootSource): string {
  return source === "draft" ? "private/own-roots" : "roots";
}

/** The choice this device made, or today's files when it never chose. */
export function savedRootSource(): RootSource {
  try {
    return localStorage.getItem(ROOT_SOURCE_KEY) === "draft" ? "draft" : "today";
  } catch {
    // Safari private mode throws on localStorage: the default.
    return "today";
  }
}

const heard = new Set<(choice: RootSource) => void>();

export function rememberRootSource(choice: RootSource): void {
  try {
    localStorage.setItem(ROOT_SOURCE_KEY, choice);
  } catch {
    /* nothing to do — see savedRootSource */
  }
  for (const tell of heard) tell(choice);
}

/** The reader's choice, kept current as they change it in settings. */
export function useRootSource(): RootSource {
  const [choice, setChoice] = useState<RootSource>(savedRootSource);
  useEffect(() => {
    heard.add(setChoice);
    return () => {
      heard.delete(setChoice);
    };
  }, []);
  return choice;
}
