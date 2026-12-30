/* Animations of “Understanding LSTM”. Every number on screen is computed here from the equations on the slides, with fixed random seeds. */
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const range = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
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
const sig = z => 1 / (1 + Math.exp(-z)), minus = (v, d = 2) => v.toFixed(d).replace('-', '−').replace(/^−(0\.?0*)$/, '$1');
/* buttons of the slide: <button data-w="count">; a press runs f(value) and replays the demo */
const buttons = (el, key, f) => { const bs = [...el.closest('.slide').querySelectorAll(`button[data-${key}]`)]; bs.forEach(b => b.addEventListener('click', () => { bs.forEach(q => q.classList.toggle('on', q === b)); f(b.dataset[key]); el.click(); })); };
/* colour of a value between -1 and 1: rose, white, green */
const heat = v => { const a = clamp(Math.abs(v)), [r, g, b] = v < 0 ? [179, 54, 74] : [8, 125, 102]; return `rgb(${mix(255, r, a * .85)},${mix(255, g, a * .85)},${mix(255, b, a * .85)})`; };

/* ---------- a tanh RNN with 8 units reads “hello” ---------- */
demo('rnn', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(12), n = 8, word = [...'hello'], emb = {}; word.forEach(q => emb[q] ??= range(4, () => gauss(r))); const Wh = range(n, () => range(n, () => .42 * gauss(r))), Wx = range(n, () => range(4, () => .55 * gauss(r))), h = [range(n, () => 0)];
  word.forEach(q => { const p = h.at(-1); h.push(range(n, i => Math.tanh(Wh[i].reduce((a, w, j) => a + w * p[j], 0) + Wx[i].reduce((a, w, j) => a + w * emb[q][j], 0)))); });
  const X = i => 60 + i * 262, col = (v, x, a) => { c.globalAlpha = a; v.forEach((q, i) => { k.box(x, 40 + i * 46, 96, 42, 6, heat(q), P.ink, 2); k.text(minus(q), x + 48, 70 + i * 46, 23, Math.abs(q) > .6 ? '#fff' : P.ink, 'center', 600); }); c.globalAlpha = 1; };
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const s = t / 1.2; k.text('start', X(0) + 48, 462, 28, P.muted, 'center', 600); col(h[0], X(0), 1);
    word.forEach((q, i) => { const x = X(i + 1), a = clamp((s - i - .15) * 2.4), b = clamp((s - i - .5) * 3); if (a <= 0) return; k.arrow(X(i) + 108, 224, mix(X(i) + 130, x - 14, a), 224, P.green, 7); k.box(x + 6, 508, 84, 76, 12, '#cfe2f7', P.ink, 4); k.text(q, x + 48, 560, 46, P.ink, 'center', 750, P.mono); if (a > .5) k.arrow(x + 48, 500, x + 48, 430, P.blue, 7); col(h[i + 1], x, b); });
    if (t > 6.2) { const y = 20; [3, 4].forEach(i => k.box(X(i) - 10, y + 8, 116, 384, 14, null, P.amber, 6)); }
    if (t > 6.2) { k.text('same letter l, different h', (X(3) + X(4)) / 2 + 48, 20, 27, P.amber, 'center', 750); }
  } };
});

