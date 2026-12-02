// Calls the local pixel check helper (tools/pixelcheck/server.js, started by pixelcheck.bat) and puts the
// result in output.px = { ok, label }. env: PX = '<check> key=value ...', LABEL = what is being checked.
var px = (typeof PX !== 'undefined') ? PX : '';
var label = (typeof LABEL !== 'undefined') ? LABEL : px;
var flow = (typeof MAESTRO_FILENAME !== 'undefined') ? String(MAESTRO_FILENAME).split('_')[0] : '';
var result = { ok: false, detail: '' };
try {
  var resp = http.post('http://127.0.0.1:7788/check', {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ px: px, label: label, flow: flow })
  });
  if (resp.ok) result = json(resp.body);
  else result.detail = 'pixel check helper answered HTTP ' + resp.status;
} catch (e) {
  result.detail = 'pixel check helper is not running: start pixelcheck.bat (' + e + ')';
}
output.px = {
  ok: result.ok === true,
  label: 'Pixel check - ' + label + ': ' + (result.ok ? 'PASS' : 'FAIL') + ' - ' + result.detail
};
