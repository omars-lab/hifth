/*
 * The words of the library, a pack of their own (messages/library/*.json) fetched when a door to it
 * is drawn, so readers don't download them at the start.
 */
import { useEffect, useState } from "react";
import { useT } from "../i18n";
import type { Lang } from "../lang";
import type { Catalog } from "../messages/library/catalog.gen";
import { CATALOG_LOADERS } from "../messages/library/catalogs.gen";

const READY: Partial<Record<Lang, Catalog>> = {};

export async function loadLibraryWords(lang: Lang): Promise<Catalog> {
  return (READY[lang] ??= (await CATALOG_LOADERS[lang]()).default);
}

/** The words in the reader's language, or null while they are on their way. */
export function useLibraryWords(): Catalog | null {
  const { lang } = useT();
  const [, loaded] = useState(0);
  useEffect(() => {
    if (READY[lang]) return;
    let live = true;
    loadLibraryWords(lang).then(
      () => live && loaded((n) => n + 1),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [lang]);
  return READY[lang] ?? null;
}
