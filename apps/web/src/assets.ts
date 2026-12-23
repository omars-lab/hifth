/**
 * Asset loading for the web shell. Reads the ETL-produced manifest and page
 * SVGs from public/assets. Framework-agnostic; the React layer wraps these.
 *
 * This file is also the only place that knows what an asset's *address* looks
 * like. `planPack` in @hifth/core deliberately returns page and surah numbers
 * rather than URLs, so `packUrls` here is the one function that turns a plan
 * into files to fetch — a second place that spelled out `assets/pages/` would be
 * quietly wrong the day the base path changes, and the way it would show is a
 * pinned juz that downloaded 21 404s.
 */
import type {
  AdjacencyShard,
  AssetManifest,
  AyahRootsShard,
  LetterShard,
  MarkShard,
  PackPlan,
  RootIndexShard,
  TajweedShard,
  TajweedVocabulary,
  WireManifest,
  WordShard,
} from "@hifth/core";
import { expandManifest, isCompactManifest, parseTajweedVocabulary } from "@hifth/core";
import { TAJWEED } from "./tajweed-in-build";
import { packedResponse } from "./packs.js";
import { rootFolder, type RootSource } from "./root-source";

const BASE = import.meta.env.BASE_URL;

export function manifestUrl(): string {
  return `${BASE}assets/manifest.json`;
}

export function pageUrl(edition: string, page: number): string {
  return `${BASE}assets/pages/${edition}/${page}.svg`;
}

export function shardUrl(edition: string, surah: number): string {
  return `${BASE}assets/adj/${edition}/${surah}.json`;
}

export function wordShardUrl(edition: string, page: number): string {
  return `${BASE}assets/words/${edition}/${page}.json`;
}

export function markShardUrl(edition: string, page: number): string {
  return `${BASE}assets/marks/${edition}/${page}.json`;
}

export function letterShardUrl(edition: string, page: number): string {
  return `${BASE}assets/letters/${edition}/${page}.json`;
}

/**
 * Every file a pinned juz is made of, pages first so paper arrives before hops.
 *
 * The manifest is in the list even though the service worker precaches it. The
 * precache is exactly what a storage sweep takes, and without the manifest a
 * pinned page is a picture: nothing on it resolves to an ayah, so no tap
 * selects and no hop fires. It is ~1.3 KB gzipped against a few MB of paper,
 * and every pack carrying its own copy is what makes a pack self-sufficient
 * rather than dependent on a cache with a different eviction policy.
 *
 * Each page's words, vowel marks and letters come last. Without them a pinned
 * page still reads and hops, but the harakat and word tools find nothing to
 * pick on it. They add a fifth to a quarter to a juz (juz 30: 0.8 MB against
 * 3.9 MB of paper, mostly the marks), and arriving after the hops they never
 * hold up reading.
 */
export function packUrls(edition: string, plan: PackPlan): string[] {
  return [
    manifestUrl(),
    ...plan.pages.map((page) => pageUrl(edition, page)),
    ...plan.surahs.map((surah) => shardUrl(edition, surah)),
    ...plan.pages.flatMap((page) => [
      wordShardUrl(edition, page),
      markShardUrl(edition, page),
      letterShardUrl(edition, page),
    ]),
  ];
}

/**
 * Fetch, but look in the pinned pack first.
 *
 * A pinned juz is held in the app's own Cache Storage bucket rather than in the
 * service worker's runtime caches — `packs.ts` explains why (the page cache is a
 * 32-entry LRU, so ordinary browsing would evict a pin). The consequence is
 * here: the pack is only load-bearing if the *app* reads it, so every loader
 * below goes through this and not through bare `fetch`.
 *
 * It is also why offline works in a test with no service worker at all.
 */
async function packedFetch(url: string, init?: RequestInit): Promise<Response> {
  const pinned = await packedResponse(url);
  return pinned ?? (await (init ? fetch(url, init) : fetch(url)));
}

