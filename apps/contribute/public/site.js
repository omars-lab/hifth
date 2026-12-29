// contribute.hifth.app's pages, on the parts every Hifth site shares (/kit.js).

import { act, ask, choose, day, field, form, h, openPages, opens, radios, redraw, restart, say, tick, why } from "/kit.js";
import { readRows, readText, readVerse } from "/rows.js";

/* ---- Words ---- */

const RELATIONS = [["story", "It tells when or why the verse came down, or its story"], ["explains", "It says what the verse, or its words, mean"], ["cites", "It brings the verse in to support something else"], ["discusses", "None of these, or I can't tell"]];
const RELATION_SHORT = { story: "tells the verse's story", explains: "explains the verse", cites: "brings the verse in to support a point", discusses: "speaks about the verse" };
const HOW = [["opened-this-edition", "I opened this printing"], ["saw-a-scan", "I saw a scan of this printing"], ["from-another-work", "I took it from another work"], ["told-by-someone", "Someone told me"], ["a-tool-suggested-it", "A search or a program suggested it"]];
const HOW_SHORT = Object.fromEntries(HOW);
const KINDS = [["tafsir", "Commentary, in the order of the mus'haf"], ["tafsir-other", "Commentary, by theme"], ["book", "Book"], ["article", "Article"], ["post", "Online post"]];

