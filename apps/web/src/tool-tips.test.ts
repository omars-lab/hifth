import { afterEach, expect, it, vi } from "vitest";
import { forgetTips, markTipTold, tipTold } from "./tool-tips";

afterEach(() => {
  vi.restoreAllMocks();
  forgetTips();
});

it("a tool's tip is told once, each tool on its own, until asked for again", () => {
  expect(tipTold("select")).toBe(false);
  markTipTold("select");
  markTipTold("crop");
  expect(tipTold("select")).toBe(true);
  expect(tipTold("crop")).toBe(true);
  expect(tipTold("note")).toBe(false);
  forgetTips();
  expect(tipTold("select")).toBe(false);
});

it("is still told only once where nothing can be kept", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("private mode");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("private mode");
  });
  markTipTold("select");
  expect(tipTold("select")).toBe(true);
});
