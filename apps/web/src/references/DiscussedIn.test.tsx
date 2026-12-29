import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LangProvider } from "../i18n";
import { LANG_STORAGE_KEY } from "../lang";
import { Contributors, DiscussedIn, type BookShelf } from "./DiscussedIn";
import { forgetReferences, referencesFor } from "./load";

/* Everything here is made up: no such person, book or page exists. */
const V = (s: string) => `quran/hafs-kfqc/${s}`;
const FILES: Record<string, unknown> = {
  "2": { surah: 2, references: [
    { id: "r-aaaaaaaa", verse: V("2:30"), through: V("2:39"), work: "lamp", relation: "story", at: { under: { verse: V("2:30") }, spots: [{ printing: "lamp.first", volume: "1", from: "212", to: "215" }] }, note: "Tells it in order.", by: "c-1", checkedBy: ["c-2"] },
    { id: "r-bbbbbbbb", verse: V("2:30"), work: "talk", relation: "cites", at: { spots: [{ recording: "talk.site", start: 720, end: 3725 }] }, note: "Brings it in.", by: "c-2", checkedBy: ["c-3"] },
  ] },
  works: { works: [
    { id: "lamp", kind: "tafsir", title: "The Example Lamp", lang: "en", by: [{ name: "Author Example", role: "author" }], printings: [{ id: "lamp.first", publisher: "Example House", year: { ce: 2000 }, volumes: 10, describedFrom: "title-page" }] },
    { id: "talk", kind: "lecture", title: "An Example Talk", lang: "en", by: [{ name: "Speaker Example", role: "speaker" }], recordings: [{ id: "talk.site", length: 4000, links: [{ url: "https://example.org/talk", seen: "2026-12-28" }] }] },
  ] },
  people: { people: [
    { id: "c-1", name: "Giver Example", gave: [{ work: "lamp", count: 1 }], checked: 0 },
    { id: "c-2", name: "Checker Example", gave: [{ work: "talk", count: 1 }], checked: 1 },
    { id: "c-3", name: null, gave: [], checked: 1 },
  ] },
};
const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
let get: ReturnType<typeof vi.fn>;
beforeEach(() => {
  get = vi.fn(async (url: string) => {
    const body = FILES[/([^/]+)\.json$/.exec(url)![1]!];
    return body ? answer(body) : answer({}, 404);
  });
  vi.stubGlobal("fetch", get);
});
afterEach(() => {
  cleanup();
  forgetReferences();
  vi.unstubAllGlobals();
  localStorage.clear();
});
const open = async (onClose = () => {}, shelf?: BookShelf) => {
  localStorage.setItem(LANG_STORAGE_KEY, "en");
  render(
    <LangProvider>
      <DiscussedIn verseKey={V("2:30")} onClose={onClose} shelf={shelf} />
    </LangProvider>,
  );
  return screen.findByRole("dialog");
};

test("each place shows its work, its pages in a named printing, and both people's names", async () => {
  const panel = await open();
  expect(panel.textContent).toContain("The Example Lamp");
  expect(panel.textContent).toContain("Volume 1 · pages 212 to 215 · In the Example House 2000 printing");
  expect(panel.textContent).toContain("00:12:00 to 01:02:05");
  expect(within(panel).getByRole("button", { name: "Giver Example" })).toBeTruthy();
  expect(within(panel).getAllByRole("button", { name: "Checker Example" })).toHaveLength(2);
  expect(within(panel).getByRole("link").getAttribute("rel")).toContain("noreferrer");
  // The talk's address is on its recording, as the rules ask.
  expect(within(panel).getByRole("link").getAttribute("href")).toBe("https://example.org/talk");
});

test("a printing dated only in the Hijri calendar says so", async () => {
  const works = structuredClone(FILES.works) as { works: { printings?: { year: unknown }[] }[] };
  works.works[0]!.printings![0]!.year = { ah: 1420 };
  get.mockImplementation(async (url: string) => answer(url.endsWith("works.json") ? works : FILES[/([^/]+)\.json$/.exec(url)![1]!]));
  expect((await open()).textContent).toContain("In the Example House 1420 AH printing");
});

