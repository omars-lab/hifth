/**
 * What may go up to hifth.app, and what must never (owner, 2026-11-11: "ensuring the bare
 * minimum is deployed, in prod, no dev functionality").
 *
 * The check reads the exact folder a release would upload. A file is refused unless it is on
 * a short list of what the site needs, and a text file is refused if it carries a sign of a
 * development feature. The tests use made-up folders. A clean one passes, and each refusal is
 * a case that could really happen on this laptop. For example, a pitch build leaves a pitch/
 * folder inside the app's build folder, and it was found there on 2026-11-11.
 *
 * Written before shipped.mjs and seen failing. Run with: pnpm test:scripts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { auditShipped, inlineScriptHashes, isText } from "./shipped.mjs";
import * as shipped from "./shipped.mjs";
import { APP_LINKS_FILE, appSiteAssociation } from "./app-links.mjs";
import { APP_STATUS_FILE } from "./app-status.mjs";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

const HEAD = "0123456789abcdef0123456789abcdef01234567";
/** A made-up team id; the real one is read at release time and never written here. */
const MADE_UP_TEAM = "Q9Z8Y7X6W5";

/** The smallest folder that is a whole release: the front page and the app under /read/. */
/**
 * A small header file for the made-up folder: every picture, style, script and font that keeps
 * its address is told "ask each time", and only the build's own script and style never change.
 */
const CLEAN_HEADERS = `/shots/*
  Cache-Control: no-cache

/styles.css
  Cache-Control: no-cache

/notify.js
  Cache-Control: no-cache

/fonts/*
  Cache-Control: no-cache

/read/*
  Cache-Control: no-cache

/read/assets/:file.css
  ! Cache-Control
  Cache-Control: immutable

/read/assets/:file.js
  ! Cache-Control
  Cache-Control: immutable
`;

function cleanFolder() {
  return [
    { path: "index.html", text: '<div class="cf-turnstile" data-sitekey="0x4AAAAAAAreal-key"></div>' },
    { path: "privacy.html", text: "<p>Write to <a href=\"mailto:someone@example.com\">us</a>.</p>" },
    { path: "styles.css", text: "body { margin: 0 }" },
    { path: "notify.js", text: "fetch('/api/notify')" },
    { path: "shots/feature-notes.jpg", text: null },
    { path: "fonts/aref-ruqaa-wordmark.woff2", text: null },
    { path: "fonts/aref-ruqaa-OFL.txt", text: "SIL Open Font License" },
    { path: "404.html", text: `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'"><h1>No page here</h1><a href="/">Hifth</a>` },
    { path: "ar/index.html", text: '<html lang="ar" dir="rtl"><h1>حفظ</h1>' },
    { path: "ar/privacy.html", text: "<p>privacy</p>" },
    { path: "sources.html", text: "<p>sources</p>" },
    { path: "ar/sources.html", text: "<p>sources</p>" },
    { path: "support.html", text: "<p>support</p>" },
    { path: "ar/support.html", text: "<p>support</p>" },
    { path: "_headers", text: CLEAN_HEADERS },
    { path: "read/index.html", text: '<script type="module" src="./assets/index-abc.js"></script>' },
    { path: "read/sw.js", text: "self.addEventListener('fetch', () => {})" },
    { path: "read/workbox-4e9e9954.js", text: "/* workbox */" },
    { path: "read/manifest.webmanifest", text: '{"name":"Hifth"}' },
    { path: "read/favicon.svg", text: "<svg/>" },
    { path: "read/icons/icon-192.png", text: null },
    { path: "read/assets/index-abc.js", text: `const c="${HEAD}";` },
    { path: "read/assets/index-abc.css", text: "a{}" },
    { path: "read/assets/pages/hafs/p1.svg", text: "<svg/>" },
    { path: APP_LINKS_FILE, text: appSiteAssociation(MADE_UP_TEAM) },
    { path: APP_STATUS_FILE, text: STATUS },
  ];
}

/** The file the apps read at launch, with nothing switched off (launch item 21). */
const STATUS = '{"format":1,"lowest":{"ios":"0.1.0","macos":"0.1.0"},"notice":null,"off":[]}';

const refusals = (files, opts = { commit: HEAD }) => auditShipped(files, opts).problems;
const paths = (problems) => problems.map((p) => p.path);

