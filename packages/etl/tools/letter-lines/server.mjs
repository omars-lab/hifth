#!/usr/bin/env node
/**
 * The letter-line page, on this laptop only: `make letter-lines`.
 *
 * Drag the lines between a word's letters, say when they are right, and see how
 * close each rule comes to them. Nothing here changes the shipped letter files.
 *
 *   node server.mjs [--port 7131]
 *   node server.mjs --prepare <page> <word> ...   (the server starts this itself)
 */
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TUNE } from "../../scripts/lib/letter-cuts.mjs";
import { EDITION, WORDS_DIR } from "../../scripts/lib/segmentation.mjs";
import * as L from "./lib.mjs";

const SELF = fileURLToPath(import.meta.url);
const log = (ev, more = "") => console.error(`${new Date().toISOString()} ev=${ev} ${more}`);

const args = process.argv.slice(2);
if (args[0] === "--prepare") {
  L.preparePage(Number(args[1]), args.slice(2));
  process.exit(0);
}
const PORT = Number(args[args.indexOf("--port") + 1] || 7131) || 7131;

const readWords = () => JSON.parse(readFileSync(L.WORDS_FILE, "utf8"));
let list = readWords();
const tagsOn = (page) => list.words.filter((w) => w.page === page).map((w) => w.word);
const pageOf = (tag) => list.words.find((w) => w.word === tag)?.page;

