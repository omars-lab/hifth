import { test, expect, type Locator, type Page } from "@playwright/test";
import { TURN_STYLE_KEY } from "../src/turn-style";
import { foldsSeen, watchFolds } from "./fold";
import { pageNumber } from "./page-number";

/*
 * The corner that lifts with the hand (#189).
 *
 * Owner, 2026-09-28 demo walk: on a computer, dragging a page corner did
 * nothing until the mouse came up. A page held by its corner lifts with the
 * hand, and the next opening shows underneath while it is still held; let go
 * far enough and it goes over, short of it and it falls back.
 *
 * In its own file so Firefox — the browser the owner reads in — runs it too:
 * the peel is clip-paths, a transform and a shadow filter, which is exactly
 * where two engines disagree.
 */

const pageSvg = (page: Page, pageNo: number): Locator =>
  page.locator(`svg[aria-labelledby="page-label-${pageNo}"]:visible`);
const NUM = "header .numeric";
const peel = (page: Page): Locator => page.getByTestId("edge-peel");

async function railBox(page: Page, side: "left" | "right") {
  const box = await page.getByTestId(`edge-grab-${side}`).boundingBox();
  expect(box, "the fore-edge has no box").not.toBeNull();
  return box!;
}

async function openAt8(page: Page): Promise<void> {
  await page.goto("/#/hafs-kfqc/p8");
  await expect(page.getByTestId("page-spread")).toBeVisible();
  await expect(pageSvg(page, 8)).toBeVisible();
}

