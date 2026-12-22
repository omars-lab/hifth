// The small server the picture scripts use: it serves the folder it is given,
// a folder's index page, and nothing outside that folder.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { serveBuiltCopy } from "./lib/serve-built-copy.mjs";

// fetch() tidies "../" out of an address before sending it, so the raw path is
// sent by hand: that is the request a careless page or script could make.
const get = (url, path) =>
  new Promise((done, fail) => {
    const { hostname, port } = new URL(url);
    const req = request({ hostname, port, path, method: "GET" }, (res) => {
      let body = "";
      res.on("data", (c) => (body += c));
      res.on("end", () => done({ status: res.statusCode, type: res.headers["content-type"], body }));
    });
    req.on("error", fail);
    req.end();
  });

test("it serves the folder's files and index page, and nothing outside the folder", async () => {
  const base = mkdtempSync(join(tmpdir(), "serve-built-copy-"));
  const copy = join(base, "copy");
  mkdirSync(join(copy, "assets"), { recursive: true });
  writeFileSync(join(copy, "index.html"), "<p>made-up page</p>");
  writeFileSync(join(copy, "assets", "a.json"), '{"made":"up"}');
  writeFileSync(join(base, "outside.txt"), "not part of the copy");
  // A folder beside it whose name starts the same way must not be reachable.
  mkdirSync(join(base, "copy-other"));
  writeFileSync(join(base, "copy-other", "b.txt"), "a neighbour");
  const { url, close } = await serveBuiltCopy(copy);
  try {
    assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/);
    const index = await get(url, "/");
    assert.equal(index.status, 200);
    assert.equal(index.type, "text/html");
    assert.equal(index.body, "<p>made-up page</p>");
    const data = await get(url, "/assets/a.json");
    assert.equal(data.status, 200);
    assert.equal(data.type, "application/json");
    assert.equal((await get(url, "/missing.js")).status, 404);
    // A plain "../" is folded away when the address is read, so it asks for a
    // file inside the folder that is not there. With the slash written as %2f
    // it survives to the path, and is refused.
    assert.equal((await get(url, "/../outside.txt")).status, 404);
    assert.equal((await get(url, "/..%2foutside.txt")).status, 403);
    assert.equal((await get(url, "/..%2fcopy-other%2fb.txt")).status, 403);
  } finally {
    await close();
    rmSync(base, { recursive: true, force: true });
  }
});
