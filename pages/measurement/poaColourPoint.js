// Swatch positions in "Choose New Group Color" (SM-A135F). Sets output.colourPoint from env COLOUR and the
// optional env LAYOUT. Same order in both layouts: Red, Blue, Green, Orange, Pink, Purple.
// Portrait: a sheet at the bottom (y 90 %). Landscape (measured 2026-11-09): a centred panel, swatches at
// y 78 %, x [1103..1628] px.
var landscape = (typeof LAYOUT !== 'undefined' && String(LAYOUT).toLowerCase() === 'landscape');
var xs = landscape ? { red: 47, blue: 51, green: 55, orange: 59, pink: 63, purple: 66 }
                   : { red: 46, blue: 55, green: 64, orange: 72, pink: 81, purple: 90 };
var x = xs[String(COLOUR).toLowerCase()];
if (x === undefined) { throw 'pickPoaColour: unknown COLOUR ' + COLOUR; }
output.colourPoint = x + '%,' + (landscape ? 78 : 90) + '%';
