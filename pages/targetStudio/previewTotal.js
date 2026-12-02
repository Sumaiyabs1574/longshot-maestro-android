// Reads N from Browse Preview's footer "<date> · <time> · i of N" into output.tsTotal.
var m = /([0-9]+) of ([0-9]+)\s*$/.exec(String(maestro.copiedText));
output.tsTotal = m ? parseInt(m[2], 10) : 0;
