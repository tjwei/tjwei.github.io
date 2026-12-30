/* Animations of 「基礎數學概念在深度學習的應用」. Everything shown is computed here, with fixed random seeds. */
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const range = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
const norm = (x, m, s) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s / Math.sqrt(2 * Math.PI);
const kit = (c, P) => ({
  text(s, x, y, size = 28, color = P.ink, align = 'left', weight = 500, font = P.sans) { c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textBaseline = 'alphabetic'; c.textAlign = align;
    if (!/[a-zA-Z]_/.test(s)) return c.fillText(s, x, y);
    const parts = s.split(/_([a-zA-Z]+)/), f = i => c.font = `${weight} ${i % 2 ? size * .68 : size}px ${font}`, w = parts.map((q, i) => (f(i), c.measureText(q).width)), all = w.reduce((a, b) => a + b);   // p_model: a real subscript
    c.textAlign = 'left'; let X = align === 'right' ? x - all : align === 'center' ? x - all / 2 : x; parts.forEach((q, i) => { f(i); c.fillText(q, X, y + (i % 2 ? size * .22 : 0)); X += w[i]; }); },
  line(pts, color, w = 4, dash = []) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
  area(pts, fill) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = fill; c.fill(); },
  dot(x, y, r, color, ring) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); if (ring) { c.strokeStyle = ring; c.lineWidth = 3; c.stroke(); } },
  box(x, y, w, h, r, fill, stroke, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } },
  arrow(x0, y0, x1, y1, color, w = 5) { const a = Math.atan2(y1 - y0, x1 - x0), h = 9 + w * 1.6; this.line([[x0, y0], [x1, y1]], color, w); this.line([[x1 - h * Math.cos(a - .5), y1 - h * Math.sin(a - .5)], [x1, y1], [x1 - h * Math.cos(a + .5), y1 - h * Math.sin(a + .5)]], color, w); },
});
/* buttons of the slide: <button data-eps="0.5">; a press runs f(value) and replays the demo */
const buttons = (el, key, f) => { const bs = [...el.closest('.slide').querySelectorAll(`button[data-${key}]`)]; bs.forEach(b => b.addEventListener('click', () => { bs.forEach(q => q.classList.toggle('on', q === b)); f(b.dataset[key]); el.click(); })); };
/* a real mouse click on the canvas, in canvas coordinates; f returns true when it used the click (otherwise the demo replays) */
const onPress = (el, W, f) => el.addEventListener('click', e => { if (!e.isTrusted) return; const r = el.getBoundingClientRect(), k = W / r.width; if (f((e.clientX - r.left) * k, (e.clientY - r.top) * k)) e.stopImmediatePropagation(); });

/* the seventh MNIST training digit, averaged to 14×14, in tenths */
const MNIST1 = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 9, 6, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 8, 6, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 9, 7, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 6, 10, 2, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 5, 10, 2, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 5, 10, 2, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 5, 10, 5, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 3, 10, 8, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 9, 10, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 6, 10, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

/* ---------- 向量算術 ----------
   G(z) draws a face from z = (形狀 0 圓 .. 1 方, 嘴角 -1 .. 1, 顏色, 大小) */
demo('arith', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(5);
  const G = (z, x, y, R, a = 1) => {
    const [s, m, h, q] = z, n = 2 + 10 * clamp(s) ** 2, rr = R * (1 + .16 * q); c.save(); c.globalAlpha = a; c.translate(x, y); c.beginPath();
    range(73).forEach(i => { const t = i / 72 * 2 * Math.PI, C = Math.cos(t), S = Math.sin(t), px = Math.sign(C) * Math.abs(C) ** (2 / n) * rr, py = Math.sign(S) * Math.abs(S) ** (2 / n) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); });
    c.closePath(); c.fillStyle = `hsl(${40 + 120 * h} 62% 80%)`; c.fill(); c.strokeStyle = P.ink; c.lineWidth = R > 45 ? 5 : 4; c.stroke();
    c.fillStyle = P.ink; [-.34, .34].forEach(e => { c.beginPath(); c.arc(e * R, -.18 * R, R * .1, 0, 7); c.fill(); });
    c.beginPath(); c.moveTo(-.38 * R, (.36 - .12 * m) * R); c.quadraticCurveTo(0, (.36 + .42 * m) * R, .38 * R, (.36 - .12 * m) * R); c.lineCap = 'round'; c.stroke(); c.restore(); };
  const col = (s, m) => range(3, () => [s + .08 * (r() - .5), m + .16 * (r() - .5), r(), 2 * r() - 1]);
  const cols = [col(.04, 1), col(.04, 0), col(.96, 0)], avg = cols.map(q => range(4, i => q.reduce((a, z) => a + z[i], 0) / 3)), z = range(4, i => avg[0][i] - avg[1][i] + avg[2][i]);
  const near = range(9, i => i === 4 ? z : z.map((v, j) => v + [.05, .12, .3, .5][j] * gauss(r))), X = [120, 470, 820], names = ['微笑的圓', '沒表情的圓', '沒表情的方'], f = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  return { dur: 5.4, draw(t) {
    c.clearRect(0, 0, W, H);
    cols.forEach((q, i) => {
      const a = clamp((t - .7 * i) / .4), b = clamp((t - .7 * i - .5) / .5); c.globalAlpha = a; k.text(names[i], X[i], 34, 32, [P.green, P.blue, P.amber][i], 'center', 700); c.globalAlpha = 1;
      q.forEach((z, j) => G(z, X[i], 104 + j * 118, 46, a));
      c.globalAlpha = b; k.box(X[i] - 92, 404, 184, 196, 20, [P.greenBg, P.blueBg, P.amberBg][i]); c.globalAlpha = 1; G(avg[i], X[i], 474, 52, b);
      c.globalAlpha = b; k.text(`(${f(avg[i][0])}, ${f(avg[i][1])})`, X[i], 580, 26, P.ink, 'center', 650, P.mono); c.globalAlpha = 1;
    });
    c.globalAlpha = clamp((t - 2.6) / .5); k.text('−', 295, 500, 84, P.ink, 'center', 700); k.text('+', 645, 500, 84, P.ink, 'center', 700); k.text('=', 1010, 500, 84, P.ink, 'center', 700);
    k.box(1100, 60, 440, 540, 24, P.violetBg); k.text('微笑的方', 1320, 34, 32, P.violet, 'center', 750); k.text(`(${f(z[0])}, ${f(z[1])})`, 1320, 580, 28, P.violet, 'center', 700, P.mono); c.globalAlpha = 1;
    near.forEach((q, i) => G(q, 1185 + i % 3 * 135, 145 + Math.floor(i / 3) * 150, 48, clamp((t - 3.2 - Math.abs(i - 4) * .3) / .4)));
  } };
});

/* ---------- 一張圖就是一個矩陣：MNIST 的 1，平均成 14×14 ---------- */
demo('matrix', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), rows = MNIST1, d = 40, X = 880;
  return { dur: 4, draw(t) {
    c.clearRect(0, 0, W, H); const m = ease(t / 3.6) * 196;
    k.box(18, 18, 14 * d + 4, 14 * d + 4, 4, '#fff', P.ink, 3);
    rows.forEach((r, y) => r.forEach((v, x) => { const g = Math.round(255 - 25.5 * v); c.fillStyle = `rgb(${g},${g},${g})`; c.fillRect(20 + x * d, 20 + y * d, d, d); }));
    k.text('≃', 730, 330, 80, P.muted, 'center', 500);
    k.line([[X - 12, 18], [X - 30, 18], [X - 30, 584], [X - 12, 584]], P.ink, 4); k.line([[X + 14 * 46 + 12, 18], [X + 14 * 46 + 30, 18], [X + 14 * 46 + 30, 584], [X + 14 * 46 + 12, 584]], P.ink, 4);
    rows.forEach((r, y) => r.forEach((v, x) => { const i = y * 14 + x; if (i >= m) return; const px = X + x * 46, py = 20 + y * d; if (v) { const g = Math.round(235 - 15 * v); c.fillStyle = `rgb(${g},${g + 4},${g + 2})`; c.fillRect(px + 2, py + 2, 42, d - 4); } k.text(v === 0 ? '0' : v === 10 ? '1' : '.' + v, px + 23, py + 29, 24, v ? P.ink : '#8fa39d', 'center', v ? 750 : 450, P.mono); }));
    if (m < 195.5) { const i = Math.floor(m), x = i % 14, y = Math.floor(i / 14); c.strokeStyle = P.rose; c.lineWidth = 5; c.strokeRect(20 + x * d, 20 + y * d, d, d); c.strokeRect(X + x * 46, 20 + y * d, 46, d); }
  } };
});

