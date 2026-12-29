/**
 * Whether this build carries "My teachers": sending mistakes to a teacher a reader chose
 * (docs/design/books-and-references.md ⑤). Set by vite.config.ts, and on only when a build is made
 * with VITE_TEACHERS=1. No build that anyone else gets sets it: nothing here goes to real readers
 * until the owner says so. A literal, so every other build carries none of it.
 */
declare const __TEACHERS__: boolean;
export const TEACHERS: boolean = typeof __TEACHERS__ === "boolean" && __TEACHERS__;
