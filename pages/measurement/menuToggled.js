// Records that the switch of env OPTION was flipped, so menuPoints.js can shift the rows below it.
// Every flow starts from a fresh measurement setup (all options ON); RESET: 'true' clears the record
// (used after quitting measurement, which resets the options).
if (typeof RESET !== 'undefined' && String(RESET) === 'true') {
  output.menuOff = {};
} else {
  if (!output.menuOff) { output.menuOff = {}; }
  var key = String(OPTION).toLowerCase();
  output.menuOff[key] = !output.menuOff[key];
}
