import { describe, expect, it } from "vitest";
import { firstPage } from "./first-page";

describe("the page the app opens on", () => {
  it("is a page link's own page", () => {
    expect(firstPage("#/hafs-kfqc/p19", 7)).toBe(19);
  });

  it("is the usual page for a bare address", () => {
    expect(firstPage("", 7)).toBe(7);
    expect(firstPage("#/", 7)).toBe(7);
  });

  it("is the usual page for a verse link, whose page is not known yet", () => {
    expect(firstPage("#/hafs-kfqc/2:58", 7)).toBe(7);
  });

  it("is the usual page for a page past the end", () => {
    expect(firstPage("#/hafs-kfqc/p9999", 7)).toBe(7);
  });
});
