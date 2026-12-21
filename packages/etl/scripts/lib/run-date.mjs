/**
 * The day to write into a builder's record of its own run.
 *
 * A builder's pin file says what it read, what it wrote and the day it ran.
 * Stamped with today on every run, a rebuild that changes nothing still changes
 * the pin, so "rebuild and compare with what is committed" could only pass on
 * the day of the last real change. The day is a fact about the result, not about
 * the run: keep it while the rest of the record is the same, and take today only
 * when something else changed (or there is no earlier record to read).
 */
import { existsSync, readFileSync } from "node:fs";

const today = () => new Date().toISOString().slice(0, 10);

/** `record` is the new pin without its `ranOn`; `path` is where the last one was saved. */
export function runDate(path, record) {
  if (!existsSync(path)) return today();
  let old;
  try {
    old = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return today();
  }
  if (typeof old?.ranOn !== "string") return today();
  const { ranOn, ...rest } = old;
  // Compared as the saved JSON would read, so key order inside does not matter
  // for the top level and nested values are compared exactly.
  const same = JSON.stringify(sorted(rest)) === JSON.stringify(sorted(JSON.parse(JSON.stringify(record))));
  return same ? ranOn : today();
}

function sorted(value) {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, sorted(value[k])]));
  }
  return value;
}
