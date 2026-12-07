#!/usr/bin/env node
// Did the list's daily tidy run, and did it finish? (`make hifth-app-tidy-runs`)
//
// The tidy Worker keeps no log once a run ends, but Cloudflare counts each run and whether it
// threw. A tidy that fails throws (apps/landing/lib/tidy.mjs), so "finished" here means its log
// said ev=tidy_ok. Read-only: one question to Cloudflare's analytics, with the saved account and
// token, neither printed. Needs the token to carry Account Analytics: Read.
//
//   dotenvx run --quiet -- node .claude/skills/deploy-site/scripts/tidy-runs.mjs [--days 7]

export const WORKER = "hifth-app-list-tidy";
const API = "https://api.cloudflare.com/client/v4/graphql";
const QUERY = `query ($account: String!, $script: String!, $since: Time!, $until: Time!) {
  viewer { accounts(filter: { accountTag: $account }) {
    workersInvocationsAdaptive(limit: 1000, filter: { scriptName: $script, datetime_geq: $since, datetime_leq: $until }) {
      sum { requests }
      dimensions { date status }
    }
  } }
}`;

export async function tidyRuns(env, { days = 7, now = new Date(), fetch = globalThis.fetch } = {}) {
  const missing = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"].filter((n) => !env[n]);
  if (missing.length) throw new Error(`not loaded: ${missing.join(", ")}. Run through make hifth-app-tidy-runs, which loads the saved settings.`);
  const since = new Date(now.getTime() - days * 86400000).toISOString();
  const res = await fetch(API, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { account: env.CLOUDFLARE_ACCOUNT_ID, script: WORKER, since, until: now.toISOString() } }),
  });
  const body = await res.json();
  if (body.errors?.length || !body.data) {
    const why = (body.errors || []).map((e) => e.message).join("; ") || "no data";
    throw new Error(`Cloudflare refused the question (${why}). The saved token may lack Account Analytics: Read; add it to the token in the Cloudflare dashboard, then run this again.`);
  }
  const byDay = new Map();
  for (const r of body.data.viewer.accounts[0]?.workersInvocationsAdaptive || []) {
    const day = byDay.get(r.dimensions.date) || { date: r.dimensions.date, ok: 0, failed: 0 };
    if (r.dimensions.status === "success") day.ok += r.sum.requests;
    else day.failed += r.sum.requests;
    byDay.set(r.dimensions.date, day);
  }
  return [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function sayRuns(runs) {
  if (!runs.length) return `✗ no run of ${WORKER} in that time. Check its timer in the Cloudflare dashboard (Workers, ${WORKER}, Settings, Triggers).`;
  return runs
    .map((d) => (d.failed ? `✗ ${d.date}: ${d.failed} run(s) failed` : `✓ ${d.date}: ran and finished (ev=tidy_ok)`) + (d.failed && d.ok ? `, ${d.ok} finished` : ""))
    .join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf("--days");
  const days = i > 0 ? Number(process.argv[i + 1]) : 7;
  try {
    const runs = await tidyRuns(process.env, { days });
    console.log(sayRuns(runs));
    process.exit(runs.length && runs.every((d) => !d.failed) ? 0 : 1);
  } catch (e) {
    console.log(`✗ ${e.message}`);
    process.exit(2);
  }
}
