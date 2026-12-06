// Once a day, check from this laptop that the live database is still closed to everyone it
// should be closed to. Reading only: it runs the two live checks that already exist and writes
// one log line per result.
//
//   node live-check.mjs run            run both checks now, log, and alert if anything is wrong
//   node live-check.mjs session-start  the session-start hook: start a check if none ran today, and
//                                      put the last one's answer to the owner if it was not clean
//   node live-check.mjs install      write and load the daily background task (from the main checkout)
//   node live-check.mjs uninstall    stop and remove it
//
// Three outcomes per check, never confused:
//   clean          the check ran and found nothing open that should not be
//   found          the check ran and found a problem: someone must look today
//   could_not_run  the check did not finish (no login, a timeout, the service down): we know nothing
// The last two both raise a macOS notification and exit non-zero, with different words.
//
// Why: a right typed into the Supabase dashboard by hand is caught only when someone runs
// make qul-store-check. Backlog row live-check-not-scheduled.

import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { blank } from "./db-door-log.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "..", "..", "..", "..");
export const LABEL = "com.omareid.hifth.live-check";
const LOG = join(homedir(), "Library", "Logs", "hifth-live-check.log");
const PLIST = join(homedir(), "Library", "LaunchAgents", `${LABEL}.plist`);
const TIMEOUT_MS = 5 * 60 * 1000;
const GRACE_MS = 2000;

/** The two live checks, each run through its make target so the command lives in one place. */
export const CHECKS = [
  { name: "store", target: "qul-store-posture" }, // qul-store-check without the door test, which runs next
  { name: "door", target: "db-front-door-live" },
];

/**
 * Sort one check's printout into clean, found or could_not_run. Make's own exit code is 2 for any
 * failing recipe, so the printout, not the code, says which: each check prints a closing line only
 * when it got to the end.
 */
