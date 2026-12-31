import { act, renderHook } from "@testing-library/preact";
import { afterEach, expect, it, vi } from "vitest";
import { keptChoice } from "./kept-choice";

const KEY = "test.kept-choice";
const [saved, remember, use] = keptChoice<"a" | "b">(KEY, ["a", "b"], "a");

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.removeItem(KEY);
});

it("gives the default until a choice is made, and for anything it does not know", () => {
  expect(saved()).toBe("a");
  remember("b");
  expect(saved()).toBe("b");
  localStorage.setItem(KEY, "c");
  expect(saved()).toBe("a");
});

it("tells whoever follows it, even where nothing can be kept", () => {
  const { result, unmount } = renderHook(() => use());
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("private mode");
  });
  act(() => remember("b"));
  expect(result.current).toBe("b");
  unmount();
  expect(() => remember("a")).not.toThrow();
});
