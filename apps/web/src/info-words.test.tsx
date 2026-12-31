import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import type { Lang } from "./lang";
import type * as Catalogs from "./messages/info/catalogs.gen";

/*
 * The panel's words load with it. The unit tests' setup has them all ready, so
 * here the modules are made fresh, with loaders this file lets go by hand.
 */
const release: Partial<Record<Lang, () => void>> = {};

async function fresh() {
  vi.resetModules();
  const real = await vi.importActual<typeof Catalogs>("./messages/info/catalogs.gen");
  const held = (id: Lang) => () => new Promise((done) => { release[id] = () => void real.CATALOG_LOADERS[id]().then(done); });
  vi.doMock("./messages/info/catalogs.gen", () => ({ CATALOG_LOADERS: { ar: held("ar"), en: held("en") } }));
  const { loadStrings, LangProvider } = await import("./i18n");
  await Promise.all([loadStrings("ar"), loadStrings("en")]);
  return { LangProvider, Colophon: (await import("./components/Colophon")).Colophon, ReportProblem: (await import("./components/ReportProblem")).ReportProblem };
}

beforeEach(() => localStorage.setItem("hifth.lang.v1", "en"));
afterEach(() => { cleanup(); vi.doUnmock("./messages/info/catalogs.gen"); vi.resetModules(); localStorage.clear(); });

it("goes on in the old language until the new one's words are here, and is never blank", async () => {
  const { LangProvider, Colophon } = await fresh();
  render(<LangProvider><Colophon open onClose={() => {}} fisheye onToggleFisheye={() => {}} /></LangProvider>);
  expect(screen.queryByRole("dialog"), "drawn before its words came").toBeNull();
  release.en!();
  const panel = await screen.findByRole("dialog");
  const was = panel.getAttribute("aria-label") ?? panel.getAttribute("aria-labelledby");
  const arabic = screen.getByRole("radio", { name: /العربية|Arabic/ });
  fireEvent.click(arabic);
  expect(screen.getByRole("dialog"), "the panel was taken away and drawn again").toBe(panel);
  expect(was).toBeTruthy();
  expect(screen.getByText(/This changes the buttons and menus only/)).toBeInTheDocument();
  await vi.waitFor(() => expect(release.ar).toBeTypeOf("function"));
  release.ar!();
  await vi.waitFor(() => expect(screen.queryByText(/This changes the buttons and menus only/)).toBeNull());
  expect(screen.getByRole("dialog")).toBe(panel);
});

it("lets a stopped page offer its report though the panel was never opened", async () => {
  const { LangProvider, ReportProblem } = await fresh();
  render(<LangProvider><ReportProblem /></LangProvider>);
  expect(screen.queryByRole("button")).toBeNull();
  await vi.waitFor(() => expect(release.en).toBeTypeOf("function"));
  release.en!();
  expect(await screen.findByRole("button")).toBeInTheDocument();
});
