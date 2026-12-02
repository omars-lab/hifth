import { test } from "node:test";
import assert from "node:assert/strict";
import { actOnAppleNotice, deleteAccount, handOutWord, isDevAccount, signIn, signInAsDev, signOut, whoIs, DEV_ACCOUNT, DEV_SESSION_SECONDS, MOST_WORDS_A_STRETCH, SESSION_SECONDS, WORD_SECONDS } from "./accounts.mjs";
import { localD1 } from "./test-d1.mjs";

/*
 * Accounts and sessions on hifth.app (step 10 of docs/design/sign-in.md). The database is Node's
 * own SQLite running the real migration files (test-d1.mjs), standing in for Cloudflare's D1.
 * Apple's check is stood in for: a note here is "apple:<made-up user number>", and any other
 * note fails it. apple-signin.test.mjs checks the real note checker. Written before accounts.mjs,
 * and watched failing.
 */

const T0 = 1_800_000_000;
const check = async (note) =>
  typeof note === "string" && note.startsWith("apple:")
    ? { ok: true, appleUser: note.slice("apple:".length) }
    : { ok: false, reason: "bad-signature" };

let counter = 0;
const newCode = () => `made-up-code-${(counter += 1)}`;

async function freshSignIn(db, user, at = T0) {
  const word = await handOutWord(db, { now: at, newCode });
  return signIn(db, { note: `apple:${user}`, word, check, now: at, newCode });
}

test("a first sign-in makes an account and a session, and the session finds the account", async () => {
  const { db } = localD1();
  const result = await freshSignIn(db, "000001.made-up.0001");
  assert.equal(result.ok, true);
  assert.equal(typeof result.session, "string");
  assert.equal(result.expiresAt, T0 + SESSION_SECONDS);
  assert.equal(await whoIs(db, result.session, { now: T0 + 60 }), result.accountId);
});

test("the same Apple user signing in on a second device finds the same account, with its own session", async () => {
  const { db } = localD1();
  const ipad = await freshSignIn(db, "000001.made-up.0001");
  const phone = await freshSignIn(db, "000001.made-up.0001", T0 + 30);
  assert.equal(phone.accountId, ipad.accountId);
  assert.notEqual(phone.session, ipad.session);
  assert.equal(await whoIs(db, ipad.session, { now: T0 + 60 }), ipad.accountId);
  assert.equal(await whoIs(db, phone.session, { now: T0 + 60 }), ipad.accountId);
});

test("sign-ins that have run out are cleared away at the next sign-in, anyone's; live ones stay", async () => {
  const { db, rows } = localD1();
  const old = await freshSignIn(db, "000001.made-up.0001");
  const live = await freshSignIn(db, "000002.made-up.0002", T0 + 30 * 24 * 60 * 60);
  assert.equal(rows("sessions").length, 2);
  await freshSignIn(db, "000003.made-up.0003", T0 + SESSION_SECONDS + 1);
  assert.equal(rows("sessions").length, 2);
  assert.equal(await whoIs(db, old.session, { now: T0 + SESSION_SECONDS + 2 }), null);
  assert.equal(await whoIs(db, live.session, { now: T0 + SESSION_SECONDS + 2 }), live.accountId);
});

test("two Apple users get two accounts, and our account number is not Apple's", async () => {
  const { db, rows } = localD1();
  const a = await freshSignIn(db, "000001.made-up.0001");
  const b = await freshSignIn(db, "000002.made-up.0002");
  assert.notEqual(a.accountId, b.accountId);
  assert.equal(rows("accounts").length, 2);
  for (const row of rows("accounts")) assert.ok(!row.id.includes(row.apple_user), row.id);
});

test("the database keeps only scrambled copies: no session and no one-off word in plain", async () => {
  const { db, rows } = localD1();
  const word = await handOutWord(db, { now: T0, newCode });
  assert.ok(!JSON.stringify(rows("sign_in_words")).includes(word));
  const result = await signIn(db, { note: "apple:000001.made-up.0001", word, check, now: T0, newCode });
  const kept = JSON.stringify(rows("sessions"));
  assert.ok(!kept.includes(result.session), "the session itself must not be kept");
  assert.equal(rows("sessions").length, 1);
});

