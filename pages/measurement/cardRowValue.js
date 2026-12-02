// Picks the row of env OPTION out of the Group Shot Marker Card text in maestro.copiedText and sets
// output.cardRowValue to it, e.g. "0.73 IN 0.70 MOA" or, with the Group Size distance unit OFF,
// "-- 0.70 MOA" (empty string when the row is not on the card).
// Same card layout and rules as cardRowRegex.js: two entries per row, an entry is a value + unit line or a
// single "--" line (a Group Size unit set to OFF); rows are told apart by their units
// (Group Size = distance + angular, W/H = distance + distance, Adjustment = angular + angular).
// Group W/H can also be set to MOA / MIL, and then reads like Adjustment to Zero. The rows always come in
// the order Group Size, W/H, Adjustment, so:
//   Group W/H          = the distance + distance row; if there is none, the first of two angular rows
//   Adjustment to Zero = the last angular row (with W/H in MOA / MIL this needs both rows ON)
var kinds = { 'Group Size': 'DA', 'Group W/H': 'DD', 'Adjustment to Zero': 'AA' };
if (!(OPTION in kinds)) { throw 'cardRowValue: unknown OPTION ' + OPTION; }
var kind = function (u) { return /^(IN|CM)$/.test(u) ? 'D' : (/^(MOA|MIL)$/.test(u) ? 'A' : '?'); };
var lines = String(maestro.copiedText).split('\n').slice(3);   // after "<shots>", "G<n> <distance>", "<PoA count>"
var entries = [];
for (var i = 0; i < lines.length; ) {
  if (lines[i] === '--') { entries.push({ text: '--', kind: '-' }); i += 1; }
  else if (i + 1 < lines.length) { entries.push({ text: lines[i] + ' ' + lines[i + 1], kind: kind(lines[i + 1]) }); i += 2; }
  else { break; }
}
var rows = [];
for (var j = 0; j + 1 < entries.length; j += 2) {
  var a = entries[j], b = entries[j + 1];
  rows.push({ text: a.text + ' ' + b.text, kind: a.kind + b.kind });
}
var gsKind = function (k) { return /^[D-][A-]$/.test(k) && k !== '--'; };
var of = function (k) { return rows.filter(function (r) { return r.kind === k; }); };
var pick = null;
if (OPTION === 'Group Size') {
  pick = rows.filter(function (r) { return gsKind(r.kind); })[0];
} else if (OPTION === 'Group W/H') {
  pick = of('DD')[0] || (of('AA').length >= 2 ? of('AA')[0] : null);
} else {
  var aa = of('AA');
  pick = aa.length ? aa[aa.length - 1] : null;
}
output.cardRowValue = pick ? pick.text : '';