test("a book the reader has opens beside the verse, one the library offers leads there, and any other has no button", async () => {
  const onBook = vi.fn();
  const panel = await open(undefined, { has: (id) => (id === "lamp" ? "open" : null), onBook });
  fireEvent.click(within(panel).getByRole("button", { name: "Read “The Example Lamp” beside the verse" }));
  expect(onBook).toHaveBeenCalledWith("lamp");
  expect(within(panel).queryByRole("button", { name: /An Example Talk/ })).toBeNull();
  cleanup();
  const offered = await open(undefined, { has: () => "listed", onBook });
  expect(within(offered).getByRole("button", { name: "See “The Example Lamp” in the library" })).toBeTruthy();
  cleanup();
  const without = await open();
  expect(without.querySelector("[data-read-here]")).toBeNull();
});

test("a name leads to what that person gave, and back returns to the verse", async () => {
  const panel = await open();
  fireEvent.click(within(panel).getAllByRole("button", { name: "Checker Example" })[0]!);
  expect(panel.textContent).toContain("Checked 1 reference given by others");
  expect(panel.textContent).toContain("An Example Talk");
  expect(document.activeElement).toBe(panel);
  fireEvent.click(within(panel).getByRole("button", { name: "Back" }));
  expect(panel.textContent).toContain("Tells it in order.");
});

test("someone whose name was removed is still counted, and never named", async () => {
  const panel = await open();
  fireEvent.click(within(panel).getByRole("button", { name: "Everyone who contributed" }));
  expect(within(panel).getByRole("button", { name: "A contributor known to Hifth" })).toBeTruthy();
});

test("Escape goes back one step, then closes", async () => {
  const closed = vi.fn();
  const panel = await open(closed);
  fireEvent.click(within(panel).getByRole("button", { name: "Giver Example" }));
  fireEvent.keyDown(panel, { key: "Escape" });
  expect(closed).not.toHaveBeenCalled();
  fireEvent.keyDown(panel, { key: "Escape" });
  expect(closed).toHaveBeenCalledOnce();
});

test("a verse inside a range has the reference, one past it has none, and a missing file is none", async () => {
  expect((await referencesFor(V("2:39"))).map((r) => r.id)).toEqual(["r-aaaaaaaa"]);
  expect(await referencesFor(V("2:40"))).toEqual([]);
  expect(await referencesFor(V("3:1"))).toEqual([]);
  expect(get.mock.calls.filter(([u]) => String(u).endsWith("/2.json"))).toHaveLength(1);
});

test("a failed load says so, and opening it again asks again", async () => {
  get.mockImplementation(async () => answer({}, 500));
  const panel = await open();
  expect(within(panel).getByRole("alert").textContent).toContain("could not be loaded");
  get.mockImplementation(async () => answer(FILES["2"]));
  await waitFor(async () => expect(await referencesFor(V("2:30"))).toHaveLength(2));
});

test("settings lists everyone who gave or checked, a hidden name stays hidden, and a name opens their work", async () => {
  localStorage.setItem(LANG_STORAGE_KEY, "en");
  render(<LangProvider><Contributors sectionClass={undefined} headingClass={undefined} /></LangProvider>);
  const door = await screen.findByRole("button", { name: /^Everyone who contributed/ });
  expect(screen.queryByText("Giver Example")).toBeNull();
  fireEvent.click(door);
  expect(screen.getAllByRole("listitem").filter((li) => li.querySelector("details"))).toHaveLength(3);
  expect(screen.getByText("A contributor known to Hifth")).toBeTruthy();
  const giver = screen.getByText("Giver Example").closest("details")!;
  expect(giver.open).toBe(false);
  fireEvent.click(giver.querySelector("summary")!);
  expect(within(giver).getByText("The Example Lamp")).toBeTruthy();
});

test("with nobody to name, settings says nothing about contributors", async () => {
  get.mockImplementation(async () => answer({}, 404));
  const { container } = render(<LangProvider><Contributors sectionClass={undefined} headingClass={undefined} /></LangProvider>);
  await waitFor(() => expect(get).toHaveBeenCalled());
  await new Promise((r) => setTimeout(r, 20));
  expect(container.textContent).toBe("");
});
