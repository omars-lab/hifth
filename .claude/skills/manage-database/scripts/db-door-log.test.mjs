import assert from "node:assert/strict";
import { test } from "node:test";
import { blank, group, parseLogs } from "./db-door-log.mjs";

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

test("the logs command's own status lines before the list are skipped; no list is a loud failure", () => {
  assert.deepEqual(parseLogs('Target: project x\nLoading page 1…\n[{"event_message":"a"}]'), [{ event_message: "a" }]);
  assert.throws(() => parseLogs("Error: not logged in to abcdefghijabcdefghij"), /no list of lines: Error: not logged in to <ref>/);
});
