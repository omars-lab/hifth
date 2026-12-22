import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import type { AppState } from "@hifth/core";
import { ShareSheet } from "./ShareSheet";

/**
 * Inside the Mac / iPad shell the page's own address is a private scheme
 * nobody else can open. The share button must therefore build the link from
 * the public site and hand it to the shell's own sheet, whatever the page
 * itself could do. (The page there does have `navigator.share` and a
 * clipboard, measured 2026-12-22; this test takes both away to prove the
 * shell's sheet needs neither.)
 * Outside the shell nothing here changes.
 */

type Shelled = Window & {
  __HIFTH_NATIVE__?: unknown;
  webkit?: {
    messageHandlers?: Record<string, { postMessage: (m: unknown) => void }>;
  };
};
const w = window as Shelled;

const STATE: AppState = {
  edition: "hafs-kfqc",
  select: { surah: 2, ayah: 255 },
};

// The sheet's buttons come from the rarely used tools' file, loaded the first
// time the sheet opens; that first load compiles the whole large file and can
// outrun the 5-second wait under the commit check's full load (2026-11-19, the
// same in HighlightMenu.test.tsx). Loaded once here, with its own allowance.
beforeAll(async () => {
  await import("./rarely-used");
}, 60_000);

afterEach(() => {
  delete w.__HIFTH_NATIVE__;
  delete w.webkit;
  vi.restoreAllMocks();
});

describe("ShareSheet in the native shell", () => {
  it("shares the public site's link through the shell, not the private origin", async () => {
    const sent: unknown[] = [];
    w.__HIFTH_NATIVE__ = {
      platform: "ios",
      publicBase: "https://blog.bytesofpurpose.com/hifth/",
    };
    w.webkit = {
      messageHandlers: { hifth: { postMessage: (m) => sent.push(m) } },
    };
    // No Web Share and no clipboard: the shell's sheet must work without either.
    Object.defineProperty(navigator, "share", {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    });

    render(<ShareSheet state={STATE} hasTrail={false} />);
    // The button opens the link sheet (decision share-sheet-builder); the
    // website link is the next tap, and the shell's sheet takes it. The
    // sheet's links arrive a moment after it opens (launch item 24), so wait.
    fireEvent.click(screen.getByRole("button", { name: "شارك هذه الآية كرابط" }));
    fireEvent.click(await screen.findByRole("button", { name: "شارك رابط الموقع" }));

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toMatchObject({
      type: "share",
      url: "https://blog.bytesofpurpose.com/hifth/#/hafs-kfqc/2:255",
    });
    // And never a "copy failed" complaint: the shell took it.
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("still uses the page's own address in a browser", async () => {
    const share = vi.fn(async (_data: ShareData) => {});
    Object.defineProperty(navigator, "share", {
      value: share,
      configurable: true,
    });

    render(<ShareSheet state={STATE} hasTrail={false} />);
    fireEvent.click(screen.getByRole("button", { name: "شارك هذه الآية كرابط" }));
    fireEvent.click(await screen.findByRole("button", { name: "شارك رابط الموقع" }));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    const data = share.mock.calls[0]?.[0] as ShareData | undefined;
    expect(data?.url).toBe(
      window.location.origin + window.location.pathname + "#/hafs-kfqc/2:255",
    );
  });
});
