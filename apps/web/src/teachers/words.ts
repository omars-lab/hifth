/*
 * The words of "My teachers", a pack of their own (messages/teachers/*.json) fetched the first
 * time the section is drawn.
 */
import { useEffect, useState } from "react";
import { useT } from "../i18n";
import type { Lang } from "../lang";
import type { Catalog } from "../messages/teachers/catalog.gen";
import { CATALOG_LOADERS } from "../messages/teachers/catalogs.gen";

const READY: Partial<Record<Lang, Catalog>> = {};

export async function loadTeacherWords(lang: Lang): Promise<Catalog> {
  return (READY[lang] ??= (await CATALOG_LOADERS[lang]()).default);
}

/** The words in the reader's language, or null while they are on their way. */
export function useTeacherWords(): Catalog | null {
  const { lang } = useT();
  const [, loaded] = useState(0);
  useEffect(() => {
    if (READY[lang]) return;
    let live = true;
    loadTeacherWords(lang).then(
      () => live && loaded((n) => n + 1),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [lang]);
  return READY[lang] ?? null;
}
