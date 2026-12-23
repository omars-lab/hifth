/**
 * What may go up to hifth.app, and what must never.
 *
 * The release reads the exact folder it is about to upload and refuses it if it holds a file
 * the site does not need, or a sign of a development feature. Two lists do the work:
 *
 *   ALLOWED  the files the site needs: the front page at the root (with its pictures in shots/
 *            and the wordmark's font in fonts/), its Arabic copy in ar/, the app under read/,
 *            the one file that tells Apple which links open the app (app-links.mjs), and the
 *            file the apps read at launch (app-status.mjs).
 *            Anything else is refused, so a new kind of file has to be added here on purpose.
 *   NEVER    files that are refused with a reason, because each could really end up in the
 *            folder on this laptop. A pitch build leaves read/pitch/ behind (found 2026-11-11),
 *            and the build writes debug copies of the source next to the app.
 *   MARKERS  words that only a development feature would put in a shipped file.
 *
 * Owner, 2026-11-11: "ensuring the bare minimum is deployed (in prod, no dev functionality)".
 * Tests: shipped.test.mjs. The release script, release-hifth-app.mjs, calls auditShipped.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { APP_LINKS_FILE, appLinksProblems } from "./app-links.mjs";
import { APP_STATUS_FILE, appStatusProblems } from "./app-status.mjs";

/**
 * Where the app's script rule (apps/landing/_headers, under /read/) leaves a gap for the
 * scripts written into the app's own page. Their words change with every build, so the release
 * fills the gap in (release-hifth-app.mjs, assemble).
 */
export const APP_SCRIPTS_GAP = "{app-inline-scripts}";

/**
 * The fingerprint a script rule needs to let each script written into a page run: SHA-256 of
 * the script's words exactly as they sit between its tags, in base64, the way browsers compute
 * it. A script loaded from a file (one with src) needs none.
 */
export function inlineScriptHashes(html) {
  return [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
    ([, words]) => `'sha256-${createHash("sha256").update(words, "utf8").digest("base64")}'`,
  );
}

const ALLOWED = [
  /^(index\.html|privacy\.html|sources\.html|support\.html|404\.html|styles\.css|notify\.js|_headers|_redirects)$/,
  /^ar\/(index|privacy|sources|support)\.html$/,
  /^shots\/[\w-]+\.(png|jpg|webp)$/,
  /^fonts\/[\w.-]+\.(woff2|txt)$/,
  /^read\/(index\.html|sw\.js|workbox-[\w-]+\.js|manifest\.webmanifest|favicon\.svg)$/,
  /^read\/icons\/[\w.-]+$/,
  /^read\/assets\/.+$/,
];