// -------------------------------------------- reading pages, four at a time --
const failed = new Map(), busy = new Set();
const queue = [];
function prepareMissing() {
  for (const page of new Set(list.words.map((w) => w.page))) if (!failed.has(page) && !busy.has(page) && !queue.includes(page) && !L.keptPage(page, tagsOn(page))) queue.push(page);
  while (busy.size < 4 && queue.length) {
    const page = queue.shift();
    busy.add(page);
    log("page_read_start", `page=${page}`);
    const p = spawn(process.execPath, [SELF, "--prepare", String(page), ...tagsOn(page)], { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => { err += d; });
    p.on("close", (code) => {
      busy.delete(page);
      if (code) { failed.set(page, err.trim().split("\n").find((l) => /Error/.test(l)) ?? `stopped with ${code}`); log("page_read_failed", `page=${page} code=${code}`); } else { failed.delete(page); log("page_read_done", `page=${page}`); }
      prepareMissing();
    });
  }
}

function keepFor(tag) {
  const page = pageOf(tag);
  if (!page) throw Object.assign(new Error(`${tag} is not on the list; add it first`), { code: 404 });
  const keep = L.keptPage(page, tagsOn(page));
  if (!keep) throw Object.assign(new Error(failed.get(page) ?? `Page ${page} is still being read. It takes about ten seconds.`), { code: failed.has(page) ? 500 : 503 });
  return keep;
}

// ------------------------------------------------------------ the answers --
const settled = () => Object.entries(L.readAnswers().words).filter(([tag]) => { try { return Boolean(keepFor(tag)); } catch { return false; } });
const scoreOf = (pairs, rule, tune) => L.total(pairs.map(([tag, a]) => L.compare(a, L.cutWord({ tag, keep: keepFor(tag), rule, tune }))));

let fit = { state: "idle" };
async function startFit() {
  const pairs = settled();
  if (pairs.length < 6) throw Object.assign(new Error(`Settle at least 6 words first; ${pairs.length} so far. With fewer, the search only learns those words.`), { code: 400 });
  const answers = new Map(pairs), tags = [...answers.keys()], seen = new Map();
  const costOf = (tag, tune) => {
    const k = tag + JSON.stringify(tune);
    if (!seen.has(k)) seen.set(k, L.cost(L.compare(answers.get(tag), L.cutWord({ tag, keep: keepFor(tag), rule: "mine", tune }))));
    return seen.get(k);
  };
  const pause = () => { fit.tried = (fit.tried ?? 0) + 1; return new Promise((r) => { setImmediate(r); }); };
  const t0 = Date.now();
  log("fit_start", `words=${tags.length}`);
  // Learned on one half and scored on the other, both ways, so the score says
  // how the settings do on words they were not chosen for.
  const [a, b] = L.halves(tags);
  const pick = (t) => t.map((tag) => [tag, answers.get(tag)]);
  const held = [];
  for (const [learn, test] of [[a, b], [b, a]]) {
    const tune = await L.bestTune(learn, costOf, L.STEPS, pause);
    held.push(...pick(test).map(([tag, ans]) => L.compare(ans, L.cutWord({ tag, keep: keepFor(tag), rule: "mine", tune }))));
  }
  const tune = await L.bestTune(tags, costOf, L.STEPS, pause);
  fit = { state: "done", tune, unseen: L.total(held), on: L.total(pick(tags).map(([tag, ans]) => L.compare(ans, L.cutWord({ tag, keep: keepFor(tag), rule: "mine", tune })))), words: tags.length };
  log("fit_done", `words=${tags.length} seconds=${Math.round((Date.now() - t0) / 1000)}`);
}

function addWord(text) {
  const m = String(text).trim().match(/^(\d{1,3}):(\d{1,3})\s*(?:word|#|,|\s)\s*(\d{1,3})$/i);
  if (!m) throw Object.assign(new Error("Type it like 27:18 word 12"), { code: 400 });
  const key = `${Number(m[1])}:${Number(m[2])}`, tag = `${key}#${Number(m[3])}`;
  if (pageOf(tag)) return { word: tag };
  for (const f of readdirSync(join(WORDS_DIR, EDITION))) {
    if (!/^\d+\.json$/.test(f)) continue;
    const { words } = JSON.parse(readFileSync(join(WORDS_DIR, EDITION, f), "utf8"));
    if (!L.boxOf(words, tag)) continue;
    list = readWords();
    list.words.push({ word: tag, page: Number(f.slice(0, -5)), why: "You added it" });
    writeFileSync(L.WORDS_FILE, `${JSON.stringify(list, null, 1)}\n`);
    prepareMissing();
    return { word: tag };
  }
  throw Object.assign(new Error(`No word ${m[3]} in ${key}`), { code: 404 });
}

// ------------------------------------------------------------- the server --
const ACTIONS = {
  words: () => {
    const saved = L.readAnswers().words;
    return { tune: TUNE, steps: L.STEPS, close: L.CLOSE, words: list.words.map((w) => ({ ...w, settled: Boolean(saved[w.word]), failed: failed.get(w.page) })) };
  },
  cut: ({ word, rule, tune, hand }) => L.drawn(L.cutWord({ tag: word, keep: keepFor(word), rule, tune, hand }), tune),
  answer: ({ word }) => L.readAnswers().words[word] ?? null,
  save: ({ word, ...rest }) => {
    const page = pageOf(word);
    keepFor(word);
    const clean = L.cleanAnswer({ ...rest, page });
    // Cut it once more with these very lines: an answer the cutter refuses is not saved.
    const r = L.cutWord({ tag: word, keep: keepFor(word), rule: rest.rule, tune: rest.tune, hand: { lines: clean.lines, dots: clean.dots } });
    const all = L.readAnswers();
    all.words[word] = clean;
    L.writeAnswers(all);
    log("word_settled", `word=${word} settled=${Object.keys(all.words).length}`);
    return { settled: true, status: r.status };
  },
  unsave: ({ word }) => { const all = L.readAnswers(); delete all.words[word]; L.writeAnswers(all); return { settled: false }; },
  score: ({ tune }) => { const pairs = settled(); return { words: pairs.length, ...Object.fromEntries(Object.keys(L.RULES).map((k) => [k, scoreOf(pairs, k, tune)])) }; },
  fit: ({ start }) => {
    if (start && fit.state !== "busy") {
      fit = { state: "busy", tried: 0 };
      startFit().catch((e) => { fit = { state: "failed", why: e.message }; log("fit_failed", e.message); });
    }
    return fit;
  },
  add: ({ text }) => addWord(text),
};

/** Only this page, on this laptop, may call: another site open in the browser may not. */
export const fromHere = (h, port) => {
  const ok = [`127.0.0.1:${port}`, `localhost:${port}`];
  return ok.includes(h.host) && h["content-type"] === "application/json" && (!h.origin || ok.includes(h.origin.replace("http://", "")));
};

createServer(async (req, res) => {
  const send = (code, body, type = "application/json") => { res.writeHead(code, { "content-type": type, "cache-control": "no-store" }); res.end(type === "application/json" ? JSON.stringify(body) : body); };
  if (req.method === "GET" && req.url.split("?")[0] === "/") return send(200, readFileSync(join(dirname(SELF), "page.html")), "text/html; charset=utf-8");
  const act = ACTIONS[req.url.slice(5)];
  if (req.method !== "POST" || !req.url.startsWith("/api/") || !act) return send(404, { error: "no such address" });
  if (!fromHere(req.headers, PORT)) return send(403, { error: "only the page itself may ask" });
  try {
    let text = "";
    for await (const c of req) { text += c; if (text.length > 1e5) return send(413, { error: "too long" }); }
    return send(200, (await act(JSON.parse(text || "{}"))) ?? null);
  } catch (e) {
    if (!e.code || e.code === 500) log("error", `at=${req.url} ${e.message}`);
    return send(Number.isInteger(e.code) ? e.code : 500, { error: e.message });
  }
}).on("error", (e) => { log("error", e.code === "EADDRINUSE" ? `port ${PORT} is taken; stop what holds it, or pass --port` : e.message); process.exit(1); })
  .listen(PORT, "127.0.0.1", () => { log("start", `http://127.0.0.1:${PORT}/`); prepareMissing(); });