/* ---------- 訊號一層一層往後傳 ---------- */
demo('net', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(8), X = [90, 330, 570, 810], n = [6, 5, 5, 6], cols = ['#f3dba8', '#c6dcf3', '#c6dcf3', '#f5b98a'], out = [['0', .01], ['1', .8], ['2', .01], ['3', .02], null, ['9', .05]];
  const Y = (l, i) => 60 + (i + (6 - n[l]) / 2) * 96, dots = [4, 3, 3, 4], w = range(3, l => range(n[l], () => range(n[l + 1], () => r())));
  return { dur: 4.2, draw(t) {
    c.clearRect(0, 0, W, H); const s = t / .95;
    range(3).forEach(l => range(n[l]).forEach(i => range(n[l + 1]).forEach(j => { if (i === dots[l] || j === dots[l + 1]) return; const p = clamp(s - l), x0 = X[l] + 30, y0 = Y(l, i), x1 = X[l + 1] - 30, y1 = Y(l + 1, j); k.line([[x0, y0], [x1, y1]], '#dbe8e2', 2); if (p > 0) k.line([[x0, y0], [mix(x0, x1, p), mix(y0, y1, p)]], `rgba(8,125,102,${.15 + .6 * w[l][i][j]})`, 1 + 3 * w[l][i][j]); })));
    X.forEach((x, l) => range(n[l]).forEach(i => i === dots[l] ? k.text('…', x, Y(l, i) + 8, 40, P.muted, 'center', 700) : k.dot(x, Y(l, i), 28, s >= l - .02 ? cols[l] : '#eef4f2', P.ink)));
    const a = clamp((s - 3.1) / .8); out.forEach((o, i) => { if (!o) return; const y = Y(3, i), big = o[1] === .8; k.text(o[0], 880, y + 13, 38, big ? P.green : P.muted, 'center', 750); k.box(920, y - 22, Math.max(6, 420 * o[1] * a), 44, 8, big ? P.green : '#a9cfc2'); if (a > .05) k.text(String(o[1]), 936 + 420 * o[1] * a, y + 12, big ? 42 : 32, big ? P.green : P.muted, 'left', 750); });
  } };
});

/* ---------- maximum likelihood：移動鐘形曲線的中心 ---------- */
demo('mle', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(21), xs = range(12, () => 1.1 + .85 * gauss(r)), L = m => xs.reduce((a, x) => a + Math.log(norm(x, m, 1)), 0), best = xs.reduce((a, b) => a + b) / 12;
  const path = [-3]; range(200).forEach(() => { const m = path.at(-1); path.push(m + .025 * (best - m) * 1.4); });
  const X = x => 60 + (x + 4.5) / 9 * (W - 100), Y = p => 330 - p * 560, lo = L(-3.4), Z = v => 590 - (v - lo) / (L(best) - lo) * 170, g = range(181, i => -4.5 + i / 20);
  return { dur: 6, draw(t) {
    c.clearRect(0, 0, W, H); const i = Math.round(ease(t / 5.6) * 200), m = path[i];
    k.area([[X(-4.5), Y(0)], ...g.map(x => [X(x), Y(norm(x, m, 1))]), [X(4.5), Y(0)]], P.greenBg); k.line(g.map(x => [X(x), Y(norm(x, m, 1))]), P.green, 6); k.line([[X(-4.5), Y(0)], [X(4.5), Y(0)]], P.muted, 3);
    xs.forEach(x => { k.line([[X(x), Y(0)], [X(x), Y(norm(x, m, 1))]], P.blue, 4); k.dot(X(x), Y(0), 9, P.blue); }); k.text('p_model(x ; θ)', X(m), Y(.4) - 18, 28, P.green, 'center', 700);
    const q = g.filter(x => x > -3.4 && x < 4.2); k.line(q.map(x => [X(x), Z(L(x))]), '#cfdfd8', 5); k.line(q.filter(x => x <= m).map(x => [X(x), Z(L(x))]).concat([[X(m), Z(L(m))]]), P.rose, 6); k.dot(X(m), Z(L(m)), 13, P.rose, '#fff');
    k.text(`Σ log p = ${L(m).toFixed(1)}`, X(-4.5), 392, 32, P.rose, 'left', 750); k.line([[X(-4.5), 612], [X(4.5), 612]], P.muted, 3); k.text('θ', X(4.5) - 4, 600, 30, P.muted, 'right', 700);
  } };
});

/* ---------- KL-divergence：資料有兩堆，模型只有一個鐘形 ---------- */
demo('kl', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), g = range(321, i => -6 + i * .0375), p = g.map(x => .62 * norm(x, -1.1, .75) + .38 * norm(x, 2, .6)), KL = (m, s) => g.reduce((a, x, i) => a + p[i] * Math.log(p[i] / norm(x, m, s)) * .0375, 0);
  const path = [[-3.6, .9]]; range(500).forEach(() => { const [m, s] = path.at(-1), e = 1e-3; path.push([m - .02 * (KL(m + e, s) - KL(m - e, s)) / 2 / e, s - .02 * (KL(m, s + e) - KL(m, s - e)) / 2 / e]); });
  const X = x => 40 + (x + 6) / 12 * (W - 80), Y = v => 330 - v * 640, Z = v => 480 - v * 260;
  return { dur: 6, draw(t) {
    c.clearRect(0, 0, W, H); const [m, s] = path[Math.round(500 * ease(t / 5.6))], q = g.map(x => norm(x, m, s));
    k.area([[X(-6), Y(0)], ...g.map((x, i) => [X(x), Y(p[i])]), [X(6), Y(0)]], P.blueBg); k.line(g.map((x, i) => [X(x), Y(p[i])]), P.blue, 5); k.line(g.map((x, i) => [X(x), Y(q[i])]), P.green, 6); k.line([[X(-6), Y(0)], [X(6), Y(0)]], P.muted, 3);
    k.text('p_data', X(4.1), 90, 32, P.blue, 'left', 750); k.text('p_model', X(4.1), 134, 32, P.green, 'left', 750);
    const h = g.map((x, i) => clamp(p[i] * Math.log(p[i] / q[i]), -.42, .42)); c.save();
    [[1, '#bfe0d3'], [-1, '#f2c9cf']].forEach(([sg, col]) => k.area([[X(-6), Z(0)], ...g.map((x, i) => [X(x), Z(sg > 0 ? Math.max(0, h[i]) : Math.min(0, h[i]))]), [X(6), Z(0)]], col)); c.restore();
    k.line(g.map((x, i) => [X(x), Z(h[i])]), P.ink, 3); k.line([[X(-6), Z(0)], [X(6), Z(0)]], P.muted, 3); k.text('p_data log(p_data / p_model)', X(-6), 612, 28, P.muted, 'left', 600); k.text(`面積 = KL = ${KL(m, s).toFixed(3)}`, W - 40, 614, 38, P.rose, 'right', 780);
  } };
});

