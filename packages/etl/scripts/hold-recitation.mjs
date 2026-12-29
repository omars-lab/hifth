#!/usr/bin/env node
/**
 * Hold a recitation for the tilawa coach: save it exactly as published, in the
 * gitignored private/ folder, and write down where it came from.
 *
 *   node packages/etl/scripts/hold-recitation.mjs            say what would be saved, touch nothing
 *   node packages/etl/scripts/hold-recitation.mjs --save     download, check, save (skips a good copy)
 *   node packages/etl/scripts/hold-recitation.mjs --check    fail if a held copy differs from the published file
 *
 * The sound is never converted, cut or changed: a copy whose fingerprint is not
 * the one the publisher lists is refused, and the bytes saved are the bytes sent.
 * Nothing here ships. No licence is stated for these files, so they stay on the
 * owner's laptop and only the owner's private build may play them.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const STORE = join(ROOT, "private/tilawa");

/** What is held. `md5` is the fingerprint the publisher lists, read 2026-12-29. */
export const RECORDINGS = [
  {
    name: "minshawi-nahawand-58",
    file: "M058.mp3",
    url: "https://archive.org/download/M053M058NahawandMinshawi/M058.mp3",
    page: "https://archive.org/details/M053M058NahawandMinshawi",
    md5: "3a04cff5703ef4014011e541fcfd111b",
    bytes: 6245880,
    says: "Nahawand Minshawi 053 058 (the uploader's title)",
    licence: "none stated",
  },
];

const hash = (kind, bytes) => createHash(kind).update(bytes).digest("hex");
const log = (ev, extra = "") => console.log(`${new Date().toISOString()} pid=${process.pid} ev=${ev} ${extra}`);

/** Why these bytes are not the published file, or null when they are. */
export function whyNot(recording, bytes) {
  if (bytes.length !== recording.bytes) return `${bytes.length} bytes, but the publisher lists ${recording.bytes}`;
  if (hash("md5", bytes) !== recording.md5) return "its fingerprint is not the one the publisher lists";
  return null;
}

/** Save one recording with its record beside it. Returns "held" or "saved". */
export async function hold(recording, { store = STORE, get = fetch } = {}) {
  const at = join(store, recording.name, recording.file);
  if (existsSync(at)) {
    const why = whyNot(recording, readFileSync(at));
    if (why) throw new Error(`${at} was changed: ${why}. Move it away and run --save again.`);
    return "held";
  }
  const answer = await get(recording.url, { signal: AbortSignal.timeout(90_000) });
  if (!answer.ok) throw new Error(`${recording.url} answered ${answer.status}`);
  const bytes = Buffer.from(await answer.arrayBuffer());
  const why = whyNot(recording, bytes);
  if (why) throw new Error(`${recording.file} was not saved: ${why}`);
  mkdirSync(dirname(at), { recursive: true });
  writeFileSync(`${at}.part`, bytes);
  renameSync(`${at}.part`, at);
  const { url, page, md5, says, licence } = recording;
  const record = { file: recording.file, url, page, says, licence, md5, sha256: hash("sha256", bytes), savedAt: new Date().toISOString(), heardBy: null, isNahawand: null };
  writeFileSync(join(dirname(at), "record.json"), `${JSON.stringify(record, null, 2)}\n`);
  return "saved";
}

export async function main(args) {
  const { values } = parseArgs({ args, options: { save: { type: "boolean" }, check: { type: "boolean" } } });
  for (const r of RECORDINGS) {
    const at = join(STORE, r.name, r.file);
    if (values.check) {
      const why = existsSync(at) ? whyNot(r, readFileSync(at)) : "it is not held here; run with --save";
      if (why) throw new Error(`${r.name}: ${why}`);
      log("unchanged", `name=${r.name}`);
    } else if (values.save) {
      log("hold_start", `name=${r.name} url=${r.url}`);
      log("hold_done", `name=${r.name} result=${await hold(r)} file=${at}`);
    } else {
      log("would_hold", `name=${r.name} bytes=${r.bytes} licence=${JSON.stringify(r.licence)} to=${at} msg="run with --save"`);
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => {
    log("error", `msg=${JSON.stringify(e.message)}`);
    process.exit(1);
  });
}