const verseShort = (r) => [r.verse, r.through].filter(Boolean).map((k) => k.split("/")[2]).join(" to ");
function placeText(r, works) {
  const printing = (id) => works.flatMap((w) => w.printings ?? []).find((p) => p.id === id);
  const parts = (r.at.spots ?? []).map((s) => {
    const p = printing(s.printing);
    return [s.volume && `volume ${s.volume}`, s.to ? `pages ${s.from} to ${s.to}` : `page ${s.from}`, p && [p.publisher ?? "publisher not given", yearText(p.year)].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  });
  return [r.at.under && `under ${verseShort(r.at.under)}`, r.at.section, ...parts, r.at.whole && "the whole work"].filter(Boolean).join(" · ");
}
/** A printing's year as its title page gives it, and in which calendar. */
const yearText = (year) => [year?.ce && `${year.ce}`, year?.ah && `${year.ah} AH`].filter(Boolean).join(" / ");
const titleOf = (works, id) => works.find((w) => w.id === id)?.title ?? id;

/* ---- Pages ---- */

function referenceForm(works, { was, button, send }) {
  const spot = was?.at.spots?.[0];
  const fresh = h("div", { hidden: true, class: "new-work" }, choose("kind", "Kind", KINDS), field("title", "Title", { hint: "As printed, in its own script", dir: "auto" }), h("div", { class: "pair" }, field("author", "Author", { dir: "auto" }), field("lang", "Language", { hint: "en, ar, ur …", maxlength: 8 })), h("div", { class: "pair" }, field("publisher", "Publisher", { dir: "auto" }), field("year", "Year", { inputmode: "numeric" }), choose("calendar", "The year is in", [["", "Choose"], ["ah", "Hijri (AH), like 1420"], ["ce", "Common Era (CE), like 1999"]]), field("volumes", "Volumes", { inputmode: "numeric" })), field("url", "Web address", { hint: "For an online post", type: "url" }));
  const pick = choose("work", "Work", [...works.filter((w) => w.kind !== "lecture").map((w) => [w.id, w.title]), ["new", "A work that is not in this list"]]);
  const select = pick.querySelector("select");
  if (was) select.value = was.work;
  const showFresh = () => (fresh.hidden = select.value !== "new");
  select.addEventListener("change", showFresh);
  showFresh();
  const note = field("note", "What a reader will find there", { area: true, hint: "One line in your own words, 200 characters at most. Never the book's text.", maxlength: 200, required: true, dir: "auto" });
  if (was) note.querySelector("textarea").value = was.note ?? "";
  const relation = radios("relation", "What does the passage do?", RELATIONS, "Choose the first that fits");
  const how = choose("how", "How did you get this reference?", HOW, { hint: "Any honest answer is fine. The checker opens the pages either way." });
  const from = field("via", "Where did it come from?", { hint: "Name the work, the person or the search", dir: "auto" });
  const showFrom = () => (from.hidden = ["opened-this-edition", "saw-a-scan"].includes(how.querySelector("select").value));
  how.addEventListener("change", showFrom);
  if (was) {
    relation.querySelector(`[value="${was.relation}"]`).checked = true;
    how.querySelector("select").value = was.how;
    from.querySelector("input").value = was.via;
  }
  showFrom();
  return form([
    field("verse", "Verse", { hint: "2:30, or a range like 2:30-39", required: true, value: was && verseShort(was).replace(/ to \d+:/, "-") }),
    pick, fresh,
    field("section", "Chapter or heading", { hint: "Its name only. Leave it empty for a commentary in the mus'haf's order.", value: was?.at.section, dir: "auto" }),
    h("div", { class: "pair" }, field("volume", "Volume", { value: spot?.volume }), field("from", "First page", { value: spot?.from }), field("to", "Last page", { value: spot?.to })),
    relation, note, how,
    from,
  ], button, async (d) => {
    const verse = readVerse(d.verse);
    let work = works.find((w) => w.id === d.work);
    let newWork;
    if (d.work === "new") {
      const id = `w-${Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => n.toString(16).padStart(2, "0")).join("")}`;
      const kind = d.kind === "tafsir-other" ? "tafsir" : d.kind;
      if (!d.title || !d.author || !d.lang) throw new Error("Give the work's title, author and language.");
      if (d.year && !/^\d+$/.test(d.year)) throw new Error("Write the year in numbers, or leave it empty if the book has none.");
      if (d.year && !d.calendar) throw new Error("Say which calendar the year is in: Hijri or Common Era.");
      newWork = work = {
        id, kind, title: d.title, lang: d.lang, by: [{ name: d.author, role: "author" }],
        ...(kind === "tafsir" ? { order: d.kind === "tafsir" ? "verse" : "other" } : {}),
        ...(d.url ? { links: [{ url: d.url, seen: new Date().toISOString().slice(0, 10) }] } : {}),
        ...(kind === "post" ? {} : { printings: [{ id: `${id}.first`, year: d.year ? { [d.calendar]: Number(d.year) } : null, describedFrom: "title-page", ...(d.publisher ? { publisher: d.publisher } : {}), ...(Number(d.volumes) > 1 ? { volumes: Number(d.volumes) } : {}) }] }),
      };
    }
    const printing = spot && work.id === was.work ? spot.printing : work.printings?.[0]?.id;
    const at = {
      ...(work.order === "verse" ? { under: verse } : {}),
      ...(d.section ? { section: d.section } : {}),
      ...(d.from ? { spots: [{ printing, from: d.from, ...(d.to ? { to: d.to } : {}), ...(d.volume ? { volume: d.volume } : {}) }] } : {}),
      ...(work.kind === "post" && !d.section ? { whole: true } : {}),
    };
    const mine = ["opened-this-edition", "saw-a-scan"].includes(d.how);
    await send({ reference: { ...verse, work: work.id, relation: d.relation, at, note: d.note }, how: d.how, via: mine ? (printing ?? work.links?.[0]?.url) : d.via, ...(newWork ? { newWork } : {}) });
  });
}

const pages = {
  mine: {
    name: "My references", may: "give",
    async draw() {
      const [{ references }, { works }] = await Promise.all([ask("my-references"), ask("works")]);
      return [
        h("h1", {}, "My references"),
        h("p", { class: "quiet" }, "Each one says where a book speaks of a verse. A second person opens the pages before any reader sees it."),
        h("div", { class: "acts" }, opens("Add a reference", () => referenceForm(works, { button: "Send it to be checked", send: async (body) => { await ask("give", body); say("Sent. Someone else will open the pages."); await redraw(); } }), { class: "main" })),
        references.length === 0 ? h("p", {}, "You have not added one yet.") : h("ul", { class: "rows" }, references.map((r) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, `${verseShort(r)} · `, h("bdi", {}, titleOf(works, r.work))), h("span", { class: "state", "data-bad": !!r.reason }, r.state)),
          h("p", { dir: "auto" }, r.note ?? r.noteAr ?? ""),
          h("ol", { class: "trail" }, h("li", {}, `${HOW_SHORT[r.how]}: ${placeText(r, works)}`), r.reason && h("li", {}, `The checker says: ${r.reason}`)),
          r.reason && h("div", { class: "acts" }, opens("Mend it", () => referenceForm(works, { was: r, button: "Send it again", send: async (body) => { await ask("mend", { id: r.id, ...body }); say("Sent again."); await redraw(); } })))))),
      ];
    },
  },

  import: {
    name: "Import", may: "give",
    async draw() {
      const { works } = await ask("works");
      const mine = works.filter((w) => w.printings?.length);
      const head = [
        h("h1", {}, "Import a sheet"),
        h("p", { class: "quiet" }, "For many places in one book. Each row becomes a reference of its own, and a second person checks each one."),
      ];
      if (!mine.length) return [...head, h("p", {}, "Add one reference by hand first, so the book is here to choose.")];
      const seen = h("div", {});
      const file = h("input", { type: "file", accept: ".csv,.tsv,.txt,text/csv" });
      const paste = field("sheet", "Or paste the cells, with their heading row", { area: true, rows: 6, dir: "auto", hint: "Columns: Verse, Volume, Pages, Heading, Relation, Note. Verse and Note are needed." });
      // Each change to the form is a turn; what was looked over in an earlier one is out of date.
      let turn = 0;
      const changed = () => {
        turn += 1;
        seen.replaceChildren();
      };
      // The same file, mended and chosen again, is a change too.
      file.addEventListener("click", () => (file.value = ""));
      file.addEventListener("change", async () => {
        if (!file.files[0]) return;
        const box = paste.querySelector("textarea");
        try {
          box.value = readText(await file.files[0].arrayBuffer());
        } catch (error) {
          box.value = "";
          file.value = "";
          say(error.message);
        }
        changed();
      });
      const how = choose("how", "How did you get these references?", HOW, { hint: "One honest answer for the whole sheet. Send two sheets if they differ." });
      const from = field("via", "Where did they come from?", { hint: "Name the work, the person or the search", dir: "auto" });
      const showFrom = () => (from.hidden = ["opened-this-edition", "saw-a-scan"].includes(how.querySelector("select").value));
      how.addEventListener("change", showFrom);
      showFrom();
      const printings = mine.flatMap((w) => w.printings.map((p) => [p.id, `${w.title}: ${[p.publisher ?? "publisher not given", p.year?.ce].filter(Boolean).join(", ")}`]));
      const box = form([
        choose("printing", "Which book, in which printing?", printings, { hint: "The page numbers must be this printing's" }),
        h("label", {}, "A file saved as CSV", file), paste,
        choose("relation", "What does a row without a relation do?", [["", "Choose, if any row has none"], ...RELATIONS]),
        how, from,
      ], "Look it over", async (d) => {
        const work = mine.find((w) => w.printings.some((p) => p.id === d.printing));
        const { rows, unknown } = readRows(d.sheet, { work, printing: d.printing, relation: d.relation });
        const own = ["opened-this-edition", "saw-a-scan"].includes(d.how);
        const sheet = (list) => ({ rows: list.map((r) => r.reference), how: d.how, via: own ? d.printing : d.via });
        const read = rows.filter((r) => r.reference);
        const now = turn;
        if (read.length) (await ask("look-over", sheet(read))).wrong.forEach((w, i) => w && (read[i].problem = w));
        if (now !== turn) throw new Error("The sheet changed while it was being looked over. Look it over again.");
        const right = rows.filter((r) => !r.problem);
        // Sent before, by this sheet or another: nothing to mend, so it is only counted.
        const isHere = (r) => r.problem === "This place is here already.";
        const here = rows.filter(isHere);
        const wrong = rows.filter((r) => r.problem && !isHere(r));
        const count = (n) => (n === 1 ? "1 row" : `${n} rows`);
        seen.replaceChildren(
          h("h2", { tabindex: "-1" }, `${count(right.length)} ready, ${wrong.length} to mend`),
          ...(here.length ? [h("p", {}, `Already here, so not sent again: ${here.map((r) => `row ${r.line}`).join(", ")}.`)] : []),
          ...(unknown.length ? [h("p", {}, `Not used: ${unknown.map((u) => `"${u}"`).join(", ")}.`)] : []),
          ...(wrong.length ? [h("ul", { class: "rows" }, wrong.map((r) => h("li", {}, h("p", { class: "line" }, h("strong", {}, `Row ${r.line} · `, h("bdi", {}, r.verse || "no verse")), h("span", { class: "state", "data-bad": true }, "not ready")), h("p", {}, r.problem))))] : []),
          ...(right.length ? [
            h("div", { class: "acts", "data-ready": true }, h("button", { type: "button", class: "main", onclick: async (e) => {
              e.target.disabled = true;
              try {
                const { given } = await ask("give-many", sheet(right));
                const sent = `Sent ${count(given)} to be checked.`;
                if (!wrong.length) await redraw();
                // The form was changed meanwhile, so what was looked over is gone already.
                else if (now !== turn) return say(sent);
                else {
                  // The sheet stays, so the rows to mend are not lost; a row already sent is known by the site.
                  seen.querySelector("h2").textContent = `${sent} ${count(wrong.length)} still to mend`;
                  seen.querySelectorAll("[data-ready]").forEach((part) => part.remove());
                  seen.querySelector("h2").focus();
                }
                say(sent);
              } catch (error) {
                e.target.disabled = false;
                say(error.message);
              }
            } }, wrong.length ? `Send the ${right.length} that are ready` : `Send ${count(right.length)} to be checked`)),
            h("ul", { class: "rows", "data-ready": true }, right.map((r) => h("li", {}, h("p", { class: "line" }, h("strong", {}, `Row ${r.line} · ${verseShort(r.reference)}`), h("span", { class: "state" }, "ready")), h("p", { dir: "auto" }, r.reference.note), h("p", { class: "quiet" }, `${placeText(r.reference, works)}; it ${RELATION_SHORT[r.reference.relation]}`)))),
          ] : []),
        );
        seen.querySelector("h2").focus();
      });
      // What was looked over no longer matches once the sheet is changed.
      box.addEventListener("input", changed);
      return [...head, box, seen];
    },
  },

  check: {
    name: "Check", may: "check",
    async draw() {
      const { references, works } = await ask("to-check");
      const r = references[0];
      const head = [h("h1", {}, "Check a reference"), h("p", { class: "quiet" }, "Open the book. The pages decide, not a name: you are not told who gave this. A difference of scholarly opinion is not an error.")];
      if (!r) return [...head, h("p", {}, "Nothing is waiting for you to check.")];
      const work = works.find((w) => w.id === r.work);
      const copies = [...(work.printings ?? []).map((p) => [p.id, [p.publisher ?? "Publisher not given", yearText(p.year)].filter(Boolean).join(", ")]), ...(work.links ?? []).map((l) => [l.url, l.url])];
      const named = r.at.spots?.[0]?.printing;
      return [
        ...head,
        h("p", { class: "quiet" }, references.length === 1 ? "This is the only one waiting." : `${references.length} are waiting. This one is first.`),
        h("ul", { class: "rows" }, h("li", {},
          h("p", { class: "line" }, h("strong", {}, `${verseShort(r)} · `, h("bdi", {}, work.title)), r.again && h("span", { class: "state", "data-bad": true }, "Reported: being checked again")),
          h("p", { class: "quiet" }, `The passage ${RELATION_SHORT[r.relation]}`),
          h("p", { dir: "auto" }, r.note ?? r.noteAr ?? ""),
          h("ol", { class: "trail" }, h("li", {}, placeText(r, works))))),
        form([
          choose("saw", "Which copy did you open?", named ? copies.filter(([id]) => id === named) : copies),
          radios("verdict", "Is it right?", [["confirmed", "Yes: this printing, these pages, this verse, and the line is fair"], ["disputed", "No: something has to change"]]),
          field("reason", "If not, what is wrong?", { hint: "One line. The person who gave it sees this.", maxlength: 200, dir: "auto" }),
          tick("serious", "It would send a reader to the wrong place"),
          r.relation === "discusses" && tick("noneFits", "I asked the three questions (its story, its meaning, a support for something else) and none fits"),
        ], "Record my check", async (d) => {
          await ask("check", { id: r.id, version: r.version, saw: d.saw, verdict: d.verdict, reason: d.reason || undefined, serious: !!d.serious, noneFits: !!d.noneFits });
          say("Recorded, with your name on it.");
          await redraw();
        }),
      ];
    },
  },

  report: {
    name: "Report", may: "report",
    async draw() {
      const { references, works } = await ask("for-readers");
      const list = h("ul", { class: "rows" });
      const fill = (words) => list.replaceChildren(...references.filter((r) => `${verseShort(r)} ${titleOf(works, r.work)}`.toLowerCase().includes(words.toLowerCase())).slice(0, 50).map((r) => h("li", {},
        h("p", { class: "line" }, h("strong", {}, `${verseShort(r)} · `, h("bdi", {}, titleOf(works, r.work))), r.mine && h("span", { class: "state" }, "yours")),
        h("p", { dir: "auto" }, r.note ?? r.noteAr ?? ""),
        h("ol", { class: "trail" }, h("li", {}, placeText(r, works))),
        !r.mine && h("div", { class: "acts" }, act("Report a problem", "report", { id: r.id }, [
          radios("basis", "How do you know?", [["opened-the-pages", "I opened the pages myself"], ["was-told", "Someone told me"], ["sees-a-pattern", "I see a pattern across several"]]),
          field("reason", "What is wrong, and how can it be checked?", { area: true, required: true, hint: "Without a reason it can't be counted. The person who gave it sees your words, not your name.", dir: "auto" }),
          h("label", { class: "choice" }, h("input", { type: "checkbox", name: "invention" }), "I can show that this was made up on purpose"),
        ], (d) => ({ ...d, invention: !!d.invention }))))));
      fill("");
      const search = field("find", "Find by verse or work", { type: "search", dir: "auto" });
      search.querySelector("input").addEventListener("input", (e) => fill(e.target.value));
      return [
        h("h1", {}, "Report a problem"),
        h("p", { class: "quiet" }, "These are the references readers can see. One report with a reason is enough for someone to open the pages again. A small slip is fixed with thanks."),
        references.length === 0 ? h("p", {}, "No reference has been checked yet.") : [search, list],
      ];
    },
  },

  decisions: {
    name: "Decisions", may: "agree",
    async draw(me) {
      const { reviews } = await ask("reviews");
      const BASIS = { "opened-the-pages": "opened the pages", "was-told": "was told", "sees-a-pattern": "sees a pattern" };
      return [
        h("h1", {}, "Decisions about people"),
        h("p", { class: "quiet" }, "A review opens by itself when enough separate reports or errors arrive. It is a look, not a verdict. School of thought is never a reason."),
        reviews.length === 0 ? h("p", {}, "Nothing needs a decision.") : h("ul", { class: "rows" }, reviews.map((v) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, h("bdi", {}, v.name)), h("span", { class: "state", "data-bad": true }, v.held_at ? "New work is waiting" : "Being looked at")),
          h("p", {}, `Opened ${day(v.opened_at)}, because ${v.because}.`),
          h("ol", { class: "trail" }, v.reports.map((r) => h("li", {}, `${r.verse.split("/")[2]}: ${r.reason} (${r.reporter ? `${r.reporter} ` : ""}${BASIS[r.basis]}${r.found === "right" ? "; the pages proved it right" : r.found === "wrong" ? "; the pages proved it wrong" : ""})`))),
          h("p", {}, v.answer ? `Their answer: ${v.answer}` : v.answerBy ? `They have until ${day(v.answerBy)} to answer.` : "They have not been told yet. Their two weeks to answer start when they are."),
          v.yeses > 0 && h("p", { class: "quiet" }, "One person has agreed to end the role. It takes two."),
          v.yesesToClear > 0 && h("p", { class: "quiet" }, "One person has agreed to clear them. After a claim that something was made up, it takes two."),
          v.stepAside ? h("p", { class: "quiet" }, "You are linked to this person or let them in, so others decide.") : h("div", { class: "acts" },
            me.may.includes("run-people") && !v.told_at && act("I told them", "told-them", { id: v.id }, [field("how", "How did you tell them?", { area: true, required: true, hint: "They need the reasons, and that they have two weeks to answer. Never say who reported." })]),
            (v.takesTwoToClear || me.may.includes("run-people")) && act("Clear it", "clear-review", { id: v.id }, [why(v.takesTwoToClear ? "Why is the doubt gone? It takes two people." : "Why is the doubt gone?")]),
            me.may.includes("run-people") && !v.held_at && act("Hold new work", "hold", { id: v.id }, [why()]),
            act("Agree to end the role", "agree-to-end", { id: v.id }, [why("Why? It takes two people.")]))))),
      ];
    },
  },

  colleagues: {
    name: "Colleagues", may: "comment",
    async draw() {
      const { people } = await ask("colleagues");
      return [
        h("h1", {}, "Colleagues"),
        h("p", { class: "quiet" }, "What each person says they studied. If you know the teacher or the school, or a date looks wrong, say so. An admin confirms with the source and decides."),
        people.length === 0 ? h("p", {}, "There is nobody else here yet.") : h("ul", { class: "rows" }, people.map((p) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, h("bdi", {}, p.name)), h("span", { class: "state" }, p.subject)),
          h("p", { dir: "auto" }, p.stated),
          h("div", { class: "acts" }, act("Say what I know", "comment", { person: p.id }, [field("says", "What do you know, and how?", { area: true, required: true, hint: "Admins see this with your name. School of thought is never a reason.", dir: "auto" })]))))),
      ];
    },
  },

  vouch: {
    name: "Vouch", may: "vouch",
    draw: async () => [
      h("h1", {}, "Vouch for someone"),
      h("p", { class: "quiet" }, "Your word opens their application. An admin confirms what they studied and decides. School of thought is never a reason, for or against."),
      form([
        h("div", { class: "pair" }, field("name", "Their name", { required: true, dir: "auto" }), field("email", "Their email", { type: "email", required: true })),
        field("subject", "The subject you vouch for", { required: true, hint: "Trusted for one subject is not trusted for all" }),
        radios("basis", "How do you know them?", [["taught-them", "I taught them"], ["worked-with-them", "I worked with them"], ["know-their-work", "I know only their published work"]]),
        field("says", "In your own words", { area: true, required: true, dir: "auto" }),
      ], "Send my vouch", async (d) => { say((await ask("vouch", d)).say); await redraw(); }),
    ],
  },

  people: {
    name: "People", may: "run-people",
    async draw(me) {
      const { people, applications, vouches, comments, ties } = await ask("people");
      const nameOf = (id) => people.find((p) => p.id === id)?.name ?? "someone";
      const BASIS = { "taught-them": "taught them", "worked-with-them": "worked with them", "know-their-work": "knows their published work" };
      const vouchLines = (list) => list.map((v) => h("li", {}, `${nameOf(v.by)} ${BASIS[v.basis]}: ${v.says}`));
      return [
        h("h1", {}, "People"),
        h("p", { class: "quiet" }, "Only admins see this page."),
        h("h2", {}, "Applications"),
        applications.length === 0 ? h("p", { class: "quiet" }, "None are open.") : h("ul", { class: "rows" }, applications.map((a) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, h("bdi", {}, a.name)), h("span", { class: "state" }, a.subject)),
          h("p", {}, "This address will be able to sign in: ", h("strong", {}, h("bdi", {}, a.email)), ". Check that it is really theirs."),
          h("ol", { class: "trail" }, vouchLines(vouches.filter((v) => v.application === a.id))),
          h("div", { class: "acts" }, act("Let them in", "decide-application", { id: a.id }, [why("What did you confirm, and with whom?")], { answer: "yes" }), act("Say no", "decide-application", { id: a.id }, [why()], { answer: "no" }))))),
        h("h2", {}, "Everyone"),
        h("div", { class: "acts" }, opens("Invite someone", () => form([h("div", { class: "pair" }, field("name", "Name", { required: true, dir: "auto" }), field("email", "Email", { type: "email", required: true })), field("subject", "Subject", { required: true }), why("Why do you invite them?")], "Add them", async (d) => { await ask("invite", d); say("Added. No email was sent: tell them yourself."); await redraw(); }))),
        h("ul", { class: "rows" }, people.map((p) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, h("bdi", {}, p.name ?? "Name removed")), h("span", { class: "state" }, p.role !== "contributor" ? p.role : p.status === "active" ? p.standing : p.status)),
          p.role === "contributor" && h("p", { class: "quiet" }, `${p.subject} · ${p.given} given, ${p.checked} checked`),
          p.role === "contributor" && h("ol", { class: "trail" },
            h("li", {}, `Let in by ${nameOf(p.invited_by)}`), vouchLines(vouches.filter((v) => v.person === p.id)),
            h("li", {}, p.stated ? `They say: ${p.stated}` : "They have not accepted the rules yet"),
            comments.filter((c) => c.person === p.id).map((c) => h("li", {}, `${nameOf(c.by)} says: ${c.says}`)),
            ties.filter((t) => t.a === p.id).map((t) => h("li", {}, `They say they are tied to ${nameOf(t.b)}`)),
            p.vouching_paused ? h("li", {}, "Their vouching is paused, because someone they vouched for had their role ended") : null,
            h("li", {}, p.confirmed ? `Confirmed: ${p.confirmed}` : "Nothing confirmed yet")),
          p.role === "contributor" && p.status === "active" && h("div", { class: "acts" }, act("Record what I confirmed", "confirm-credentials", { person: p.id }, [field("confirmed", "What, with whom, and how?", { area: true, required: true, hint: "Use contact details you found yourself, not ones they gave" })]), p.standing === "new" && act("Make trusted", "make-trusted", { person: p.id }, []),
            p.vouching_paused ? act("Let them vouch again", "resume-vouching", { person: p.id }, [why("What did you look at?")]) : null,
            ties.filter((t) => t.a === p.id && ![t.a, t.b].includes(me.id)).map((t) => act(`Remove the tie to ${nameOf(t.b)}`, "remove-tie", t, [why()]))))))
      ];
    },
  },

  app: {
    name: "For the app", may: "run-works",
    async draw() {
      const set = await ask("for-the-app");
      const ready = set.references.filter((r) => r.checks.length > 0).length;
      const url = URL.createObjectURL(new Blob([JSON.stringify(set, null, 2)], { type: "application/json" }));
      return [
        h("h1", {}, "For the app"),
        h("p", {}, ready === 1 ? "1 checked reference is ready." : `${ready} checked references are ready.`),
        h("p", { class: "quiet" }, "Save the file, then run make contribute-pull FILE=… in the project. It arrives as an ordinary change to review; nothing reaches readers from here."),
        h("p", {}, h("a", { href: url, download: "hifth-references.json" }, "Save the file")),
      ];
    },
  },

  me: {
    name: "My profile", may: null,
    async draw(me) {
      const { people } = await ask("names");
      const d = me.details;
      const box = d && form([
        field("stated", "What you studied, and with whom", { hint: "Admins and trusted colleagues see this. Readers do not.", area: true, required: true, dir: "auto" }),
        field("link", "Your website", { type: "url", hint: "Optional" }),
        tick("showName", "Show my name to readers beside what I give and check"),
        tick("agree", "I accept the rules: what I give is my own words, I say honestly how I got it, and the site keeps a record of who gave and checked each reference"),
      ], "Save", async (v) => { await ask("accept-rules", { ...v, showName: !!v.showName, agree: !!v.agree }); say("Saved."); await restart(); });
      if (d) {
        box.elements.stated.value = d.stated ?? "";
        box.elements.link.value = d.link ?? "";
        box.elements.showName.checked = !!d.show_name;
        box.elements.agree.checked = !!d.agreed_at;
      }
      return [
        h("h1", {}, h("bdi", {}, me.name)),
        d && h("p", { class: "quiet" }, `${d.subject} · ${d.standing === "trusted" ? "trusted: you may vouch and check" : "new"}`),
        box,
        h("h2", {}, "People I am tied to"),
        h("p", { class: "quiet" }, "Same teacher, institute, employer or family, or a dispute. You will not be asked to check each other's work."),
        form([choose("person", "Who?", people.filter((p) => p.id !== me.id).map((p) => [p.id, p.name]))], "Record the tie", async (v) => { await ask("declare-tie", v); say("Recorded."); }),
      ];
    },
  },
};

