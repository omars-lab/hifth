/**
 * Our own root table → the app's root shards (own-root-table, step 5).
 *
 * The table gives a root to a word by its place in MASAQ v5 (CC BY 4.0), the open grammar of
 * the Qur'an. The app marks words by the print's own token numbers, which differ: the print
 * writes a joined "wa" (and) or "fa" as a token of its own, and spells about one word in ten
 * differently. So each verse's letters are matched one by one (the fewest changes that turn
 * one into the other), and a word's root sits on the print tokens its stem's letters matched.
 *
 * Nothing here reads the Quranic Arabic Corpus, the corpus-to-print word map or today's root
 * shards; a test reads this file's source to hold that. The shards it makes have the shape
 * build-roots.mjs writes, with no lemmas (MASAQ has none), which the app already copes with.
 */
import { toAbsoluteAyah } from "@hifth/core";

/** Spread a table root written "a.b.c" the way the app shows roots: letters with spaces. */
const spaced = (root) => root.split(".").join(" ");

/** `chapter,verse,word,root` rows (the validator's table) → `{surah, ayah, word, root}`. */
export function readTable(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
  if (lines[0] !== "chapter,verse,word,root") {
    throw new Error(`ev=own_roots_bad_table header=${JSON.stringify(lines[0])}: want chapter,verse,word,root`);
  }
  return lines.slice(1).map((line) => {
    const [surah, ayah, word, root] = line.split(",");
    return { surah: Number(surah), ayah: Number(ayah), word: Number(word), root: spaced(root) };
  });
}

/**
 * MASAQ's rows → `"s:a"` → its words in order, each `{word, letters, stem}` where `stem[i]`
 * says whether letter i belongs to the word's stem piece. `lettersOf` turns Arabic into the
 * letters the print is compared in (letter-spelling.mjs's printLetters).
 */
export function readMasaq(text, lettersOf) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const head = lines[0].split(",");
  const col = (name) => {
    const i = head.indexOf(name);
    if (i < 0) throw new Error(`ev=own_roots_bad_masaq missing=${name}`);
    return i;
  };
  const [iS, iV, iW, iSeg, iType] = ["Sura_No", "Verse_No", "Word_No", "Segmented_Word", "Morph_Type"].map(col);
  const verses = new Map();
  for (const line of lines.slice(1)) {
    if (!line) continue;
    const c = line.split(",");
    const key = `${c[iS]}:${c[iV]}`;
    let words = verses.get(key);
    if (!words) verses.set(key, (words = []));
    const n = Number(c[iW]);
    let w = words[words.length - 1];
    if (!w || w.word !== n) words.push((w = { word: n, letters: [], stem: [] }));
    for (const letter of lettersOf(c[iSeg])) {
      w.letters.push(letter);
      w.stem.push(c[iType] === "Stem");
    }
  }
  return verses;
}

/** The pairs of letters the fewest changes line up (matches and swaps), as [i in a, j in b]. */
function lineUp(a, b) {
  const n = a.length;
  const m = b.length;
  const d = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = 0; i <= n; i++) d[i][0] = i;
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  const pairs = [];
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) pairs.push([--i, --j]);
    else if (d[i][j] === d[i - 1][j] + 1) i--;
    else j--;
  }
  return { pairs: pairs.reverse(), changes: d[n][m] };
}

/**
 * One verse: MASAQ's words and the print's tokens (`{idx, letters}`) → word number → the print
 * tokens its stem sits on, ascending. A word with no stem piece, or whose stem matched nothing,
 * takes every token its letters matched.
 */
