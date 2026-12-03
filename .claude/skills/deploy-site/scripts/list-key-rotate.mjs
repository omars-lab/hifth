#!/usr/bin/env node
/**
 * Make a new key for hifth.app's email list, and put it everywhere it goes, without anyone seeing it.
 *
 *   make list-key-rotate ARGS="--account <id>"            new key: database, keys file, site
 *   make list-key-rotate ARGS="--account <id> --retire"   after the next upload: remove every
 *                                                         hifth.app key but the saved one
 *
 * The site's sign-up form proves itself to the list with LIST_KEY; the list keeps only its SHA-256
 * hash (notify.server_keys). This makes a random key on this laptop, and in this order:
 *   1. adds its hash to the live list (so a key the site holds is never one the list refuses),
 *   2. saves the key in .env and re-encrypts .env.encrypted (the same writer make env-set uses),
 *   3. sends it to the Cloudflare project as a secret (site-setup.mjs, account checked first).
 * Older keys stay valid until --retire, because the live site keeps its old key until its next
 * upload. The key itself is never printed, put on a command line, or sent to the database; only its
 * hash goes there. Must run inside dotenvx (the make target does).
 */
import { createHash, randomBytes } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { siteSetup } from "./site-setup.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const NOTE = "hifth.app";

/** The SQL for each step. Only the hash, as hex, ever appears in it. */
export const sql = {
  add: (hash, day) => `insert into notify.server_keys (hash, note) values (decode('${hash}', 'hex'), '${NOTE} ${day}');`,
  retire: (hash) => `delete from notify.server_keys where note like '${NOTE}%' and hash <> decode('${hash}', 'hex');`,
};

export const makeKey = () => {
  const key = randomBytes(32).toString("hex");
  return { key, hash: createHash("sha256").update(key, "utf8").digest("hex") };
};

/** The whole job, with every outside step handed in, so it can be tested without a database. */
export async function rotate({ account, retire = false, env = process.env, say = console.log, steps }) {
  if (!account || env.CLOUDFLARE_ACCOUNT_ID !== account) {
    say(`✗ The saved account id is not the account given with --account. Nothing was made.`);
    return false;
  }
  if (retire) return retireOld({ env, say, steps });
  const { key, hash } = makeKey();
  const day = new Date().toISOString().slice(0, 10);
  say(`  new key made (its hash starts ${hash.slice(0, 8)})`);

  if (!steps.query(sql.add(hash, day))) {
    say(`✗ The live list would not take the new key's hash. Nothing was saved; the old key still works.`);
    return false;
  }
  say(`  1. the live list knows the new key`);

  if (!steps.save(key)) {
    say(`✗ Could not save LIST_KEY in .env. The list knows a key nobody holds; run this again (it is harmless).`);
    return false;
  }
  say(`  2. LIST_KEY saved in .env and .env.encrypted (commit .env.encrypted)`);

  const sent = await steps.send({ ...env, LIST_KEY: key });
  if (!sent) {
    say(`✗ Cloudflare did not take LIST_KEY. It is saved here; send it again with make hifth-app-site ARGS="--account <id> --send LIST_KEY".`);
    return false;
  }
  say(`  3. LIST_KEY sent to the site; the live site uses it from its next upload`);

  say(`  Older keys still work until the next upload. After it: make list-key-rotate ARGS="--account <id> --retire"`);
  return true;
}

/** After an upload: remove every hifth.app key from the list except the one saved here. */
function retireOld({ env, say, steps }) {
  if (!env.LIST_KEY) {
    say(`✗ No LIST_KEY saved here, so there is no key to keep. Nothing was removed.`);
    return false;
  }
  const hash = createHash("sha256").update(env.LIST_KEY, "utf8").digest("hex");
  if (!steps.query(sql.retire(hash))) {
    say(`✗ Could not remove the older keys. The saved one still works; try again.`);
    return false;
  }
  say(`  older hifth.app keys removed; the list keeps only the saved one (hash starts ${hash.slice(0, 8)})`);
  return true;
}

/** The database tool refuses a live write from a helper unless it is told yes up front; running
 *  this command is that yes (the owner's, given before it runs). */
export function queryArgs(statement) {
  return ["--profile", join(homedir(), ".supabase", "profiles", "hifth.yaml"), "--workdir", REPO, "db", "query", "--remote", "--yes", "--output-format", "json", statement];
}

/** The tool's own reason for refusing: its JSON error's code and message, else its last line. */
export function supabaseSaid(output) {
  const lines = output.trim().split("\n");
  for (const line of lines.toReversed()) {
    try {
      const { error } = JSON.parse(line);
      if (error?.message) return `${error.code ? `${error.code}: ` : ""}${error.message}`;
    } catch {
      // not a JSON line; look at the one before
    }
  }
  return lines.at(-1);
}

function query(statement) {
  const e = { ...process.env };
  delete e.SUPABASE_ACCESS_TOKEN; // it would beat the profile's login
  const r = spawnSync("supabase", queryArgs(statement), { encoding: "utf8", env: e });
  if (r.status !== 0) console.log(`    supabase said: ${supabaseSaid(`${r.stdout ?? ""}\n${r.stderr ?? ""}`)}`);
  return r.status === 0;
}

function save(key) {
  const set = spawnSync("python3", [join(REPO, "scripts/env/lib/envfile.py"), "set", "LIST_KEY", join(REPO, ".env")], {
    input: `${key}\n`,
    encoding: "utf8",
    stdio: ["pipe", "inherit", "inherit"],
  });
  if (set.status !== 0) return false;
  try {
    execFileSync("bash", [join(REPO, "scripts/env/env-sync.sh"), "encrypt"], { cwd: REPO, stdio: ["ignore", "inherit", "inherit"] });
    return true;
  } catch {
    return false;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--account");
  const ok = await rotate({
    account: at === -1 ? undefined : args[at + 1],
    retire: args.includes("--retire"),
    steps: {
      query,
      save,
      send: (env) => siteSetup({ env, account: env.CLOUDFLARE_ACCOUNT_ID, send: ["LIST_KEY"] }),
    },
  });
  process.exit(ok ? 0 : 1);
}
