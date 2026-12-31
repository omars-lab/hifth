import { afterEach, describe, expect, it } from "vitest";
import { render } from "@testing-library/preact";
import { LookalikeSections } from "./LookalikeSections";
import { rememberLookalikeSign } from "../lookalike-sign";

// The owner picked two rings for the look-alike button on 2026-12-29
// (waiting-list row D37). The drawer's look-alike sections head with the same
// sign, so the button and what it opens read as one thing.
describe("the look-alike sections' heading sign", () => {
  afterEach(() => localStorage.clear());

  const sections = () =>
    render(<LookalikeSections chips={[]} fromKey="2:48" canHop={() => true} onHop={() => {}} onClose={() => {}} />);

  it("wears two rings when nobody chose", () => {
    const { container } = sections();
    const head = container.querySelector("header")!;
    expect(head.querySelector('svg[data-sign="rings"]')).not.toBeNull();
    expect(head.textContent).not.toContain("≈");
  });

  it("follows the reader's choice, ≈ included", () => {
    rememberLookalikeSign("today");
    const { container } = sections();
    expect(container.querySelector("header [data-sign]")?.textContent).toBe("≈");
  });
});
