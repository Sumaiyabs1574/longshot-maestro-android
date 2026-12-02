// Stores maestro.copiedText (regex-escaped) in output.tsLabels[KEY].
if (!output.tsLabels) { output.tsLabels = {}; }
output.tsLabels[KEY] = String(maestro.copiedText).replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
