// For adjustSetting.yaml: output.durationValue from env VALUE, or DIRECTION increase (11) / decrease (9).
if (typeof SETTING !== 'undefined' && String(SETTING) !== 'Duration') {
  throw 'adjustSetting: app 5.4.5 only has a Duration setting (no ' + SETTING + ')';
}
if (typeof VALUE !== 'undefined' && String(VALUE) !== '') { output.durationValue = String(VALUE); }
else if (String(DIRECTION) === 'increase') { output.durationValue = '11'; }
else if (String(DIRECTION) === 'decrease') { output.durationValue = '9'; }
else { throw 'adjustSetting: pass VALUE or DIRECTION increase | decrease'; }
