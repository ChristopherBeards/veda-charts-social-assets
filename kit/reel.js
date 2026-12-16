// Usage: node reel.js spec.json outdir            renders each Reel: <file>.mp4 plus one PNG still per scene to look at
//        node reel.js spec.json outdir --stills   stills only (a few seconds), for checking the words first
// spec.json: [{ "file": "name", "design": "signShift" | "signList" | "points", ... }]. See reel-samples.json and README.md.
// Output: 1080x1920, 30 fps, H.264 with an original soundtrack made here (no licensed music).
// Needs ffmpeg: on the PATH, in $FFMPEG, or `pip install imageio-ffmpeg`.
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');
const T = require('./templates');
const FPS = 30;

function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return 'ffmpeg'; } catch {}
  try { return execFileSync('python3', ['-c', 'import imageio_ffmpeg as i;print(i.get_ffmpeg_exe())'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch {}
  throw new Error('No ffmpeg. Run: pip install --break-system-packages imageio-ffmpeg');
}

// a low drone with a soft bell as each thing appears
function soundtrack(file, len, bells) {
  const sr = 48000, n = Math.round(sr * len), L = new Float64Array(n), R = new Float64Array(n);
  for (const [f, a] of [[110, .22], [164.81, .13], [220, .12], [277.18, .05], [329.63, .05]])
    for (let i = 0; i < n; i++) {
      const t = i / sr, g = a * (.75 + .25 * Math.sin(2 * Math.PI * t / 7 + f));
      L[i] += g * Math.sin(2 * Math.PI * (f - .25) * t); R[i] += g * Math.sin(2 * Math.PI * (f + .25) * t);
    }
  for (const [at, f, a] of bells) {
    const s = Math.round(at * sr);
    for (let i = 0; i < 2.2 * sr && s + i < n; i++) {
      const x = i / sr, v = a * Math.exp(-3 * x) * (Math.sin(2 * Math.PI * f * x) + .4 * Math.sin(2 * Math.PI * f * 2.01 * x) * Math.exp(-3 * x)) * Math.min(1, x / .006);
      L[s + i] += v; R[s + i] += v;
    }
  }
  let peak = 0; for (let i = 0; i < n; i++) { const t = i / sr, e = Math.min(1, t / .25, (len - t) / 1.2); L[i] *= e; R[i] *= e; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
  const b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { b.writeInt16LE(Math.round(L[i] / peak * 16000), 44 + i * 4); b.writeInt16LE(Math.round(R[i] / peak * 16000), 46 + i * 4); }
  fs.writeFileSync(file, b);
}

function check(s) {
  const no = m => { throw new Error(`${s.file}: ${m}`); };
  if (!['signShift', 'signList', 'points'].includes(s.design)) no('design must be signShift, signList or points');
  if (!s.hook || !s.kicker || !Array.isArray(s.end)) no('needs kicker, hook and end');
  if (s.design === 'points' ? !(s.points && s.points.length >= 2 && s.points.length <= 5) : !(s.rows && s.rows.length === 12)) no(s.design === 'points' ? 'needs 2 to 5 points' : 'needs 12 rows, Aries to Pisces');
  if (s.design === 'signShift' && !(s.wheel && s.wheel.length === 3)) no('needs 3 wheel captions');
}

(async () => {
  const args = process.argv.slice(2), stillsOnly = args.includes('--stills');
  const [specFile, outDir = 'out'] = args.filter(a => !a.startsWith('--'));
  const specs = JSON.parse(fs.readFileSync(specFile, 'utf8')); specs.forEach(check);
  const ffmpeg = stillsOnly ? null : findFfmpeg();
  fs.mkdirSync(outDir, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-'));
  const browser = await chromium.launch(process.env.REEL_CHANNEL ? { channel: process.env.REEL_CHANNEL } : {});
  let failed = false;
  for (const s of specs) {
    let h = 7; for (const ch of s.file) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    // the sky is the cards' own, without the large sparkles that would sit behind words
    const sky = path.join(tmp, 'sky.png'), card = path.join(__dirname, '.tmp.html');
    const bg = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1.6 });
    fs.writeFileSync(card, T.quoteCard({ quote: '', source: '', kicker: '', title: '', seed: s.seed ?? 100 + h % 9000, palette: s.palette, intensity: s.intensity ?? .8 }));
    await bg.goto('file://' + card);
    await bg.addStyleTag({ content: '.content,.frame,.corner,.foot{display:none!important}svg.bg path.st,svg.bg g.st,svg.bg>g[stroke]{display:none}' });
    await bg.screenshot({ path: sky }); await bg.close();

    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto('file://' + path.join(__dirname, 'reel.html'));
    await page.evaluate(async src => {
      await Promise.all(['500 20px Cinzel', '700 20px Cinzel', '400 20px Inter', '500 20px Inter', '600 20px Inter'].map(f => document.fonts.load(f)));
      const i = document.getElementById('sky'); i.src = src; await i.decode();
    }, 'data:image/png;base64,' + fs.readFileSync(sky).toString('base64'));
    const info = await page.evaluate(x => init(x), s);

    const bad = [];
    for (const [i, t] of info.stills.entries()) {
      await page.evaluate(x => seek(x), t); bad.push(...await page.evaluate(() => outside()));
      await page.screenshot({ path: path.join(outDir, `${s.file}-${i + 1}.png`) });
    }
    if (bad.length || errors.length) { failed = true; console.error(`${s.file}: NOT rendered\n  ` + [...errors, ...new Set(bad)].join('\n  ')); await page.close(); continue; }
    if (stillsOnly) { console.log(`stills ${s.file}: ${info.stills.length}, length would be ${info.len.toFixed(1)}s`); await page.close(); continue; }

    const wav = path.join(tmp, 'a.wav'), mp4 = path.join(outDir, s.file + '.mp4'); soundtrack(wav, info.len, info.bells);
    const ff = spawn(ffmpeg, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', wav, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-preset', 'medium',
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((ok, no) => { ff.on('error', no); ff.on('close', c => c ? no(new Error('ffmpeg exited ' + c)) : ok()); });
    const started = Date.now();
    for (let f = 0; f < info.len * FPS; f++) {
      await page.evaluate(t => seek(t), f / FPS);
      if (!ff.stdin.write(await page.screenshot({ type: 'jpeg', quality: 93 }))) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), done]);
    }
    ff.stdin.end(); await done; await page.close();
    console.log(`rendered ${s.file}.mp4: ${info.len.toFixed(1)}s long, ${(fs.statSync(mp4).size / 1e6).toFixed(1)} MB, took ${((Date.now() - started) / 1000).toFixed(0)}s`);
  }
  await browser.close(); fs.rmSync(tmp, { recursive: true, force: true });
  if (failed) process.exit(1);
})().catch(e => { console.error(e.message); process.exit(1); });
