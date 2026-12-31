import { fireEvent, render, screen, within } from "@testing-library/preact";
import { afterEach, describe, expect, it } from "vitest";
import { DIACRITICS } from "@hifth/core";
import { Colophon } from "./components/Colophon";
import { LangProvider, stringsFor, useT } from "./i18n";
import { loadInfoWords } from "./info-words";
import { LANG_STORAGE_KEY, LOCALES, detectLang, dirOf } from "./lang";
import { LOCALE_IDS } from "./messages/locales.gen";
import { loadRecordWords } from "./record-words";
import { SCOPE_LOOKS } from "./scope-look";
import arCatalog from "./messages/ar.json";

/** Arabic and English by name: the start-up words and, over them, the info panel's own. */
const AR = await loadInfoWords("ar");
const EN = await loadInfoWords("en");

/** Any Arabic letter — the range that must not appear in an English string. */
const ARABIC = /[؀-ۿ]/;

/** Arabic-Indic digits ٠-٩. */
const ARABIC_DIGITS = /[٠-٩]/;

/**
 * Walk a bundle and yield `[path, string]` for every string it can produce,
 * calling functions with stand-in arguments. The point is coverage without a
 * hand-maintained list: a key added to `Strings` is visited the day it exists,
 * which is the only way "no Arabic left in the English sheet" can stay true.
 *
 * Function arity decides the arguments, and the stand-ins are deliberately
 * Latin — an Arabic argument would be echoed back and read as a failure of the
 * bundle rather than of the caller.
 */
function* strings(node: unknown, path = ""): Generator<[string, string]> {
  if (typeof node === "string") {
    yield [path, node];
    return;
  }
  if (typeof node === "function") {
    const args = Array.from({ length: node.length }, (_, i) =>
      // `origin` is the one union-typed parameter in the interface; everything
      // else takes a number or a string and is happy with either stand-in.
      i === 0 && /^arrived/.test(path) ? "jump" : i === 0 ? 7 : "X",
    );
    try {
      yield* strings((node as (...a: unknown[]) => unknown)(...args), path);
    } catch {
      // A formatter that rejects the stand-ins (a key parser, say) has nothing
      // to say about copy — `format.test` covers those on real input.
    }
    return;
  }
  if (Array.isArray(node)) {
    for (const [i, v] of node.entries()) yield* strings(v, `${path}[${i}]`);
    return;
  }
  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) yield* strings(v, path ? `${path}.${k}` : k);
  }
}

