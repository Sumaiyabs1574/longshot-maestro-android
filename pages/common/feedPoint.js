// Point on the live feed for the current layout. Sets output.feedPoint from env P (a portrait point,
// 'x%,y%' or pixels 'x,y') and the optional env LAYOUT.
// Portrait (default): P unchanged.
// LAYOUT=split: in Split Screen the camera panel is the portrait feed moved up by 584 px, same size
// (portrait feed [0,935][1080,1543], split panel [0,351][1080,958]; SM-A135F 1080x2408, app 5.4.5,
// measured 2026-11-06). So a portrait feed point maps to the same spot of the picture by y - 584 px.
// Returned in pixels, because Maestro only takes whole-number percentages.
var p = String(P);
var split = (typeof LAYOUT !== 'undefined') && String(LAYOUT).toLowerCase() === 'split';
if (!split) {
  output.feedPoint = p;
} else {
  var m = /^\s*([0-9.]+)(%?)\s*,\s*([0-9.]+)(%?)\s*$/.exec(p);
  if (!m) { throw 'feedPoint: cannot read point ' + p; }
  var x = m[2] ? Math.round(parseFloat(m[1]) * 10.80) : Math.round(parseFloat(m[1]));
  var y = m[4] ? Math.round(parseFloat(m[3]) * 24.08) : Math.round(parseFloat(m[3]));
  output.feedPoint = x + ',' + (y - 584);
}
