#!/usr/bin/env node
/**
 * Is the door hifth.app's sign-up form uses to reach its list open?
 *
 *   make hifth-app-list-door
 *
 * The form's server code (apps/landing/lib/notify.mjs, rpc) calls the list's database
 * functions through Supabase's Data API with the publishable key. The Supabase settings file
 * keeps that API off (docs/design/supabase-move.md), so the two can't both be right
 * (issue notify-list-data-door). This asks the Data API for a function that does not exist:
 * nothing is read from the list and nothing is written. An open door answers "no such
 * function" (404, PGRST202); anything else is printed as found. Only the status and the
 * error's code are printed, never the address or a key.
 *
 * Needs SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY, saved encrypted and loaded by dotenvx (the
 * make target does). Tests: list-door.test.mjs.
 */
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const PROBE = "hifth_list_door_check_no_such_function";

/**
 * What an answer to the probe says about the door.
 * @returns {{open: boolean | null, says: string}}
 */
export function readAnswer(status, body) {
  let code = "";
  try {
    code = String(JSON.parse(body)?.code ?? "");
  } catch {
    // not JSON: reported by status alone
  }
  if (status === 404 && code === "PGRST202") {
    return { open: true, says: "open: the Data API answered that the function does not exist, so the form's calls can reach the list" };
  }
  if (status === 401 || status === 403) {
    return { open: null, says: `could not tell: the publishable key was refused (${status}${code ? `, ${code}` : ""}); check the saved key with make env-check` };
  }
  return {
    open: false,
    says: `closed or broken: the Data API answered ${status}${code ? ` (${code})` : ""}, not "no such function"; every sign-up would get "try again later"`,
  };
}

/** Why a request never got an answer, in words that tell a slow network from a missing host. */
export function whyUnreachable(error) {
  if (error?.name === "TimeoutError") return "TimeoutError: no answer in 20 s; check this laptop's network, then whether the project is paused";
  const cause = error?.cause?.code ?? error?.cause?.name ?? "";
  return `${error?.name ?? "Error"}${cause ? `, ${cause}` : ""}`;
}

async function main() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    console.error("ev=list_door_error msg=\"SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is not saved; see the secrets skill\"");
    process.exit(2);
  }
  let res;
  try {
    res = await fetch(`${url.replace(/\/+$/, "")}/rest/v1/rpc/${PROBE}`, {
      method: "POST",
      headers: { apikey: key, "content-type": "application/json", accept: "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(20000),
    });
  } catch (error) {
    console.error(`ev=list_door_error msg="could not reach the list's project (${whyUnreachable(error)})"`);
    process.exit(2);
  }
  const { open, says } = readAnswer(res.status, await res.text());
  console.log(`ev=list_door status=${res.status} open=${open} msg="${says}"`);
  process.exit(open === true ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
