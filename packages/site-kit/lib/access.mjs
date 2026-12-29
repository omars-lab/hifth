// Who is asking, by Cloudflare Access: the sign-in page Cloudflare puts in front of a site. It
// emails an invited person a one-time code, then adds a signed note to each request. The note is
// checked here every time; being behind the sign-in page is never taken on trust, because the
// site also has a pages.dev address that the sign-in page may not cover.
//
// A sign-in is a function (request, env) → { ok: true, email } or { ok: false, reason }. A site
// that needs another way in (teach.hifth.app will) passes another function to the door.

import { createRemoteJWKSet, jwtVerify } from "jose";

export const ACCESS_HEADER = "cf-access-jwt-assertion";
const CLOCK_SLACK_SECONDS = 30;

const keySets = new Map();
function keysOf(team) {
  if (!keySets.has(team)) keySets.set(team, createRemoteJWKSet(new URL(`https://${team}/cdn-cgi/access/certs`)));
  return keySets.get(team);
}

/**
 * Checks Cloudflare's note. ACCESS_TEAM is our own sign-in address (…cloudflareaccess.com) and
 * ACCESS_AUD the number of this one site there, so a note for another Hifth site is refused.
 */
export function accessSignIn({ keys } = {}) {
  return async (request, env) => {
    const team = env.ACCESS_TEAM;
    const audience = env.ACCESS_AUD;
    if (!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(team ?? "") || !audience) return { ok: false, reason: "not-set-up" };
    const note = request.headers.get(ACCESS_HEADER);
    if (!note) return { ok: false, reason: "no-note" };
    try {
      const { payload } = await jwtVerify(note, keys ?? keysOf(team), {
        algorithms: ["RS256"],
        issuer: `https://${team}`,
        audience,
        requiredClaims: ["exp", "iat", "email"],
        clockTolerance: CLOCK_SLACK_SECONDS,
      });
      if (typeof payload.email !== "string" || !payload.email.includes("@")) return { ok: false, reason: "no-email" };
      return { ok: true, email: payload.email.trim().toLowerCase() };
    } catch {
      // Why it failed is not said: the error could carry the note.
      return { ok: false, reason: "bad-note" };
    }
  };
}

const LAPTOP = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * On the laptop only: come in as one of the made-up people, named in a cookie. It answers only
 * when the site is opened on this computer AND the made-up people were switched on, so neither
 * a stray setting online nor a laptop run without it opens the door.
 */
export function laptopSignIn() {
  return async (request, env) => {
    if (env.MADE_UP_PEOPLE !== "on" || !LAPTOP.has(new URL(request.url).hostname)) return { ok: false, reason: "not-the-laptop" };
    const email = /(?:^|;\s*)made-up-person=([^;]+)/.exec(request.headers.get("cookie") ?? "")?.[1];
    return email ? { ok: true, email: decodeURIComponent(email).toLowerCase() } : { ok: false, reason: "no-note" };
  };
}
