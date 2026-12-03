// VedaCharts social card templates, v5 (2026-11-22: factCard for education and fun facts); v3 (2026-11-07): vivid colour skies + optional space-photo backgrounds.
// Based on v2 (2026-11-05).
// Each template returns a full HTML document for a 1080x1350 card.
// v2: richer night sky (nebula haze, layered stars, glow stars, sparkles), centered
// compositions with larger heroes, fact rows in a framed panel, grid motif kept clear of text.
const path = require('path');
const FONT = p => 'file://' + path.join(__dirname, 'node_modules/@fontsource', p);

const C = {
  navy0: '#050a1c', navy1: '#0b1533', navy2: '#18245a',
  gold: '#f4b942', goldSoft: 'rgba(244,185,66,0.6)', goldFaint: 'rgba(244,185,66,0.13)',
  ivory: '#f3ecdc', mute: '#b4bcd6',
};

// deterministic PRNG so the sky is identical every time for a given seed
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// soft coloured haze, like a faint Milky Way band
function nebula(seed) {
  const r = rng(seed * 7 + 3);
  const blobs = [
    { x: 180 + r() * 200, y: 180 + r() * 200, rx: 520, ry: 260, c: '#3b4bb0', o: 0.22 },
    { x: 760 + r() * 200, y: 520 + r() * 220, rx: 460, ry: 220, c: '#6a3f96', o: 0.16 },
    { x: 300 + r() * 400, y: 1050 + r() * 150, rx: 520, ry: 200, c: '#2a5a9c', o: 0.14 },
    { x: 540, y: 380, rx: 300, ry: 300, c: '#f4b942', o: 0.05 },
  ];
  const rot = -18 + r() * 10;
  return `<defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90"/></filter>
    <radialGradient id="sg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="1"/><stop offset="35%" stop-color="#fff6dc" stop-opacity=".55"/><stop offset="100%" stop-color="#fff6dc" stop-opacity="0"/></radialGradient></defs>
    <g filter="url(#blur)" transform="rotate(${rot.toFixed(1)} 540 675)">${blobs.map(b => `<ellipse cx="${b.x.toFixed(0)}" cy="${b.y.toFixed(0)}" rx="${b.rx}" ry="${b.ry}" fill="${b.c}" opacity="${b.o}"/>`).join('')}</g>`;
}

function stars(seed = 7) {
  const r = rng(seed); let out = '';
  // a faint dense layer of dust
  for (let i = 0; i < 260; i++) {
    const x = r() * 1080, y = r() * 1350, s = r() * 0.7 + 0.35, o = r() * 0.35 + 0.15;
    out += `<circle class="st" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="#fff" opacity="${o.toFixed(2)}"/>`;
  }
  // brighter stars, a few warm-tinted
  for (let i = 0; i < 70; i++) {
    const x = r() * 1080, y = r() * 1350, s = r() * 1.1 + 0.9, o = r() * 0.4 + 0.45;
    const c = r() < 0.2 ? '#ffe7a8' : (r() < 0.2 ? '#cfd8ff' : '#fff');
    out += `<circle class="st" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="${c}" opacity="${o.toFixed(2)}"/>`;
  }
  // glow stars
  for (let i = 0; i < 9; i++) {
    const x = r() * 1080, y = r() * 1350, s = r() * 7 + 7;
    out += `<circle class="st" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(1)}" fill="url(#sg)" opacity="${(r() * 0.3 + 0.55).toFixed(2)}"/>`;
  }
  // four-point sparkles
  for (let i = 0; i < 4; i++) {
    const x = r() * 1080, y = r() * 1350, L = r() * 10 + 12, w = L / 6;
    out += `<path class="st" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" data-r="${L.toFixed(1)}" d="M${x} ${y - L} L${x + w} ${y - w} L${x + L} ${y} L${x + w} ${y + w} L${x} ${y + L} L${x - w} ${y + w} L${x - L} ${y} L${x - w} ${y - w} Z" fill="#fff6dc" opacity="${(r() * 0.3 + 0.5).toFixed(2)}"/>`;
  }
  return out;
}


// ---------- v3 (2026-11-07): colorful deep-space backgrounds ----------
// Palettes inspired by real nebula photography. Each card picks one by name, or by seed.
const PALETTES = {
  lagoon:  ['#ff4f9a', '#2ec5d3', '#f4b942', '#7b3fe4'],  // pink, teal, gold, violet
  orion:   ['#e83f8f', '#3d6bff', '#ff8a5c', '#9b5cff'],  // magenta, blue, coral, purple
  carina:  ['#ffb347', '#e0523a', '#2aa7a0', '#5a3fd0'],  // amber, rust, teal, indigo
  aurora:  ['#29e0b0', '#2f7dff', '#c45cff', '#f4b942'],  // mint, blue, orchid, gold
  rosette: ['#ff5d73', '#ff9f6b', '#b347d9', '#3b5bdb'],  // rose, peach, plum, cobalt
  veil:    ['#38d6ff', '#ff6fb5', '#6d5cff', '#ffd27a'],  // cyan, pink, violet, butter
};
const PAL_NAMES = Object.keys(PALETTES);
// v4 (2026-11-15): each palette also tints the base sky, so cards in different palettes no longer read as the same purple haze
const BASES = {
  lagoon:  'radial-gradient(130% 85% at 50% 20%, #3a1650 0%, #1a0f3a 48%, #070a1e 100%)',
  orion:   'radial-gradient(130% 85% at 50% 20%, #13306e 0%, #0c1640 48%, #050a1c 100%)',
  carina:  'radial-gradient(130% 85% at 50% 20%, #4a2414 0%, #24122a 50%, #0a0814 100%)',
  aurora:  'radial-gradient(130% 85% at 50% 20%, #0b4140 0%, #0b1e38 50%, #040c18 100%)',
  rosette: 'radial-gradient(130% 85% at 50% 20%, #4d1430 0%, #261034 50%, #0b0716 100%)',
  veil:    'radial-gradient(130% 85% at 50% 20%, #0d3550 0%, #151a46 50%, #060a1c 100%)',
};

// cloudy, photo-like nebula built from fractal noise, tinted with a palette
function vividNebula(seed, palName, inten = 1) {
  const r = rng(seed * 13 + 5);
  const pal = PALETTES[palName] || PALETTES[PAL_NAMES[seed % PAL_NAMES.length]];
  const rot = (r() * 70 - 35).toFixed(1);
  let defs = '', layers = '';
  pal.forEach((c, i) => {
    const freq = (0.0022 + r() * 0.0016).toFixed(4), oct = 5, sd = Math.floor(r() * 1000);
    const cx = (200 + r() * 680).toFixed(0), cy = (150 + r() * 1050).toFixed(0);
    const rx = 360 + r() * 320, ry = 220 + r() * 260;
    // noise -> alpha, masked by a soft ellipse so colour pools in clouds rather than flat wash
    defs += `<filter id="n${i}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${sd}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 ${hex2(c, 0)}  0 0 0 0 ${hex2(c, 1)}  0 0 0 0 ${hex2(c, 2)}  ${(3.6 + r() * 1.2).toFixed(2)} 0 0 0 -1.55"/></filter>
      <radialGradient id="m${i}" cx="${(cx / 10.8).toFixed(1)}%" cy="${(cy / 13.5).toFixed(1)}%" r="${(rx / 10).toFixed(0)}%"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="k${i}"><rect width="1080" height="1350" fill="url(#m${i})"/></mask>`;
    layers += `<g mask="url(#k${i})" opacity="${((i === 0 ? 1 : 0.92 - i * 0.07) * inten).toFixed(2)}"><rect width="1080" height="1350" filter="url(#n${i})" style="mix-blend-mode:screen"/></g>`;
  });
  // a faint diagonal Milky Way dust band
  const band = `<filter id="band" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="70"/></filter>`;
  return `<defs>${defs}${band}<radialGradient id="sg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="1"/><stop offset="35%" stop-color="#fff6dc" stop-opacity=".55"/><stop offset="100%" stop-color="#fff6dc" stop-opacity="0"/></radialGradient></defs>
    <g transform="rotate(${rot} 540 675)"><ellipse cx="540" cy="675" rx="900" ry="170" fill="#c9b8ff" opacity=".10" filter="url(#band)"/></g>
    <g style="isolation:isolate">${layers}</g>
    <filter id="dust" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.009" numOctaves="4" seed="${Math.floor(r() * 999)}"/><feColorMatrix type="matrix" values="0 0 0 0 0.02  0 0 0 0 0.03  0 0 0 0 0.09  3.2 0 0 0 -1.75"/></filter>
    <rect width="1080" height="1350" filter="url(#dust)" opacity="${(0.75 * inten).toFixed(2)}" transform="rotate(${rot} 540 675)"/>`;
}
function hex2(h, i) { return (parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3); }