test("a one-off word works once", async () => {
  const { db } = localD1();
  const word = await handOutWord(db, { now: T0, newCode });
  assert.equal((await signIn(db, { note: "apple:000001.made-up.0001", word, check, now: T0, newCode })).ok, true);
  assert.deepEqual(await signIn(db, { note: "apple:000001.made-up.0001", word, check, now: T0, newCode }), {
    ok: false,
    reason: "word-unknown",
  });
});

test("a one-off word stops working after its few minutes", async () => {
  const { db } = localD1();
  const word = await handOutWord(db, { now: T0, newCode });
  const late = await signIn(db, { note: "apple:000001.made-up.0001", word, check, now: T0 + WORD_SECONDS + 1, newCode });
  assert.deepEqual(late, { ok: false, reason: "word-unknown" });
});

test("a word hifth.app never handed out is refused", async () => {
  const { db, rows } = localD1();
  const result = await signIn(db, { note: "apple:000001.made-up.0001", word: "never-handed-out", check, now: T0, newCode });
  assert.deepEqual(result, { ok: false, reason: "word-unknown" });
  assert.equal(rows("accounts").length, 0);
});

test("a note that fails Apple's check makes no account and no session, and spends the word", async () => {
  const { db, rows } = localD1();
  const word = await handOutWord(db, { now: T0, newCode });
  assert.deepEqual(await signIn(db, { note: "forged", word, check, now: T0, newCode }), {
    ok: false,
    reason: "bad-signature",
  });
  assert.equal(rows("accounts").length, 0);
  assert.equal(rows("sessions").length, 0);
  const retry = await signIn(db, { note: "apple:000001.made-up.0001", word, check, now: T0, newCode });
  assert.deepEqual(retry, { ok: false, reason: "word-unknown" });
});

test("a session stops working when it runs out", async () => {
  const { db } = localD1();
  const { session } = await freshSignIn(db, "000001.made-up.0001");
  assert.equal(await whoIs(db, session, { now: T0 + SESSION_SECONDS + 1 }), null);
});

test("signing out on one device ends that session only", async () => {
  const { db } = localD1();
  const ipad = await freshSignIn(db, "000001.made-up.0001");
  const phone = await freshSignIn(db, "000001.made-up.0001");
  await signOut(db, ipad.session);
  assert.equal(await whoIs(db, ipad.session, { now: T0 + 60 }), null);
  assert.equal(await whoIs(db, phone.session, { now: T0 + 60 }), phone.accountId);
});

test("nothing, or a session nobody was given, finds no one", async () => {
  const { db } = localD1();
  await freshSignIn(db, "000001.made-up.0001");
  for (const junk of [undefined, null, "", "made-up-session", 42]) {
    assert.equal(await whoIs(db, junk, { now: T0 + 60 }), null, String(junk));
  }
});

// Step 13: Apple's cancel ticket, and Apple's notices that a reader has left. `trade` stands in
// for the trade with Apple and the locking (apple-link.test.mjs checks the real ones).

const APP = "app.example.hifth";
const checkWithApp = async (note) => ({ ...(await check(note)), appId: APP });

function standInTrade(answer = (asked) => `locked(${asked.code})`) {
  const asked = [];
  const trade = async (args) => {
    asked.push(args);
    return answer(args);
  };
  return { trade, asked };
}

async function signInWithCode(db, user, { code = "made-up-code", trade, at = T0 } = {}) {
  const word = await handOutWord(db, { now: at, newCode });
  return signIn(db, { note: `apple:${user}`, word, check: checkWithApp, code, trade, now: at, newCode });
}

test("a first sign-in that carries Apple's one-time code keeps the locked cancel ticket with the account", async () => {
  const { db, rows } = localD1();
  const { trade, asked } = standInTrade();
  const result = await signInWithCode(db, "000001.made-up.0001", { trade });
  assert.equal(result.ok, true);
  assert.deepEqual(asked, [{ code: "made-up-code", appId: APP, accountId: result.accountId }]);
  assert.deepEqual(rows("apple_tickets"), [
    { account_id: result.accountId, sealed: "locked(made-up-code)", app_id: APP, created_at: T0 },
  ]);
});

