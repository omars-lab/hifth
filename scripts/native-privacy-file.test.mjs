import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Apple asks every app to say, in its privacy file, which of a short list of
// system features it uses and why ("required reason API"):
// https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api
// An upload that uses one and does not list it is not accepted.
//
// What this holds: a feature the app's own Swift code names is listed in the
// privacy file with a reason. The release check holds the other half (a feature
// listed with no reason). It is a search for the features' usual names in our
// own code, so it catches the honest slip of adding one and forgetting the
// file; it does not look inside Apple's frameworks or a packaged library.
const root = fileURLToPath(new URL("..", import.meta.url));
const sources = join(root, "native", "Hifth");

/** Each feature Apple asks about, and the names our code would use to reach it. */
const FEATURES = [
  { category: "NSPrivacyAccessedAPICategoryUserDefaults", plain: "saved settings", names: /\bUserDefaults\b|@AppStorage\b/ },
  {
    category: "NSPrivacyAccessedAPICategoryFileTimestamp",
    plain: "file dates",
    names: /\bcreationDate\b|\bmodificationDate\b|\bcontentModificationDateKey\b|\bcreationDateKey\b|\bfileModificationDate\b|\bgetattrlist\b|\bfstat\(|\blstat\(/,
  },
  { category: "NSPrivacyAccessedAPICategorySystemBootTime", plain: "the time since start-up", names: /\bsystemUptime\b|\bmach_absolute_time\b/ },
  {
    category: "NSPrivacyAccessedAPICategoryDiskSpace",
    plain: "free disk space",
    names: /\bvolumeAvailableCapacity\w*|\bsystemFreeSize\b|\bsystemSize\b|\bstatfs\(|\bstatvfs\(/,
  },
  { category: "NSPrivacyAccessedAPICategoryActiveKeyboards", plain: "the keyboard list", names: /\bactiveInputModes\b/ },
];

const swiftFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? swiftFiles(join(dir, entry.name)) : entry.name.endsWith(".swift") ? [join(dir, entry.name)] : [],
  );

/** The code with its comments taken out, so a comment that says "no UserDefaults here" counts for nothing. */
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");

const privacyFile = () =>
  JSON.parse(
    spawnSync("plutil", ["-convert", "json", "-o", "-", join(sources, "Resources", "PrivacyInfo.xcprivacy")], { encoding: "utf8" }).stdout || "null",
  );

test("every system feature Apple asks a reason for, that the app's own code uses, is in the privacy file with a reason", () => {
  const file = privacyFile();
  assert.ok(file, "the privacy file could not be read as a settings list");
  const listed = new Map((file.NSPrivacyAccessedAPITypes ?? []).map((api) => [api.NSPrivacyAccessedAPIType, api.NSPrivacyAccessedAPITypeReasons ?? []]));
  const files = swiftFiles(sources);
  assert.ok(files.length > 10, "the app's Swift files were not found");
  const missing = [];
  for (const feature of FEATURES) {
    const users = files.filter((path) => feature.names.test(code(readFileSync(path, "utf8"))));
    if (users.length === 0) continue;
    if (!(listed.get(feature.category) ?? []).length) {
      missing.push(`${feature.plain} (${feature.category}), used in ${users.map((p) => p.slice(sources.length + 1)).join(", ")}`);
    }
  }
  assert.deepEqual(missing, [], "add each to native/Hifth/Resources/PrivacyInfo.xcprivacy with Apple's reason code");
});

test("the privacy file lists no feature the app's own code does not use", () => {
  const file = privacyFile();
  const files = swiftFiles(sources).map((path) => code(readFileSync(path, "utf8")));
  const unused = (file.NSPrivacyAccessedAPITypes ?? [])
    .map((api) => api.NSPrivacyAccessedAPIType)
    .filter((category) => {
      const feature = FEATURES.find((f) => f.category === category);
      return !feature || !files.some((text) => feature.names.test(text));
    });
  assert.deepEqual(unused, [], "a feature is listed that this test does not know or the code does not use");
});

test("saved settings are listed for the app's own use only (Apple's reason CA92.1)", () => {
  const entry = (privacyFile().NSPrivacyAccessedAPITypes ?? []).find((api) => api.NSPrivacyAccessedAPIType === "NSPrivacyAccessedAPICategoryUserDefaults");
  assert.deepEqual(entry?.NSPrivacyAccessedAPITypeReasons, ["CA92.1"]);
});

test("the file's own opening note does not say the app uses no saved settings", () => {
  const text = readFileSync(join(sources, "Resources", "PrivacyInfo.xcprivacy"), "utf8");
  assert.doesNotMatch(text, /none of the system features Apple asks a reason for/);
});
