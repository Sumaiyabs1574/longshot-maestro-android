// Patterns for the Group Shot Marker Card row of env OPTION ('Group Size' | 'Group W/H' | 'Adjustment to Zero'):
//   output.cardRe      - the expanded card, whatever rows it shows
//   output.cardRowRe   - the row is shown with at least one number (or a dash "-" / "–")
//   output.cardZeroRe  - the row is shown with 0 (or a dash)
//   output.cardUnitRe  - only with env UNIT: the row is shown with a value in UNIT
//   output.cardEmptyRe - Group Size only: the row is shown with both units OFF ("--" twice)
// The card has no row labels (icons only); its text is one element, e.g. on app 5.4.5:
//   "3\nG1 100 YD\n1\n0.73\nIN\n0.70\nMOA\n0.32\nIN\n0.71\nIN\n0.06\nMOA\n0.00\nMOA"
//   shots, group + distance, PoA count, then two entries per row, in this order:
//   Group Size (distance side, angular side), Group W/H (W, H), Adjustment to Zero (up/down, left/right).
// An entry is a value line plus a unit line, or a single "--" line when that Group Size unit is set to
// OFF (e.g. distance OFF: "--\n0.88\nMOA"; both OFF: "--\n--").
// A row disappears when its option is OFF, so rows are told apart by their units, not their position:
//   Group Size = distance + angular, W/H = distance + distance, Adjustment to Zero = angular + angular.
// This assumes Group W/H uses a distance unit (IN / CM, its default); W/H in MOA / MIL would look like
// Adjustment to Zero. The entries before the row are matched two at a time so a row cannot start mid-row.
var D = '(?:IN|CM)', A = '(?:MOA|MIL)';
var kinds = { 'Group Size': [D, A], 'Group W/H': [D, D], 'Adjustment to Zero': [A, A] };
if (!(OPTION in kinds)) { throw 'cardRowRegex: unknown OPTION ' + OPTION; }
var num = '(?:[-+]?[0-9.]+|-|–)', zero = '(?:[-+]?0(?:\\.0+)?|-|–)';
var off = '\\n--';
var entry = function (value, unit) { return '\\n' + value + '\\n' + unit; };
var head = '[^\\n]*\\nG\\d+ [^\\n]*\\n[^\\n]*';
var anyEntry = '(?:' + entry(num, '[A-Z]+') + '|' + off + ')';
var anyRow = '(?:' + anyEntry + anyEntry + ')*';
var wrap = function (r) { return '(?s)' + head + anyRow + r + '(?:\\n.*)?'; };
var gs = OPTION === 'Group Size';
// A row with values in the given units; for Group Size either side may be OFF, but not both.
var row = function (value, u1, u2) {
  var a = entry(value, u1), b = entry(value, u2);
  if (!gs) { return a + b; }
  return '(?:' + a + b + '|' + a + off + '|' + off + b + ')';
};
var k = kinds[OPTION];
// the expanded card itself, whatever its rows (for copying the card text; cardRowValue.js picks the row)
output.cardRe = '(?s)' + head + '(?:\\n.*)?';
output.cardRowRe = wrap(row(num, k[0], k[1]));
output.cardZeroRe = wrap(row(zero, k[0], k[1]));
// only Group Size has OFF units; for the other rows this text never appears, so the check fails
output.cardEmptyRe = gs ? wrap(off + off) : 'cardRowRegex: no empty row for ' + OPTION;
// Adjustment to Zero only: the up/down value (first entry) or the left/right value (second entry) is not 0.
// The direction itself is an arrow ICON before each value (not in the text), so it needs a screenshot.
if (OPTION === 'Adjustment to Zero') {
  var nonZero = '(?![-+]?0(?:\\.0+)?\\n)[-+]?[0-9.]+';
  output.cardAdjVerticalRe = wrap(entry(nonZero, A) + entry(num, A));
  output.cardAdjHorizontalRe = wrap(entry(num, A) + entry(nonZero, A));
}
if (typeof UNIT !== 'undefined' && UNIT !== '') {
  var unit = String(UNIT).toUpperCase();
  var isD = /^(IN|CM)$/.test(unit), isA = /^(MOA|MIL)$/.test(unit);
  if (!isD && !isA) { throw 'cardRowRegex: unknown UNIT ' + UNIT; }
  var r;
  if (gs) {
    // the side in UNIT must show a value; the other side may show a value or be OFF
    r = isD ? entry(num, unit) + '(?:' + entry(num, A) + '|' + off + ')'
            : '(?:' + entry(num, D) + '|' + off + ')' + entry(num, unit);
  } else {
    r = entry(num, unit) + entry(num, unit);
    // W/H in MOA / MIL reads like Adjustment to Zero; W/H comes first, so the Adjustment row must follow
    // (this needs Adjustment to Zero ON).
    if (OPTION === 'Group W/H' && isA) { r += entry(num, A) + entry(num, A); }
  }
  output.cardUnitRe = wrap(r);
}
