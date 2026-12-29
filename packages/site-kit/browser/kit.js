// The page parts every signed-in Hifth site shares: elements, forms, and the frame that shows one
// page at a time. Everything someone typed is put on the page as text, never as markup. The server
// decides what each person may do; a page not shown here is also refused there.

const main = document.getElementById("main");
const said = document.getElementById("said");

/** An element: h("p", { class: "quiet" }, "words", child). */
export function h(tag, props = {}, ...inside) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...inside.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}

export async function ask(name, body) {
  const response = await fetch(`/api/${name}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {});
  const answer = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(answer.say ?? "The site did not answer. Try again in a moment.");
  return answer;
}
let quiet;
export function say(words) {
  said.textContent = words;
  clearTimeout(quiet);
  quiet = setTimeout(() => (said.textContent = ""), 6000);
}

/* ---- Small form parts ---- */

export const field = (name, label, { hint, area, ...props } = {}) => h("label", {}, label, hint && h("small", {}, hint), h(area ? "textarea" : "input", { name, ...props }));
export const choose = (name, label, options, { hint, ...props } = {}) => h("label", {}, label, hint && h("small", {}, hint), h("select", { name, ...props }, options.map(([value, text]) => h("option", { value }, text))));
export const radios = (name, label, options, hint) => h("fieldset", {}, h("legend", {}, label, hint && h("small", {}, hint)), options.map(([value, text]) => h("label", { class: "choice" }, h("input", { type: "radio", name, value, required: true }), text)));
export const tick = (name, text) => h("label", { class: "choice" }, h("input", { type: "checkbox", name }), text);

/** A form that sends once, shows what went wrong beside its button, and keeps what was typed. */
export function form(parts, button, send) {
  const wrong = h("p", { class: "wrong", role: "alert" });
  const go = h("button", { class: "main", type: "submit" }, button);
  return h("form", {
    async onsubmit(e) {
      e.preventDefault();
      wrong.textContent = "";
      go.disabled = true;
      try {
        await send(Object.fromEntries(new FormData(e.target)));
      } catch (error) {
        wrong.textContent = error.message;
      }
      go.disabled = false;
    },
  }, parts, wrong, h("div", {}, go));
}
/** A button that opens a small form in its place. */
export const opens = (label, make, props = {}) => h("button", { type: "button", ...props, onclick: (e) => { const f = make(); e.target.closest(".acts").replaceWith(f); f.querySelector("input, select, textarea")?.focus(); } }, label);

/** A button that opens a short form for one action on one record. */
export const act = (label, name, id, parts, extra = {}) => opens(label, () => form(parts, label, async (d) => { await ask(name, { ...id, ...(typeof extra === "function" ? extra(d) : { ...extra, ...d }) }); say("Done, and written in the log."); await redraw(); }));
export const why = (label = "Why?") => field("reason", label, { area: true, required: true });

export const day = (at) => new Date(at * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/* ---- The frame ---- */

let redrawNow = async () => {};
/** Draw the page again, after something changed. */
export const redraw = () => redrawNow();

/**
 * Runs a site. `pages` are its pages, each { name, draw }; `mine(me)` lists the ones this person
 * has, first one first; `above(me)` may put a notice over every page, and
 * `shown(me)` runs once a page is on screen.
 */
export async function openPages({ siteName, pages, mine, above = () => null, first = () => null, shown = () => {} }) {
  let me;
  let drawing = 0; // which drawing is the newest: an older one that arrives late is dropped
  const show = async () => {
    const mineIs = ++drawing;
    const here = mine(me);
    const wanted = location.hash.slice(1).split("/")[0];
    const name = here.includes(wanted) ? wanted : here[0];
    document.getElementById("nav").replaceChildren(...here.filter((k) => pages[k].name).map((k) => h("a", { href: `#${k}`, "aria-current": k === name && "page" }, pages[k].name)));
    document.title = pages[name].name ? `${pages[name].name} · ${siteName}` : siteName;
    try {
      const page = await pages[name].draw(me);
      if (mineIs !== drawing) return;
      main.replaceChildren(...[above(me), page].flat(Infinity).filter(Boolean));
      await shown(me);
    } catch (error) {
      if (mineIs !== drawing) return;
      main.replaceChildren(h("p", { class: "wrong", role: "alert" }, error.message));
    }
  };
  redrawNow = async ({ asked } = {}) => {
    if (asked) me = await ask("me");
    await show();
  };
  try {
    me = await ask("me");
  } catch (error) {
    return main.replaceChildren(h("h1", {}, "You are not signed in here"), h("p", {}, error.message));
  }
  const start = first(me);
  if (start) location.hash = `#${start}`;
  addEventListener("hashchange", async () => { await show(); main.focus(); });
  await show();
}
/** Ask who I am again, then draw: for a change to what I may do. */
export const restart = () => redrawNow({ asked: true });
