import { test } from "node:test";
import assert from "node:assert/strict";
import { appWords } from "./app-words.mjs";

test("finds a word whichever set holds it, in both languages", () => {
  for (const lang of ["en", "ar"]) {
    const words = appWords(lang);
    for (const key of ["railGroup", "mapTitle", "reportOpen"]) assert.equal(typeof words[key], "string", `${lang} ${key}`);
  }
});

test("a repo with no word files gives no words", () => {
  assert.deepEqual(appWords("en", "/nowhere"), {});
});