test.describe("Hifth · lifting a page by its corner", () => {
  test("each grab strip runs the paper's height, not the window's, with the paper's rounded corners", async ({
    page,
  }) => {
    // The owner, 2026-11-07: the shading on hover started below the top of the
    // book and ran on under the pages, with square corners.
    await openAt8(page);
    // The two pages are drawn one after the other and each strip finds its
    // paper a frame later, so look until it has. One look straight after the
    // first page showed failed on its own in Firefox now and then. Looking
    // for ten seconds then showed the real fault: a strip measured before its
    // leaf was told which side it is on kept the other side's square corner.
    for (const side of ["left", "right"] as const) await expect(async () => {
      const got = await page.getByTestId(`edge-grab-${side}`).evaluate((rail, side) => {
        const book = rail.parentElement!.getBoundingClientRect();
        const papers = [...rail.parentElement!.querySelectorAll("[data-live] svg[aria-labelledby]")]
          .map((svg) => svg.parentElement!)
          .filter((p) => p.getBoundingClientRect().width > 0);
        const paper = papers.find((p) => {
          const r = p.getBoundingClientRect();
          return side === "left" ? r.left + r.width / 2 < book.left + book.width / 2 : r.left + r.width / 2 >= book.left + book.width / 2;
        });
        if (!paper) return null;
        const r = rail.getBoundingClientRect();
        const pr = paper.getBoundingClientRect();
        const cs = getComputedStyle(rail);
        const outer = side === "left" ? [cs.borderTopLeftRadius, cs.borderBottomLeftRadius] : [cs.borderTopRightRadius, cs.borderBottomRightRadius];
        return { top: r.top - pr.top, bottom: r.bottom - pr.bottom, outer };
      }, side);
      expect(got, `${side} page is drawn`).not.toBeNull();
      expect(Math.abs(got!.top), `${side} strip starts at the paper's head`).toBeLessThan(1.5);
      expect(Math.abs(got!.bottom), `${side} strip ends at the paper's foot`).toBeLessThan(1.5);
      for (const r of got!.outer) expect(parseFloat(r), `${side} strip's outer corner is rounded`).toBeGreaterThan(0);
    }).toPass({ timeout: 10_000 });
  });

  test("a facing page that draws late still gets a strip with rounded corners", async ({ browser }) => {
    // Found 2026-11-11 while chasing the test above failing on its own in
    // Firefox: the strips looked for their paper for two seconds and then gave
    // up, so a page whose drawing came later kept a square strip until the next
    // turn. The drawing of every page but 8 is held back here for longer than that.
    const context = await browser.newContext({ serviceWorkers: "block" });
    const page = await context.newPage();
    await page.route(/\.svg(\?|$)/, async (route) => {
      if (!/\/8\.svg/.test(route.request().url())) await new Promise((r) => setTimeout(r, 3000));
      await route.continue();
    });
    await openAt8(page);
    for (const side of ["left", "right"] as const) {
      await expect
        .poll(
          () =>
            page.getByTestId(`edge-grab-${side}`).evaluate((rail, side) => {
              const cs = getComputedStyle(rail);
              return parseFloat(side === "left" ? cs.borderTopLeftRadius : cs.borderTopRightRadius);
            }, side),
          { message: `${side} strip's outer corner is rounded once its page is drawn`, timeout: 10_000 },
        )
        .toBeGreaterThan(0);
    }
    await context.close();
  });

  test("zoomed in, the grab strips stay inside the book and never cover the zoom buttons", async ({ page }) => {
    // Found 2026-11-13 by a pitch test: zoomed in, the paper stands taller than
    // the book, and a strip measured then ran the paper's height, up over the
    // toolbar, so the reader could not press Zoom out. The strips are measured
    // again when anything is added to the book (a page drawing arriving late, a
    // verse lit), which is what the element added below stands in for.
    await openAt8(page);
    // The chrome may be in either language here.
    const zoom = page.getByRole("group", { name: /^(التكبير|Zoom)$/ });
    for (let i = 0; i < 3; i++) await zoom.getByRole("button", { name: /^(تكبير|Zoom in)$/ }).click();
    await expect(zoom).toContainText(/200|٢٠٠/);
    await page.getByTestId("edge-grab-right").evaluate((rail) => {
      const book = rail.parentElement!;
      const leaf = book.querySelector("[data-leaf]") ?? book;
      leaf.appendChild(document.createElement("span"));
    });
    for (const side of ["left", "right"] as const) {
      await expect
        .poll(
          () =>
            page.getByTestId(`edge-grab-${side}`).evaluate((rail) => {
              const r = rail.getBoundingClientRect();
              const b = rail.parentElement!.getBoundingClientRect();
              const above = Math.max(0, Math.round(b.top - r.top));
              const below = Math.max(0, Math.round(r.bottom - b.bottom));
              return `${above}px above the book, ${below}px below it`;
            }),
          { message: `${side} strip stays inside the book, zoomed in` },
        )
        .toBe("0px above the book, 0px below it");
    }
    const zoomOut = zoom.getByRole("button", { name: /^(تصغير|Zoom out)$/ });
    for (let i = 0; i < 3; i++) await zoomOut.click({ timeout: 5000 });
    await expect(zoom).toContainText(/100|١٠٠/);
  });

  test("mid-grab the corner lifts with the hand and the next pages show beneath", async ({
    page,
  }) => {
    await watchFolds(page);
    await openAt8(page);

    const rail = await railBox(page, "left");
    const y = rail.y + rail.height * 0.15;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i += 1) await page.mouse.move(rail.x + 6 + i * 40, y + i * 4);

    // Still held: the peel is up, and beneath the lifted corner is page 10 —
    // the left leaf of the next opening, standing still where it will lie.
    await expect(peel(page)).toBeVisible();
    await expect(peel(page).getByTestId("edge-peel-under")).toHaveAttribute("src", /\/10\.svg$/);
    // The flap in the hand is plain paper under the default turn style: no
    // drawn letter rides a moving surface (turn-style decision, 2026-09-26 —
    // curling the real words was the option left out).
    await expect(peel(page).getByTestId("edge-peel-flap")).toBeVisible();
    await expect(peel(page).getByTestId("edge-peel-back")).toBeHidden();
    // The corner has moved with the pointer.
    const lift = Number(await peel(page).getAttribute("data-lift"));
    expect(lift, "the corner did not follow the hand").toBeGreaterThan(150);
    // The live pages were not moved to make it: the page drawing has no transform.
    const moved = await pageSvg(page, 8).evaluate((el) => getComputedStyle(el).transform);
    expect(moved).toBe("none");
    await expect(page.locator(NUM)).toHaveText(pageNumber(8));

    await page.mouse.up();
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(peel(page)).toHaveCount(0);
    // The reader watched the leaf go over by hand; no band plays it again.
    expect(await foldsSeen(page), "a band played the turn again after the peel").toEqual([]);
  });

  // Owner, 2026-09-28 (Firefox): the turn did not land on the finished page —
  // a blank page, then a jump in size. The picture of a page in the peel must
  // stand exactly where its drawing will, and from the moment the leaf lies
  // flat until the drawings take over, every frame must show both pages.
  test("the lifted pages stand where their drawings land, and nothing goes blank", async ({
    page,
  }) => {
    await openAt8(page);
    // Both pages of the opening drawn, so the facing leaf's box is known.
    await expect(pageSvg(page, 7)).toBeVisible();
    const box = async (loc: Locator) => {
      const b = (await loc.boundingBox())!;
      return [b.x, b.y, b.width, b.height].map(Math.round);
    };
    const leftDrawing = await box(pageSvg(page, 8));
    const rightDrawing = await box(pageSvg(page, 7));

    // Every frame from the release on: is each page of the new opening shown,
    // and where? A picture counts once it has loaded; a drawing once it has ink.
    await page.evaluate(() => {
      const w = window as unknown as { __frames: string[] };
      w.__frames = [];
      const r = (el: Element) => {
        const b = el.getBoundingClientRect();
        return [b.x, b.y, b.width, b.height].map(Math.round).join(",");
      };
      const drawn = (n: number) => {
        const s = [...document.querySelectorAll(`svg[aria-labelledby="page-label-${n}"]`)].find(
          (e) => e.getBoundingClientRect().width > 0 && e.querySelector("path"),
        );
        return s ? `svg@${r(s)}` : null;
      };
      const pic = (id: string) => {
        const i = document.querySelector(`[data-testid="${id}"]`) as HTMLImageElement | null;
        if (!i) return null;
        return i.complete && i.naturalWidth > 0 ? `img@${r(i)}` : "img-unloaded";
      };
      const tick = () => {
        const landed = document.querySelector('[data-testid="edge-peel"][data-landed]');
        if (landed) w.__frames.push(`landed 10=${pic("edge-peel-under")} 9=${pic("edge-peel-back")}`);
        else if (w.__frames.length > 0 || ["9", "٩"].includes(document.querySelector("header .numeric")?.textContent ?? ""))
          w.__frames.push(`live 10=${drawn(10)} 9=${drawn(9)}`);
        // Until the test has read the frames, not a fixed 4 s from before the
        // drag: in a slow Firefox the drag alone outlasted it, and the frames
        // ended before the leaf was laid down (2 in 204, 2026-12-02).
        if (!(w as unknown as { __stop?: boolean }).__stop) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    const rail = await railBox(page, "left");
    const y = rail.y + rail.height * 0.15;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i += 1) await page.mouse.move(rail.x + 6 + i * 40, y + i * 4);

    // Held: page 10 beneath sits exactly on the left page's drawing.
    const under = peel(page).getByTestId("edge-peel-under");
    await expect(under).toBeVisible();
    expect(await box(under), "the page beneath is not where its drawing will be").toEqual(leftDrawing);

    await page.mouse.up();
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(peel(page)).toHaveCount(0);
    await expect(pageSvg(page, 10)).toBeVisible();
    await page.waitForTimeout(300);

    const frames = await page.evaluate(() => {
      const w = window as unknown as { __frames: string[]; __stop?: boolean };
      w.__stop = true;
      return w.__frames;
    });
    expect(frames.some((f) => f.startsWith("landed")), "the leaf was never laid flat").toBe(true);
    const at = (b: number[]) => b.join(",");
    const bad = frames.filter((f) => {
      if (f.startsWith("landed"))
        return f !== `landed 10=img@${at(leftDrawing)} 9=img@${at(rightDrawing)}`;
      return f !== `live 10=svg@${at(leftDrawing)} 9=svg@${at(rightDrawing)}`;
    });
    expect(bad, "a frame after the release showed a blank or misplaced page").toEqual([]);
  });

  // Owner, 2026-12-29: "when i turn a page, both sides blink ... (edges)". The
  // pictures a turn lays over the book were drawn without the bookmark corner,
  // so both top outer corners went missing for the turn and came back after it
  // (measured: about 0.4 s). A corner looks the same on every page, so the turn
  // carries a copy of it on the page beneath, on the leaf's back, and on the
  // page once the leaf lies flat, each where the live corner stands.
  test("both bookmark corners stay through a turn, on the page beneath and on the leaf", async ({ page }) => {
    await openAt8(page);
    await expect(pageSvg(page, 7)).toBeVisible();
    const box = async (loc: Locator) => {
      const b = (await loc.boundingBox())!;
      return [b.x, b.y, b.width, b.height].map(Math.round);
    };
    const corners = page.locator("[data-bookmark-fold]:visible");
    await expect(corners).toHaveCount(2);
    const boxes = await Promise.all([0, 1].map((i) => box(corners.nth(i))));
    const [leftCorner, rightCorner] = boxes.sort((a, b) => a[0]! - b[0]!);

    // Every frame from the grab on: where the back's corner stands once the leaf
    // lies flat, and where each live corner stands (one jumped up for a frame as
    // the turn landed, 2026-12-29).
    await page.evaluate(() => {
      const w = window as unknown as { __corner: string[]; __live: string[]; __stop?: boolean };
      w.__corner = [];
      w.__live = [];
      const tick = () => {
        for (const f of document.querySelectorAll("[data-bookmark-fold]")) {
          const b = f.getBoundingClientRect();
          if (b.width > 0) w.__live.push([b.x, b.y, b.width, b.height].map(Math.round).join(","));
        }
        const c = document.querySelector('[data-testid="edge-peel"][data-landed] [data-testid="edge-peel-back-corner"] button:not(li button)');
        if (c) {
          const b = c.getBoundingClientRect();
          const shown = getComputedStyle(c).visibility !== "hidden";
          w.__corner.push(`${shown ? "shown" : "hidden"}@${[b.x, b.y, b.width, b.height].map(Math.round).join(",")}`);
        }
        if (!w.__stop) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    const rail = await railBox(page, "left");
    const y = rail.y + rail.height * 0.5;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i += 1) await page.mouse.move(rail.x + 6 + i * 60, y);

    // Held: the page beneath carries its corner exactly where the left corner stands.
    const under = peel(page).locator('[data-testid="edge-peel-under-corner"] button:not(li button)');
    await expect(under).toHaveCount(1);
    expect(await box(under), "the page beneath has no corner where the live one stands").toEqual(leftCorner);
    // The leaf coming over carries the corner of the page on its back.
    await expect(peel(page).locator('[data-testid="edge-peel-flap-corner"] button:not(li button)')).toHaveCount(1);

    await page.mouse.up();
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(peel(page)).toHaveCount(0);
    await page.waitForTimeout(300);
    const { frames, live } = await page.evaluate(() => {
      const w = window as unknown as { __corner: string[]; __live: string[]; __stop?: boolean };
      w.__stop = true;
      return { frames: w.__corner, live: w.__live };
    });
    expect(
      [...new Set(live)].filter((b) => b !== leftCorner!.join(",") && b !== rightCorner!.join(",")),
      "a live corner stood somewhere else for a frame",
    ).toEqual([]);
    expect(frames.length, "the leaf was never laid flat with a corner on its back").toBeGreaterThan(0);
    expect(
      frames.filter((f) => f !== `shown@${rightCorner!.join(",")}`),
      "a frame of the laid-down leaf showed its corner missing or out of place",
    ).toEqual([]);
    // And the live corners afterwards stand where they stood.
    const after = (await Promise.all([0, 1].map((i) => box(corners.nth(i))))).sort((a, b) => a[0]! - b[0]!);
    expect(after).toEqual([leftCorner, rightCorner]);
  });

  // A page that holds a bookmark keeps its corner folded well down, so the copy
  // on the turn's picture is folded as its own page is, or a bookmarked page
  // would blink from a shallow corner to a deep one as the turn lands.
  test("a bookmarked page coming in brings its corner folded down, and a plain page does not", async ({ page }) => {
    await openAt8(page);
    // A made-up bookmark on page 10, put in the app's own store, then the page read again.
    await page.evaluate(
      () =>
        new Promise<void>((resolve, reject) => {
          const open = indexedDB.open("hifth.bookmarks.v1", 1); // the app's own version: see bookmark-store.ts
          open.onupgradeneeded = () => open.result.createObjectStore("sets", { keyPath: "id" });
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const tx = open.result.transaction("sets", "readwrite");
            const mark = { id: "b10", key: "quran/hafs-kfqc/2:70", page: 10, name: "made-up", timeline: [{ at: 1, what: "dropped", page: 10 }] };
            tx.objectStore("sets").put({ id: "mine", bookmarks: [mark] });
            tx.oncomplete = () => {
              open.result.close();
              resolve();
            };
            tx.onerror = () => reject(tx.error);
          };
        }),
    );
    await page.reload();
    await expect(pageSvg(page, 7)).toBeVisible();
    const box = async (loc: Locator) => {
      const b = (await loc.boundingBox())!;
      return [b.width, b.height].map(Math.round);
    };
    const live = page.locator("[data-bookmark-fold]:visible");
    await expect(live).toHaveCount(2);
    const plain = await box(live.first().locator("> span").first());

    const rail = await railBox(page, "left");
    const y = rail.y + rail.height * 0.5;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i += 1) await page.mouse.move(rail.x + 6 + i * 60, y);
    // Beneath the leaf: page 10, which holds the bookmark, folded down.
    const under = peel(page).locator('[data-testid="edge-peel-under-corner"] button:not(li button)');
    await expect(under).toHaveAttribute("data-folded", "");
    const underSize = await box(under.locator("> span").first());
    // And its ribbon hangs there, where the live one will: the turn's pictures
    // left the ribbons off, so one appeared only once the page had landed.
    const ribbon = peel(page).locator('[data-testid="edge-peel-under-corner"] li');
    await expect(ribbon).toHaveCount(1);
    const place = async (loc: Locator) => {
      const b = (await loc.boundingBox())!;
      return [b.x, b.y, b.width, b.height].map(Math.round);
    };
    const hung = await place(ribbon);
    await expect(peel(page).locator('[data-testid="edge-peel-flap-corner"] li')).toHaveCount(0);
    // On the leaf's back: page 9, with none, folded as plain pages are.
    const back = peel(page).locator('[data-testid="edge-peel-flap-corner"] button:not(li button)');
    await expect(back).not.toHaveAttribute("data-folded", "");
    expect(await box(back.locator("> span").first()), "page 9's corner is not the plain depth").toEqual(plain);
    await page.mouse.up();
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(peel(page)).toHaveCount(0);
    expect(hung, "page 10's ribbon on the turn hung somewhere else").toEqual(await place(page.locator("li:has(> [data-bookmark]):visible")));
    // Page 10's own corner, once it is the live page, is the one its copy showed.
    const folded = page.locator("[data-bookmark-fold][data-folded]:visible");
    await expect(folded).toHaveCount(1);
    await page.mouse.move(5, 5);
    expect(underSize, "page 10's corner on the turn was not folded as deep as its own").toEqual(await box(folded.locator("> span").first()));
    expect(underSize[0]!).toBeGreaterThan(plain[0]!);
  });

  for (const zoomed of [false, true]) {
  test(`turned by the arrow keys, forward and back${zoomed ? ", zoomed in" : ""}, neither live corner moves for a frame`, async ({ page }) => {
    await openAt8(page);
    await expect(pageSvg(page, 7)).toBeVisible();
    if (zoomed) {
      // Zoomed, the two pages of the opening stand at different places, so a page
      // that borrows its corner's place from the facing page must still land true.
      const zoom = page.getByRole("group", { name: /^(التكبير|Zoom)$/ });
      await zoom.getByRole("button", { name: /^(تكبير|Zoom in)$/ }).click();
      await expect(zoom).toContainText(/125|١٢٥/);
      await page.waitForTimeout(400);
    }
    const corners = page.locator("[data-bookmark-fold]:visible");
    await expect(corners).toHaveCount(2);
    const rest = new Set(
      await Promise.all(
        [0, 1].map(async (i) => {
          const b = (await corners.nth(i).boundingBox())!;
          return [b.x, b.y, b.width, b.height].map(Math.round).join(",");
        }),
      ),
    );
    await page.evaluate(() => {
      const w = window as unknown as { __live: string[]; __stop?: boolean };
      w.__live = [];
      const tick = () => {
        for (const f of document.querySelectorAll("[data-bookmark-fold]")) {
          const b = f.getBoundingClientRect();
          if (b.width > 0) w.__live.push([b.x, b.y, b.width, b.height].map(Math.round).join(","));
        }
        if (!w.__stop) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(peel(page)).toHaveCount(0);
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(NUM)).toHaveText(pageNumber(7));
    await expect(peel(page)).toHaveCount(0);
    await page.waitForTimeout(300);
    const live = await page.evaluate(() => {
      const w = window as unknown as { __live: string[]; __stop?: boolean };
      w.__stop = true;
      return w.__live;
    });
    expect([...new Set(live)].filter((b) => !rest.has(b)), `a live corner stood somewhere else for a frame; at rest: ${[...rest].join(" ")}`).toEqual([]);
  });
  }

  // A pen that points at single words fades the corner, so the copies on the
  // turn's pictures fade with it, or the corner would flash bright as the page turns.
  test("with a word pen on, the corners on a turn's pictures are as faint as the live ones", async ({ page }) => {
    await openAt8(page);
    await expect(pageSvg(page, 7)).toBeVisible();
    await page.keyboard.press("w");
    const live = page.locator("[data-bookmark-fold]:visible");
    await expect(live.first()).toHaveCSS("opacity", "0.25");
    await page.evaluate(() => {
      const w = window as unknown as { __faint: string[]; __stop?: boolean };
      w.__faint = [];
      const tick = () => {
        for (const c of document.querySelectorAll('[data-testid="edge-peel"] [data-testid$="-corner"] button:not(li button)')) w.__faint.push(getComputedStyle(c).opacity);
        if (!w.__stop) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(peel(page)).toHaveCount(0);
    const faint = await page.evaluate(() => {
      const w = window as unknown as { __faint: string[]; __stop?: boolean };
      w.__stop = true;
      return w.__faint;
    });
    expect(faint.length, "the turn showed no corner copies to check").toBeGreaterThan(0);
    expect([...new Set(faint)], "a corner copy was brighter than the live corner").toEqual(["0.25"]);
  });

  test.describe("when the new page is slow to draw", () => {
    // A held-back download is only seen with the app's offline helper out of the way.
    test.use({ serviceWorkers: "block" });

    // Found 2026-12-02 in a slow Firefox: the laid-down leaf gave up after 1.5 s
    // and lifted off a page whose drawing had not arrived, so the left page went
    // blank for a moment. Page 10's drawing is held back here well past that.
    test("the laid-down leaf stays until the page under it is drawn", async ({ page }) => {
      let release!: () => void;
      const gate = new Promise<void>((r) => (release = r));
      await page.route(/\/assets\/pages\/hafs-kfqc\/10\.svg/, async (route) => {
        // The drawing only; the leaf's own picture of the page loads as usual.
        if (route.request().resourceType() === "fetch") await gate;
        await route.continue();
      });
      await openAt8(page);
      await page.evaluate(() => {
        const w = window as unknown as { __blank: number; __stop?: boolean };
        w.__blank = 0;
        const tick = () => {
          const turned = ["9", "٩"].includes(document.querySelector("header .numeric")?.textContent ?? "");
          const leaf = document.querySelector('[data-testid="edge-peel"]');
          const ten = [...document.querySelectorAll('svg[aria-labelledby="page-label-10"]')].some(
            (e) => e.getBoundingClientRect().width > 0 && e.querySelector("path"),
          );
          if (turned && !leaf && !ten) w.__blank += 1;
          if (!w.__stop) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

      const rail = await railBox(page, "left");
      const y = rail.y + rail.height * 0.15;
      await page.mouse.move(rail.x + 6, y);
      await page.mouse.down();
      for (let i = 1; i <= 5; i += 1) await page.mouse.move(rail.x + 6 + i * 40, y + i * 4);
      await page.mouse.up();
      await expect(page.locator(NUM)).toHaveText(pageNumber(9));
      await page.waitForTimeout(2500);
      await expect(peel(page), "the leaf lifted off before the page under it was drawn").toHaveCount(1);

      release();
      await expect(pageSvg(page, 10)).toBeVisible();
      await expect(peel(page)).toHaveCount(0);
      const blank = await page.evaluate(() => {
        const w = window as unknown as { __blank: number; __stop?: boolean };
        w.__stop = true;
        return w.__blank;
      });
      expect(blank, "frames that showed the left page blank").toBe(0);
    });
  });

  // Owner, 2026-09-28 (Firefox): the lifted corner poked out above the page and
  // hung below it. The paper stands a little inside the book, top and foot; the
  // corner in the hand is the paper's corner, so the peel is drawn on the paper.
  test("the lifted corner is the paper's corner, not the book's box", async ({ page }) => {
    await openAt8(page);
    const paper = (await pageSvg(page, 8).locator("..").boundingBox())!;
    const book = (await page.getByTestId("page-book").boundingBox())!;
    expect(paper.y - book.y, "the paper no longer stands inside the book").toBeGreaterThan(2);

    const rail = await railBox(page, "left");
    // Near the head, just below the bookmark corner, which the fold keeps (#201).
    const y = rail.y + 56;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i += 1) await page.mouse.move(rail.x + 6 + i * 40, y + i * 8);

    const layer = (await peel(page).boundingBox())!;
    expect(Math.round(layer.y), "the peel starts above the paper").toBe(Math.round(paper.y));
    expect(Math.round(layer.height), "the peel is not the paper's height").toBe(Math.round(paper.height));
    await page.mouse.up();
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
  });

  // Owner, 2026-09-28 (Firefox): with two pages open an arrow had to be pressed
  // twice, and every second press flashed and did nothing. A turn stepped one
  // page — from 7, that is 8, already open beside it. A turn moves an opening.
  test("each arrow press and each corner pull turns a whole opening", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 8)).toBeVisible();
    await expect(page.locator(NUM)).toHaveText(pageNumber(7));

    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(pageSvg(page, 10)).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(NUM)).toHaveText(pageNumber(7));
    await expect(pageSvg(page, 8)).toBeVisible();

    // The corner pulled from the right-hand page's opening lands on the next one too.
    const rail = await railBox(page, "left");
    const y = rail.y + rail.height * 0.15;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i += 1) await page.mouse.move(rail.x + 6 + i * 40, y + i * 4);
    await expect(peel(page).getByTestId("edge-peel-under")).toHaveAttribute("src", /\/10\.svg$/);
    await page.mouse.up();
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
  });

  // A magnified book turns without the lifted leaf, and so does one whose reader
  // has turned motion down. Magnified, page 9 used to fade in where page 8 had
  // stood, beside the old page 7, and only then move to its own side.
  for (const how of ["zoomed in", "with motion turned down"]) {
    test(`${how}, an arrow turn never shows a mismatched pair`, async ({ page }) => {
      if (how !== "zoomed in") await page.emulateMedia({ reducedMotion: "reduce" });
      await openAt8(page);
      await expect(pageSvg(page, 7)).toBeVisible();
      if (how === "zoomed in") {
        const zoom = page.getByRole("group", { name: /^(التكبير|Zoom)$/ });
        await zoom.getByRole("button", { name: /^(تكبير|Zoom in)$/ }).click();
        await expect(zoom).toContainText(/125|١٢٥/);
      }
      await page.evaluate(() => {
        const w = window as unknown as { __pairs: Set<string>; __stop?: boolean };
        w.__pairs = new Set();
        const tick = () => {
          const drawn = [...document.querySelectorAll('[data-testid="page-book"] svg[aria-labelledby^="page-label-"]')]
            .filter((e) => e.getBoundingClientRect().width > 0 && e.querySelector("path"))
            .map((e) => Number(e.getAttribute("aria-labelledby")!.slice("page-label-".length)))
            .sort((a, b) => a - b);
          w.__pairs.add(drawn.join(","));
          if (!w.__stop) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      await page.keyboard.press("ArrowLeft");
      await expect(page.locator(NUM)).toHaveText(pageNumber(9));
      await expect(pageSvg(page, 10)).toBeVisible();
      await page.waitForTimeout(400);
      const pairs = await page.evaluate(() => {
        const w = window as unknown as { __pairs: Set<string>; __stop?: boolean };
        w.__stop = true;
        return [...w.__pairs];
      });
      // One page of an opening may be drawn a moment before the other; two
      // pages of different openings may never stand side by side.
      expect(pairs.filter((p) => p.includes(",") && p !== "7,8" && p !== "9,10"), pairs.join(" | ")).toEqual([]);
    });
  }

  // Owner, 2026-09-28 (Firefox): "transition into new pages is weird with
  // arrows". The arrow turn swapped the right page first, cross-faded it, and
  // for a moment showed the new right page beside the old left one. An arrow on
  // an open book now plays the same peel a hand does: every frame shows the old
  // opening, the leaf going over, or the new opening — never half of each.
  test("an arrow turn goes over like a hand's and never shows a mismatched pair", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(pageSvg(page, 8)).toBeVisible();
    await expect(pageSvg(page, 7)).toBeVisible();
    await page.evaluate(() => {
      const w = window as unknown as { __frames: string[]; __out: number[] };
      w.__frames = [];
      w.__out = [];
      const t0 = performance.now();
      const tick = () => {
        const drawn = [...document.querySelectorAll('[data-testid="page-book"] svg[aria-labelledby^="page-label-"]')]
          .filter((e) => e.getBoundingClientRect().width > 0 && e.querySelector("path"))
          .map((e) => Number(e.getAttribute("aria-labelledby")!.slice("page-label-".length)))
          .sort((a, b) => a - b)
          .join(",");
        const peeled = document.querySelector('[data-testid="edge-peel"]') ? "peel" : "flat";
        w.__frames.push(`${peeled} ${drawn}`);
        // How far the visible flap stands outside the paper: its clip outline,
        // carried through its transform (origin 0 0), against the peel layer,
        // which is the paper's own box.
        const layer = document.querySelector<HTMLElement>('[data-testid="edge-peel"]');
        const flap = document.querySelector<HTMLElement>('[data-testid="edge-peel-flap"]');
        if (layer && flap) {
          // The browser reads its own matrix: it writes a near-zero shift as
          // "-6e-05", which a digits-only pattern split into -6 and -05 and read
          // as the leaf standing 5 px above the paper (the flake, 2026-09-29).
          const m = new DOMMatrixReadOnly(flap.style.transform);
          const num = String.raw`-?[\d.]+(?:e[-+]?\d+)?`;
          const pts = (flap.style.clipPath.match(new RegExp(`${num}px ${num}px`, "g")) ?? []).map((q) =>
            q.split(" ").map(parseFloat),
          );
          const ys = pts.map(([x, y]) => m.b * x! + m.d * y! + m.f);
          const o = Math.max(0, -Math.min(...ys), Math.max(...ys) - layer.clientHeight);
          w.__out.push(o);
          // The worst frame, whole, so a failure says why and not only how much.
          if (o >= Math.max(1, ...w.__out.slice(0, -1)))
            (w as unknown as { __worst: string }).__worst =
              `out=${o.toFixed(2)} frame=${w.__frames.length} layerH=${layer.clientHeight} style=${layer.style.cssText} ` +
              `ys=[${ys.map((y) => y.toFixed(1)).join(",")}] transform=${flap.style.transform} clip=${flap.style.clipPath}`;
        }
        if (performance.now() - t0 < 2500) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    await expect(pageSvg(page, 10)).toBeVisible();
    await page.waitForTimeout(2600);

    const frames = await page.evaluate(() => (window as unknown as { __frames: string[] }).__frames);
    const bad = frames.filter((f) => f.startsWith("flat") && f !== "flat 7,8" && f !== "flat 9,10");
    expect(bad, "a frame showed half of one opening and half of the other").toEqual([]);
    expect(frames.some((f) => f.startsWith("peel")), "the leaf never went over").toBe(true);
    // And, as the owner asked of the hand's corner (#198), the leaf never stands
    // above or below the paper on its way over.
    const out = await page.evaluate(() => (window as unknown as { __out: number[] }).__out);
    // Every frame drawn is measured; a slow machine draws only two or three in
    // the 420 ms turn (3 in 204, Firefox, 2026-12-02), and each still counts.
    expect(out.length, "the flap was never measured").toBeGreaterThan(0);
    const worst = await page.evaluate(() => (window as unknown as { __worst?: string }).__worst ?? "");
    expect(Math.max(...out), `the turning leaf stood outside the paper: ${worst}`).toBeLessThan(1);
  });

  test("the right edge lifts toward the earlier pages", async ({ page }) => {
    await openAt8(page);

    const rail = await railBox(page, "right");
    const x = rail.x + rail.width - 6;
    const y = rail.y + rail.height * 0.85;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i += 1) await page.mouse.move(x - i * 40, y - i * 4);

    // From the opening (7, 8), pulling back shows 5 beneath and 6 on the back.
    await expect(peel(page)).toHaveAttribute("data-side", "right");
    await expect(peel(page).getByTestId("edge-peel-under")).toHaveAttribute("src", /\/5\.svg$/);
    await expect(peel(page).getByTestId("edge-peel-back")).toBeHidden();

    // Carried back the way it came, the corner falls back and nothing turns.
    for (let i = 4; i >= 0; i -= 1) await page.mouse.move(x - i * 40, y - i * 4);
    await page.mouse.up();
    await expect(peel(page)).toHaveCount(0);
    await expect(page.locator(NUM)).toHaveText(pageNumber(8));
  });

  test("a corner carried across from the bookmark corner turns the page and drops no bookmark", async ({ page }) => {
    // The owner, 2026-12-28, on the page: dragging the right page's top corner
    // dropped a bookmark instead of turning. The bookmark corner sits over the
    // strip's top, and it took any drag that went 36 pixels down, however far
    // it went across. Down is a bookmark; across is a turn.
    await openAt8(page);
    const corners = page.locator("button[data-bookmark-fold]:not([data-folded])");
    const rightCorner = (): Promise<DOMRect | undefined> =>
      corners.evaluateAll((els) => {
        const mid = document.querySelector("[data-testid='page-spread']")!.getBoundingClientRect();
        return els
          .map((el) => el.getBoundingClientRect().toJSON() as DOMRect)
          .filter((b) => b.width > 0 && b.x > mid.x + mid.width / 2)
          .sort((a, b) => b.x - a.x)[0];
      });
    // Each page's corner comes with its drawing, a frame or two after the page shows.
    await expect.poll(rightCorner, { message: "the right page has no bookmark corner" }).toBeDefined();
    const right = await rightCorner();
    const x = right!.x + right!.width / 2;
    const y = right!.y + right!.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 10; i += 1) await page.mouse.move(x - i * 40, y + i * 8);
    await expect(peel(page), "the corner lifts with the hand").toHaveAttribute("data-side", "right");
    await page.mouse.up();
    // Back from the opening (7, 8) to (5, 6).
    await expect(page.locator(NUM)).toHaveText(/^(?:5|6|٥|٦)$/);
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.locator("button[data-bookmark]")).toHaveCount(0);

    // A hand that first dips down, as a hand lifting a corner does, then
    // carries it across: still a turn, not a ribbon left half out.
    await page.goto("/#/hafs-kfqc/p8");
    await expect(pageSvg(page, 8)).toBeVisible();
    await expect.poll(rightCorner, { message: "the right page has no bookmark corner" }).toBeDefined();
    const again = (await rightCorner())!;
    const x2 = again.x + again.width / 2;
    const y2 = again.y + again.height / 2;
    await page.mouse.move(x2, y2);
    await page.mouse.down();
    for (let i = 1; i <= 3; i += 1) await page.mouse.move(x2 - i, y2 + i * 5);
    for (let i = 1; i <= 10; i += 1) await page.mouse.move(x2 - 3 - i * 40, y2 + 15 + i * 6);
    await expect(peel(page), "the corner lifts once the hand goes across").toHaveAttribute("data-side", "right");
    await page.mouse.up();
    await expect(page.locator(NUM)).toHaveText(/^(?:5|6|٥|٦)$/);
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.locator("button[data-bookmark]")).toHaveCount(0);
  });

  // The reader's turn style carries into the peel: the skeleton curl's flap
  // shows grey lines where words will be; the shadow lift has no flap at all,
  // only a shadow where the corner comes up. Neither moves a drawn letter.
  for (const [style, flap, lines] of [
    ["curl", 1, true],
    ["lift", 0, false],
  ] as const) {
    test(`under the ${style} turn style the lifted corner follows it`, async ({ page }) => {
      await page.addInitScript(
        ([k, v]) => localStorage.setItem(k, v),
        [TURN_STYLE_KEY, style] as const,
      );
      await openAt8(page);
      const rail = await railBox(page, "left");
      const y = rail.y + rail.height * 0.15;
      await page.mouse.move(rail.x + 6, y);
      await page.mouse.down();
      for (let i = 1; i <= 5; i += 1) await page.mouse.move(rail.x + 6 + i * 40, y + i * 4);

      await expect(peel(page)).toHaveAttribute("data-style", style);
      await expect(peel(page).getByTestId("edge-peel-flap")).toHaveCount(flap);
      await expect(peel(page).getByTestId("edge-peel-back")).toBeHidden();
      expect(await peel(page).locator("[data-skeleton] i").count() > 0).toBe(lines);
      await page.mouse.up();
      await expect(page.locator(NUM)).toHaveText(pageNumber(9));
    });
  }

  // Owner, 2026-12-28: "when turning the page ... how can i get next or previous
  // page svg to render on the page being turned?" Under the real-page style the
  // turning leaf carries the picture of the page on its back, the same picture
  // that shows once the leaf lands, so the page you turn to is there mid-turn:
  // the next page from the left edge, the earlier one from the right.
  test("with no turn style chosen, the leaf lifted by its edge carries the page it turns to", async ({ page }) => {
    // The owner chose the real page as the default, 2026-12-28.
    await openAt8(page);
    const rail = await railBox(page, "left");
    const x = rail.x + 6;
    const y = rail.y + rail.height * 0.15;
    await page.mouse.move(x, y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i += 1) await page.mouse.move(x + i * 40, y + i * 4);
    await expect(peel(page)).toHaveAttribute("data-style", "page");
    await expect(peel(page).getByTestId("edge-peel-flap-page")).toHaveAttribute("src", /\/9\.svg$/);
    await page.mouse.up();
  });

  for (const [side, carries, lands] of [
    ["left", 9, 9],
    // Back from (7, 8) lands on (5, 6); the header names the opening's first page.
    ["right", 6, 5],
  ] as const) {
    test(`under the real-page turn style the ${side} edge's leaf carries page ${carries}`, async ({ page }) => {
      await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [TURN_STYLE_KEY, "page"] as const);
      await openAt8(page);
      const rail = await railBox(page, side);
      const x = side === "left" ? rail.x + 6 : rail.x + rail.width - 6;
      const dir = side === "left" ? 1 : -1;
      const y = rail.y + rail.height * 0.15;
      await page.mouse.move(x, y);
      await page.mouse.down();
      for (let i = 1; i <= 5; i += 1) await page.mouse.move(x + dir * i * 40, y + i * 4);

      await expect(peel(page)).toHaveAttribute("data-style", "page");
      const flap = peel(page).getByTestId("edge-peel-flap");
      await expect(flap).toHaveCount(1);
      const carried = flap.getByTestId("edge-peel-flap-page");
      await expect(carried).toBeVisible();
      await expect(carried).toHaveAttribute("src", new RegExp(`/${carries}\\.svg$`));
      await expect(peel(page).locator("[data-skeleton] i")).toHaveCount(0);
      // Its heading and page number ride with it (page comment t_8a4038, 2026-12-28:
      // the sura name and juz were missing mid-turn): the same words the page shows
      // once it lands.
      const head = flap.getByTestId("edge-peel-flap-head");
      await expect(head).toBeVisible();
      const words = async (el: Locator) =>
        (await el.locator("[data-running-head]").allTextContents()).map((w) => w.trim());
      const carriedWords = await words(head);
      const carriedFolio = await flap.getByTestId("edge-peel-flap-folio").textContent();
      expect(carriedWords.every((w) => w.length > 0)).toBe(true);
      // And the page uncovered beneath it shows its own heading as it comes into view.
      const beneathHead = peel(page).getByTestId("edge-peel-under-head");
      await expect(beneathHead).toHaveCount(1);
      const beneathWords = await words(beneathHead);
      const beneathFolio = await peel(page).getByTestId("edge-peel-under-folio").textContent();
      expect(beneathFolio?.trim()).not.toBe(carriedFolio?.trim());
      for (let i = 6; i <= 9; i += 1) await page.mouse.move(x + dir * i * 40, y + i * 4);
      await page.mouse.up();
      await expect(page.locator(NUM)).toHaveText(pageNumber(lands));
      // The landed page prints its words a moment after it arrives.
      const landedWords = () => page.evaluate((folio) => {
        for (const f of document.querySelectorAll('[data-live] [data-running-head="page"]')) {
          if (f.textContent?.trim() !== folio?.trim()) continue;
          // The page's own host: its heading, drawing and page number are siblings.
          const host = f.parentElement!.parentElement!;
          return [...host.querySelectorAll('[data-running-head="surah"], [data-running-head="juz"]')].map((e) =>
            (e.textContent ?? "").trim(),
          );
        }
        return null;
      }, carriedFolio);
      await expect
        .poll(landedWords, { message: `the landed page with the folio the leaf carried (${carriedFolio})` })
        .toEqual(carriedWords);
      // The page that was beneath now lies on the side the leaf left, with the same words.
      await expect
        .poll(
          () =>
            page.evaluate((folio) => {
              for (const f of document.querySelectorAll('[data-live] [data-running-head="page"]')) {
                if (f.textContent?.trim() !== folio?.trim()) continue;
                const host = f.parentElement!.parentElement!;
                return [...host.querySelectorAll('[data-running-head="surah"], [data-running-head="juz"]')].map((e) =>
                  (e.textContent ?? "").trim(),
                );
              }
              return null;
            }, beneathFolio),
          { message: `the landed page with the folio shown beneath (${beneathFolio})` },
        )
        .toEqual(beneathWords);
    });
  }

  test("a reader who asked for less motion gets the turn and no peel", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openAt8(page);

    const rail = await railBox(page, "left");
    const y = rail.y + rail.height * 0.2;
    await page.mouse.move(rail.x + 6, y);
    await page.mouse.down();
    for (let i = 1; i <= 8; i += 1) await page.mouse.move(rail.x + 6 + i * 45, y);
    await expect(peel(page)).toHaveCount(0);
    await page.mouse.up();
    await expect(page.locator(NUM)).toHaveText(pageNumber(9));
  });
});

// The bookmark corner lives on the same free corner the hand lifts, so it is
// held still here, where the open book on a computer (and Firefox) is tested.
test.describe("Hifth · the folded bookmark corner on the open book", () => {
  test.use({ locale: "en-US" });

  // Owner, Firefox, p7 (#201): the folded corner was laid across the strip of
  // page edges beside the paper, and the paper's corner was cut away to the
  // desk, so a flap stood outside the page with the edges running up past it.
  // A fold turns down the top leaf only: the flap lies on the paper, and the
  // pages beneath it — their edge strip included — stay whole.
  test("a folded corner lies on the paper, and the page edges beside it stay whole", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p7");
    await expect(page.locator("svg[role='group']").first()).toBeVisible();
    await page.getByRole("button", { name: "Drop a bookmark on this page" }).first().click();
    const drawer = page.getByRole("dialog", { name: "Bookmark" });
    await drawer.getByRole("button", { name: "Save name" }).click();
    await expect(drawer).toBeHidden();
    const unfold = page.getByRole("button", { name: /Unfold this corner/ });
    await expect(unfold).toHaveAttribute("data-folded", "");
    await page.mouse.move(5, 5);
    await page.waitForTimeout(400); // the fold opens with a short ease

    const m = await unfold.evaluate((btn) => {
      const flap = btn.querySelector("span > span") as HTMLElement;
      const f = flap.getBoundingClientRect();
      // The leaf this corner belongs to: the visible page whose top corner it sits on.
      const hosts = [...document.querySelectorAll<HTMLElement>("[data-leaf]")].filter(
        (h) => h.getBoundingClientRect().width > 0 && getComputedStyle(h).visibility !== "hidden",
      );
      const host = hosts
        .map((h) => ({ h, r: h.getBoundingClientRect() }))
        .sort((a, b) => Math.abs(a.r.top - f.top) + Math.min(Math.abs(a.r.right - f.right), Math.abs(a.r.left - f.left))
          - (Math.abs(b.r.top - f.top) + Math.min(Math.abs(b.r.right - f.right), Math.abs(b.r.left - f.left))))[0]!;
      const side = host.h.dataset.leaf;
      const cs = getComputedStyle(host.h);
      const z = host.r.width / host.h.offsetWidth;
      const edge = side === "right" ? parseFloat(cs.paddingRight) : parseFloat(cs.paddingLeft);
      const border = parseFloat(cs.borderTopWidth);
      const paperR = host.r.right - (edge + border) * z;
      const paperL = host.r.left + (edge + border) * z;
      // A point on the strip of page edges, below the rounded corner and level
      // with the fold: it must still belong to the leaf, not to the desk.
      const px = side === "right" ? host.r.right - (border + edge / 2) * z : host.r.left + (border + edge / 2) * z;
      const py = f.top + f.height / 2;
      const hit = document.elementsFromPoint(px, py).includes(host.h);
      // The page beneath the fold is drawn where the corner was, and the paper's
      // outer corner is rounded: nowhere may it paint past the leaf onto the desk.
      const under = btn.querySelector(":scope > span:first-child") as HTMLElement;
      const u = under.getBoundingClientRect();
      let outside = 0;
      for (let y = u.top + 0.125; y < u.bottom; y += 0.25)
        for (let x = u.left + 0.125; x < u.right; x += 0.25) {
          const at = document.elementsFromPoint(x, y);
          if (at.includes(under) && !at.includes(host.h)) outside++;
        }
      return { side, f: { l: f.left, r: f.right, w: f.width }, paperL, paperR, hit, outside };
    });
    expect(m.f.w).toBeGreaterThan(10);
    if (m.side === "right") expect(m.f.r).toBeLessThanOrEqual(m.paperR + 0.5);
    else expect(m.f.l).toBeGreaterThanOrEqual(m.paperL - 0.5);
    expect(m.hit, "the page edges beside the fold are cut away").toBe(true);
    expect(m.outside, "the page under the fold pokes past the rounded corner").toBe(0);
  });

  // Owner, Firefox, 2026-11-08 ("still issues with corners"): the fold was laid
  // from the paper's outer top, so its flap and the page beneath sat over the
  // paper's dark frame and read as a card pasted on the page. A fold turns the
  // paper down, not its frame: the frame runs whole across the top, and the
  // fold starts below it, at rest and with the pointer on it.
  test("a folded corner starts below the paper's frame, which runs whole across the top", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p8");
    await expect(page.locator('svg[aria-labelledby="page-label-8"]')).toBeVisible();
    await page.getByRole("button", { name: "Drop a bookmark on this page" }).first().click();
    const drawer = page.getByRole("dialog", { name: "Bookmark" });
    await drawer.getByRole("button", { name: "Save name" }).click();
    await expect(drawer).toBeHidden();
    const unfold = page.getByRole("button", { name: /Unfold this corner/ });
    await expect(unfold).toHaveAttribute("data-folded", "");
    const measure = () =>
      unfold.evaluate((btn) => {
        const b = btn.getBoundingClientRect();
        const paper = [...document.querySelectorAll<HTMLElement>("svg[aria-labelledby]")]
          .map((s) => s.parentElement!)
          .find((p) => {
            const r = p.getBoundingClientRect();
            return r.width > 0 && b.left >= r.left - 1 && b.right <= r.right + 1;
          })!;
        const r = paper.getBoundingClientRect();
        const z = r.width / paper.offsetWidth;
        const under = btn.querySelector(":scope > span:first-child")!.getBoundingClientRect();
        const flap = btn.querySelector("span > span")!.getBoundingClientRect();
        return { frameBottom: r.top + parseFloat(getComputedStyle(paper).borderTopWidth) * z, under: under.top, flap: flap.top };
      });
    await page.mouse.move(5, 5);
    await page.waitForTimeout(400); // the fold opens with a short ease
    const rest = await measure();
    expect(rest.under, "the page under the fold covers the paper's frame").toBeGreaterThanOrEqual(rest.frameBottom - 0.25);
    expect(rest.flap, "the flap covers the paper's frame").toBeGreaterThanOrEqual(rest.frameBottom - 0.25);
    await unfold.hover();
    await page.waitForTimeout(400);
    const hover = await measure();
    expect(hover.under, "with the pointer on it, the fold covers the frame").toBeGreaterThanOrEqual(hover.frameBottom - 0.25);
    expect(hover.flap, "with the pointer on it, the flap covers the frame").toBeGreaterThanOrEqual(hover.frameBottom - 0.25);
  });

  // Owner, Firefox (#202): with one page on the desk the ribbon hung out on the
  // desk beside the book, and zoomed in it lay across the folded corner. A
  // ribbon hangs from its own page, toward the spine, clear of the fold.
  for (const view of ["one", "two"]) {
    test(`a bookmark's ribbon hangs from its own page, clear of the folded corner (${view} page view)`, async ({ page }) => {
      await page.goto(`/#/hafs-kfqc/p6?view=${view}`);
      await expect(page.locator('svg[aria-labelledby="page-label-6"]')).toBeVisible();
      await page.getByRole("button", { name: "Drop a bookmark on this page" }).first().click();
      const drawer = page.getByRole("dialog", { name: "Bookmark" });
      await drawer.getByRole("button", { name: "Save name" }).click();
      await expect(drawer).toBeHidden();
      await page.mouse.move(5, 5);
      await page.waitForTimeout(400);
      const unfold = page.getByRole("button", { name: /Unfold this corner/ });
      const ribbon = page.getByRole("button", { name: /^Bookmark:/ });
      const r = (await ribbon.boundingBox())!;
      const f = (await unfold.boundingBox())!;
      const leaf = await unfold.evaluate((btn) => {
        const b = btn.getBoundingClientRect();
        const hosts = [...document.querySelectorAll<HTMLElement>("[data-leaf]")]
          .map((h) => h.getBoundingClientRect())
          .filter((h) => h.width > 0 && b.left >= h.left - 1 && b.right <= h.right + 1 && Math.abs(b.top - h.top) < 4);
        const h = hosts[0]!;
        return { left: h.left, right: h.right };
      });
      expect(r.x, "the ribbon hangs off the page").toBeGreaterThanOrEqual(leaf.left);
      expect(r.x + r.width, "the ribbon hangs off the page").toBeLessThanOrEqual(leaf.right);
      const apart = r.x >= f.x + f.width || r.x + r.width <= f.x;
      expect(apart, "the ribbon lies across the folded corner").toBe(true);
    });
  }

  // The same report: the page showing under the fold was the same paper as the
  // page itself, so the fold read as a flat square pasted on. The page beneath
  // sits in the flap's shadow, darker than the page, as a real dog-ear does.
  test("the page under a folded corner is shaded darker than the page", async ({ page }) => {
    await page.goto("/#/hafs-kfqc/p6?view=one");
    await expect(page.locator('svg[aria-labelledby="page-label-6"]')).toBeVisible({ timeout: 20_000 });
    await page.getByRole("button", { name: "Drop a bookmark on this page" }).first().click();
    const drawer = page.getByRole("dialog", { name: "Bookmark" });
    await drawer.getByRole("button", { name: "Save name" }).click();
    await expect(drawer).toBeHidden();
    const unfold = page.getByRole("button", { name: /Unfold this corner/ });
    const shades = await unfold.evaluate((btn) => {
      const lum = (c: string) => {
        const [r, g, b] = c.match(/[\d.]+/g)!.map(Number);
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const under = getComputedStyle(btn.querySelector(":scope > span:first-child")!).backgroundImage;
      // Every colour stop but the thin top edge line, which is darker on purpose.
      const stops = [...under.matchAll(/rgba?\([^)]*\)/g)].map((m) => m[0]);
      const b = btn.getBoundingClientRect();
      const host = [...document.querySelectorAll<HTMLElement>("[data-leaf]")].find((h) => {
        const r = h.getBoundingClientRect();
        return r.width > 0 && b.left >= r.left - 1 && b.right <= r.right + 1 && Math.abs(b.top - r.top) < 4;
      })!;
      return { paper: lum(getComputedStyle(host).backgroundColor), under: stops.map(lum) };
    });
    const brightest = Math.max(...shades.under);
    expect(brightest, "the page under the fold is as light as the page").toBeLessThan(shades.paper - 8);
  });
});
