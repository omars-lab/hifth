/**
 * Where each drawn shape of a page starts, and how far the ink under a rectangle
 * moved between two copies of the same page.
 *
 * Why: a page's letters are one very long outline, each shape placed from the one
 * before. When the copy step was mended (launch item 47, 2026-12-31), letters went
 * back where the print has them, up to 5 page units from where the old copy drew
 * them. The marks placed by hand were dragged onto the old ink, so each has to
 * move with the ink it was put on.
 */

/** Where each shape of a path starts, absolute. */
export function starts(d) {
  const toks = d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) ?? [];
  const size = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
  const out = [];
  let x = 0, y = 0, sx = 0, sy = 0, cmd = "", i = 0;
  while (i < toks.length) {
    if (/^[a-z]$/i.test(toks[i])) cmd = toks[i++];
    const c = cmd.toLowerCase();
    if (c === "z") { x = sx; y = sy; continue; }
    const a = toks.slice(i, i + size[c]).map(Number);
    i += size[c];
    const [ox, oy] = cmd === c ? [x, y] : [0, 0];
    if (c === "h") x = ox + a[0];
    else if (c === "v") y = oy + a[0];
    else { x = ox + a.at(-2); y = oy + a.at(-1); }
    if (c === "m") { sx = x; sy = y; out.push([x, y]); cmd = cmd === "m" ? "l" : "L"; }
  }
  return out;
}

/** A page's letter outline: its longest path. */
export function letterOutline(svg) {
  let best = "";
  for (const [, d] of svg.matchAll(/<path[^>]* d="([^"]*)"/g)) if (d.length > best.length) best = d;
  return best;
}

const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1];

/**
 * Each shape's start on the old page, with how far it moved to the new one.
 *
 * The shapes come in the same order in both. The move grows from shape to shape
 * and drops back to nothing wherever the old copy happened to state a place in
 * full, so a jump between neighbours is real. A copy may also drop or keep a
 * stray shape: then the pairing slips once, at the place that leaves the least
 * movement over the whole page.
 */
export function shapeMoves(oldStarts, newStarts) {
  const slip = newStarts.length - oldStarts.length;
  const move = (i, s) => {
    const to = newStarts[i + s];
    return to ? [to[0] - oldStarts[i][0], to[1] - oldStarts[i][1]] : null;
  };
  let at = oldStarts.length;
  if (slip) {
    const far = (i, s) => { const m = move(i, s); return m ? Math.hypot(...m) : 1e3; };
    // The cost of slipping at the very start, then at each later shape.
    let cost = oldStarts.reduce((sum, _, i) => sum + far(i, slip), 0);
    let best = cost;
    at = 0;
    for (let i = 0; i < oldStarts.length; i += 1) {
      cost += far(i, 0) - far(i, slip);
      if (cost < best) { best = cost; at = i + 1; }
    }
  }
  return oldStarts.map(([x, y], i) => ({ x, y, move: move(i, i < at ? 0 : slip) ?? [0, 0] }));
}

/**
 * How far the ink under `rect` ([x, y, w, h], on the old page) moved: the middle
 * move of the shapes that start in it, or of the three nearest when none does.
 */
export function moveUnder(moves, [x, y, w, h], margin = 0.5) {
  const cx = x + w / 2, cy = y + h / 2;
  let under = moves.filter((m) => m.x >= x - margin && m.x <= x + w + margin && m.y >= y - margin && m.y <= y + h + margin);
  if (!under.length) under = [...moves].sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)).slice(0, 3);
  if (!under.length) throw new Error("the page has no drawn shapes to measure a move from");
  return [median(under.map((m) => m.move[0])), median(under.map((m) => m.move[1]))];
}