/* ---------- gradient k steps back: product of w(1 - h²) for a one-unit RNN, product of f for the cell state ---------- */
demo('vanish', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(3), N = 60, x = range(N, () => gauss(r)), rnn = w => { let h = 0; const d = x.map(q => { h = Math.tanh(w * h + .5 * q); return w * (1 - h * h); }).reverse(); let g = 1; return [1, ...d.map(q => g *= q)]; };
  const cs = [['RNN, w = 0.8', rnn(.8), P.rose], ['RNN, w = 1', rnn(1), '#c98a1b'], ['RNN, w = 1.5', rnn(1.5), P.violet], ['LSTM, f = 0.95', range(N + 1, i => .95 ** i), P.blue], ['LSTM, f = 0.999', range(N + 1, i => .999 ** i), P.green]];
  const X = i => 130 + i / N * 1080, Y = v => 40 + clamp(-Math.log10(v) / 12, 0, 1.02) * 470;
  return { dur: 5.5, draw(t) {
    c.clearRect(0, 0, W, H); const m = N * ease(t / 5); [0, 3, 6, 9, 12].forEach(e => { k.line([[130, 40 + e / 12 * 470], [1210, 40 + e / 12 * 470]], P.line, 2); k.text(e ? `10${{ 3: '⁻³', 6: '⁻⁶', 9: '⁻⁹', 12: '⁻¹²' }[e]}` : '1', 116, 49 + e / 12 * 470, 25, P.muted, 'right'); }); range(7, i => i * 10).forEach(i => k.text(String(i), X(i), 552, 25, P.muted, 'center')); k.text('k steps back', 670, 592, 27, P.muted, 'center', 600); k.text('size of the gradient', 130, 18, 25, P.muted, 'left', 600);
    c.save(); c.beginPath(); c.rect(120, 20, 1110, 496); c.clip(); cs.forEach(([, g, col]) => { const i = Math.floor(m), pts = g.slice(0, i + 1).map((v, j) => [X(j), Y(v)]); if (i < N) pts.push([X(m), Y(Math.exp(mix(Math.log(g[i]), Math.log(g[i + 1]), m - i)))]); k.line(pts, col, 6); }); c.restore();
    cs.forEach(([name, g, col], j) => { const y = 90 + [2, 1, 0, 3, 4].indexOf(j) * 0 + j * 92, v = g[Math.round(m)]; k.text(name, 1260, y, 30, col, 'left', 750); k.text(v < .001 ? v.toExponential(1).replace(/e-(\d+)/, (_, e) => ' × 10⁻' + [...e].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')) : v.toFixed(3), 1260, y + 38, 28, P.ink, 'left', 600, P.mono); });
  } };
});

/* ---------- a gate: values × σ(z), component by component ---------- */
demo('gate', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), v = [.9, -.6, .4, .75, -.85, .5], pat = [[-6, -6, -6, -6, -6, -6], [6, 6, 6, 6, 6, 6], [6, -6, -6, 1, 6, -1.2]], X = i => 330 + i * 142;
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const s = clamp((t - .8) / 1.4), q = clamp((t - 3.6) / 1.6), z = v.map((_, i) => mix(mix(pat[0][i], pat[1][i], ease(s)), pat[2][i], ease(q))); const row = (y, name, col) => { k.text(name, 0, y + 10, 30, col, 'left', 750); k.line([[300, y], [W - 20, y]], P.line, 3); }; row(100, 'what comes in', P.ink); row(480, 'what gets through', P.green);
    k.text('gate σ(z)', 0, 290, 30, P.amber, 'left', 750);
    v.forEach((a, i) => { const g = sig(z[i]), bar = (y, val, col) => k.box(X(i), val > 0 ? y - val * 85 : y, 84, Math.abs(val) * 85, 6, col); bar(100, a, a > 0 ? '#8fcbb6' : '#e9a9b3'); k.box(X(i), 220, 84, 110, 10, '#fff7e6', '#e0b65e', 4); k.box(X(i) + 4, 326 - 102 * g, 76, 102 * g, 6, '#ffd76a'); k.text(g.toFixed(2), X(i) + 42, 372, 27, P.amber, 'center', 750); bar(480, a * g, a > 0 ? P.green : P.rose); if (Math.abs(a * g) < .02) k.text('0', X(i) + 42, 474, 25, P.muted, 'center'); });
    k.text(t < 1.6 ? 'closed: nothing passes' : t < 4.2 ? 'open: everything passes' : 'or anything in between', 0, 330, 26, P.muted, 'left', 600);
  } };
});

/* ---------- C_t = f * C_{t-1} + i * C~ with five components ---------- */
demo('update', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), C = [.9, -.6, .7, .2, -.8], f = [1, 1, .05, .9, .5], i = [0, .1, .95, .9, .5], g = [.3, .8, -.9, .7, .6], u = C.map((v, j) => v * f[j]), w = g.map((v, j) => v * i[j]), D = u.map((v, j) => v + w[j]);
  const cols = [['old memory', 'C', C, 0, 0], ['× forget', 'f', f, .8, 1], ['=', '', u, 1.5, 0], ['new values', 'C̃', g, 2.4, 0], ['× input', 'i', i, 3, 1], ['=', '', w, 3.7, 0], ['+', 'C', D, 4.6, 0]], X = [110, 330, 540, 830, 1050, 1260, 1500], names = ['C old', 'forget f', 'kept', 'C̃ new', 'input i', 'written', 'C now'], ink = [P.ink, P.rose, P.ink, P.ink, P.blue, P.ink, P.green];
  return { dur: 5.6, draw(t) {
    c.clearRect(0, 0, W, H); cols.forEach(([, , v, t0, isGate], q) => { const a = clamp((t - t0) / .5); if (!a) return; c.globalAlpha = a; k.text(names[q], X[q], 40, 32, ink[q], 'center', 750); if (q === 6) k.box(X[q] - 92, 62, 184, 530, 20, P.greenBg);
      v.forEach((x, j) => { const y = 78 + j * 104; if (isGate) { k.box(X[q] - 60, y, 120, 80, 10, '#fff7e6', '#e0b65e', 3); k.box(X[q] - 57, y + 77 - 74 * x, 114, 74 * x, 6, '#ffd76a'); k.text(x.toFixed(2), X[q], y + 52, 30, P.ink, 'center', 700); } else { k.box(X[q] - 70, y, 140, 80, 10, heat(x), P.ink, 3); k.text(minus(x), X[q], y + 52, 32, Math.abs(x) > .6 ? '#fff' : P.ink, 'center', 750); } });
      const sy = 78 + 2 * 104 + 56; if ([1, 4].includes(q)) k.text('×', X[q] - 108, sy, 52, P.muted, 'center', 700); if ([2, 5].includes(q)) k.text('=', X[q] - 106, sy, 52, P.muted, 'center', 700); if (q === 3) k.text('+', 690, sy, 64, P.ink, 'center', 750); if (q === 6) k.text('=', 1376, sy, 60, P.ink, 'center', 750); c.globalAlpha = 1; });
  } };
});