test("once a ticket is kept, later sign-ins do not trade again", async () => {
  const { db, rows } = localD1();
  const { trade, asked } = standInTrade();
  await signInWithCode(db, "000001.made-up.0001", { trade });
  const again = await signInWithCode(db, "000001.made-up.0001", { code: "second-code", trade, at: T0 + 30 });
  assert.equal(again.ok, true);
  assert.equal(asked.length, 1);
  assert.equal(rows("apple_tickets").length, 1);
});

test("a sign-in with no one-time code trades nothing and still signs in", async () => {
  const { db, rows } = localD1();
  const { trade, asked } = standInTrade();
  // (Leaving the code out here would fall back to the helper's made-up one, so null stands for that.)
  for (const code of [null, "", 42]) {
    assert.equal((await signInWithCode(db, "000001.made-up.0001", { code, trade })).ok, true, String(code));
  }
  assert.equal(asked.length, 0);
  assert.equal(rows("apple_tickets").length, 0);
});

test("a trade that fails never stops the sign-in, and the next sign-in tries again", async () => {
  const { db, rows } = localD1();
  const none = standInTrade(() => null);
  const first = await signInWithCode(db, "000001.made-up.0001", { trade: none.trade });
  assert.equal(first.ok, true);
  const broken = async () => {
    throw new Error("made-up failure");
  };
  assert.equal((await signInWithCode(db, "000001.made-up.0001", { trade: broken })).ok, true);
  assert.equal(rows("apple_tickets").length, 0);
  const works = standInTrade();
  await signInWithCode(db, "000001.made-up.0001", { code: "third-code", trade: works.trade });
  assert.equal(rows("apple_tickets").length, 1);
});

test("a kept ticket that can no longer be opened (the key file was replaced) is traded for a new one at the next sign-in", async () => {
  const { db, rows } = localD1();
  const { trade, asked } = standInTrade();
  const first = await signInWithCode(db, "000001.made-up.0001", { trade });
  const opens = async ({ sealed }) => sealed !== "locked(made-up-code)";
  const word = await handOutWord(db, { now: T0 + 30, newCode });
  const again = await signIn(db, { note: "apple:000001.made-up.0001", word, check: checkWithApp, code: "second-code", trade, opens, now: T0 + 30, newCode });
  assert.equal(again.ok, true);
  assert.equal(asked.length, 2);
  assert.deepEqual(rows("apple_tickets"), [
    { account_id: first.accountId, sealed: "locked(second-code)", app_id: APP, created_at: T0 + 30 },
  ]);
});

test("a kept ticket that still opens is not traded again, and a failed trade leaves the old one", async () => {
  const { db, rows } = localD1();
  const { trade, asked } = standInTrade();
  await signInWithCode(db, "000001.made-up.0001", { trade });
  const word = await handOutWord(db, { now: T0 + 30, newCode });
  await signIn(db, { note: "apple:000001.made-up.0001", word, check: checkWithApp, code: "second-code", trade, opens: async () => true, now: T0 + 30, newCode });
  assert.equal(asked.length, 1);

  const none = standInTrade(() => null);
  const word2 = await handOutWord(db, { now: T0 + 60, newCode });
  const late = await signIn(db, { note: "apple:000001.made-up.0001", word: word2, check: checkWithApp, code: "third-code", trade: none.trade, opens: async () => false, now: T0 + 60, newCode });
  assert.equal(late.ok, true);
  assert.equal(none.asked.length, 1);
  assert.equal(rows("apple_tickets")[0].sealed, "locked(made-up-code)");
});

test("a note that fails Apple's check trades nothing", async () => {
  const { db } = localD1();
  const { trade, asked } = standInTrade();
  const word = await handOutWord(db, { now: T0, newCode });
  await signIn(db, { note: "forged", word, check: checkWithApp, code: "made-up-code", trade, now: T0, newCode });
  assert.equal(asked.length, 0);
});

test("Apple's notice that a reader stopped using Apple sign-in ends every session and drops the ticket, and keeps the account", async () => {
  const { db, rows } = localD1();
  const { trade } = standInTrade();
  const ipad = await signInWithCode(db, "000001.made-up.0001", { trade });
  const phone = await signInWithCode(db, "000001.made-up.0001", { trade, at: T0 + 30 });
  const other = await signInWithCode(db, "000002.made-up.0002", { trade });
  const done = await actOnAppleNotice(db, { type: "consent-revoked", appleUser: "000001.made-up.0001", at: T0 + 60 });
  assert.equal(done, "signed-out");
  assert.equal(await whoIs(db, ipad.session, { now: T0 + 90 }), null);
  assert.equal(await whoIs(db, phone.session, { now: T0 + 90 }), null);
  assert.equal(await whoIs(db, other.session, { now: T0 + 90 }), other.accountId);
  assert.deepEqual(rows("apple_tickets").map((r) => r.account_id), [other.accountId]);
  assert.equal(rows("accounts").length, 2);
});

