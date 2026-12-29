#!/usr/bin/env node
/**
 * teach.hifth.app on this laptop, with made-up teachers and students and an empty memory each time.
 *
 *   node apps/teach/scripts/laptop.mjs [--port 7441]      (or: make teach)
 *
 * The printed pages and the places of their words come from the app's own files, as they will
 * online, so nothing of the mus'haf is copied into this site.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { openOnLaptop } from "@hifth/site-kit/laptop";
import { actions } from "../lib/actions.mjs";
import site from "../site.json" with { type: "json" };

const home = fileURLToPath(new URL("..", import.meta.url));
const ASSETS = join(home, "../web/public/assets");
const V = (s) => `quran/hafs-kfqc/${s}`;

await openOnLaptop({
  home,
  site,
  actions,
  port: 7441,
  // The app beside it: its dev server, or a build being looked at (VITE_TEACHERS=1).
  alsoFrom: ["http://localhost:5173", "http://localhost:4173"],
  people: { teacher: ["teacher-1", "Made-up Teacher", "teacher"], applicant: ["teacher-2", "Made-up Applicant", "teacher"], admin: ["admin-1", "Made-up Admin", "admin"], student: ["student-1", "Made-up Student One", "student"], "second-student": ["student-2", "Made-up Student Two", "student"], "third-student": ["student-3", "Made-up Student Three", "student"] },
  more(path) {
    const m = /^\/mushaf\/(?:(pages|words)\/([1-9]\d{0,2})|manifest)$/.exec(path);
    if (!m) return null;
    const file = m[1] ? join(ASSETS, m[1], "hafs-kfqc", `${m[2]}.${m[1] === "pages" ? "svg" : "json"}`) : join(ASSETS, "manifest.json");
    return existsSync(file) ? file : null;
  },
  async fill({ as }) {
    for (const who of ["teacher", "applicant"]) await as(who, "apply", { stated: "Teaches memorising at a made-up school." });
    await as("admin", "approve-teacher", { person: "teacher-1" });
    const { me } = await as("teacher", "my-page");
    const joins = {};
    for (const who of ["student", "second-student", "third-student"]) joins[who] = (await as(who, "join", { code: me.code })).join;
    for (const who of ["student", "second-student"]) await as("teacher", "accept", { join: joins[who] });
    await as("student", "share", { join: joins.student, notes: true, copy: { mistakes: [{ verse: V("2:30"), word: 4, what: "word", note: "Sample note: I rush here." }, { verse: V("2:31"), word: 2, what: "sign" }, { verse: V("2:36") }, { verse: V("2:58"), word: 5, what: "letter" }], jumps: [{ from: V("2:58"), to: V("7:161"), times: 3 }] } });
    await as("second-student", "share", { join: joins["second-student"], copy: { mistakes: [{ verse: V("2:30"), word: 7, what: "rule" }], jumps: [] } });
    await as("student", "ask", { join: joins.student, verse: V("2:30"), word: 4, asks: "Sample question: may I stop on this word?" });
  },
});
