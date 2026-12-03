import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { LOGINS } from "../../../../scripts/lib/db-logins.mjs";
import { alterStatement, loginUrl, pickLogins, scramVerifier } from "./db-login-enable.mjs";

// RFC 7677 section 3: user "user", password "pencil", this salt, 4096 rounds. The server's
// signature over this exchange is printed in the RFC, so a verifier that reproduces it is the
// one Postgres would accept for "pencil".
const RFC_SALT = Buffer.from("W22ZaJ0SNY7soEsUEjb6gQ==", "base64");
const RFC_AUTH_MESSAGE =
  "n=user,r=rOprNGfwEbeRWgbNEkqO," +
  "r=rOprNGfwEbeRWgbNEkqO%hvYDpWUa2RaTCAfuxFIlj)hNlF$k0,s=W22ZaJ0SNY7soEsUEjb6gQ==,i=4096," +
  "c=biws,r=rOprNGfwEbeRWgbNEkqO%hvYDpWUa2RaTCAfuxFIlj)hNlF$k0";
const RFC_SERVER_SIGNATURE = "6rriTRBi23WpRR/wtup+mMhUZUn/dB5nLTJRsjl95G4=";

test("the password's check value matches the published SCRAM example", () => {
  const v = scramVerifier("pencil", RFC_SALT);
  const m = v.match(/^SCRAM-SHA-256\$4096:([A-Za-z0-9+/=]+)\$([A-Za-z0-9+/=]+):([A-Za-z0-9+/=]+)$/);
  assert.ok(m, `not Postgres's stored shape: ${v}`);
  assert.equal(m[1], "W22ZaJ0SNY7soEsUEjb6gQ==");
  const serverKey = Buffer.from(m[3], "base64");
  assert.equal(createHmac("sha256", serverKey).update(RFC_AUTH_MESSAGE).digest("base64"), RFC_SERVER_SIGNATURE);
});

test("the statement sent to the database never holds the password", () => {
  const password = "a".repeat(48);
  const sql = alterStatement("qul_reader", scramVerifier(password));
  assert.match(sql, /^alter role qul_reader login password 'SCRAM-SHA-256\$4096:[^']+';$/);
  assert.ok(!sql.includes(password));
});

test("only the four tool logins can be turned on; never the owner's or a made-up one", () => {
  assert.throws(() => alterStatement("postgres", "SCRAM-SHA-256$4096:x$y:z"), /not a tool login/);
  assert.throws(() => alterStatement("qul_reader; drop table x", "SCRAM-SHA-256$4096:x$y:z"), /not a tool login/);
  assert.throws(() => alterStatement("qul_reader", "plain"), /check value/);
});

test("each login's address is the pooler's, with the login written <login>.<project ref>", () => {
  const pooler = "postgresql://postgres.abcdefghijabcdefghij@aws-0-us-east-1.pooler.supabase.com:5432/postgres";
  assert.equal(
    loginUrl(pooler, "list_counter", "f00d"),
    "postgresql://list_counter.abcdefghijabcdefghij:f00d@aws-0-us-east-1.pooler.supabase.com:5432/postgres",
  );
  assert.throws(() => loginUrl("postgresql://postgres@localhost:54322/postgres", "list_counter", "f00d"), /pooler address/);
});

test("ALL picks every login, a job picks one, anything else is refused with the choices", () => {
  assert.deepEqual(pickLogins("all").map((l) => l.login), Object.values(LOGINS).map((l) => l.login));
  assert.deepEqual(pickLogins("reader").map((l) => l.name), ["SUPABASE_QUL_READER_URL"]);
  assert.throws(() => pickLogins("owner"), /loader, reader, counter, backup/);
});