/* ---------- GAN：D 每一步都取最好的 D* = p/(p+q)，G 沿著 JS divergence 的梯度走 ---------- */
demo('jsgan', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), dx = .04, g = range(301, i => -6 + i * dx), p = g.map(x => norm(x, 1.8, .9));
  const JS = (m, s) => g.reduce((a, x, i) => { const q = norm(x, m, s), M = (p[i] + q) / 2; return a + .5 * dx * ((p[i] > 1e-12 ? p[i] * Math.log(p[i] / M) : 0) + (q > 1e-12 ? q * Math.log(q / M) : 0)); }, 0);
  const path = [[-2.4, .6]]; range(840).forEach(() => { const [m, s] = path.at(-1), e = 1e-3; path.push([m - .1 * (JS(m + e, s) - JS(m - e, s)) / 2 / e, s - .1 * (JS(m, s + e) - JS(m, s - e)) / 2 / e]); });
  for (let i = 0; i <= 420; i++) path[i] = path[i * 2]; path.length = 421; const js = path.map(q => JS(...q)), X = x => 40 + (x + 6) / 12 * 900, Y = v => 350 - v * 420, D = v => 590 - v * 170, S = i => 1060 + i / 420 * 480, T = v => 500 - v / Math.LN2 * 330;
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const n = Math.round(420 * clamp(t / 6.6)), [m, s] = path[n], q = g.map(x => norm(x, m, s));
    k.area([[X(-6), Y(0)], ...g.map((x, i) => [X(x), Y(p[i])]), [X(6), Y(0)]], P.blueBg); k.line(g.map((x, i) => [X(x), Y(p[i])]), P.blue, 5); k.line(g.map((x, i) => [X(x), Y(q[i])]), P.green, 6); k.line([[X(-6), Y(0)], [X(6), Y(0)]], P.muted, 3);
    k.text('真的資料', X(1.8), Y(.46) - 12, 28, P.blue, 'center', 700); k.text('G 產生的', X(-5.9), 60, 28, P.green, 'left', 700);
    k.line([[X(-6), D(1)], [X(6), D(1)]], P.line, 3); k.line([[X(-6), D(.5)], [X(6), D(.5)]], P.line, 3, [10, 10]); k.line([[X(-6), D(0)], [X(6), D(0)]], P.muted, 3);
    k.line(g.map((x, i) => [X(x), D(p[i] / (p[i] + q[i]))]), P.amber, 6); k.text('D(x)：最好的評審', X(-5.9), D(1) + 36, 28, P.amber, 'left', 700); k.text('1', X(6) + 14, D(1) + 9, 24, P.muted); k.text('½', X(6) + 14, D(.5) + 9, 24, P.muted); k.text('0', X(6) + 14, D(0) + 9, 24, P.muted);
    k.text('JS divergence', 1060, 60, 30, P.rose, 'left', 700); k.text(js[n].toFixed(3), 1540, 62, 40, P.rose, 'right', 780); k.line([[1060, 130], [1060, 500], [1550, 500]], P.muted, 3); k.line([[1060, T(Math.LN2)], [1540, T(Math.LN2)]], P.line, 3, [10, 10]); k.text('log 2', 1540, T(Math.LN2) - 12, 24, P.muted, 'right');
    k.line(js.slice(0, n + 1).map((v, i) => [S(i), T(v)]), P.rose, 6); k.dot(S(n), T(js[n]), 11, P.rose, '#fff'); k.text(`第 ${2 * n} 步`, 1550, 545, 26, P.muted, 'right');
  } };
});

/* ---------- 可積分性 ---------- */
const bump = x => 1.25 * Math.sin(1.55 * x + 2.45) + .22 * x + .1, BA = -1.9, BB = 1.9;      // the wavy curve used below
const bars = (f, a, b, n) => range(n, i => { const x0 = a + (b - a) * i / n, x1 = a + (b - a) * (i + 1) / n, v = range(41, j => f(mix(x0, x1, j / 40))); return { x0, x1, max: Math.max(...v), min: Math.min(...v), left: v[0], right: v[40] }; });
const EXACT = (F => F(BB) - F(BA))(x => -1.25 / 1.55 * Math.cos(1.55 * x + 2.45) + .11 * x * x + .1 * x);

demo('riemann', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), kinds = [['max', '取最大值', '#1d5fae', '#9fc1e6'], ['min', '取最小值', '#b3364a', '#e9a9b3'], ['left', '取左端點', '#087d66', '#8fcbb6'], ['right', '取右端點', '#c98a1b', '#f0cf8a']], Ns = [4, 8, 16, 32, 64];
  const B = Ns.map(n => bars(bump, BA, BB, n)), sum = B.map(b => kinds.map(([m]) => b.reduce((a, q) => a + q[m] * (q.x1 - q.x0), 0))), g = range(121, i => mix(BA, BB, i / 120));
  return { dur: 6, draw(t) {
    c.clearRect(0, 0, W, H); const i = Math.min(4, Math.floor(t / 1.15)), a = i ? clamp((t - i * 1.15) / .35) : 1;
    kinds.forEach(([m, name, dark, light], j) => {
      const ox = 10 + j * 400, X = x => ox + (x - BA) / (BB - BA) * 350, Y = v => 220 - v * 105; k.text(name, ox, 34, 30, dark, 'left', 700);
      const show = (b, al) => { c.globalAlpha = al; b.forEach(q => { const y = Y(Math.max(0, q[m])), h = Math.abs(q[m]) * 105; c.fillStyle = light; c.fillRect(X(q.x0), y, X(q.x1) - X(q.x0), h); if (b.length < 40) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(X(q.x0), y, X(q.x1) - X(q.x0), h); } }); c.globalAlpha = 1; };
      if (i && a < 1) show(B[i - 1], 1 - a); show(B[i], a); k.line([[ox, Y(0)], [ox + 350, Y(0)]], P.muted, 2); k.line(g.map(x => [X(x), Y(bump(x))]), P.ink, 5);
    });
    const X = i => 240 + i * 270, Y = v => 500 - (v - EXACT) * 46; k.text('總面積', 10, 420, 28, P.muted, 'left', 650); k.line([[200, Y(EXACT)], [1400, Y(EXACT)]], P.ink, 4); k.text(`真正的積分 ${EXACT.toFixed(3)}`, 1416, Y(EXACT) + 9, 24, P.ink, 'left', 650);
    kinds.forEach(([, , dark], j) => { const e = Math.min(4, t / 1.15), pts = range(Math.floor(e) + 1, q => [X(q), Y(sum[q][j])]); if (e < 4) { const q = Math.floor(e), f = e - q; pts.push([X(q + f), Y(mix(sum[q][j], sum[q + 1][j], f))]); } k.line(pts, dark, 5); pts.slice(0, Math.floor(e) + 1).forEach(p => k.dot(...p, 8, dark)); });
    Ns.forEach((n, q) => k.text(`${n} 條`, X(q), 632, 26, q === i ? P.ink : P.muted, 'center', q === i ? 750 : 500));
  } };
});

demo('integ', ({ el, ctx: c, W, H, P }) => {
  const k = kit(c, P); let eps = .3, fn = 'smooth'; buttons(el, 'eps', v => eps = +v); buttons(el, 'fn', v => fn = v);
  const Ns = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024], sm = Ns.map(n => bars(bump, BA, BB, n)), gap = sm.map(b => b.reduce((a, q) => a + (q.max - q.min) * (q.x1 - q.x0), 0));
  const X = x => 40 + (x - BA) / (BB - BA) * (W - 80), Y = v => 280 - v * 140, g = range(201, i => mix(BA, BB, i / 200));
  return { dur: 4.4, draw(t) {
    c.clearRect(0, 0, W, H); const bad = fn === 'dirichlet', stop = bad ? 8 : gap.findIndex(v => v < eps), i = Math.min(stop, Math.floor(t / 4 * (stop + 1))), n = Ns[i], b = bad ? range(Math.min(n, 128), q => ({ x0: mix(BA, BB, q / Math.min(n, 128)), x1: mix(BA, BB, (q + 1) / Math.min(n, 128)), max: 1, min: 0 })) : sm[i], v = bad ? BB - BA : gap[i];
    b.forEach(q => { const x = X(q.x0), w = X(q.x1) - x; c.fillStyle = '#d8ece4'; const lo = q.min, hi = q.max; c.fillRect(x, Y(Math.max(0, lo)), w, Math.abs(lo) * 140); c.fillStyle = '#f0b3bc'; c.fillRect(x, Y(hi), w, (hi - lo) * 140); if (n < 70) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x, Y(hi), w, (hi - lo) * 140); } });
    k.line([[X(BA), Y(0)], [X(BB), Y(0)]], P.muted, 3);
    if (bad) { [0, 1].forEach(y => range(110).forEach(j => k.dot(X(mix(BA, BB, (j + .5) / 110)), Y(y), 4, P.ink))); k.text('有理數點上是 1，無理數點上是 0', X(BA), 80, 28, P.ink, 'left', 650); } else k.line(g.map(x => [X(x), Y(bump(x))]), P.ink, 5);
    k.text(`A 切成 ${n} 條`, X(BA), H - 74, 34, P.green, 'left', 750); k.text(`高估 − 低估 = ${v.toFixed(3)}`, X(BA) + 330, H - 74, 34, P.rose, 'left', 750); const ok = v < eps, end = t > 4;
    k.text(ok ? `< ε = ${eps}　模仿成功` : end ? `永遠是 ${v.toFixed(1)}，切再細也沒用` : `> ε = ${eps}　再切細一點`, X(BA), H - 20, 36, ok ? P.green : P.rose, 'left', 780);
  } };
});