function reviewNotice(me) {
  const r = me.review;
  return r && h("section", { class: "notice" },
    h("p", {}, "Questions were raised about your references. Here is what was said. Nothing has been decided."),
    h("ol", { class: "trail" }, r.said.map((s) => h("li", { dir: "auto" }, s.reason))),
    r.held_at && h("p", {}, `Your new references are waiting meanwhile: ${r.held_because}`),
    r.answer ? h("p", {}, `You answered: ${r.answer}`) : h("p", {}, `Please answer by ${day(r.answerBy)}. You can ask for more time.`),
    !r.answer && h("div", { class: "acts" }, opens("Answer", () => form([field("answer", "Your answer", { area: true, required: true, dir: "auto" })], "Send my answer", async (d) => { await ask("answer-review", { id: r.id, ...d }); await restart(); }))));
}

const TRUSTED_ONLY = ["vouch", "check", "comment"];
openPages({
  siteName: "Contribute to Hifth",
  pages,
  mine: (me) => Object.keys(pages).filter((k) => (pages[k].may === null || me.may.includes(pages[k].may)) && !(me.details && me.details.standing !== "trusted" && TRUSTED_ONLY.includes(pages[k].may))),
  above: reviewNotice,
  // They have now been told, and their time to answer starts.
  shown: async (me) => {
    if (!me.review || me.review.told_at) return;
    me.review.told_at = Date.now() / 1000;
    await ask("saw-review", { id: me.review.id });
  },
  // The rules come before anything else.
  first: (me) => (me.details && !me.details.agreed_at ? "me" : null),
});