test("an old notice sent again does not undo a sign-in made after it", async () => {
  const { db, rows } = localD1();
  const { trade } = standInTrade();
  const back = await signInWithCode(db, "000001.made-up.0001", { trade, at: T0 + 600 });
  await actOnAppleNotice(db, { type: "consent-revoked", appleUser: "000001.made-up.0001", at: T0 + 60 });
  assert.equal(await whoIs(db, back.session, { now: T0 + 700 }), back.accountId);
  assert.equal(rows("apple_tickets").length, 1);
});

test("Apple's notice that a reader deleted their Apple account deletes everything kept about them", async () => {
  const { db, rows } = localD1();
  const { trade } = standInTrade();
  await signInWithCode(db, "000001.made-up.0001", { trade });
  const other = await signInWithCode(db, "000002.made-up.0002", { trade });
  const done = await actOnAppleNotice(db, { type: "account-delete", appleUser: "000001.made-up.0001", at: T0 + 60 });
  assert.equal(done, "deleted");
  assert.deepEqual(rows("accounts").map((r) => r.id), [other.accountId]);
  assert.deepEqual(rows("sessions").map((r) => r.account_id), [other.accountId]);
  assert.deepEqual(rows("apple_tickets").map((r) => r.account_id), [other.accountId]);
});

test("a notice about a reader we do not know, or of a kind we keep nothing for, changes nothing", async () => {
  const { db, rows } = localD1();
  const { trade } = standInTrade();
  const kept = await signInWithCode(db, "000001.made-up.0001", { trade });
  assert.equal(await actOnAppleNotice(db, { type: "account-delete", appleUser: "000009.nobody.0009", at: T0 + 60 }), "nothing");
  assert.equal(await actOnAppleNotice(db, { type: "email-disabled", appleUser: "000001.made-up.0001", at: T0 + 60 }), "nothing");
  assert.equal(await actOnAppleNotice(db, { type: "made-up-kind", appleUser: "000001.made-up.0001", at: T0 + 60 }), "nothing");
  assert.equal(await whoIs(db, kept.session, { now: T0 + 90 }), kept.accountId);
  assert.equal(rows("apple_tickets").length, 1);
});

// Step 14: delete my account. `cut` stands in for opening the ticket and Apple's revoke call.

test("deleting an account removes the account, every session and the ticket, and cuts the link with Apple", async () => {
  const { db, rows } = localD1();
  const { trade } = standInTrade();
  const ipad = await signInWithCode(db, "000001.made-up.0001", { trade });
  const phone = await signInWithCode(db, "000001.made-up.0001", { trade, at: T0 + 30 });
  const other = await signInWithCode(db, "000002.made-up.0002", { code: "other-code", trade });
  const asked = [];
  const cut = async (args) => {
    asked.push(args);
    return true;
  };
  const result = await deleteAccount(db, ipad.accountId, { cut });
  assert.deepEqual(result, { appleLink: "cut" });
  assert.deepEqual(asked, [{ sealed: "locked(made-up-code)", appId: APP, accountId: ipad.accountId }]);
  assert.equal(await whoIs(db, ipad.session, { now: T0 + 60 }), null);
  assert.equal(await whoIs(db, phone.session, { now: T0 + 60 }), null);
  assert.deepEqual(rows("accounts").map((r) => r.id), [other.accountId]);
  assert.deepEqual(rows("sessions").map((r) => r.account_id), [other.accountId]);
  assert.deepEqual(rows("apple_tickets").map((r) => r.account_id), [other.accountId]);
  assert.ok(!JSON.stringify([rows("accounts"), rows("sessions"), rows("apple_tickets")]).includes("000001.made-up.0001"));
});