/* ---------- 極限是兩個人的遊戲 ---------- */
const board = (k, c, P, W, H, a, L, eps, N, n, show, lo, hi, M = 60) => {
  const X = i => 80 + (i - 1) / (M - 1) * (W - 150), Y = v => 40 + (hi - v) / (hi - lo) * (H - 130); c.clearRect(0, 0, W, H);
  if (show > 1) { c.fillStyle = '#fbe6e9'; c.fillRect(X(1) - 20, Y(L + eps), X(M) - X(1) + 40, Y(L - eps) - Y(L + eps)); }
  k.line([[X(1) - 20, H - 80], [X(M) + 20, H - 80]], P.muted, 3); [1, 10, 20, 30, 40, 50, 60].forEach(i => k.text(String(i), X(i), H - 46, 24, P.muted, 'center'));
  if (show > 0) { k.line([[X(1) - 20, Y(L)], [X(M) + 20, Y(L)]], P.green, 5); k.text('L', X(1) - 34, Y(L) + 11, 32, P.green, 'right', 780); }
  if (show > 2) { c.fillStyle = 'rgba(8,125,102,.10)'; c.fillRect(X(N) + 6, 40, X(M) - X(N) + 14, H - 120); k.line([[X(N), 40], [X(N), H - 80]], P.green, 5, [14, 10]); k.text(`N = ${N}`, Math.min(X(N) + 14, W - 130), 70, 32, P.green, 'left', 780); }
  range(M, i => i + 1).forEach(i => { const v = a(i), inn = Math.abs(v - L) < eps; k.dot(X(i), Y(v), show > 3 && i === n ? 15 : 8, show > 3 && i === n ? (inn ? P.green : P.rose) : show > 1 && !inn ? P.rose : P.blue, show > 3 && i === n ? P.ink : ''); });
  if (show > 3) k.line([[X(n), Y(L)], [X(n), Y(a(n))]], P.ink, 4); return { X, Y, inv: x => clamp(Math.round((x - 80) / (W - 150) * (M - 1) + 1), 1, M) };
};
demo('limitYes', ({ el, ctx: c, W, H, P }) => {
  const k = kit(c, P), a = n => 2 + 3 * Math.sin(1.3 * n) / n, L = 2; let eps = .5, n = null, last = 9, geo; const N = () => Math.ceil(3 / eps), auto = () => range(60 - N(), i => N() + 1 + i).reduce((b, i) => Math.abs(a(i) - L) > Math.abs(a(b) - L) ? i : b);
  const draw = t => { last = t; const q = n ?? auto(), s = t < .6 ? 0 : t < 1.5 ? 1 : t < 2.6 ? 2 : t < 3.7 ? 3 : 4; geo = board(k, c, P, W, H, a, L, eps, N(), q, s, .2, 5.1);
    if (s === 4) k.text(`紅出 n = ${q}，|aₙ − L| = ${Math.abs(a(q) - L).toFixed(3)} < ${eps}　綠贏`, W - 40, H - 8, 30, P.green, 'right', 750); else if (s) k.text(['', '綠出 L = 2', `紅出 ε = ${eps}`, `綠出 N = ⌈3/ε⌉ = ${N()}`][s], W - 40, H - 8, 30, s === 2 ? P.rose : P.green, 'right', 750); };
  buttons(el, 'eps', v => { eps = +v; n = null; }); onPress(el, W, x => { if (last < 3.7) return false; const i = geo.inv(x); if (i <= N()) return false; n = i; draw(9); return true; });
  return { dur: 4.2, draw, final() { n = null; draw(9); } };
});
demo('limitNo', ({ el, ctx: c, W, H, P }) => {
  const k = kit(c, P), a = n => (n % 2 ? -1 : 1) * (1 + 1 / n), eps = .5; let L = 1, N = 20; buttons(el, 'l', v => L = +v); buttons(el, 'n', v => N = +v);
  return { dur: 4.2, draw(t) { const s = t < .6 ? 0 : t < 1.5 ? 1 : t < 2.6 ? 2 : t < 3.7 ? 3 : 4, n = [N + 1, N + 2].sort((p, q) => Math.abs(a(q) - L) - Math.abs(a(p) - L))[0]; board(k, c, P, W, H, a, L, eps, N, n, s, -2.3, 2.3);
    if (s === 4) k.text(`紅出 n = ${n}，|aₙ − L| = ${Math.abs(a(n) - L).toFixed(3)} ≥ 0.5　紅贏`, W - 40, H - 8, 30, P.rose, 'right', 750); else if (s) k.text(['', `綠出 L = ${L}`, '紅出 ε = 0.5', `綠出 N = ${N}`][s], W - 40, H - 8, 30, s === 2 ? P.rose : P.green, 'right', 750); } };
});

/* ---------- 加密：A 是密文，B 是亂數 ----------
   A small Feistel cipher on 32-bit blocks (2×2 pixels). ECB: each block on its own. CTR: xor with the encrypted counter. */
demo('cipher', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), w = 128, h = 128, key = [0x9e37, 0x79b9, 0x7f4a, 0x7c15, 0xf39c, 0xc060, 0x5ced, 0xc834], r = rand(77);
  const F = (x, q) => { x = Math.imul(x ^ q, 0x45d9f3b) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; x ^= x >>> 13; return x & 0xffff; };
  const E = v => { let a = v >>> 16, b = v & 0xffff; key.forEach(q => { [a, b] = [b, a ^ F(b, q)]; }); return (a << 16 | b) >>> 0; };
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { willReadFrequently: true });      // the picture: a cat, flat grey areas
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#888'; x.beginPath(); x.moveTo(26, 60); x.lineTo(30, 14); x.lineTo(56, 34); x.lineTo(74, 34); x.lineTo(98, 14); x.lineTo(102, 60); x.quadraticCurveTo(108, 112, 64, 114); x.quadraticCurveTo(20, 112, 26, 60); x.fill();
  x.fillStyle = '#fff'; [44, 84].forEach(q => { x.beginPath(); x.ellipse(q, 62, 11, 12, 0, 0, 7); x.fill(); }); x.fillStyle = '#000'; [46, 82].forEach(q => { x.fillRect(q - 4, 54, 8, 16); }); x.fillRect(58, 80, 12, 6); x.fillRect(62, 86, 4, 8); x.fillRect(50, 92, 28, 4);
  const d = x.getImageData(0, 0, w, h).data, pic = range(w * h, i => d[i * 4] > 200 ? 255 : d[i * 4] > 70 ? 128 : 0);
  const blk = a => range(w * h / 4, i => { const X = i % 64 * 2, Y = Math.floor(i / 64) * 2, p = Y * w + X; return (a[p] << 24 | a[p + 1] << 16 | a[p + w] << 8 | a[p + w + 1]) >>> 0; });
  const m = blk(pic), ims = [m, m.map(E), m.map((v, i) => (v ^ E(i + 1)) >>> 0), m.map(() => (r() * 4294967296) >>> 0)], same = ims.map(b => b.reduce((a, v, i) => a + (i % 64 < 63 && v === b[i + 1]), 0) / (63 * 64));
  const tex = ims.map(b => { const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'), I = g.createImageData(w, h); b.forEach((v, i) => { const X = i % 64 * 2, Y = Math.floor(i / 64) * 2; [v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255].forEach((q, j) => { const p = ((Y + (j >> 1)) * w + X + (j & 1)) * 4; I.data[p] = I.data[p + 1] = I.data[p + 2] = q; I.data[p + 3] = 255; }); }); g.putImageData(I, 0, 0); return o; });
  const name = [['原圖', '還沒加密', P.ink], ['A：每格各自加密', '一樣的格子，密文也一樣', P.rose], ['A：每格配不同的亂數', '計數器加密後再 XOR', P.green], ['B：真的亂數', '', P.blue]];
  return { dur: 5, draw(t) {
    c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
    ims.forEach((_, i) => { const ox = 8 + i * 412, p = i ? ease((t - .4) / 3) : 1; k.text(name[i][0], ox, 34, 30, name[i][2], 'left', 750); if (i) c.drawImage(tex[0], ox, 60, 356, 356); c.drawImage(tex[i], 0, 0, w, Math.max(1, h * p), ox, 60, 356, 356 * p); c.strokeStyle = P.line; c.lineWidth = 3; c.strokeRect(ox, 60, 356, 356);
      const a = clamp((t - 3.5) / .6); c.globalAlpha = i ? a : 1; k.text(`${(100 * same[i]).toFixed(1)}%`, ox, 486, 46, name[i][2], 'left', 780); c.globalAlpha = 1; });
    k.text('C 的測驗：左右相鄰的兩格完全相同的比例', 8, 540, 28, P.muted, 'left', 600);
  } };
});

