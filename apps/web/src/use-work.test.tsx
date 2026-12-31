import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, renderHook } from "@testing-library/preact";

const recordLook = vi.hoisted(() => vi.fn(() => Promise.resolve()));
vi.mock("./revision-store", () => ({ recordLook }));
import { useWork } from "./use-work";

const stay = (first: string | null) =>
  renderHook(({ key, page }: { key: string | null; page: number }) => useWork("review", key, page, 1000), { initialProps: { key: first, page: 7 } });

describe("noting a page or verse the reader stayed with", () => {
  beforeEach(() => { vi.useFakeTimers(); recordLook.mockClear(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

  it("writes it once, after the stay", () => {
    const h = stay("a");
    vi.advanceTimersByTime(999);
    expect(recordLook).not.toHaveBeenCalled();
    vi.advanceTimersByTime(5000);
    h.rerender({ key: "a", page: 7 });
    vi.advanceTimersByTime(5000);
    expect(recordLook.mock.calls).toEqual([[{ key: "a", page: 7, kind: "review" }]]);
  });

  it("writes nothing for pages leafed past, or with nothing in hand", () => {
    const h = stay("a");
    for (let page = 8; page < 12; page++) { vi.advanceTimersByTime(900); h.rerender({ key: "a", page }); }
    h.rerender({ key: null, page: 12 });
    vi.advanceTimersByTime(5000);
    expect(recordLook).not.toHaveBeenCalled();
  });

  it("waits while a panel covers the page, and not for the note's own drawer", () => {
    const panel = document.body.appendChild(document.createElement("div"));
    panel.setAttribute("aria-modal", "true");
    stay("a");
    vi.advanceTimersByTime(5000);
    expect(recordLook, "time under a panel was counted").not.toHaveBeenCalled();
    panel.setAttribute("data-panel", "commentary"); // the note's drawer on a phone, modal too
    vi.advanceTimersByTime(1000);
    expect(recordLook).toHaveBeenCalledTimes(1);
    panel.remove();
  });

  it("counts only the time the app is in sight, and goes on when it comes back", () => {
    let seen: DocumentVisibilityState = "visible";
    vi.spyOn(document, "visibilityState", "get").mockImplementation(() => seen);
    const show = (next: DocumentVisibilityState) => { seen = next; document.dispatchEvent(new Event("visibilitychange")); };
    stay("a");
    vi.advanceTimersByTime(700);
    show("hidden");
    vi.advanceTimersByTime(5000);
    expect(recordLook, "time out of sight was counted").not.toHaveBeenCalled();
    show("visible");
    vi.advanceTimersByTime(299);
    expect(recordLook).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(recordLook).toHaveBeenCalledTimes(1);
    show("hidden");
    show("visible");
    vi.advanceTimersByTime(5000);
    expect(recordLook, "one stay was written twice").toHaveBeenCalledTimes(1);
  });
});
