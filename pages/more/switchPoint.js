// The three switches of the More page have no label of their own (their row texts are merged into the
// Preferences label), so they are tapped and read by position (SM-A135F 1080x2408).
// env SWITCH = export | audio | stats
// Sets output.sw = { tap: '<x%,y%>' for tapOn, thumb: '<x,y>' px where the thumb sits when ON (orange) }
var name = String(SWITCH).toLowerCase();
var rows = {
  export: { tap: '88%,22%', thumb: '970,534', label: 'Export Measurement Data' },
  audio: { tap: '88%,28%', thumb: '970,663', label: 'Enable Camera Audio' },
  stats: { tap: '88%,33%', thumb: '970,792', label: 'Stream Stats' }
};
if (!rows[name]) throw new Error('switchPoint.js: unknown SWITCH "' + SWITCH + '" (export, audio, stats)');
output.sw = rows[name];