/* ---------- 泰勒級數：f(x) = sin x + cos x 在 0 展開 ---------- */
demo('taylor', ({ el, ctx: c, W, H, P }) => {
  const k = kit(c, P), D = [1, 1, -1, -1], d = i => D[i % 4], fact = range(16).reduce((a, i) => [...a, i ? a[i - 1] * i : 1], []); let n = 3; buttons(el, 'deg', v => n = +v);
  const f = x => Math.sin(x) + Math.cos(x), T = x => range(n + 1).reduce((a, i) => a + d(i) * x ** i / fact[i], 0), X = x => 30 + (x + 7) / 14 * 860, Y = v => 350 - v * 84, g = range(281, i => -7 + i / 20);
  return { dur: 4.6, draw(t) {
    c.clearRect(0, 0, W, H); const w = 7 * ease(t / 1.6);
    k.line([[X(-7), Y(0)], [X(7), Y(0)]], P.line, 3); k.line([[X(0), 120], [X(0), 580]], P.line, 3); k.line(g.map(x => [X(x), Y(f(x))]), P.blue, 10);
    c.save(); c.beginPath(); c.rect(X(-7), 112, 860, 470); c.clip(); k.line(g.filter(x => Math.abs(x) <= w).map(x => [X(x), Y(clamp(T(x), -9, 9))]), P.rose, 6); c.restore(); k.dot(X(0), Y(1), 13, P.ink, '#fff');
    k.text('B：f(x) = sin x + cos x', X(-7), 52, 30, P.blue, 'left', 750); k.text(`A：${n} 次多項式`, X(-7), 94, 30, P.rose, 'left', 750); k.text('a = 0', X(0) + 18, Y(0) + 40, 26, P.ink, 'left', 650);
    const x0 = 980; k.text('C 只能問', x0, 52, 28, P.violet, 'left', 750); k.text('B', x0 + 240, 52, 28, P.blue, 'center', 750); k.text('A', x0 + 360, 52, 28, P.rose, 'center', 750);
    range(11).forEach(i => { if (t < 1.5 + i * .25) return; const y = 98 + i * 46, a = i <= n ? d(i) : 0, ok = a === d(i); if (i > n + 1) return; if (!ok) k.box(x0 - 16, y - 34, 560, 46, 10, P.roseBg); k.text(i ? `${i} 次微分在 0 的值` : 'f(0)', x0, y, 25, P.ink); k.text(String(d(i)).replace('-', '−'), x0 + 240, y, 28, P.blue, 'center', 700); k.text(String(a).replace('-', '−'), x0 + 360, y, 28, P.rose, 'center', 700); k.text(ok ? '分不出來' : '抓到了！', x0 + 420, y, 25, ok ? P.green : P.rose, 'left', ok ? 600 : 780); });
  } };
});

/* ---------- Total variation：C 挑一個最有利的集合 A = (−∞, c] ---------- */
demo('tv', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), dx = .025, g = range(361, i => -4.5 + i * dx), p = g.map(x => norm(x, -.8, 1)), q = g.map(x => norm(x, 1, 1)); let a = 0, b = 0; const dif = g.map((x, i) => { a += p[i] * dx; b += q[i] * dx; return [a, b, a - b]; }), tv = Math.max(...dif.map(v => v[2])), im = dif.findIndex(v => v[2] === tv);
  const X = x => 40 + (x + 4.5) / 9 * (W - 80), Y = v => 300 - v * 590, Z = v => 590 - v * 230;
  return { dur: 6, draw(t) {
    const i = t < 4 ? Math.round(ease(t / 4) * 330) : Math.round(mix(330, im, ease((t - 4) / 1.5))), hi = t < 4 ? i : 330; c.clearRect(0, 0, W, H);
    k.area([[X(-4.5), Y(0)], ...g.slice(0, i + 1).map((x, j) => [X(x), Y(p[j])]), [X(g[i]), Y(0)]], '#c6dcf3'); k.area([[X(-4.5), Y(0)], ...g.slice(0, i + 1).map((x, j) => [X(x), Y(q[j])]), [X(g[i]), Y(0)]], '#a8d5c5');
    k.line(g.map((x, j) => [X(x), Y(p[j])]), P.blue, 6); k.line(g.map((x, j) => [X(x), Y(q[j])]), P.green, 6); k.text('P_r', X(-2.2), Y(.36), 32, P.blue, 'right', 750); k.text('P_g', X(2.4), Y(.36), 32, P.green, 'left', 750);
    k.line([[X(-4.5), Y(0)], [X(4.5), Y(0)]], P.muted, 3); k.line([[X(-4.5), Y(0) + 12], [X(g[i]), Y(0) + 12]], P.amber, 12); k.text('集合 A', X(-4.5), Y(0) + 54, 28, P.amber, 'left', 700); k.text(`${dif[i][0].toFixed(3)} − ${dif[i][1].toFixed(3)} = ${dif[i][2].toFixed(3)}`, W - 40, Y(0) + 56, 32, P.ink, 'right', 750);
    k.line([[X(-4.5), Z(0)], [X(4.5), Z(0)]], P.muted, 3); k.line(g.slice(0, hi + 1).map((x, j) => [X(x), Z(dif[j][2])]), P.rose, 6); k.dot(X(g[i]), Z(dif[i][2]), 12, P.rose, '#fff'); if (t > 5.4) k.text(`最大值 δ = ${tv.toFixed(3)}`, X(g[im]) + 30, Z(tv) - 6, 32, P.rose, 'left', 780);
  } };
});

/* ---------- 分佈收斂：X_n 均勻取自 {1/n, 2/n, …, 1}，X 均勻取自 [0, 1] ---------- */
demo('indist', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), Ns = [2, 4, 8, 16, 32, 64, 128], X = x => 60 + x * 560, Y = v => 560 - v * 480;
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const n = Ns[Math.min(6, Math.floor(t))];
    k.line([[X(0), Y(1)], [X(0), Y(0)], [X(1), Y(0)]], P.muted, 3); k.line([[X(0), Y(0)], [X(1), Y(1)]], P.blue, 6); const s = [[X(0), Y(0)]]; range(n, i => i + 1).forEach(i => s.push([X(i / n), Y((i - 1) / n)], [X(i / n), Y(i / n)])); k.line(s, P.green, 5);
    range(n, i => i + 1).forEach(i => k.dot(X(i / n), Y(0), n > 40 ? 4 : 8, P.green)); k.text('0', X(0), 598, 24, P.muted, 'center'); k.text('1', X(1), 598, 24, P.muted, 'center'); k.text(`Xₙ，n = ${n}`, X(0) + 24, 100, 32, P.green, 'left', 750); k.text('X 均勻分佈', X(0) + 24, 142, 30, P.blue, 'left', 700); k.text('累積機率', X(0), 50, 26, P.muted, 'left', 600);
    const bar = (y, name, u, v, ok) => { k.text(name, 720, y, 30, P.ink, 'left', 750); k.box(720, y + 20, 440, 40, 8, '#eef4f2'); k.box(720, y + 20, Math.max(4, 440 * u), 40, 8, '#8fcbb6'); k.box(720, y + 68, 440, 40, 8, '#eef4f2'); k.box(720, y + 68, Math.max(4, 440 * v), 40, 8, '#9fc1e6'); k.text(u.toFixed(3), 1180, y + 51, 30, P.green, 'left', 700); k.text(v.toFixed(3), 1180, y + 99, 30, P.blue, 'left', 700); };
    bar(80, 'A = [0, 0.3]', Math.floor(.3 * n + 1e-9) / n, .3); bar(290, 'A = 有理數（不是 continuity set）', 1, 0);
    k.text('Total variation 一直是 1', 720, 498, 30, P.rose, 'left', 700); k.text(`Wasserstein = 1/(2n) = ${(1 / 2 / n).toFixed(4)}`, 720, 548, 30, P.violet, 'left', 700);
  } };
});

