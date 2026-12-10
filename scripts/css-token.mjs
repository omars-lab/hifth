/**
 * One custom property's value from a stylesheet's text, following var(--other) to the colour
 * it names. Used by the options-page builders, which read the app's real colours at build time.
 * Throws, naming the property, when it is missing or names itself round a loop.
 */
export function cssToken(css, name, seen = new Set()) {
  if (seen.has(name)) throw new Error(`token --${name} names itself in a loop (${[...seen].join(" → ")})`);
  seen.add(name);
  const raw = css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim();
  if (raw === undefined) throw new Error(`token --${name} is not in the stylesheet`);
  const ref = raw.match(/^var\(--([\w-]+)\)$/);
  return ref ? cssToken(css, ref[1], seen) : raw;
}
