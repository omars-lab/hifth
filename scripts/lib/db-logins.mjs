// Which database login each laptop tool uses, and where its address is saved.
//
// Each tool has a narrow login of its own that can do its one job and nothing else
// (supabase/migrations/20261201000002_tool_logins.sql). No tool uses the owner's address any
// more. A tool whose own address is not saved stops and says how to save it; it never falls
// back to the owner's, which can do everything.
//
// The saved shapes for these names are in scripts/env/lib/formats_local.py (SUPABASE_LOGINS),
// and scripts/db-logins.test.mjs holds the three lists together.
// Design: docs/design/database-row-security.md (option B).

export const LOGINS = {
  loader: { name: "SUPABASE_QUL_LOADER_URL", login: "qul_loader", job: "load the library copy into the store" },
  reader: { name: "SUPABASE_QUL_READER_URL", login: "qul_reader", job: "draw pages from the library copy" },
  counter: { name: "SUPABASE_LIST_COUNTER_URL", login: "list_counter", job: "count the Mac-app list" },
  backup: { name: "SUPABASE_LIST_BACKUP_URL", login: "list_backup", job: "copy the Mac-app list each night" },
};

/** { address } for a job's login, or { error } saying what is missing and how to save it. */
export function loginAddress(job, env = process.env) {
  const l = LOGINS[job];
  if (!l) throw new Error(`no login for "${job}"; the jobs are ${Object.keys(LOGINS).join(", ")}`);
  const address = env[l.name];
  if (address) return { address };
  return {
    error:
      `${l.name} is not loaded. It is the address of the ${l.login} login, which can only ${l.job}. ` +
      `Run through make, which loads the saved keys. If it was never saved: the owner turns the ` +
      `login on and sets its password (manage-database skill, "Turn on a tool's login"), then ` +
      `saves the address with make env-set NAME=${l.name}.`,
  };
}
