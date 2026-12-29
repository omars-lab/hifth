// A site on this laptop, with made-up people and an empty memory each time. It answers this
// computer only, and nothing is kept when it stops. /as/<name> comes in as one of the people.

import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { laptopSignIn, openSite } from "../lib/index.mjs";
import { localD1 } from "../testing/d1.mjs";

const KIT = fileURLToPath(new URL("../browser/", import.meta.url));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json; charset=utf-8" };
const email = (who) => `${who}@example.org`;

/**
 * `home` is the site's folder. `people` is { name: [id, shown name, role] }. `fill` puts in the
 * made-up records, through the site's own actions where it can. `alsoFrom` is where the app is on this
 * laptop. `more(path)` names a file for an
 * address the site's public folder doesn't hold, or null.
 */
export async function openOnLaptop({ home, site, actions, people, port, fill, more = () => null, alsoFrom = [] }) {
  const at = process.argv.indexOf("--port");
  if (at !== -1) port = Number(process.argv[at + 1]);
  // The same page rules as online, so a page that breaks them breaks here first.
  const pageHeaders = Object.fromEntries(readFileSync(join(home, "public/_headers"), "utf8").split("\n").filter((l) => l.startsWith("  ")).map((l) => { const i = l.indexOf(":"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  const { db } = localD1(join(home, "migrations"));
  const env = { DB: db, MADE_UP_PEOPLE: "on" };
  const answer = openSite({ site, signIn: laptopSignIn(), actions, alsoFrom });
  const address = `http://localhost:${port}`;
  const now = Math.floor(Date.now() / 1000);
  for (const [who, [id, name, role]] of Object.entries(people)) await db.prepare("INSERT INTO people (id, email, name, role, created_at) VALUES (?, ?, ?, ?, ?)").bind(id, email(who), name, role, now).run();
  /** Do something as one of them, in the site's own way. */
  const as = async (who, name, body) => {
    const sent = actions[name].change || actions[name].asks;
    const response = await answer(new Request(`${address}/api/${name}`, { method: sent ? "POST" : "GET", headers: { origin: address, "content-type": "application/json", cookie: `made-up-person=${email(who)}` }, ...(sent ? { body: JSON.stringify(body ?? {}) } : {}) }), env, name);
    const said = await response.json();
    if (!response.ok) throw new Error(`${who} ${name}: ${said.say}`);
    return said;
  };
  await fill({ as, db, now });

  const fileFor = (path) => {
    if (path === "/kit.js" || path === "/kit.css") return join(KIT, path);
    if (path === "/") return join(home, "public/index.html");
    return /^\/[a-z-]+\.(js|css)$/.test(path) && existsSync(join(home, "public", path)) ? join(home, "public", path) : more(path);
  };
  createServer(async (req, res) => {
    const send = (status, headers, body) => (res.writeHead(status, headers), res.end(body));
    try {
      const url = new URL(req.url, address);
      const who = url.pathname.startsWith("/as/") && url.pathname.slice(4);
      if (who !== false) return Object.hasOwn(people, who) ? send(302, { location: "/", "set-cookie": `made-up-person=${encodeURIComponent(email(who))}; Path=/; HttpOnly; SameSite=Strict` }) : send(404, {}, `Choose one of: ${Object.keys(people).join(", ")}`);
      if (url.pathname.startsWith("/api/")) {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const response = await answer(new Request(url, { method: req.method, headers: req.headers, ...(req.method === "POST" ? { body: Buffer.concat(chunks) } : {}) }), env, url.pathname.slice(5));
        return send(response.status, Object.fromEntries(response.headers), await response.text());
      }
      const file = fileFor(url.pathname);
      return file ? send(200, { ...pageHeaders, "content-type": TYPES[extname(file)] }, readFileSync(file)) : send(404, {}, "There is nothing here.");
    } catch (error) {
      console.error(`ev=request_failed path=${new URL(req.url, address).pathname} error=${error.message}`);
      send(500, {}, "Something went wrong. The laptop's window says what.");
    }
  }).listen(port, "127.0.0.1", () => console.log(`${site.name}, with made-up people: ${Object.keys(people).map((p) => `${address}/as/${p}`).join("  ")}`));
}