test("a clean release folder passes, and says what it holds", () => {
  const result = auditShipped(cleanFolder(), { commit: HEAD });
  assert.deepEqual(result.problems, []);
  assert.equal(result.files, 26);
});

test("a release without the file the apps read at launch is refused", () => {
  const files = cleanFolder().filter((f) => f.path !== APP_STATUS_FILE);
  const problems = refusals(files);
  assert.deepEqual(paths(problems), [APP_STATUS_FILE]);
  assert.match(problems[0].why, /missing/);
});

test("a launch file that would tell readers of the version being shipped to update is refused", () => {
  const text = STATUS.replace('"ios":"0.1.0"', '"ios":"0.2.0"');
  const files = cleanFolder().map((f) => (f.path === APP_STATUS_FILE ? { ...f, text } : f));
  const problems = refusals(files, { commit: HEAD, shipping: "0.1.0" });
  assert.deepEqual(paths(problems), [APP_STATUS_FILE]);
  assert.match(problems[0].why, /above the version being shipped/);
  assert.deepEqual(refusals(files, { commit: HEAD, shipping: "0.2.0" }), []);
});

test("a launch file the apps would misread is refused", () => {
  const files = cleanFolder().map((f) => (f.path === APP_STATUS_FILE ? { ...f, text: "not json" } : f));
  assert.deepEqual(paths(refusals(files)), [APP_STATUS_FILE]);
});

// The file that tells Apple which hifth.app links open the app (launch item 9) is the one hidden
// file the site holds. Only that exact path is let through, and its words are checked.
test("the file that tells Apple which links open the app is the only hidden file allowed", () => {
  assert.ok(isText(APP_LINKS_FILE), "the links file is not read as text, so it would go unchecked");
  const files = [
    ...cleanFolder(),
    { path: ".well-known/security.txt", text: "Contact: x" },
    { path: "read/.well-known/apple-app-site-association", text: appSiteAssociation(MADE_UP_TEAM) },
    { path: ".well-known/apple-app-site-association.json", text: "{}" },
  ];
  assert.deepEqual(paths(refusals(files)), [
    ".well-known/security.txt",
    "read/.well-known/apple-app-site-association",
    ".well-known/apple-app-site-association.json",
  ]);
});

test("a release without the links file is refused: no hifth.app link would open the app", () => {
  const files = cleanFolder().filter((f) => f.path !== APP_LINKS_FILE);
  const problems = refusals(files);
  assert.deepEqual(paths(problems), [APP_LINKS_FILE]);
  assert.match(problems[0].why, /missing/);
});

test("a links file that claims more than the reader is refused, and the id is never repeated", () => {
  const every = JSON.stringify({ applinks: { details: [{ appIDs: [`${MADE_UP_TEAM}.com.bytesofpurpose.hifth`], components: [{ "/": "*" }] }] } });
  for (const text of [every, "not json", null]) {
    const files = cleanFolder().map((f) => (f.path === APP_LINKS_FILE ? { ...f, text } : f));
    const problems = refusals(files);
    assert.deepEqual(paths(problems), [APP_LINKS_FILE], `not refused: ${text}`);
    assert.ok(problems.every((p) => !p.why.includes(MADE_UP_TEAM)), "the team id was repeated");
  }
});

test("a file that is not on the list of what the site needs is refused", () => {
  const files = [...cleanFolder(), { path: "notes.txt", text: "hello" }, { path: "read/stray.json", text: "{}" }];
  assert.deepEqual(paths(refusals(files)), ["notes.txt", "read/stray.json"]);
});

// The Arabic front page and its privacy page sit in ar/ (owner, 2026-11-12, the language bar).
// Only those two pages: the pictures, styles and script are shared from the root.
test("the Arabic pages pass, and nothing else in their folder", () => {
  const files = [...cleanFolder(), { path: "ar/notify.js", text: "" }, { path: "ar/shots/a.jpg", text: null }, { path: "ar/404.html", text: "" }];
  assert.deepEqual(paths(refusals(files)), ["ar/notify.js", "ar/shots/a.jpg", "ar/404.html"]);
});

// The old single phone picture at the top of the page gave way to the two-page opening picture
// in shots/ (t_9200ae); a leftover copy must not ship.
test("the retired opening picture does not ship", () => {
  assert.deepEqual(paths(refusals([...cleanFolder(), { path: "page-shot.png", text: null }])), ["page-shot.png"]);
});