describe("the bundles", () => {
  it("builds a bundle for every locale that has a catalog", () => {
    // Driven by `LOCALE_IDS`, which the message compiler derives from the files
    // in `messages/` — so a language added tomorrow is covered by every test in
    // this block the moment its catalog lands, without anyone remembering to
    // widen a list here.
    expect(LOCALE_IDS.length).toBeGreaterThan(1);
    for (const id of LOCALE_IDS) expect(stringsFor(id)).toBeDefined();
  });

  it("hands every plain message across in its own language, not another's", async () => {
    // The bundle takes the catalog's messages as they are and adapts only a few.
    // Each language's plain sentences must be its own catalog's, word for word.
    const { default: enMessages } = await import("./messages/en.gen");
    const { default: arMessages } = await import("./messages/ar.gen");
    const { default: enInfo } = await import("./messages/info/info.en.gen");
    const { default: arInfo } = await import("./messages/info/info.ar.gen");
    let checked = 0;
    for (const [bundle, messages] of [[EN, { ...enMessages, ...enInfo }], [AR, { ...arMessages, ...arInfo }]] as const) {
      for (const [k, v] of Object.entries(messages)) {
        const got = (bundle as unknown as Record<string, unknown>)[k];
        if (typeof v !== "string" || typeof got !== "string") continue;
        expect(got, k).toBe(v);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(400);
  });

  it("carries the same keys in every language", async () => {
    // TypeScript already enforces this at build time; asserting it at runtime
    // catches the one case the type cannot see — a bundle built by spreading
    // another, where a key exists but was never given its own value.
    for (const id of LOCALE_IDS) {
      expect(Object.keys(await loadInfoWords(id)).sort()).toEqual(Object.keys(AR).sort());
    }
  });

  it("leaves no Arabic in the English chrome", () => {
    const leaked: string[] = [];
    for (const [path, value] of strings(EN)) {
      // `names` is the surah-name table and `langName` is what Arabic calls
      // itself; both are proper names, and both are Arabic on purpose. The
      // English table is romanised — that is asserted separately, below.
      if (path.startsWith("names") || path === "langName") continue;
      if (ARABIC.test(value)) leaked.push(`${path}: ${value}`);
    }
    expect(leaked).toEqual([]);
  });

  it("romanises the surah names for the English jumper, and only there", () => {
    expect(EN.surahName(2)).toBe("Al-Baqarah");
    expect(AR.surahName(2)).toBe("البقرة");
  });

  it("gives each language the digits it declared", () => {
    expect(AR.num(48)).toBe("٤٨");
    expect(EN.num(48)).toBe("48");
    // Numerals are a property of the locale, not a per-string decision, so the
    // registry and the bundle must agree for every language there is.
    for (const id of LOCALE_IDS) {
      const wantsArabic = LOCALES[id].digits === "arabic";
      expect(ARABIC_DIGITS.test(stringsFor(id).num(48))).toBe(wantsArabic);
    }
  });

  it("writes counts inside aria-labels in the language's own digits", () => {
    // The half that is easy to forget, and the half a screen reader gets wrong
    // when it is missed: the hop rail once said «٣» to the eye and "three" to a
    // screen reader. These two are aria-labels, nothing else.
    expect(AR.chipAria("متشابهات", 3)).toBe("متشابهات، ٣");
    expect(AR.rootsAria(12)).toBe("الجذور، ١٢");
    expect(EN.chipAria("Similar", 3)).toBe("Similar · 3");
  });

  it("spells the page number in each language's own digits, like the printed page", async () => {
    // The printed mus'haf's own foot reads ٧, and so does every other number in
    // the Arabic chrome; a bar that said «صفحة 7» over a page that says ٧ read
    // as two books. The jumper takes either kind of digit, so nothing is lost.
    // (Owner, 2026-10-05.)
    expect(AR.pageN(7)).toBe("صفحة ٧");
    expect(EN.pageN(7)).toBe("Page 7");
    for (const id of LOCALE_IDS) {
      const s = stringsFor(id);
      // Every label that carries a page number, so one left printing the raw
      // number shows up here rather than on a scholar's screen.
      const labels = [
        s.pageN(7),
        s.pageOfTotal(7, 604),
        s.firstPage(7),
        s.lastPage(7),
        s.nearestPageN(7),
        s.hoppedTo("x", 7),
        s.backTo("x", 7),
        s.mapOpen(7),
        (await loadRecordWords(id)).mapWentTo("x", 7),
        s.facingAbsent(7),
        s.arrivedJuz(2, 7),
        s.bmMoved("x", 7),
        s.bmOpen("x", 7),
        s.cropTitle(7),
        s.cropCaption(7),
      ];
      for (const label of labels) expect(label).toContain(s.num(7));
      expect(s.pageOfTotal(7, 604)).toContain(s.num(604));
    }
  });

  it("agrees with the plural rules of the language, not with a ternary", () => {
    // Arabic has six plural categories and `few` is `n % 100 = 3..10`, not
    // `n <= 10`. The hand-written table this replaced used `n <= 10`, so it read
    // «١٠٣ صفحة» where Arabic wants «١٠٣ صفحات» — for 41 of the 603 distances
    // the mus'haf can produce. This is the assertion that fix is real.
    expect(AR.distance(0)).toBe("نفس الصفحة");
    expect(AR.distance(1)).toBe("صفحة واحدة بعد");
    expect(AR.distance(2)).toBe("صفحتان بعد");
    expect(AR.distance(-3)).toBe("٣ صفحات قبل");
    expect(AR.distance(11)).toBe("١١ صفحة بعد");
    expect(AR.distance(103)).toBe("١٠٣ صفحات بعد");
    expect(EN.distance(1)).toBe("1 page later");
    expect(EN.distance(-3)).toBe("3 pages earlier");
  });

  it("labels an ayah from coordinates without needing a canonical key", () => {
    // `ayahLabel` takes `quran/<edition>/2:58` and answers null to anything
    // else — including the bare "2:58" a jumper result is built from. Every
    // call site pairs it with `?? key`, so the null does not crash; it prints
    // the raw string, which in the Arabic UI is Latin digits sitting inside an
    // Arabic row and looks enough like a label to survive review.
    expect(AR.ayahAt(2, 58)).toBe("البقرة، ٢:٥٨");
    expect(EN.ayahAt(2, 58)).toBe("Al-Baqarah · 2:58");
    expect(AR.ayahLabel("2:58")).toBeNull();
  });

  it("keeps the tajweed rule's Arabic name in both languages", () => {
    // A rule name is what a teacher says out loud; the Latin spelling is how it
    // is written down. Both ship in both languages — only the order changes.
    const ar = AR.ruleName("إدغام", "idgham");
    const en = EN.ruleName("إدغام", "idgham");
    expect(ar.primary).toBe("إدغام");
    expect(en.secondary).toBe("إدغام");
    expect(en.primary).toBe("idgham");
  });

  it("names every harakah in the reader's language", () => {
    // The mistake question showed "fatha", "kasra" under each sign with the app
    // in Arabic (seen in the front page's Arabic pictures, 2026-11-12).
    for (const name of DIACRITICS) {
      expect(AR.signName(name), name).toMatch(ARABIC);
      expect(EN.signName(name)).toBe(name);
    }
    expect(AR.signName("not a sign")).toBe("not a sign");
  });
});

describe("LangProvider", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = "";
    document.documentElement.dir = "";
  });

  function Probe(): JSX.Element {
    const { lang, dir, t, setLang } = useT();
    return (
      <div>
        <span data-testid="state">{`${lang} ${dir} ${t.mushaf}`}</span>
        <button type="button" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
          flip
        </button>
      </div>
    );
  }

  it("opens in the device's language, and moves the document with it", () => {
    // jsdom's navigator is en-US, so this is the "reader whose phone is in
    // English" path — the one that must not require finding an Arabic control.
    render(
      <LangProvider>
        <Probe />
      </LangProvider>,
    );
    expect(screen.getByTestId("state")).toHaveTextContent("en ltr Mus'haf");
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
  });

  it("remembers a choice, and the choice outranks the device", () => {
    render(
      <LangProvider>
        <Probe />
      </LangProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "flip" }));
    expect(screen.getByTestId("state")).toHaveTextContent("ar rtl المصحف");
    expect(document.documentElement.dir).toBe("rtl");
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe("ar");
    // Same storage, a fresh read: the stored decision wins over navigator.
    expect(detectLang()).toBe("ar");
  });

  it("reads Arabic outside the provider, so no existing test has to change", () => {
    // The default context is Arabic with an inert setter (see i18n.tsx). Every
    // `*.test.tsx` written before this feature renders components bare and
    // asserts the Arabic wording; that must keep working untouched.
    render(<Probe />);
    expect(screen.getByTestId("state")).toHaveTextContent("ar rtl المصحف");
  });

  it("agrees with dirOf about which way each language runs", () => {
    expect(dirOf("ar")).toBe("rtl");
    expect(dirOf("en")).toBe("ltr");
    // And every locale has *declared* a direction — there is no default, because
    // a locale silently inheriting `ltr` is a mus'haf rendered backwards.
    for (const id of LOCALE_IDS) expect(["rtl", "ltr"]).toContain(dirOf(id));
  });
});

