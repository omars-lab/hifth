#!/usr/bin/env node
/**
 * contribute.hifth.app on this laptop, with made-up people and an empty memory each time.
 *
 *   node apps/contribute/scripts/laptop.mjs [--port 7440]      (or: make contribute)
 */
import { fileURLToPath } from "node:url";
import { openOnLaptop } from "@hifth/site-kit/laptop";
import { actions } from "../lib/actions.mjs";
import site from "../site.json" with { type: "json" };

const V = (s) => `quran/hafs-kfqc/${s}`;
const LAMP = { id: "sample-lamp", kind: "tafsir", order: "verse", title: "The Sample Lamp (made up)", lang: "en", by: [{ name: "Sample Author", role: "author" }], printings: [{ id: "sample-lamp.first", publisher: "Sample House", year: { ce: 2000 }, volumes: 10, describedFrom: "title-page" }] };

await openOnLaptop({
  home: fileURLToPath(new URL("..", import.meta.url)),
  site,
  actions,
  port: 7440,
  people: { admin: ["c-admin222", "Made-up Admin", "admin"], "second-admin": ["c-second22", "Made-up Second Admin", "admin"], adviser: ["c-advise22", "Made-up Adviser", "adviser"], trusted: ["c-trust222", "Made-up Trusted Scholar", "contributor"], new: ["c-newper22", "Made-up New Scholar", "contributor"] },
  async fill({ as, db, now }) {
    for (const [id, standing, by] of [["c-trust222", "trusted", "c-second22"], ["c-newper22", "new", null]]) await db.prepare("INSERT INTO contributors (person_id, subject, invited_by, standing, trusted_by, stated, agreed_at) VALUES (?, 'Tafseer', 'c-admin222', ?, ?, 'Studied at a made-up school.', ?)").bind(id, standing, by, now).run();
    await as("new", "give", { newWork: LAMP, how: "opened-this-edition", via: "sample-lamp.first", reference: { verse: V("2:30"), work: "sample-lamp", relation: "explains", at: { under: { verse: V("2:30") }, spots: [{ printing: "sample-lamp.first", volume: "1", from: "212", to: "215" }] }, note: "Sample note: what the word for a successor covers." } });
    await as("trusted", "vouch", { name: "Made-up Applicant", email: "applicant@example.org", subject: "Tafseer", basis: "taught-them", says: "I taught them for two years." });
  },
});
