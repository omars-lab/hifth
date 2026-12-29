import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LangProvider } from "../i18n";
import { LANG_STORAGE_KEY } from "../lang";
import { AskTeacher } from "./AskTeacher";
import { startAgain } from "./questions";
import { TeacherAnswers, TeacherAnswersTrigger } from "./TeacherAnswers";

/* Everyone and every word here is made up. */
const V = (s: string) => `quran/hafs-kfqc/${s}`;
const KEY = "hifth.teacher.questions.v1";
const Q = { id: "q-1", join: "j-1", teacher: "Made-up Teacher", verse: V("2:30"), word: 4, asks: "May I stop here?", answer: null as string | null, seen_at: null as number | null };
let site: { questions: (typeof Q)[]; asked: { name: string; body: unknown }[]; refuse: Record<string, number>; accepted: number | null };
beforeEach(() => {
  localStorage.setItem(LANG_STORAGE_KEY, "en");
  site = { questions: [], asked: [], refuse: {}, accepted: 1 };
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: { body?: string }) => {
    const name = url.split("/api/")[1]!;
    if (site.refuse[name]) return new Response("{}", { status: site.refuse[name] });
    const body = init?.body ? JSON.parse(init.body) : undefined;
    site.asked.push({ name, body });
    if (name === "ask") site.questions = [{ ...Q, ...body }];
    if (name === "take-back-question" || name === "student-block") site.questions = [];
    if (name === "saw-answer") site.questions = site.questions.map((q) => ({ ...q, seen_at: 9 }));
    const answer = name === "my-teachers" ? { teachers: [{ join: "j-1", name: "Made-up Teacher", stated: "Teaches.", accepted_at: site.accepted, sent_at: null, has: null }] } : name === "my-questions" ? { questions: site.questions } : {};
    return new Response(JSON.stringify(answer), { status: 200 });
  }));
  startAgain();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});
