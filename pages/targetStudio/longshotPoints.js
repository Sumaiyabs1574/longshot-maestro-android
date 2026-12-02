// Positions of the Longshot grid (3 per row, SM-A135F portrait). Tiles have no labels.
// INDEX 1 = first (newest) item. ACTION = 'circle' (select toggle, top-right of the tile) | 'tile' (opens
// Browse Preview; the point is in the lower-left of the tile, away from the circle). Sets output.tsPoint.
var i = parseInt(INDEX, 10) - 1;
if (!(i >= 0 && i < 12)) { throw 'longshotPoints: INDEX 1..12, got ' + INDEX; }
var col = i % 3, row = Math.floor(i / 3);
var circle = typeof ACTION === 'undefined' || String(ACTION) === 'circle';
var x = circle ? [304, 640, 975][col] : [140, 476, 811][col];
var y = (circle ? 663 : 860) + 336 * row;
output.tsPoint = x + ',' + y;
