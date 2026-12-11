import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/preact";
import type { Edge, RootFamily, RootHop } from "@hifth/core";
import { RootLens, RootLensTrigger } from "./RootLens";

const hop = (
  surah: number,
  ayah: number,
  dPage: number,
  extra: Partial<RootHop> = {},
): RootHop => ({
  key: `quran/hafs-kfqc/${surah}:${ayah}`,
  surah,
  ayah,
  page: 7 + dPage,
  dPage,
  dSurah: surah - 2,
  sameJuz: dPage === 0,
  count: 1,
  lemmas: [],
  ...extra,
});

/** ن ع م: one same-page occurrence. ذ ك ر: two lemmas across three pages. */
const FAMILIES: RootFamily[] = [
  {
    root: "ن ع م",
    here: 1,
    ayahs: 2,
    words: 2,
    hops: [hop(2, 47, 0)],
    truncated: false,
    lemmas: [],
  },
  {
    root: "ذ ك ر",
    here: 1,
    ayahs: 3,
    words: 6,
    hops: [
      hop(2, 122, 12, { lemmas: ["ذَكَرَ"] }),
      hop(14, 5, -3, { lemmas: ["ذِكْر"] }),
    ],
    truncated: true,
    lemmas: [
      { lemma: "ذَكَرَ", hops: [hop(2, 122, 12, { lemmas: ["ذَكَرَ"] })] },
      { lemma: "ذِكْر", hops: [hop(14, 5, -3, { lemmas: ["ذِكْر"] })] },
    ],
  },
];

const noop = () => {};
const always = () => true;

/** The curated (hand-verified) shared-root edges the rail's ⬡ chip used to hold. */
const CURATED: Edge[] = [
  {
    type: "shared-root",
    to: "quran/hafs-kfqc/3:7",
    page: 50,
    root: "ذ ك ر",
    note: "جذر مشترك، محقّق",
    dir: { dSurah: 1, dPage: 43, sameJuz: false },
  },
  {
    type: "shared-root",
    to: "quran/hafs-kfqc/7:140",
    page: 167,
    dir: { dSurah: 5, dPage: 160, sameJuz: false },
  },
];