// bright coloured stars with diffraction spikes, like telescope photos
function spikeStars(seed, n = 6) {
  const r = rng(seed * 3 + 11); let out = '';
  const cols = ['#fff6dc', '#cfe3ff', '#ffd9a8', '#ffc7e6'];
  for (let i = 0; i < n; i++) {
    const x = 110 + r() * 860, y = 110 + r() * 1130, L = 22 + r() * 30, c = cols[Math.floor(r() * cols.length)];
    out += `<g class="st" data-x="${x.toFixed(1)}" data-y="${y.toFixed(1)}" data-r="${L.toFixed(1)}" opacity="${(0.65 + r() * 0.3).toFixed(2)}">
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(L / 3).toFixed(1)}" fill="url(#sg)"/>
      <path d="M${x - L} ${y} L${x + L} ${y} M${x} ${y - L} L${x} ${y + L}" stroke="${c}" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
      <path d="M${x - L * 0.45} ${y - L * 0.45} L${x + L * 0.45} ${y + L * 0.45} M${x - L * 0.45} ${y + L * 0.45} L${x + L * 0.45} ${y - L * 0.45}" stroke="${c}" stroke-width="1" opacity=".45"/>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#fff"/></g>`;
  }
  return out;
}

// dense star cluster sprinkle along the band, for the "real sky" texture
function clusterStars(seed) {
  const r = rng(seed * 5 + 1); let out = '';
  for (let i = 0; i < 420; i++) {
    const t = r() * 1400 - 160, off = (r() + r() + r() - 1.5) * 260;
    const x = 540 + (t - 540), y = 675 + off + (t - 540) * -0.35;
    if (x < 0 || x > 1080 || y < 0 || y > 1350) continue;
    out += `<circle class="st" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r() * 0.8 + 0.3).toFixed(2)}" fill="#fff" opacity="${(r() * 0.45 + 0.2).toFixed(2)}"/>`;
  }
  return out;
}

