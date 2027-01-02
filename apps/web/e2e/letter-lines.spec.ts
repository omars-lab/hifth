import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/**
 * The laptop-only page where a person places the lines between a word's letters
 * (packages/etl/tools/letter-lines). Its server is played by made-up answers
 * here, so no print page is read: three words of one flat stroke each.
 */
const HTML = readFileSync(new URL("../../../packages/etl/tools/letter-lines/page.html", import.meta.url), "utf8");
const TUNE = { rise: 0.6, side: 1.5, reach: 3, even: 0, widths: 1, kaf: 0 };
interface Save { word: string; lines: number[][]; moved: string[] }

async function open(page: Page, { answers = {} as Record<string, number[][]>, slow = "", slowBy = 0, from = "mine" } = {}) {
  const saves: Save[] = [];
  const at: Record<string, number> = { "1:1#1": 10, "1:1#2": 20, "1:1#3": 30 };
  await page.route("http://letter-lines.test/**", async (route) => {
    const what = new URL(route.request().url()).pathname;
    if (what === "/") return route.fulfill({ contentType: "text/html", body: HTML });
    const ask = JSON.parse(route.request().postData() ?? "{}");
    const score = { words: 1, wordsSame: 0, leftWhole: 1, lines: 2, linesClose: 0, placed: 2, placedSame: 0, dots: 0, dotsSame: 0 };
    let body: unknown = null;
    if (what === "/api/words") body = { tune: TUNE, steps: {}, close: 0.75, words: Object.keys(at).map((word) => ({ word, page: 1, why: "made up", settled: word in answers })) };
    if (what === "/api/answer") body = { lines: answers[ask.word], dots: [], moved: ["0.0"], dotsMoved: [], startedFrom: from, tune: TUNE };
    if (what === "/api/score") body = { words: 1, today: score, wider: score, mine: score };
    if (what === "/api/fit") body = { state: "done", tune: TUNE, words: 6, on: score, unseen: score };
    if (what === "/api/save") { saves.push(ask); body = { settled: true }; }
    // Two rules can give one part different numbers of lines, so lines placed by hand only fit their own rule.
    if (what === "/api/cut" && ask.hand && ask.rule !== from) return route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "these lines fit another rule" }) });
    if (what === "/api/cut") {
      if (ask.word === slow) await new Promise((r) => { setTimeout(r, slowBy); });
      const x = at[ask.word]!;
      body = {
        status: "cut", res: 1, x0: 0, y0: 0, cols: 60, rows: 4, n: 2, hung: 0, px: Buffer.from(Array.from({ length: 240 }, (_, q) => (q % 60 < 30 ? 3 : 2))).toString("base64"),
        lines: ask.hand?.lines ?? [[x]], dots: [], parts: [{ first: 0, from: 0, to: 60, ridges: [] }],
      };
    }
    return route.fulfill({ contentType: "application/json", body: JSON.stringify(body) });
  });
  await page.goto("http://letter-lines.test/");
  await expect(page.locator(".bar")).toHaveCount(1);
  await expect(page.locator("#ok")).toBeEnabled();
  return saves;
}

test("two quick presses settle one word, not the next one unseen", async ({ page }) => {
  const saves = await open(page);
  await page.evaluate(async () => {
    const ok = document.getElementById("ok")!;
    ok.click();
    for (let i = 0; i < 4; i += 1) { await new Promise((r) => { setTimeout(r, 80); }); ok.click(); }
    for (let i = 0; i < 3; i += 1) document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", repeat: true, bubbles: true }));
  });
  await expect(page.locator("#name")).toHaveText("1:1, word 2");
  await page.waitForTimeout(300);
  expect(saves.map((s) => s.word)).toEqual(["1:1#1"]);
});

test("a word still being drawn cannot be saved with the word before's lines", async ({ page }) => {
  const saves = await open(page, { answers: { "1:1#3": [[33]] }, slow: "1:1#3", slowBy: 700 });
  await page.locator("#words button").nth(2).click();
  await page.evaluate(() => document.getElementById("ok")!.click());
  await expect(page.locator(".bar")).toHaveCount(0);
  await expect(page.locator(".bar")).toHaveAttribute("aria-valuenow", "33");
  expect(saves).toEqual([]);
});

test("a rule's lines are never called yours, and the saved lines come back", async ({ page }) => {
  await open(page, { answers: { "1:1#3": [[33]] } });
  await page.locator("#words button").nth(2).click();
  await expect(page.locator("#state")).toHaveText("Settled: your lines");
  await page.locator('[data-rule="today"]').click();
  await expect(page.locator("#state")).toHaveText("Lines from: Today. Yours are still saved");
  await expect(page.locator(".bar")).toHaveAttribute("aria-valuenow", "30");
  await page.locator("#undo").click();
  await expect(page.locator(".bar")).toHaveAttribute("aria-valuenow", "33");
  await expect(page.locator("#state")).toHaveText("Settled: your lines");
});

test("the score says how many words a rule would leave whole", async ({ page }) => {
  await open(page);
  await expect(page.locator("#score th").last()).toHaveText("Left whole");
  await expect(page.locator("#score tr").nth(1).locator("td").last()).toHaveText("1 of 1");
  await page.locator("#fit").click();
  await expect(page.locator("#fitsays")).toContainText("leave 1 of 1 words whole");
});

test("each word has an address of its own, so a comment stays with its word", async ({ page }) => {
  await open(page);
  await page.locator("#words button").nth(1).click();
  await expect(page).toHaveURL(/#\/1:1\/2$/);
  await expect(page.locator('[data-comment-id="line-1-2"]')).toHaveCount(1);
  await page.evaluate(() => { location.hash = "#/1:1/3"; });
  await expect(page.locator("#name")).toHaveText("1:1, word 3");
  await page.evaluate(() => { location.hash = "#1:1.1"; });
  await expect(page.locator("#name")).toHaveText("1:1, word 1");
});

test("each coloured letter can be picked by its own shape, and says which letter it is", async ({ page }) => {
  await open(page);
  const hit = await page.evaluate(() => {
    const b = document.getElementById("big")!.getBoundingClientRect();
    return [0.25, 0.75].map((f) => {
      const e = document.elementFromPoint(b.left + b.width * f, b.top + b.height / 2)!;
      return [e.getAttribute("data-comment-id"), e.getAttribute("aria-label")];
    });
  });
  expect(hit).toEqual([["shape-2", "Letter 2"], ["shape-1", "Letter 1"]]);
});

test("a letter drawn above the next one has its number beside it, and the page says why it has no line", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const w = window as unknown as { eval(code: string): void };
    w.eval("shown.parts[0].first = 1; shown.parts[0].hook = [30, 2]; draw();");
  });
  await expect(page.locator('#stage [data-comment-id="letter-1"]')).toHaveText("1");
  await expect(page.locator("#msg")).toContainText("Letter 1 sits above the next letter's head");
});

test("a word settled under one rule opens, and moves, while another rule is picked", async ({ page }) => {
  const saves = await open(page, { answers: { "1:1#2": [[24]] }, from: "today" });
  await page.locator("#words button").nth(1).click();
  const bar = page.locator(".bar");
  await expect(bar).toHaveAttribute("aria-valuenow", "24");
  await bar.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#ok")).toBeEnabled();
  await expect(page.locator("#msg")).not.toContainText("another rule");
  await page.locator("#ok").click();
  await expect.poll(() => saves.map((v) => (v as Save & { rule: string }).rule)).toEqual(["today"]);
});
