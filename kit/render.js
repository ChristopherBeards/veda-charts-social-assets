// Usage: node render.js specs.json outdir
// specs.json: [{ "file": "name.png", "template": "moonCard", "data": {...} }, ...]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const T = require('./templates');

(async () => {
  const [specFile, outDir = 'out'] = process.argv.slice(2);
  const specs = JSON.parse(fs.readFileSync(specFile, 'utf8'));
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const s of specs) {
    // v4: every card gets its own sky unless a seed is given (identical default seeds made covers look the same)
    if (s.data && s.data.seed === undefined) { let h = 7; for (const ch of s.file) h = (h * 31 + ch.charCodeAt(0)) >>> 0; s.data.seed = 100 + (h % 9000); }
    const html = T[s.template](s.data);
    const tmp = path.join(__dirname, '.tmp.html');
    fs.writeFileSync(tmp, html);
    await page.goto('file://' + tmp);
    await page.evaluate(() => document.fonts.ready);
    // keep stars out of text so they never read as punctuation
    await page.evaluate(() => {
      const pad = 18, rects = [];
      document.querySelectorAll('.content *, .foot').forEach(el => {
        if ([...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) {
          const r = el.getBoundingClientRect(); rects.push(r);
        }
      });
      // stars carry class "st" (v2 templates); fall back to all background circles for older templates
      let starEls = document.querySelectorAll('svg.bg .st');
      if (!starEls.length) starEls = document.querySelectorAll('svg.bg circle');
      starEls.forEach(c => {
        const x = +(c.getAttribute('cx') ?? c.dataset.x), y = +(c.getAttribute('cy') ?? c.dataset.y);
        const extra = +(c.getAttribute('r') || c.dataset.r || 0);
        const p = pad + extra;
        if (rects.some(r => x > r.left - p && x < r.right + p && y > r.top - p && y < r.bottom + p)) c.remove();
      });
    });
    await page.screenshot({ path: path.join(outDir, s.file), type: 'png' });
    console.log('rendered', s.file);
  }
  await browser.close();
})();
