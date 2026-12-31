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

  it("writes nothing while the app is out of sight", () => {
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    stay("a");
    vi.advanceTimersByTime(5000);
    expect(recordLook).not.toHaveBeenCalled();
  });
});
