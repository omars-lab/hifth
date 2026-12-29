// A site's own settings (apps/<name>/site.json), checked. Each role lists what it may do; there
// is no "everything" role and no inheriting, so what a role can do is read in one place.

const NAME = /^[a-z][a-z-]*$/;

/** Every problem with a settings file, in words that name the fix. Empty when it is right. */
export function siteProblems(site) {
  const out = [];
  if (!NAME.test(site?.name ?? "")) out.push('name: give the site a short lower-case name, like "contribute"');
  if (!/^[a-z-]+\.hifth\.app$/.test(site?.host ?? "")) out.push('host: give its address, like "contribute.hifth.app"');
  if (!NAME.test(site?.database ?? "")) out.push("database: name the site's own database");
  if (!["access", "own"].includes(site?.signIn)) out.push('signIn: say "access" (Cloudflare\'s emailed code) or "own"');
  if (site?.askedFrom !== undefined && (!Array.isArray(site.askedFrom) || site.askedFrom.some((a) => !/^https:\/\/([a-z-]+\.)?hifth\.app$/.test(a)))) out.push('askedFrom: list the addresses the app is at, like "https://hifth.app"');
  const roles = Object.entries(site?.roles ?? {});
  if (roles.length === 0) out.push("roles: list at least one role and what it may do");
  for (const [role, actions] of roles) {
    if (!NAME.test(role)) out.push(`roles: "${role}" is not a lower-case name`);
    if (!Array.isArray(actions) || actions.some((a) => !NAME.test(a))) out.push(`roles.${role}: list its actions as lower-case names`);
  }
  return out;
}

/** The same, across every site: no two may share an address or a database. */
export function sharedBetweenSites(sites) {
  const out = [];
  for (const field of ["name", "host", "database"]) {
    const seen = new Map();
    for (const site of sites) {
      if (seen.has(site[field])) out.push(`${site.name} and ${seen.get(site[field])} share one ${field} (${site[field]})`);
      seen.set(site[field], site.name);
    }
  }
  return out;
}

export const may = (site, role, action) => Object.hasOwn(site.roles, role) && site.roles[role].includes(action);
