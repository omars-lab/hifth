import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { scanPages } from "./scan-pages.mjs";

// The owner's yes to uploading the design pages holds only while they carry no keys and no open
// security hole (2027-01-01), so the upload looks for itself. Everything here is made up, and
// joined from halves so the repo's own secret check does not trip on it.
const TEAM = "Q9Z8" + "Y7X6W5";

function folder(files) {
  const root = mkdtempSync(join(tmpdir(), "hifth-scan-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return root;
}
const scan = (files) => {
  const lines = [];
  const clean = scanPages(folder(files), { team: TEAM, say: (l) => lines.push(l) });
  return { clean, text: lines.join("\n") };
};
const PAGE = "<!doctype html><title>A page</title><p>Which ring should mark a verse?</p>";

test("ordinary pages pass, and the check says so", () => {
  const r = scan({ "docs/index.html": PAGE, "docs/design/a.html": PAGE });
  assert.equal(r.clean, true);
  assert.match(r.text, /✓/);
});

for (const [what, text] of [
  ["a private key", "-----BEGIN " + "PRIVATE KEY-----\n" + "MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC7VJTUt9Us8cKj".repeat(3) + "\n-----END " + "PRIVATE KEY-----"],
  ["a real mail address", "write to someone.real" + "@yahoo.com"],
  ["the Apple team's number", `signed by ${TEAM}`],
  ["a device's id", "id 0000" + "8103-001A2B3C4D5E6F70"],
  ["a home folder on the laptop", "open /Users/" + "someone/notes"],
  ["a private network name", "https://laptop.tail1234" + ".ts.net/"],
  ["the private build's folder", "see private/" + "study-quran/1.json"],
]) {
  test(`refuses ${what}, naming the page and never the value`, () => {
    const r = scan({ "docs/index.html": PAGE, "docs/design/bad.html": `${PAGE}\n${text}` });
    assert.equal(r.clean, false);
    assert.match(r.text, /docs\/design\/bad\.html/);
    assert.doesNotMatch(r.text, new RegExp(text.split("\n")[0].slice(-12).replace(/[^A-Za-z0-9]/g, ".")));
  });
}

test("refuses the raw backlog, which lists the security steps still to do", () => {
  const r = scan({ "docs/index.html": PAGE, "docs/issues.json": "{}" });
  assert.equal(r.clean, false);
  assert.match(r.text, /docs\/issues\.json/);
});

test("a scan that cannot run is a refusal, not a pass", () => {
  const lines = [];
  const root = folder({ "docs/index.html": PAGE });
  assert.equal(scanPages(root, { team: TEAM, gitleaks: join(root, "no-such-tool"), say: (l) => lines.push(l) }), false);
  assert.match(lines.join("\n"), /gitleaks/);
});
