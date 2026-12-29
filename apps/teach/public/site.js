// teach.hifth.app's pages, on the parts every Hifth site shares (/kit.js).

import { act, ask, day, field, form, h, openPages, opens, redraw, say } from "/kit.js";

const WHAT = { word: "a word", sign: "a sign", letter: "a letter", rule: "a tajweed rule" };
const short = (verse) => verse.split("/")[2];
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* ---- The printed page ---- */

/** Asked for once and kept. A failure is kept for a moment, so a long list asks once and not once a line. */
const kept = new Map();
function once(path) {
  if (!kept.has(path)) {
    kept.set(path, fetch(path).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${path} answered ${r.status}`)))));
    kept.get(path).catch(() => setTimeout(() => kept.delete(path), 5000));
  }
  return kept.get(path);
}
async function pageOf(verse, ayahCounts) {
  const { ayahPages } = await once("/mushaf/manifest"); // which page each verse is on
  const [surah, ayah] = short(verse).split(":").map(Number);
  return ayahPages[ayahCounts.slice(0, surah - 1).reduce((a, b) => a + b, 0) + ayah - 1];
}
const SVG = "http://www.w3.org/2000/svg";
/** A page's size and where its words stand. */
const placesOn = async (number) => {
  const [m, { words }] = await Promise.all([once("/mushaf/manifest"), once(`/mushaf/words/${number}`)]);
  return { box: m.viewBoxOverrides[number] ?? m.viewBox, words };
};
/** A verse that began on the page before counts its words from there. */
const boxOf = (words, m) => words[short(m.verse)]?.boxes[m.word - (words[short(m.verse)].from ?? 1)];

/**
 * The word itself, cut from the printed page. Its number is never shown: the data counts a joined
 * "and" as a word of its own, so a teacher counting by eye would land on another word.
 */
async function wordPicture(m, ayahCounts) {
  const number = await pageOf(m.verse, ayahCounts);
  const { box, words } = await placesOn(number);
  const at = m.word && boxOf(words, m);
  if (!at) return null;
  const [x, y, w, tall] = [at[0] - 3, at[1] - 5, at[2] + 6, at[3] + 10];
  const picture = document.createElementNS(SVG, "svg");
  picture.setAttribute("viewBox", `${x} ${y} ${w} ${tall}`);
  picture.setAttribute("width", w * 2);
  picture.setAttribute("height", tall * 2);
  picture.setAttribute("class", "word");
  picture.setAttribute("role", "img");
  picture.setAttribute("aria-label", "The word, from the page");
  const page = document.createElementNS(SVG, "image");
  const [, , width, height] = box.split(" ");
  for (const [k, v] of Object.entries({ href: `/mushaf/pages/${number}`, width, height })) page.setAttribute(k, v);
  picture.append(page);
  return picture;
}
async function drawPage(number, mistakes) {
  const { box: size, words } = await placesOn(number);
  const over = document.createElementNS(SVG, "svg");
  over.setAttribute("viewBox", size);
  over.setAttribute("aria-hidden", "true");
  for (const m of mistakes) {
    const boxes = m.word ? [boxOf(words, m)] : (words[short(m.verse)]?.boxes ?? []);
    for (const box of boxes.filter(Boolean)) {
      const mark = document.createElementNS(SVG, "rect");
      for (const [i, k] of ["x", "y", "width", "height"].entries()) mark.setAttribute(k, box[i]);
      mark.setAttribute("rx", "3");
      mark.setAttribute("class", "slip");
      if (m.word) mark.setAttribute("data-word", "");
      over.append(mark);
    }
  }
  return h("figure", { class: "page" }, h("img", { src: `/mushaf/pages/${number}`, alt: `Page ${number} of the mus'haf, with ${plural(mistakes.length, "mistake", "mistakes")} marked` }), over);
}
const mistakeRow = async (m, ayahCounts) => h("li", {},
  h("p", { class: "line" }, h("strong", {}, short(m.verse)), await wordPicture(m, ayahCounts).catch(() => null), h("span", { class: "state" }, m.what ? WHAT[m.what] : "the verse")),
  m.note && h("p", { dir: "auto" }, m.note));

/* ---- Pages ---- */

const VIEW_KEY = "hifth.teach.view.v1";
const savedView = () => localStorage.getItem(VIEW_KEY) === "list" ? "list" : "page";
const tell = (join, side, label = "Report or block") => h("div", { class: "acts" }, opens(label, () => h("div", {},
  form([field("reason", "What happened?", { area: true, required: true, hint: "A person at Hifth reads this." })], "Send a report", async (d) => { say((await ask(`${side}-report`, { join, ...d })).say); await redraw(); }),
  h("div", { class: "acts" }, h("button", { type: "button", onclick: async () => { await ask(`${side}-block`, { join }); say("Blocked. Neither of you can write to the other."); location.hash = "#students"; await redraw(); } }, "Block")))));

const pages = {
  students: {
    name: "My students",
    async draw() {
      const { me, students } = await ask("my-page");
      if (!me) return [h("h1", {}, "Teach with Hifth"), h("p", {}, "Your students can send you the mistakes they marked, from the app. First, a person at Hifth checks who you are."), form([field("stated", "What do you teach, and where?", { area: true, required: true, hint: "Your students see this beside your name.", dir: "auto" })], "Apply", async (d) => { await ask("apply", d); await redraw(); })];
      if (!me.code) return [h("h1", {}, "Thank you"), h("p", {}, "A person at Hifth is checking your application. You get a code for your students once it is approved.")];
      const asking = students.filter((s) => !s.accepted_at), mine = students.filter((s) => s.accepted_at);
      return [
        h("h1", {}, "My students"),
        h("p", {}, "Give your students this code. They type it in the app, under My teachers."),
        h("p", {}, h("span", { class: "code" }, me.code)),
        asking.length > 0 && h("h2", {}, "Asking to join"),
        asking.length > 0 && h("ul", { class: "rows" }, asking.map((s) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, h("bdi", {}, s.name)), h("span", { class: "quiet" }, day(s.asked_at))),
          h("div", { class: "acts" }, act("Accept", "accept", { join: s.join }, []), act("Say no", "teacher-leave", { join: s.join }, []))))),
        h("h2", {}, "Learning with you"),
        mine.length === 0 ? h("p", { class: "quiet" }, "Nobody yet.") : h("ul", { class: "rows" }, mine.map((s) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, h("a", { href: `#student/${s.join}` }, h("bdi", {}, s.name))), s.waiting > 0 && h("span", { class: "state" }, plural(s.waiting, "question waiting", "questions waiting"))),
          h("p", { class: "quiet" }, s.sent_at ? `Sent their mistakes on ${day(s.sent_at)}` : "Has not sent any mistakes")))),
      ];
    },
  },

  // One student, opened from the list, so it has no name in the menu.
  student: {
    async draw(me) {
      const join = location.hash.split("/")[1];
      const s = await ask("student", { join });
      const mistakes = s.copy?.mistakes ?? [], jumps = s.copy?.jumps ?? [];
      const byPage = new Map();
      // Without the pages, everything else is still here to read: a list, and no pictures.
      const NO_PAGES = "The printed pages could not be loaded, so this is a list. Reload to try again.";
      let noPages = false;
      for (const m of mistakes) {
        const page = await pageOf(m.verse, me.ayahCounts).catch(() => ((noPages = true), 0));
        byPage.set(page, [...(byPage.get(page) ?? []), m]);
      }
      const numbers = [...byPage.keys()].sort((a, b) => a - b);
      const listOf = async (some) => h("ul", { class: "rows" }, await Promise.all(some.map((m) => mistakeRow(m, me.ayahCounts))));
      for (const q of s.questions) q.picture = await wordPicture(q, me.ayahCounts).catch(() => null);
      const place = h("div", {});
      let turning = 0; // the newest press on Earlier, Later or a view wins
      const show = async (view, at = 0) => {
        const mine = ++turning;
        const put = (...what) => mine === turning && place.replaceChildren(...what);
        const asList = async () => listOf(numbers.flatMap((n) => byPage.get(n)));
        localStorage.setItem(VIEW_KEY, view);
        for (const b of views.children) b.setAttribute("aria-pressed", String(b.dataset.view === view));
        if (view === "list") return put(await asList());
        const picture = noPages ? null : await drawPage(numbers[at], byPage.get(numbers[at])).catch(() => null);
        if (!picture) return put(h("p", { class: "quiet", role: "status" }, NO_PAGES), await asList());
        const n = numbers[at];
        const go = (to, label) => h("button", { type: "button", disabled: !(to in numbers), onclick: () => show("page", to) }, label);
        put(
          h("div", { class: "turn" }, go(at - 1, "Earlier"), h("p", { role: "status" }, `Page ${n} · ${at + 1} of ${numbers.length}`), go(at + 1, "Later")),
          h("div", { class: "beside" }, picture, await listOf(byPage.get(n))));
      };
      const views = h("div", { class: "views" }, [["page", "On the page"], ["list", "As a list"]].map(([view, label]) => h("button", { type: "button", "data-view": view, onclick: () => show(view) }, label)));
      if (mistakes.length > 0) await show(savedView());
      return [
        h("p", {}, h("a", { href: "#students" }, "My students")),
        h("h1", {}, h("bdi", {}, s.name)),
        h("p", { class: "quiet" }, s.copy ? `What they chose to send on ${day(s.sent_at)}. They can take it back at any time.` : "They have not sent any mistakes, or have taken them back."),
        s.questions.length > 0 && h("h2", {}, "Questions"),
        s.questions.length > 0 && h("ul", { class: "rows" }, s.questions.map((q) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, short(q.verse)), q.picture),
          h("p", { dir: "auto" }, q.asks),
          q.answer && h("ol", { class: "trail" }, h("li", { dir: "auto" }, q.answer)),
          h("div", { class: "acts" }, act(q.answer ? "Change my answer" : "Answer", "answer", { id: q.id }, [field("answer", "Your answer", { area: true, required: true, dir: "auto" })]), act("Report this question", "teacher-report", { join, question: q.id }, [field("reason", "What is wrong with it?", { area: true, required: true, hint: "A person at Hifth reads this, with the question and your answer." })]))))),
        mistakes.length > 0 && [h("h2", {}, plural(mistakes.length, "mistake", "mistakes")), !noPages && views, place],
        jumps.length > 0 && [h("h2", {}, "Verses they mix up"), h("ul", { class: "rows" }, jumps.map((j) => h("li", {}, h("p", { class: "line" }, h("strong", {}, `From ${short(j.from)} to ${short(j.to)}`), h("span", { class: "state" }, plural(j.times, "time", "times"))))))],
        h("h2", {}, "If something is wrong"),
        tell(join, "teacher"),
      ];
    },
  },

  common: {
    name: "Mistakes in common",
    async draw() {
      const { verses } = await ask("mistakes-in-common");
      return [
        h("h1", {}, "Mistakes in common"),
        h("p", { class: "quiet" }, "Verses where two or more of your students make mistakes. It never says who."),
        verses.length === 0 ? h("p", {}, "None yet.") : h("ul", { class: "rows" }, verses.map((v) => h("li", {}, h("p", { class: "line" }, h("strong", {}, short(v.verse)), h("span", { class: "state" }, `${v.students} students`))))),
      ];
    },
  },

  decide: {
    name: "Teachers and reports",
    async draw() {
      const { teachers, reports } = await ask("to-decide");
      const waiting = teachers.filter((t) => !t.approved_at && t.status === "active");
      return [
        h("h1", {}, "Teachers and reports"),
        h("p", { class: "quiet" }, "You never see what a student sent. A report shows only the question and answer it is about."),
        reports.length > 0 && h("h2", {}, "Reports"),
        reports.length > 0 && h("ul", { class: "rows" }, reports.map((r) => {
          const words = r.words && JSON.parse(r.words);
          return h("li", {},
            h("p", { class: "line" }, h("strong", {}, `About ${r.about}, a ${r.role}`), h("span", { class: "quiet" }, `from ${r.by}, ${day(r.at)}`)),
            h("p", { dir: "auto" }, r.reason),
            words && h("ol", { class: "trail" }, h("li", { dir: "auto" }, `Asked: ${words.asks}`), words.answer && h("li", { dir: "auto" }, `Answered: ${words.answer}`)),
            h("div", { class: "acts" }, act("Close it", "close-report", { id: r.id }, [])));
        })),
        h("h2", {}, "Asking to teach"),
        waiting.length === 0 ? h("p", { class: "quiet" }, "Nobody is waiting.") : h("ul", { class: "rows" }, waiting.map((t) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, h("bdi", {}, t.name))),
          h("p", { dir: "auto" }, t.stated),
          h("div", { class: "acts" }, act("Approve", "approve-teacher", { person: t.id }, []))))),
        h("h2", {}, "Registered"),
        h("ul", { class: "rows" }, teachers.filter((t) => t.approved_at).map((t) => h("li", {},
          h("p", { class: "line" }, h("strong", {}, h("bdi", {}, t.name)), h("span", { class: "state", "data-bad": t.status !== "active" }, t.status === "active" ? `since ${day(t.approved_at)}` : "ended")),
          t.status === "active" && h("div", { class: "acts" }, act("End their registration", "end-teacher", { person: t.id }, [h("p", {}, "Their code stops working, and everything their students sent them is deleted now. This can't be undone.")]))))),
      ];
    },
  },

  learner: { draw: async () => [h("h1", {}, "This site is for teachers"), h("p", {}, "To send your mistakes to your teacher, open Hifth and choose My teachers.")] },
};

openPages({
  siteName: "Teach with Hifth",
  pages,
  mine: (me) => (me.may.includes("teach") ? ["students", "common", "student"] : me.may.includes("run-teachers") ? ["decide"] : ["learner"]),
});