describe("what the English UI must not translate", () => {
  // Every test in here renders the *English* chrome, which is only true while
  // nothing has been stored — and one of them clicks «العربية», which stores.
  // Without this the order of the tests decides what they assert.
  afterEach(() => {
    localStorage.clear();
  });

  it("keeps the licence credits in Arabic, verbatim", () => {
    // `gate:license-copy` binds these rows byte-for-byte to SOURCES.md. An
    // attribution that reads differently depending on the reader is not an
    // attribution anyone actually made — so the English colophon still shows
    // «المتشابهات» and its licence line unchanged.
    render(
      <LangProvider>
        <Colophon open onClose={() => {}} fisheye onToggleFisheye={() => {}} />
      </LangProvider>,
    );
    expect(screen.getByRole("dialog", { name: EN.aboutTitle })).toBeInTheDocument();
    expect(screen.getByText("المتشابهات")).toBeInTheDocument();
    expect(screen.getByText("استعمال حرّ مع ذكر المصدر")).toBeInTheDocument();
  });

  it("offers both languages by name, in their own script", () => {
    render(
      <LangProvider>
        <Colophon open onClose={() => {}} fisheye onToggleFisheye={() => {}} />
      </LangProvider>,
    );
    const arabic = screen.getByRole("radio", { name: EN.langSwitchTo(AR.langName) });
    const english = screen.getByRole("radio", { name: "English" });
    expect(arabic).toHaveTextContent("العربية");
    expect(english).toHaveAttribute("aria-checked", "true");

    // And the switch works from inside the sheet a reader opened to find it.
    fireEvent.click(arabic);
    expect(screen.getByRole("dialog", { name: AR.aboutTitle })).toBeInTheDocument();
  });

  /*
   * `docs/design/i18n.md` §⑨ ④ — the switch used to be a toggle wearing a
   * radiogroup's clothes: two hand-written buttons, and an `I18n.other` that
   * could only mean anything while there were exactly two languages. A third
   * catalog would have rendered two options out of three and labelled both
   * non-current ones with the same language's name — wrong output, from code
   * that still compiled and whose tests still passed.
   *
   * These two assertions are what makes that impossible. They are written over
   * `LOCALE_IDS` rather than over «العربية» and "English" on purpose: the day
   * `ur.json` lands they fail, and they fail saying which language the switch
   * forgot rather than «expected 2 to be 3».
   */
  it("offers every language there is, not merely the one this is not", () => {
    render(
      <LangProvider>
        <Colophon open onClose={() => {}} fisheye onToggleFisheye={() => {}} />
      </LangProvider>,
    );
    // Only the language group: settings carry other choices (how a turn looks,
    // what a card does at the edge), and those buttons are not languages.
    const group = document.querySelector('[role="radiogroup"][aria-labelledby="colophon-lang"]') as HTMLElement;
    const offered = within(group).getAllByRole("radio").map((el) => el.getAttribute("lang"));
    expect(offered).toEqual([...LOCALE_IDS]);
  });

  it.each([...LOCALE_IDS])("names each group of choices in settings apart from the others, in %s", (lang) => {
    // A name that holds another whole is two groups to anything finding one by
    // name: "Turning the page" inside "Turning the page with a card open" sent
    // a check for the first to both. Every group is shown here, so a new one
    // is held to it without this test changing.
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    render(
      <LangProvider>
        <Colophon
          open
          onClose={() => {}}
          fisheye
          onToggleFisheye={() => {}}
          turnStyle="seam"
          onTurnStyle={() => {}}
          verseGestures="a"
          onVerseGestures={() => {}}
          arrowShowing="stays"
          onArrowShowing={() => {}}
          scopeLook={SCOPE_LOOKS[0]!}
          onScopeLook={() => {}}
          penHome="strip"
          onPenHome={() => {}}
          spread
        />
      </LangProvider>,
    );
    const names = screen.getAllByRole("radiogroup").map((el) => {
      const id = el.getAttribute("aria-labelledby");
      return (id ? document.getElementById(id)?.textContent : el.getAttribute("aria-label"))?.trim() ?? "";
    });
    expect(names.length).toBeGreaterThan(5);
    const clashes = names.flatMap((a, i) => names.filter((b, j) => i !== j && b.includes(a)).map((b) => `${a} ⊂ ${b}`));
    expect(clashes).toEqual([]);
    localStorage.removeItem(LANG_STORAGE_KEY);
  });

  it("names each option after itself, in the language doing the offering", () => {
    // The half `other` got wrong at three locales: every non-current button
    // read "switch to <the other one>", which is one language's name on two
    // buttons. Each option now carries its own.
    render(
      <LangProvider>
        <Colophon open onClose={() => {}} fisheye onToggleFisheye={() => {}} />
      </LangProvider>,
    );
    // Asked of whichever language the provider actually opened in, rather than
    // of English by name: the assertion is about the *shape* of the labelling,
    // and it should not start passing for the wrong reason if the default moves.
    const here = detectLang();
    const t = stringsFor(here);
    for (const id of LOCALE_IDS) {
      const live = here === id;
      const name = live ? LOCALES[id].name : t.langSwitchTo(LOCALES[id].name);
      const option = screen.getByRole("radio", { name });
      expect(option).toHaveAttribute("aria-checked", String(live));
    }
  });
});