export function classify(name, out, timedOut) {
  if (timedOut) return { outcome: "could_not_run", why: `no answer within ${TIMEOUT_MS / 60000} minutes` };
  const text = String(out);
  if (name === "store") {
    const problems = text.split("\n").filter((l) => l.startsWith("PROBLEM")).map((l) => l.replace(/^PROBLEM\s+/, ""));
    if (problems.length) return { outcome: "found", why: problems.join("; ") };
    if (/^CLOSED\s/m.test(text)) return { outcome: "clean", why: "" };
    return { outcome: "could_not_run", why: lastLine(text) };
  }
  if (name === "door") {
    const done = text.match(/ev=door_done .*problems=(\d+)/);
    const msgs = text.split("\n").filter((l) => / result=problem/.test(l)).map((l) => (l.match(/check=(\S+)/)?.[1] ?? "?") + ": " + (l.match(/msg="([^"]*)"/)?.[1] ?? ""));
    // No closing line: the door's own last word says why, before the wrapper's "Command failed".
    if (!done) return { outcome: "could_not_run", why: msgs.at(-1) ?? lastLine(text) };
    if (done[1] === "0") return { outcome: "clean", why: "" };
    return { outcome: "found", why: msgs.join("; ") };
  }
  throw new Error(`no rule for the check called ${name}`);
}

/** The check's own last line, skipping make's "Error N" lines and colour codes, which say nothing. */
const COLOUR = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g"); // the terminal's colour codes
const lastLine = (text) =>
  text.replace(COLOUR, "").split("\n").map((l) => l.trim()).filter((l) => l && !/^make(\[\d+\])?: /.test(l)).pop() ?? "it printed nothing";

/** One log line in the ev= shape, with the project's id, keys and addresses blanked. */
export function logLine(at, pid, ev, fields) {
  const parts = Object.entries(fields).map(([k, v]) => (k === "msg" ? `msg="${blank(v).replace(/"/g, "'").slice(0, 600)}"` : `${k}=${v}`));
  return `${at} pid=${pid} ev=${ev} ${parts.join(" ")}`.trimEnd();
}

/** What the notification says: found and could_not_run must never read alike. */
export function alertText(results) {
  const found = results.filter((r) => r.outcome === "found").map((r) => r.name);
  const blind = results.filter((r) => r.outcome === "could_not_run").map((r) => r.name);
  if (found.length) return `PROBLEM: the live database check found something open (${found.join(", ")}). Read ${LOG}.`;
  const clean = results.filter((r) => r.outcome === "clean").map((r) => r.name);
  if (blind.length && clean.length) return `The live database check could not run (${blind.join(", ")}), so that part was not checked today; clean: ${clean.join(", ")}. Read ${LOG}.`;
  if (blind.length) return `The live database check could not run (${blind.join(", ")}), so nothing was checked today. Read ${LOG}.`;
  return "";
}

function log(ev, fields) {
  mkdirSync(dirname(LOG), { recursive: true });
  appendFileSync(LOG, logLine(new Date().toISOString(), process.pid, ev, fields) + "\n");
}

/**
 * Run one check in its own process group and stop the whole group at the time limit, or as soon as
 * the check itself ends. A plain time limit stops only the first program: one under it that ignores
 * the stop keeps the output open and the run waits it out (found 2026-12-03), and launchd does not
 * start the next day's run while one is still going.
 */
export function runCheck(cmd, args, { cwd, env, timeoutMs }) {
  return new Promise((done) => {
    let out = "";
    let settled = false;
    const child = spawn(cmd, args, { cwd, env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
    const stopGroup = () => {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        // the group is already gone
      }
    };
    const finish = (r) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      done({ out, ...r });
    };
    const timer = setTimeout(() => {
      stopGroup();
      finish({ status: null, timedOut: true });
    }, timeoutMs);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("error", (e) => finish({ status: null, timedOut: false, error: e.message }));
    // The check ended: whatever it left behind is stopped, so the output closes and the run goes on.
    // A program caught mid-start can miss that stop (about one run in twelve on this Mac), so after
    // a short grace the group is stopped again and the output closed by hand, and the run says so.
    child.on("exit", (code) => {
      stopGroup();
      setTimeout(() => {
        if (settled) return;
        stopGroup();
        child.stdout.destroy();
        child.stderr.destroy();
        finish({ status: code, timedOut: false, leftRunning: true });
      }, GRACE_MS).unref();
    });
    child.on("close", (code) => finish({ status: code, timedOut: false }));
  });
}

async function run() {
  const env = { ...process.env };
  delete env.SUPABASE_ACCESS_TOKEN; // it would beat the hifth profile's login
  log("live_check_start", { repo: REPO });
  const results = [];
  for (const c of CHECKS) {
    log("check_before", { check: c.name });
    const r = await runCheck("make", ["-s", c.target], { cwd: REPO, env, timeoutMs: TIMEOUT_MS });
    if (r.timedOut) log("check_timeout", { check: c.name });
    if (r.error) log("check_spawn_error", { check: c.name, msg: r.error });
    if (r.leftRunning) log("check_left_running", { check: c.name, msg: "a program it started kept its output open after it ended; stopped again and closed" });
    const { outcome, why } = classify(c.name, r.out, r.timedOut);
    log("check_after", { check: c.name, outcome, exit: r.status ?? "none", ...(why ? { msg: why } : {}) });
    results.push({ name: c.name, outcome });
  }
  const alert = alertText(results);
  log("live_check_done", { result: alert ? (alert.startsWith("PROBLEM") ? "found" : "could_not_run") : "clean" });
  if (existsSync(LOCK)) unlinkSync(LOCK); // the next session start may begin the next one
  if (alert) {
    spawnSync("osascript", ["-e", `display notification ${JSON.stringify(alert)} with title "Hifth live check" sound name "Basso"`], { timeout: 15000 });
    console.error(alert);
    process.exitCode = alert.startsWith("PROBLEM") ? 1 : 2;
  }
}

// ── At session start ────────────────────────────────────────────────────────────────────────────
// The owner's call (2026-12-05): the check belongs to session start, not a 09:00 background task.
// A new session reads the log, starts a fresh check in the background when none ran in the last
// day (so the session is not held up), and puts the last check's answer to the owner when it was
// not clean. Silent when all is well; loud when it cannot read its own log.
const LOCK = join(homedir(), "Library", "Logs", "hifth-live-check.lock");
const STALE_MS = 20 * 3600 * 1000; // under a day, so a session each morning starts one
const RUNNING_MS = 15 * 60 * 1000; // a run takes a few minutes; a start older than this with no end died

/** From the log's text: should a fresh check start now, and what (if anything) must the owner hear? */
export function sessionStart(logText, now) {
  const lines = String(logText).split("\n");
  const at = (l) => Date.parse(l.split(" ")[0]);
  let start = -1;
  let done = -1;
  lines.forEach((l, i) => {
    if (/ ev=live_check_start(\s|$)/.test(l)) start = i;
    if (/ ev=live_check_done(\s|$)/.test(l)) done = i;
  });
  const running = start > done && now - at(lines[start]) < RUNNING_MS;
  const run = !running && (done < 0 || now - at(lines[done]) >= STALE_MS);
  let say = null;
  const result = done >= 0 ? lines[done].match(/ result=(\S+)/)?.[1] : "clean";
  if (result !== "clean") {
    let from = done;
    while (from > 0 && !/ ev=live_check_start(\s|$)/.test(lines[from])) from--;
    const why = lines
      .slice(from, done)
      .filter((l) => / ev=check_after /.test(l) && !/ outcome=clean(\s|$)/.test(l))
      .map((l) => `${l.match(/ check=(\S+)/)?.[1] ?? "?"}: ${l.match(/ msg="([^"]*)"/)?.[1] ?? "no reason logged"}`)
      .join("; ");
    const when = new Date(at(lines[done])).toISOString().slice(0, 16).replace("T", " ") + " UTC";
    say =
      result === "found"
        ? `[hifth live check] PROBLEM: the live database check on ${when} found something open that should be closed (${why}). ` +
          `Before other work, ask the owner with AskUserQuestion: look into it this session (run make live-check to see it again, then the manage-database skill) or not this session (it stays open on the live database until someone does).`
        : `[hifth live check] The live database check on ${when} could not run, so the live database was not checked (${why}). ` +
          `Before other work, ask the owner with AskUserQuestion: fix it this session (run make live-check and follow its message) or not this session (the live database goes unchecked until then).`;
    say += ` Log: ${LOG}`;
  }
  return { run, say };
}

/**
 * Which Node the background check runs on. The checks need the version in .nvmrc, and the Node a
 * hook starts with is whatever is first on the PATH (on this Mac, an old one). Returns the running
 * Node's path when it is new enough, else the newest installed folder of the wanted version, else null.
 */
export function pickNode(wanted, current, currentPath, installed) {
  const major = (v) => Number(String(v).replace(/^v/, "").split(".")[0]);
  if (major(current) >= Number(wanted)) return currentPath;
  const parts = (v) => v.replace(/^v/, "").split(".").map(Number);
  const fits = installed.filter((v) => major(v) === Number(wanted)).sort((a, b) => {
    const [x, y] = [parts(a), parts(b)];
    return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  });
  return fits.at(-1) ?? null;
}

/** Start one check in the background, unless another session just did. Returns why not, or null. */
function startInBackground() {
  const wanted = readFileSync(join(REPO, ".nvmrc"), "utf8").trim();
  const nvm = join(homedir(), ".nvm", "versions", "node");
  const picked = pickNode(wanted, process.version, process.execPath, existsSync(nvm) ? readdirSync(nvm) : []);
  if (!picked) return `it needs Node ${wanted} and found only ${process.version}; install it with nvm install ${wanted}`;
  const node = picked === process.execPath ? picked : join(nvm, picked, "bin", "node");
  // Two sessions opening together start one check: the first to make the lock file runs it.
  try {
    writeFileSync(LOCK, String(process.pid), { flag: "wx" });
  } catch (e) {
    if (e.code !== "EEXIST") return `could not make its lock file ${LOCK}: ${e.message}`;
    if (Date.now() - statSync(LOCK).mtimeMs < RUNNING_MS) return null; // another session's check is starting
    writeFileSync(LOCK, String(process.pid));
  }
  // Always the main checkout's copy: it holds the saved logins, which a second working copy may lack,
  // and a check run without them would report could-not-run to every later session.
  const common = spawnSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: REPO, encoding: "utf8" }).stdout.trim();
  const main = common ? dirname(common) : REPO;
  const script = join(main, ".claude", "skills", "manage-database", "scripts", "live-check.mjs");
  if (!existsSync(script)) return `the main checkout ${main} has no ${script}; move it forward to main`;
  const env = { ...process.env, PATH: `${dirname(node)}:${process.env.PATH ?? "/usr/bin:/bin"}` };
  const child = spawn(node, [script, "run"], { cwd: main, env, detached: true, stdio: "ignore" });
  child.on("error", () => {}); // a failed start is logged by the run itself, or found stale next time
  child.unref();
  return null;
}

