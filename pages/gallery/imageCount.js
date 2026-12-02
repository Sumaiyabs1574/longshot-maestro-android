// Reads the media count from the image viewer header, e.g. "11 Nov 2026 · 2:11 PM · 2 of 5" -> 5
// (app 5.4.5). Input: maestro.copiedText (copied by rememberImageCount.yaml), or nothing when the tab was
// empty (count 0). Sets output.imageCount and output.imageCountNext (= count + 1).
var text = (typeof maestro !== 'undefined' && maestro.copiedText) ? String(maestro.copiedText) : '';
if (typeof GALLERY_EMPTY !== 'undefined' && String(GALLERY_EMPTY) === 'true') { text = ''; }
var m = text.match(/([0-9]+) of ([0-9]+)\s*$/);
output.imageCount = m ? parseInt(m[2], 10) : 0;
output.imageCountNext = output.imageCount + 1;