describe("a note that cannot be narrowed names what is in the way", () => {
  it("names the one verse outside, or counts them and names the first", () => {
    expect(EN.noteOutside("Al-Baqarah · 2:50", 1, "Page 7")).toBe(
      "Al-Baqarah · 2:50 is not in Page 7. Take it out of the note first.",
    );
    expect(EN.noteOutside("Al-Baqarah · 2:50", 3, "Page 7")).toBe(
      "3 verses are not in Page 7, the first is Al-Baqarah · 2:50. Take them out of the note first.",
    );
  });

  it("puts the Arabic word for verse in the form its number takes", () => {
    // One, two, three to ten, and eleven on: each count takes its own form.
    expect(AR.noteOutside("البقرة ٥٠", 1, "صفحة ٧")).toBe("البقرة ٥٠ ليست في صفحة ٧. أخرجها من الملاحظة أولًا.");
    expect(AR.noteOutside("البقرة ٥٠", 2, "صفحة ٧")).toMatch(/^آيتان ليستا في صفحة ٧، أولاهما البقرة ٥٠\./);
    expect(AR.noteOutside("البقرة ٥٠", 3, "صفحة ٧")).toMatch(/^٣ آيات ليست/);
    expect(AR.noteOutside("البقرة ٥٠", 11, "صفحة ٧")).toMatch(/^١١ آية ليست/);
  });
});