export function alignVerse(words, tokens) {
  const a = [];
  const aWord = [];
  const aStem = [];
  words.forEach((w, wi) => w.letters.forEach((letter, li) => {
    a.push(letter);
    aWord.push(wi);
    aStem.push(w.stem[li]);
  }));
  const b = [];
  const bToken = [];
  for (const t of [...tokens].sort((x, y) => x.idx - y.idx)) {
    for (const letter of t.letters) {
      b.push(letter);
      bToken.push(t.idx);
    }
  }
  const stemAt = words.map(() => new Set());
  const anyAt = words.map(() => new Set());
  for (const [i, j] of lineUp(a, b).pairs) {
    anyAt[aWord[i]].add(bToken[j]);
    if (aStem[i]) stemAt[aWord[i]].add(bToken[j]);
  }
  const out = new Map();
  words.forEach((w, wi) => {
    const at = stemAt[wi].size ? stemAt[wi] : anyAt[wi];
    if (at.size) out.set(w.word, [...at].sort((x, y) => x - y));
  });
  return out;
}

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Table rows → the app's two shard families, in build-roots.mjs's shape:
 *  - `ayah`: surah → `[[ayah, [{r, b, n, w?}]]]`, roots in word order. `w` is left out for a
 *    root when any of its words has no print place, so a short list never reads as complete.
 *  - `root`: bucket → `[[root, {l: [], w, a: [[abs, page, n]]}]]`.
 * `placesOf(surah, ayah)` gives word number → print tokens, or null for a verse not lined up.
 */
export function buildOwnShards({ rows, placesOf, pageOf, absOf, buckets = 32 }) {
  const toAbs = absOf ?? toAbsoluteAyah;
  const perVerse = new Map(); // "s:a" → [{word, root}] in word order
  const roots = new Map(); // root → {words, ayahs: Map<abs, n>}
  for (const row of [...rows].sort((x, y) => x.surah - y.surah || x.ayah - y.ayah || x.word - y.word)) {
    const key = `${row.surah}:${row.ayah}`;
    if (!perVerse.has(key)) perVerse.set(key, { surah: row.surah, ayah: row.ayah, list: [] });
    perVerse.get(key).list.push(row);
    const abs = toAbs(row.surah, row.ayah);
    let entry = roots.get(row.root);
    if (!entry) roots.set(row.root, (entry = { words: 0, ayahs: new Map() }));
    entry.words += 1;
    entry.ayahs.set(abs, (entry.ayahs.get(abs) ?? 0) + 1);
  }

  // Biggest root first into the smallest bucket, ties by root and bucket index: as build-roots.
  const load = new Array(buckets).fill(0);
  const bucketOf = new Map();
  for (const root of [...roots.keys()].sort((a, b) => roots.get(b).ayahs.size - roots.get(a).ayahs.size || cmp(a, b))) {
    let pick = 0;
    for (let i = 1; i < buckets; i++) if (load[i] < load[pick]) pick = i;
    bucketOf.set(root, pick);
    load[pick] += roots.get(root).ayahs.size;
  }

  const ayah = new Map();
  let placed = 0;
  let unplaced = 0;
  for (const { surah, ayah: verse, list } of perVerse.values()) {
    const places = placesOf(surah, verse);
    const counts = new Map();
    for (const { root, word } of list) {
      let seen = counts.get(root);
      if (!seen) counts.set(root, (seen = { n: 0, words: [] }));
      seen.n += 1;
      seen.words.push(word);
    }
    const entries = [...counts].map(([r, { n, words }]) => {
      const entry = { r, b: bucketOf.get(r), n };
      const at = [];
      for (const word of words) {
        const tokens = places?.get(word);
        if (!tokens) {
          unplaced += 1;
          return entry;
        }
        at.push(...tokens);
      }
      placed += 1;
      entry.w = [...new Set(at)].sort((a, b) => a - b);
      return entry;
    });
    if (!ayah.has(surah)) ayah.set(surah, []);
    ayah.get(surah).push([String(verse), entries]);
  }

  const root = Array.from({ length: buckets }, () => []);
  for (const r of [...roots.keys()].sort(cmp)) {
    const entry = roots.get(r);
    const a = [...entry.ayahs].sort((x, y) => x[0] - y[0]).map(([abs, n]) => [abs, pageOf(abs), n]);
    root[bucketOf.get(r)].push([r, { l: [], w: entry.words, a }]);
  }
  return { ayah, root, bucketOf, stats: { roots: roots.size, words: rows.length, verses: perVerse.size, placed, unplaced } };
}