function sessionStartHook() {
  let text = "";
  try {
    text = readFileSync(LOG, "utf8");
  } catch (e) {
    if (e.code !== "ENOENT") {
      console.log(`[hifth live check] could not read its log ${LOG} (${e.message}), so nobody is told whether the live database is still closed. Fix the file's permissions.`);
      return;
    }
  }
  const { run, say } = sessionStart(text, Date.now());
  const notStarted = run ? startInBackground() : null;
  if (notStarted) console.log(`[hifth live check] could not start the daily live database check: ${notStarted}.`);
  if (say) console.log(run && !notStarted ? `${say} A fresh check has started in the background; its answer shows at the next session start.` : say);
}

/** The launchd file, built with this Mac's paths at install time rather than checked in. */
export function plist({ launcher, repo, path, log }) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key><array><string>${esc(launcher)}</string></array>
  <key>WorkingDirectory</key><string>${esc(repo)}</string>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>${esc(path)}</string></dict>
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>9</integer><key>Minute</key><integer>0</integer></dict>
  <key>ProcessType</key><string>Background</string>
  <key>StandardOutPath</key><string>/dev/null</string>
  <key>StandardErrorPath</key><string>${esc(log)}</string>
</dict>
</plist>
`;
}

function install() {
  const branch = spawnSync("git", ["branch", "--show-current"], { cwd: REPO, encoding: "utf8" }).stdout.trim();
  if (branch !== "main") {
    throw new Error(`install from the main checkout, which stays on main and moves forward with it; this checkout is on "${branch || "no branch"}". Run make live-check-install there.`);
  }
  const which = (tool) => {
    const r = spawnSync("/usr/bin/which", [tool], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(`cannot find ${tool} on this PATH; the daily task needs it. Put it on PATH and run install again.`);
    return dirname(r.stdout.trim());
  };
  const dirs = [dirname(process.execPath), which("dotenvx"), which("supabase"), join(homedir(), ".local", "bin"), "/usr/bin", "/bin", "/usr/sbin", "/sbin"];
  const path = [...new Set(dirs)].join(":");
  const uid = process.getuid();
  spawnSync("launchctl", ["bootout", `gui/${uid}/${LABEL}`]);
  for (let i = 0; i < 40 && spawnSync("launchctl", ["print", `gui/${uid}/${LABEL}`]).status === 0; i++) spawnSync("sleep", ["0.25"]);
  writeFileSync(PLIST, plist({ launcher: join(HERE, "hifth-live-check"), repo: REPO, path, log: LOG }));
  const r = spawnSync("launchctl", ["bootstrap", `gui/${uid}`, PLIST], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`launchctl could not load it: ${r.stderr.trim()}`);
  log("live_check_installed", { label: LABEL, hour: 9 });
  // One run now, through the real background path, which no test from a terminal can stand in for.
  const k = spawnSync("launchctl", ["kickstart", `gui/${uid}/${LABEL}`], { encoding: "utf8" });
  if (k.status !== 0) throw new Error(`installed, but launchctl could not start the first run: ${k.stderr.trim()}`);
  console.log(`installed: ${LABEL} runs every day at 09:00 (or at the next wake), and has started once now.`);
  console.log(`In a minute, read the last lines of ${LOG}: a live_check_done line means the background path works.`);
}

function uninstall() {
  spawnSync("launchctl", ["bootout", `gui/${process.getuid()}/${LABEL}`]);
  if (existsSync(PLIST)) unlinkSync(PLIST);
  log("live_check_uninstalled", { label: LABEL });
  console.log(`removed: ${LABEL}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const command = process.argv[2];
  try {
    if (command === "run") await run();
    else if (command === "session-start") sessionStartHook();
    else if (command === "install") install();
    else if (command === "uninstall") uninstall();
    else throw new Error("usage: live-check.mjs run | session-start | install | uninstall");
  } catch (e) {
    console.error(`ev=live_check result=could_not_run msg="${blank(e.message)}"`);
    process.exitCode = 2;
  }
}