test("the front page's pictures and wordmark font pass, and only in the kinds the page uses", () => {
  const files = [
    ...cleanFolder(),
    { path: "shots/device-phone.png", text: null },
    { path: "shots/notes.md", text: "draft" },
    { path: "shots/deep/feature.jpg", text: null },
    { path: "fonts/wordmark.ttf", text: null },
  ];
  assert.deepEqual(paths(refusals(files)), ["shots/notes.md", "shots/deep/feature.jpg", "fonts/wordmark.ttf"]);
});

test("a front-page picture named for the pitch build is refused, with the reason", () => {
  const files = [...cleanFolder(), { path: "shots/pitch-commentary.jpg", text: null }];
  const [problem] = refusals(files);
  assert.equal(problem.path, "shots/pitch-commentary.jpg");
  assert.match(problem.why, /pitch/);
});

test("a pitch build left in the app's folder is refused, with the reason", () => {
  const files = [...cleanFolder(), { path: "read/pitch/index.html", text: "<html>" }];
  const [problem] = refusals(files);
  assert.equal(problem.path, "read/pitch/index.html");
  assert.match(problem.why, /pitch/);
});

test("debug copies of the source, the design pages and hidden files are refused", () => {
  const files = [
    ...cleanFolder(),
    { path: "read/sw.js.map", text: "{}" },
    { path: "read/assets/index-abc.js.map", text: "{}" },
    { path: "read/docs/index.html", text: "<html>" },
    { path: "dev-hub/index.html", text: "<html>" },
    { path: "dev-hub/shots/panel-jump.png", text: null },
    { path: ".intent/picture/index.html", text: "<html>" },
    { path: "read/.DS_Store", text: null },
  ];
  assert.deepEqual(paths(refusals(files)), [
    "read/sw.js.map",
    "read/assets/index-abc.js.map",
    "read/docs/index.html",
    "dev-hub/index.html",
    "dev-hub/shots/panel-jump.png",
    ".intent/picture/index.html",
    "read/.DS_Store",
  ]);
});

test("the server's own code is never served as a plain file", () => {
  const files = [...cleanFolder(), { path: "functions/api/notify.js", text: "export {}" }, { path: "lib/notify.js", text: "" }];
  assert.deepEqual(paths(refusals(files)), ["functions/api/notify.js", "lib/notify.js"]);
});

test("a development feature named in a shipped file is refused, each with its reason", () => {
  const cases = [
    ["/@vite/client", /live reload/],
    ["import pageComments from './page-comments'", /comment/],
    ["fetch('/intent/')", /commit picture|what each commit/],
    ["fetch('/dev-fixtures/qul-page-1.json')", /outside library|page data/],
    ['data-sitekey="1x00000000000000000000AA"', /test key/],
    ['data-sitekey="2x00000000000000000000AB"', /test key/],
    ["http://127.0.0.1:7122/", /this laptop/],
    ["http://localhost:4190/", /this laptop/],
    ["<span class=\"contact\">[contact address to come]</span>", /placeholder/],
    ["https://made-up-project.supabase.co/rest/v1", /Supabase/],
    ["local-list-key-made-up-not-secret", /made-up site key/],
    ['<nav data-dev-sidebar="">', /side bar/],
  ];
  for (const [text, why] of cases) {
    const files = cleanFolder().map((f) => (f.path === "read/assets/index-abc.css" ? { ...f, text } : f));
    const problems = refusals(files);
    assert.equal(problems.length, 1, `expected one refusal for ${text}, got ${JSON.stringify(problems)}`);
    assert.equal(problems[0].path, "read/assets/index-abc.css");
    assert.match(problems[0].why, why, text);
  }
});

// The old address opens hifth.app/read in a new tab and hands it the reader's
// marks through the link between the two tabs. This header cuts that link, and
// the carry would then fail for every reader, quietly, falling back to a file.
test("a header that cuts the link between the old tab and the new one is refused", () => {
  const files = cleanFolder().map((f) =>
    f.path === "_headers" ? { ...f, text: `${f.text}/*\n  Cross-Origin-Opener-Policy: same-origin\n` } : f,
  );
  const got = refusals(files);
  assert.deepEqual(paths(got), ["_headers"]);
  assert.match(got[0].why, /carry/);
});

/*
 * The app's page carries one script written into the page itself: it starts fetching the
 * reader's language file before the main script asks for it. Its words change with every
 * build, so the release writes its fingerprint into the app's script rule
 * (hifth-app-csp-for-the-app). A rule left unfilled, or filled for another build, would make
 * browsers refuse that script.
 */
