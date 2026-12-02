// Positions on the Phone tab tiles (3 per row, SM-A135F portrait; row pitch 335 px). Sets output.tsPoint.
// ACTION = 'remove' (default: the x at the tile's top right) | 'tile' (middle of the tile: opens Preview).
var i = parseInt(INDEX, 10) - 1;
if (!(i >= 0 && i < 9)) { throw 'phonePoints: INDEX 1..9, got ' + INDEX; }
var tile = typeof ACTION !== 'undefined' && String(ACTION) === 'tile';
var x = tile ? [204, 540, 876][i % 3] : [330, 666, 1001][i % 3];
output.tsPoint = x + ',' + ((tile ? 1000 : 810) + 335 * Math.floor(i / 3));
