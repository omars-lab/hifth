import { PITCH } from "../pitch/pitch";

/**
 * Whether this build has references to show ("this verse is explained in this book, on these
 * pages"). Set by vite.config.ts: on in the private pitch build and on the dev server, which show a made-up sample, and
 * in any build once a checked reference is in the repo. A literal, so until then the public app
 * carries none of the panel, its words or its loader.
 */
declare const __REFERENCES__: boolean;
export const REFERENCES: boolean = import.meta.env.DEV || typeof __REFERENCES__ !== "boolean" || __REFERENCES__;

/** Where the files are. The sample (packages/etl/tools/pitch/sample-references.mjs) sits with the pitch's other files, which every public build drops. */
export const REFERENCE_FOLDER = PITCH || import.meta.env.DEV ? "private/references" : "refs/hafs-kfqc";
