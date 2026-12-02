// Screen points inside "Shot Marker Settings" (no accessibility labels). SM-A135F portrait, build 2026-10-28.
// Colour swatches left to right: Red, Blue, Green, Orange, Pink, Purple (y 85 %).
// Numbering: CONTINUOUS (default) and PER GROUP (y 94 %). Marker size slider track x 47-96 % at y 89 %.
// Sets output.panelPoint from env COLOUR or MODE.
// Split Screen uses the same portrait panel. LANDSCAPE (env LAYOUT=landscape, measured 2026-11-06): a centred
// panel, swatches at y 52 %, numbering at y 73 % (CONTINUOUS x 50 %, PER GROUP x 63 %).
var landscape = (typeof LAYOUT !== 'undefined' && String(LAYOUT).toLowerCase() === 'landscape');
var colours = { red: 6, blue: 15, green: 24, orange: 32, pink: 41, purple: 50 };
var modes = { 'continuous': 54, 'per group': 82 };
var colourY = 85, modeY = 94;
if (landscape) {
  colours = { red: 30, blue: 34, green: 38, orange: 41, pink: 45, purple: 49 };
  modes = { 'continuous': 50, 'per group': 63 };
  colourY = 52; modeY = 73;
}
if (typeof COLOUR !== 'undefined' && COLOUR !== '') {
  var x = colours[String(COLOUR).toLowerCase()];
  if (x === undefined) { throw 'markerPanel: unknown COLOUR ' + COLOUR; }
  output.panelPoint = x + '%,' + colourY + '%';
} else if (typeof MODE !== 'undefined' && MODE !== '') {
  var m = modes[String(MODE).toLowerCase()];
  if (m === undefined) { throw 'markerPanel: unknown MODE ' + MODE; }
  output.panelPoint = m + '%,' + modeY + '%';
} else {
  throw 'markerPanel: pass COLOUR or MODE';
}