/**
 * How a data file is asked for: check with the server before using the browser's own copy.
 *
 * A data file keeps its address when its content changes, so the browser's copy cannot be
 * trusted to be the current one. The server answers "not changed" when it has not, which
 * costs a round trip and no download. Until 2026-12-22 these were plain fetches, and hifth.app
 * had told browsers each file never changes for a year: a returning reader kept the old file,
 * and the offline worker's refresh was answered from that same copy. The site's header rule
 * is fixed too, but only this reaches a browser that already holds a year-long copy.
 *
 * A page of the print is not asked this way: its content never changes, and it is the large
 * file a reader waits on.
 */
const CHECK_FIRST: RequestInit = { cache: "no-cache" };

/**
 * Fetch the manifest and expand it. The ETL writes the compact form (an
 * ayah→page table, ~1.1 KB gzipped for the whole print, versus ~109 KB for the
 * full shape — see `manifest.ts` in @hifth/core); everything downstream still
 * gets an `AssetManifest`. The full shape is still accepted so a manifest
 * written by an older ETL, or served from a stale service-worker cache, loads
 * rather than throwing.
 */
export async function loadManifest(): Promise<AssetManifest> {
  const res = await packedFetch(`${BASE}assets/manifest.json`, CHECK_FIRST);
  if (!res.ok) throw new Error(`manifest fetch failed: ${res.status}`);
  const wire = (await res.json()) as WireManifest;
  return isCompactManifest(wire) ? expandManifest(wire) : wire;
}

/** Fetch a page's raw SVG markup for a given edition. */
export async function loadPageSvg(edition: string, page: number): Promise<string> {
  const res = await packedFetch(pageUrl(edition, page));
  if (!res.ok) throw new Error(`page ${page} fetch failed: ${res.status}`);
  return await res.text();
}

/**
 * Fetch one surah's adjacency shard (Loop 4a: the ETL writes all 114, so a
 * miss is a deploy problem, not a data shape — still treated as "no hops"
 * rather than fatal). The app fetches shards on demand and caches them in
 * state; each shard is a few KB gzipped.
 */
export async function loadShard(
  edition: string,
  surah: number,
): Promise<AdjacencyShard | null> {
  // `null` is the site's answer that it has no such file: no hops, not an
  // error. A request that got no answer rejects, and the app asks that one
  // again (`json` below draws the line; `ensureShard` in App.tsx re-asks).
  return json<AdjacencyShard>(shardUrl(edition, surah));
}

/*
 * The root lens (Loop 5) loads in two waves, so it gets its own pair of
 * loaders rather than reusing loadShard: first the selection's surah shard
 * (which roots are on this ayah, and which bucket holds each one), then only
 * the buckets those roots actually need. A root's occurrence list is corpus-
 * wide, so bucketing keeps the second fetch to tens of KB instead of megabytes.
 *
 * Both go through `json()`, which also swallows a *parse* failure, not just a
 * 404: a service worker's navigation fallback answers a missing asset with the
 * app shell at status 200, so "not JSON" is the offline-PWA shape of a miss.
 * The lens is an enhancement — it goes quiet rather than taking the page down.
 *
 * Only "not JSON" is swallowed. A download cut off part-way is no answer at
 * all, like a request that never left: it rejects, so a caller that asks again
 * after a failure (look-alikes and tajweed do, since 2026-12-23) asks again
 * for it too. Before that day every failure to read the body counted as "the
 * site has no such file", which is kept for the whole session.
 */