/* ---------- Wasserstein：聯合分佈 γ(x, y)，從互相獨立一路換到最省力的搬法 ---------- */
demo('coupling', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), p = [.35, .3, .2, .1, .05], q = [.05, .1, .15, .3, .4], ind = p.map(a => q.map(b => a * b)), opt = p.map(() => q.map(() => 0)); { const a = [...p], b = [...q]; let i = 0, j = 0; while (i < 5 && j < 5) { const m = Math.min(a[i], b[j]); opt[i][j] = m; a[i] -= m; b[j] -= m; if (a[i] < 1e-9) i++; else j++; } }
  const s = 84, ox = 190, oy = 190;
  return { dur: 5, draw(t) {
    c.clearRect(0, 0, W, H); const e = ease((t - .8) / 3.4), G = ind.map((r, i) => r.map((v, j) => mix(v, opt[i][j], e))), cost = G.reduce((a, r, i) => a + r.reduce((b, v, j) => b + v * Math.abs(i - j), 0), 0);
    range(5).forEach(j => { k.box(ox + j * s + 12, oy - 20 - q[j] * 320, s - 24, q[j] * 320, 6, '#8fcbb6'); k.text(String(j), ox + (j + .5) * s, oy + 5 * s + 32, 24, P.muted, 'center'); }); k.text('P_g', ox + 14, 40, 32, P.green, 'left', 750);
    range(5).forEach(i => { k.box(ox - 20 - p[i] * 340, oy + i * s + 12, p[i] * 340, s - 24, 6, '#9fc1e6'); }); k.text('P_r', 60, oy - 20, 32, P.blue, 'left', 750);
    G.forEach((r, i) => r.forEach((v, j) => { c.strokeStyle = P.line; c.lineWidth = 2; c.strokeRect(ox + j * s, oy + i * s, s, s); if (v > .0005) k.box(ox + j * s + 3, oy + i * s + 3, s - 6, s - 6, 6, `rgba(106,69,176,${.1 + 1.8 * v})`); if (v > .02) k.text(v.toFixed(2), ox + (j + .5) * s, oy + (i + .5) * s + 9, 24, P.ink, 'center', 700); }));
    k.text('γ(x, y)', 660, 240, 34, P.violet, 'left', 750); k.text('從 x 搬到 y 的量', 660, 280, 26, P.muted); k.text('E ‖x − y‖', 660, 390, 34, P.rose, 'left', 750); k.text(cost.toFixed(2), 660, 462, 64, P.rose, 'left', 780); k.text(e < .01 ? '各搬各的' : e > .99 ? '最省力的搬法' : '', 660, 510, 28, P.rose, 'left', 650);
  } };
});

/* two uniform piles of width 1, distance d apart */
demo('wass', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), X = x => 70 + x * 130, rows = [['Wasserstein', d => d, 5, P.violet], ['Total variation', d => Math.min(1, d), 1.25, P.rose], ['JS divergence', d => Math.min(1, d) * Math.LN2, .87, P.amber]];
  return { dur: 6.4, draw(t) {
    c.clearRect(0, 0, W, H); const d = 4.6 * (1 - ease(t / 6)), y = 230; k.line([[40, y], [800, y]], P.muted, 3); k.box(X(d), y - 130, 130, 130, 6, 'rgba(8,125,102,.45)'); k.box(X(0), y - 130, 130, 130, 6, 'rgba(29,95,174,.45)'); k.text('P_r', X(0) + 65, y + 40, 30, P.blue, 'center', 750); if (d > .7 || d < .02) k.text('P_g', X(d) + 65, d < .02 ? y + 78 : y + 40, 30, P.green, 'center', 750);
    if (d > 1.3) { k.arrow(X(d) - 14, y - 65, X(1) + 14, y - 65, P.violet, 5); k.text(`距離 ${d.toFixed(2)}`, (X(d) + X(1)) / 2, y - 84, 28, P.violet, 'center', 700); }
    rows.forEach(([name, f, top, col], i) => { const ox = 70 + i * 520, x = v => ox + (4.6 - v) / 4.6 * 400, Y = v => 580 - v / top * 170; k.text(name, ox, 372, 30, col, 'left', 750); k.text(f(d).toFixed(2), ox + 400, 372, 34, col, 'right', 780); k.line([[ox, 396], [ox, 580], [ox + 410, 580]], P.muted, 3); k.line(range(101, q => mix(4.6, d, q / 100)).map(v => [x(v), Y(f(v))]), col, 7); k.dot(x(d), Y(f(d)), 11, col, '#fff'); });
    k.text('兩堆靠近的過程 →', 890, 150, 30, P.muted, 'left', 600); k.text('沒有重疊的時候，後面兩個都是平的', 890, 196, 30, P.ink, 'left', 650);
  } };
});

/* ---------- 可忽略：2^-n 終究比任何 1/多項式 小 ---------- */
demo('negl', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), X = n => 90 + (n - 1) / 49 * (W - 130), Y = v => 40 + v / 15 * 500, L = Math.log10(2), cs = [[1, '1/n', P.blue], [2, '1/n²', P.violet], [5, '1/n⁵', P.amber]];
  return { dur: 5, draw(t) {
    c.clearRect(0, 0, W, H); const m = 1 + 49 * ease(t / 4.4), g = range(200, i => 1 + 49 * i / 199); [0, 5, 10, 15].forEach(v => { k.line([[90, Y(v)], [W - 40, Y(v)]], P.line, 2); k.text(v ? `10⁻${['', '⁵', '¹⁰', '¹⁵'][v / 5]}` : '1', 80, Y(v) + 9, 24, P.muted, 'right'); }); [10, 20, 30, 40, 50].forEach(n => k.text(String(n), X(n), H - 14, 24, P.muted, 'center')); k.text('n', X(3), H - 14, 28, P.muted, 'center', 700);
    cs.forEach(([p, s, col], i) => { k.line(g.map(n => [X(n), Y(p * Math.log10(n))]), col, 5); k.text(s, X(50), Y(p * Math.log10(50)) - 14, 30, col, 'right', 750); });
    k.line(g.filter(n => n <= m).concat([m]).map(n => [X(n), Y(n * L)]), P.rose, 7); k.dot(X(m), Y(m * L), 11, P.rose, '#fff'); k.text('2⁻ⁿ', X(m) - 28, Y(m * L) + 14, 34, P.rose, 'right', 780);
    [[2, 5], [5, 23]].forEach(([p, n]) => { if (m > n) { k.dot(X(n), Y(n * L), 9, P.ink); k.text(`n = ${n} 起`, X(p === 2 ? 13 : n) + (p === 2 ? 0 : 16), p === 2 ? Y(3.1) + 9 : Y(n * L) - 20, 26, P.ink, 'left', 650); } });
  } };
});

/* ---------- SimCLR：NT-Xent loss 的梯度下降，8 張圖各兩個版本，向量放在圓上 ---------- */
demo('simclr', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(4), N = 8, tau = .3, loss = a => { let s = 0; for (let i = 0; i < 2 * N; i++) { const j = i ^ 1; let z = 0; for (let q = 0; q < 2 * N; q++) if (q !== i) z += Math.exp(Math.cos(a[i] - a[q]) / tau); s -= Math.cos(a[i] - a[j]) / tau - Math.log(z); } return s / 2 / N; };
  const path = [range(2 * N, () => r() * 2 * Math.PI)]; range(300).forEach(() => { const a = path.at(-1), e = 1e-4; path.push(a.map((v, i) => { const u = a.slice(), w = a.slice(); u[i] += e; w[i] -= e; return v - .09 * (loss(u) - loss(w)) / 2 / e; })); });
  const col = range(N, i => `hsl(${i * 45 + 10} 55% 52%)`), R = 235, cx = 310, cy = 300, ls = path.map(loss);
  return { dur: 6, draw(t) {
    c.clearRect(0, 0, W, H); const n = Math.round(300 * ease((t - .4) / 5.2)), a = path[n]; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.strokeStyle = P.line; c.lineWidth = 5; c.stroke();
    const pt = v => [cx + R * Math.cos(v), cy + R * Math.sin(v)]; range(N).forEach(i => { if (Math.cos(a[2 * i] - a[2 * i + 1]) > .995) return; const [x0, y0] = pt(a[2 * i]), [x1, y1] = pt(a[2 * i + 1]); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.strokeStyle = col[i]; c.lineWidth = 3; c.stroke(); });
    a.forEach((v, i) => { const [x, y] = pt(v); if (i % 2) k.box(x - 10, y - 10, 20, 20, 3, '#fff', P.ink); else k.dot(x, y, 20, col[i >> 1], P.ink); });
    k.text('loss', 620, 230, 28, P.muted, 'left', 650); k.text(ls[n].toFixed(2), 620, 288, 54, P.rose, 'left', 780); k.text(`第 ${n} 步`, 620, 336, 28, P.muted);
    k.dot(640, 422, 20, col[4], P.ink); k.box(680, 412, 20, 20, 3, '#fff', P.ink); k.text('連在一起的是', 620, 480, 24, P.ink); k.text('同一張圖', 620, 512, 24, P.ink);
  } };
});

