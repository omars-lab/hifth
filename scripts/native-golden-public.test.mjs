import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The app's comparison pictures are committed to a public repository, so they
// must be taken of the public build. Taken of the pitch build, a picture of a
// verse with its note open carries The Study Quran's words in its pixels, and
// no text check can see them (native-shell.md ⑲).
const root = fileURLToPath(new URL("..", import.meta.url));

function check(flavour) {
  const bundle = mkdtempSync(join(tmpdir(), "bundle-"));
  if (flavour) writeFileSync(join(bundle, ".hifth-web-flavour"), `${flavour}\n`);
  return spawnSync("make", ["-s", "-C", root, "app-golden-public", `WEB_BUNDLE=${bundle}`], { encoding: "utf8" });
}

test("the comparison refuses the pitch build", () => {
  const r = check("pitch");
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /FLAVOUR=public/);
});

test("the comparison refuses a build that does not say which it is", () => {
  assert.notEqual(check(null).status, 0);
});

test("the comparison runs on the public build", () => {
  const r = check("public");
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

// Switching the app from the pitch build to the public one used to keep the
// pitch's private folder: the copy skipped it, and a skipped folder is also
// one the copy never deletes. The check after the copy refused it, but a
// switch should simply work.
function copy(flavour, { dist, bundle }) {
  return spawnSync("make", ["-s", "-C", root, "app-web-copy", `FLAVOUR=${flavour}`, `DIST=${dist}`, `WEB_BUNDLE=${bundle}`], {
    encoding: "utf8",
  });
}

test("switching the app from the pitch build to the public one leaves no private folder behind", () => {
  const dist = mkdtempSync(join(tmpdir(), "dist-"));
  writeFileSync(join(dist, "index.html"), "<!doctype html>");
  const bundle = mkdtempSync(join(tmpdir(), "bundle-"));
  mkdirSync(join(bundle, "assets", "private"), { recursive: true });
  writeFileSync(join(bundle, "assets", "private", "1.json"), "{}");
  writeFileSync(join(bundle, ".hifth-web-flavour"), "pitch\n");
  const r = copy("public", { dist, bundle });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(!existsSync(join(bundle, "assets", "private")));
  assert.ok(existsSync(join(bundle, "index.html")));
  assert.equal(readFileSync(join(bundle, ".hifth-web-flavour"), "utf8").trim(), "public");
});

// A walk capture on the iPad says which build it came from: the flavour, and
// the commit the web build was made from (with "+changes" when the working
// tree had changes nobody had committed). The commit has a file of its own,
// because the comparison above reads the flavour file whole.
test("the copy leaves the commit it was built from beside the flavour", () => {
  const dist = mkdtempSync(join(tmpdir(), "dist-"));
  writeFileSync(join(dist, "index.html"), "<!doctype html>");
  const bundle = mkdtempSync(join(tmpdir(), "bundle-"));
  const r = copy("public", { dist, bundle });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const head = spawnSync("git", ["-C", root, "rev-parse", "--short=8", "HEAD"], { encoding: "utf8" }).stdout.trim();
  assert.match(readFileSync(join(bundle, ".hifth-web-commit"), "utf8").trim(), new RegExp(`^${head}(\\+changes)?$`));
  assert.equal(readFileSync(join(bundle, ".hifth-web-flavour"), "utf8"), "public\n", "the flavour file holds the flavour alone");
});

// The store build leaves the recitation out, because Quran.com's terms allow
// personal use only and no permission to stream has been given (app-store-launch
// ⑥). The check is on what was copied, not on the flag that should have left it
// out: a public bundle naming the recitation's server is refused. The other
// quran.com addresses (the credit link, the word-root corpus) are not the
// recitation and stay.
function bundleWith(text) {
  const dist = mkdtempSync(join(tmpdir(), "dist-"));
  writeFileSync(join(dist, "index.html"), "<!doctype html>");
  mkdirSync(join(dist, "assets"), { recursive: true });
  writeFileSync(join(dist, "assets", "index-abc.js"), text);
  return { dist, bundle: mkdtempSync(join(tmpdir(), "bundle-")) };
}

test("the public copy refuses a bundle that still streams the recitation", () => {
  const r = copy("public", bundleWith('const u = `https://verses.quran.com/Minshawi/Murattal/mp3/${s}${a}.mp3`;'));
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /recitation/);
});

test("the public copy keeps the credit link and the word-root corpus's address", () => {
  const r = copy("public", bundleWith('const a = "https://quran.com", b = "http://corpus.quran.com";'));
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

// A source map holds the original source, so the old address in a comment or
// in code the build dropped is still in it; a map is never run.
test("the public copy does not count the source map, which is never run", () => {
  const paths = bundleWith("const ok = 1;");
  writeFileSync(join(paths.dist, "assets", "index-abc.js.map"), '{"sourcesContent":["// was https://verses.quran.com/"]}');
  const r = copy("public", paths);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("the private build keeps the recitation", () => {
  const r = copy("pitch", bundleWith('const u = "https://verses.quran.com/Minshawi/Murattal/mp3/";'));
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("a public build that itself carries the private folder is copied without it", () => {
  const dist = mkdtempSync(join(tmpdir(), "dist-"));
  mkdirSync(join(dist, "assets", "private"), { recursive: true });
  writeFileSync(join(dist, "assets", "private", "1.json"), "{}");
  const bundle = mkdtempSync(join(tmpdir(), "bundle-"));
  const r = copy("public", { dist, bundle });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(!existsSync(join(bundle, "assets", "private")));
});

// The fallback for the tajweed colours (app-store-launch ㊲): if the permission
// for their data does not come, the store build is made with NO_TAJWEED=1, and
// the copy then leaves the colours' data out of the app, not only the button.
// Without the switch, the colours stay in, as the owner chose on 2026-11-20.
function bundleWithTajweed() {
  const paths = bundleWith("const a = 1;");
  mkdirSync(join(paths.dist, "assets", "skins", "hafs-kfqc", "tajweed"), { recursive: true });
  writeFileSync(join(paths.dist, "assets", "skins", "hafs-kfqc", "tajweed", "1.json"), "{}");
  writeFileSync(join(paths.dist, "assets", "skins", "hafs-kfqc", "NOTICE.txt"), "the data's credit");
  return paths;
}

test("a store build without the tajweed colours leaves their data out", () => {
  const paths = bundleWithTajweed();
  const r = spawnSync(
    "make",
    ["-s", "-C", root, "app-web-copy", "FLAVOUR=public", "NO_TAJWEED=1", `DIST=${paths.dist}`, `WEB_BUNDLE=${paths.bundle}`],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(!existsSync(join(paths.bundle, "assets", "skins")), "the data and the notice crediting it are both left out");
  assert.ok(existsSync(join(paths.bundle, "index.html")));
});

test("the store build keeps the tajweed colours unless told to leave them out", () => {
  const paths = bundleWithTajweed();
  const r = copy("public", paths);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(paths.bundle, "assets", "skins", "hafs-kfqc", "tajweed", "1.json")));
});

// The "same root" panel is off in every build until our own root table is
// checked (owner, 2026-12-15; src/roots-in-build.ts). The web build drops the
// root files; the copy checks they really are gone, in both flavours, and keeps
// them only in a build made with ROOTS=1.
function bundleWithRoots() {
  const paths = bundleWith("const a = 1;");
  mkdirSync(join(paths.dist, "assets", "roots", "hafs-kfqc", "ayah"), { recursive: true });
  writeFileSync(join(paths.dist, "assets", "roots", "hafs-kfqc", "ayah", "1.json"), "{}");
  return paths;
}

for (const flavour of ["public", "pitch"]) {
  test(`a ${flavour} copy refuses root files the build should have left out`, () => {
    const r = copy(flavour, bundleWithRoots());
    assert.notEqual(r.status, 0, "the copy must fail");
    assert.match(r.stdout + r.stderr, /root files reached a build made without the same-root panel/);
  });
}

test("a build made with ROOTS=1 keeps its root files", () => {
  const paths = bundleWithRoots();
  const r = spawnSync(
    "make",
    ["-s", "-C", root, "app-web-copy", "FLAVOUR=public", "ROOTS=1", `DIST=${paths.dist}`, `WEB_BUNDLE=${paths.bundle}`],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(paths.bundle, "assets", "roots", "hafs-kfqc", "ayah", "1.json")));
});
