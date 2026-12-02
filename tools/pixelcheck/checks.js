// Pixel checks for things Maestro cannot read (they are drawn on the feed or have no accessibility label).
// Each check takes a decoded image { width, height, data(RGBA) } and params, and returns
// { ok: boolean, detail: string, ...facts }.
// Colours were measured on SM-A135F (1080x2408), app 5.4.5.

const COLOURS = {
  // shot marker fill colours (marker colour menu)
  green: [48, 116, 60],
  // UI
  orange: [255, 76, 21],      // selected unit chip / active toggle
  chipOff: [38, 57, 74],      // unselected unit chip on the Measurement dialog
  red: [255, 0, 0],
  white: [255, 255, 255],
  black: [0, 0, 0],
  background: [3, 11, 26],    // app background behind the feed
};

function parseColour(c) {
  if (!c) return null;
  if (Array.isArray(c)) return c;
  const s = String(c).trim().toLowerCase();
  if (COLOURS[s]) return COLOURS[s];
  const m = s.match(/^#?([0-9a-f]{6})$/);
  if (m) return [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16));
  const parts = s.split(/[ ,]+/).map(Number);
  if (parts.length === 3 && parts.every(n => n >= 0 && n <= 255)) return parts;
  throw new Error('unknown colour: ' + c);
}

// "46%" -> px along that axis; "496" -> 496
function coord(v, size) {
  const s = String(v).trim();
  if (s.endsWith('%')) return Math.round(parseFloat(s) / 100 * size);
  return Math.round(parseFloat(s));
}
function point(p, im) {
  const [x, y] = String(p).split(',');
  return [coord(x, im.width), coord(y, im.height)];
}
// region "x1%,y1%,x2%,y2%" (default: whole screen without status bar, app bar and bottom toolbar)
function region(r, im) {
  const s = r || '0%,9%,100%,92%';
  const [a, b, c, d] = String(s).split(',');
  return [coord(a, im.width), coord(b, im.height), coord(c, im.width), coord(d, im.height)];
}

function px(im, x, y) {
  const o = (y * im.width + x) * 4;
  return [im.data[o], im.data[o + 1], im.data[o + 2]];
}
function dist(a, b) {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

// Marker colours as FAMILIES (hue range): markers can be semi-transparent (marker opacity setting), so the
// exact RGB changes with the picture behind them (measured: green marker from 62,134,82 to 94,177,139).
// A hex / rgb colour instead matches by distance (tolerance).
const FAMILIES = {
  green: [90, 170], blue: [195, 250], red: [-15, 15], orange: [15, 40], yellow: [45, 65],
};
function hsv(c) {
  const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  if (h > 180) h -= 360;
  return [h, mx ? d / mx : 0, mx];
}
function colourMatcher(name, tol) {
  const fam = FAMILIES[String(name).toLowerCase()];
  if (fam) return c => { const [h, s, v] = hsv(c); return h >= fam[0] && h <= fam[1] && s >= 0.25 && v >= 0.3; };
  const col = parseColour(name);
  return c => dist(c, col) <= tol;
}

// ---- shot markers ------------------------------------------------------------------------------
// Markers are filled discs (default ~52 px wide) with a white number. Finds blobs of the marker colour.
function findMarkers(im, p) {
  const match = colourMatcher(p.color || 'green', Number(p.tolerance || 45));
  const [x1, y1, x2, y2] = region(p.region, im);
  const step = 2;
  const W = Math.ceil((x2 - x1) / step), H = Math.ceil((y2 - y1) / step);
  const mask = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = x1 + i * step, y = y1 + j * step;
    if (x >= im.width || y >= im.height) continue;
    if (match(px(im, x, y))) mask[j * W + i] = 1;
  }
  const seen = new Uint8Array(W * H);
  const blobs = [];
  const stack = [];
  for (let k = 0; k < W * H; k++) {
    if (!mask[k] || seen[k]) continue;
    let n = 0, minx = 1e9, miny = 1e9, maxx = -1, maxy = -1;
    stack.push(k); seen[k] = 1;
    while (stack.length) {
      const q = stack.pop();
      const i = q % W, j = (q / W) | 0;
      n++; if (i < minx) minx = i; if (i > maxx) maxx = i; if (j < miny) miny = j; if (j > maxy) maxy = j;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ii = i + di, jj = j + dj;
        if (ii < 0 || jj < 0 || ii >= W || jj >= H) continue;
        const qq = jj * W + ii;
        if (mask[qq] && !seen[qq]) { seen[qq] = 1; stack.push(qq); }
      }
    }
    const w = (maxx - minx + 1) * step, h = (maxy - miny + 1) * step;
    const fill = n / ((maxx - minx + 1) * (maxy - miny + 1));
    // a marker disc: roughly square, 16-200 px wide, filled 45-95 % (the number is a hole)
    if (w >= 16 && h >= 16 && w <= 200 && h <= 200 && w / h > 0.8 && w / h < 1.25 && fill > 0.45 && fill < 0.95) {
      const b = { x: x1 + Math.round((minx + maxx + 1) / 2 * step), y: y1 + Math.round((miny + maxy + 1) / 2 * step), w, h, area: n * step * step };
      const shape = discShape(im, b, match);
      if (shape.ok || p.loose === 'true') blobs.push({ ...b, white: shape.white });
    }
  }
  return blobs;
}