describe("counting links", () => {
  // «البقرة، ٠ روابط» read as "zero links" in the plural that only fits three
  // to ten, and English said "1 links" (seen on the phone, 2026-10-05). Arabic
  // counts with a different noun for none, one, two, a few, many and a hundred.
  const COUNTS = [0, 1, 2, 3, 11, 100];

  it("names the links in the right Arabic form for each count", () => {
    expect(COUNTS.map((n) => AR.railSummary("البقرة", n))).toEqual([
      "البقرة، لا روابط",
      "البقرة، رابط واحد",
      "البقرة، رابطان",
      "البقرة، ٣ روابط",
      "البقرة، ١١ رابطًا",
      "البقرة، ١٠٠ رابط",
    ]);
    expect(AR.rangeAria("البقرة ٢:٤٠", 3)).toBe("مقطع محدَّد، البقرة ٢:٤٠، ٣ روابط");
    expect(AR.rangeAria("البقرة ٢:٤٠", 1)).toBe("مقطع محدَّد، البقرة ٢:٤٠، رابط واحد");
  });

  it("says one link, not one links, in English", () => {
    expect(COUNTS.map((n) => EN.railSummary("Al-Baqarah", n))).toEqual([
      "Al-Baqarah · 0 links",
      "Al-Baqarah · 1 link",
      "Al-Baqarah · 2 links",
      "Al-Baqarah · 3 links",
      "Al-Baqarah · 11 links",
      "Al-Baqarah · 100 links",
    ]);
    expect(EN.rangeAria("Al-Baqarah 2:40", 1)).toBe("Highlighted passage · Al-Baqarah 2:40 · 1 link");
  });
});

describe("separators", () => {
  it("never separates with the middle dot in Arabic, because it reads as a zero", () => {
    // «الأعراف · ٧:٢٠٥»: the dot and the ٠ inside ٢٠٥ are the same small mark,
    // so the separator could read as a digit (seen at full size, 2026-10-05).
    // Arabic separates with its own comma «،», which no digit resembles.
    const dotted = Object.entries(arCatalog as Record<string, string>)
      .filter(([, text]) => text.includes("·"))
      .map(([key]) => key);
    expect(dotted).toEqual([]);
    expect(stringsFor("ar").sep).toBe("، ");
    expect(stringsFor("en").sep).toBe(" · ");
  });
});
