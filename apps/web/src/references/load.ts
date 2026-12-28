import { useEffect, useState } from "react";
import { parseAyahKey, referencesOn, type ReferenceShard, type ShownPerson, type ShownReference, type ShownWork } from "@hifth/core";
import { REFERENCES, REFERENCE_FOLDER } from "./in-build";

const asked = new Map<string, Promise<unknown>>();

/**
 * One file, asked for once. `null` is "there is no such file": most surahs have none. A failure to
 * reach it is thrown and forgotten, so the next asking tries again.
 */
function file<T>(name: string): Promise<T | null> {
  let pending = asked.get(name) as Promise<T | null> | undefined;
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}assets/${REFERENCE_FOLDER}/${name}.json`).then((res) => {
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`references: ${name}.json answered ${res.status}`);
      // A server that answers any address with the app's own page has no such file either.
      if (!res.headers.get("content-type")?.includes("json")) return null;
      return res.json() as Promise<T>;
    });
    pending.catch(() => asked.delete(name));
    asked.set(name, pending);
  }
  return pending;
}

export async function referencesFor(verseKey: string): Promise<ShownReference[]> {
  const at = parseAyahKey(verseKey);
  const shard = at && (await file<ReferenceShard>(String(at.surah)));
  return shard ? referencesOn(shard, at.surah, at.ayah) : [];
}

export interface Behind {
  readonly works: ReadonlyMap<string, ShownWork>;
  readonly people: ReadonlyMap<string, ShownPerson>;
}

/** The works and the people behind every reference. */
export async function behindThem(): Promise<Behind> {
  const [works, people] = await Promise.all([file<{ works: ShownWork[] }>("works"), file<{ people: ShownPerson[] }>("people")]);
  return { works: new Map(works?.works.map((w) => [w.id, w])), people: new Map(people?.people.map((p) => [p.id, p])) };
}

/** How many references speak of the lit verse; 0 until known, and when they can't be reached. */
export function useReferenceCount(verseKey: string | null): number {
  const [found, setFound] = useState<{ key: string; count: number } | null>(null);
  useEffect(() => {
    if (!REFERENCES || !verseKey) return;
    let live = true;
    referencesFor(verseKey).then(
      (list) => live && setFound({ key: verseKey, count: list.length }),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [verseKey]);
  return found?.key === verseKey ? found.count : 0;
}

/** For tests: forget every file asked for. */
export const forgetReferences = (): void => asked.clear();
