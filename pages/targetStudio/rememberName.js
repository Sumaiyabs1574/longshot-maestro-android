// Stores a file name in output.tsNames[KEY], regex-escaped, without the "_LS_IMAGE"/"_LS_VIDEO" suffix the
// Resume sheet may drop. The name is line env: LINE (default 0) of the copied text: Browse Preview's header is
// "<name>\nN of 8 selected" (line 0), Review's is "Your selection\n<name>" (line 1).
if (!output.tsNames) { output.tsNames = {}; }
var line = (typeof LINE === 'undefined') ? 0 : parseInt(LINE, 10);
var name = String(maestro.copiedText).split('\n')[line].trim();
var base = name.replace(/_LS_(IMAGE|VIDEO)$/, '');
output.tsNames[KEY] = base.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
