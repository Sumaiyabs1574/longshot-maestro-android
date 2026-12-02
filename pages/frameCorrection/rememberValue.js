// Stores, in output.fcValues[KEY], a pattern for the tool button showing the copied value.
// maestro.copiedText is the button label "<value>, <tool>" (plus "\n<value>" when the tool is not selected),
// so only the value before the first comma is kept. Used by rememberSliderValue.yaml / assertSliderValue.yaml.
if (!output.fcValues) { output.fcValues = {}; }
var esc = function (s) { return String(s).replace(/[.*+?^$()|[\]\\{}]/g, '\\$&'); };
var value = String(maestro.copiedText).split(',')[0].trim();
output.fcValues[KEY] = '(?s)' + esc(value) + ', ' + esc(output.toolName) + '.*';