test("when Apple cannot be told, everything is still deleted and the reply says the link was left", async () => {
  for (const cut of [
    async () => false,
    async () => {
      throw new Error("made-up failure");
    },
    undefined,
  ]) {
    const { db, rows } = localD1();
    const { trade } = standInTrade();
    const reader = await signInWithCode(db, "000001.made-up.0001", { trade });
    assert.deepEqual(await deleteAccount(db, reader.accountId, { cut }), { appleLink: "left" });
    assert.equal(rows("accounts").length, 0);
    assert.equal(rows("sessions").length, 0);
    assert.equal(rows("apple_tickets").length, 0);
  }
});

test("an account with no ticket is deleted without asking Apple, and the link is left", async () => {
  const { db, rows } = localD1();
  const reader = await freshSignIn(db, "000001.made-up.0001");
  let asked = 0;
  const cut = async () => {
    asked += 1;
    return true;
  };
  assert.deepEqual(await deleteAccount(db, reader.accountId, { cut }), { appleLink: "left" });
  assert.equal(asked, 0);
  assert.equal(rows("accounts").length, 0);
});

test("after deleting, the same Apple user signing in again starts a new, empty account", async () => {
  const { db } = localD1();
  const before = await freshSignIn(db, "000001.made-up.0001");
  await deleteAccount(db, before.accountId, {});
  const after = await freshSignIn(db, "000001.made-up.0001", T0 + 60);
  assert.equal(after.ok, true);
  assert.notEqual(after.accountId, before.accountId);
});

test("left to itself, a word and a session are long random codes", async () => {
  const { db } = localD1();
  const word = await handOutWord(db, { now: T0 });
  assert.match(word, /^[0-9a-f]{64}$/);
  const { session } = await signIn(db, { note: "apple:000001.made-up.0001", word, check, now: T0 });
  assert.match(session, /^[0-9a-f]{64}$/);
});

// Step 17: a limit on how many one-off words are handed out in each ten minutes.

test("only so many one-off words are handed out in one stretch; the next ask gets none and keeps nothing", async () => {
  const { db, rows } = localD1();
  for (let i = 0; i < MOST_WORDS_A_STRETCH; i += 1) {
    assert.equal(typeof (await handOutWord(db, { now: T0, newCode })), "string", `word ${i + 1}`);
  }
  assert.equal(await handOutWord(db, { now: T0, newCode }), null);
  assert.equal(rows("sign_in_words").length, MOST_WORDS_A_STRETCH);
  assert.deepEqual(rows("sign_in_counts").map((row) => row.handed_out), [MOST_WORDS_A_STRETCH]);
});

test("asking for a word and burning it with a junk note, over and over, still runs into the limit", async () => {
  const { db } = localD1();
  const junk = async () => ({ ok: false, reason: "bad-note" });
  let handed = 0;
  for (let i = 0; i < MOST_WORDS_A_STRETCH * 3; i += 1) {
    const word = await handOutWord(db, { now: T0, newCode });
    if (word === null) break;
    handed += 1;
    await signIn(db, { note: "junk", word, check: junk, now: T0, newCode });
  }
  assert.equal(handed, MOST_WORDS_A_STRETCH);
});

test("a refused ask writes nothing at all", async () => {
  const { db, rows } = localD1();
  for (let i = 0; i < MOST_WORDS_A_STRETCH; i += 1) await handOutWord(db, { now: T0, newCode });
  const before = JSON.stringify([rows("sign_in_words"), rows("sign_in_counts")]);
  for (let i = 0; i < 5; i += 1) assert.equal(await handOutWord(db, { now: T0, newCode }), null);
  assert.equal(JSON.stringify([rows("sign_in_words"), rows("sign_in_counts")]), before);
});

test("the next stretch starts afresh, and clears the words and the count from the one before", async () => {
  const { db, rows } = localD1();
  const start = Math.ceil(T0 / WORD_SECONDS) * WORD_SECONDS;
  for (let i = 0; i < MOST_WORDS_A_STRETCH; i += 1) await handOutWord(db, { now: start, newCode });
  assert.equal(await handOutWord(db, { now: start + WORD_SECONDS - 1, newCode }), null);
  const later = start + WORD_SECONDS + 1;
  assert.equal(typeof (await handOutWord(db, { now: later, newCode })), "string");
  assert.equal(rows("sign_in_words").length, 1);
  assert.deepEqual(rows("sign_in_counts").map((row) => row.handed_out), [1]);
});