/* ---------- 圓變方 的實驗 ----------
   data-kind: pair 題目, known 轉法固定, vary 隨機轉 45°, mse / l1 / p2p 訓練完的輸出 */
const sq = (c, x, y, r, turn, fill, a = 1) => { const s = r * Math.sqrt(Math.PI) / 2; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(turn ? Math.PI / 4 : 0); c.fillStyle = fill; c.fillRect(-s, -s, 2 * s, 2 * s); c.restore(); };
const circ = (c, x, y, r, fill) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); };
const both = (c, x, y, r, fill, p = .5) => { sq(c, x, y, r, 0, fill, 1 - p); const s = r * Math.sqrt(Math.PI) / 2; c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.globalAlpha = p; c.fillStyle = fill; c.fillRect(-s, -s, 2 * s, 2 * s); c.beginPath(); c.rect(-s, -s, 2 * s, 2 * s); c.clip(); c.rotate(-Math.PI / 4); c.globalAlpha = 1; c.fillRect(-s, -s, 2 * s, 2 * s); c.restore(); };
demo('shapes', ({ el, ctx: c, W, H, P }) => {
  const k = kit(c, P), kind = el.dataset.kind, cols = ['#6f9fd8', '#e0935c', '#7fbf6a', '#9a86d6', '#e07fae', '#4fb3a3'], R = [42, 50, 37, 58, 47, 40], turn = [0, 1, 1, 0, 1, 0], out = ['mse', 'l1', 'p2p', 'known'].includes(kind), names = ['輸入', '正確答案', '網路輸出'].slice(0, out ? 3 : 2), dy = (H - 20) / names.length;
  return { dur: 2.6, draw(t) {
    c.clearRect(0, 0, W, H); names.forEach((n, i) => { k.box(190, 10 + i * dy, W - 200, dy - 12, 18, i === 2 ? '#fff7e6' : '#f6f9f8'); k.text(n, 0, 10 + i * dy + dy / 2 + 6, 32, i === 2 ? P.amber : P.ink, 'left', 700); });
    cols.forEach((col, i) => { const x = 190 + (W - 200) * (i + .5) / 6, tn = kind === 'pair' || kind === 'known' ? 0 : turn[i], y = j => 4 + dy * (j + .5), r = R[i] * Math.min(1, dy / 150); circ(c, x, y(0), r, col);
      const a = clamp((t - .4 - i * .1) / .3); c.globalAlpha = 1; if (a) sq(c, x, y(1), r * a, tn, col); const b = clamp((t - 1.3 - i * .1) / .3); if (!out || !b) return;
      if (kind === 'mse') both(c, x, y(2), r * b, col); else if (kind === 'l1') circ(c, x, y(2), r * b, col); else sq(c, x, y(2), r * b, 0, col); });
  } };
});

/* one pixel that is 1 when the square is turned and 0 when it is not */
demo('pixel', ({ el, ctx: c, W, H, P }) => {
  const k = kit(c, P); let p = .5; buttons(el, 'p', v => p = +v); const f = [v => p * (1 - v) ** 2 + (1 - p) * v * v, v => p * Math.abs(1 - v) + (1 - p) * Math.abs(v)], names = ['MSE', 'L1'], cl = [P.green, P.blue];
  return { dur: 3.4, draw(t) {
    c.clearRect(0, 0, W, H); const r = 150, cx = 200, cy = 210; both(c, cx, cy, r, '#6f9fd8', p); k.box(cx - 14, cy - r * 1.12 - 14, 28, 28, 2, null, P.rose, 6); k.line([[cx + 18, cy - r * 1.12], [350, 70]], P.rose, 4); k.text('就看這一格', 360, 66, 28, P.rose, 'left', 750); k.text('轉了 45° 是 1', 360, 104, 26, P.ink); k.text('沒轉是 0', 360, 140, 26, P.ink); k.text(`答案是 1 的機率 ${p}`, 40, 452, 30, P.ink, 'left', 700); k.text('格子要填多少，平均損失最小？', 40, 494, 28, P.muted);
    names.forEach((n, i) => { const ox = 680 + i * 450, X = v => ox + v * 340, Y = v => 400 - v * 400; k.text(n, ox, 50, 36, cl[i], 'left', 780); k.line([[ox, 90], [ox, 400], [ox + 350, 400]], P.muted, 3); k.text('0', X(0), 436, 26, P.muted, 'center'); k.text('1', X(1), 436, 26, P.muted, 'center'); k.line(range(101, j => [X(j / 100), Y(f[i](j / 100))]), cl[i], 6);
      const flat = i === 1 && p === .5, best = i ? (p > .5 ? 1 : 0) : p, start = i ? 1 - best : best < .5 ? 1 : .02, v = flat ? .5 : mix(start, best, ease((t - .4) / 2.4)); if (flat) k.line([[X(0), Y(.5)], [X(1), Y(.5)]], P.amber, 14); k.dot(X(v), Y(f[i](v)) - 14, 14, P.rose, '#fff'); if (t > 2.8) { k.text(flat ? '填什麼都一樣好' : `填 ${best} 最好`, ox, 494, 34, flat ? P.amber : P.rose, 'left', 780); k.text(i ? '中位數' : '平均值', ox + 340, 50, 30, P.muted, 'right', 650); } });
  } };
});

/* ---------- 二次 Bézier 曲線；點畫面可以移動 P1 ---------- */
demo('bezier', ({ el, ctx: c, W, H, P }) => {
  const k = kit(c, P), A = [110, 480], C = [900, 480]; let B = [360, 80], last = 5; const m = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)], at = t => m(m(A, B, t), m(B, C, t), t);
  const draw = tt => { last = tt; const t = tt < 4 ? ease(tt / 4) : mix(1, .25, ease((tt - 4) / 1.2)); c.clearRect(0, 0, W, H); const q0 = m(A, B, t), q1 = m(B, C, t); k.line([A, B, C], '#c3d3cc', 6); k.line(range(61, i => at(i / 60 * (tt < 4 ? t : 1))), P.rose, 9); k.line([q0, q1], P.green, 5);
    [[A, 'P₀', -20, 46], [B, 'P₁', 30, 8], [C, 'P₂', 0, 46]].forEach(([p, s, dx, dy]) => { k.dot(...p, 14, '#fff', P.ink); k.text(s, p[0] + dx, p[1] + dy, 34, P.ink, dx > 0 ? 'left' : 'center', 700); }); k.dot(...q0, 11, P.green); k.dot(...q1, 11, P.green); k.text('Q₀', q0[0] - 22, q0[1] - 12, 28, P.green, 'right', 700); k.text('Q₁', q1[0] + 22, q1[1] - 12, 28, P.green, 'left', 700); const b = at(t); k.dot(...b, 15, P.rose, '#fff'); k.text('B(t)', b[0] + 10, b[1] + 48, 30, P.rose, 'left', 750); k.text(`t = ${t.toFixed(2)}`, W - 20, 48, 38, P.ink, 'right', 750, P.mono); };
  onPress(el, W, (x, y) => { B = [clamp(x, 60, W - 60), clamp(y, 40, H - 110)]; draw(last); return true; }); return { dur: 5.2, draw };
});