const names = () => site.asked.map((a) => a.name);
const press = async (name: string | RegExp) => {
  await waitFor(() => expect((screen.getByRole("button", { name }) as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(screen.getByRole("button", { name }));
};
const hold = (q: Partial<typeof Q>) => {
  site.questions = [{ ...Q, ...q }];
  localStorage.setItem(KEY, JSON.stringify(site.questions));
  startAgain();
};
const asking = (words: string, word: number | null = 4) => render(<LangProvider><AskTeacher verse={V("2:30")} word={word} words={words} /></LangProvider>);

test("the first press sends none of the words; the one that names the teacher sends them with the verse and word", async () => {
  asking(" May I stop here? ");
  await press("Ask my teacher");
  await screen.findByText("This goes to Made-up Teacher: what you wrote, the verse and the word.");
  expect(names()).toEqual(["my-teachers"]);
  await press("Send to Made-up Teacher");
  await screen.findByText(/^Sent to Made-up Teacher/);
  expect(site.asked[1]).toEqual({ name: "ask", body: { join: "j-1", verse: V("2:30"), word: 4, asks: "May I stop here?" } });
});

test("with nothing typed there is nothing to press, and with no teacher it says where to add one", async () => {
  const { unmount } = asking("  ");
  await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
  unmount();
  site.accepted = null;
  asking("Why?");
  await press("Ask my teacher");
  await screen.findByText(/You have no teacher who has accepted yet/);
});

test("a phone number refused by the site is said in words", async () => {
  site.refuse = { ask: 422 };
  asking("Call me");
  await press("Ask my teacher");
  await press(/^Send to/);
  await screen.findByText(/Leave out links, mail addresses and phone numbers/);
});

test("a verse's button shows from what the device holds and asks the site nothing", async () => {
  hold({ answer: "Yes, a light one." });
  render(<LangProvider><TeacherAnswersTrigger verseKey={V("2:30")} onOpen={() => {}} /><TeacherAnswersTrigger verseKey={V("2:31")} onOpen={() => {}} /></LangProvider>);
  await screen.findByRole("button", { name: /A new answer from your teacher/ });
  expect(screen.getAllByRole("button")).toHaveLength(1);
  expect(site.asked).toEqual([]);
});

test("opening the verse's questions looks for an answer, shows it, and it is new only once", async () => {
  hold({});
  site.questions = [{ ...Q, answer: "Yes, a light one." }];
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  await screen.findByText("Yes, a light one.");
  await waitFor(() => expect(names()).toContain("saw-answer"));
  expect(JSON.parse(localStorage.getItem(KEY)!)[0].seen_at).not.toBeNull();
  expect(names().filter((n) => n === "saw-answer")).toHaveLength(1);
});

test("a report says who reads it before it goes, and carries the question it is about", async () => {
  hold({ answer: "Something unkind." });
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  await press("Report or block");
  expect(screen.getByText(/A person at Hifth reads this, with your question and the answer/)).toBeTruthy();
  fireEvent.input(screen.getByRole("textbox"), { target: { value: "This was unkind." } });
  await press("Send the report");
  await screen.findByText(/^Thank you/);
  expect(site.asked.find((a) => a.name === "student-report")!.body).toEqual({ join: "j-1", reason: "This was unkind.", question: "q-1" });
});

test("a press that went through is never called a failure because the questions could not be read again", async () => {
  hold({ answer: "Something unkind." });
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  await waitFor(() => expect(names()).toContain("my-questions"));
  site.refuse = { "my-questions": 500 };
  await press("Report or block");
  await press("Block Made-up Teacher");
  await screen.findByText(/^You blocked Made-up Teacher.*Close this panel/);
  expect(screen.queryByText(/Nothing was/)).toBeNull();
  expect(localStorage.getItem(KEY)).toBeNull();
});

test("a report too long to send says so, and is kept to shorten", async () => {
  hold({ answer: "Something unkind." });
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  await press("Report or block");
  site.refuse = { "student-report": 413 };
  const box = screen.getByRole("textbox") as HTMLTextAreaElement;
  fireEvent.input(box, { target: { value: "Too long." } });
  fireEvent.submit(box.closest("form")!);
  await screen.findByText(/^This is too long to send/);
  expect(box.value).toBe("Too long.");
});

test("blocking with a report typed sends both, and the button says so first", async () => {
  hold({ answer: "Something unkind." });
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  await press("Report or block");
  fireEvent.input(screen.getByRole("textbox"), { target: { value: "This was unkind." } });
  expect(screen.queryByRole("button", { name: "Block Made-up Teacher" })).toBeNull();
  await press("Send the report and block Made-up Teacher");
  await screen.findByText(/^You blocked Made-up Teacher/);
  expect(names().filter((n) => n.startsWith("student-"))).toEqual(["student-report", "student-block"]);
});

test("a refused report never stands between someone and the block", async () => {
  hold({ answer: "Something unkind." });
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  await press("Report or block");
  site.refuse = { "student-report": 413 };
  const box = screen.getByRole("textbox") as HTMLTextAreaElement;
  fireEvent.input(box, { target: { value: "Too long." } });
  await press("Send the report and block Made-up Teacher");
  await screen.findByText(/^This is too long to send.* Made-up Teacher is not blocked yet/);
  expect(box.value).toBe("Too long.");
  await press("Block Made-up Teacher");
  await screen.findByText(/^You blocked Made-up Teacher/);
  expect(names().filter((n) => n.startsWith("student-"))).toEqual(["student-block"]);
});

test("a block that fails after its report says that the report went, and goes on the next press", async () => {
  hold({ answer: "Something unkind." });
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  await press("Report or block");
  site.refuse = { "student-block": 500 };
  fireEvent.input(screen.getByRole("textbox"), { target: { value: "This was unkind." } });
  await press("Send the report and block Made-up Teacher");
  await screen.findByText("Your report was sent, but Made-up Teacher is not blocked yet. Press Block again.");
  site.refuse = {};
  await press("Block Made-up Teacher");
  await screen.findByText(/^You blocked Made-up Teacher/);
  expect(names().filter((n) => n.startsWith("student-"))).toEqual(["student-report", "student-block"]);
});

test("the keyboard stays in the panel when the pressed question goes", async () => {
  hold({});
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  const back = await screen.findByRole("button", { name: "Take this question back" });
  back.focus();
  fireEvent.click(back);
  await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull());
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("dialog")));
});

test("a double press takes a question back once", async () => {
  hold({});
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  const back = await screen.findByRole("button", { name: "Take this question back" });
  fireEvent.click(back);
  fireEvent.click(back);
  await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull());
  expect(names().filter((n) => n === "take-back-question")).toHaveLength(1);
});

test("blocking takes the questions off the device too", async () => {
  hold({ answer: "Something unkind." });
  render(<LangProvider><TeacherAnswers verseKey={V("2:30")} onClose={() => {}} /></LangProvider>);
  await press("Report or block");
  await press("Block Made-up Teacher");
  await screen.findByText(/^You blocked Made-up Teacher/);
  expect(localStorage.getItem(KEY)).toBeNull();
});
