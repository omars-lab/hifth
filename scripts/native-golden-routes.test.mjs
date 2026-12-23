// The apps' saved comparison pictures (native/shots/baseline/) are what notices
// when the real app's look changes. Until 2026-12-23 there were four, three of
// the iPad and one of the iPhone, and none of the Mac app (the-apps.md, item 9).
// These hold the list of pictures to the files: every place named has its saved
// picture, every saved picture is of a place named, and the Mac is one of them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const make = readFileSync(new URL("../native/Makefile.native", import.meta.url), "utf8");
const saved = readdirSync(new URL("../native/shots/baseline/", import.meta.url)).filter((f) => f.endsWith(".png")).sort();

/** The places a make variable lists, as the make file writes them. */
function places(name) {
  const m = new RegExp(`^${name}\\s*\\?=\\s*(.+)$`, "m").exec(make);
  return m ? m[1].trim().split(/\s+/) : [];
}

/** The file name the make file gives a place: its own sed line, read from the recipe. */
function fileName(kind, place) {
  return `${kind}-${place.replace(/^\//, "").replace(/[/:?=]/g, "_")}.png`;
}

test("the make file's own naming rule is the one this test copies", () => {
  // If the recipe's rule changes, fileName above must change with it.
  assert.equal((make.match(/sed 's#\^\/##; s#\[\/:\?=\]#_#g'/g) ?? []).length, 3, "one naming line each for the iPad, the iPhone and the Mac");
});

test("the Mac app has a saved picture too, taken at a fixed window size, in the light look, in English", () => {
  assert.ok(places("GOLDEN_MAC_ROUTES").length >= 1, "GOLDEN_MAC_ROUTES names at least one place");
  assert.match(places("GOLDEN_MAC_WINDOW").join(" "), /^\d+x\d+$/);
  const start = make.indexOf("\napp-golden-shots:");
  const recipe = make.slice(start, make.indexOf("\n\n", start));
  const mac = recipe.slice(recipe.indexOf("$(GOLDEN_MAC_ROUTES)"));
  assert.match(mac, /app-shot TARGET=mac /);
  // The laptop's own settings must not change the picture.
  assert.match(mac, /WINDOW=\$\(GOLDEN_MAC_WINDOW\)/);
  assert.match(mac, /APPEARANCE=light/);
  assert.match(mac, /LOCALE=en/);
  // Saved at the window's size whatever the screen draws at.
  assert.match(mac, /-resize \$\(GOLDEN_MAC_WINDOW\)/);
});

test("every place named has its saved picture, and every saved picture is of a place named", () => {
  const named = [
    ...places("GOLDEN_ROUTES").map((p) => fileName("ipad", p)),
    ...places("GOLDEN_IPHONE_ROUTES").map((p) => fileName("iphone", p)),
    ...places("GOLDEN_MAC_ROUTES").map((p) => fileName("mac", p)),
  ].sort();
  assert.ok(named.some((f) => f.startsWith("mac-")), "a picture of the Mac app is named");
  assert.deepEqual(saved, named);
});