const withAppScript = (headers, script = "window.lang='en'") =>
  cleanFolder().map((f) => {
    if (f.path === "_headers") return { ...f, text: `${CLEAN_HEADERS}\n${headers}` };
    if (f.path === "read/index.html") return { ...f, text: `<script>${script}</script>${f.text}` };
    return f;
  });

test("an app script rule left unfilled is refused", () => {
  const got = refusals(withAppScript("/read/\n  Cache-Control: no-cache, no-transform\n  Content-Security-Policy: script-src 'self' {app-inline-scripts}\n"));
  assert.ok(paths(got).includes("_headers"), JSON.stringify(got));
  assert.match(got.find((p) => p.path === "_headers").why, /never filled in/);
});

test("a script in the app's page that its rule does not allow is refused", () => {
  const headers = `/read/\n  Cache-Control: no-cache, no-transform\n  Content-Security-Policy: script-src 'self' ${inlineScriptHashes("<script>window.lang='ar'</script>").join(" ")}\n`;
  const got = refusals(withAppScript(headers));
  assert.deepEqual(paths(got), ["read/index.html"]);
  assert.match(got[0].why, /refuse/);
});

test("a script in the app's page that its rule allows passes", () => {
  const page = "<script>window.lang='en'</script>";
  const headers = `/read/\n  Cache-Control: no-cache, no-transform\n  Content-Security-Policy: script-src 'self' ${inlineScriptHashes(page).join(" ")}\n`;
  assert.deepEqual(refusals(withAppScript(headers)), []);
});

test("a script's fingerprint is the one browsers compute: SHA-256 of its words, in base64", () => {
  // The hash of the empty script, as browsers and every CSP guide give it.
  assert.deepEqual(inlineScriptHashes("<script></script>"), ["'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='"]);
  assert.deepEqual(inlineScriptHashes('<script type="module" src="./a.js"></script>'), []);
});

test("a release missing a page the site needs is refused", () => {
  const files = cleanFolder().filter((f) => !["read/index.html", "privacy.html", "404.html"].includes(f.path));
  assert.deepEqual(paths(refusals(files)), ["privacy.html", "404.html", "read/index.html"]);
});

// The permission emails point the rights holders at the sources page (launch-citations-page),
// so a release without it, in either language, would send them to a missing page.
test("a release missing the sources page, in either language, is refused", () => {
  const files = cleanFolder().filter((f) => !["sources.html", "ar/sources.html"].includes(f.path));
  assert.deepEqual(paths(refusals(files)), ["sources.html", "ar/sources.html"]);
});

// Apple asks every listing for a support page (launch-support-page), so a release without it,
// in either language, would leave the store listing pointing at a missing page.
test("a release missing the support page, in either language, is refused", () => {
  const files = cleanFolder().filter((f) => !["support.html", "ar/support.html"].includes(f.path));
  assert.deepEqual(paths(refusals(files)), ["support.html", "ar/support.html"]);
});

test("the app must carry the commit being released, so its source-code offer is true", () => {
  const files = cleanFolder();
  assert.deepEqual(refusals(files, { commit: HEAD }), []);
  const [problem] = refusals(files, { commit: "f".repeat(40) });
  assert.equal(problem.path, "read/assets");
  assert.match(problem.why, /commit/);
});

// Cloudflare rewrites a page to add its counting script unless the page's Cache-Control says
// no-transform (Cloudflare's Web Analytics FAQ). Every page rule (each one with a script rule)
// must say it, or the privacy page's "no counting" stops being true (hifth-app-cloudflare-beacon).
test("a page rule without no-transform is refused, because Cloudflare would add its counting script", () => {
  const folder = cleanFolder();
  const headers = folder.find((f) => f.path === "_headers");
  headers.text += "\n/privacy\n  Cache-Control: no-cache\n  Content-Security-Policy: default-src 'self'\n";
  const { problems } = auditShipped(folder, {});
  assert.ok(problems.some((p) => p.path === "_headers" && /no-transform/.test(p.why) && /\/privacy/.test(p.why)), JSON.stringify(problems));
  headers.text = headers.text.replace("Cache-Control: no-cache\n  Content-Security", "Cache-Control: no-cache, no-transform\n  Content-Security");
  assert.ok(!auditShipped(folder, {}).problems.some((p) => /no-transform/.test(p.why)));
});

