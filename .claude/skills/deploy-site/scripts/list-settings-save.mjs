#!/usr/bin/env node
/**
 * Save hifth.app's email-list address and its browser key, and send both to the site, unseen.
 *
 *   make list-settings-save   (--account <id> is optional; the saved one is used)
 *
 * The sign-up form needs SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY. Both are public by design (the
 * address comes from the project's id; the publishable key is the one made for browsers), but they
 * are still never printed. This reads the project linked here (supabase/.temp/project-ref, which
 * is not committed), asks Supabase for the project's keys, takes ONLY the publishable one (a
 * secret or legacy key is refused), saves both with the writer make env-set uses, re-encrypts,
 * then sends them to the Cloudflare project (site-setup.mjs, account checked first). The live
 * site uses them from its next upload. Must run inside dotenvx (the make target does).
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { siteSetup } from "./site-setup.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const NAMES = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"];

/** The browser key, and nothing else: a key marked publishable that looks secret is refused too. */
export function pickPublishable(keys) {
  const k = keys.find((x) => x.type === "publishable" && typeof x.api_key === "string" && x.api_key.startsWith("sb_publishable_"));
  return k ? k.api_key : null;
}

export async function saveListSettings({ account, env = process.env, say = console.log, steps }) {
  if (account && env.CLOUDFLARE_ACCOUNT_ID !== account) {
    say(`✗ The saved account id is not the account given with --account. Nothing was saved.`);
    return false;
  }
  const ref = steps.ref();
  if (!ref) {
    say(`✗ No Supabase project is linked here (supabase/.temp/project-ref). Link it: supabase link --project-ref <ref>. Nothing was saved.`);
    return false;
  }
  const keys = steps.keys(ref);
  const publishable = keys && pickPublishable(keys);
  if (!publishable) {
    say(`✗ Supabase gave no publishable key for the linked project. Make one in its API keys page. Nothing was saved.`);
    return false;
  }
  const values = { SUPABASE_URL: `https://${ref}.supabase.co`, SUPABASE_PUBLISHABLE_KEY: publishable };
  for (const name of NAMES) {
    if (!steps.save(name, values[name])) {
      say(`✗ Could not save ${name} in .env.`);
      return false;
    }
  }
  say(`  1. SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY saved in .env and .env.encrypted (commit .env.encrypted)`);
  if (!(await steps.send({ ...env, ...values }, NAMES))) {
    say(`✗ Cloudflare did not take them. They are saved here; send again with make hifth-app-site ARGS="--send ${NAMES.join(",")}".`);
    return false;
  }
  say(`  2. both sent to the site; the live site uses them from its next upload`);
  return true;
}

function ref() {
  const file = join(REPO, "supabase", ".temp", "project-ref");
  return existsSync(file) ? readFileSync(file, "utf8").trim() || null : null;
}

function keys(projectRef) {
  const e = { ...process.env };
  delete e.SUPABASE_ACCESS_TOKEN; // it would beat the profile's login
  const r = spawnSync("supabase", ["--profile", join(homedir(), ".supabase", "profiles", "hifth.yaml"), "projects", "api-keys", "--project-ref", projectRef, "-o", "json"], {
    encoding: "utf8",
    env: e,
  });
  if (r.status !== 0) {
    console.log(`    supabase could not list the project's keys (exit ${r.status})`);
    return null;
  }
  try {
    return JSON.parse(r.stdout);
  } catch {
    console.log(`    supabase's answer was not the list of keys expected`);
    return null;
  }
}

function save(name, value) {
  const set = spawnSync("python3", [join(REPO, "scripts/env/lib/envfile.py"), "set", name, join(REPO, ".env")], {
    input: `${value}\n`,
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
  const ok = await saveListSettings({
    account: at === -1 ? undefined : args[at + 1],
    steps: { ref, keys, save, send: (env, names) => siteSetup({ env, account: env.CLOUDFLARE_ACCOUNT_ID, send: names }) },
  });
  process.exit(ok ? 0 : 1);
}
