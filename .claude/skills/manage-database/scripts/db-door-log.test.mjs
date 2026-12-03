import assert from "node:assert/strict";
import { test } from "node:test";
import { blank, coverage, coverHeader, group, parseLogs } from "./db-door-log.mjs";

test("the project's id, emails, network addresses and keys never reach the printout", () => {
  const out = blank("host db-abcdefghijabcdefghij 10.0.0.12 - anon a@b.co eyJhbGciOi.x.y sb_publishable_Ab-9");
  assert.equal(out, "host db-<ref> <address> - anon <email> <key> <key>");
});

test("lines that differ only in numbers count as one kind, newest first", () => {
  const rows = [
    { timestamp: "2026-12-03T17:00:00Z", event_message: "Attempting to reconnect to the database in 32 seconds..." },
    { timestamp: "2026-12-03T17:05:00Z", event_message: "Attempting to reconnect to the database in 16 seconds..." },
    { timestamp: "2026-12-03T17:03:00Z", event_message: 'Failed to load the schema cache using db-schemas=pg_pgrst_no_exposed_schemas' },
  ];
  const kinds = group(rows);
  assert.equal(kinds.length, 2);
  assert.equal(kinds[0].count, 2);
  assert.equal(kinds[0].newest, "2026-12-03T17:05:00Z");
  assert.match(kinds[1].kind, /pg_pgrst_no_exposed_schemas/);
});

test("the printout says how far back it really reached, and warns when the line limit cut the window short", () => {
  const rows = [
    { timestamp: "2026-12-03T18:40:00Z", event_message: "a" },
    { timestamp: "2026-12-03T18:05:00Z", event_message: "b" },
    { timestamp: "2026-12-03T18:20:00Z", event_message: "c" },
  ];
  assert.deepEqual(coverage(rows, 500), { lines: 3, oldest: "2026-12-03T18:05:00Z", cut: false });
  assert.equal(coverage(rows, 3).cut, true);
  assert.match(coverHeader("90m", coverage(rows, 3)), /ev=door_log since=90m lines=3 oldest=2026-12-03T18:05:00Z cut=yes/);
  assert.match(coverHeader("90m", coverage(rows, 3)), /only reaches back to 2026-12-03T18:05:00Z/);
  assert.doesNotMatch(coverHeader("90m", coverage(rows, 500)), /only reaches back/);
});

test("the logs command's own status lines before the list are skipped; no list is a loud failure", () => {
  assert.deepEqual(parseLogs('Target: project x\nLoading page 1…\n[{"event_message":"a"}]'), [{ event_message: "a" }]);
  assert.throws(() => parseLogs("Error: not logged in to abcdefghijabcdefghij"), /no list of lines: Error: not logged in to <ref>/);
});
