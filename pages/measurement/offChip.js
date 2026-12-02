// Picks the Group Size OFF chip that belongs to env UNIT's group. Sets output.offChip.
var u = String(UNIT).toUpperCase();
output.offChip = (u === 'IN' || u === 'CM') ? 'OFF DISTANCE' : 'OFF ANGULAR';
