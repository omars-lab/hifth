import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { hold, whyNot, whyNotHeld } from "./hold-recitation.mjs";

// Made-up bytes stand in for a recording: no recitation is in the repo.
const bytes = Buffer.from("made-up sound");
const made = {
  name: "made-up", file: "a.mp3", url: "https://example.test/a.mp3", page: "https://example.test/a",
  md5: createHash("md5").update(bytes).digest("hex"), bytes: bytes.length, says: "made up", licence: "none stated",
};
const store = () => mkdtempSync(join(tmpdir(), "hold-"));
const answer = (body) => async () => new Response(body);

test("a recording is saved byte for byte, with where it came from", async () => {
  const at = store();
  expect(await hold(made, { store: at, get: answer(bytes) })).toBe("saved");
  expect(readFileSync(join(at, "made-up/a.mp3")).equals(bytes)).toBe(true);
  const record = JSON.parse(readFileSync(join(at, "made-up/record.json"), "utf8"));
  expect(record).toMatchObject({ url: made.url, licence: "none stated", heardBy: null, isNahawand: null });
  expect(await hold(made, { store: at, get: () => { throw new Error("asked again"); } })).toBe("held");
});

test("a file that is not the published one is never saved", async () => {
  const at = store();
  await expect(hold(made, { store: at, get: answer("made-up s0und") })).rejects.toThrow(/fingerprint/);
  expect(existsSync(join(at, "made-up/a.mp3"))).toBe(false);
});

test("a held copy that was changed is refused", async () => {
  const at = store();
  await hold(made, { store: at, get: answer(bytes) });
  writeFileSync(join(at, "made-up/a.mp3"), "made-up sounD");
  await expect(hold(made, { store: at, get: answer(bytes) })).rejects.toThrow(/was changed/);
  expect(whyNot(made, Buffer.from("short"))).toMatch(/bytes/);
});

test("a held copy without its record is not good, and the next save writes the record again", async () => {
  const at = store();
  await hold(made, { store: at, get: answer(bytes) });
  expect(whyNotHeld(made, at)).toBe(null);
  rmSync(join(at, "made-up/record.json"));
  expect(whyNotHeld(made, at)).toMatch(/record .* is missing/);
  expect(await hold(made, { store: at, get: () => { throw new Error("asked again"); } })).toBe("record written again");
  expect(whyNotHeld(made, at)).toBe(null);
});