describe("RootLens", () => {
  it("renders nothing when closed", () => {
    const { container } = render(
      <RootLens families={null} canHop={always} onHop={noop} onClose={noop} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  // At the foot of the screen it is a short band over a live page, as the note
  // is: no veil, so not modal (an upright iPad dimmed the page, 2026-10-09).
  it("is a dialog at the foot that takes focus on open and leaves the page live", () => {
    const { container } = render(<RootLens families={FAMILIES} canHop={always} onHop={noop} onClose={noop} />);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "false");
    expect(dialog).toHaveAttribute("data-band");
    expect(container.querySelector('[aria-hidden="true"][class*="scrim"]')).toBeNull();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("lists the families in the order given and opens the nearest one", () => {
    render(<RootLens families={FAMILIES} canHop={always} onHop={noop} onClose={noop} />);
    const heads = screen.getAllByRole("button", { expanded: false });
    expect(screen.getByText("ن ع م")).toBeInTheDocument();
    // The first (nearest) family is expanded; the other one is not.
    expect(heads.map((h) => h.textContent)).toEqual([expect.stringContaining("ذ ك ر")]);
    expect(screen.getByText("نفس الصفحة")).toBeInTheDocument();
  });

  // A full run of the checks (2026-10-10): each root's list arrives on its own,
  // nearest page first is not the order they land in, and the open group kept
  // jumping to whichever was nearest so far, so the row under a reader's thumb
  // vanished. The list opens one group, once, when it has them all; after that
  // only the reader changes it.
  describe("the open group while the list is still filling", () => {
    const [NEAR, FAR] = FAMILIES as [RootFamily, RootFamily];
    const openHeads = () =>
      screen.queryAllByRole("button", { expanded: true }).map((h) => h.textContent ?? "");

    it("opens nothing by itself until every root has arrived, then the nearest", () => {
      const { rerender } = render(
        <RootLens families={[FAR]} loading canHop={always} onHop={noop} onClose={noop} />,
      );
      expect(openHeads()).toEqual([]);
      rerender(<RootLens families={[NEAR, FAR]} canHop={always} onHop={noop} onClose={noop} />);
      expect(openHeads()).toEqual([expect.stringContaining("ن ع م")]);
    });

    it("keeps the open group when a nearer one arrives after it", () => {
      const { rerender } = render(
        <RootLens families={[FAR]} canHop={always} onHop={noop} onClose={noop} />,
      );
      expect(openHeads()).toEqual([expect.stringContaining("ذ ك ر")]);
      rerender(<RootLens families={[NEAR, FAR]} canHop={always} onHop={noop} onClose={noop} />);
      expect(openHeads()).toEqual([expect.stringContaining("ذ ك ر")]);
    });

    it("does not re-open a group the reader shut", () => {
      const { rerender } = render(
        <RootLens families={[FAR]} canHop={always} onHop={noop} onClose={noop} />,
      );
      fireEvent.click(screen.getByRole("button", { expanded: true }));
      expect(openHeads()).toEqual([]);
      rerender(<RootLens families={[NEAR, FAR]} canHop={always} onHop={noop} onClose={noop} />);
      expect(openHeads()).toEqual([]);
    });

    it("keeps the group the reader opened while the list was filling", () => {
      const { rerender } = render(
        <RootLens families={[FAR]} loading canHop={always} onHop={noop} onClose={noop} />,
      );
      fireEvent.click(screen.getByRole("button", { expanded: false }));
      rerender(<RootLens families={[NEAR, FAR]} canHop={always} onHop={noop} onClose={noop} />);
      expect(openHeads()).toEqual([expect.stringContaining("ذ ك ر")]);
    });

    it("opens the nearest again on the next opening", () => {
      const { rerender } = render(
        <RootLens families={[FAR]} canHop={always} onHop={noop} onClose={noop} />,
      );
      rerender(<RootLens families={null} canHop={always} onHop={noop} onClose={noop} />);
      rerender(<RootLens families={[NEAR, FAR]} canHop={always} onHop={noop} onClose={noop} />);
      expect(openHeads()).toEqual([expect.stringContaining("ن ع م")]);
    });
  });

  it("says page distance the way a hafiz does, in both directions", () => {
    render(<RootLens families={FAMILIES} canHop={always} onHop={noop} onClose={noop} />);
    fireEvent.click(screen.getByRole("button", { expanded: false }));
    expect(screen.getByText("١٢ صفحة بعد")).toBeInTheDocument();
    expect(screen.getByText("٣ صفحات قبل")).toBeInTheDocument();
  });

  it("sub-groups by lemma and flags a truncated family", () => {
    render(<RootLens families={FAMILIES} canHop={always} onHop={noop} onClose={noop} />);
    fireEvent.click(screen.getByRole("button", { expanded: false }));
    expect(screen.getByRole("heading", { name: "ذَكَرَ" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "ذِكْر" })).toBeInTheDocument();
    expect(screen.getByText(/أقرب ٢ مواضع فقط/)).toBeInTheDocument();
  });

  it("hops to an occurrence, and disables one whose page is not vendored", () => {
    const onHop = vi.fn();
    render(
      <RootLens
        families={FAMILIES}
        canHop={(key) => key !== "quran/hafs-kfqc/14:5"}
        onHop={onHop}
        onClose={noop}
      />,
    );
    fireEvent.click(screen.getByLabelText(/انتقل إلى البقرة، ٢:٤٧/));
    expect(onHop).toHaveBeenCalledWith(expect.objectContaining({ key: "quran/hafs-kfqc/2:47" }));

    fireEvent.click(screen.getByRole("button", { expanded: false }));
    expect(screen.getByLabelText(/انتقل إلى إبراهيم، ١٤:٥/)).toBeDisabled();
    expect(screen.getByText(/غير متوفّرة بعد/)).toBeInTheDocument();
  });

  it("closes on Escape and on the close button", () => {
    const onClose = vi.fn();
    render(<RootLens families={FAMILIES} canHop={always} onHop={noop} onClose={onClose} />);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    fireEvent.click(screen.getByLabelText("إغلاق"));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("credits the corpus and links to it (required by its terms of use)", () => {
    render(<RootLens families={FAMILIES} canHop={always} onHop={noop} onClose={noop} />);
    expect(screen.getByRole("link", { name: "Quranic Arabic Corpus" })).toHaveAttribute(
      "href",
      "http://corpus.quran.com",
    );
  });

  it("credits the open sources instead when it shows our own draft roots", () => {
    render(<RootLens families={FAMILIES} draft canHop={always} onHop={noop} onClose={noop} />);
    expect(screen.queryByRole("link", { name: "Quranic Arabic Corpus" })).toBeNull();
    expect(screen.queryByText(/Kais Dukes/)).toBeNull();
    expect(screen.getByText(/MASAQ/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "quran-root-validator" })).toHaveAttribute(
      "href",
      "https://github.com/omars-lab/quran-root-validator",
    );
  });

  it("says so when the ayah has no known roots, and waits quietly while loading", () => {
    const { rerender } = render(
      <RootLens families={[]} loading canHop={always} onHop={noop} onClose={noop} />,
    );
    expect(screen.getByText("…")).toBeInTheDocument();
    rerender(<RootLens families={[]} canHop={always} onHop={noop} onClose={noop} />);
    expect(screen.getByText("لا جذور معروفة لهذه الآية")).toBeInTheDocument();
  });

  // Loop 6a — the ⬡ merge: the rail's curated shared-root chip moved in here.
  it("pins the curated edges above the corpus families, marked hand-verified", () => {
    const onHopEdge = vi.fn();
    render(
      <RootLens
        families={FAMILIES}
        curated={CURATED}
        canHop={(key) => key !== "quran/hafs-kfqc/7:140"}
        onHop={noop}
        onHopEdge={onHopEdge}
        onClose={noop}
      />,
    );
    expect(screen.getByText("محقّقة يدويًا")).toBeInTheDocument();
    // Curated first: a hand-verified pair outranks a corpus match.
    const rows = screen.getAllByLabelText(/انتقل إلى/);
    expect(rows[0]).toHaveAccessibleName(/آل عمران، ٣:٧/);
    fireEvent.click(rows[0]!);
    expect(onHopEdge).toHaveBeenCalledWith(
      expect.objectContaining({ to: "quran/hafs-kfqc/3:7" }),
    );
    // And an un-vendored curated target is surfaced, disabled — same rule.
    expect(screen.getByLabelText(/انتقل إلى الأعراف، ٧:١٤٠/)).toBeDisabled();
  });

  it("is not empty when the corpus knows no roots but a curated edge exists", () => {
    render(
      <RootLens
        families={[]}
        curated={CURATED}
        canHop={always}
        onHop={noop}
        onHopEdge={noop}
        onClose={noop}
      />,
    );
    expect(screen.queryByText("لا جذور معروفة لهذه الآية")).not.toBeInTheDocument();
    expect(screen.getByText("مختارة")).toBeInTheDocument();
  });
});

describe("RootLensTrigger", () => {
  it("hides itself when the selection carries no roots", () => {
    const { container } = render(
      <RootLensTrigger count={0} open={false} onToggle={noop} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("shows the root count in Arabic-Indic digits and reports its state", () => {
    const onToggle = vi.fn();
    render(<RootLensTrigger count={5} open onToggle={onToggle} />);
    const button = screen.getByRole("button", { name: "الجذور نفسها، ٥" });
    expect(button).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalled();
  });

  it("names the curated edges in its label, and appears for them alone", () => {
    // ⬡ is now the app's only ⬡ (Loop 6a): one glyph, one place, and a label
    // that keeps the two numbers distinguishable instead of conflating them.
    render(<RootLensTrigger count={5} curated={2} open={false} onToggle={noop} />);
    expect(screen.getByRole("button", { name: "الجذور نفسها، ٥، ٢ مختارة" })).toBeInTheDocument();

    // A hand-verified pair on an ayah the corpus has no roots for must still
    // be reachable, so the trigger appears at count 0.
    render(<RootLensTrigger count={0} curated={1} open={false} onToggle={noop} />);
    expect(screen.getByRole("button", { name: "الجذور نفسها، ٠، ١ مختارة" })).toBeInTheDocument();
  });
});
