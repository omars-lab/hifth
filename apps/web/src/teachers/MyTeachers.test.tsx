import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Confusion, Note } from "@hifth/core";
import { LangProvider } from "../i18n";
import { LANG_STORAGE_KEY } from "../lang";
import { MyTeachers } from "./MyTeachers";

/* Everyone and every word here is made up. */
const V = (s: string) => `quran/hafs-kfqc/${s}`;
const AT = 1_790_000_000_000;
const note = (over: Partial<Note>): Note => ({ id: "n-1", key: V("2:30"), page: 6, word: 4, x: 1, y: 2, onHarakah: false, kind: "correction", text: "", createdAt: AT, updatedAt: AT, ...over });
const NOTES = [note({ what: "word", text: "I rush here." }), note({ id: "n-2", key: V("2:31") })];
const JUMPS: Confusion[] = [{ id: "j-1", from: { key: V("2:58") }, to: { key: V("7:161") }, kind: "slip", times: [{ at: AT, device: "ipad" }], state: "sometimes", createdAt: AT, updatedAt: AT }];

type Row = { join: string; name: string; stated: string; asked_at: number; accepted_at: number | null; sent_at: number | null; has: object | null };
let site: { teachers: Row[]; sent: { name: string; body: unknown }[]; refuse: Record<string, number> };
beforeEach(() => {
  localStorage.setItem(LANG_STORAGE_KEY, "en");
  site = { teachers: [{ join: "j-aa", name: "Made-up Teacher", stated: "Teaches at a made-up school.", asked_at: 1, accepted_at: 2, sent_at: null, has: null }], sent: [], refuse: {} };
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: { body?: string }) => {
    const name = url.split("/api/")[1]!;
    const status = site.refuse[name];
    if (status) return new Response("{}", { status });
    if (init?.body) site.sent.push({ name, body: JSON.parse(init.body) });
    if (name === "share") Object.assign(site.teachers[0]!, { sent_at: AT / 1000, has: { mistakes: 2, jumps: 1, notes: 0 } });
    if (name === "stop-sharing") Object.assign(site.teachers[0]!, { sent_at: null, has: null });
    if (name === "student-leave") site.teachers = [];
    return new Response(JSON.stringify(name === "my-teachers" ? { teachers: site.teachers } : name === "my-questions" ? { questions: [] } : name === "look-up-code" ? { name: "Another Teacher", stated: "Teaches." } : {}), { status: 200 });
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});
const open = async (notes = NOTES, jumps = JUMPS) => {
  render(<LangProvider><MyTeachers notes={notes} jumps={jumps} /></LangProvider>);
  return screen.findByRole("region", { name: "My teachers" });
};
const press = async (name: string | RegExp) => {
  // A button is off while the press before it is still on its way.
  await waitFor(() => expect((screen.getByRole("button", { name }) as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(screen.getByRole("button", { name }));
};

test("opening the section, and pressing Send my mistakes, sends nothing yet", async () => {
  await open();
  await press("Send my mistakes");
  expect(screen.getByText(/This goes to Made-up Teacher: 2 mistakes and 1 pair of verses you mix up/)).toBeTruthy();
  expect(screen.getByText("When you read is never sent.")).toBeTruthy();
  expect(site.sent).toEqual([]);
});

test("the Send button that names the teacher sends the copy, with no time, device or note in it", async () => {
  await open();
  await press("Send my mistakes");
  await press("Send to Made-up Teacher");
  await screen.findByText("Sent to Made-up Teacher.");
  expect(site.sent).toEqual([{ name: "share", body: { join: "j-aa", notes: false, copy: { mistakes: [{ verse: V("2:30"), word: 4, what: "word" }, { verse: V("2:31"), word: 4, what: "word" }], jumps: [{ from: V("2:58"), to: V("7:161"), times: 1 }] } } }]);
  expect(JSON.stringify(site.sent)).not.toMatch(/17900|ipad|rush/);
  expect(screen.getByText(/^They have 2 mistakes and 1 pair of verses you mix up, sent on/)).toBeTruthy();
});

test("the reader can read every line first, and a note shows there only once it is ticked", async () => {
  await open();
  await press("Send my mistakes");
  const lines = screen.getByText("See exactly what goes").closest("details")!;
  expect(within(lines).getAllByRole("listitem", { hidden: true })).toHaveLength(3);
  expect(lines.textContent).not.toContain("I rush here.");
  expect(lines.textContent).toContain("the exact word");
  expect(lines.textContent).toMatch(/From .* to .*, 1 time/);
  fireEvent.click(screen.getByRole("checkbox"));
  await waitFor(() => expect(lines.textContent).toContain("I rush here."));
  await press("Send to Made-up Teacher");
  await waitFor(() => expect(JSON.stringify(site.sent)).toContain("I rush here."));
  // The tick is for this one time.
  await press("Send again");
  expect((screen.getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
});

test("taking it back leaves the teacher with nothing, and says so", async () => {
  Object.assign(site.teachers[0]!, { sent_at: 1, has: { mistakes: 2, jumps: 0, notes: 1 } });
  await open();
  expect(await screen.findByText(/1 of your notes is with them/)).toBeTruthy();
  await press("Take it back");
  await screen.findByText("They can't see anything of yours.");
  expect(site.sent.map((s) => s.name)).toEqual(["stop-sharing"]);
});

test("leaving asks once more", async () => {
  await open();
  await press("Leave this teacher");
  expect(site.sent).toEqual([]);
  await press("Yes, leave");
  await screen.findByText("You have no teacher here yet.");
});

test("a code shows whose it is before anyone is joined, and only the code is sent", async () => {
  await open();
  await press("Add a teacher");
  fireEvent.input(screen.getByLabelText("Your teacher's code"), { target: { value: "abcd2345" } });
  await press("Look up the code");
  await screen.findByText("This code belongs to Another Teacher.");
  expect(site.sent).toEqual([{ name: "look-up-code", body: { code: "abcd2345" } }]);
  // What joining sends is said before the press.
  expect(screen.getByText(/Another Teacher sees your name and that you asked/)).toBeTruthy();
  await press("Ask to join");
  await screen.findByText(/You asked to join/);
  expect(site.sent[1]).toEqual({ name: "join", body: { code: "abcd2345" } });
});

test("a teacher who has not accepted can't be sent anything", async () => {
  site.teachers[0]!.accepted_at = null;
  await open();
  await screen.findByText(/Waiting for them to accept/);
  expect(screen.queryByRole("button", { name: "Send my mistakes" })).toBeNull();
});

test("each refusal is said in words, and what was typed stays", async () => {
  site.refuse = { "look-up-code": 404 };
  await open();
  await press("Add a teacher");
  const box = screen.getByLabelText("Your teacher's code") as HTMLInputElement;
  fireEvent.input(box, { target: { value: "nope" } });
  await press("Look up the code");
  await screen.findByText(/No registered teacher has that code/);
  expect(box.value).toBe("nope");
});

test("a send that arrived is never called a failure because the list could not be read again", async () => {
  await open();
  await press("Send my mistakes");
  site.refuse = { "my-teachers": 500 };
  await press("Send to Made-up Teacher");
  await screen.findByText(/^Sent to Made-up Teacher\. Close this panel/);
  expect(screen.queryByText(/Nothing was/)).toBeNull();
});

test("a teacher who ended it on their side leaves the list, and the reader is told", async () => {
  Object.assign(site.teachers[0]!, { sent_at: 1, has: { mistakes: 2, jumps: 0, notes: 0 } });
  await open();
  await screen.findByRole("button", { name: "Take it back" });
  site.refuse = { "stop-sharing": 404 };
  site.teachers = [];
  await press("Take it back");
  await screen.findByText(/This has ended/);
  expect(screen.queryByText("Made-up Teacher")).toBeNull();
});

test("a copy too big for the site is not sent, and leaving the notes out makes it fit", async () => {
  await open(Array.from({ length: 1200 }, (_, i) => note({ id: `n-${i}`, text: "ب".repeat(500) })));
  await press("Send my mistakes");
  const go = () => screen.getByRole("button", { name: "Send to Made-up Teacher" }) as HTMLButtonElement;
  fireEvent.click(screen.getByRole("checkbox"));
  await screen.findByText(/too much to send at once/);
  expect(go().disabled).toBe(true);
  fireEvent.click(screen.getByRole("checkbox"));
  await waitFor(() => expect(go().disabled).toBe(false));
});

test("with nothing marked there is nothing to send", async () => {
  await open([], []);
  await press("Send my mistakes");
  expect(screen.getByText(/You have marked no mistakes yet/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: /^Send to/ })).toBeNull();
});
