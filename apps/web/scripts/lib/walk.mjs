/**
 * What the walks between the app and a Hifth site share (teach-walk.mjs, contribute-walk.mjs):
 * the app built into a folder thrown away after, both sides started and stopped, one browser
 * page per made-up person, and a picture when asked for.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
export const APP = "http://localhost:4173";
export const say = (event, more = "") => console.log(`${new Date().toISOString()} ev=${event}${more && ` ${more}`}`);

async function start(running, name, args, options, address) {
  if (await fetch(address).then(() => true, () => false)) throw new Error(`${address} is already in use. Stop what is there, then run this again.`);
  const child = spawn(process.execPath, args, { stdio: ["ignore", "ignore", "inherit"], ...options });
  running.push(child);
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null) throw new Error(`${name} stopped before it was ready`);
    if (await fetch(address).then(() => true, () => false)) return say("ready", `what="${name}"`);
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${name} did not answer at ${address} in a minute`);
}

/**
 * Run `steps` with both sides up. `site` is the site's folder in apps/ and `address` where it
 * opens; `env` is the build switch the app needs. The app is built, not served by the dev server,
 * which carries the comment button and writes in the repo's comment files as pages open.
 */
export async function walk({ name, site, address, env }, steps) {
  const at = process.argv.indexOf("--shots");
  const shots = at === -1 ? null : process.argv[at + 1];
  const running = [];
  const built = mkdtempSync(join(tmpdir(), "hifth-walk-"));
  const vite = join(ROOT, "apps/web/node_modules/vite/bin/vite.js");
  const inApp = { cwd: join(ROOT, "apps/web"), env: { ...process.env, ...env } };
  let browser;
  try {
    say("building");
    const build = spawnSync(process.execPath, [vite, "build", "--outDir", built, "--emptyOutDir"], { ...inApp, encoding: "utf8" });
    if (build.status !== 0) throw new Error(`the app did not build: ${build.stderr.trim().split("\n").slice(-5).join(" ")}`);
    await start(running, "the site", [join(ROOT, `apps/${site}/scripts/laptop.mjs`)], {}, address);
    await start(running, "the app", [vite, "preview", "--outDir", built, "--host", "localhost", "--port", "4173", "--strictPort"], inApp, APP);
    browser = await chromium.launch();
    const errors = [];
    /** A browser of their own, signed in on the site as this made-up person. */
    const as = async (who, more = {}) => {
      const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-US", ...more })).newPage();
      page.setDefaultTimeout(30_000);
      page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
      await page.goto(`${address}/as/${who}`);
      return page;
    };
    const picture = (page, file) => shots && page.screenshot({ path: join(shots, `${file}.png`) });
    await steps({ as, picture, built, errors });
  } catch (error) {
    console.error(`ev=${name}_failed msg=${JSON.stringify(error.message)}`);
    process.exitCode = 1;
  } finally {
    await browser?.close();
    for (const child of running) child.kill();
    rmSync(built, { recursive: true, force: true });
  }
}
