#!/usr/bin/env node
/**
 * Run the browser tests on the Mac Studio, against the site as it is built here.
 *
 * On the laptop the suite shares the machine with every other session, takes 25
 * minutes or more, and fails tests that pass alone (2026-12-30: two Firefox
 * tests timed out on a page reload, at a load of 60 on 18 cores). The Studio is
 * nearly idle, runs the same macOS, and passes the same golden pictures.
 *
 * It sends the checkout's tracked files as they are on disk, plus the two built
 * folders (apps/web/dist, packages/core/dist): the very bundle the size and text
 * checks just passed. Files git ignores, the private notes among them, are never
 * sent, and a build that holds a private folder is refused. The Studio's half is
 * scripts/browser-tests-on-studio.sh. The results come back to
 * apps/web/test-results and apps/web/playwright-report, where a run here would
 * have left them.
 *
 * If the Studio can't be reached it refuses; it never runs here unasked.
 * HIFTH_E2E=here runs them on this Mac.
 *
 *   node scripts/browser-tests.mjs --project=desktop [any `playwright test` option]
 *
 * Tested by scripts/browser-tests.test.mjs.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, realpathSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";

/** What the build makes and the tests need; git ignores both. */
const BUILT = ["apps/web/dist", "packages/core/dist"];
/** What a run leaves behind, relative to apps/web. */
const RESULTS = ["test-results", "playwright-report"];

/** Where the tests run: on the Studio, unless asked to run here. */
export const whereToRun = (env) => (env.HIFTH_E2E === "here" ? "here" : "studio");

/** One word for a remote shell, whatever it holds. */
export const quoted = (word) => `'${String(word).replaceAll("'", `'\\''`)}'`;

/** git, asked about this checkout: the settings git hands a hook (GIT_INDEX_FILE and the like) would name another. */
function git(root, ...args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
  return spawnSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 1 << 28, env });
}

/** The files to send: every tracked file still on disk, and everything in the built folders. */
export function filesToSend(root) {
  const listed = git(root, "ls-files", "-z");
  if (listed.status !== 0) throw new Error(`git could not list the files: ${listed.stderr.trim()}`);
  const files = listed.stdout.split("\0").filter((f) => f && existsSync(join(root, f)));
  for (const folder of BUILT) {
    if (!existsSync(join(root, folder))) throw new Error(`${folder} is not built; run: make build`);
    for (const e of readdirSync(join(root, folder), { recursive: true, withFileTypes: true })) {
      if (!e.isDirectory()) files.push(join(e.parentPath, e.name).slice(root.length).replace(/^\//, ""));
    }
  }
  const held = files.find((f) => BUILT.some((b) => f.startsWith(`${b}/`)) && f.split("/").includes("private"));
  if (held) throw new Error(`the build holds a private file (${held}), which must not leave this Mac; run: make build`);
  return files;
}

/** New files git does not know yet, which are not sent: said out loud, so a new test's absence is no puzzle. */
function newFiles(root) {
  const r = git(root, "ls-files", "--others", "--exclude-standard");
  return (r.stdout ?? "").split("\n").filter(Boolean);
}

const refuse = (why) => (console.error(`ev=browser_tests_refused msg="${why}"`), 1);
const done = (child) => new Promise((ok) => child.on("error", () => ok(127)).on("close", (code) => ok(code ?? 1)));

async function onStudio(root, args, env) {
  // First of all, so no refusal below leaves an older run's results to be read as this one's.
  for (const r of RESULTS) rmSync(join(root, "apps/web", r), { recursive: true, force: true });
  let files;
  try {
    files = filesToSend(root);
  } catch (e) {
    return refuse(e.message);
  }
  const host = env.REMOTE_RUN_HOST || "studio";
  const ssh = ["-T", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10", "-o", "ServerAliveInterval=30", host];
  const dir = `"$HOME/remote-runs/work/hifth-e2e-${randomBytes(4).toString("hex")}"`;
  const unreachable = `the Mac Studio (${host}) could not be reached, or the connection dropped. Is it awake? To run them on this Mac instead, put HIFTH_E2E=here before the same command`;

  console.log(`  browser tests: on the Mac Studio (${files.length} files to send)`);
  const left = newFiles(root);
  if (left.length) console.log(`  not sent, because git does not know them yet (git add them first): ${left.slice(0, 3).join(", ")}${left.length > 3 ? ` and ${left.length - 3} more` : ""}`);
  const tar = spawn("tar", ["--null", "-cf", "-", "-T", "-"], { cwd: root, stdio: ["pipe", "pipe", "inherit"], env: { ...env, COPYFILE_DISABLE: "1" } });
  const send = spawn("ssh", ["-C", ...ssh, `mkdir -p ${dir} && tar -xf - -C ${dir}`], { stdio: ["pipe", "inherit", "inherit"] });
  tar.stdout.pipe(send.stdin);
  for (const s of [tar.stdin, send.stdin]) s.on("error", () => {}); // a cut connection is told by the exit code
  tar.stdin.end(files.join("\0"));
  // With nobody left to read it, tar would wait forever on a full pipe.
  send.on("close", () => tar.kill());
  const [packed, sent] = await Promise.all([done(tar), done(send)]); // a killed tar counts as failed
  if (sent !== 0) return refuse(sent === 255 ? unreachable : "the Studio could not unpack the files; see above");

  let code = 1;
  try {
    if (packed !== 0) return refuse("could not gather the files to send; see above");
    // Its input stays open for as long as this process lives: that is how the Studio knows to stop.
    const run = spawn("ssh", [...ssh, `HIFTH_E2E_WORKERS=${quoted(env.HIFTH_E2E_WORKERS ?? "")} bash ${dir}/scripts/browser-tests-on-studio.sh ${dir} ${args.map(quoted).join(" ")}`], {
      stdio: ["pipe", "inherit", "inherit"],
    });
    code = await done(run);
    if (code === 255) return refuse(unreachable);
    const back = spawn("bash", ["-o", "pipefail", "-c", 'dest=$1; shift; "$@" | tar -xf - -C "$dest"', "fetch", join(root, "apps/web"), "ssh", ...ssh, `cd ${dir}/apps/web && tar -cf - $(ls -d ${RESULTS.join(" ")} 2>/dev/null)`], {
      stdio: ["ignore", "inherit", "inherit"],
    });
    if ((await done(back)) !== 0 && code === 0) return refuse("the tests passed, but their results could not be fetched, so nothing shows which tests ran");
    return code;
  } finally {
    spawnSync("ssh", [...ssh, `rm -rf ${dir}`], { stdio: "ignore" });
  }
}

async function main() {
  const root = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "");
  const args = process.argv.slice(2);
  if (whereToRun(process.env) === "studio") return onStudio(root, args, process.env);
  console.log("  browser tests: on this Mac (HIFTH_E2E=here)");
  return done(spawn("pnpm", ["-C", "apps/web", "exec", "playwright", "test", ...args], { cwd: root, stdio: "inherit" }));
}

// Compared by real path: started through a linked folder, a plain comparison would skip the run and pass.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(await main());