/* ---------- a one-unit LSTM with weights set by hand; the input is one-hot over “(”, “)”, other ---------- */
const WEIGHTS = {
  flag: { f: [0, -10, 0, 5], i: [10, 0, 0, -5], c: [3, 0, 0, 0], o: [0, 0, 0, 5] },
  count: { f: [0, 0, 0, 8], i: [10, 10, 0, -5], c: [3, -3, 0, 0], o: [0, 0, 0, 5] },
};
const TEXTS = ['say (a long story about a cat) and stop', 'f(x) + g(y, z) = h', '((a + b) * c) - d'];
demo('bracket', ({ el, ctx: c, W, H, P }) => {
  const k = kit(c, P); let w = 'flag', text = 0; buttons(el, 'w', v => w = v); buttons(el, 'text', v => text = +v);
  const run = () => { let C = 0; return [...TEXTS[text]].map(ch => { const j = ch === '(' ? 0 : ch === ')' ? 1 : 2, Q = WEIGHTS[w], z = n => Q[n][j] + Q[n][3], f = sig(z('f')), i = sig(z('i')), g = Math.tanh(z('c')), o = sig(z('o')); C = f * C + i * g; return { ch, f, i, g, C, h: o * Math.tanh(C) }; }); };
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const s = run(), n = s.length, m = Math.min(n - 1, Math.floor(t / 6.4 * n)), d = Math.min(74, (W - 230) / n), X = i => 200 + (i + .5) * d; let depth = 0; const inside = s.map(q => { if (q.ch === '(') depth++; const r = depth; if (q.ch === ')') depth--; return depth; });
    k.text('reading', 0, 66, 28, P.muted, 'left', 650); k.text('forget f', 0, 146, 30, P.rose, 'left', 750); k.text('input i', 0, 216, 30, P.blue, 'left', 750); k.text('C̃', 0, 286, 34, P.amber, 'left', 750); k.text('cell C', 0, 430, 34, P.green, 'left', 780); k.text('output h', 0, 560, 30, P.violet, 'left', 750);
    const top = 2.2, Y = v => 490 - v / top * 160; [0, 1, 2].forEach(v => { k.line([[200, Y(v)], [200 + n * d, Y(v)]], P.line, v ? 2 : 3); k.text(String(v), 188, Y(v) + 9, 24, P.muted, 'right'); });
    s.forEach((q, i) => { const on = i <= m, br = q.ch === '(' || q.ch === ')'; if (i === m && t < 7) k.box(X(i) - d / 2 + 1, 14, d - 2, 574, 8, '#f6f9f8', '#a9beb6', 2); k.text(q.ch, X(i), 68, 42, br ? P.rose : P.ink, 'center', br ? 800 : 500, P.mono); if (!on) return;
      const cellbox = (y, v, col) => { k.box(X(i) - d * .42, y, d * .84, 48, 6, '#eef4f2'); if (v > .01) k.box(X(i) - d * .42, y + 48 - 48 * v, d * .84, 48 * v, 6, col); }; cellbox(112, q.f, '#e9a9b3'); cellbox(182, q.i, '#7faee0'); if (Math.abs(q.g) > .5) k.text(q.g > 0 ? '+1' : '−1', X(i), 288, 28, P.amber, 'center', 780); else k.text('·', X(i), 286, 28, P.muted, 'center'); });
    const pts = [[200, Y(0)]]; s.slice(0, m + 1).forEach((q, i) => { const v = Y(clamp(q.C, 0, top)); pts.push([X(i) - d / 2, v], [X(i) + d / 2, v]); }); k.area([...pts, [pts.at(-1)[0], Y(0)]], 'rgba(8,125,102,.18)'); k.line(pts, P.green, 7);
    s.slice(0, m + 1).forEach((q, i) => k.box(X(i) - d * .42, 528, d * .84, 44, 6, heat(q.h), '#c3b3e0', 2)); const q = s[m]; k.text(`C = ${minus(q.C)}　h = ${minus(q.h)}`, 210 + n * d < W - 330 ? 230 + n * d : W, n * d < W - 560 ? 430 : 316, 30, P.green, n * d < W - 560 ? 'left' : 'right', 750);
    if (m === n - 1 && inside.some((v, i) => i <= m && (v > 0) !== (s[i].C > .5))) { const j = inside.findIndex((v, i) => (v > 0) !== (s[i].C > .5)); k.line([[X(j), 392], [X(j), 470]], P.rose, 5, [8, 8]); k.text('still inside, but C says no', X(j) + 14, 384, 28, P.rose, 'left', 750); }
  } };
});
