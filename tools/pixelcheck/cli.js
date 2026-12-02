// Offline test of a pixel check against a saved screenshot:
//   node tools/pixelcheck/cli.js <screenshot.png> markers "count=3" "at=46%,46%;54%,48%"
//   node tools/pixelcheck/cli.js <now.png> compare with=<earlier.png> expect=changed
const fs = require('fs');
const { decodePng } = require('./png');
const checks = require('./checks');

const [file, check, ...kv] = process.argv.slice(2);
if (!file || !check) { console.log('usage: cli.js <png> <markers|colour|grid|compare> key=value ...'); process.exit(2); }
const p = {};
for (const s of kv) { const i = s.indexOf('='); p[s.slice(0, i)] = s.slice(i + 1); }
const im = decodePng(fs.readFileSync(file));
const earlier = p.with ? decodePng(fs.readFileSync(p.with)) : null;
const r = check === 'compare' ? checks.compare(im, p, earlier) : checks[check](im, p);
const { markers, ...rest } = r;
console.log((r.ok ? 'PASS ' : 'FAIL ') + r.detail);
process.exit(r.ok ? 0 : 1);