test("a used-up stretch never touches readers who are already signed in", async () => {
  const { db } = localD1();
  const reader = await freshSignIn(db, "000001.made-up.0001");
  let refused = false;
  for (let i = 0; i <= MOST_WORDS_A_STRETCH && !refused; i += 1) refused = (await handOutWord(db, { now: T0, newCode })) === null;
  assert.equal(refused, true);
  assert.equal(await whoIs(db, reader.session, { now: T0 + 60 }), reader.accountId);
});

// The shared dev account (question ㉓ on the sign-in page) is found by a reserved name in the
// column that otherwise holds Apple's user number. Apple's numbers are digits, dots and hex
// letters, so they can never be that name; these tests make sure nothing from Apple reaches it
// even if a note or a notice somehow named it.

test("signing in as dev makes one shared account, each sign-in with its own session", async () => {
  const { db, rows } = localD1();
  const a = await signInAsDev(db, { now: T0, newCode });
  const b = await signInAsDev(db, { now: T0 + 1, newCode });
  assert.equal(a.accountId, b.accountId);
  assert.notEqual(a.session, b.session);
  assert.equal(rows("accounts").length, 1);
  assert.equal(rows("accounts")[0].apple_user, DEV_ACCOUNT);
  assert.equal(a.expiresAt, T0 + DEV_SESSION_SECONDS);
  assert.equal(await isDevAccount(db, a.accountId), true);
});

test("an Apple note naming the dev account's reserved name is refused", async () => {
  const { db, rows } = localD1();
  const dev = await signInAsDev(db, { now: T0, newCode });
  const result = await freshSignIn(db, DEV_ACCOUNT);
  assert.deepEqual(result, { ok: false, reason: "reserved-user" });
  assert.equal(rows("sessions").length, 1);
  assert.equal(await whoIs(db, dev.session, { now: T0 + 1 }), dev.accountId);
});

test("Apple's notices never touch the dev account", async () => {
  const { db, rows } = localD1();
  const dev = await signInAsDev(db, { now: T0, newCode });
  assert.equal(await actOnAppleNotice(db, { type: "account-delete", appleUser: DEV_ACCOUNT, at: T0 + 10 }), "nothing");
  assert.equal(await actOnAppleNotice(db, { type: "consent-revoked", appleUser: DEV_ACCOUNT, at: T0 + 10 }), "nothing");
  assert.equal(rows("accounts").length, 1);
  assert.equal(await whoIs(db, dev.session, { now: T0 + 11 }), dev.accountId);
});

test("a reader's account is not the dev account", async () => {
  const { db } = localD1();
  const reader = await freshSignIn(db, "000001.made-up.0001");
  assert.equal(await isDevAccount(db, reader.accountId), false);
  assert.equal(await isDevAccount(db, "no-such-account"), false);
});

// Two readers, side by side (docs/design/database-row-security.md, step 5). Cloudflare's database
// has no row rules, so each action is tried as one reader and the other's rows are checked
// untouched. Deleting an account and Apple's notices have their own two-reader checks above.

test("two readers: one signing out leaves the other signed in", async () => {
  const { db, rows } = localD1();
  const one = await freshSignIn(db, "000001.made-up.0001");
  const two = await freshSignIn(db, "000002.made-up.0002");
  await signOut(db, one.session);
  assert.equal(await whoIs(db, one.session, { now: T0 + 60 }), null);
  assert.equal(await whoIs(db, two.session, { now: T0 + 60 }), two.accountId);
  assert.deepEqual(rows("sessions").map((r) => r.account_id), [two.accountId]);
});

test("two readers: each keeps their own Apple ticket, and a second reader's sign-in never replaces the first's", async () => {
  const { db, rows } = localD1();
  const { trade } = standInTrade();
  const one = await signInWithCode(db, "000001.made-up.0001", { code: "code-one", trade });
  const two = await signInWithCode(db, "000002.made-up.0002", { code: "code-two", trade, at: T0 + 30 });
  const byAccount = Object.fromEntries(rows("apple_tickets").map((r) => [r.account_id, r.sealed]));
  assert.deepEqual(byAccount, { [one.accountId]: "locked(code-one)", [two.accountId]: "locked(code-two)" });
  assert.notEqual(one.accountId, two.accountId);
});