// South Indian chart grid: 4x4 cells with the centre 2x2 left open
function southGrid(x, y, size, stroke = C.goldFaint, sw = 2) {
  const c = size / 4; let l = '';
  l += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
  for (let i = 1; i < 4; i++) {
    if (i === 2) {
      l += `<line x1="${x + c * i}" y1="${y}" x2="${x + c * i}" y2="${y + c}" stroke="${stroke}" stroke-width="${sw}"/>`;
      l += `<line x1="${x + c * i}" y1="${y + 3 * c}" x2="${x + c * i}" y2="${y + size}" stroke="${stroke}" stroke-width="${sw}"/>`;
      l += `<line x1="${x}" y1="${y + c * i}" x2="${x + c}" y2="${y + c * i}" stroke="${stroke}" stroke-width="${sw}"/>`;
      l += `<line x1="${x + 3 * c}" y1="${y + c * i}" x2="${x + size}" y2="${y + c * i}" stroke="${stroke}" stroke-width="${sw}"/>`;
    } else {
      l += `<line x1="${x + c * i}" y1="${y}" x2="${x + c * i}" y2="${y + size}" stroke="${stroke}" stroke-width="${sw}"/>`;
      l += `<line x1="${x}" y1="${y + c * i}" x2="${x + size}" y2="${y + c * i}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
  }
  return l;
}

// faint zodiac wheel: 12 spokes and two rings, for filling large quiet areas
function zodiacWheel(cx, cy, R, o = 0.16) {
  let s = `<g opacity="${o}" stroke="${C.gold}" fill="none">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${R * 0.78}" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="${R * 0.3}" stroke-width="1.5"/>`;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    s += `<line x1="${(cx + R * 0.3 * Math.cos(a)).toFixed(1)}" y1="${(cy + R * 0.3 * Math.sin(a)).toFixed(1)}" x2="${(cx + R * Math.cos(a)).toFixed(1)}" y2="${(cy + R * Math.sin(a)).toFixed(1)}" stroke-width="1.5"/>`;
  }
  for (let i = 0; i < 72; i++) {
    const a = i * Math.PI / 36, r0 = R * (i % 6 === 0 ? 0.93 : 0.97);
    s += `<line x1="${(cx + r0 * Math.cos(a)).toFixed(1)}" y1="${(cy + r0 * Math.sin(a)).toFixed(1)}" x2="${(cx + R * Math.cos(a)).toFixed(1)}" y2="${(cy + R * Math.sin(a)).toFixed(1)}" stroke-width="1.5"/>`;
  }
  return s + '</g>';
}

// concentric orbit rings behind a hero object
function orbits(size = 520) {
  const c = size / 2;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)">
    <circle cx="${c}" cy="${c}" r="${c - 4}" fill="none" stroke="rgba(244,185,66,0.20)" stroke-width="1.5" stroke-dasharray="2 10"/>
    <circle cx="${c}" cy="${c}" r="${c - 46}" fill="none" stroke="rgba(244,185,66,0.28)" stroke-width="1.5"/>
    <circle cx="${c + (c - 46) * Math.cos(-0.6)}" cy="${c + (c - 46) * Math.sin(-0.6)}" r="6" fill="${C.gold}"/>
    <circle cx="${c + (c - 4) * Math.cos(2.4)}" cy="${c + (c - 4) * Math.sin(2.4)}" r="4" fill="#fff6dc" opacity=".8"/></svg>`;
}

const css = `
@font-face{font-family:Cinzel;font-weight:500;src:url(${FONT('cinzel/files/cinzel-latin-500-normal.woff2')})}
@font-face{font-family:Cinzel;font-weight:700;src:url(${FONT('cinzel/files/cinzel-latin-700-normal.woff2')})}
@font-face{font-family:Inter;font-weight:300;src:url(${FONT('inter/files/inter-latin-300-normal.woff2')})}
@font-face{font-family:Inter;font-weight:400;src:url(${FONT('inter/files/inter-latin-400-normal.woff2')})}
@font-face{font-family:Inter;font-weight:500;src:url(${FONT('inter/files/inter-latin-500-normal.woff2')})}
@font-face{font-family:Inter;font-weight:600;src:url(${FONT('inter/files/inter-latin-600-normal.woff2')})}
*{margin:0;padding:0;box-sizing:border-box;text-wrap:pretty}
.h1{text-wrap:balance}
html,body{width:1080px;height:1350px;overflow:hidden}
body{background:radial-gradient(130% 85% at 50% 20%, ${C.navy2} 0%, ${C.navy1} 48%, ${C.navy0} 100%);color:${C.ivory};font-family:Inter,sans-serif;position:relative}
.bg{position:absolute;inset:0}
.vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(3,6,18,.55) 100%)}
.frame{position:absolute;inset:44px;border:1.5px solid rgba(244,185,66,0.38)}
.frame:after{content:"";position:absolute;inset:10px;border:1px solid rgba(244,185,66,0.12)}
.corner{position:absolute;width:14px;height:14px;transform:rotate(45deg);background:${C.gold};opacity:.75}
.content{position:absolute;inset:112px 110px 168px 110px;display:flex;flex-direction:column}
.center{align-items:center;text-align:center}
.kicker{font-family:Inter;font-weight:500;font-size:26px;letter-spacing:.3em;text-transform:uppercase;color:${C.gold}}
.h1{font-family:Cinzel;font-weight:700;color:${C.ivory};line-height:1.08;letter-spacing:.01em;text-shadow:0 2px 24px rgba(5,10,28,.8)}
.sub{font-family:Inter;font-weight:300;font-size:36px;line-height:1.42;color:${C.ivory}}
.mute{color:${C.mute}}
.rule{width:96px;height:2px;background:${C.gold};margin:36px 0}
.orn{display:flex;align-items:center;gap:18px;justify-content:center}
.orn i{display:block;width:90px;height:1.5px;background:linear-gradient(90deg,transparent,${C.gold})}
.orn i:last-child{background:linear-gradient(90deg,${C.gold},transparent)}
.orn b{display:block;width:10px;height:10px;transform:rotate(45deg);background:${C.gold}}
.foot{position:absolute;left:0;right:0;bottom:82px;text-align:center;font-family:Cinzel;font-weight:500;font-size:22px;letter-spacing:.42em;color:${C.goldSoft}}
.panel{margin-top:auto;width:100%;border:1px solid rgba(244,185,66,0.30);background:linear-gradient(180deg,rgba(18,28,70,.55),rgba(8,14,40,.55));border-radius:6px;padding:30px 34px;text-align:left}
.facts{display:grid;grid-template-columns:1fr 1fr;gap:26px 32px}
.fact .k{font-size:20px;letter-spacing:.22em;text-transform:uppercase;color:${C.gold};font-weight:500;margin-bottom:8px}
.fact .v{font-size:30px;font-weight:400;line-height:1.28}
.hero{position:relative;display:flex;align-items:center;justify-content:center}
.photo{position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;filter:saturate(1.15) contrast(1.05)}
.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,10,28,.55) 0%,rgba(5,10,28,.25) 30%,rgba(5,10,28,.35) 55%,rgba(5,10,28,.78) 100%)}
.scrim.center{background:radial-gradient(60% 42% at 50% 50%,rgba(5,10,28,.62) 0%,rgba(5,10,28,.35) 60%,transparent 100%)}
.scrim.soft{background:linear-gradient(180deg,rgba(5,10,28,.25) 0%,rgba(5,10,28,.05) 35%,rgba(5,10,28,.2) 60%,rgba(5,10,28,.6) 100%)}
.vivid .bg{filter:saturate(1.4) contrast(1.08)}
.vivid .sub,.vivid .fact .v,.vivid .content div{text-shadow:0 1px 14px rgba(5,10,28,.95),0 0 3px rgba(5,10,28,.6)}
.vivid .mute{color:#d3d8ec}
.credit{position:absolute;right:66px;bottom:62px;font-size:15px;letter-spacing:.06em;color:rgba(243,236,220,.55)}
.panel{backdrop-filter:blur(6px)}
`;

function shell(inner, { seed = 7, grid = null, wheel = null, d = {} } = {}) {
  // v3 background modes: d.photo (a NASA/space photo path), d.classic (v2 navy look), or the vivid default
  const photo = d.photo ? `<img class="photo" src="file://${path.resolve(__dirname, d.photo)}" style="object-position:${d.photoPos || '50% 50%'}">
    <div class="scrim"></div>${d.scrim === 'center' ? '<div class="scrim center"></div>' : ''}` : '';
  const sky = d.photo ? `<svg class="bg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs><radialGradient id="sg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="1"/><stop offset="100%" stop-color="#fff6dc" stop-opacity="0"/></radialGradient></defs>${spikeStars(seed, 3)}${wheel ? zodiacWheel(...wheel) : ''}</svg>`
    : d.classic ? `<svg class="bg" width="1080" height="1350" viewBox="0 0 1080 1350">${nebula(seed)}${stars(seed)}${grid ? southGrid(...grid) : ''}${wheel ? zodiacWheel(...wheel) : ''}</svg>`
    : `<svg class="bg" width="1080" height="1350" viewBox="0 0 1080 1350">${vividNebula(seed, d.palette, d.intensity ?? 1)}${clusterStars(seed)}${stars(seed)}${spikeStars(seed)}${grid ? southGrid(...grid) : ''}${wheel ? zodiacWheel(...wheel) : ''}</svg><div class="scrim soft"></div>`;
  const credit = d.photoCredit ? `<div class="credit">${d.photoCredit}</div>` : '';
  const corners = [[37, 37], [1029, 37], [37, 1299], [1029, 1299]].map(([x, y]) => `<div class="corner" style="left:${x}px;top:${y}px"></div>`).join('');
  const base = !d.classic && !d.photo && BASES[d.palette] ? ` style="background:${BASES[d.palette]}"` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body class="${d.classic ? '' : 'vivid'}"${base}>
${photo}${sky}
<div class="vig"></div>
<div class="frame"></div>${corners}
${inner}
<div class="foot">VEDACHARTS</div>${credit}</body></html>`;
}
function shellV2(inner, { seed = 7, grid = null, wheel = null } = {}) {
  const corners = [[37, 37], [1029, 37], [37, 1299], [1029, 1299]].map(([x, y]) => `<div class="corner" style="left:${x}px;top:${y}px"></div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<svg class="bg" width="1080" height="1350" viewBox="0 0 1080 1350">${nebula(seed)}${stars(seed)}${grid ? southGrid(...grid) : ''}${wheel ? zodiacWheel(...wheel) : ''}</svg>
<div class="vig"></div>
<div class="frame"></div>${corners}
${inner}
<div class="foot">VEDACHARTS</div></body></html>`;
}

const orn = (m = '30px 0') => `<div class="orn" style="margin:${m}"><i></i><b></b><i></i></div>`;
const factPanel = facts => `<div class="panel"><div class="facts">${facts.map(f => `<div class="fact"><div class="k">${f[0]}</div><div class="v">${f[1]}</div></div>`).join('')}</div></div>`;

// shared centered layout for hero cards: kicker, hero, title, subtitle, fact panel
function heroLayout(d, heroSvg, { titleSize = 92, heroH = 400 } = {}) {
  return `<div class="content center">
    <div class="kicker">${d.kicker}</div>
    <div class="hero" style="height:${heroH}px;width:100%;margin-top:10px">${orbits(heroH + 20)}${heroSvg}</div>
    <div class="h1" style="font-size:${d.titleSize || titleSize}px;margin-top:6px">${d.title}</div>
    ${d.subtitle ? `<div class="sub mute" style="margin-top:18px;font-size:34px;max-width:820px">${d.subtitle}</div>` : ''}
    ${factPanel(d.facts)}
  </div>`;
}

// ---------- 1. Moon card ----------
function moonDisc(phase) {
  if (phase === 'new') {
    return `<svg width="270" height="270" viewBox="0 0 300 300" style="position:relative">
      <defs><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="74%" stop-color="${C.gold}" stop-opacity="0"/><stop offset="86%" stop-color="${C.gold}" stop-opacity=".45"/><stop offset="100%" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
      <radialGradient id="d" cx="40%" cy="38%" r="70%"><stop offset="0%" stop-color="#151d3d"/><stop offset="100%" stop-color="#03060f"/></radialGradient></defs>
      <circle cx="150" cy="150" r="150" fill="url(#g)"/>
      <circle cx="150" cy="150" r="114" fill="url(#d)" stroke="${C.gold}" stroke-width="3"/></svg>`;
  }
  return `<svg width="270" height="270" viewBox="0 0 300 300" style="position:relative">
    <defs><radialGradient id="f" cx="42%" cy="40%" r="62%"><stop offset="0%" stop-color="#fff6dc"/><stop offset="65%" stop-color="${C.gold}"/><stop offset="100%" stop-color="#b9821f"/></radialGradient>
    <radialGradient id="h" cx="50%" cy="50%" r="50%"><stop offset="66%" stop-color="${C.gold}" stop-opacity=".4"/><stop offset="100%" stop-color="${C.gold}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="150" cy="150" r="150" fill="url(#h)"/><circle cx="150" cy="150" r="108" fill="url(#f)"/>
    <circle cx="118" cy="122" r="14" fill="#c99a3a" opacity=".35"/><circle cx="178" cy="170" r="20" fill="#c99a3a" opacity=".28"/><circle cx="160" cy="105" r="8" fill="#c99a3a" opacity=".3"/></svg>`;
}
function moonCard(d) { return shell(heroLayout(d, moonDisc(d.phase)), { seed: d.seed || 11, d }); }

// ---------- 2. Nakshatra card ----------
function nakRing(n) {
  let s = '';
  const R = 180, cx = 210, cy = 210;
  for (let i = 0; i < 27; i++) {
    const a0 = (i / 27) * 2 * Math.PI - Math.PI / 2 + 0.03, a1 = ((i + 1) / 27) * 2 * Math.PI - Math.PI / 2 - 0.03;
    const p = (a, r) => `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    const on = i === n - 1;
    s += `<path d="M${p(a0, R)} A${R},${R} 0 0 1 ${p(a1, R)}" fill="none" stroke="${on ? C.gold : 'rgba(244,185,66,0.26)'}" stroke-width="${on ? 16 : 6}" stroke-linecap="round" ${on ? 'filter="url(#glo)"' : ''}/>`;
  }
  return `<svg width="420" height="420" viewBox="0 0 420 420" style="position:relative"><defs><filter id="glo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="inner" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${C.gold}" stop-opacity=".12"/><stop offset="100%" stop-color="${C.gold}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="210" cy="210" r="160" fill="url(#inner)"/>${s}
    <text x="210" y="228" text-anchor="middle" font-family="Cinzel" font-weight="700" font-size="120" fill="${C.ivory}">${n}</text>
    <text x="210" y="282" text-anchor="middle" font-family="Inter" font-weight="500" font-size="22" letter-spacing="6" fill="${C.gold}">OF 27</text></svg>`;
}
function nakshatraCard(d) {
  return shell(`<div class="content center">
    <div class="kicker">Nakshatra · ${d.meaning}</div>
    <div style="margin-top:40px">${nakRing(d.number)}</div>
    <div class="h1" style="font-size:112px;margin-top:30px">${d.name}</div>
    <div class="sub mute" style="margin-top:10px;font-size:32px">${d.span}</div>
    ${factPanel(d.facts)}
  </div>`, { seed: d.seed || 23, d });
}

// ---------- 3. List card (cover + item slides) ----------
function listCover(d) {
  return shell(`<div class="content">
    <div style="margin-top:120px" class="kicker">${d.kicker}</div>
    <div class="h1" style="font-size:${d.titleSize || 100}px;margin-top:36px;max-width:860px">${d.title}</div>
    ${orn('40px 0 36px 0;justify-content:flex-start')}
    <div class="sub mute" style="max-width:780px">${d.subtitle}</div>
    <div style="margin-top:auto;font-size:26px;letter-spacing:.24em;color:${C.gold};text-transform:uppercase;font-weight:500">Swipe →</div>
  </div>`, { seed: d.seed || 31, wheel: [940, 1040, 280, 0.2], d });
}
function listSlide(d) {
  if (d.intensity === undefined) d = { ...d, intensity: 0.75 };
  return shell(`<div class="content">
    <div class="kicker" style="text-align:center">${d.kicker}</div>
    ${orn('22px 0 6px 0')}
    <div style="margin-top:14px;display:flex;flex-direction:column">
    ${d.items.map((it, i) => `<div style="display:flex;gap:30px;align-items:center;padding:24px 0;${i < d.items.length - 1 ? 'border-bottom:1px solid rgba(244,185,66,0.2)' : ''}">
      <div style="width:220px;flex:none"><div style="font-family:Cinzel;font-weight:700;font-size:38px;color:${C.gold};line-height:1.1">${it[0]}</div><div style="font-size:23px;color:${C.mute};margin-top:4px;letter-spacing:.04em">${it[1]}</div></div>
      <div style="font-size:34px;font-weight:300;line-height:1.32">${it[2]}</div></div>`).join('')}
    </div>
    <div style="margin-top:auto;text-align:center;font-size:22px;letter-spacing:.3em;color:${C.mute};text-transform:uppercase">${d.page}</div>
  </div>`, { seed: d.seed || 37, d });
}

// ---------- 4. Quote / reflection card ----------
function quoteCard(d) {
  if (d.photo && d.scrim === undefined) d = { ...d, scrim: 'center' };
  return shell(`<div class="content center" style="justify-content:center">
    <div class="kicker">${d.kicker}</div>
    ${orn('40px 0')}
    <div class="h1" style="font-weight:500;font-size:${d.size || 68}px;line-height:1.28;max-width:840px">${d.text}</div>
    ${orn('40px 0')}
    ${d.attribution ? `<div class="sub mute" style="font-size:30px">${d.attribution}</div>` : ''}
  </div>`, { seed: d.seed || 41, wheel: [540, 675, 470, 0.09], d });
}

// ---------- 5. Transit card ----------
const GLYPH = { sun: '☉', moon: '☽', mars: '♂', mercury: '☿', jupiter: '♃', venus: '♀', saturn: '♄', rahu: '☊', ketu: '☋' };
function transitCard(d) {
  const n = d.planets.length, size = n > 1 ? 210 : 260;
  const glyphs = `<div style="position:relative;display:flex;gap:40px">${d.planets.map(p => `<div style="width:${size}px;height:${size}px;border-radius:50%;border:2.5px solid ${C.gold};display:flex;align-items:center;justify-content:center;font-size:${size * 0.55}px;color:${C.gold};font-family:'DejaVu Sans',serif;background:radial-gradient(circle,rgba(244,185,66,.22),rgba(11,21,51,.85) 72%);box-shadow:0 0 60px rgba(244,185,66,.25)">${GLYPH[p]}</div>`).join('')}</div>`;
  return shell(heroLayout(d, glyphs, { titleSize: 84 }), { seed: d.seed || 53, d });
}

// ---------- 6. Festival card (diya lamp) ----------
function diya() {
  return `<svg width="360" height="370" viewBox="-20 -40 360 370" style="position:relative;overflow:visible">
    <defs>
      <radialGradient id="glow" cx="50%" cy="42%" r="50%"><stop offset="0%" stop-color="${C.gold}" stop-opacity=".55"/><stop offset="100%" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
      <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="${C.gold}"/><stop offset="70%" stop-color="#ffe7a8"/><stop offset="100%" stop-color="#fff8e6"/></linearGradient>
      <linearGradient id="bowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${C.gold}"/><stop offset="100%" stop-color="#9c6c18"/></linearGradient>
    </defs>
    <ellipse cx="160" cy="125" rx="175" ry="160" fill="url(#glow)"/>
    <path d="M160 40 C 186 82, 188 118, 160 142 C 132 118, 134 82, 160 40 Z" fill="url(#flame)"/>
    <path d="M160 92 C 170 108, 170 124, 160 134 C 150 124, 150 108, 160 92 Z" fill="#fff8e6" opacity=".9"/>
    <path d="M40 170 Q 160 158 280 170 Q 268 250 160 262 Q 52 250 40 170 Z" fill="url(#bowl)"/>
    <path d="M40 170 Q 160 182 280 170" fill="none" stroke="#ffe7a8" stroke-width="3" opacity=".7"/>
    <path d="M70 200 Q 160 214 250 200" fill="none" stroke="#7a5212" stroke-width="2" opacity=".5"/>
    <path d="M280 170 Q 300 162 306 150" fill="none" stroke="${C.gold}" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
}
function festivalCard(d) { return shell(heroLayout(d, diya(), { titleSize: 104 }), { seed: d.seed || 61, d }); }

// ====================== v4 (2026-11-15) ======================
// More variety for the Instagram grid: new cover layouts, a 12-sign grid card, an ivory (light) mode,
// and planet-themed cards where each graha has its own colours and artwork.

const SIGNS = [
  ['♈', 'Aries', 'Mesha'], ['♉', 'Taurus', 'Vrishabha'], ['♊', 'Gemini', 'Mithuna'], ['♋', 'Cancer', 'Karka'],
  ['♌', 'Leo', 'Simha'], ['♍', 'Virgo', 'Kanya'], ['♎', 'Libra', 'Tula'], ['♏', 'Scorpio', 'Vrischika'],
  ['♐', 'Sagittarius', 'Dhanu'], ['♑', 'Capricorn', 'Makara'], ['♒', 'Aquarius', 'Kumbha'], ['♓', 'Pisces', 'Meena'],
];
const G = ch => `<span style="font-family:'DejaVu Sans',sans-serif">${ch}&#xFE0E;</span>`;

// ---------- ivory (light) shell: parchment card, navy text, gold details ----------
const IV = { bg: '#f4ecdb', bg2: '#e9dcc0', ink: '#16204a', soft: '#5a5f7a', gold: '#b07d1e' };
function ivoryShell(inner, { wheel = true } = {}) {
  const corners = [[37, 37], [1029, 37], [37, 1299], [1029, 1299]].map(([x, y]) => `<div class="corner" style="left:${x}px;top:${y}px;background:${IV.gold}"></div>`).join('');
  const grain = `<svg class="bg" width="1080" height="1350"><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .35  0 0 0 0 .2  0 0 0 .07 0"/></filter><rect width="1080" height="1350" filter="url(#gr)"/>
    ${wheel ? zodiacWheel(540, 1500, 760, 0.22).replace(/stroke="#f4b942"/g, `stroke="${IV.gold}"`) : ''}</svg>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    body.iv{background:radial-gradient(120% 90% at 50% 25%, ${IV.bg} 0%, ${IV.bg2} 100%);color:${IV.ink}}
    body.iv .h1{color:${IV.ink};text-shadow:none} body.iv .kicker{color:${IV.gold}} body.iv .mute{color:${IV.soft}}
    body.iv .frame{border-color:rgba(176,125,30,.55)} body.iv .frame:after{border-color:rgba(176,125,30,.25)}
    body.iv .foot{color:rgba(176,125,30,.85)} body.iv .orn b,body.iv .orn i{background:${IV.gold}}
    body.iv .orn i{background:linear-gradient(90deg,transparent,${IV.gold})} body.iv .orn i:last-child{background:linear-gradient(90deg,${IV.gold},transparent)}
  </style></head><body class="iv">${grain}<div class="frame"></div>${corners}${inner}<div class="foot">VEDACHARTS</div></body></html>`;
}

// ---------- listCover v4: layout "left" (v3 default), "arc" (12 glyphs in an arc), "ivory" (light card) ----------
const listCoverV3 = listCover;
function glyphArc(color, ring) {
  let s = '';
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (1.08 + i * (0.84 / 11)), R = 400, x = 430 + R * Math.cos(a), y = 290 + R * Math.sin(a) * 0.62;
    s += `<div style="position:absolute;left:${(x - 34).toFixed(0)}px;top:${(y - 34).toFixed(0)}px;width:68px;height:68px;border-radius:50%;border:1.5px solid ${ring};display:flex;align-items:center;justify-content:center;font-size:36px;color:${color}">${G(SIGNS[i][0])}</div>`;
  }
  return `<div style="position:relative;width:860px;height:250px;margin-top:-10px">${s}</div>`;
}
function listCoverV4(d) {
  const layout = d.layout || 'left';
  if (layout === 'left') return listCoverV3(d);
  if (layout === 'arc') {
    return shell(`<div class="content center">
      ${glyphArc(C.gold, 'rgba(244,185,66,.45)')}
      <div class="kicker" style="margin-top:46px">${d.kicker}</div>
      <div class="h1" style="font-size:${d.titleSize || 92}px;margin-top:30px;max-width:860px">${d.title}</div>
      ${orn('36px 0 30px 0')}
      <div class="sub mute" style="max-width:800px">${d.subtitle}</div>
      <div style="margin-top:auto;font-size:26px;letter-spacing:.24em;color:${C.gold};text-transform:uppercase;font-weight:500">Swipe →</div>
    </div>`, { seed: d.seed || 31, d });
  }
  if (layout === 'ivory') {
    return ivoryShell(`<div class="content center">
      ${glyphArc(IV.ink, 'rgba(176,125,30,.6)')}
      <div class="kicker" style="margin-top:46px">${d.kicker}</div>
      <div class="h1" style="font-size:${d.titleSize || 96}px;margin-top:30px;max-width:880px">${d.title}</div>
      ${orn('36px 0 30px 0')}
      <div class="sub mute" style="max-width:800px">${d.subtitle}</div>
      <div style="margin-top:auto;font-size:26px;letter-spacing:.24em;color:${IV.gold};text-transform:uppercase;font-weight:600">Swipe →</div>
    </div>`, { wheel: false });
  }
  return listCoverV3(d);
}

// ---------- signGrid: all 12 signs on one card (3 x 4 tiles). items: 12 short lines (≤ 7 words), Aries→Pisces ----------
function signGrid(d) {
  const iv = d.layout === 'ivory';
  const ink = iv ? IV.ink : C.ivory, acc = iv ? IV.gold : C.gold, sub = iv ? IV.soft : '#d3d8ec';
  const tile = iv ? 'background:rgba(255,255,255,.35);border:1px solid rgba(176,125,30,.35)' : 'background:linear-gradient(180deg,rgba(18,28,70,.62),rgba(8,14,40,.62));border:1px solid rgba(244,185,66,.28);backdrop-filter:blur(5px)';
  const tiles = d.items.map((t, i) => `<div style="${tile};border-radius:10px;padding:18px 18px 20px;display:flex;flex-direction:column;align-items:center;text-align:center">
      <div style="font-size:44px;color:${acc};line-height:1">${G(SIGNS[i][0])}</div>
      <div style="font-family:Cinzel;font-weight:700;font-size:25px;color:${ink};margin-top:8px;letter-spacing:.04em">${SIGNS[i][1]}</div>
      <div style="font-size:17px;color:${sub};letter-spacing:.08em;text-transform:uppercase;margin-top:2px">${SIGNS[i][2]}</div>
      <div style="font-size:23px;line-height:1.3;color:${ink};margin-top:10px;font-weight:${iv ? 400 : 300}">${t}</div></div>`).join('');
  const inner = `<div class="content center" style="inset:100px 84px 150px 84px">
    <div class="kicker">${d.kicker}</div>
    <div class="h1" style="font-size:${d.titleSize || 52}px;margin-top:16px;max-width:900px">${d.title}</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;width:100%;margin-top:28px">${tiles}</div>
  </div>`;
  return iv ? ivoryShell(inner, { wheel: false }) : shell(inner, { seed: d.seed || 43, d: { intensity: 0.7, ...d } });
}

// ---------- planet-themed cards ----------
// Colours loosely follow the traditional graha colours (Sun copper-red, Moon white, Mars red, Mercury green,
// Jupiter yellow, Venus white/pink, Saturn dark blue, Rahu smoky, Ketu ember).
const PLANETS = {
  sun:     { en: 'The Sun', sk: 'Surya', g: '☉', base: ['#5a1a08', '#2a0c10', '#0c0508'], acc: '#ffb547', neb: ['#ff7a1a', '#ffcf5a', '#c2271a'] },
  moon:    { en: 'The Moon', sk: 'Chandra', g: '☽', base: ['#1c2a52', '#0d1530', '#04070f'], acc: '#e6ecf7', neb: ['#9fb6ff', '#e8eeff', '#5f6fc4'] },
  mars:    { en: 'Mars', sk: 'Mangala', g: '♂', base: ['#4a0d0d', '#220814', '#0a0408'], acc: '#ff7a5c', neb: ['#ff3b2f', '#ff8a5c', '#7a1530'] },
  mercury: { en: 'Mercury', sk: 'Budha', g: '☿', base: ['#0b3a2c', '#0a1c24', '#040a0c'], acc: '#6fe3b0', neb: ['#2fd48f', '#9cf0c9', '#1f7f8f'] },
  jupiter: { en: 'Jupiter', sk: 'Guru', g: '♃', base: ['#4d3208', '#241608', '#0c0804'], acc: '#ffcf4a', neb: ['#ffb31a', '#ffe08a', '#c46a12'] },
  venus:   { en: 'Venus', sk: 'Shukra', g: '♀', base: ['#4a1838', '#22102c', '#0a0612'], acc: '#ffc2d6', neb: ['#ff8fbf', '#fff0f5', '#b45cd6'] },
  saturn:  { en: 'Saturn', sk: 'Shani', g: '♄', base: ['#0f1a4d', '#080d2a', '#020410'], acc: '#9db8ff', neb: ['#3d5bff', '#7aa0ff', '#2a2f8f'] },
  rahu:    { en: 'Rahu', sk: 'North node', g: '☊', base: ['#25183d', '#110c1f', '#05040a'], acc: '#c3a8ff', neb: ['#7a4dff', '#c3a8ff', '#3a2a6e'] },
  ketu:    { en: 'Ketu', sk: 'South node', g: '☋', base: ['#3d1c10', '#1a0e10', '#070406'], acc: '#ffa66b', neb: ['#ff7a2f', '#ffc08a', '#7a2f4d'] },
};

function planetSky(p, seed) {
  const P = PLANETS[p], r = rng(seed * 17 + 9);
  let defs = '', layers = '';
  P.neb.forEach((c, i) => {
    const cx = 15 + r() * 70, cy = 10 + r() * 80;
    defs += `<filter id="pn${i}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${(0.0024 + r() * 0.0014).toFixed(4)}" numOctaves="5" seed="${Math.floor(r() * 999)}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 ${hex2(c, 0)}  0 0 0 0 ${hex2(c, 1)}  0 0 0 0 ${hex2(c, 2)}  ${(3.4 + r()).toFixed(2)} 0 0 0 -1.7"/></filter>
      <radialGradient id="pm${i}" cx="${cx.toFixed(0)}%" cy="${cy.toFixed(0)}%" r="${(45 + r() * 25).toFixed(0)}%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="pk${i}"><rect width="1080" height="1350" fill="url(#pm${i})"/></mask>`;
    layers += `<g mask="url(#pk${i})" opacity="${(0.75 - i * 0.12).toFixed(2)}"><rect width="1080" height="1350" filter="url(#pn${i})" style="mix-blend-mode:screen"/></g>`;
  });
  return `<defs>${defs}<radialGradient id="sg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="1"/><stop offset="35%" stop-color="#fff6dc" stop-opacity=".55"/><stop offset="100%" stop-color="#fff6dc" stop-opacity="0"/></radialGradient></defs>${layers}${stars(seed)}${spikeStars(seed, 4)}`;
}

// planet artwork, drawn in a 600x600 box centred on (300,300)
function planetArt(p, size = 460) {
  const P = PLANETS[p], id = p;
  const sphere = (c0, c1, c2, extra = '', R = 170) => `
    <defs><radialGradient id="${id}b" cx="36%" cy="32%" r="75%"><stop offset="0" stop-color="${c0}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
    <radialGradient id="${id}h" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="${P.acc}" stop-opacity=".45"/><stop offset="1" stop-color="${P.acc}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}t" cx="72%" cy="74%" r="70%"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".6" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}c"><circle cx="300" cy="300" r="${R}"/></clipPath>
    <filter id="${id}n"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="4" seed="${p.length * 7}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.12"/></filter></defs>
    <circle cx="300" cy="300" r="${R + 95}" fill="url(#${id}h)"/>
    <circle cx="300" cy="300" r="${R}" fill="url(#${id}b)"/>
    <g clip-path="url(#${id}c)">${extra}<rect x="${300 - R}" y="${300 - R}" width="${2 * R}" height="${2 * R}" filter="url(#${id}n)" opacity=".5"/><circle cx="300" cy="300" r="${R}" fill="url(#${id}t)"/></g>`;
  let art = '';
  if (p === 'sun') {
    let rays = '';
    for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, L = i % 2 ? 250 : 285; rays += `<line x1="${300 + 185 * Math.cos(a)}" y1="${300 + 185 * Math.sin(a)}" x2="${300 + L * Math.cos(a)}" y2="${300 + L * Math.sin(a)}" stroke="#ffcf5a" stroke-width="${i % 2 ? 3 : 5}" stroke-linecap="round" opacity=".75"/>`; }
    art = `<defs><filter id="sunb"><feGaussianBlur stdDeviation="6"/></filter><radialGradient id="sunc" cx="50%" cy="50%" r="50%"><stop offset=".45" stop-color="#ffb547" stop-opacity=".8"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient></defs>
      <circle cx="300" cy="300" r="300" fill="url(#sunc)"/><g filter="url(#sunb)">${rays}</g>` + sphere('#fff6c8', '#ffb02e', '#e0451a', '', 172).replace(/<circle cx="300" cy="300" r="\d+" fill="url\(#sunt\)"\/>/, '');
  } else if (p === 'moon') {
    const cr = [[250, 250, 30], [350, 330, 42], [280, 380, 20], [370, 230, 16], [215, 330, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9aa6c2" opacity=".35"/><circle cx="${x - 3}" cy="${y - 3}" r="${r}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`).join('');
    art = sphere('#ffffff', '#dfe5f2', '#8d97b5', cr);
  } else if (p === 'mars') {
    art = sphere('#ffb08a', '#d9482a', '#5e1210', `<ellipse cx="300" cy="138" rx="56" ry="14" fill="#fff" opacity=".28"/><ellipse cx="250" cy="300" rx="70" ry="26" fill="#6e1a10" opacity=".35" transform="rotate(-12 250 300)"/><ellipse cx="360" cy="360" rx="50" ry="18" fill="#6e1a10" opacity=".3"/>`);
  } else if (p === 'mercury') {
    art = sphere('#d8fff0', '#4fbf94', '#14524a', `<circle cx="250" cy="260" r="22" fill="#0e3d36" opacity=".3"/><circle cx="350" cy="350" r="30" fill="#0e3d36" opacity=".25"/>`, 140);
  } else if (p === 'jupiter') {
    const bands = [[200, 24, '#b5651d'], [238, 14, '#f7d79a'], [272, 30, '#c97a2c'], [318, 18, '#fff0c9'], [350, 34, '#a85a20'], [398, 16, '#e7b86a']].map(([y, h, c]) => `<rect x="100" y="${y}" width="400" height="${h}" fill="${c}" opacity=".55"/>`).join('');
    art = sphere('#fff3cf', '#ffc04a', '#8a4a12', `<g filter="url(#jb)">${bands}<ellipse cx="350" cy="365" rx="34" ry="18" fill="#c0441a" opacity=".7"/></g>`, 180).replace('<defs>', '<defs><filter id="jb"><feGaussianBlur stdDeviation="5"/></filter>');
  } else if (p === 'venus') {
    art = sphere('#ffffff', '#ffd9e6', '#b56a9a', `<g opacity=".35"><path d="M130 260 Q300 220 470 280" stroke="#fff" stroke-width="30" fill="none"/><path d="M130 350 Q300 310 470 370" stroke="#ffb3cf" stroke-width="24" fill="none"/></g>`, 160);
  } else if (p === 'saturn') {
    const ring = (half) => `<g clip-path="url(#sat${half})"><ellipse cx="300" cy="300" rx="290" ry="70" fill="none" stroke="#b9cbff" stroke-width="16" opacity=".75"/><ellipse cx="300" cy="300" rx="250" ry="58" fill="none" stroke="#7d93d9" stroke-width="12" opacity=".7"/><ellipse cx="300" cy="300" rx="222" ry="50" fill="none" stroke="#dfe7ff" stroke-width="5" opacity=".6"/></g>`;
    art = `<defs><clipPath id="sattop"><rect x="0" y="0" width="600" height="300"/></clipPath><clipPath id="satbot"><rect x="0" y="300" width="600" height="300"/></clipPath></defs>
      <g transform="rotate(-16 300 300)">${ring('top')}</g>` + sphere('#cfdcff', '#4a63c9', '#121a4d', `<rect x="100" y="250" width="400" height="20" fill="#9fb4ff" opacity=".25"/><rect x="100" y="320" width="400" height="26" fill="#0d1440" opacity=".25"/>`, 150) + `<g transform="rotate(-16 300 300)">${ring('bot')}</g>`;
  } else if (p === 'rahu') {
    art = `<defs><radialGradient id="rc" cx="50%" cy="50%" r="50%"><stop offset=".52" stop-color="#e8dcff" stop-opacity=".95"/><stop offset=".6" stop-color="#9b7bff" stop-opacity=".6"/><stop offset="1" stop-color="#3a2a6e" stop-opacity="0"/></radialGradient><filter id="rb"><feGaussianBlur stdDeviation="4"/></filter></defs>
      <circle cx="300" cy="300" r="290" fill="url(#rc)"/><circle cx="300" cy="300" r="158" fill="#05030a" filter="url(#rb)"/><circle cx="300" cy="300" r="152" fill="#07050e"/>
      <circle cx="300" cy="300" r="158" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>`;
  } else if (p === 'ketu') {
    art = `<defs><linearGradient id="kt" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd2a8" stop-opacity=".95"/><stop offset=".35" stop-color="#ff7a2f" stop-opacity=".55"/><stop offset="1" stop-color="#7a2f4d" stop-opacity="0"/></linearGradient>
      <radialGradient id="kh" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ffd2a8"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient><filter id="kb"><feGaussianBlur stdDeviation="10"/></filter></defs>
      <path d="M420 170 L40 560 L120 600 Z" fill="url(#kt)" filter="url(#kb)"/><path d="M430 175 L120 520 L180 560 Z" fill="url(#kt)" opacity=".8" filter="url(#kb)"/>
      <circle cx="420" cy="180" r="120" fill="url(#kh)"/><circle cx="420" cy="180" r="34" fill="#fff"/>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 600 600" style="overflow:visible">${art}</svg>`;
}

function planetShell(p, inner, seed) {
  const P = PLANETS[p];
  const corners = [[37, 37], [1029, 37], [37, 1299], [1029, 1299]].map(([x, y]) => `<div class="corner" style="left:${x}px;top:${y}px;background:${P.acc}"></div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}
    body.pl{background:radial-gradient(120% 80% at 50% 28%, ${P.base[0]} 0%, ${P.base[1]} 50%, ${P.base[2]} 100%)}
    .pl .frame{border-color:${P.acc}66} .pl .frame:after{border-color:${P.acc}26} .pl .foot{color:${P.acc}aa}
    .pl .kicker{color:${P.acc}} .pl .orn b{background:${P.acc}} .pl .orn i{background:linear-gradient(90deg,transparent,${P.acc})} .pl .orn i:last-child{background:linear-gradient(90deg,${P.acc},transparent)}
    .pl .content div{text-shadow:0 1px 14px rgba(0,0,0,.9),0 0 3px rgba(0,0,0,.6)}
  </style></head><body class="pl vivid"><svg class="bg" width="1080" height="1350" viewBox="0 0 1080 1350">${planetSky(p, seed)}</svg>
  <div class="vig"></div><div class="frame"></div>${corners}${inner}<div class="foot">VEDACHARTS</div></body></html>`;
}

// planetCard: planet, kicker, page ("1 / 9"), line (headline, ≤ 10 words), body (≤ 18 words), facts [[k,v],[k,v]]
function planetCard(d) {
  const P = PLANETS[d.planet];
  const chips = (d.facts || []).map(([k, v]) => `<div style="border:1px solid ${P.acc}77;border-radius:999px;padding:12px 26px;font-size:24px;background:rgba(0,0,0,.28)"><span style="color:${P.acc};letter-spacing:.18em;text-transform:uppercase;font-size:18px;font-weight:600;margin-right:12px">${k}</span>${v}</div>`).join('');
  return planetShell(d.planet, `<div class="content center" style="inset:100px 100px 150px 100px">
    <div style="display:flex;justify-content:space-between;width:100%"><div class="kicker" style="font-size:22px">${d.kicker}</div><div class="kicker" style="font-size:22px;color:#f3ecdc">${d.page || ''}</div></div>
    <div style="height:500px;width:100%;display:flex;align-items:center;justify-content:center;margin-top:10px">${planetArt(d.planet, 500)}</div>
    <div style="display:flex;align-items:baseline;gap:22px;margin-top:4px"><div class="h1" style="font-size:${d.titleSize || 86}px">${P.en}</div><div style="font-size:54px;color:${P.acc};font-family:'DejaVu Sans',serif">${P.g}&#xFE0E;</div></div>
    <div style="font-family:Cinzel;font-weight:500;font-size:28px;letter-spacing:.32em;text-transform:uppercase;color:${P.acc};margin-top:6px">${P.sk}</div>
    ${orn('24px 0 22px 0')}
    <div style="font-family:Cinzel;font-weight:700;font-size:${d.lineSize || 46}px;line-height:1.2;max-width:860px;color:#fbf6ea;text-wrap:balance">${d.line}</div>
    ${d.body ? `<div class="sub" style="font-size:31px;margin-top:16px;max-width:820px;color:#e8e3d6">${d.body}</div>` : ''}
    <div style="margin-top:auto;display:flex;gap:16px;justify-content:center;flex-wrap:wrap">${chips}</div>
  </div>`, d.seed || 71);
}

// planetCover: kicker, title, subtitle. All nine grahas in a row of small orbs.
function planetCover(d) {
  const order = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];
  const orbs = order.map((p, i) => { const a = Math.PI * (1.1 + i * 0.8 / 8), x = 430 + 400 * Math.cos(a), y = 330 + 300 * Math.sin(a) * 0.9;
    return `<div style="position:absolute;left:${(x - 60).toFixed(0)}px;top:${(y - 60).toFixed(0)}px;width:120px;height:120px">${planetArt(p, 120)}</div>`; }).join('');
  return shell(`<div class="content center">
    <div style="position:relative;width:860px;height:300px">${orbs}</div>
    <div class="kicker" style="margin-top:40px">${d.kicker}</div>
    <div class="h1" style="font-size:${d.titleSize || 92}px;margin-top:26px;max-width:880px">${d.title}</div>
    ${orn('32px 0 26px 0')}
    <div class="sub mute" style="max-width:800px">${d.subtitle}</div>
    <div style="margin-top:auto;font-size:26px;letter-spacing:.24em;color:${C.gold};text-transform:uppercase;font-weight:500">Swipe →</div>
  </div>`, { seed: d.seed || 33, d: { palette: 'orion', intensity: 0.8, ...d } });
}

// listSlide v4: layout "ivory" gives the light parchment version (pairs with an ivory cover)
const listSlideV3 = listSlide;
function listSlideV4(d) {
  if (d.layout !== 'ivory') return listSlideV3(d);
  return ivoryShell(`<div class="content">
    <div class="kicker" style="text-align:center">${d.kicker}</div>
    ${orn('22px 0 6px 0')}
    <div style="margin-top:14px;display:flex;flex-direction:column">
    ${d.items.map((it, i) => `<div style="display:flex;gap:30px;align-items:center;padding:24px 0;${i < d.items.length - 1 ? 'border-bottom:1px solid rgba(176,125,30,0.3)' : ''}">
      <div style="width:220px;flex:none"><div style="font-family:Cinzel;font-weight:700;font-size:38px;color:${IV.gold};line-height:1.1">${it[0]}</div><div style="font-size:23px;color:${IV.soft};margin-top:4px;letter-spacing:.04em">${it[1]}</div></div>
      <div style="font-size:34px;font-weight:400;line-height:1.32;color:${IV.ink}">${it[2]}</div></div>`).join('')}
    </div>
    <div style="margin-top:auto;text-align:center;font-size:22px;letter-spacing:.3em;color:${IV.soft};text-transform:uppercase">${d.page}</div>
  </div>`, { wheel: false });
}

// ====================== v5 (2026-11-22) ======================
// factCard: substantive education and fun facts (classical texts, teachers, planets, signs, the tradition).
// Fields: kicker, stat (big number or short word, optional), statLabel (optional), glyph (optional, used when no stat),
// title (≤ 8 words), body (≤ 35 words), source (short citation, e.g. "Brihat Jataka · Varahamihira · 6th century"),
// optional series ("Fun fact 3"), layout "ivory" for the light parchment look, palette for vivid skies.
function factCard(d) {
  const iv = d.layout === 'ivory';
  const ink = iv ? IV.ink : C.ivory, acc = iv ? IV.gold : C.gold, soft = iv ? IV.soft : '#d3d8ec';
  const ring = iv ? 'rgba(176,125,30,.55)' : 'rgba(244,185,66,.45)';
  const hero = d.stat
    ? `<div style="position:relative;display:flex;flex-direction:column;align-items:center">
        <div style="font-family:Cinzel;font-weight:700;font-size:${d.statSize || 200}px;line-height:1;color:${acc};text-shadow:${iv ? 'none' : '0 0 60px rgba(244,185,66,.35)'}">${d.stat}</div>
        ${d.statLabel ? `<div style="font-size:28px;letter-spacing:.32em;text-transform:uppercase;color:${soft};margin-top:14px;font-weight:500">${d.statLabel}</div>` : ''}</div>`
    : `<div style="width:230px;height:230px;border-radius:50%;border:2.5px solid ${acc};display:flex;align-items:center;justify-content:center;font-size:120px;color:${acc};background:${iv ? 'rgba(255,255,255,.35)' : 'radial-gradient(circle,rgba(244,185,66,.2),rgba(11,21,51,.85) 72%)'};box-shadow:${iv ? 'none' : '0 0 60px rgba(244,185,66,.25)'}">${G(d.glyph || '✦')}</div>`;
  const inner = `<div class="content center" style="inset:112px 110px 160px 110px">
    <div style="display:flex;justify-content:space-between;width:100%"><div class="kicker" style="font-size:23px">${d.kicker}</div>${d.series ? `<div class="kicker" style="font-size:23px;color:${soft}">${d.series}</div>` : ''}</div>
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%">
      ${hero}
      ${orn('40px 0 34px 0')}
      <div class="h1" style="font-size:${d.titleSize || 66}px;max-width:860px;color:${ink}">${d.title}</div>
      <div class="sub" style="font-size:${d.bodySize || 34}px;margin-top:26px;max-width:830px;color:${iv ? IV.ink : '#ece6d6'};font-weight:${iv ? 400 : 300}">${d.body}</div>
    </div>
    ${d.source ? `<div style="border:1px solid ${ring};border-radius:999px;padding:14px 30px;font-size:22px;color:${soft};letter-spacing:.04em;background:${iv ? 'rgba(255,255,255,.3)' : 'rgba(5,10,28,.45)'}"><span style="color:${acc};letter-spacing:.2em;text-transform:uppercase;font-weight:600;font-size:18px;margin-right:12px">Source</span>${d.source}</div>` : ''}
  </div>`;
  return iv ? ivoryShell(inner, { wheel: false }) : shell(inner, { seed: d.seed || 81, wheel: [540, 640, 430, 0.07], d: { intensity: 0.8, ...d } });
}

module.exports = { moonCard, nakshatraCard, listCover: listCoverV4, listSlide: listSlideV4, quoteCard, transitCard, festivalCard, signGrid, planetCard, planetCover, factCard };

