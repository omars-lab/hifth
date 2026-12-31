/** Is this folder outside the repo? `ROOT` ends in a slash, so comparing with it plus a slash never matched. */
import { resolve, sep } from "node:path";
import { ROOT } from "../code-pointers.mjs";

export function outsideTheRepo(folder, root = ROOT) {
  const top = resolve(root);
  const at = resolve(folder);
  return at !== top && !at.startsWith(top + sep);
}
