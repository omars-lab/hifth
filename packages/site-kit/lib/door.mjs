// The one way into a signed-in Hifth site. Each request passes the same five questions, in this
// order, before any of the site's own code runs:
//
//   1. does it come from the site's own pages (for a change), or for an action marked
//      `fromApp` from an address in the site's `askedFrom`?     else 403
//   2. does the sign-in say who this is?                        else 401
//   3. is that person in this site's people, and active?        else 403
//   4. may their role do this?                                  else 403
//   5. for a change: is there a line for the log?               else 500, and nothing is kept
//
// An action never writes. It hands back the changes it wants, and the door writes them together
// with their log line in one step, so a change without a log line can't happen.
//
//   { may: "add-reference", change: true, run: async ({ who, db, body, params, now }) => ({
//       changes: [db.prepare("INSERT …").bind(…)],
//       log: { about: "reference:abc", detail: { … } },
//       body: { … },                         // what the page is told
//     }) }
//
// An action that only reads but is asked about one person says `asks: true` in place of `change`: it
// is sent the same way as a change, so who it is about is never in an address, a browser's history
// or a server's log. It hands back a body alone.
//
// The reading app lives at another address. site.json names it in `askedFrom`, and only an action
// that says `fromApp: true` can be asked from there; a browser hides every other answer from it.
//
// An action refuses by returning refuse(status, "words the person can act on").

import { may, siteProblems } from "./site.mjs";

const HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};
export const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: HEADERS });
export const refuse = (status, say) => ({ refused: status, say });

const forApp = (origin) => ({ "access-control-allow-origin": origin, "access-control-allow-credentials": "true", vary: "Origin" });

/** The biggest message the door reads. A long import is sent in parts. */
export const MOST_BYTES = 512 * 1024;

async function readBody(request) {
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return { bad: 415, say: "Send JSON." };
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MOST_BYTES) return { bad: 413, say: "That is too much at once. Send it in smaller parts." };
  try {
    const body = JSON.parse(text);
    return body && typeof body === "object" && !Array.isArray(body) ? { body } : { bad: 400, say: "Send one JSON object." };
  } catch {
    return { bad: 400, say: "That is not JSON." };
  }
}

/**
 * Opens a site: `signIn` says who is asking (access.mjs), `actions` what the site can do.
 * `alsoFrom` is for the laptop alone, where the app is at a localhost address.
 */
export function openSite({ site, signIn, actions, alsoFrom = [], clock = () => Math.floor(Date.now() / 1000) }) {
  const problems = siteProblems(site);
  const known = new Set(Object.values(site.roles ?? {}).flat());
  for (const [name, action] of Object.entries(actions)) {
    if (!known.has(action.may)) problems.push(`action ${name}: no role may "${action.may}"; add it to a role in site.json`);
  }
  if (problems.length) throw new Error(`${site.name ?? "site"}: ${problems.join("; ")}`);

  const appAt = new Set([...(site.askedFrom ?? []), ...alsoFrom]);

  return async function answer(request, env, name, params = {}) {
    const action = Object.hasOwn(actions, name) ? actions[name] : null;
    if (!action) return reply(404, { say: "There is nothing here." });
    const origin = request.headers.get("origin");
    const app = action.fromApp === true && appAt.has(origin);
    if (app && request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...forApp(origin), "access-control-allow-methods": "GET, POST", "access-control-allow-headers": "content-type", "access-control-max-age": "600" } });
    const response = await decide(request, env, name, params, action, app || origin === new URL(request.url).origin);
    if (app) for (const [k, v] of Object.entries(forApp(origin))) response.headers.set(k, v);
    return response;
  };

  async function decide(request, env, name, params, action, ours) {
    const sent = !!(action.change || action.asks);
    if (request.method !== (sent ? "POST" : "GET")) return reply(405, { say: "That is not how this is asked." });

    // A signed-in browser sends its sign-in along even when another site's page asks, so a
    // change must come from our own pages. Browsers always send Origin with a POST.
    if (sent && !ours) return reply(403, { say: "This is asked from the site's own pages." });

    const signed = await signIn(request, env);
    if (!signed.ok) return reply(401, { say: "Sign in first." });
    const db = env.DB;
    const who = await db.prepare("SELECT id, name, role, status FROM people WHERE email = ?").bind(signed.email).first();
    if (!who || who.status !== "active" || !may(site, who.role, action.may)) return reply(403, { say: "Your account can't do this. Ask the person who invited you." });

    let body = {};
    if (sent) {
      const read = await readBody(request);
      if (read.bad) return reply(read.bad, { say: read.say });
      body = read.body;
    }
    const now = clock();
    const done = await action.run({ who, db, body, params, now, may: (what) => may(site, who.role, what) });
    if (done.refused) return reply(done.refused, { say: done.say });
    if (!action.change) {
      if (done.changes?.length) throw new Error(`${site.name}: ${name} only reads, but asked for a change`);
      return reply(200, done.body ?? {});
    }
    if (!done.changes?.length || !done.log?.about) throw new Error(`${site.name}: ${name} must hand back its changes and a log line saying what they are about`);
    const results = await db.batch([
      ...done.changes,
      db
        .prepare("INSERT INTO change_log (at, person_id, action, about, detail) VALUES (?, ?, ?, ?, ?)")
        .bind(now, who.id, name, done.log.about, JSON.stringify(done.log.detail ?? {})),
    ]);
    // `after` reads what was really written: it may still refuse, when what the change rested on went meanwhile.
    const said = done.after ? done.after(results) : (done.body ?? {});
    return said.refused ? reply(said.refused, { say: said.say }) : reply(200, said);
  }
}
