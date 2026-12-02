// Longshot pixel check helper. Maestro cannot read what the app draws on the feed (shot markers, grid,
// unit chip highlight ...), so flows call this local helper through pages/common/pixelCheck.yaml:
// it grabs the phone screen with adb, runs a check from checks.js and answers pass/fail with the reason.
//
//   node tools/pixelcheck/server.js            (pixelcheck.bat starts it; run scripts call pixelcheck.bat)
//   GET  /health                               -> "ok"
//   POST /check  {"px": "markers count=3 at=46%,46%|54%,48%", "label": "...", "flow": "..."}
//
// px = "<check> key=value key=value ..." (no spaces inside a value). Checks: feed, markers, colour, grid, compare.
// Extra keys for every check:  save=<name>  keep this screen for a later "compare with=<name>"
//                              timeout=<ms> retry until it passes or the time is up (default 0 = one try)
// Failed checks save the analysed screen in reports/pixelcheck/<date>/ so the result can be inspected.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { decodePng } = require('./png');
const checks = require('./checks');

const PORT = Number(process.env.PIXELCHECK_PORT || 7788);
const ROOT = path.resolve(__dirname, '..', '..');
const saved = new Map();

function adbSerial() {
  if (process.env.ANDROID_SERIAL) return process.env.ANDROID_SERIAL;
  const out = execFileSync('adb', ['devices'], { encoding: 'utf8' });
  const devs = out.split(/\r?\n/).slice(1).map(l => l.split(/\s+/)).filter(p => p[1] === 'device').map(p => p[0]);
  if (!devs.length) throw new Error('no phone found by adb');
  return devs.includes('R58T33LAYTB') ? 'R58T33LAYTB' : devs[0];
}

function capture() {
  const png = execFileSync('adb', ['-s', adbSerial(), 'exec-out', 'screencap', '-p'], { maxBuffer: 64 * 1024 * 1024 });
  return { png, im: decodePng(png) };
}

function parsePx(px) {
  const parts = String(px || '').trim().split(/\s+/);
  const check = parts.shift();
  const p = {};
  for (const s of parts) {
    const i = s.indexOf('=');
    if (i > 0) p[s.slice(0, i)] = s.slice(i + 1);
  }
  return { check, p };
}

function runOnce(check, p) {
  const { png, im } = capture();
  let r;
  if (check === 'compare') r = checks.compare(im, p, saved.get(p.with));
  else if (typeof checks[check] === 'function' && ['feed', 'markers', 'colour', 'grid'].includes(check)) r = checks[check](im, p);
  else r = { ok: false, detail: `unknown check "${check}" (use feed, markers, colour, grid, compare)` };
  return { r, png, im };
}

async function handle(body) {
  const { check, p } = parsePx(body.px);
  const timeout = Number(p.timeout || 0);
  const samples = Math.max(1, Number(p.samples || 1));
  const t0 = Date.now();
  let res;
  if (samples > 1) {
    // every sample must pass (for "must NOT be there" checks: a flickering marker cannot slip through)
    for (let i = 0; i < samples; i++) {
      res = runOnce(check, p);
      if (!res.r.ok) { res.r.detail = `sample ${i + 1}/${samples}: ${res.r.detail}`; break; }
      if (i < samples - 1) await new Promise(ok => setTimeout(ok, 400));
    }
    if (res.r.ok) res.r.detail = `all ${samples} samples: ${res.r.detail}`;
  } else {
    // retry until it passes or the time is up (for things that appear after an animation)
    for (;;) {
      res = runOnce(check, p);
      if (res.r.ok || Date.now() - t0 >= timeout) break;
      await new Promise(ok => setTimeout(ok, 500));
    }
  }
  if (p.save) saved.set(p.save, res.im);
  const line = { time: new Date().toISOString(), flow: body.flow || '', label: body.label || '', px: body.px, ok: res.r.ok, detail: res.r.detail };
  const day = line.time.slice(0, 10);
  const dir = path.join(ROOT, 'reports', 'pixelcheck', day);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, 'results.jsonl'), JSON.stringify(line) + '\n');
  if (!res.r.ok) {
    const name = `${line.time.slice(11, 19).replace(/:/g, '')}_${(body.flow || 'flow')}_${body.label || check}`.replace(/[^A-Za-z0-9_.-]+/g, '_').slice(0, 150);
    fs.writeFileSync(path.join(dir, name + '.png'), res.png);
    line.file = path.relative(ROOT, path.join(dir, name + '.png'));
  }
  console.log(`${res.r.ok ? 'PASS' : 'FAIL'} ${body.flow || ''} | ${body.label || ''} | ${body.px} | ${res.r.detail}`);
  return { ok: res.r.ok, detail: res.r.detail, file: line.file || '' };
}

http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') { res.end('ok'); return; }
  if (req.method === 'POST' && req.url === '/check') {
    let data = '';
    req.on('data', c => { data += c; });
    req.on('end', async () => {
      let out;
      try { out = await handle(JSON.parse(data || '{}')); }
      catch (e) { out = { ok: false, detail: 'pixel check error: ' + e.message }; console.log('ERROR', e.message); }
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(out));
    });
    return;
  }
  res.statusCode = 404; res.end('not found');
}).listen(PORT, '127.0.0.1', () => console.log(`Longshot pixel check helper on http://127.0.0.1:${PORT} - keep this window open during test runs`));