// The "no page here" page cannot get no-transform: Cloudflare answers unknown addresses with
// its own Cache-Control. So it must carry its own script rule, which refuses every script, or
// Cloudflare's counting script runs there (hifth-app-cloudflare-beacon, 2026-11-30).
test("a 'no page here' page without its own script rule is refused", () => {
  const folder = cleanFolder();
  const page = folder.find((f) => f.path === "404.html");
  assert.ok(!auditShipped(folder, {}).problems.some((p) => p.path === "404.html"));
  page.text = "<h1>No page here</h1>";
  const { problems } = auditShipped(folder, {});
  assert.ok(problems.some((p) => p.path === "404.html" && /script rule/.test(p.why)), JSON.stringify(problems));
  page.text = `<meta http-equiv="Content-Security-Policy" content="script-src 'self' https://static.cloudflareinsights.com"><h1>No page here</h1>`;
  assert.ok(auditShipped(folder, {}).problems.some((p) => p.path === "404.html"), "a rule that lets an outside script in is not enough");
});

// The privacy page promises to say what an account stores "before it opens". The paragraph
// that says there are no accounts carries a marker; while either language's page still has
// it, an upload whose launch file switches sign-in on is refused (found 2026-12-22: the
// switch-on steps did not name the privacy page).
test("sign-in cannot be switched on while the privacy page still says there are no accounts", () => {
  const on = STATUS.replace('"off":[]', '"off":[],"on":["sign-in"]');
  const saysNone = '<h2 id="accounts">Accounts</h2><p data-says="no-accounts">Hifth has no accounts yet.</p>';
  const withPages = (status, en, ar) =>
    cleanFolder().map((f) =>
      f.path === APP_STATUS_FILE ? { ...f, text: status } : f.path === "privacy.html" ? { ...f, text: en } : f.path === "ar/privacy.html" ? { ...f, text: ar } : f,
    );
  const rewritten = "<h2 id=\"accounts\">Accounts</h2><p>An account stores two numbers and a date.</p>";

  // Off, with the old words: today's site. It passes.
  assert.deepEqual(refusals(withPages(STATUS, saysNone, saysNone)), []);
  // On, with both pages rewritten: passes.
  assert.deepEqual(refusals(withPages(on, rewritten, rewritten)), []);
  // On, with the old words in either language: refused, naming the page.
  const both = refusals(withPages(on, saysNone, saysNone));
  assert.deepEqual(paths(both).sort(), ["ar/privacy.html", "privacy.html"]);
  assert.match(both[0].why, /no accounts/);
  assert.deepEqual(paths(refusals(withPages(on, rewritten, saysNone))), ["ar/privacy.html"]);
});

// Apple counts data as collected when it is sent off the device and kept
// (https://developer.apple.com/app-store/app-privacy-details/). An account's number kept on
// hifth.app is that, so the apps' privacy file must list it before a reader can sign in
// (docs/design/sign-in-privacy-draft.md). The release script reads the file in the repo and
// tells this check whether it lists anything. It catches the honest slip of switching sign-in
// on before the file was changed; it cannot see which app version a reader has installed.
test("sign-in cannot be switched on while the apps' privacy file lists nothing collected", () => {
  const on = STATUS.replace('"off":[]', '"off":[],"on":["sign-in"]');
  const withStatus = (status) => cleanFolder().map((f) => (f.path === APP_STATUS_FILE ? { ...f, text: status } : f));
  // Off, and the file lists nothing: today. It passes.
  assert.deepEqual(refusals(withStatus(STATUS), { commit: HEAD, appCollects: false }), []);
  // On, and the file lists what is kept: passes.
  assert.deepEqual(refusals(withStatus(on), { commit: HEAD, appCollects: true }), []);
  // On, and the file lists nothing: the launch file is refused, saying why.
  const refused = refusals(withStatus(on), { commit: HEAD, appCollects: false });
  assert.deepEqual(paths(refused), [APP_STATUS_FILE]);
  assert.match(refused[0].why, /privacy file still lists nothing collected/);
});

