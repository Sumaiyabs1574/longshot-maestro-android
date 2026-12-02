// Escapes env VALUE so it can be matched literally as a Maestro text regex. Sets output.valueRe.
output.valueRe = String(VALUE).replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