const NEVER = [
  // The one exception is the file that tells Apple which links open the app (app-links.mjs),
  // at exactly the path Apple fetches; its words are checked below.
  [/(^|\/)\./, "a hidden file; nothing on the site starts with a dot except Apple's links file", (path) => path !== APP_LINKS_FILE],
  [/\.map$/, "a debug copy of the source code, which only a developer needs"],
  [/^shots\/[^/]*pitch/, "a picture from a pitch build, which can show The Study Quran's text and never goes on the public site"],
  [/(^|\/)pitch\//, "part of a pitch build, which holds The Study Quran's text and never goes on the public site"],
  [/^read\/docs\//, "a design page; those stay at design.hifth.app/docs/"],
  [/^docs\//, "a design page, added on this laptop only for the developer side bar; those stay at design.hifth.app/docs/"],
  [/^dev-hub\//, "the features page, copied in on this laptop only for the developer side bar"],
  [/^(functions|lib)\//, "the server's own code, which would be readable as a plain file"],
];

export const MARKERS = [
  [/data-dev-sidebar/, "the developer side bar, which opens the features page and the design pages on this laptop only"],
  [/\/@vite\/client/, "the development server's live reload"],
  [/page-?comments/i, "the page-comment button, a development tool"],
  [/\/intent\/|\.intent\/|intent-picture/, "the 'what each commit was for' picture, which is served on this laptop only"],
  [/dev-fixtures\//, "the outside library's page data, which is served on this laptop only"],
  [/\b[123]x0{20}[A-Z]{2}\b/, "Cloudflare's test key for the spam check, which lets every robot through"],
  [/\blocalhost\b|127\.0\.0\.1/, "an address on this laptop, which no reader can reach"],
  [/\[contact address to come\]/, "the privacy page's placeholder, still waiting on a real contact address"],
  // The form reaches the list from the server side only; a page naming the project's address
  // would hand every reader the way to the list's door, and this repo keeps it out of sight.
  [/[\w-]+\.supabase\.co\b/, "a Supabase project's address, which only the form's server part may know (as a Pages secret)"],
  [/local-list-key-made-up-not-secret/, "the made-up site key that opens the list on this laptop only"],
];

/** The reason for each development sign found in a text, as "it mentions ..." lines. */
/**
 * Whether a page carries, before any outside script tag, its own script rule (a
 * Content-Security-Policy meta tag) that lets no other site's script run: its script-src (or
 * default-src, when it has none) names no outside address, no wildcard and no bare scheme.
 * The "no page here" page needs this, as Cloudflare answers unknown addresses with its own
 * Cache-Control and adds its counting script (hifth-app-cloudflare-beacon, 2026-11-30).
 */
export function refusesOutsideScripts(html) {
  const meta = /<meta\s+http-equiv=["']Content-Security-Policy["']\s+content=(?:"([^"]*)"|'([^']*)')/i.exec(html);
  if (!meta) return false;
  const rule = meta[1] ?? meta[2];
  const firstOutside = html.search(/<script[^>]+src=["']https?:/i);
  if (firstOutside !== -1 && firstOutside < meta.index) return false;
  const directives = Object.fromEntries(
    rule.split(";").map((d) => d.trim().split(/\s+/)).filter((d) => d[0]).map(([name, ...values]) => [name.toLowerCase(), values]),
  );
  const sources = directives["script-src"] ?? directives["default-src"];
  if (!sources?.length) return false;
  return !sources.some((s) => /^(\*|https?:|data:|blob:)$/i.test(s) || /^(https?:\/\/|\*\.|[\w-]+\.[\w.-]+)/i.test(s));
}

export function markersIn(text) {
  return MARKERS.filter(([re]) => re.test(text)).map(([, why]) => `it mentions ${why}`);
}

// The sources page is required in both languages: the permission emails send the rights
// holders to it (launch-citations-page). So is the support page: Apple asks every store
// listing for one (launch-support-page). And so is the links file: without it, no hifth.app
// link opens the app (launch item 9). And so is the file the apps read at launch: without it,
// a bad version could not be answered until Apple reviewed a new one (launch item 21).
const REQUIRED = [
  APP_LINKS_FILE,
  APP_STATUS_FILE,
  "index.html",
  "privacy.html",
  "sources.html",
  "ar/sources.html",
  "support.html",
  "ar/support.html",
  "404.html",
  "read/index.html",
  "read/sw.js",
];

const TEXT = new Set([".html", ".js", ".css", ".json", ".webmanifest", ".svg", ".txt", ".xml"]);

/** Whether a shipped file is read as text and searched for development markers. */
export function isText(path) {
  return TEXT.has(extname(path)) || /(^|\/)_(headers|redirects)$/.test(path) || path === APP_LINKS_FILE;
}

/** On the privacy pages' paragraph that says Hifth has no accounts (apps/landing/privacy.html, ar/privacy.html). */
export const NO_ACCOUNTS_MARKER = 'data-says="no-accounts"';

/** Whether the launch file's text switches sign-in on. A file that cannot be read switches nothing on. */
function switchesSignInOn(text) {
  try {
    const on = JSON.parse(text ?? "null")?.on;
    return Array.isArray(on) && on.includes("sign-in");
  } catch {
    return false;
  }
}

/**
 * Whether the apps' privacy file (native/Hifth/Resources/PrivacyInfo.xcprivacy) lists anything
 * under "collected data". Read as text: the list is either the empty mark or holds entries.
 */
export function appListsCollectedData(privacyFileText) {
  const key = "<key>NSPrivacyCollectedDataTypes</key>";
  const at = String(privacyFileText ?? "").indexOf(key);
  if (at < 0) return false;
  return /^\s*<array>\s*<dict>/.test(privacyFileText.slice(at + key.length));
}

/**
 * @param {{path: string, text: string | null}[]} files  every file in the folder, with the text
 *   of each text file and null for pictures and fonts
 * @param {{commit?: string, shipping?: string, appCollects?: boolean}} opts  the commit being
 *   released, which the app must carry; the apps' version in native/project.yml, which the
 *   launch file must not tell to update; and whether the apps' privacy file in the repo lists
 *   anything collected (appListsCollectedData), which it must before sign-in is switched on
 * @returns {{problems: {path: string, why: string}[], files: number}}
 */
export function auditShipped(files, opts = {}) {
  const problems = [];
  const notFound = files.find((f) => f.path === "404.html");
  if (notFound?.text != null && !refusesOutsideScripts(notFound.text)) {
    problems.push({
      path: "404.html",
      why: "has no script rule of its own (a Content-Security-Policy meta tag whose script-src lets no other site in); Cloudflare answers unknown addresses with its own Cache-Control, so no-transform never reaches this page and its counting script would run here",
    });
  }
  for (const { path, text } of files) {
    const never = NEVER.find(([re, , applies = () => true]) => re.test(path) && applies(path));
    if (never) {
      problems.push({ path, why: never[1] });
      continue;
    }
    if (path === APP_LINKS_FILE) {
      for (const why of appLinksProblems(text)) problems.push({ path, why });
      continue;
    }
    if (path === APP_STATUS_FILE) {
      for (const why of appStatusProblems(text, { shipping: opts.shipping })) problems.push({ path, why });
      continue;
    }
    if (!ALLOWED.some((re) => re.test(path))) {
      problems.push({ path, why: "not on the list of files hifth.app needs (shipped.mjs, ALLOWED)" });
      continue;
    }
    if (text == null) continue;
    for (const why of markersIn(text)) problems.push({ path, why });
    if (path === "_headers" && /cross-origin-opener-policy/i.test(text)) {
      problems.push({
        path,
        why: "it sets Cross-Origin-Opener-Policy, which cuts the old address's tab off from hifth.app's, so readers could not carry their marks across (apps/web/src/moved.ts)",
      });
    }
  }
  const headers = files.find((f) => f.path === "_headers")?.text ?? "";
  // A file that keeps its address when its content changes must not be called unchanging: a
  // returning reader's browser would keep the old one for as long as the rule says, and the
  // offline worker's refresh would be answered from that same copy (found 2026-12-22, when 373
  // data files had changed under a rule that said "a year").
  const rules = headerRules(headers);
  const kept = files
    .map((f) => f.path)
    .filter((path) => !BUILD_FILE.test(path) && /\bimmutable\b/i.test(applyRules(rules, `/${path}`)["cache-control"] ?? ""));
  if (kept.length) {
    problems.push({
      path: "_headers",
      why: `it tells browsers ${kept.length} file(s) never change, and each keeps its address when its content changes, so a returning reader would keep the old one (${kept.slice(-3).join(", ")}); only the build's own scripts and styles directly under read/assets/, which get a new name each build, may say immutable`,
    });
  }
  // hifth.app's own cache (Cloudflare, in front of the upload) keeps some kinds of file by
  // default, by the file's ending. With no cache line of its own, such a file is kept there for
  // two hours and the browser is told to keep it four, so a visitor goes on getting the old one
  // after an upload (seen 2026-12-22: 18 of 20 old front-page pictures). Any line passes, since
  // a line is a choice someone made; "ask each time" is the plain one.
  // A file refused above for another reason is not counted again here.
  const alreadyRefused = new Set(problems.map((p) => p.path));
  const loose = files
    .map((f) => f.path)
    .filter((path) => !alreadyRefused.has(path) && HELD_BY_DEFAULT.test(path) && !CACHE_LINE.test(applyRules(rules, `/${path}`)["cache-control"] ?? ""));
  if (loose.length) {
    problems.push({
      path: "_headers",
      why: `${loose.length} file(s) of a kind hifth.app's own cache keeps (a picture, a style, a script, a font) have no cache line of their own, so after an upload the old one is served for up to two hours and browsers keep it four (${loose.slice(0, 3).join(", ")}${loose.length > 3 ? ", …" : ""}); give each "Cache-Control: no-cache" in _headers`,
    });
  }
  // Cloudflare rewrites a page to add its visitor-counting script unless its Cache-Control says
  // no-transform (its Web Analytics FAQ). A page rule is one with a script rule.
  for (const block of headers.split(/\n(?=\S)/)) {
    const [address] = block.trim().split("\n");
    if (!/Content-Security-Policy:/i.test(block)) continue;
    if (!/Cache-Control:[^\n]*no-transform/i.test(block)) {
      problems.push({
        path: "_headers",
        why: `the page rule for ${address.trim()} lets Cloudflare rewrite the page and add its visitor-counting script; its Cache-Control must say no-transform`,
      });
    }
  }
  // The privacy page promises to say what an account stores "before it opens". While either
  // language's page still carries the paragraph that says there are no accounts, a launch file
  // that switches sign-in on is refused. The paragraph is found by its marker, not its words.
  if (switchesSignInOn(files.find((f) => f.path === APP_STATUS_FILE)?.text)) {
    // Apple counts an account's number kept on hifth.app as collected data, so the apps'
    // privacy file names it before a reader can sign in. This reads the file in the repo: it
    // catches switching sign-in on before the file changed, not an older app a reader still has.
    if (opts.appCollects === false) {
      problems.push({
        path: APP_STATUS_FILE,
        why: "it switches sign-in on, and the apps' privacy file still lists nothing collected; add what an account keeps to native/Hifth/Resources/PrivacyInfo.xcprivacy and to the store's privacy answers first (docs/design/sign-in-privacy-draft.md)",
      });
    }
    for (const { path, text } of files) {
      if (/^(ar\/)?privacy\.html$/.test(path) && text?.includes(NO_ACCOUNTS_MARKER)) {
        problems.push({
          path,
          why: "it still says Hifth has no accounts, and the launch file in this folder switches sign-in on; put the account wording on the page first (docs/design/sign-in-privacy-draft.md), which removes the marked paragraph",
        });
      }
    }
  }
  if (headers.includes(APP_SCRIPTS_GAP)) {
    problems.push({
      path: "_headers",
      why: "the app's script rule was never filled in with the fingerprint of the script in its page; put the folder together with the release script, not by hand",
    });
  }
  const appPage = files.find((f) => f.path === "read/index.html")?.text ?? "";
  const refused = inlineScriptHashes(appPage).filter((hash) => !headers.includes(hash));
  if (refused.length) {
    problems.push({
      path: "read/index.html",
      why: `browsers would refuse ${refused.length} script(s) written into the app's page, because the app's script rule does not name them; the app would still work, but fetch the reader's language one round trip later, with a refusal in every reader's console`,
    });
  }
  const have = new Set(files.map((f) => f.path));
  for (const path of REQUIRED) {
    if (!have.has(path)) problems.push({ path, why: "missing; the site does not work without it" });
  }
  if (opts.commit) {
    const carries = files.some(
      (f) => f.path.startsWith("read/assets/") && f.path.endsWith(".js") && f.text?.includes(opts.commit),
    );
    if (!carries) {
      problems.push({
        path: "read/assets",
        why: `the app does not carry commit ${opts.commit.slice(0, 8)}, so its source-code offer would name the wrong source; rebuild from that commit`,
      });
    }
  }
  return { problems, files: files.length };
}

/**
 * The build's own scripts and styles: each gets a new name when its content changes, so a
 * browser may keep one without asking again. No other file may be called unchanging.
 */
const BUILD_FILE = /^read\/assets\/[^/]+\.(js|css)$/;
/**
 * The endings Cloudflare's cache keeps without being asked: the whole list on its "Default
 * cache behavior" page, read 2026-12-22. HTML and JSON are not on it. It also keeps a site's
 * robots.txt, by name.
 */
const HELD_BY_DEFAULT =
  /(?:^robots\.txt|\.(?:7z|apk|avi|avif|bin|bmp|bz2|class|css|csv|dmg|doc|docx|ejs|eot|eps|exe|flac|gif|gz|ico|iso|jar|jpe?g|js|midi?|mkv|mp3|mp4|ogg|otf|pdf|pict|pls|png|pptx?|ps|rar|svgz?|swf|tar|tiff?|ttf|webm|webp|woff2?|xlsx?|zip|zst))$/i;
/** A cache line that says anything beyond "do not rewrite this file". */
const CACHE_LINE = /\b(?:no-cache|no-store|private|immutable|must-revalidate|(?:s-)?max-age=\d+)\b/i;

/** One address line of a header file as a pattern: a star takes anything, a :name stops at a slash. */
function addressPattern(address) {
  if (!address.startsWith("/")) return null; // a rule for another host's name; the site has none
  const escaped = address.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${escaped.replace(/\*/g, ".*").replace(/:[A-Za-z]\w*/g, "[^/]+")}$`);
}

function headerRules(text) {
  const rules = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      rules.push({ re: addressPattern(line), lines: [] });
    } else if (rules.length) {
      const at = line.indexOf(":");
      if (line.startsWith("!")) rules.at(-1).lines.push({ drop: line.slice(1).trim().toLowerCase() });
      else if (at > 0) rules.at(-1).lines.push({ name: line.slice(0, at).trim().toLowerCase(), value: line.slice(at + 1).trim() });
    }
  }
  return rules;
}

function applyRules(rules, address) {
  const sent = {};
  for (const rule of rules) {
    if (!rule.re?.test(address)) continue;
    for (const line of rule.lines) {
      if (line.drop) delete sent[line.drop];
      else sent[line.name] = sent[line.name] ? `${sent[line.name]}, ${line.value}` : line.value;
    }
  }
  return sent;
}

/**
 * The headers a Cloudflare Pages header file gives one address, read the way the host reads it:
 * every matching rule in file order, the same header from two rules joined with a comma, and
 * "! Name" dropping what earlier rules set. Checked against what wrangler pages dev answered
 * on 2026-12-22 (shipped.test.mjs holds the file and the answers).
 *
 * @param {string} text  the header file
 * @param {string} address  such as /read/assets/manifest.json
 * @returns {Record<string, string>}  header names in lower case
 */
export function headersFor(text, address) {
  return applyRules(headerRules(text), address);
}

/** The Cache-Control a header file gives one address, or undefined when no rule sets one. */
export function cacheControlFor(text, address) {
  return headersFor(text, address)["cache-control"];
}

/** Every file under a folder, as auditShipped takes them, with the total size. */
export function readFolder(dir) {
  const files = [];
  let bytes = 0;
  const walk = (at) => {
    for (const name of readdirSync(at).sort()) {
      const full = join(at, name);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        walk(full);
        continue;
      }
      const path = relative(dir, full).split(sep).join("/");
      bytes += stat.size;
      files.push({ path, text: isText(path) ? readFileSync(full, "utf8") : null });
    }
  };
  walk(dir);
  return { files, bytes };
}
