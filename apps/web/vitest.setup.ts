/// <reference types="@testing-library/jest-dom" />
import "@testing-library/jest-dom/vitest";
import { configure } from "@testing-library/preact";
import { loadStrings } from "./src/i18n";
import { loadInfoWords } from "./src/info-words";
import { installInputTiming } from "./src/input-timing";
import { loadRecordWords } from "./src/record-words";
import { LOCALE_IDS } from "./src/messages/locales.gen";

/**
 * Every interface language, loaded before any test runs. The app loads only the
 * reader's language, before its first render (main.tsx); a unit test renders
 * components directly, with no such step, and many of them read the Arabic
 * default outside any provider. So they are loaded here once, for every file.
 */
await Promise.all(LOCALE_IDS.map((id) => loadStrings(id)));
// And the record and info panels' own packs, which each waits for.
await Promise.all(LOCALE_IDS.map((id) => loadRecordWords(id)));
await Promise.all(LOCALE_IDS.map((id) => loadInfoWords(id)));

// The same timing the app runs on: a tap or a key finishes its work before the next.
installInputTiming(window);

/**
 * How long `findBy…` and `waitFor` wait for something to appear. Testing Library's
 * default is one second. The commit hook runs every package's tests at once, and
 * there a component that loads through the fake IndexedDB and the Cache Storage
 * stand-in before it draws (the juz shelf's remove button, 2026-11-13) can take
 * longer than that: it failed under the hook and passed five times out of five
 * alone. A longer wait hides nothing. Something that never appears still fails,
 * only later.
 */
configure({ asyncUtilTimeout: 5000 });

/**
 * A unit test that reaches the network is always a bug, but it is a bug that
 * hides well. jsdom leaves `fetch` as Node's real implementation, and every URL
 * this app requests is root-relative (`/assets/adj/…`), which undici rejects
 * with `TypeError: Failed to parse URL`. Inside a promise chain nobody awaits —
 * a manifest load that sets state, that runs an effect, that requests a shard —
 * that surfaces as an *unhandled rejection* long after the assertion it belongs
 * to has passed. Vitest reports it only if it lands before the run ends, so the
 * suite says 89/89 and `make ci` goes red only on the runs where the machine
 * happened to be busy enough. It was seen twice under `make ci` and never once
 * standalone, including under deliberate CPU contention — which is the whole
 * problem with it, and the reason the fix cannot be confirmed by re-running.
 *
 * So make it deterministic instead. A test that wants the network stubs it (see
 * App.test.tsx, which stubs for the whole file precisely because the app's
 * loading chain outlives any single test); anything else fails on the first
 * request, naming the URL, every time.
 */
globalThis.fetch = ((input: RequestInfo | URL) => {
  const url = typeof input === "string" ? input : input.toString();
  throw new Error(
    `unit test tried to fetch ${url}\n` +
      `  Unit tests must not touch the network. Stub it in the test file:\n` +
      `    vi.stubGlobal("fetch", vi.fn(...))  — in beforeAll, not beforeEach,\n` +
      `    or a load chain that outlives one test will land here after teardown.`,
  );
}) as typeof fetch;
