// For takeSnapshots.yaml: output.snapshotCount from env COUNT (1-10).
var n = parseInt(COUNT, 10);
if (!(n >= 1 && n <= 10)) { throw 'takeSnapshots: COUNT must be 1-10, got ' + COUNT; }
output.snapshotCount = n;
