#!/usr/bin/env node
/**
 * contribute.hifth.app on this laptop, with made-up people and an empty memory each time.
 *
 *   node apps/contribute/scripts/laptop.mjs [--port 7440]      (or: make contribute)
 *
 * Open /as/<name> to come in as one of them: admin, second-admin, adviser, trusted, new. It
 * listens on this computer only, and nothing is kept when it stops.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { laptopSignIn } from "@hifth/site-kit";
import { localD1 } from "@hifth/site-kit/testing";
import { openContribute } from "../lib/site.mjs";

const HERE = fileURLToPath(new URL("..", import.meta.url));
const at = process.argv.indexOf("--port");
const port = at === -1 ? 7440 : Number(process.argv[at + 1]);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
// The same page rules as online, so a page that breaks them breaks here first.
const PAGE_HEADERS = Object.fromEntries(readFileSync(join(HERE, "public/_headers"), "utf8").split("\n").filter((l) => l.startsWith("  ")).map((l) => { const i = l.indexOf(":"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));

const { db } = localD1(join(HERE, "migrations"));
const env = { DB: db, MADE_UP_PEOPLE: "on" };
const answer = openContribute(laptopSignIn());
const address = `http://localhost:${port}`;
const email = (who) => `${who}@example.org`;
const NOW = Math.floor(Date.now() / 1000);
const PEOPLE = { admin: ["c-admin222", "Made-up Admin", "admin"], "second-admin": ["c-second22", "Made-up Second Admin", "admin"], adviser: ["c-advise22", "Made-up Adviser", "adviser"], trusted: ["c-trust222", "Made-up Trusted Scholar", "contributor"], new: ["c-newper22", "Made-up New Scholar", "contributor"] };
for (const [who, [id, name, role]] of Object.entries(PEOPLE)) {
  await db.prepare("INSERT INTO people (id, email, name, role, created_at) VALUES (?, ?, ?, ?, ?)").bind(id, email(who), name, role, NOW).run();
  if (role === "contributor") await db.prepare("INSERT INTO contributors (person_id, subject, invited_by, standing, trusted_by, stated, agreed_at) VALUES (?, 'Tafseer', 'c-admin222', ?, ?, 'Studied at a made-up school.', ?)").bind(id, who, who === "trusted" ? "c-second22" : null, NOW).run();
}
const asSomeone = async (who, name, body) => {
  const response = await answer(new Request(`${address}/api/${name}`, { method: "POST", headers: { origin: address, "content-type": "application/json", cookie: `made-up-person=${email(who)}` }, body: JSON.stringify(body) }), env, name);
  if (!response.ok) throw new Error(`${who} ${name}: ${(await response.json()).say}`);
};
const verse = (s) => `quran/hafs-kfqc/${s}`;
const newWork = { id: "sample-lamp", kind: "tafsir", order: "verse", title: "The Sample Lamp (made up)", lang: "en", by: [{ name: "Sample Author", role: "author" }], printings: [{ id: "sample-lamp.first", publisher: "Sample House", year: { ce: 2000 }, volumes: 10, describedFrom: "title-page" }] };
await asSomeone("new", "give", { newWork, how: "opened-this-edition", via: "sample-lamp.first", reference: { verse: verse("2:30"), work: "sample-lamp", relation: "explains", at: { under: { verse: verse("2:30") }, spots: [{ printing: "sample-lamp.first", volume: "1", from: "212", to: "215" }] }, note: "Sample note: what the word for a successor covers." } });
await asSomeone("trusted", "vouch", { name: "Made-up Applicant", email: "applicant@example.org", subject: "Tafseer", basis: "taught-them", says: "I taught them for two years." });

createServer(async (req, res) => {
  const send = (status, headers, body) => (res.writeHead(status, headers), res.end(body));
  try {
    const url = new URL(req.url, address);
    if (url.pathname.startsWith("/as/")) return Object.hasOwn(PEOPLE, url.pathname.slice(4)) ? send(302, { location: "/", "set-cookie": `made-up-person=${encodeURIComponent(email(url.pathname.slice(4)))}; Path=/; HttpOnly; SameSite=Strict` }) : send(404, {}, `Choose one of: ${Object.keys(PEOPLE).join(", ")}`);
    if (url.pathname.startsWith("/api/")) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const response = await answer(new Request(url, { method: req.method, headers: req.headers, ...(req.method === "POST" ? { body: Buffer.concat(chunks) } : {}) }), env, url.pathname.slice(5));
      return send(response.status, Object.fromEntries(response.headers), await response.text());
    }
    const file = { "/": "index.html", "/site.js": "site.js", "/site.css": "site.css" }[url.pathname];
    return file ? send(200, { ...PAGE_HEADERS, "content-type": TYPES[extname(file)] }, readFileSync(join(HERE, "public", file))) : send(404, {}, "There is nothing here.");
  } catch (error) {
    console.error(`ev=request_failed path=${req.url} error=${error.message}`);
    send(500, {}, "Something went wrong. The laptop's window says what.");
  }
}).listen(port, "127.0.0.1", () => console.log(`Contribute, with made-up people: ${address}/as/admin  (also ${Object.keys(PEOPLE).slice(1).join(", ")})`));
