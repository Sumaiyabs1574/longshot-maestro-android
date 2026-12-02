// Tap points in the "Blinker Shot Settings" sheet (portrait, SM-A135F 1080x2408, app 5.4.5, measured 2026-11-10).
// Nothing in the sheet has a label. Env NAME = one of the names below; for 'duration' also env VALUE (5-20 s);
// for 'snapshot' also env INDEX (1 = oldest = leftmost) and env COUNT (snapshots in the timeline).
//   close        X, top right                                  [ ~1006,1612 ]
//   timer        timed Duration (orange when selected)         [  930,1748 ]
//   infinite     Infinite blink (the "oo" icon)                [  998,1748 ]
//   captureOnMark  the switch (OFF = grey, ON = orange)        [  994,1962 ]
//   duration     slider: 16 ticks from x 55 (5 s) to x 1025 (20 s), 64.7 px per second, track at y 1840;
//                tapping a tick sets that value (10 s default; it goes back to 10 when the app restarts)
//   snapshot     timeline thumbnails at y ~2208, 242 px wide, every 265 px, OLDEST on the left. Up to 3 sit at
//                x 163 / 427 / 692; with 4 or more the strip is scrolled to the end, so the last 4 sit at
//                x 121 / 386 / 651 / 917 (older ones are off screen). Tapping one selects it (check mark).
//   outside      the feed above the sheet; a tap there closes the sheet
var W = 1080, H = 2408;
function pct(x, y) { return Math.round(100 * x / W) + '%,' + Math.round(100 * y / H) + '%'; }
var fixed = { close: [1006, 1612], timer: [930, 1748], infinite: [998, 1748], captureOnMark: [994, 1962], outside: [540, 600] };
var name = String(NAME);
if (name in fixed) {
  output.blinkerPanelPoint = pct(fixed[name][0], fixed[name][1]);
} else if (name === 'duration') {
  var v = parseInt(VALUE, 10);
  if (!(v >= 5 && v <= 20)) { throw 'blinkerPanelPoint: duration VALUE must be 5-20, got ' + VALUE; }
  output.blinkerPanelPoint = pct(55 + (v - 5) * 64.7, 1840);
} else if (name === 'snapshot') {
  var i = parseInt(INDEX, 10), n = parseInt(COUNT, 10);
  if (!(i >= 1 && i <= n)) { throw 'blinkerPanelPoint: snapshot INDEX ' + INDEX + ' not in 1..' + COUNT; }
  var x;
  if (n <= 3) { x = 163 + (i - 1) * 265; }
  else { var first = n - 3; if (i < first) { throw 'blinkerPanelPoint: snapshot ' + i + ' of ' + n + ' is scrolled off screen'; } x = 121 + (i - first) * 265; }
  output.blinkerPanelPoint = pct(x, 2208);
} else {
  throw 'blinkerPanelPoint: unknown NAME ' + NAME;
}
