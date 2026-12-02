// The "Others" links of the More page and the page each opens (seen on 5.4.7 (112)).
// Needs output.more from strings.js (run it first). env LINK = portal | translation | bug
// Sets output.link = { text: regex of the link label, url: regex for Chrome's address bar }
var links = {
  portal: { text: output.more.advisorPortal, url: '.*advisor\\.longshotcameras\\.com/app.*' },
  translation: { text: output.more.requestTranslation, url: '.*advisor\\.longshotcameras\\.com/features.*' },
  bug: { text: output.more.reportBug, url: '.*advisor\\.longshotcameras\\.com/bugs/new.*' }
};
var key = String(LINK).toLowerCase();
if (!links[key]) throw new Error('linkInfo.js: unknown LINK "' + LINK + '" (portal, translation, bug)');
output.link = links[key];