test("the apps' privacy file is read for whether it lists anything collected; today it lists nothing", () => {
  const file = (list) => `<plist><dict><key>NSPrivacyTracking</key><false/><key>NSPrivacyCollectedDataTypes</key>${list}<key>NSPrivacyAccessedAPITypes</key><array><dict><key>NSPrivacyAccessedAPIType</key><string>X</string></dict></array></dict></plist>`;
  assert.equal(shipped.appListsCollectedData(file("<array/>")), false);
  assert.equal(shipped.appListsCollectedData(file("<array></array>")), false);
  assert.equal(shipped.appListsCollectedData(file("<array>\n<dict><key>NSPrivacyCollectedDataType</key><string>Made-up</string></dict>\n</array>")), true);
  assert.equal(shipped.appListsCollectedData("not the file"), false);
  // The real file. When it gains its first line, change this to true in the same commit.
  assert.equal(shipped.appListsCollectedData(readFileSync(join(REPO_ROOT, "native/Hifth/Resources/PrivacyInfo.xcprivacy"), "utf8")), false);
});

test("the real privacy pages carry the marker while they say there are no accounts", () => {
  for (const page of ["apps/landing/privacy.html", "apps/landing/ar/privacy.html"]) {
    const text = readFileSync(join(REPO_ROOT, page), "utf8");
    const accounts = text.slice(text.indexOf('<h2 id="accounts">'), text.indexOf('<h2 id="list">'));
    assert.match(accounts, /<p data-says="no-accounts">/, `${page}: the paragraph under Accounts has lost its marker; if it now says what an account stores, delete this test's page from the list`);
  }
});

// ---------------------------------------------------------------------------------------------
// Which files a browser may keep without asking again (found 2026-12-22, after an upload).
//
// hifth.app told browsers that every file under the reader's assets folder never changes for a
// year. That is true of the build's scripts and styles, which get a new name each build. It is
// false of the data files (look-alike links, letter lines, marks, words, the page index, the
// pages): each keeps its address when its content changes, and 373 of them changed in that
// upload. A returning reader's browser kept answering from its own copy.

/**
 * A made-up header file, and what Cloudflare's own local server (wrangler pages dev) answered
 * for it on 2026-12-22, read with curl -I. The release must read a header file the way the host
 * does: rules joined with a comma, "! Name" dropping what earlier rules set, a star or a
 * :placeholder in the middle of an address.
 */
const TRIAL_HEADERS = `/*
  Cache-Control: no-transform

/read/assets/*
  Cache-Control: no-cache

/read/assets/:file.js
  X-Trial-Placeholder: js

/read/assets/*.js
  X-Trial-Splat: js

/read/assets/*.css
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
  X-Trial-Detach: css

/read/assets/pages/*
  Cache-Control: public, max-age=86400, must-revalidate
`;

test("the release reads a header file the way Cloudflare's own server answered it", () => {
  const cache = (path) => shipped.cacheControlFor(TRIAL_HEADERS, path);
  assert.equal(cache("/read/assets/index-AbCd1234.js"), "no-transform, no-cache");
  assert.equal(cache("/read/assets/index-AbCd1234.css"), "public, max-age=31536000, immutable");
  assert.equal(cache("/read/assets/adj/hafs/1.json"), "no-transform, no-cache");
  assert.equal(cache("/read/assets/manifest.json"), "no-transform, no-cache");
  assert.equal(cache("/read/assets/pages/hafs/1.svg"), "no-transform, no-cache, public, max-age=86400, must-revalidate");
  const script = shipped.headersFor(TRIAL_HEADERS, "/read/assets/index-AbCd1234.js");
  assert.equal(script["x-trial-placeholder"], "js");
  assert.equal(script["x-trial-splat"], "js");
  // A placeholder stops at a slash; a star does not.
  assert.equal(shipped.headersFor(TRIAL_HEADERS, "/read/assets/deeper/a.js")["x-trial-placeholder"], undefined);
  assert.equal(shipped.headersFor(TRIAL_HEADERS, "/read/assets/deeper/a.js")["x-trial-splat"], "js");
});

test("a release that tells browsers a data file never changes is refused, once, with a count", () => {
  const files = [
    ...cleanFolder().filter((f) => f.path !== "_headers"),
    { path: "_headers", text: `${CLEAN_HEADERS}\n/read/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/read/icons/*\n  Cache-Control: public, max-age=31536000, immutable\n` },
    { path: "read/assets/adj/hafs-kfqc/2.json", text: '{"made":"up"}' },
  ];
  const problems = refusals(files);
  assert.deepEqual(paths(problems), ["_headers"]);
  // The look-alike file, the page and the icon; never the build's own script and style.
  assert.match(problems[0].why, /3 file\(s\)/);
  assert.match(problems[0].why, /never change/);
  assert.match(problems[0].why, /read\/assets\/adj\/hafs-kfqc\/2\.json/);
});