// A real marker is a round disc of ONE even colour with a white number in the middle. Things in the camera
// picture that happen to be the same colour (a green jumper, a leaf) are irregular and have no white digit.
function discShape(im, b, match) {
  const r = Math.min(b.w, b.h) / 2;
  let inside = 0, inCol = 0, inWhite = 0, corner = 0, cornerCol = 0;
  for (let y = Math.round(b.y - b.h / 2); y < b.y + b.h / 2; y++) {
    for (let x = Math.round(b.x - b.w / 2); x < b.x + b.w / 2; x++) {
      if (x < 0 || y < 0 || x >= im.width || y >= im.height) continue;
      const d = Math.hypot(x - b.x, y - b.y);
      const c = px(im, x, y);
      if (d <= r * 0.85) {
        inside++;
        if (match(c)) inCol++;
        else if (c[0] > 190 && c[1] > 190 && c[2] > 190) inWhite++;
      } else if (d >= r * 1.1) {
        corner++;
        if (match(c)) cornerCol++;
      }
    }
  }
  const fCol = inCol / inside, fWhite = inWhite / inside, fCorner = corner ? cornerCol / corner : 0;
  // disc: >= 88 % of the inner circle is marker colour or white digit; white digit 3-40 %; corners not marker colour
  const ok = (fCol + fWhite) >= 0.88 && fWhite >= 0.03 && fWhite <= 0.4 && fCorner < 0.35;
  return { ok, white: Math.round(fWhite * 100) };
}

function markers(im, p) {
  const found = findMarkers(im, p);
  const near = Number(p.near || 30);
  const list = found.map(b => `(${b.x},${b.y} ${b.w}px)`).join(' ') || 'none';
  const problems = [];
  if (Number(p.count) === 0 || p.notAt) { const nf = needFeed(im, p); if (nf) problems.push(nf); }
  if (p.count !== undefined && found.length !== Number(p.count)) problems.push(`expected ${p.count} marker(s), found ${found.length}`);
  if (p.min !== undefined && found.length < Number(p.min)) problems.push(`expected at least ${p.min} marker(s), found ${found.length}`);
  const pts = s => (s ? String(s).split(/\s*[;|]\s*/).filter(Boolean) : []);
  for (const q of pts(p.at)) {
    const [x, y] = point(q, im);
    if (!found.some(b => Math.hypot(b.x - x, b.y - y) <= near)) problems.push(`no marker at ${q} (${x},${y})`);
  }
  for (const q of pts(p.notAt)) {
    const [x, y] = point(q, im);
    if (found.some(b => Math.hypot(b.x - x, b.y - y) <= near)) problems.push(`unexpected marker at ${q} (${x},${y})`);
  }
  return { ok: problems.length === 0, detail: (problems.join('; ') || 'ok') + ` | markers found: ${list}`, markers: found };
}

// ---- colour at a point (selected chip, switch, swatch) -----------------------------------------
function colour(im, p) {
  const [x, y] = point(p.at, im);
  const r = Number(p.radius || 4);
  let s = [0, 0, 0], n = 0;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const c = px(im, Math.min(im.width - 1, Math.max(0, x + dx)), Math.min(im.height - 1, Math.max(0, y + dy)));
    s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n++;
  }
  const avg = s.map(v => Math.round(v / n));
  const tol = Number(p.tolerance || 45);
  const problems = [];
  if (p.is) { const d = dist(avg, parseColour(p.is)); if (d > tol) problems.push(`colour at ${p.at} is rgb(${avg}) not ${p.is} (distance ${Math.round(d)})`); }
  if (p.not) { const d = dist(avg, parseColour(p.not)); if (d <= tol) problems.push(`colour at ${p.at} is ${p.not} (rgb(${avg})) but should not be`); }
  return { ok: problems.length === 0, detail: problems.join('; ') || `rgb(${avg}) at ${p.at} ok`, rgb: avg };
}

// ---- grid overlay -----------------------------------------------------------------------------
// The camera picture sits in a band; find it (rows that are not the plain app background).
function feedBand(im, p) {
  if (p.region) return region(p.region, im);
  return findFeed(im).box;
}
// The camera picture: rows (between app bar and toolbar) where most sample columns are not plain background.
// found=false when no picture is shown (feed still loading / black), so "hidden" checks cannot pass by accident.
function findFeed(im) {
  const bg = COLOURS.background;
  const xs = [0.1, 0.3, 0.5, 0.7, 0.9].map(f => Math.round(f * im.width));
  let top = -1, bottom = -1;
  const y0 = Math.round(im.height * 0.09), y1 = Math.round(im.height * 0.92);
  for (let y = y0; y < y1; y++) {
    const nonBg = xs.filter(x => dist(px(im, x, y), bg) > 25).length;
    if (nonBg >= 3) { if (top < 0) top = y; bottom = y; }
  }
  if (top < 0 || bottom - top < im.height * 0.08) return { found: false, box: [0, y0, im.width, y1] };
  return { found: true, box: [0, top, im.width, bottom] };
}