/* ---------- 用 GAN 找異常：在 z 上做梯度下降，找最像的 G(z) ---------- */
demo('anogan', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(31), G = z => [130 + 720 * z, 330 - 170 * Math.sin(z * 5.4 + .4)], pts = range(90, () => { const g = G(.03 + .94 * r()); return [g[0] + 13 * gauss(r), g[1] + 13 * gauss(r)]; }), xs = [[G(.25)[0] + 6, G(.25)[1] - 15, .52, '沒看過的健康資料'], [420, 420, .12, '異常']];
  const runs = xs.map(([x, y, z0]) => { const d = z => { const g = G(z); return (g[0] - x) ** 2 + (g[1] - y) ** 2; }, p = [z0]; range(240).forEach(() => { const z = p.at(-1), e = 1e-4; p.push(clamp(z - 6e-8 * (d(z + e) - d(z - e)) / 2 / e)); }); return p; });
  return { dur: 5, draw(t) {
    c.clearRect(0, 0, W, H); pts.forEach(p => k.dot(...p, 6, '#a8d5c5')); k.line(range(121, i => G(i / 120)), P.green, 6); k.text('G(z)：健康資料學出來的曲線', 560, 200, 30, P.green, 'left', 700); const i = Math.round(240 * ease((t - .5) / 3.6));
    xs.forEach(([x, y, , name], j) => { const g = G(runs[j][i]), d = Math.hypot(g[0] - x, g[1] - y), col = j ? P.rose : P.blue; k.line([[x, y], g], col, 4, [10, 8]); k.dot(...g, 11, '#fff', col); k.dot(x, y, 14, col, P.ink); k.text(name + (t > 4.2 ? `，差 ${d.toFixed(0)}` : ''), x, y + (j ? 52 : -34), 30, col, 'center', 750); });
  } };
});

/* ---------- SIRD：S, I_C, I_NC, R, D 佔總人口的比例；每天感染 S·(β I_NC + β/10 I_C) ---------- */
const sird = (beta, conf, days = 180, i0 = 2e-4, gam = .1, mu = .0015) => { let S = 1 - i0, C = 0, U = i0, R = 0, D = 0, cum = 0; const o = [[S, C, U, R, D, cum]], h = .25; for (let q = 1; q <= days / h; q++) { const n = S * beta * (U + .1 * C), k = conf * U; S -= h * n; const dC = k - (gam + mu) * C, dU = n - k - (gam + mu) * U; R += h * gam * (C + U); D += h * mu * (C + U); C += h * dC; U += h * dU; cum += h * k; if (q % 4 === 0) o.push([S, C, U, R, D, cum]); } return o; };
demo('sird', ({ el, ctx: c, W, H, P }) => {
  const k = kit(c, P); let conf = .02, beta = .3; buttons(el, 'conf', v => conf = +v); buttons(el, 'beta', v => beta = +v); const X = d => 90 + d / 180 * 960, Y = v => 560 - v * 510;
  return { dur: 4, draw(t) {
    const s = sird(beta, conf), n = Math.round(180 * clamp(t / 3.8)), now = s[n]; c.clearRect(0, 0, W, H); const order = [[4, '#142b28', 'D 死亡'], [1, '#d9707f', 'I_C 確診中'], [2, '#f2b9c1', 'I_NC 未確診'], [0, '#e6efeb', 'S 還沒感染'], [3, '#8fcbb6', 'R 康復']]; let base = range(n + 1, () => 0);
    order.forEach(([i, col]) => { const top = base.map((b, d) => b + s[d][i]); k.area([...top.map((v, d) => [X(d), Y(v)]), ...base.map((v, d) => [X(d), Y(v)]).reverse()], col); base = top; }); k.line([[X(0), Y(1)], [X(0), Y(0)], [X(180), Y(0)]], P.muted, 3); [0, 60, 120, 180].forEach(d => k.text(`${d} 天`, X(d), 598, 24, P.muted, 'center')); k.text('100%', 80, Y(1) + 9, 24, P.muted, 'right'); k.text('0', 80, Y(0) + 9, 24, P.muted, 'right');
    [3, 0, 2, 1, 4].forEach((i, j) => { const o = order.find(q => q[0] === i), y = 90 + j * 74; k.box(1090, y - 26, 34, 34, 6, o[1], P.ink, 2); k.text(o[2], 1140, y + 2, 29, P.ink, 'left', 650); k.text(`${(100 * now[i]).toFixed(i === 4 ? 2 : 1)}%`, 1500, y + 2, 32, P.ink, 'right', 750); }); const pk = Math.max(...s.slice(0, n + 1).map(q => q[1] + q[2])); k.text('同時感染的最高峰', 1090, 490, 29, P.rose, 'left', 650); k.text(`${(100 * pk).toFixed(1)}%`, 1500, 492, 40, P.rose, 'right', 780);
  } };
});
/* fit (β, 確診率, 死亡率) to simulated noisy data with Adam on a numerical gradient */
demo('fit', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(16), run = q => sird(Math.exp(q[0]), Math.exp(q[1]), 180, 2e-4, .1, Math.exp(q[2])), truth = [.21, .035, .0022].map(Math.log), T = run(truth), tc = T.at(-1)[5], td = T.at(-1)[4], days = range(45, i => i * 4 + 4), data = days.map(d => [T[d][5] + .02 * tc * gauss(r), T[d][4] + .02 * td * gauss(r)]);
  const loss = q => { const s = run(q); return days.reduce((a, d, i) => a + ((s[d][5] - data[i][0]) / tc) ** 2 + ((s[d][4] - data[i][1]) / td) ** 2, 0) / 90; };
  const path = [[.155, .02, .004].map(Math.log)]; let m = [0, 0, 0], v = [0, 0, 0]; range(160, i => i + 1).forEach(n => { const q = path.at(-1), e = 1e-3, g = q.map((_, i) => { const a = q.slice(), b = q.slice(); a[i] += e; b[i] -= e; return (loss(a) - loss(b)) / 2 / e; }); m = m.map((a, i) => .9 * a + .1 * g[i]); v = v.map((a, i) => .99 * a + .01 * g[i] ** 2); path.push(q.map((a, i) => a - .02 * m[i] / (1 - .9 ** n) / (Math.sqrt(v[i] / (1 - .99 ** n)) + 1e-9))); });
  const ls = path.map(loss);
  return { dur: 6, draw(t) {
    c.clearRect(0, 0, W, H); const n = Math.round(160 * ease((t - .5) / 5)), s = run(path[n]);
    [['累積確診', 5, tc, 0, P.rose], ['累積死亡', 4, td, 1, P.ink]].forEach(([name, j, top, o, col], i) => { const ox = 100 + i * 560, X = d => ox + d / 180 * 420, Y = v => 480 - v / top * 360; k.text(name, ox, 44, 32, col, 'left', 750); k.line([[ox, 80], [ox, 480], [ox + 430, 480]], P.muted, 3); k.text(`${(100 * top).toFixed(j === 4 ? 1 : 0)}%`, ox - 10, Y(top) + 8, 22, P.muted, 'right'); k.text('180 天', ox + 430, 516, 24, P.muted, 'right'); c.save(); c.beginPath(); c.rect(ox, 60, 440, 424); c.clip(); k.line(s.map((q, d) => [X(d), Y(q[j])]), P.amber, 7); c.restore(); days.forEach((d, q) => k.dot(X(d), Y(data[q][o]), 6, P.blue)); });
    k.dot(1180, 96, 7, P.blue); k.text('模擬的資料', 1200, 106, 28, P.blue, 'left', 700); k.line([[1166, 146], [1194, 146]], P.amber, 7); k.text('模型', 1206, 156, 28, P.amber, 'left', 700); const q = path[n].map(Math.exp), z = truth.map(Math.exp);
    k.text('模型', 1330, 236, 25, P.amber, 'center', 700); k.text('真正的值', 1470, 236, 25, P.blue, 'center', 700); [['β', 3], ['確診率', 3], ['死亡率', 4]].forEach(([s, d], i) => { const y = 286 + i * 56; k.text(s, 1166, y, 28, P.ink, 'left', 650); k.text(q[i].toFixed(d), 1330, y, 28, P.amber, 'center', 750, P.mono); k.text(z[i].toFixed(d), 1470, y, 28, P.blue, 'center', 600, P.mono); }); k.text(`第 ${n} 步　loss ${ls[n].toFixed(4)}`, 1166, 478, 28, P.rose, 'left', 750);
  } };
});
