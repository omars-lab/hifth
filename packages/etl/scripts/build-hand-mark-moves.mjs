#!/usr/bin/env node
/**
 * How far each hand-placed mark has to move after the pages are copied again.
 *
 * Run once after `vendor-pages.mjs --repin` changes where letters are drawn. It
 * reads the older pages out of git and today's from the working tree, pairs every
 * drawn shape, and writes the move of the ink under each hand placement to
 * packages/etl/data/pages/hand-mark-moves.json, added to the move it already had
 * from earlier copies. The older pages must therefore be the ones the table was
 * last written for; it refuses any others. The rulings are never edited.
 *
 *   node packages/etl/scripts/build-hand-mark-moves.mjs --old <commit the older pages are in> [--since YYYY-MM-DD]
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HAND_MOVES_FILE, handMoveKey, moveAfterCopy } from "./lib/hand-moves.mjs";
import { letterOutline, moveUnder, shapeMoves, starts } from "./lib/outline-moves.mjs";
import { pagesCopy } from "./lib/pages-copy.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PAGES = "apps/web/public/assets/pages/hafs-kfqc";
const RULINGS = join(REPO, "docs", "validation", "rulings");
const arg = (name) => { const i = process.argv.indexOf(name); return i === -1 ? null : process.argv[i + 1]; };
const old = arg("--old");
if (!old) {
  console.error("FAIL hand-mark-moves: say which commit holds the older pages, as --old <commit>");
  process.exit(2);
}
const commit = execFileSync("git", ["-C", REPO, "rev-parse", "--verify", `${old}^{commit}`], { encoding: "utf8" }).trim();
const since = arg("--since") ?? new Date().toISOString().slice(0, 10);

const PAGES_PIN = "packages/etl/data/pages/quran-svg.pin.json";
const before = JSON.parse(readFileSync(join(REPO, HAND_MOVES_FILE), "utf8"));
const copy = pagesCopy(JSON.parse(readFileSync(join(REPO, PAGES_PIN), "utf8")));
const olderCopy = pagesCopy(JSON.parse(execFileSync("git", ["-C", REPO, "show", `${commit}:${PAGES_PIN}`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })));
if (before.pagesCopy === copy) {
  console.log(`hand-mark-moves — the moves already lead to today's pages (copy ${copy}); nothing to do.`);
  process.exit(0);
}
if (before.pagesCopy !== olderCopy) {
  console.error(`FAIL hand-mark-moves: the moves lead to copy ${before.pagesCopy} of the pages, but ${old} holds copy ${olderCopy}. Pass the commit that holds copy ${before.pagesCopy}, or the earlier moves would be lost.`);
  process.exit(1);
}

const cache = new Map();
const movesOn = (page) => {
  if (!cache.has(page)) {
    const was = execFileSync("git", ["-C", REPO, "show", `${commit}:${PAGES}/${page}.svg`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    const now = readFileSync(join(REPO, PAGES, `${page}.svg`), "utf8");
    cache.set(page, shapeMoves(starts(letterOutline(was)), starts(letterOutline(now))));
  }
  return cache.get(page);
};

const moves = {};
const sizes = [];
for (const from of readdirSync(RULINGS).filter((f) => /\.settled\.json$/.test(f)).sort()) {
  const ruling = JSON.parse(readFileSync(join(RULINGS, from), "utf8"));
  if (ruling.settledAt && ruling.settledAt >= since) continue;
  for (const row of ruling.settledMarks ?? []) {
    if (!(row.fault && Array.isArray(row.settled))) continue;
    const move = moveAfterCopy(before, { from, settledAt: ruling.settledAt }, row, (rect) => moveUnder(movesOn(row.page), rect));
    moves[handMoveKey(from, row.id)] = move;
    sizes.push(Math.hypot(...move));
  }
}
sizes.sort((a, b) => a - b);
const table = {
  $comment:
    "How far the ink under each hand-placed mark moved when the pages were copied again (launch item 47). " +
    "Written by build-hand-mark-moves.mjs; read by build-mark-placements.mjs and gate:mark-placements through lib/hand-moves.mjs.",
  pagesCopy: copy,
  olderPages: commit,
  pagesSince: since,
  moves,
};
writeFileSync(join(REPO, HAND_MOVES_FILE), `${JSON.stringify(table, null, 1)}\n`);
console.log(`hand-mark-moves — ${sizes.length} placements on ${cache.size} pages; middle move ${sizes[sizes.length >> 1]?.toFixed(2)}, largest ${sizes.at(-1)?.toFixed(2)} page units → ${HAND_MOVES_FILE}`);
