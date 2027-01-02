#!/usr/bin/env node
/**
 * How many middle letters hold a ridge of their own, under a rule and its settings?
 *
 * A middle letter drawn as one small ridge should have that ridge in its own
 * piece. This counts the ones that do not, and the words left whole, today and
 * under the rule asked for. Counts and verse and word numbers only, never a letter.
 * The count is what the rule aims at, so it finds faults; pictures judge the rule.
 *
 *   node packages/etl/scripts/probe-letter-ridges.mjs [--tune kaf=1,even=0.5] [--pages 8,18,28 | --every 10] [--jobs 4]
 *
 * About 25 seconds a page; every tenth page is 60. It prints one line of JSON a
 * page, then the sum on stderr. Use --every 60 for a quick look.
 */
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import { cutPage, ridgesOf, runsOf, TUNE } from "./lib/letter-cuts.mjs";

const ONE = new Set(["b", "t", "v", "n", "y"]);

/** The middle one-ridge letters of a cut word with no ridge in their own columns, as `word/letter number`. */
export function without(r) {
  const dots = new Set(r.pieces.filter((p) => p.kind === "dot").flatMap((p) => [...p.px]));
  const out = { letters: 0, bad: [] };
  let at = 0;
  for (const run of runsOf(r.letters)) {
    const mine = [];
    r.letterOf.forEach((l, q) => { if (l >= at && l < at + run.length && !dots.has(q)) mine.push(q); });
    const ridges = mine.length ? ridgesOf(mine, r.cols, r.rows, 12) : [];
    run.forEach((c, k) => {
      if (!ONE.has(c) || k === 0 || k === run.length - 1) return;
      out.letters += 1;
      const cols = mine.filter((q) => r.letterOf[q] === at + k).map((q) => q % r.cols);
      const from = cols.reduce((a, b) => Math.min(a, b), Infinity), to = cols.reduce((a, b) => Math.max(a, b), -1);
      if (!ridges.some((x) => x >= from && x <= to)) out.bad.push(`${r.tag}/${at + k + 1}`);
    });
    at += run.length;
  }
  return out;
}

export function parseTune(text = "") {
  const tune = Object.fromEntries(text.split(",").filter(Boolean).map((p) => { const [k, v] = p.split("="); return [k, Number(v)]; }));
  for (const [k, v] of Object.entries(tune)) if (!(k in TUNE) || !Number.isFinite(v)) throw new Error(`--tune: "${k}" needs a number, and must be one of ${Object.keys(TUNE).join(", ")}`);
  return tune;
}

function count(page, tune) {
  const keep = {}, sides = {};
  for (const [name, opt] of [["today", { hung: "neck" }], ["rule", { hung: "ridges", tune }]]) {
    const s = { cut: 0, letters: 0, bad: [], whole: [] };
    for (const r of cutPage(page, { spelling: "print", keep, ...opt }).results) {
      if (r.status === "thin") s.whole.push(r.tag);
      if (r.status !== "cut") continue;
      const w = without(r);
      s.cut += 1; s.letters += w.letters; s.bad.push(...w.bad);
    }
    sides[name] = s;
  }
  const { today, rule } = sides;
  return {
    page, letters: today.letters, today: today.bad.length, rule: rule.bad.length, cutToday: today.cut, cutRule: rule.cut,
    lost: rule.bad.filter((t) => !today.bad.includes(t) && !today.whole.includes(t.split("/")[0])), newlyWhole: rule.whole.filter((t) => !today.whole.includes(t)),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values: v } = parseArgs({ options: { tune: { type: "string", default: "" }, pages: { type: "string" }, every: { type: "string", default: "10" }, jobs: { type: "string", default: "4" }, one: { type: "string" } } });
  const tune = parseTune(v.tune);
  if (v.one) console.log(JSON.stringify(count(Number(v.one), tune)));
  else {
    const pages = v.pages ? v.pages.split(",").map(Number) : Array.from({ length: Math.ceil(604 / Number(v.every)) }, (_, i) => 8 + i * Number(v.every)).filter((p) => p <= 604);
    const run = promisify(execFile), rows = [];
    const todo = [...pages];
    await Promise.all(Array.from({ length: Number(v.jobs) }, async () => {
      for (let p = todo.shift(); p; p = todo.shift()) {
        const { stdout } = await run(process.execPath, [fileURLToPath(import.meta.url), "--one", String(p), "--tune", v.tune], { maxBuffer: 1e7 });
        process.stdout.write(stdout);
        rows.push(JSON.parse(stdout));
      }
    }));
    const sum = (k) => rows.reduce((a, r) => a + (Array.isArray(r[k]) ? r[k].length : r[k]), 0);
    console.error(`ev=ridges_counted pages=${rows.length} letters=${sum("letters")} without_today=${sum("today")} without_rule=${sum("rule")} lost=${sum("lost")} cut_today=${sum("cutToday")} cut_rule=${sum("cutRule")} newly_whole=${sum("newlyWhole")}`);
  }
}
