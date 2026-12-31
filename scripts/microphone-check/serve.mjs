#!/usr/bin/env node
/**
 * The microphone check, for the owner's own iPad.
 *
 * Serves the test page on this Mac only (127.0.0.1). A browser gives a page the
 * microphone only over https, so `make microphone-check` also asks Tailscale to
 * offer it to the owner's own devices, and takes that back when it stops.
 *
 * What the page saves goes to the main checkout's `private/tilawa/microphone/`, which git ignores:
 * a recording of a person's voice is never in the repo.
 *
 *   node scripts/microphone-check/serve.mjs [--port 7121] [--tailscale]
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { privateTilawa } from "../lib/private-tilawa.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PAGES = { "/": ["index.html", "text/html; charset=utf-8"], "/measure.mjs": ["measure.mjs", "text/javascript"] };
/** Ten seconds at 48,000 samples a second is under 1 MB; four times that is plenty. */
const MOST = 4 * 1024 * 1024;

export function start({ port, store = join(privateTilawa(), "microphone") }) {
  const server = createServer(async (req, res) => {
    const say = (code, text, type = "text/plain; charset=utf-8") => res.writeHead(code, { "content-type": type, "cache-control": "no-store" }).end(text);
    if (req.method === "GET" && Object.hasOwn(PAGES, req.url)) {
      const [file, type] = PAGES[req.url];
      return say(200, readFileSync(join(HERE, file)), type);
    }
    if (req.method !== "POST" || req.url !== "/save") return say(404, "Not here.");
    // The page's own requests only: another site open in the browser cannot set this header without asking first.
    if (!req.headers["x-facts"]) return say(400, "No measurements came with the recording.");
    try {
      const facts = JSON.parse(decodeURIComponent(req.headers["x-facts"]));
      const parts = [];
      let size = 0;
      for await (const part of req) {
        size += part.length;
        if (size > MOST) return say(413, "The recording is too long.");
        parts.push(part);
      }
      const name = `take-${new Date().toISOString().replace(/[:.]/g, "-")}`;
      mkdirSync(store, { recursive: true });
      writeFileSync(join(store, `${name}.wav`), Buffer.concat(parts), { flag: "wx" });
      writeFileSync(join(store, `${name}.json`), `${JSON.stringify(facts, null, 2)}\n`, { flag: "wx" });
      console.log(`${new Date().toISOString()} ev=take_saved name=${name} bytes=${size}`);
      return say(200, name);
    } catch (e) {
      console.error(`${new Date().toISOString()} ev=take_not_saved why=${JSON.stringify(e.message)}`);
      return say(500, "The Mac could not save it.");
    }
  });
  return new Promise((ok, fail) => server.once("error", fail).listen(port, "127.0.0.1", () => ok(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf("--port");
  const port = at === -1 ? 7121 : Number(process.argv[at + 1]);
  const server = await start({ port });
  const tailscale = "/Applications/Tailscale.app/Contents/MacOS/Tailscale";
  const shared = process.argv.includes("--tailscale");
  if (shared) {
    execFileSync(tailscale, ["serve", "--bg", `--https=${port}`, `http://127.0.0.1:${port}`], { stdio: "ignore" });
    const { Self } = JSON.parse(execFileSync(tailscale, ["status", "--json"], { encoding: "utf8" }));
    console.log(`On the iPad, open:  https://${Self.DNSName.replace(/\.$/, "")}:${port}/`);
  }
  console.log(`On this Mac, open:  http://localhost:${port}/\nPress Control-C to stop.`);
  const stop = () => {
    if (shared) execFileSync(tailscale, ["serve", `--https=${port}`, "off"], { stdio: "ignore" });
    server.close();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}
