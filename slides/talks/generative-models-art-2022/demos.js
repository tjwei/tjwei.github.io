/* Animations of 深度生成模型與生成藝術. Every number shown is computed here from the formula on the slide. */
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const blend = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join(',')})`; };
const kit = c => ({
  text(s, x, y, size = 26, color = '#142b28', align = 'left', weight = 500, font = '"Inter","Noto Sans TC",sans-serif') { c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); },
  line(pts, color, w = 4, dash = []) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
  area(pts, color) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = color; c.fill(); },
  dot(x, y, r, color, ring, lw = 3) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); if (ring) { c.strokeStyle = ring; c.lineWidth = lw; c.stroke(); } },
  box(x, y, w, h, r, fill, stroke, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } },
  arrow(x0, y0, x1, y1, color, w = 6) { const a = Math.atan2(y1 - y0, x1 - x0), s = w * 2.6; this.line([[x0, y0], [x1 - s * .8 * Math.cos(a), y1 - s * .8 * Math.sin(a)]], color, w); this.area([[x1, y1], [x1 - s * 1.6 * Math.cos(a - .42), y1 - s * 1.6 * Math.sin(a - .42)], [x1 - s * 1.6 * Math.cos(a + .42), y1 - s * 1.6 * Math.sin(a + .42)]], color); },
});

/* An owl drawn from numbers.  coarse: tilt, wide, ear   middle: eye, beak, belly   fine: body, wing, iris colours */
const owl = (c, x, y, s, o) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.tilt || 0); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#142b28'; c.lineWidth = 5;
  const w = 78 * o.wide, turn = (o.turn || 0) * 16, open = o.open ?? 1, shape = f => { c.beginPath(); f(); };
  const fs = col => { c.fillStyle = col; c.fill(); c.stroke(); };
  shape(() => { c.moveTo(-w * .62, -88); c.lineTo(-w * .86, -88 - 46 * o.ear); c.lineTo(-w * .16, -104); c.closePath(); }); fs(o.wing);
  shape(() => { c.moveTo(w * .62, -88); c.lineTo(w * .86, -88 - 46 * o.ear); c.lineTo(w * .16, -104); c.closePath(); }); fs(o.wing);
  shape(() => { c.moveTo(-w, 40); c.bezierCurveTo(-w * 1.06, -70, -w * .8, -112, 0, -112); c.bezierCurveTo(w * .8, -112, w * 1.06, -70, w, 40); c.bezierCurveTo(w * .9, 122, -w * .9, 122, -w, 40); }); fs(o.body);
  shape(() => c.ellipse(turn * .5, 51, w * .58, 40, 0, 0, 7)); c.fillStyle = o.light; c.fill();
  c.lineWidth = 4; const n = Math.round(o.belly); for (let i = 0; i < n; i++) for (let j = 0; j < 3 - i % 2; j++) { const X = turn * .5 + (j - (2 - i % 2) / 2) * 26, Y = 29 + i * 16; shape(() => { c.moveTo(X - 8, Y); c.quadraticCurveTo(X, Y + 9, X + 8, Y); }); c.strokeStyle = o.wing; c.stroke(); }
  c.strokeStyle = '#142b28'; c.lineWidth = 5;
  for (const q of [-1, 1]) { shape(() => { c.moveTo(q * w * .96, -8); c.bezierCurveTo(q * w * 1.32, 14, q * w * 1.2, 74, q * w * .84, 84); c.bezierCurveTo(q * w * .74, 50, q * w * .8, 20, q * w * .96, -8); }); fs(o.wing); }
  for (const q of [-1, 1]) { const X = q * w * .42 + turn, R = 27 * o.eye; shape(() => c.arc(X, -42, R, 0, 7)); fs('#fff'); if (open > .12) { shape(() => c.ellipse(X + turn * .4, -42, R * .56, R * .56 * open, 0, 0, 7)); c.fillStyle = o.iris; c.fill(); shape(() => c.ellipse(X + turn * .4, -42, R * .3, R * .3 * open, 0, 0, 7)); c.fillStyle = '#142b28'; c.fill(); } else { shape(() => { c.moveTo(X - R * .6, -42); c.quadraticCurveTo(X, -30, X + R * .6, -42); }); c.stroke(); } }
  const m = o.mouth || 0; shape(() => { c.moveTo(-13 * o.beak + turn * 1.2, -22); c.lineTo(13 * o.beak + turn * 1.2, -22); c.lineTo(turn * 1.2, -22 + 26 * o.beak); c.closePath(); }); fs('#e8b04a');
  if (m > .05) { shape(() => { c.moveTo(-9 * o.beak + turn * 1.2, -8); c.quadraticCurveTo(turn * 1.2, -8 + 60 * m, 9 * o.beak + turn * 1.2, -8); }); fs('#b3364a'); }
  shape(() => { c.moveTo(-30, 104); c.lineTo(-30, 118); c.moveTo(-42, 118); c.lineTo(-18, 118); c.moveTo(30, 104); c.lineTo(30, 118); c.moveTo(18, 118); c.lineTo(42, 118); }); c.strokeStyle = '#a85a00'; c.lineWidth = 7; c.stroke();
  c.restore();
};
const N01 = (x, m, s) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s / 2.5066283;

/* GAN as particles: generated samples climb log D*, with D* = p_data / (p_data + p_g) the best discriminator for the moment */
demo('gan', ({ ctx: c, W, H, P }) => {
  const k = kit(c), G = 220, lo = -4, hi = 4, dx = (hi - lo) / G, xs = Array.from({ length: G + 1 }, (_, i) => lo + i * dx), pd = xs.map(x => .5 * N01(x, -1.6, .42) + .5 * N01(x, 1.5, .62));
  const n = 500, bw = .2, ker = Array.from({ length: 41 }, (_, i) => N01((i - 20) * dx, 0, bw)), run = []; const r = rand(4); let z = Array.from({ length: n }, () => .1 + .3 * gauss(r));
  const dens = z => { const h = new Float64Array(G + 1), o = new Float64Array(G + 1); z.forEach(v => { const q = clamp((v - lo) / dx, 0, G - .001), i = Math.floor(q); h[i] += 1 - q + i; h[i + 1] += q - i; }); for (let i = 0; i <= G; i++) if (h[i]) for (let j = -20; j <= 20; j++) if (i + j >= 0 && i + j <= G) o[i + j] += h[i] * ker[j + 20] / n; return o; };
  const js = pg => xs.reduce((a, _, i) => { const p = pd[i], q = pg[i], m = (p + q) / 2; return a + dx / 2 * ((p > 1e-9 ? p * Math.log(p / m) : 0) + (q > 1e-9 ? q * Math.log(q / m) : 0)); }, 0);
  for (let s = 0; s <= 420; s++) { const pg = dens(z); if (s % 3 === 0) run.push({ pg, z: z.slice(0, 90), js: js(pg) });
    const D = pg.map((q, i) => Math.log((pd[i] + 1e-4) / (pd[i] + q + 2e-4))); z = z.map(v => { const i = clamp(Math.round((v - lo) / dx), 1, G - 1), g = (D[i + 1] - D[i - 1]) / 2 / dx; return clamp(v + .022 * clamp(g, -4, 4) + .02 * gauss(r), lo, hi); }); }
  const X = x => 60 + (x - lo) / (hi - lo) * 1060, Y = p => 400 - p * 420;
  return { dur: 8, draw(t) {
    const m = Math.round((run.length - 1) * clamp((t - .5) / 6.8) ** 1.3), f = run[m]; c.clearRect(0, 0, W, H);
    k.area([[X(lo), Y(0)], ...xs.map((x, i) => [X(x), Y(pd[i])]), [X(hi), Y(0)]], P.blueBg); k.line(xs.map((x, i) => [X(x), Y(pd[i])]), P.blue, 5);
    k.area([[X(lo), Y(0)], ...xs.map((x, i) => [X(x), Y(f.pg[i])]), [X(hi), Y(0)]], 'rgba(217,130,0,.14)'); k.line(xs.map((x, i) => [X(x), Y(f.pg[i])]), '#d98200', 5);
    k.line([[60, 400], [1120, 400]], P.muted, 3); f.z.forEach((v, i) => k.dot(X(v), 416 + i % 3 * 11, 5, '#d98200'));
    k.text('真實資料的分佈', X(-1.6), 34, 27, P.blue, 'center', 700); k.text('G 產生的分佈', X(1.5), 34, 27, P.amber, 'center', 700);
    k.text('D 給的分數', 60, 486, 26, P.rose, 'left', 700); const T = d => 600 - d * 90; k.line([[60, T(0)], [1120, T(0)]], P.line, 3); k.line([[60, T(.5)], [1120, T(.5)]], P.rose, 2, [8, 10]); k.line([[60, T(1)], [1120, T(1)]], P.line, 3);
    k.text('真 1', 1132, T(1) + 9, 24, P.muted); k.text('½', 1132, T(.5) + 9, 24, P.rose, 'left', 700); k.text('假 0', 1132, T(0) + 9, 24, P.muted);
    k.line(xs.map((x, i) => [X(x), T((pd[i] + 1e-3) / (pd[i] + f.pg[i] + 2e-3))]), P.rose, 5);
    k.text('JS divergence', 1240, 110, 28, P.green, 'left', 700); k.text(f.js.toFixed(3), 1240, 180, 62, P.green, 'left', 780); const JX = i => 1240 + 300 * i / (run.length - 1), JY = v => 390 - v / .7 * 170; k.line([[1240, 220], [1240, 390], [1540, 390]], P.muted, 3); k.line(run.slice(0, m + 1).map((o, i) => [JX(i), JY(o.js)]), P.green, 5); k.dot(JX(m), JY(f.js), 10, P.green, '#fff'); k.text('更新次數', 1540, 426, 24, P.muted, 'right');
  } };
});

/* What does "similar" mean? Real root-mean-square pixel distances between small grey pictures */
demo('similar', ({ ctx: c, W, H, P }) => {
  const k = kit(c), n = 64, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d', { willReadFrequently: true });
  const shot = dx => { g.fillStyle = '#eef3f1'; g.fillRect(0, 0, n, n); owl(g, 32 + dx, 32, .23, { wide: 1, ear: .8, eye: 1, beak: 1, belly: 3, body: '#7d938d', wing: '#3d5650', light: '#dfe8e4', iris: '#e0e0e0' }); const d = g.getImageData(0, 0, n, n).data; return Array.from({ length: n * n }, (_, i) => (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255); };
  const a = shot(0), r = rand(3), box = (v, R) => v.map((_, i) => { let s = 0, m = 0; const x = i % n, y = Math.floor(i / n); for (let u = -R; u <= R; u++) for (let w = -R; w <= R; w++) { const X = x + u, Y = y + w; if (X >= 0 && X < n && Y >= 0 && Y < n) { s += v[Y * n + X]; m++; } } return s / m; });
  const set = [{ s: '原圖', v: a }, { s: '往右移 5 像素', v: shot(5) }, { s: '模糊', v: box(a, 3) }, { s: '加雜訊', v: a.map(v => clamp(v + .13 * gauss(r))) }]; set.forEach(o => o.d = Math.sqrt(o.v.reduce((q, v, i) => q + (v - a[i]) ** 2, 0) / n / n)); const mx = Math.max(...set.map(o => o.d));
  const pic = set.map(o => { const q = document.createElement('canvas'); q.width = q.height = n; const x = q.getContext('2d'), d = x.createImageData(n, n); o.v.forEach((v, i) => { d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v * 255; d.data[i * 4 + 3] = 255; }); x.putImageData(d, 0, 0); return q; });
  return { dur: 3.6, draw(t) { c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
    set.forEach((o, i) => { const x = 20 + i * 420; c.drawImage(pic[i], x, 10, 340, 340); k.box(x, 10, 340, 340, 6, null, P.ink, 4); k.text(o.s, x + 170, 396, 32, P.ink, 'center', 700); if (!i) { k.text('和原圖的像素距離', x + 170, 470, 28, P.muted, 'center', 600); return; } const q = ease((t - .5 - i * .6) / .9); k.box(x, 440, 340, 40, 10, P.gray, P.line, 2); if (q > 0) k.box(x, 440, Math.max(20, 340 * o.d / mx * q), 40, 10, [0, P.rose, P.blue, P.violet][i]); k.text((o.d * q).toFixed(3), x + 170, 530, 34, [0, P.rose, P.blue, P.violet][i], 'center', 750); });
  } };
});

/* Maximum likelihood: gradient ascent on (mu, log sigma) of a normal distribution */
demo('mle', ({ ctx: c, W, H, P }) => {
  const k = kit(c), r = rand(21), pts = Array.from({ length: 14 }, () => 1.1 + .75 * gauss(r)), L = (m, s) => pts.reduce((a, x) => a + Math.log(N01(x, m, s)), 0), run = [[-2, 1.6]];
  for (let i = 0; i < 400; i++) { const [m, s] = run.at(-1), gm = pts.reduce((a, x) => a + (x - m) / s / s, 0) / 14, gs = pts.reduce((a, x) => a + (x - m) ** 2 / s / s - 1, 0) / 14; run.push([m + .03 * gm, s * Math.exp(.02 * gs)]); }
  const X = x => 60 + (x + 4) / 8 * 960, Y = p => 470 - p * 680, l0 = L(...run[0]), l1 = L(...run.at(-1));
  return { dur: 6, draw(t) { const i = Math.round(400 * ease((t - .6) / 4.8)), [m, s] = run[i], l = L(m, s); c.clearRect(0, 0, W, H);
    const cur = Array.from({ length: 161 }, (_, j) => { const x = -4 + j * .05; return [X(x), Y(N01(x, m, s))]; }); k.area([[X(-4), Y(0)], ...cur, [X(4), Y(0)]], P.greenBg); k.line(cur, P.green, 6); k.line([[60, 470], [1020, 470]], P.muted, 3);
    pts.forEach(x => { k.line([[X(x), 470], [X(x), Y(N01(x, m, s))]], P.amber, 4); k.dot(X(x), 470, 11, P.blue, '#fff'); });
    k.text('觀察到的資料', 60, 520, 28, P.blue, 'left', 700); k.text('每一筆資料在模型下的機率密度', 300, 520, 28, P.amber, 'left', 700);
    k.text(`μ = ${m.toFixed(2)}　σ = ${s.toFixed(2)}`, 1090, 80, 34, P.ink, 'left', 700); k.text('log-likelihood', 1090, 160, 30, P.green, 'left', 700); k.text(l.toFixed(1), 1090, 232, 64, P.green, 'left', 780); const q = (l - l0) / (l1 - l0); k.box(1090, 262, 400, 34, 10, P.gray, P.line, 2); k.box(1090, 262, Math.max(12, 400 * q), 34, 10, P.green);
  } };
});

/* KL and JS between two normal distributions with sigma 0.5 that move apart (numerical integration) */
demo('kljs', ({ ctx: c, W, H, P }) => {
  const k = kit(c), s = .5, G = 900, lo = -4, hi = 8, dx = (hi - lo) / G, D = Array.from({ length: 101 }, (_, i) => i * .035).map(d => { let kl = 0, js = 0; for (let i = 0; i <= G; i++) { const x = lo + i * dx, p = N01(x, 0, s) + 1e-300, q = N01(x, d, s) + 1e-300, m = (p + q) / 2; kl += dx * p * Math.log(p / q); js += dx / 2 * (p * Math.log(p / m) + q * Math.log(q / m)); } return { d, kl, js }; });
  const X = x => 40 + (x + 1.8) / 7.2 * 700, Y = p => 420 - p * 400, U = d => 860 + d / 3.5 * 620, V = v => 430 - v / 3 * 380;
  return { dur: 6, draw(t) { const i = Math.round(100 * ease((t - .4) / 5)), o = D[i]; c.clearRect(0, 0, W, H); const cv = m => Array.from({ length: 145 }, (_, j) => { const x = -1.8 + j * .05; return [X(x), Y(N01(x, m, s))]; });
    [[0, P.blue, 'rgba(29,95,174,.13)', 'P'], [o.d, '#d98200', 'rgba(217,130,0,.15)', 'Q']].forEach(([m, a, b, n], j) => { const u = cv(m); k.area([[X(-1.8), Y(0)], ...u, [X(5.4), Y(0)]], b); k.line(u, a, 5); k.text(n, X(m) + (o.d < .5 ? (j ? 40 : -40) : 0), Y(.8) - 12, 36, a, 'center', 750); }); k.line([[40, 420], [740, 420]], P.muted, 3); k.text(`兩個中心相距 ${o.d.toFixed(2)}`, 390, 476, 28, P.muted, 'center', 600);
    k.line([[860, 30], [860, 430], [1490, 430]], P.muted, 3); k.line([[860, V(Math.LN2)], [1480, V(Math.LN2)]], P.green, 2, [8, 10]); k.text('log 2', 852, V(Math.LN2) + 9, 25, P.green, 'right', 650); k.text('距離', 1490, 470, 26, P.muted, 'right');
    c.save(); c.beginPath(); c.rect(850, 24, 680, 420); c.clip(); k.line(D.slice(0, i + 1).map(q => [U(q.d), V(q.kl)]), P.rose, 6); k.line(D.slice(0, i + 1).map(q => [U(q.d), V(q.js)]), P.green, 6); c.restore();
    if (o.kl < 3.05) k.dot(U(o.d), V(o.kl), 10, P.rose, '#fff'); k.dot(U(o.d), V(o.js), 10, P.green, '#fff'); k.text('KL = ' + o.kl.toFixed(2), 1200, 80, 38, P.rose, 'left', 750); k.text('JS = ' + o.js.toFixed(2), 1200, 134, 38, P.green, 'left', 750);
  } };
});

const LOOK = {
  A: { tilt: -.16, wide: .84, ear: 1.25, eye: .82, beak: .8, belly: 2, body: '#c6dcf3', wing: '#1d5fae', light: '#edf4fc', iris: '#a85a00' },
  B: { tilt: .14, wide: 1.16, ear: .35, eye: 1.18, beak: 1.3, belly: 4, body: '#f3dba8', wing: '#a85a00', light: '#fff7e6', iris: '#087d66' } };
const LEVEL = [['tilt', 'wide', 'ear'], ['eye', 'beak', 'belly'], ['body', 'wing', 'light', 'iris']];
const crossLook = (a, b, m) => { const o = {}; LEVEL.forEach((ks, i) => ks.forEach(q => { o[q] = typeof a[q] === 'number' ? mix(a[q], b[q], m[i]) : m[i] <= 0 ? a[q] : m[i] >= 1 ? b[q] : blend(a[q], b[q], m[i]); })); return o; };

/* Style mixing: the drawing's own numbers are swapped group by group */
demo('mixing', ({ ctx: c, W, H, P }) => {
  const k = kit(c), names = ['粗：姿勢、輪廓', '中：五官、花紋', '細：配色'], col = [P.green, P.violet, P.amber], done = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]];
  return { dur: 6, draw(t) { c.clearRect(0, 0, W, H); owl(c, 150, 170, 1.05, LOOK.A); owl(c, 150, 505, 1.05, LOOK.B); k.text('來源 A', 150, 342, 28, P.blue, 'center', 700); k.text('來源 B', 150, 676, 28, P.amber, 'center', 700);
    names.forEach((s, i) => { const x = 420 + i * 390, q = ease((t - .6 - i * 1.6) / 1.2), m = [0, 0, 0]; m[i] = q; k.box(x, 40, 340, 600, 26, '#fff', [P.greenBg, P.violetBg, P.amberBg][i], 6); owl(c, x + 170, 250, 1.35, crossLook(LOOK.A, LOOK.B, m)); k.text(s, x + 170, 452, 30, col[i], 'center', 750);
      [0, 1, 2].forEach(j => { const y = 480 + j * 48; k.box(x + 40, y, 260, 36, 10, blend('#c6dcf3', '#f3dba8', j === i ? q : 0), null); k.text(['粗', '中', '細'][j] + '　w ' + (j === i && q > .5 ? 'B' : 'A'), x + 170, y + 27, 24, P.ink, 'center', 650); }); });
  } };
});

/* ReStyle's loop, drawn with owls: every pass adds back a share of the remaining difference */
demo('restyle', ({ ctx: c, W, H, P }) => {
  const k = kit(c), avg = crossLook(LOOK.A, LOOK.B, [.5, .5, .5]); avg.body = '#dbe8e2'; avg.wing = '#7d938d'; avg.light = '#f6f9f8'; avg.iris = '#56716a';
  return { dur: 5.6, draw(t) { c.clearRect(0, 0, W, H); const x = i => 150 + i * 300; k.text('輸入圖片 x', x(5) - 10, 40, 28, P.amber, 'center', 750); k.box(x(5) - 140, 60, 260, 300, 24, P.amberBg, '#f3dba8', 4); owl(c, x(5) - 10, 215, 1.05, LOOK.B);
    for (let i = 0; i < 5; i++) { const q = ease((t - .3 - i * .95) / .7); if (q <= 0) continue; c.globalAlpha = q; const m = 1 - .45 ** i; owl(c, x(i) - 20, 215, 1.05, crossLook(avg, LOOK.B, [m, m, m])); k.text(i ? `第 ${i} 次` : '平均臉 ŷ₀', x(i) - 20, 40, 28, i ? P.green : P.muted, 'center', 700); if (i) k.arrow(x(i) - 186, 215, x(i) - 134, 215, P.green, 6);
      k.box(x(i) - 110, 392, 180, 26, 8, P.gray, P.line, 2); k.box(x(i) - 110, 392, Math.max(8, 180 * .45 ** i), 26, 8, P.rose); c.globalAlpha = 1; } k.text('還剩多少差距', x(5) - 10, 414, 26, P.rose, 'center', 700);
  } };
});

/* A tiny autoregressive picture model: count what follows each causal neighbourhood in the left picture, then sample pixel by pixel */
demo('pixelcnn', ({ ctx: c, W, H, P }) => {
  const k = kit(c), n = 72, big = 260, r0 = rand(2), ctxs = [[-1, 0], [-2, 0], [-3, 0], [0, -1], [-1, -1], [1, -1], [-2, -1], [2, -1], [0, -2], [-1, -2], [1, -2], [0, -3], [3, -1], [-3, -1]];
  const tex = (x, y) => { const v = Math.sin(x * .42 + 2.1 * Math.sin(y * .19)) + .9 * Math.sin(y * .37 - 1.2 * Math.sin(x * .13)); return v > .25 ? 1 : 0; };
  const src = new Uint8Array(big * big); for (let i = 0; i < big * big; i++) src[i] = r0() < .01 ? 1 - tex(i % big, i / big | 0) : tex(i % big, i / big | 0);
  const cnt = ctxs.map(() => new Map()), key = (a, w, x, y, L) => { let q = 1; for (let i = 0; i < L; i++) { const X = x + ctxs[i][0], Y = y + ctxs[i][1]; q = q * 2 + (X >= 0 && X < w && Y >= 0 ? a[Y * w + X] : 0); } return q; };
  for (let y = 3; y < big; y++) for (let x = 3; x < big - 3; x++) for (let L = 4; L <= 14; L += 5) { const q = key(src, big, x, y, L), m = cnt[L - 1], v = m.get(q) || [0, 0]; v[src[y * big + x]]++; m.set(q, v); }
  const out = new Uint8Array(n * n), pr = new Float32Array(n * n), r = rand(8); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let p = .4; for (const L of [14, 9, 4]) { const v = cnt[L - 1].get(key(out, n, x, y, L)); if (v && v[0] + v[1] > 6) { p = v[1] / (v[0] + v[1]); break; } } pr[y * n + x] = p; out[y * n + x] = r() < p ? 1 : 0; }
  const s = 7.5;
  return { dur: 9, draw(t) { c.clearRect(0, 0, W, H); k.text('訓練圖片（局部）', 0, 32, 28, P.muted, 'left', 700); k.text('一個像素接一個像素抽出來的新圖', 640, 32, 28, P.green, 'left', 700);
    const paint = (a, w, ox, m) => { for (let i = 0; i < m; i++) { c.fillStyle = a[w === n ? i : (i / n | 0) * w + i % n] ? '#087d66' : '#eaf6f1'; c.fillRect(ox + i % n * s, 52 + (i / n | 0) * s, s + .5, s + .5); } }; paint(src, big, 0, n * n); const m = Math.floor(n * n * clamp((t - .4) / 7.8) ** 1.6); k.box(640, 52, n * s, n * s, 0, P.gray); paint(out, n, 640, m); k.box(0, 52, n * s, n * s, 2, null, P.ink, 4); k.box(640, 52, n * s, n * s, 2, null, P.ink, 4);
    const i = Math.min(m, n * n - 1), x = i % n, y = i / n | 0; if (m < n * n) { ctxs.forEach(([u, v]) => { if (x + u >= 0 && x + u < n && y + v >= 0) { c.fillStyle = 'rgba(217,130,0,.6)'; c.fillRect(640 + (x + u) * s, 52 + (y + v) * s, s, s); } }); c.fillStyle = P.rose; c.fillRect(638 + x * s, 50 + y * s, s + 4, s + 4); }
    k.text('下一個像素塗色的機率', 1250, 100, 27, P.ink, 'left', 650); k.text((pr[i] * 100).toFixed(0) + '%', 1250, 180, 70, P.rose, 'left', 780); ctxs.forEach(([u, v]) => k.box(1370 + u * 40, 380 + v * 40, 36, 36, 5, '#f3dba8', P.amber, 2)); k.box(1370, 380, 36, 36, 5, P.rose); k.text('只看上方和左邊', 1250, 470, 27, P.amber, 'left', 700); k.text('已經畫好的 14 個像素', 1250, 508, 27, P.amber, 'left', 700); k.text(`${m} / ${n * n}`, 1250, 580, 30, P.muted, 'left', 650);
  } };
});

/* Dilated causal convolutions: receptive field doubles with every layer */
demo('wavenet', ({ ctx: c, W, H, P }) => {
  const k = kit(c), n = 16, L = 4, X = i => 170 + i * 92, Y = l => 560 - l * 125, on = Array.from({ length: L + 1 }, () => new Set()); on[L].add(n - 1); const ed = []; for (let l = L; l > 0; l--) for (const i of on[l]) for (const j of [i, i - 2 ** (l - 1)]) { on[l - 1].add(j); ed.push([l, i, j]); }
  return { dur: 5.2, draw(t) { c.clearRect(0, 0, W, H); for (let l = 1; l <= L; l++) for (let i = 2 ** (l - 1); i < n; i++) for (const j of [i, i - 2 ** (l - 1)]) k.line([[X(j), Y(l - 1)], [X(i), Y(l)]], '#e3ece8', 3);
    ed.forEach(([l, i, j]) => { const q = ease((t - .4 - (L - l) * 1.05) / .9); if (q > 0) k.line([[X(i), Y(l)], [mix(X(i), X(j), q), mix(Y(l), Y(l - 1), q)]], P.green, 6); });
    for (let l = 0; l <= L; l++) for (let i = 0; i < n; i++) { const hot = on[l].has(i) && t > .3 + (L - l) * 1.05; k.dot(X(i), Y(l), 17, hot ? (l ? (l === L ? P.rose : P.green) : P.blue) : '#fff', hot ? '#fff' : '#b9cbc5'); }
    k.text('輸出', 118, Y(4) + 10, 28, P.rose, 'right', 700); [1, 2, 3].forEach(l => k.text('dilation ' + 2 ** l, 130, Y(l + 1) + 10 + 60, 22, P.muted, 'right', 600)); k.text('dilation 1', 130, Y(1) + 70, 22, P.muted, 'right', 600); k.text('輸入', 118, Y(0) + 10, 28, P.blue, 'right', 700); k.text('時間 →', X(15), 622, 26, P.muted, 'right', 600);
  } };
});

/* Vector quantisation: k-means on the 4×4 patches of a drawn landscape */
const landscape = (g, w, h) => { const G = g.createLinearGradient(0, 0, 0, h * .7); G.addColorStop(0, '#9cc4ee'); G.addColorStop(1, '#fdf3dc'); g.fillStyle = G; g.fillRect(0, 0, w, h); const u = w / 96, e = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x * u, y * u, a * u, b * u, 0, 0, 7); g.fill(); }, m = (p, f) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x * u, y * u) : g.moveTo(x * u, y * u)); g.fill(); };
  e(72, 14, 7, 7, '#e8b04a'); e(20, 14, 9, 4, '#fff'); e(27, 12, 7, 5, '#fff'); m([[0, 44], [18, 22], [30, 34], [46, 14], [66, 38], [78, 28], [96, 44]], '#8a78bd'); m([[40, 21], [46, 14], [52, 21], [47, 24]], '#fff'); m([[0, 42], [24, 34], [52, 42], [80, 35], [96, 40], [96, 64], [0, 64]], '#3f9a80'); m([[0, 54], [40, 46], [96, 56], [96, 64], [0, 64]], '#1f6d58'); m([[60, 52], [60, 40], [78, 40], [78, 52]], '#fff7e6'); m([[57, 41], [69, 31], [81, 41]], '#b3364a'); m([[66, 52], [66, 45], [71, 45], [71, 52]], '#a85a00'); [[12, 46], [22, 49], [90, 48]].forEach(([x, y]) => { m([[x - 1, y], [x - 1, y + 7], [x + 1, y + 7], [x + 1, y]], '#6b4423'); e(x, y - 3, 5, 6, '#0b5f4e'); }); };
demo('vq', ({ ctx: c, W, H, P }) => {
  const k = kit(c), w = 96, h = 64, b = 4, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); landscape(g, w, h); const d = g.getImageData(0, 0, w, h).data, pat = []; for (let y = 0; y < h; y += b) for (let x = 0; x < w; x += b) { const v = []; for (let j = 0; j < b; j++) for (let i = 0; i < b; i++) for (let q = 0; q < 3; q++) v.push(d[((y + j) * w + x + i) * 4 + q]); pat.push(v); }
  const dist = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return s; };
  const fit = K => { const r = rand(5), C = [pat[0]]; while (C.length < K) { let q = pat.map(p => Math.min(...C.map(x => dist(p, x)))), s = q.reduce((a, v) => a + v, 0) * r(), i = 0; while ((s -= q[i]) > 0) i++; C.push(pat[i]); } let as; for (let it = 0; it < 14; it++) { as = pat.map(p => { let m = 1e18, z = 0; C.forEach((x, i) => { const e = dist(p, x); if (e < m) { m = e; z = i; } }); return z; }); C.forEach((_, i) => { const o = pat.filter((_, j) => as[j] === i); if (o.length) C[i] = o[0].map((_, q) => o.reduce((a, v) => a + v[q], 0) / o.length); }); }
    const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'), I = x.createImageData(w, h); let e = 0; as.forEach((z, p) => { const X = p % (w / b) * b, Y = (p / (w / b) | 0) * b; C[z].forEach((v, q) => { const px = (q / 3 | 0), i = ((Y + (px / b | 0)) * w + X + px % b) * 4; I.data[i + q % 3] = v; I.data[i + 3] = 255; }); e += dist(pat[p], C[z]); }); x.putImageData(I, 0, 0);
    const t = document.createElement('canvas'); t.width = b * K; t.height = b; const y = t.getContext('2d'), J = y.createImageData(b * K, b); C.forEach((v, z) => v.forEach((u, q) => { const px = q / 3 | 0, i = ((px / b | 0) * b * K + z * b + px % b) * 4; J.data[i + q % 3] = u; J.data[i + 3] = 255; })); y.putImageData(J, 0, 0); return { K, o, t, rms: Math.sqrt(e / pat.length / 48) }; };
  const S = [2, 8, 32, 128].map(fit);
  return { dur: 5, draw(t) { c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; const i = Math.min(3, Math.floor(clamp(t, 0, 4.99) / 1.25)), f = S[i]; k.text('原圖 96 × 64', 0, 32, 28, P.muted, 'left', 700); c.drawImage(cv, 0, 50, 660, 440); k.box(0, 50, 660, 440, 4, null, P.ink, 4); k.text(`只用 ${f.K} 種 4 × 4 小塊拼回來`, 880, 32, 28, P.green, 'left', 700); c.drawImage(f.o, 880, 50, 660, 440); k.box(880, 50, 660, 440, 4, null, P.ink, 4); k.arrow(690, 270, 850, 270, P.green, 9);
    k.text('Codebook', 0, 560, 28, P.violet, 'left', 750); const n = Math.min(f.K, 32), q = 40; for (let j = 0; j < n; j++) { c.drawImage(f.t, j * 4, 0, 4, 4, 170 + j * q, 528, q - 5, q - 5); } k.text(f.K > 32 ? `… 共 ${f.K} 個` : '', 1466, 556, 24, P.muted, 'left', 600);
    k.text(`每塊只需要記 ${Math.log2(f.K)} bit 的編號`, 0, 624, 28, P.ink, 'left', 650); k.text(`像素誤差（RMS）${f.rms.toFixed(1)}`, 880, 624, 28, P.rose, 'left', 700); } };
});

/* Affine coupling layers: every step is invertible, so the change of density is known */
demo('flow', ({ ctx: c, W, H, P }) => {
  const k = kit(c), r = rand(6), z = Array.from({ length: 900 }, () => [gauss(r), gauss(r)]).filter(p => Math.hypot(...p) < 2.9), lay = [(p, u) => [p[0], p[1] + u * (.75 * p[0] * p[0] - 1), 0], (p, u) => [p[0] * Math.exp(u * .5 * Math.tanh(p[1])), p[1], u * .5 * Math.tanh(p[1])], (p, u) => [p[0] + u * .9 * Math.sin(1.3 * p[1]), p[1], 0], (p, u) => [p[0], p[1] * Math.exp(u * -.35 * Math.cos(p[0])), u * -.35 * Math.cos(p[0])]];
  const go = (p, T) => { let q = p, s = 0; lay.forEach((f, i) => { const u = clamp(T - i); if (u > 0) { const [a, b, l] = f(q, u); q = [a, b]; s += l; } }); return [...q, s]; }, col = z.map(p => { const a = (Math.atan2(p[1], p[0]) / 6.283 + 1) % 1; return ['#087d66', '#1d5fae', '#6a45b0', '#b3364a', '#d98200'][Math.floor(a * 5)]; });
  const names = ['加上 x₁ 的函數', '乘上 e^(x₂ 的函數)', '再加', '再乘'];
  return { dur: 7, draw(t) { c.clearRect(0, 0, W, H); const T = [0, 1, 2, 3].reduce((a, i) => a + ease((t - .6 - i * 1.5) / 1.2), 0), X = p => 380 + p[0] * 78, Y = p => 395 - p[1] * 66; c.save(); c.beginPath(); c.rect(0, 0, 820, H); c.clip(); for (let i = -6; i <= 6; i++) for (const s of [0, 1]) { const l = []; for (let j = -30; j <= 30; j++) { const p = s ? [i * .5, j * .1] : [j * .1, i * .5], q = go(p, T); l.push([X(q), Y(q)]); } k.line(l, '#d3e1db', 2); } z.forEach((p, i) => { const q = go(p, T); k.dot(X(q), Y(q), 5.5, col[i]); }); c.restore();
    k.text('z：常態分佈', 900, 60, 30, P.muted, 'left', 700); lay.forEach((_, i) => { const y = 84 + i * 104, u = clamp(T - i); k.box(900, y, 420, 78, 16, u > 0 ? P.greenBg : '#fff', u > 0 ? P.green : P.line, 3); k.text(`${i + 1}　${names[i]}`, 926, y + 49, 28, P.ink, 'left', 650); if (i < 3) k.arrow(1110, y + 80, 1110, y + 103, P.muted, 4); }); k.text('x：資料', 900, 536, 30, P.green, 'left', 750);
    const m = z.reduce((a, p) => a + go(p, T)[2], 0) / z.length; k.text('平均 log |det J|', 900, 590, 26, P.muted, 'left', 600); k.text((m >= 0 ? '+' : '−') + Math.abs(m).toFixed(2), 1120, 592, 34, P.violet, 'left', 750); } };
});

/* Exact scores of a Gaussian mixture; used by the score and swiss roll demos */
const logmix = (x, y, C, a, v) => { let m = 1e18; const D = C.map(q => { const d = (x - a * q[0]) ** 2 + (y - a * q[1]) ** 2; if (d < m) m = d; return d; }); let s = 0, sx = 0, sy = 0; D.forEach((d, i) => { const w = Math.exp(-(d - m) / 2 / v); s += w; sx += w * a * C[i][0]; sy += w * a * C[i][1]; }); return [(sx / s - x) / v, (sy / s - y) / v]; };

/* StyleGAN's sheet of faces, drawn with owls: a column shares the coarse numbers (shape, pose, eyes), a row shares the fine ones (colours) */
demo('stylegrid', ({ ctx: c, W, H, P }) => {
  const k = kit(c), shape = [
    { tilt: 0, wide: 1, ear: .8, eye: 1, beak: 1, belly: 3 }, { tilt: -.12, wide: .82, ear: 1.3, eye: .84, beak: .8, belly: 2 }, { tilt: .06, wide: 1.2, ear: .3, eye: 1.2, beak: .8, belly: 4 },
    { tilt: .16, wide: .95, ear: .9, eye: 1.05, beak: 1.1, belly: 3, turn: -1, mouth: .5 }, { tilt: -.05, wide: 1.1, ear: 1.1, eye: .9, beak: 1.4, belly: 2, turn: 1 }];
  const look = [{ body: '#c6dcf3', wing: '#1d5fae', light: '#edf4fc', iris: '#a85a00', bg: '#edf4fc' }, { body: '#f3dba8', wing: '#a85a00', light: '#fff7e6', iris: '#087d66', bg: '#fff7e6' }, { body: '#bfe0d3', wing: '#087d66', light: '#eaf6f1', iris: '#6a45b0', bg: '#eaf6f1' }];
  return { dur: 4.6, draw(t) { c.clearRect(0, 0, W, H);
    shape.forEach((s, i) => look.forEach((l, j) => { const q = ease((t - .2 - i * .5 - j * .55) / .5), x = 330 + i * 262, y = 44 + j * 212; if (q <= 0) return; c.globalAlpha = q; k.box(x, y, 250, 200, 14, l.bg); owl(c, x + 125, y + 111, .72, { ...s, ...l }); c.globalAlpha = 1; }));
    k.text('每一欄：粗的 style 相同，形狀、方向、五官一樣', 330 + 131 * 5 - 6, 30, 27, P.ink, 'center', 700);
    [['每一列：', P.ink], ['細的 style 相同', P.ink], ['配色一樣', P.muted]].forEach(([s, col], i) => k.text(s, 296, 330 + i * 42, 29, col, 'right', 700));
  } };
});

/* Doersch's ring: the same samples before and after g(z) = z/10 + z/|z| */
demo('ring', ({ ctx: c, W, H, P }) => {
  const k = kit(c), r = rand(12), n = 150, z = Array.from({ length: n }, () => [gauss(r), gauss(r)]), g = ([x, y]) => { const m = Math.hypot(x, y) || 1; return [x / 10 + x / m, y / 10 + y / m]; };
  const S = 560, A = [60, 20], B = [1020, 20], L = p => [A[0] + S / 2 + p[0] * S / 8, A[1] + S / 2 - p[1] * S / 8], R = p => [B[0] + S / 2 + p[0] * S / 3, B[1] + S / 2 - p[1] * S / 3];
  const col = z.map(p => ['#087d66', '#1d5fae', '#6a45b0', '#b3364a', '#d98200'][Math.floor((Math.atan2(p[1], p[0]) / 6.2832 + 1) % 1 * 5)]);
  const frame = (o, lim, stp, s) => { k.box(o[0], o[1], S, S, 0, '#fff', P.ink, 3); for (let v = -lim; v <= lim + 1e-6; v += stp) { const u = S / 2 + v / lim * S / 2; k.line([[o[0] + u, o[1] + S], [o[0] + u, o[1] + S - 10]], P.ink, 2); k.line([[o[0], o[1] + u], [o[0] + 10, o[1] + u]], P.ink, 2); k.text(s(v), o[0] + u, o[1] + S + 32, 23, P.muted, 'center'); } };
  return { dur: 5, draw(t) { c.clearRect(0, 0, W, H); frame(A, 4, 2, v => v.toFixed(0)); frame(B, 1.5, .5, v => v.toFixed(1));
    k.arrow(690, 300, 950, 300, P.green, 10); k.text('X = g(z)', 820, 262, 40, P.green, 'center', 750);
    z.forEach((p, i) => { const a = L(p), b = R(g(p)), q = ease((t - .7 - i / n * 2.4) / 1.4); k.dot(...a, 6.5, col[i]); if (q > 0) k.dot(mix(a[0], b[0], q), mix(a[1], b[1], q) - 120 * Math.sin(Math.PI * q), 6.5, col[i]); });
  } };
});

/* A small VAE with two latent numbers, trained on 3000 MNIST digits (vae.webp holds its decoder's pictures on a 21 × 21 grid of z) */
demo('vaegrid', ({ ctx: c, W, H, P }) => {
  const k = kit(c), N = 21, S = 660, lim = 2.2, img = new Image(); let last = null; img.onload = () => { if (last !== null) D.draw(last); }; img.src = 'img/vae.webp';
  const D = { dur: 11, draw(t) { last = t; c.clearRect(0, 0, W, H); const s = S / N, u = clamp((t - .5) / 9.5), X = mix(.06, .94, u), Y = .5 + .4 * Math.sin(u * 14), i = Math.min(N - 1, Math.floor(X * N)), j = Math.min(N - 1, Math.floor(Y * N));
    if (img.complete && img.naturalWidth) { c.drawImage(img, 80, 0, S, S); const q = img.naturalWidth / N; c.drawImage(img, i * q, j * q, q, q, 1010, 90, 420, 420); }
    k.box(80, 0, S, S, 0, null, P.ink, 3); k.box(80 + i * s - 4, j * s - 4, s + 8, s + 8, 6, null, P.rose, 6); k.box(1010, 90, 420, 420, 14, null, P.rose, 6);
    k.line([[80 + (i + 1) * s + 8, (j + .5) * s], [1000, 300]], P.rose, 3, [6, 10]);
    k.text('Decoder 畫出來的字', 1220, 60, 30, P.rose, 'center', 700); const f = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(1); k.text(`z = ( ${f((i / (N - 1) * 2 - 1) * lim)} , ${f((1 - j / (N - 1) * 2) * lim)} )`, 1220, 570, 40, P.ink, 'center', 700);
    k.text('z[0]', 80 + S / 2, S + 34, 26, P.muted, 'center', 650); c.save(); c.translate(56, S / 2); c.rotate(-Math.PI / 2); k.text('z[1]', 0, 0, 26, P.muted, 'center', 650); c.restore();
  } }; return D;
});

/* RealNVP on two moons: eight affine coupling layers trained beforehand; the weights are in flow-weights.js and the network runs here */
demo('moons', ({ ctx: c, W, H, P }) => {
  const k = kit(c), F = window.FLOW, L = F.length, S = 1.5, h = F[0].b1.length;
  const net = (q, u) => { const a = q.w1.map((w, i) => Math.tanh(u * w + q.b1[i])), b = q.b2.map((v, j) => { let s = v; for (let i = 0; i < h; i++) s += a[i] * q.w2[i][j]; return Math.tanh(s); }); let s = q.b3[0], t = q.b3[1]; for (let j = 0; j < h; j++) { s += b[j] * q.w3[j][0]; t += b[j] * q.w3[j][1]; } return [S * Math.tanh(s / S), t]; };
  const fwd = p => { let x = [...p]; const o = [x]; F.forEach((q, i) => { const [s, t] = net(q, x[i % 2]), y = [...x]; y[1 - i % 2] = x[1 - i % 2] * Math.exp(s) + t; o.push(x = y); }); return o; };
  const inv = p => { let x = [...p]; const o = [x]; for (let i = L - 1; i >= 0; i--) { const [s, t] = net(F[i], x[i % 2]), y = [...x]; y[1 - i % 2] = (x[1 - i % 2] - t) * Math.exp(-s); o.push(x = y); } return o; };
  const r = rand(5), n = 1100, moon = Array.from({ length: n }, () => { const a = r() * Math.PI, s = r() < .5; return [((s ? Math.cos(a) : 1 - Math.cos(a)) - .5 + .07 * gauss(r)) * 1.15, ((s ? Math.sin(a) : .5 - Math.sin(a)) - .25 + .07 * gauss(r)) * 1.9]; }), z = Array.from({ length: n }, () => [gauss(r), gauss(r)]);
  const grid = (R, st) => { const o = []; for (let v = -R; v <= R + 1e-6; v += st) for (const d of [0, 1]) o.push(Array.from({ length: 81 }, (_, i) => { const u = -R + i / 40 * R; return d ? [v, u] : [u, v]; })); return o; };
  const X = moon.map(fwd), Gx = grid(2.4, .3).map(l => l.map(fwd)), Z = z.map(inv), Gz = grid(3, .5).map(l => l.map(inv)), at = (o, T) => { const i = Math.min(L - 1, Math.floor(T)), u = T - i; return [mix(o[i][0], o[i + 1][0], u), mix(o[i][1], o[i + 1][1], u)]; };
  const w = 560, H1 = 316, pan = (ox, oy, sc, pts, gr, T, col) => { c.save(); c.beginPath(); c.rect(ox, oy, w, H1); c.clip(); c.fillStyle = '#fff'; c.fillRect(ox, oy, w, H1); const M = p => [ox + w / 2 + p[0] * sc, oy + H1 / 2 - p[1] * sc]; gr.forEach(l => k.line(l.map(o => M(at(o, T))), '#cddcd6', 1.6)); c.fillStyle = col; pts.forEach(o => { const q = M(at(o, T)); c.fillRect(q[0] - 2.2, q[1] - 2.2, 4.4, 4.4); }); c.restore(); k.box(ox, oy, w, H1, 4, null, P.muted, 2.5); };
  return { dur: 9, draw(t) { c.clearRect(0, 0, W, H); const a = L * ease((t - .5) / 3.6), b = L * ease((t - 4.8) / 3.6), x0 = 330, x1 = 1070, y0 = 44, y1 = 392, sx = 68, sz = 48;
    k.text('資料空間 X', x0 + w / 2, 30, 28, P.ink, 'center', 700); k.text('Latent 空間 Z', x1 + w / 2, 30, 28, P.ink, 'center', 700);
    pan(x0, y0, sx, X, Gx, 0, P.blue); pan(x1, y0, mix(sx, sz, a / L), X, Gx, a, P.blue); pan(x1, y1, sz, Z, Gz, 0, P.rose); pan(x0, y1, mix(sz, sx, b / L), Z, Gz, b, P.rose);
    k.arrow(x0 + w + 36, y0 + H1 / 2, x1 - 36, y0 + H1 / 2, P.blue, 9); k.arrow(x1 - 36, y1 + H1 / 2, x0 + w + 36, y1 + H1 / 2, P.rose, 9);
    k.text('Inference', 290, y0 + 130, 38, P.blue, 'right', 750); k.text('z = f (x)', 290, y0 + 184, 32, P.ink, 'right', 600); k.text('Generation', 290, y1 + 130, 38, P.rose, 'right', 750); k.text('x = f ⁻¹(z)', 290, y1 + 184, 32, P.ink, 'right', 600);
  } };
});

/* FFJORD's figure 1: every particle keeps its quantile and moves at constant speed, so the density at each time is exact */
demo('ffjord', ({ ctx: c, W, H, P }) => {
  const k = kit(c), G = 2400, lo = -6, dz = 12 / G, mk = f => { const p = Array.from({ length: G + 1 }, (_, i) => f(lo + i * dz)), C = [0]; for (let i = 0; i < G; i++) C.push(C[i] + (p[i] + p[i + 1]) / 2 * dz); return C.map(v => v / C[G]); };
  const p1 = x => (N01(x, -2.75, .48) + N01(x, -.85, .5) + N01(x, 1.95, .5)) / 3, Q = 700, quant = C => { const o = []; let i = 0; for (let j = 0; j <= Q; j++) { const u = .0004 + .9992 * (.5 - .5 * Math.cos(Math.PI * j / Q)); while (C[i + 1] < u) i++; o.push([u, lo + (i + (u - C[i]) / (C[i + 1] - C[i])) * dz]); } return o; };
  const a = quant(mk(x => N01(x, 0, .82))), b = quant(mk(p1)), w = 260, dens = t => { const q = a.map((v, i) => mix(v[1], b[i][1], t)), o = new Float32Array(w); let i = 0; for (let x = 0; x < w; x++) { const z = -4 + 8 * (x + .5) / w; if (z < q[0] || z > q[Q]) continue; while (q[i + 1] < z) i++; o[x] = (a[i + 1][0] - a[i][0]) / (q[i + 1] - q[i]); } return o; };
  const row = 120, D = Array.from({ length: row + 1 }, (_, i) => dens(i / row)), mx = .5, cv = document.createElement('canvas'); cv.width = w; cv.height = row; const x = cv.getContext('2d'), I = x.createImageData(w, row), stops = [[255, 255, 255], [191, 224, 211], [8, 125, 102], [20, 43, 40]];
  for (let y = 0; y < row; y++) for (let i = 0; i < w; i++) { const v = clamp(D[row - 1 - y][i] / mx) ** .62 * 3, s = Math.min(2, Math.floor(v)), o = (y * w + i) * 4; for (let m = 0; m < 3; m++) I.data[o + m] = mix(stops[s][m], stops[s + 1][m], v - s); I.data[o + 3] = 255; } x.putImageData(I, 0, 0);
  const X0 = 120, Wd = 900, Y1 = 530, Hh = 360, X = z => X0 + (z + 4) / 8 * Wd, Y = t => Y1 - t * Hh, curve = (d, base, col, bg) => { const l = Array.from(d, (v, i) => [X0 + (i + .5) / w * Wd, base - v * 190]); k.area([[X0, base], ...l, [X0 + Wd, base]], bg); k.line(l, col, 5); k.line([[X0, base], [X0 + Wd, base]], P.muted, 3); };
  const lines = [.002, .01, .035, .09, .17, .26, .36, .46, .56, .64, .71, .8, .89, .955, .985, .997].map(u => { let i = 0; while (a[i][0] < u) i++; return [a[i][1], b[i][1]]; });
  return { dur: 7, draw(t) { c.clearRect(0, 0, W, H); const T = ease((t - .6) / 5.4); curve(D[0], 660, P.blue, P.blueBg); if (T >= 1) curve(D[row], 128, P.amber, P.amberBg); else { c.globalAlpha = .35 + .65 * T; curve(D[Math.round(T * row)], 128, '#d98200', P.amberBg); c.globalAlpha = 1; }
    c.fillStyle = '#fff'; c.fillRect(X0, Y1 - Hh, Wd, Hh); c.imageSmoothingEnabled = true; const n = T * row; if (n > .5) c.drawImage(cv, 0, row - n, w, n, X0, Y(T), Wd, Hh * T); k.box(X0, Y1 - Hh, Wd, Hh, 0, null, P.ink, 3);
    c.save(); c.beginPath(); c.rect(X0, Y1 - Hh, Wd, Hh); c.clip(); lines.forEach(([p, q], i) => { const e = [X(mix(p, q, T)), Y(T)], s = [X(p), Y(0)]; k.line([s, e], '#fff', 8); k.line([s, e], '#d98200', 4); if (T > .55) { const g = .32 + .2 * (i % 2), y = Y(g), m = X(mix(p, q, g)), an = Math.atan2(-Hh, X(q) - X(p)); k.area([[m + 13 * Math.cos(an), y + 13 * Math.sin(an)], [m + 13 * Math.cos(an + 2.5), y + 13 * Math.sin(an + 2.5)], [m + 13 * Math.cos(an - 2.5), y + 13 * Math.sin(an - 2.5)]], '#d98200'); } if (T < 1) k.dot(...e, 9, '#d98200', '#fff'); }); c.restore();
    k.text('t = 1', 104, Y1 - Hh + 12, 28, P.amber, 'right', 700); k.text('t = 0', 104, Y1 + 6, 28, P.blue, 'right', 700); k.text(T < 1 ? `t = ${T.toFixed(2)} 的分佈` : '目標分佈', X0 + Wd + 40, 100, 32, P.amber, 'left', 700); k.text('簡單的分佈', X0 + Wd + 40, 632, 32, P.blue, 'left', 700);
    k.text('每個點沿著', X0 + Wd + 40, 310, 32, P.ink, 'left', 650); k.text('dz/dt = f (z, t)', X0 + Wd + 40, 364, 38, P.green, 'left', 750); k.text('一路走上去', X0 + Wd + 40, 418, 32, P.ink, 'left', 650);
  } };
});

/* Score field of two equal Gaussians: arrows are the gradient of log p, contours are levels of log p; the dots run Langevin dynamics */
demo('score', ({ ctx: c, W, H, P }) => {
  const k = kit(c), S = 680, R = 8, C = [[-5, -5], [5, 5]], V = 3.4, X = x => 60 + (x + R) / 2 / R * S, Y = y => 10 + (R - y) / 2 / R * S, sc = (x, y) => logmix(x, y, C, 1, V), lp = (x, y) => { const d = C.map(q => -((x - q[0]) ** 2 + (y - q[1]) ** 2) / 2 / V), m = Math.max(...d); return m + Math.log(d.reduce((a, v) => a + Math.exp(v - m), 0)); };
  const n = 90, f = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => lp(-R + 2 * R * i / n, -R + 2 * R * j / n))), seg = []; for (let lv = -.35, q = 0; q < 17; q++, lv -= .5 + q * .16) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = [f[i][j], f[i + 1][j], f[i + 1][j + 1], f[i][j + 1]], pt = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], o = []; for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a - lv) * (b - lv) < 0) { const u = (lv - a) / (b - a), A = pt[e], B = pt[(e + 1) % 4]; o.push([X(-R + 2 * R * mix(A[0], B[0], u) / n), Y(-R + 2 * R * mix(A[1], B[1], u) / n)]); } } if (o.length >= 2) seg.push([o[0], o[1], q / 16]); }
  const r = rand(9), m = 170, run = [Array.from({ length: m }, () => [(r() * 2 - 1) * R, (r() * 2 - 1) * R])]; for (let s = 0; s < 420; s++) run.push(run[s].map(([x, y]) => { const [a, b] = sc(x, y), e = .09; return [x + e * a + Math.sqrt(2 * e) * gauss(r), y + e * b + Math.sqrt(2 * e) * gauss(r)]; }));
  return { dur: 9, draw(t) { c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(60, 10, S, S); c.clip(); seg.forEach(([a, b, q]) => k.line([a, b], blend('#e8b04a', '#9b84cc', q), 2.5));
    const g = 15; for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) { const x = -R + (i + .5) * 2 * R / g, y = -R + (j + .5) * 2 * R / g, [a, b] = sc(x, y), q = ease((t - .2 - (i + j) * .03) / .6) * 21; if (Math.hypot(a, b) * q > 3) k.arrow(X(x), Y(y), X(x) + a * q, Y(y) - b * q, P.ink, 3.2); }
    const u = clamp((t - 2.4) / 6.2) * 420, i = Math.min(419, Math.floor(u)); c.globalAlpha = ease((t - 1.6) / .6); run[i].forEach((p, j) => { const q = run[i + 1][j], v = u - i; k.dot(X(mix(p[0], q[0], v)), Y(mix(p[1], q[1], v)), 6, P.green, '#fff', 1.5); }); c.globalAlpha = 1; c.restore(); k.box(60, 10, S, S, 4, null, P.muted, 2.5);
  } };
});

/* The swiss roll of the first diffusion paper: forward samples, reverse samples and the drift, all from the exact score of the data */
demo('swiss', ({ ctx: c, W, H, P }) => {
  const k = kit(c), C = Array.from({ length: 110 }, (_, i) => { const a = 1.3 + i / 109 * 6.9; return [(.18 + a * .205) * Math.cos(a) * .98 + .18, (.18 + a * .205) * Math.sin(a) * .98 - .02]; }), s0 = .0012, K = 90, ab = i => { const u = i / K; return Math.exp(-.5 * (.01 * u + 7 * u ** 8)); }, r = rand(15), n = 640;
  const x0 = Array.from({ length: n }, () => { const q = C[Math.floor(r() * 110)]; return [q[0] + .03 * gauss(r), q[1] + .03 * gauss(r)]; }), e = x0.map(() => [gauss(r), gauss(r)]), fw = i => x0.map((p, j) => { const a = ab(i), s = Math.sqrt(1 - a * a); return [a * p[0] + s * e[j][0], a * p[1] + s * e[j][1]]; });
  let z = Array.from({ length: n }, () => [gauss(r), gauss(r)]); const rv = [z]; for (let i = K; i > 0; i--) { const a = ab(i), v = a * a * s0 + 1 - a * a, a1 = ab(i - 1), al = (a / a1) ** 2, be = 1 - al; z = z.map(([x, y]) => { const [gx, gy] = logmix(x, y, C, a, v), q = i > 1 ? Math.sqrt(be * (1 - a1 * a1) / (1 - a * a + 1e-9)) : 0; return [(x + be * gx) / Math.sqrt(al) + q * gauss(r), (y + be * gy) / Math.sqrt(al) + q * gauss(r)]; }); rv.push(z); }
  const mid = 45, tm = [0, mid, K], S = 204, ox = i => 520 + i * 250, oy = j => 42 + j * 217, M = (p, i, j) => [ox(i) + S / 2 + p[0] * S / 4.6, oy(j) + S / 2 - p[1] * S / 4.6], F = tm.map(fw), at = (A, u) => { const i = Math.min(A.length - 2, Math.floor(u)), v = u - i; return A[i].map((p, j) => [mix(p[0], A[i + 1][j][0], v), mix(p[1], A[i + 1][j][1], v)]); };
  const drift = tm.map(i => { const a = ab(i), v = a * a * s0 * 6 + 1 - a * a + .012, o = []; for (let u = 0; u < 13; u++) for (let w = 0; w < 13; w++) { const x = -2.1 + u * .35, y = -2.1 + w * .35, [gx, gy] = logmix(x, y, C, a, v), q = [x / 2 + gx, y / 2 + gy], m = Math.hypot(...q); o.push([x, y, q[0] / m * Math.min(.33, m * .22), q[1] / m * Math.min(.33, m * .22)]); } return o; });
  const pts = (P0, i, j, col) => { c.save(); c.beginPath(); c.rect(ox(i), oy(j), S, S); c.clip(); c.globalAlpha *= .5; P0.forEach(p => k.dot(...M(p, i, j), 3.4, col)); c.restore(); };
  return { dur: 10, draw(t) { c.clearRect(0, 0, W, H); ['t = 0', 't = T / 2', 't = T'].forEach((s, i) => k.text(s, ox(i) + S / 2, 28, 28, P.ink, 'center', 700)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) k.box(ox(i), oy(j), S, S, 0, '#fff', P.muted, 2.5);
    pts(F[0], 0, 0, P.blue); [1, 2].forEach(i => { const q = clamp((t - .5 - (i - 1) * 1.7) / 1.6); if (q > 0) pts(fw(mix(tm[i - 1], tm[i], ease(q))), i, 0, P.blue); });
    if (t > 4) pts(rv[0], 2, 1, P.rose); [1, 0].forEach(i => { const q = clamp((t - 4.3 - (1 - i) * 1.8) / 1.7); if (q > 0) pts(at(rv, mix(K - tm[i + 1], K - tm[i], q)), i, 1, P.rose); });
    drift.forEach((d, i) => { const q = ease((t - 8 - (2 - i) * .4) / .8); if (q > 0) d.forEach(([x, y, u, v]) => { if (Math.hypot(u, v) > .015) k.arrow(...M([x, y], i, 2), ...M([x + u * q, y + v * q], i, 2), P.ink, 2); }); });
    [['加雜訊', 'q，由左往右', P.blue], ['去雜訊', 'p，由右往左', P.rose], ['每一點該往哪走', 'drift', P.ink]].forEach(([a, b, col], j) => { k.text(a, 480, oy(j) + 98, 34, col, 'right', 750); k.text(b, 480, oy(j) + 142, 27, P.muted, 'right', 600); });
  } };
});
