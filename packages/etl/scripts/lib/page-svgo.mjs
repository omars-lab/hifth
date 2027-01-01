/**
 * The svgo config the copy step shrinks every page with, read from the pin so the recipe and
 * the hashes it produced travel together.
 *
 * `disabled` turns three preset-default plugins off: collapseGroups (flattens the outer
 * transform matrix the stage's coordinate model assumes), removeUnknownsAndDefaults (strips
 * the `number`/`surah`/`ayah` attributes the resolver reads), and cleanupIds (renames
 * `verse-*`, which is the anchor).
 *
 * `paths` sets options of the path rewriter. straightCurves stays off: it turns a nearly
 * straight curve into a line, the small errors add up along an outline that holds a whole
 * page's letters, and whole lines of text end up off where the Complex drew them (launch
 * item 47). makeArcs is off with it: it saves nothing once compressed and moves the ink a
 * little more.
 */
export function svgoConfig(pin) {
  const overrides = {};
  for (const name of pin.svgo.disabled) overrides[name] = false;
  if (pin.svgo.paths) overrides.convertPathData = { floatPrecision: pin.svgo.floatPrecision, ...pin.svgo.paths };
  return {
    multipass: pin.svgo.multipass,
    floatPrecision: pin.svgo.floatPrecision,
    plugins: [{ name: "preset-default", params: { overrides } }],
  };
}
