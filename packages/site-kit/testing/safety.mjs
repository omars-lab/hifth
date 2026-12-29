// The safety tests every signed-in Hifth site runs over its own actions, so a new site can't
// forget one. The site hands over its settings and actions; made-up people and keys do the rest.
//
//   safetyTests({ site, actions, migrations });

import { test } from "node:test";
import assert from "node:assert/strict";
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from "jose";
import { ACCESS_HEADER, accessSignIn } from "../lib/access.mjs";
import { openSite } from "../lib/door.mjs";
import { may, siteProblems } from "../lib/site.mjs";
import { localD1 } from "./d1.mjs";

export const TEAM = "made-up.cloudflareaccess.com";

/** A made-up Cloudflare: signs notes with its own key, and one with a stranger's. */
export async function madeUpAccess() {
  const [ours, stranger] = await Promise.all([generateKeyPair("RS256"), generateKeyPair("RS256")]);
  const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(ours.publicKey)), kid: "k1", alg: "RS256" }] });
  const note = (email, { aud = "this-site", iss = `https://${TEAM}`, exp = "5m", key = ours.privateKey } = {}) =>
    new SignJWT({ email }).setProtectedHeader({ alg: "RS256", kid: "k1" }).setIssuedAt(exp === "past" ? 1 : undefined).setIssuer(iss).setAudience(aud).setExpirationTime(exp === "past" ? 2 : exp).sign(key);
  return { keys, note, strangerKey: stranger.privateKey };
}

/** The site, open, with one made-up active person in each role: <role>@example.org. */
export async function madeUpSite({ site, actions, migrations = [], clock }) {
  const access = await madeUpAccess();
  const { db, rows } = localD1(...migrations);
  for (const role of Object.keys(site.roles)) {
    await db.prepare("INSERT INTO people (id, email, name, role, status, created_at) VALUES (?, ?, ?, ?, 'active', 1)").bind(role, `${role}@example.org`, `Made-up ${role}`, role).run();
  }
  const env = { DB: db, ACCESS_TEAM: TEAM, ACCESS_AUD: "this-site" };
  const answer = openSite({ site, signIn: accessSignIn({ keys: access.keys }), actions, ...(clock ? { clock } : {}) });
  const origin = `https://${site.host}`;
  /** Ask as someone. `as` is an email, or null for nobody; `with` replaces headers. */
  const ask = async (name, { as = null, body, params, note, headers = {} } = {}) => {
    const change = !!(actions[name]?.change || actions[name]?.asks);
    const signed = note ?? (as ? await access.note(as) : null);
    const request = new Request(`${origin}/api/${name}`, {
      method: change ? "POST" : "GET",
      headers: { ...(change ? { origin, "content-type": "application/json" } : {}), ...(signed ? { [ACCESS_HEADER]: signed } : {}), ...headers },
      ...(change ? { body: JSON.stringify(body ?? {}) } : {}),
    });
    const response = await answer(request, env, name, params);
    return { status: response.status, body: await response.json(), headers: response.headers };
  };
  return { ask, db, rows, env, answer, access, origin };
}

export function safetyTests({ site, actions, migrations = [] }) {
  const names = Object.keys(actions);
  const open = () => madeUpSite({ site, actions, migrations });

  test(`${site.name}: its settings are right`, () => assert.deepEqual(siteProblems(site), []));

  test(`${site.name}: nobody gets in without a true note for this very site`, async () => {
    const { ask, access } = await open();
    const role = Object.keys(site.roles)[0];
    const email = `${role}@example.org`;
    const bad = {
      none: undefined,
      nonsense: "not.a.note",
      "a stranger's key": await access.note(email, { key: access.strangerKey }),
      "another site's note": await access.note(email, { aud: "another-site" }),
      "another team's note": await access.note(email, { iss: "https://else.cloudflareaccess.com" }),
      "an old note": await access.note(email, { exp: "past" }),
    };
    for (const name of names) for (const [what, note] of Object.entries(bad)) assert.equal((await ask(name, { note })).status, 401, `${name} with ${what}`);
  });

  test(`${site.name}: someone signed in but not in its people, or paused, gets nothing`, async () => {
    const { ask, db } = await open();
    await db.prepare("UPDATE people SET status = 'paused'").run();
    for (const name of names) {
      assert.equal((await ask(name, { as: "stranger@example.org" })).status, 403, name);
      for (const role of Object.keys(site.roles)) assert.equal((await ask(name, { as: `${role}@example.org` })).status, 403, `${name}, paused ${role}`);
    }
  });

  test(`${site.name}: each role is refused everything not listed for it`, async () => {
    const { ask, rows } = await open();
    for (const name of names) for (const role of Object.keys(site.roles)) if (!may(site, role, actions[name].may)) assert.equal((await ask(name, { as: `${role}@example.org` })).status, 403, `${role} did ${name}`);
    assert.equal(rows("change_log").length, 0);
  });

  test(`${site.name}: a change asked for by another site's page is refused`, async () => {
    const { ask } = await open();
    for (const name of names.filter((n) => actions[n].change || actions[n].asks)) {
      const role = Object.keys(site.roles).find((r) => may(site, r, actions[name].may));
      assert.equal((await ask(name, { as: `${role}@example.org`, headers: { origin: "https://elsewhere.example" } })).status, 403, name);
    }
  });

  test(`${site.name}: the app is answered only what is marked for it, and no other address is answered at all`, async () => {
    const { answer, env, origin } = await open();
    const look = async (name, from) => (await answer(new Request(`${origin}/api/${name}`, { method: "OPTIONS", headers: { origin: from } }), env, name)).headers.get("access-control-allow-origin");
    for (const name of names) {
      for (const from of site.askedFrom ?? []) assert.equal(await look(name, from), actions[name].fromApp ? from : null, `${name} from ${from}`);
      for (const from of ["https://elsewhere.example", "http://localhost:5173", "null"]) assert.equal(await look(name, from), null, `${name} from ${from}`);
    }
  });
}