async function json<T>(url: string): Promise<T | null> {
  const res = await packedFetch(url, CHECK_FIRST);
  if (!res.ok) return null;
  try {
    return (await res.json()) as T;
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

/** Fetch one surah's ayah→roots shard. A miss means "no roots known", not an error. */
export function loadRootAyahShard(
  edition: string,
  surah: number,
  source: RootSource = "today",
): Promise<AyahRootsShard | null> {
  return json<AyahRootsShard>(`${BASE}assets/${rootFolder(source)}/${edition}/ayah/${surah}.json`);
}

/** Fetch one root→ayahs bucket (ids come from `Roots.bucketsForKey`). */
export function loadRootBucket(
  edition: string,
  bucket: number,
  source: RootSource = "today",
): Promise<RootIndexShard | null> {
  return json<RootIndexShard>(`${BASE}assets/${rootFolder(source)}/${edition}/root/${bucket}.json`);
}

/**
 * Whether our own root table's draft files are on this copy (root-source.ts).
 * Public builds drop the private folder, so there this is a quiet no.
 */
export async function draftRootsHere(edition: string): Promise<boolean> {
  return (await json<unknown>(`${BASE}assets/${rootFolder("draft")}/${edition}/report.json`)) !== null;
}

/**
 * Fetch one surah's tajweed shard (Loop 6a). Same one-shard-per-surah shape and
 * same quiet-on-miss stance as the root lens: the skin is an enhancement, so a
 * missing shard means "no rules known here" and the page stays plain.
 *
 * Only fetched once the skin is switched on — a hafiz who never opens it pays
 * nothing, and the shards are not in the precache list for the same reason.
 */
export function loadTajweedShard(
  edition: string,
  surah: number,
): Promise<TajweedShard | null> {
  if (!TAJWEED) return Promise.resolve(null);
  return json<TajweedShard>(`${BASE}assets/skins/${edition}/tajweed/${surah}.json`);
}

/**
 * Fetch the vocabulary the shards are written in — every rule id they can
 * contain, and which of the seven families it paints as.
 *
 * Eighteen lines, fetched once per session, and nothing paints until it lands:
 * a shard on its own is offsets keyed by strings this app has deliberately never
 * been taught. That round trip is the price of the shards no longer carrying
 * their own interpretation, and it buys the thing the old shape made impossible
 * — knowing an ikhfa from a ghunnah on the far side of the build.
 *
 * Validated rather than cast, unlike the shards above, because it is the file
 * everything else is interpreted through: a shard with a stray key paints one
 * ayah oddly, a vocabulary with a stray family would paint a class nothing
 * styles across the whole mus'haf. Quiet on a miss, like its neighbours.
 */
export async function loadTajweedVocabulary(
  edition: string,
): Promise<TajweedVocabulary | null> {
  if (!TAJWEED) return null;
  const raw = await json<unknown>(`${BASE}assets/skins/${edition}/tajweed/rules.json`);
  return raw === null ? null : parseTajweedVocabulary(raw);
}

/**
 * Fetch one *page's* word-box shard (word-C). The only loader here keyed by page
 * rather than by surah, because that is how the geometry is stored: a word box
 * is a position on a sheet of paper, so its shard is the sheet.
 *
 * Quiet on a miss, like the two above, and for a sharper reason. This is fetched
 * the moment a reader long-presses inside their selection — the shards are
 * ~3.6 KB each and deliberately not precached, so the first drop into words on a
 * cold page is a network round trip. If it misses, the selection simply stays at
 * ayah granularity: the reader loses the finer grain, not the ayah they had.
 */
export function loadWordShard(edition: string, page: number): Promise<WordShard | null> {
  return json<WordShard>(wordShardUrl(edition, page));
}

/**
 * Fetch one page's vowel-mark shard — every mark on the sheet with its word,
 * its name and its own box (the mark-placement decision, option H). Keyed by
 * page for the same reason the word shard is: a mark's box is a position on
 * paper.
 *
 * Quiet on a miss, like the word shard, and the miss costs even less: the
 * look-alike panel draws its word washes without it and only the per-mark tint
 * goes missing. Not precached; it is fetched when a hop row is expanded, beside
 * the page and word shard the panel already fetches.
 */
export function loadMarkShard(edition: string, page: number): Promise<MarkShard | null> {
  return json<MarkShard>(markShardUrl(edition, page));
}

/**
 * Fetch one page's letter shard — where each word's letters divide from one
 * another in the print (letter-parts = A). Lines only, never the letters: a
 * word the cut was not trusted on is absent and shows no letters.
 */
export function loadLetterShard(edition: string, page: number): Promise<LetterShard | null> {
  return json<LetterShard>(letterShardUrl(edition, page));
}
