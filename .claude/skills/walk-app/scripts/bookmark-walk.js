// A bookmark in the real app, as a reader on a phone would make one: fold the page's corner,
// name the ribbon, go to another page and come back, open the ribbon, lift it. It prints only
// boxes, counts, page numbers and button names. The ribbon's name is made up here.
// It lifts its own bookmark at the end, so a second walk starts clean.
// Run it inside the iPhone or iPad app, upright, then on its side (SIDEWAYS=1):
//   make app-probe TARGET=ipad IPAD="iPhone 17" LOCALE=en ROUTE=/hafs-kfqc/p42 \
//     EVALFILE=.claude/skills/walk-app/scripts/bookmark-walk.js DELAY_MS=2500 PROBE_TIMEOUT_S=120
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const out = [];
  const NAME = "Walk check";
  // The app's own names for these buttons, in the language it is running in.
  const isAr = document.documentElement.lang === "ar";
  const dropRe = isAr ? /^ضع علامة على هذه الصفحة/ : /^Drop a bookmark on this page/;
  const unfoldRe = isAr ? /^افرد هذه الزاوية/ : /^Unfold this corner/;
  const ribbonRe = isAr ? /^علامة: / : /^Bookmark: /;
  const saveRe = isAr ? /^احفظ الاسم/ : /^Save name/;
  const liftRe = isAr ? /^ارفع هذه العلامة/ : /^Lift this bookmark/;
  const cardRe = isAr ? /^علامة/ : /^Bookmark/;
  const says = (b, re) => re.test((b.getAttribute("aria-label") || b.textContent).trim());
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
  const f = (b) => (b ? `${Math.round(b.left)},${Math.round(b.top)}-${Math.round(b.right)},${Math.round(b.bottom)}` : "none");
  const inside = (r) => r && r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
  const onScreen = (e) => { const r = box(e); return r && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const named = (re) => [...document.querySelectorAll("button, [role=button]")].filter((e) => re.test(e.getAttribute("aria-label") || e.textContent.trim()) && onScreen(e));
  // Would a finger on the middle of this reach it, or something drawn over it?
  const reachable = (e) => { const r = box(e); if (!r) return false; const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && (e.contains(hit) || hit.contains(e)); };
  // A card is named by its own label, or by the heading it points at.
  const nameOf = (e) => e.getAttribute("aria-label") || (document.getElementById(e.getAttribute("aria-labelledby") || "")?.textContent ?? "");
  const drawer = () => [...document.querySelectorAll("[role=dialog]")].find((e) => cardRe.test(nameOf(e).trim()) && onScreen(e));
  const mine = (e) => (e.getAttribute("aria-label") || e.textContent).includes(NAME);
  const until = async (fn, ms = 4000) => { const end = Date.now() + ms; let v; while (!(v = fn()) && Date.now() < end) await wait(100); return v; };
  const pages = () => [...document.querySelectorAll("svg[aria-labelledby^='page-label-']")].filter(onScreen).map((e) => e.getAttribute("aria-labelledby").replace("page-label-", "")).join("+");
  const check = (label, ok, detail = "") => out.push(`${ok ? "ok" : "FAIL"} ${label}${detail ? ` (${detail})` : ""}`);
  out.push(`screen ${innerWidth}x${innerHeight} pages ${pages()} at ${location.hash}`);

  // A bookmark left by an earlier walk that stopped half way is lifted first.
  for (const old of named(ribbonRe).filter(mine)) { old.click(); const d = await until(drawer); const lift = d && [...d.querySelectorAll("button")].find((b) => says(b, liftRe)); if (lift) lift.click(); await wait(600); out.push("lifted a bookmark an earlier walk left"); }

  const corners = named(dropRe);
  check("the corner to fold is on the screen", corners.length > 0, `${corners.length} found, first ${f(box(corners[0]))}`);
  if (!corners.length) return out.join("\n");
  check("a finger on the corner reaches it", reachable(corners[0]));
  const size = box(corners[0]);
  check("the corner is big enough to press (44 by 44 or more)", size.width >= 43.5 && size.height >= 43.5, `${Math.round(size.width)}x${Math.round(size.height)}`);
  corners[0].click();

  const d = await until(drawer);
  check("the bookmark's card opens", !!d, f(box(d)));
  if (!d) return out.join("\n");
  await wait(500);
  check("the card is wholly on the screen", inside(box(d)), `${f(box(d))} of ${innerWidth}x${innerHeight}`);
  const input = d.querySelector("input");
  check("the card has a box for the name", !!input);
  if (input) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, NAME);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await wait(200);
  }
  const save = [...d.querySelectorAll("button")].find((b) => says(b, saveRe));
  check("Save name is on the screen and a finger reaches it", !!save && inside(box(save)) && reachable(save), f(box(save)));
  if (save) save.click();
  check("the card closes after Save", await until(() => !drawer()));

  const ribbon = () => named(ribbonRe).filter(mine)[0];
  const r1 = await until(ribbon);
  check("the ribbon is on the page with its name", !!r1, f(box(r1)));
  check("the ribbon is wholly on the screen and a finger reaches it", !!r1 && inside(box(r1)) && reachable(r1), f(box(r1)));
  check("the corner stays folded", named(unfoldRe).length > 0);

  // Away and back: the ribbon belongs to its page, and is there on the return.
  const home = location.hash;
  location.hash = "#/hafs-kfqc/p60";
  await wait(2500);
  check("another page shows no such ribbon", !ribbon(), `pages ${pages()}`);
  location.hash = home;
  await wait(2500);
  const r2 = await until(ribbon);
  check("back on its page, the ribbon is there", !!r2, `pages ${pages()}`);

  if (r2) {
    r2.click();
    const d2 = await until(drawer);
    check("a tap on the ribbon opens its card", !!d2);
    const lift = d2 && [...d2.querySelectorAll("button")].find((b) => says(b, liftRe));
    check("Lift is on the screen and a finger reaches it", !!lift && inside(box(lift)) && reachable(lift), f(box(lift)));
    if (lift) lift.click();
    check("lifting it takes the ribbon away", await until(() => !ribbon()));
  }
  return out.join("\n");
})()
