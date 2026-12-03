// Turn on a laptop tool's own database login and save its address, never showing the password.
//
//   make db-login-enable LOGIN=reader     one login (loader, reader, counter, backup)
//   make db-login-enable LOGIN=all        all four
//
// For each login: a new random password is made here, in memory. Only its SCRAM check value (the
// salted one-way form Postgres stores; it cannot be turned back into the password) is sent to the
// live database, in "alter role <login> login password '<check value>'". The address, with the
// password in it, goes to .env on the save command's stdin and is then encrypted. No password is
// printed, written to a temporary file, or put on any program's command line, where other
// programs on the laptop could read it.
//
// Running it again gives that login a new password and saves the new address; the old one stops
// working at once. It writes to the live database, so it runs only when the owner has said yes.
// Why the logins exist: docs/design/database-row-security.md. The owner's dashboard route, which
// this replaces: the manage-database skill, "Turn on a tool's login".

import { createHash, createHmac, pbkdf2Sync, randomBytes } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LOGINS } from "../../../../scripts/lib/db-logins.mjs";
import { queryArgs, supabaseSaid } from "../../deploy-site/scripts/list-key-rotate.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const ROUNDS = 4096;
const TOOL_LOGINS = new Set(Object.values(LOGINS).map((l) => l.login));

/** Postgres's stored form of a SCRAM-SHA-256 password (RFC 5802 / 7677). */
export function scramVerifier(password, salt = randomBytes(16)) {
  const salted = pbkdf2Sync(password, salt, ROUNDS, 32, "sha256");
  const clientKey = createHmac("sha256", salted).update("Client Key").digest();
  const storedKey = createHash("sha256").update(clientKey).digest();
  const serverKey = createHmac("sha256", salted).update("Server Key").digest();
  return `SCRAM-SHA-256$${ROUNDS}:${salt.toString("base64")}$${storedKey.toString("base64")}:${serverKey.toString("base64")}`;
}

/** The one statement sent to the database. Refuses anything but a tool login and a check value. */
export function alterStatement(login, verifier) {
  if (!TOOL_LOGINS.has(login)) throw new Error(`"${login}" is not a tool login; the four are ${[...TOOL_LOGINS].join(", ")}`);
  if (!/^SCRAM-SHA-256\$\d+:[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+:[A-Za-z0-9+/=]+$/.test(verifier))
    throw new Error("that is not a SCRAM check value; a plain password must never be sent");
  return `alter role ${login} login password '${verifier}';`;
}

/** The pooler address saved by "supabase link", with the user changed to <login>.<ref>. */
export function loginUrl(poolerUrl, login, password) {
  const m = poolerUrl.trim().match(/^postgresql:\/\/postgres\.([a-z]{20})@([^/:@]+\.pooler\.supabase\.com):(\d+)\/postgres$/);
  if (!m) throw new Error("supabase/.temp/pooler-url is not the project's pooler address; link this checkout first (manage-database skill, step 2)");
  return `postgresql://${login}.${m[1]}:${password}@${m[2]}:${m[3]}/postgres`;
}

/** "all", or one job name from scripts/lib/db-logins.mjs. */
export function pickLogins(which) {
  if (which === "all") return Object.values(LOGINS);
  if (LOGINS[which]) return [LOGINS[which]];
  throw new Error(`LOGIN must be all or one of ${Object.keys(LOGINS).join(", ")}; got "${which ?? ""}"`);
}

function run(which) {
  const logins = pickLogins(which);
  const poolerFile = join(REPO, "supabase", ".temp", "pooler-url");
  if (!existsSync(poolerFile)) throw new Error("no supabase/.temp/pooler-url; link this checkout first (manage-database skill, step 2)");
  const pooler = readFileSync(poolerFile, "utf8");
  loginUrl(pooler, "qul_reader", "x"); // refuse early, before any live write, if the address is wrong

  let turnedOn = 0;
  for (const l of logins) {
    const password = randomBytes(24).toString("hex");
    const env = { ...process.env };
    delete env.SUPABASE_ACCESS_TOKEN; // it would beat the profile's login
    const r = spawnSync("supabase", queryArgs(alterStatement(l.login, scramVerifier(password))), { encoding: "utf8", env });
    if (r.status !== 0) {
      console.log(`ev=login_enable login=${l.login} result=refused msg="${supabaseSaid(`${r.stdout ?? ""}\n${r.stderr ?? ""}`)}"`);
      break;
    }
    const set = spawnSync("python3", [join(REPO, "scripts/env/lib/envfile.py"), "set", l.name, join(REPO, ".env")], {
      input: `${loginUrl(pooler, l.login, password)}\n`,
      encoding: "utf8",
      stdio: ["pipe", "inherit", "inherit"],
    });
    if (set.status !== 0) {
      console.log(`ev=login_enable login=${l.login} result=on_but_not_saved msg="the login is on with a password nobody holds; run this again for it"`);
      break;
    }
    turnedOn += 1;
    console.log(`ev=login_enable login=${l.login} result=on saved=${l.name}`);
  }
  if (turnedOn > 0)
    execFileSync("bash", [join(REPO, "scripts/env/env-sync.sh"), "encrypt"], { cwd: REPO, stdio: ["ignore", "inherit", "inherit"] });
  if (turnedOn < logins.length) process.exitCode = 1;
  else console.log("Next: make db-logins-check, then make qul-store-check.");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    run(process.argv[2]);
  } catch (e) {
    console.log(`ev=login_enable result=problem msg="${e.message}"`);
    process.exitCode = 1;
  }
}