function feed(im, p) {
  const f = findFeed(im);
  const expect = String(p.expect || 'visible');
  const ok = expect === 'visible' ? f.found : !f.found;
  return { ok, detail: f.found ? `camera picture shown in y ${f.box[1]}-${f.box[3]}` : 'no camera picture on screen (loading or black)', feed: f };
}
// For checks that expect something to be ABSENT: only meaningful when the picture is actually on screen.
function needFeed(im, p) {
  if (String(p.requireFeed || 'true') === 'false') return null;
  return findFeed(im).found ? null : 'no camera picture on screen (feed loading or black), so absence cannot be proven';
}

// Counts straight vertical and horizontal lines of the grid colour across the feed band.
function gridLines(im, p) {
  const col = parseColour(p.color || 'red');
  const [x1, y1, x2, y2] = feedBand(im, p);
  // A pixel is "line" when it is clearly closer to the grid colour than the pixels 3 px either side
  // (lines are thin and semi-transparent over a changing picture).
  const tint = c => -dist(c, col);
  const colFrac = [], rowFrac = [];
  for (let x = x1 + 3; x < x2 - 3; x++) {
    let hit = 0, n = 0;
    for (let y = y1; y < y2; y += 2) {
      const t = tint(px(im, x, y)), l = tint(px(im, x - 3, y)), r = tint(px(im, x + 3, y));
      if (t - Math.max(l, r) > Number(p.contrast || 12)) hit++;
      n++;
    }
    colFrac.push(hit / n);
  }
  for (let y = y1 + 3; y < y2 - 3; y++) {
    let hit = 0, n = 0;
    for (let x = x1; x < x2; x += 2) {
      const t = tint(px(im, x, y)), u = tint(px(im, x, y - 3)), d = tint(px(im, x, y + 3));
      if (t - Math.max(u, d) > Number(p.contrast || 12)) hit++;
      n++;
    }
    rowFrac.push(hit / n);
  }
  const minFrac = Number(p.minFraction || 0.5);
  const peaks = arr => { let c = 0; for (let i = 0; i < arr.length; i++) if (arr[i] >= minFrac && (i === 0 || arr[i - 1] < minFrac)) c++; return c; };
  return { band: [x1, y1, x2, y2], vertical: peaks(colFrac), horizontal: peaks(rowFrac) };
}

function grid(im, p) {
  const g = gridLines(im, p);
  const lines = g.vertical + g.horizontal;
  const problems = [];
  const expect = String(p.expect || 'visible');
  if (expect === 'visible' && (g.vertical < 1 || g.horizontal < 1)) problems.push('no grid lines found on the feed');
  if (expect === 'hidden') { const nf = needFeed(im, p); if (nf) problems.push(nf); }
  if (expect === 'hidden' && lines > 0) problems.push(`grid lines still on the feed (${g.vertical} vertical, ${g.horizontal} horizontal)`);
  if (p.minLines !== undefined && lines < Number(p.minLines)) problems.push(`expected at least ${p.minLines} grid lines, found ${lines}`);
  return { ok: problems.length === 0, detail: (problems.join('; ') || 'ok') + ` | ${g.vertical} vertical + ${g.horizontal} horizontal lines in band y ${g.band[1]}-${g.band[3]}`, ...g };
}

// ---- compare with an earlier capture (live feed moving, markers unchanged) -----------------------
function diff(a, b, p) {
  if (a.width !== b.width || a.height !== b.height) return { mean: 255 };
  const [x1, y1, x2, y2] = p.region ? region(p.region, a) : feedBand(a, p);
  let s = 0, n = 0;
  for (let y = y1; y < y2; y += 3) for (let x = x1; x < x2; x += 3) {
    s += dist(px(a, x, y), px(b, x, y)); n++;
  }
  return { mean: n ? s / n : 0, region: [x1, y1, x2, y2] };
}
function compare(im, p, earlier) {
  if (!earlier) return { ok: false, detail: `no earlier capture saved as "${p.with}"` };
  const d = diff(earlier, im, p);
  const limit = Number(p.threshold || 6);
  const problems = [];
  const expect = String(p.expect || 'changed');
  if (expect === 'changed' && d.mean < limit) problems.push(`picture did not change since "${p.with}" (mean difference ${d.mean.toFixed(1)} < ${limit})`);
  if (expect === 'changed') { const nf = needFeed(im, p); if (nf) problems.push(nf); }
  if (expect === 'same' && d.mean >= limit) problems.push(`picture changed since "${p.with}" (mean difference ${d.mean.toFixed(1)} >= ${limit})`);
  return { ok: problems.length === 0, detail: problems.join('; ') || `mean difference ${d.mean.toFixed(1)} (${expect})`, mean: d.mean };
}

module.exports = { feed, markers, colour, grid, compare, findMarkers, gridLines, parseColour, COLOURS };