for (const [name, file, root] of [
  ["hifth.app's", "apps/landing/_headers", "/read"],
  ["the app's own copy of the", "apps/web/public/_headers", ""],
]) {
  test(`${name} header file calls only the build's scripts and styles unchanging`, () => {
    const text = readFileSync(join(REPO_ROOT, file), "utf8");
    const cache = (path) => shipped.cacheControlFor(text, root + path) ?? "";
    const data = [
      "/assets/adj/hafs-kfqc/2.json",
      "/assets/letters/hafs-kfqc/1.json",
      "/assets/marks/hafs-kfqc/1.json",
      "/assets/words/hafs-kfqc/1.json",
      "/assets/skins/hafs-kfqc/tajweed/2.json",
      "/assets/manifest.json",
    ];
    for (const path of data) {
      assert.doesNotMatch(cache(path), /immutable|max-age=[1-9]/, path);
      assert.match(cache(path), /no-cache/, path);
    }
    for (const path of ["/assets/pages/hafs-kfqc/1.svg", "/icons/icon-192.png"]) {
      assert.doesNotMatch(cache(path), /immutable|max-age=31536000/, path);
    }
    for (const path of ["/assets/index-AbCd1234.js", "/assets/index-AbCd1234.css"]) {
      assert.match(cache(path), /max-age=31536000, immutable/, path);
      assert.doesNotMatch(cache(path), /no-cache/, path);
    }
  });
}

// hifth.app's own cache (Cloudflare, in front of the upload) keeps some kinds of file by
// default: pictures, styles, scripts, fonts. With no cache line of its own, such a file is kept
// there for two hours and the browser is told four. After the upload of 2026-12-22 hifth.app
// went on serving 18 of 20 old front-page pictures; the header file had no line for them.
test("a release with a picture or a style that has no cache line of its own is refused, once, with a count", () => {
  // The made-up folder's own header file, with the lines for the pictures and the style taken out.
  const without = CLEAN_HEADERS.replace("/shots/*\n  Cache-Control: no-cache\n\n", "").replace("/styles.css\n  Cache-Control: no-cache\n\n", "");
  assert.notEqual(without, CLEAN_HEADERS);
  const files = cleanFolder().map((f) => (f.path === "_headers" ? { ...f, text: without } : f));
  const problems = refusals(files);
  assert.deepEqual(paths(problems), ["_headers"]);
  assert.match(problems[0].why, /2 file\(s\)/);
  assert.match(problems[0].why, /shots\/feature-notes\.jpg/);
  assert.match(problems[0].why, /styles\.css/);
  assert.match(problems[0].why, /two hours/);
});

test("a file refused for another reason is not counted again as having no cache line", () => {
  // The server's own code never goes up. It also has no cache line, and that is not the news.
  const got = refusals([...cleanFolder(), { path: "functions/api/notify.js", text: "export {}" }]);
  assert.ok(paths(got).includes("functions/api/notify.js"), JSON.stringify(got));
  assert.ok(!paths(got).includes("_headers"), JSON.stringify(got));
});

test("a kind of file the site's cache does not keep needs no cache line", () => {
  const files = [...cleanFolder(), { path: "data/list.json", text: "{}" }, { path: "notes.txt", text: "plain" }, { path: "extra.html", text: "<p>x</p>" }];
  assert.deepEqual(paths(refusals(files)).filter((p) => p === "_headers"), []);
});

test("hifth.app's header file gives every picture, style, script and font of the front page a cache line", () => {
  const text = readFileSync(join(REPO_ROOT, "apps/landing/_headers"), "utf8");
  const landing = join(REPO_ROOT, "apps/landing");
  const front = [
    "styles.css",
    "notify.js",
    ...readdirSync(join(landing, "shots")).map((f) => `shots/${f}`),
    ...readdirSync(join(landing, "fonts")).filter((f) => f.endsWith(".woff2")).map((f) => `fonts/${f}`),
  ];
  assert.ok(front.length > 20, "the front page's files were not found");
  for (const path of front) {
    assert.match(shipped.cacheControlFor(text, `/${path}`) ?? "", /\bno-cache\b/, `${path} has no "ask each time" line`);
  }
});
