import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// The page slider keeps the browser's own handle for the keyboard and for
// screen readers, turned see-through, and draws its round knob over it. In the
// iPad app on 2026-12-23 (simulator, iPadOS 26.5) a pale square with a soft
// shadow sat behind the knob: iOS gives a slider's handle a shadow of its own,
// and a see-through square still casts it. The square shows only in iOS's own
// browser engine, so it was found and checked by picture; this holds the style
// rule that removes it, read off disk as the media-query test does. It is a
// guard on the rule, not on the pixels.
function rule(css: string, selector: string): string {
  const at = css.indexOf(`${selector} {`);
  if (at === -1) return "";
  return css.slice(at, css.indexOf("}", at));
}

describe("PageSlider styles", () => {
  const css = readFileSync(resolve(process.cwd(), "src/components/PageSlider.module.css"), "utf8");

  it("leaves the browser's own handle nothing to paint: no fill, no border, no shadow", () => {
    for (const selector of [".range::-webkit-slider-thumb", ".range::-moz-range-thumb"]) {
      const body = rule(css, selector);
      expect(body, selector).toContain("background: transparent;");
      expect(body, selector).toContain("border: none;");
      expect(body, selector).toContain("box-shadow: none;");
    }
  });
});
