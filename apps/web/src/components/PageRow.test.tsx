import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/preact";
import { PageRow } from "./PageRow";

// The row of page icons along the bottom (docs/design/app-pages.md ①). In the
// iPad simulator on 2026-12-23 the settings icon was a text character, which
// iOS draws as a colour emoji beside the line-drawn mus'haf. An icon a reader
// sees is drawn in the row's own colour, so it follows the theme and the
// "this page is showing" tint. Seen failing first: the settings icon held no drawing.
afterEach(cleanup);

describe("PageRow", () => {
  it("draws each page's icon as a line drawing in the row's own colour, never a text character", () => {
    const { container } = render(<PageRow page="mushaf" onPage={() => {}} />);
    const icons = [...container.querySelectorAll("[data-app-page]")];
    expect(icons.map((icon) => icon.getAttribute("data-app-page"))).toEqual(["mushaf", "settings"]);
    for (const icon of icons) {
      const glyph = icon.querySelector("[aria-hidden='true']")!;
      const drawing = glyph.querySelector("svg");
      expect(drawing, `${icon.getAttribute("data-app-page")} has a drawing`).not.toBeNull();
      expect(drawing!.getAttribute("stroke")).toBe("currentColor");
      // Nothing but the drawing: no character for the system to swap for an emoji.
      expect(glyph.textContent).toBe("");
    }
  });

  it("names each icon in words, and marks the page that is showing", () => {
    const { container } = render(<PageRow page="settings" onPage={() => {}} />);
    const icons = [...container.querySelectorAll("[data-app-page]")];
    for (const icon of icons) expect(icon.textContent!.trim().length).toBeGreaterThan(0);
    expect(container.querySelector("[aria-current='page']")!.getAttribute("data-app-page")).toBe("settings");
  });
});
