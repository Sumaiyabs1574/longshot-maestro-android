// Position of thumbnail INDEX (1..7) in the "Your selection" bar (SM-A135F portrait). Sets output.tsPoint.
var i = parseInt(INDEX, 10) - 1;
if (!(i >= 0 && i < 7)) { throw 'reviewPoints: INDEX 1..7, got ' + INDEX; }
output.tsPoint = (104 + 147 * i) + ',2074';
