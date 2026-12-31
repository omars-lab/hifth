/**
 * Every word the app shows in one language: the start-up words and each set
 * that loads later with its own panel (`apps/web/src/messages/<set>/`).
 *
 * Read words through this, never one file by name: a word moves to a later set
 * when its panel does, and a check reading only the start-up file then finds
 * nothing (the info panel's words moved on 2026-12-31, and six readers broke).
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = fileURLToPath(new URL("../..", import.meta.url));

/** @param {string} lang @param {string} [root] the repo, or a test's stand-in @returns {Record<string, string>} */
export function appWords(lang, root = REPO) {
  const dir = join(root, "apps", "web", "src", "messages");
  if (!existsSync(dir)) return {};
  const sets = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const words = {};
  for (const file of [`${lang}.json`, ...sets.map((s) => join(s, `${lang}.json`))]) {
    if (existsSync(join(dir, file))) Object.assign(words, JSON.parse(readFileSync(join(dir, file), "utf8")));
  }
  return words;
}