/** One entry per line, as build-roots.mjs writes: compact like data, diffable like source. */
export function byLine(entries) {
  if (entries.length === 0) return "{}\n";
  return `{\n${entries.map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n`;
}

/*
 * Review links (own-root-table step 4). The validator's review sheet names each place as
 * chapter:verse:word in the grammar source's own word numbers, which differ from the print's
 * in about 1 word in 10. These turn each place into a link that opens the reader at its verse
 * with the printed words marked, so the person reviewing reads the word on the page they know.
 * The links carry positions only, never a word of the text.
 */

/** The validator's review sheet (word,places,count,candidates,why,root) → rows. */
export function readReview(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  const head = lines.shift()?.split(",");
  // The sample sheet (make sample) has the draft's own root last ("drafted"); it reads into `root`.
  const want = ["word", "places", "count", "candidates", "why"];
  if (!head || want.some((name, i) => head[i] !== name) || !["root", "drafted"].includes(head[5])) {
    throw new Error(`ev=review_bad_header got=${head?.join(",")} want=${want.join(",")},root|drafted: is this the validator's review or sample sheet (make review, make sample)?`);
  }
  return lines.map((line) => {
    const [word, places, count, candidates, why, root = ""] = line.split(",");
    const list = (s) => (s ?? "").split(" ").filter(Boolean);
    return { word, places: list(places), count: Number(count), candidates: list(candidates), why, root };
  });
}

/** One place "s:a:w" → a reader link with its printed words marked; the verse alone if unplaced; null if unreadable. */
export function placeLink(place, placesOf, base) {
  const m = /^(\d+):(\d+):(\d+)$/.exec(place);
  if (!m) return null;
  const [s, a, w] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const verse = `${base}/${s}:${a}`;
  const at = placesOf(s, a)?.get(w);
  if (!at?.length) return verse;
  const from = at[0];
  const to = at[at.length - 1];
  return `${verse}?w=${from === to ? from : `${from}-${to}`}`;
}

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** A plain page: one row per word on the sheet, its candidates and why, and a numbered link per place. */
/** Each place on the sheet mapped to its reader link, for the validator's review hub
 * (`make hub LINKS=…`). A place it cannot read is left out. Positions and addresses only. */
export function reviewLinks(rows, placesOf, base) {
  const out = {};
  for (const r of rows)
    for (const p of r.places) {
      const href = placeLink(p, placesOf, base);
      if (href) out[p] = href;
    }
  return out;
}

export function reviewPage(rows, placesOf, base) {
  const body = rows
    .map((r) => {
      const links = r.places
        .map((p, i) => {
          const href = placeLink(p, placesOf, base);
          return href ? `<a href="${escapeHtml(href)}" target="hifth" title="${escapeHtml(p)}">${i + 1}</a>` : escapeHtml(p);
        })
        .join(" ");
      return `<tr><td>${escapeHtml(r.word)}</td><td>${escapeHtml(r.why)}</td><td>${r.count}</td><td class="c">${escapeHtml(r.candidates.join("  "))}</td><td class="p">${links}</td></tr>`;
    })
    .join("\n");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Root review: places to look at</title>
<style>
body{font:15px/1.5 system-ui,sans-serif;margin:24px;max-width:1100px}
table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:6px 8px;vertical-align:top;text-align:left}
td.c{font-size:18px;white-space:nowrap}td.p a{display:inline-block;min-width:1.6em;text-align:center}
</style></head><body>
<h1>Root review: places to look at</h1>
<p>One row per word from the review sheet, numbered as on the sheet. Each number under "places" opens that place in the reader, with the word marked; they all open in the same tab. Write the root you choose in the sheet's root column, as before.</p>
<table><thead><tr><th>Word</th><th>Why it waits</th><th>Places</th><th>Candidate roots</th><th>Open each place</th></tr></thead>
<tbody>
${body}
</tbody></table></body></html>
`;
}
