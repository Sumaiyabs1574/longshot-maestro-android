// Screen points inside the MEASUREMENT menu, which has no accessibility labels at all.
// Measured on SM-A135F (1080x2408 px), portrait, app build of 2026-10-28 (rechecked on 5.4.5, 2026-11-03).
// Pixels, because Maestro only accepts whole-number points. Sets output.menuPoint from env OPTION
// (and UNIT for chips).
// UNIT may be a unit (IN, CM, MOA, MIL), a grid step (0.25 / 0.5 / 0.50 / 1 / 1.0 / 1.00), or for Group Size
// 'OFF DISTANCE' / 'OFF ANGULAR' (the two OFF chips: after IN/CM and after MOA/MIL).
// Positions are for all options ON. Switching an option OFF hides its unit chips and moves every row
// below it up by about 71 px, so the rows are shifted for each option above that this flow switched OFF
// (output.menuOff, kept by toggleOption.yaml through menuToggled.js). The chips of an OFF option are not
// on screen at all.
// Split Screen uses the same portrait menu (checked 2026-11-06).
// LANDSCAPE (env LAYOUT=landscape, 2408x1080, measured 2026-11-06): a centred panel where each option's unit
// chips sit on the option's own row (Grid Overlay: on a second row), switches at x 1746. Switching an option
// OFF only hides its own chips; the rows below do NOT move in landscape (checked 2026-11-09), so no shift.
var landscape = (typeof LAYOUT !== 'undefined' && String(LAYOUT).toLowerCase() === 'landscape');
var order = ['group size', 'group w/h', 'adjustment to zero', 'grid overlay'];
var rows = {
  'group size':         { y: 590,  units: { y: 665,  IN: 60, CM: 152, 'OFF DISTANCE': 262, MOA: 426, MIL: 544, 'OFF ANGULAR': 655 } },
  'group w/h':          { y: 761,  units: { y: 835,  IN: 60, CM: 152, MOA: 269, MIL: 388 } },
  'adjustment to zero': { y: 931,  units: { y: 1006, MOA: 85, MIL: 204 } },
  'grid overlay':       { y: 1100, units: { y: 1175, MOA: 85, MIL: 204, '0.25': 742, '0.50': 868, '1.00': 992 } }
};
var landscapeRows = {
  'group size':         { y: 292, units: { y: 292, IN: 1023, CM: 1116, 'OFF DISTANCE': 1225, MOA: 1389, MIL: 1508, 'OFF ANGULAR': 1620 } },
  'group w/h':          { y: 389, units: { y: 389, IN: 1295, CM: 1388, MOA: 1505, MIL: 1623 } },
  'adjustment to zero': { y: 486, units: { y: 486, MOA: 1505, MIL: 1623 } },
  'grid overlay':       { y: 584, units: { y: 657, MOA: 613, MIL: 733, '0.25': 1479, '0.50': 1605, '1.00': 1730 } }
};
var switchX = landscape ? 1746 : 1008;
if (landscape) { rows = landscapeRows; }
var key = String(OPTION).toLowerCase();
var row = rows[key];
if (!row) { throw 'menuPoints: unknown OPTION ' + OPTION; }
var off = output.menuOff || {};
var shift = 0;
if (!landscape) {
  for (var i = 0; i < order.indexOf(key); i++) { if (off[order[i]]) { shift += 71; } }
}
if (typeof UNIT === 'undefined' || UNIT === '') {
  output.menuPoint = switchX + ',' + (row.y - shift);          // the ON/OFF switch at the right of the row
} else {
  if (off[key]) { throw 'menuPoints: ' + OPTION + ' is OFF, its unit chips are hidden'; }
  var u = String(UNIT).toUpperCase();
  if (/^[0-9.]+$/.test(u)) { u = parseFloat(u).toFixed(2); }   // 0.5 -> 0.50, 1.0 -> 1.00
  var x = row.units[u];
  if (x === undefined) { throw 'menuPoints: ' + OPTION + ' has no chip ' + UNIT; }
  output.menuPoint = x + ',' + (row.units.y - shift);
}
