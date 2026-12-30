/** The microphone check on made-up sound: tones and noise, never a voice. */
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { measure, problems, toWav } from "./microphone-check/measure.mjs";
import { start } from "./microphone-check/serve.mjs";

const RATE = 48000;
let seed = 1;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
/** Two quiet seconds, then a buzz with overtones up to `top`, over a faint room. */
const take = ({ top = 9000, loud = 0.1, room = 0.0005 } = {}) =>
  Float32Array.from({ length: RATE * 5 }, (_, i) => {
    let s = noise() * room;
    if (i > RATE * 2) for (let f = 200; f <= top; f += 200) s += (loud / Math.sqrt(top / 200)) * Math.sin((2 * Math.PI * f * i) / RATE + f);
    return Math.max(-1, Math.min(1, s));
  });

test("a clear voice is good enough", () => {
  const m = measure(take(), RATE);
  assert.deepEqual(problems(m), []);
  assert.ok(Math.abs(m.topHz - 9000) < 600, `heard up to ${m.topHz}`);
});

test("each fault is named, and only that one", () => {
  const holed = take();
  holed.fill(0, RATE * 3, RATE * 3 + 960);
  const cases = [[take({ top: 3200 }), /phone call/], [take({ room: 0.05 }), /stand clear/], [take({ loud: 6 }), /cut off/], [holed, /holes/]];
  for (const [samples, words] of cases) {
    const found = problems(measure(samples, RATE));
    assert.equal(found.length, 1, `${words}: ${found}`);
    assert.match(found[0], words);
  }
});

test("silence is said to be silence", () => {
  assert.match(problems(measure(new Float32Array(RATE * 3), RATE))[0], /Almost nothing/);
});

test("a take is saved as it was sent, and nothing else is served", async () => {
  const store = mkdtempSync(join(tmpdir(), "microphone-check-"));
  const server = await start({ port: 0, store });
  const at = `http://127.0.0.1:${server.address().port}`;
  try {
    const wav = Buffer.from(toWav(take(), RATE));
    assert.equal((await fetch(`${at}/save`, { method: "POST", body: wav })).status, 400);
    const res = await fetch(`${at}/save`, { method: "POST", headers: { "x-facts": encodeURIComponent('{"rate":48000}') }, body: wav });
    assert.equal(res.status, 200);
    const name = await res.text();
    assert.deepEqual(readFileSync(join(store, `${name}.wav`)), wav);
    assert.equal(readdirSync(store).length, 2);
    assert.equal((await fetch(`${at}/serve.mjs`)).status, 404);
    assert.equal((await fetch(`${at}/`)).status, 200);
  } finally {
    server.close();
    rmSync(store, { recursive: true });
  }
});
