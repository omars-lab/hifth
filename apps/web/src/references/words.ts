/*
 * The words of "Discussed in", a pack of their own (messages/references/*.json) fetched the first
 * time a verse with a reference is lit, so readers don't download them at the start.
 */
import { useEffect, useState } from "react";
import { useT } from "../i18n";
import type { Lang } from "../lang";
import type { Catalog } from "../messages/references/catalog.gen";
import { CATALOG_LOADERS } from "../messages/references/catalogs.gen";

const READY: Partial<Record<Lang, Catalog>> = {};

export async function loadReferenceWords(lang: Lang): Promise<Catalog> {
  return (READY[lang] ??= (await CATALOG_LOADERS[lang]()).default);
}

/** The words in the reader's language, or null while they are on their way. */
export function useReferenceWords(): Catalog | null {
  const { lang } = useT();
  const [, loaded] = useState(0);
  useEffect(() => {
    if (READY[lang]) return;
    let live = true;
    loadReferenceWords(lang).then(
      () => live && loaded((n) => n + 1),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [lang]);
  return READY[lang] ?? null;
}
