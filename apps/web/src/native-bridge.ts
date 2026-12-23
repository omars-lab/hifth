/**
 * The web app's one window onto the Mac / iPad shell (`native/`).
 *
 * The shell injects `window.__HIFTH_NATIVE__` at document start — before any
 * of our script runs — and registers a single WebKit message handler named
 * `hifth`. Everything that differs inside the shell goes through this file, so
 * a reader of `pwa.ts` or `ShareSheet.tsx` sees one `isNative()` branch and
 * can follow it here. In a browser every function is a no-op that says so.
 *
 * What the shell needs from the page, and why:
 *  - `ready`: the resolver exists, so a route set from Swift will actually
 *    turn to the verse instead of being parsed into nothing. The shell holds a
 *    `hifth://` link that arrived early until it hears this.
 *  - `route`: every hash the app shows. The shell mirrors it into a native
 *    label and the window title, which is what screenshots and the native
 *    tests wait on — they cannot read the page's own URL bar, there is none.
 *  - `share`: the shell's own share sheet, so the sheet is the system's own on
 *    each platform. The page inside the apps is a secure context, and
 *    `navigator.share` and the clipboard are both there: measured with the
 *    shell's probe in the Mac app and the iPad simulator on 2026-12-22. (This
 *    comment used to say both were missing.) Whether the page's own share call
 *    would open a sheet inside the web view was not tried.
 *  - `ask`: a question the page waits on (`askApp`, in ask-app.ts), for what only the app
 *    can do, such as Apple's sign-in sheet. The app always answers, through
 *    `window.__HIFTH_ANSWER__`, with the question's id; WebKit's own way of
 *    replying to a message was not relied on, since Apple's page does not say
 *    how the page receives it (sign-in ⑤).
 *
 * What the page needs from the shell: `publicBase`, the site's real address.
 * A link built from `location.origin` inside the shell would read
 * `hifth-app://app/…` and be dead for everyone it was sent to.
 *
 * And the one thing the shell asks of the page: turn it. The Mac's Page menu
 * (Next Page ⌘←, Previous Page ⌘→) cannot send a key the app would take —
 * modified keys are ignored on purpose, see core's keymap — so the page hands
 * the shell its own `stepPage` under `window.__HIFTH_PAGE__`, inside the
 * shell only, and the shell calls it by name (`ShellModel.stepPage`).
 * The iPad app hands the Apple Pencil's double-tap and squeeze the same way,
 * to `pencil`, since a web page never hears either (`ShellModel.pencil`,
 * pencil.ts).
 */

export interface NativeInfo {
  readonly platform: "ios" | "macos";
  /** The public site's base, e.g. `https://hifth.app/read/`. */
  readonly publicBase: string;
  /**
   * The app's version and build, e.g. `0.1.0 (1)`, for the reader's problem
   * report (`problem-report.ts`). Optional: an app built before it was added
   * leaves it out, and the report then says no version.
   */
  readonly appVersion?: string;
  /**
   * Which device the iPad and iPhone app is on. Only an iPad has an Apple
   * Pencil, so the pencil's setting shows there alone. Left out by the Mac
   * app, and when the app names anything else.
   */
  readonly device?: "ipad" | "iphone";
}

export type NativeMessage =
  | { type: "ready" }
  | { type: "route"; hash: string }
  | { type: "share"; url: string; title: string; text: string }
  | { type: "ask"; id: string; name: string; text?: string };

type Handler = { postMessage: (m: unknown) => void };
type Shelled = Window & {
  __HIFTH_NATIVE__?: unknown;
  __HIFTH_PAGE__?: PageApi;
  webkit?: { messageHandlers?: Record<string, Handler | undefined> };
};

/** What the page lets the shell do to it. */
export interface PageApi {
  /** Turn one page: `1` is the next page (to the left), `-1` the previous. */
  readonly stepPage: (step: 1 | -1) => void;
  /** A pencil gesture, as the app sends it: checked by `pencilGesture`. */
  readonly pencil: (gesture: unknown) => void;
}

/** The shell's marker, if it is well-formed; `null` in a browser. */
export function nativeInfo(): NativeInfo | null {
  const raw = (window as Shelled).__HIFTH_NATIVE__;
  if (!raw || typeof raw !== "object") return null;
  const { platform, publicBase, appVersion, device } = raw as Partial<NativeInfo>;
  if (platform !== "ios" && platform !== "macos") return null;
  if (typeof publicBase !== "string" || publicBase === "") return null;
  return {
    platform,
    publicBase,
    ...(typeof appVersion === "string" && appVersion !== "" ? { appVersion } : {}),
    ...(device === "ipad" || device === "iphone" ? { device } : {}),
  };
}

export function isNative(): boolean {
  return nativeInfo() !== null;
}

/**
 * Where a shared link starts: this page's own address in a browser, the
 * public site inside the shell. Always ends in `/`, so callers append the
 * serialized hash and nothing else.
 */
export function shareBase(): string {
  const info = nativeInfo();
  if (!info) return window.location.origin + window.location.pathname;
  return info.publicBase.endsWith("/")
    ? info.publicBase
    : info.publicBase + "/";
}

/** Send one message to the shell. `false` means "not in the shell". */
export function post(message: NativeMessage): boolean {
  if (!isNative()) return false;
  const handler = (window as Shelled).webkit?.messageHandlers?.hifth;
  if (!handler) return false;
  handler.postMessage(message);
  return true;
}

/** Ask the shell to show its share sheet. `false` means "not in the shell". */
export function nativeShare(data: {
  url: string;
  title: string;
  text: string;
}): boolean {
  return post({
    type: "share",
    url: data.url,
    title: data.title,
    text: data.text,
  });
}

/** The app can now take a route (its resolver exists). */
export function postReady(): void {
  post({ type: "ready" });
}

/** The hash the app is showing, every time it changes. */
export function postRoute(hash: string): void {
  post({ type: "route", hash });
}

/*
 * `askApp`, the question the page waits on, is in ask-app.ts: only the
 * account section asks, and that section loads after the first page, so the
 * question code loads with it rather than with every reader's start-up.
 */

/**
 * Let the shell turn the page. Returns the teardown; outside the shell it
 * exposes nothing and the teardown does nothing. A later exposure replaces an
 * earlier one, and only its own teardown removes it, so a re-render that
 * exposes fresh handlers before the old effect cleans up never leaves the
 * menu pointing at nothing.
 */
export function exposeToShell(api: PageApi): () => void {
  if (!isNative()) return () => {};
  const w = window as Shelled;
  w.__HIFTH_PAGE__ = api;
  return () => {
    if (w.__HIFTH_PAGE__ === api) delete w.__HIFTH_PAGE__;
  };
}
