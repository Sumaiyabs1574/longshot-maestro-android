// Screen points of the unlabelled stream controls and of the full-flow shots, per screen layout.
// Sets output.layoutPoint from env NAME and the optional env LAYOUT:
//   'portrait' (default) | 'landscape' | 'split' (Split Screen in portrait: Target View above, Shooter View below).
// All measured on SM-A135F with app 5.4.5 (portrait 1080x2408; landscape = Maestro LANDSCAPE_RIGHT, 2408x1080).
// portrait: the values the pages used before.
// landscape (measured 2026-11-06): the bottom bar keeps its order but sits at y 91 %; the MEASUREMENT menu
//   is a centred panel WITHOUT an X - a tap outside it (left margin, off the feed) closes it.
// split (measured 2026-11-06): toolbar, bottom bar and MEASUREMENT menu are exactly where they are in
//   portrait. The camera panel is y 15-40 %; the Point of Aim lands at its centre (50 %,27 %) and the Shot
//   Marker Card covers its right side (x 57-97 %, y 16-31 %), so the shots go left of the card, off the PoA.
var P = {
  portrait: {
    undo: '38%,96%',
    capture: '50%,96%',
    markerDot: '27%,96%',
    markerPanelClose: '93%,77%',
    measurementRuler: '71%,6%',
    menuClose: '93%,10%',
    menuQuit: '92%,15%',
    shot1: '46%,46%',
    shot2: '54%,48%',
    shot3: '50%,54%',
    shotOtherGroup: '20%,45%',
    card: '90%,21%',              // expanded card's first value row and the collapsed chip: a tap toggles
    noteToggle: '93%,30%',        // NOTE "+" / "^" of the (first) expanded card
    noteBox: '77%,33%',           // the "Add a note..." box once NOTE is open
    addPoa: '63%,6%',             // "+" next to the PoA counter
    galleryTab: '50%,94%',        // Gallery in the app's bottom navigation (camera list)
    galleryFirst: '17%,30%',      // first thumbnail of the Gallery grid
    sizeUp: '88%,89%',            // Shot Marker Settings: size track near its right end
    opacityButton: '88%,84%',     // Shot Marker Settings: opacity dropdown
    opacity70: '69%,79%'          // opacity list: the row two below the current value (50 % -> 70 %)
  },
  landscape: {
    undo: '44%,91%',              // [990,922][1106,1038]
    capture: '49%,91%',           // [1116,925][1227,1035]
    markerDot: '38%,91%',         // [864,922][980,1038]
    markerPanelClose: '67%,34%',  // X of Shot Marker Settings (centred panel)
    measurementRuler: '79%,7%',   // [1864,37][1938,110]
    menuClose: '4%,37%',          // no X in landscape: empty left margin, outside the menu and the feed
    menuQuit: '72%,10%',          // power button of the menu
    shot1: '46%,46%',             // feed [212,0][2132,1080], PoA at 49 %,50 %, card at x 78-96 %
    shot2: '54%,48%',
    shot3: '50%,54%',
    shotOtherGroup: '30%,45%',
    // measured 2026-11-09:
    card: '91%,22%',              // expanded card header [1892,179][2306,536] and collapsed chip [2151,192][2306,276]
    noteToggle: '94%,46%',        // NOTE "+" / "^" [1903,473][2296,525]
    noteBox: '87%,58%',           // "Add a note..." EditText [1913,551][2285,709]
    addPoa: '75%,7%',             // "+" inside the PoA counter [1706,37][1861,110]
    galleryTab: '49%,86%',        // camera list bottom navigation, centred: Gallery [1098,889][1245,968]
    galleryFirst: '11%,64%',      // first thumbnail [42,478][469,904]
    sizeUp: '66%,61%',            // size track x 1130-1655 at y 660 (centred panel)
    opacityButton: '65%,51%',     // "50%" button [1480,515][1654,585]
    opacity70: '57%,78%'          // list opens below the button: current value at y 675, +10 % 759, +20 % 843
  },
  split: {
    undo: '38%,96%',
    capture: '50%,96%',
    markerDot: '27%,96%',
    markerPanelClose: '93%,77%',
    measurementRuler: '71%,6%',
    menuClose: '93%,10%',
    menuQuit: '92%,15%',
    // Shots are given as PORTRAIT feed points: placeShotMarker.yaml moves them into the camera panel
    // (../common/feedPoint.js, y - 584 px), landing at about 42 %,22 % / 50 %,24 % / 46 %,30 % / 20 %,27 %.
    shot1: '42%,46%',
    shot2: '50%,48%',
    shot3: '46%,54%',
    shotOtherGroup: '20%,51%'
  }
};
// Split Screen keeps the portrait toolbar, card and panels: the controls below are the portrait ones.
// Blinker Shot button (sun icon, bottom bar [606,2251][721,2366], measured 2026-11-10); landscape not measured.
P.portrait.blinker = '61%,96%';
['card', 'noteToggle', 'noteBox', 'addPoa', 'galleryTab', 'galleryFirst', 'sizeUp', 'opacityButton', 'opacity70', 'blinker']
  .forEach(function (n) { if (!(n in P.split)) { P.split[n] = P.portrait[n]; } });
var layout = (typeof LAYOUT !== 'undefined' && LAYOUT) ? String(LAYOUT).toLowerCase() : 'portrait';
var table = P[layout];
if (!table) { throw 'layoutPoint: unknown LAYOUT ' + LAYOUT + ' (portrait | landscape | split)'; }
var name = String(NAME);
if (!(name in table)) { throw 'layoutPoint: unknown NAME ' + NAME; }
output.layoutPoint = table[name];
