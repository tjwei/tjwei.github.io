/* Computed animations of the deck “Did Llama 4 cheat?”. Each demo('name', …) belongs to <canvas data-demo="name"> in index.html.
   Random numbers use a fixed seed, so every replay is the same. */
(() => {
  /* ---------- shared helpers ---------- */
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const part = (t, a, b) => ease((t - a) / (b - a));           // 0 → 1 between second a and second b
  const mix = (a, b, k) => a + (b - a) * k;
  const sum = a => a.reduce((s, x) => s + x, 0);
  const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = sum(e); return e.map(v => v / s); };
  const GL = { green: '#bfe0d3', blue: '#c6dcf3', amber: '#f3dba8', rose: '#f2c9cf', violet: '#dccff2' };   // light tints
  const pen = (ctx, P) => {
    const text = (s, x, y, size = 28, color = P.muted, align = 'center', weight = 500, font = P.sans) => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); };
    const line = (x1, y1, x2, y2, color = P.ink, w = 3, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    const dot = (x, y, r, color, edge, lw = 2) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (color) { ctx.fillStyle = color; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const box = (x, y, w, h, fill, edge, lw = 3, r = 8) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const path = (pts, color, w = 5) => { ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); };
    const arrow = (x1, y1, x2, y2, color = P.muted, w = 5) => { const a = Math.atan2(y2 - y1, x2 - x1), s = w * 2.8; if (Math.hypot(x2 - x1, y2 - y1) < s) return; line(x1, y1, x2 - Math.cos(a) * s * .6, y2 - Math.sin(a) * s * .6, color, w); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - s * Math.cos(a - .5), y2 - s * Math.sin(a - .5)); ctx.lineTo(x2 - s * Math.cos(a + .5), y2 - s * Math.sin(a + .5)); ctx.fill(); };
    const fade = (a, f) => { if (a <= 0) return; const g = ctx.globalAlpha; ctx.globalAlpha = g * Math.min(1, a); f(); ctx.globalAlpha = g; };
    return { text, line, dot, box, path, arrow, fade };
  };

  /* ---------- Arena: a rating estimated from votes, and the width of its 95% interval ---------- */
  demo('votes', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), K = 400 / Math.LN10, half = (n, p = .5) => 1.96 * K / Math.sqrt(n * p * (1 - p)), r = rng(17), base = 1350, truth = 1400, pWin = 1 / (1 + 10 ** ((base - truth) / 400)), N = 24000, pts = []; let w = 0;
    for (let n = 1; n <= N; n++) { w += r() < pWin; if (n >= 100 && (n < 1000 ? n % 20 === 0 : n % 100 === 0)) { const p = clamp(w / n, .02, .98); pts.push([n, base + K * Math.log(p / (1 - p)), half(n, p)]); } }
    const lx = n => Math.log10(n), X = n => 96 + (lx(n) - 2) / (lx(N) - 2) * 640, Y = v => 260 - (v - truth) * 2.6, X2 = n => 960 + (lx(n) - 3) / 1.6 * 690, Y2 = v => 430 - v * 17;
    const T = [['Gemini-2.5-Pro', 5858, 8.5], ['Llama-4-Maverick-Exp.', 2520, 12.5], ['ChatGPT-4o', 4899, 9], ['Grok-3', 12391, 6], ['GPT-4.5', 12312, 6], ['Gemini-2.0-Flash', 24298, 4], ['Gemini-2.0-Pro', 20289, 4], ['DeepSeek-V3', 3526, 10]];
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = Math.max(2, Math.round(pts.length * part(t, .3, 4.2))), v = pts.slice(0, k), e = v[k - 1];
      g.text('one simulated model, rated after n votes', 96, 32, 29, P.ink, 'left', 700); ctx.save(); ctx.beginPath(); ctx.rect(96, 50, 642, 400); ctx.clip();
      ctx.beginPath(); v.forEach(([n, m, h], i) => ctx[i ? 'lineTo' : 'moveTo'](X(n), Y(m + h))); [...v].reverse().forEach(([n, m, h]) => ctx.lineTo(X(n), Y(m - h))); ctx.fillStyle = GL.blue; ctx.fill(); g.line(96, Y(truth), 740, Y(truth), P.green, 4, [12, 10]); g.path(v.map(([n, m]) => [X(n), Y(m)]), P.blue, 5); ctx.restore();
      g.line(96, 450, 740, 450, P.ink, 3); g.line(96, 50, 96, 450, P.ink, 3); [100, 1000, 10000].forEach(n => { g.line(X(n), 450, X(n), 460, P.ink, 3); g.text(n.toLocaleString('en-US'), X(n), 492, 25); }); g.text('votes', 520, 492, 25, P.muted); [1350, 1400, 1450].forEach(q => g.text(q, 84, Y(q) + 9, 25, P.muted, 'right')); g.text('true rating', 730, Y(truth) + 62, 25, P.green, 'right', 650);
      g.box(420, 66, 312, 52, '#fff', '#c6dcf3', 3, 10); g.text(`${e[1].toFixed(0)} ± ${e[2].toFixed(0)}`, 576, 102, 32, P.blue, 'center', 750);
      const q = part(t, 4, 5.4); g.text('half width of the 95% interval', 960, 32, 29, P.ink, 'left', 700); g.line(960, 450, 1660, 450, P.ink, 3); g.line(960, 50, 960, 450, P.ink, 3); [5, 10, 15, 20].forEach(z => { g.text('±' + z, 948, Y2(z) + 9, 25, P.muted, 'right'); g.line(960, Y2(z), 1660, Y2(z), P.line, 2); }); [1000, 3000, 10000, 30000].forEach(n => { g.line(X2(n), 450, X2(n), 460, P.ink, 3); g.text(n.toLocaleString('en-US'), X2(n), 492, 25); });
      if (q > 0) { const c = []; for (let i = 0; i <= 80 * q; i++) { const n = 10 ** (3 + 1.6 * i / 80); if (half(n) < 22) c.push([X2(n), Y2(half(n))]); } if (c.length > 1) g.path(c, P.muted, 5); }
      T.forEach(([s, n, h], i) => g.fade(part(t, 5.2 + i * .12, 5.6 + i * .12), () => { const m = i === 1; g.dot(X2(n), Y2(h), m ? 12 : 9, m ? P.amber : P.blue, '#fff', 3); if (m) g.text(s, X2(n) + 20, Y2(h) - 14, 26, P.amber, 'left', 700); if (i === 5) g.text(s + '-Thinking', X2(n) + 14, Y2(h) + 40, 26, P.blue, 'right', 650); if (i === 0) g.text(s, X2(n) + 18, Y2(h) - 12, 26, P.blue, 'left', 650); }));
      g.text('1.96 · (400 / ln 10) / √(n / 4)', 1660, 96, 27, P.muted, 'right', 600);
    } };
  });

  /* ---------- style control: the same battles fitted twice, without and with a style term (Bradley-Terry, gradient ascent) ---------- */
  demo('style', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(9), names = ['A', 'B', 'C', 'D', 'E'], q = [.46, .24, .0, -.28, -.62], st = [-.5, 1.3, -.5, .8, -.6], beta = .42, n = 5, B = [], sg = x => 1 / (1 + Math.exp(-x));
    for (let i = 0; i < 9000; i++) { const a = Math.floor(r() * n); let b = Math.floor(r() * (n - 1)); if (b >= a) b++; const s = st[a] - st[b] + .9 * gauss(r); B.push([a, b, s, r() < sg(q[a] - q[b] + beta * s) ? 1 : 0]); }
    const fit = ctl => { let th = Array(n).fill(0), be = 0; const hist = []; for (let k = 0; k < 45; k++) { hist.push([[...th], be]); const d = Array(n).fill(0); let db = 0; B.forEach(([a, b, s, y]) => { const e = y - sg(th[a] - th[b] + be * s); d[a] += e; d[b] -= e; db += e * s; }); th = th.map((v, i) => v + 8 * d[i] / B.length); if (ctl) be += 1.2 * db / B.length; } return hist; };
    const raw = fit(false), ctl = fit(true), K = 400 / Math.LN10, Y = v => 310 - v * K * 1.22, col = ['green', 'amber', 'blue', 'violet', 'rose'], cx = [330, 840, 1350];
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const a = raw[Math.round(44 * part(t, .4, 2.6))], b = ctl[Math.round(44 * part(t, 2.8, 5.2))], sets = [a[0], b[0], q];
      [['Arena score', 'win or lose only'], ['with style control', 'one extra term for style'], ['true quality', 'chosen for this toy']].forEach(([s, u], i) => g.fade(i === 0 ? 1 : i === 1 ? part(t, 2.4, 2.9) : part(t, 5, 5.6), () => { g.text(s, cx[i], 34, 32, i === 1 ? P.green : P.ink, 'center', 750); g.text(u, cx[i], 68, 26, P.muted); g.line(cx[i], 92, cx[i], 510, P.line, 4); const o = names.map((_, j) => j).sort((x, y) => sets[i][y] - sets[i][x]); names.forEach((s, j) => { const y = Y(sets[i][j]); g.dot(cx[i], y, 24, P[col[j]], '#fff', 4); g.text(s, cx[i], y + 9, 26, '#fff', 'center', 750); g.text('#' + (o.indexOf(j) + 1), cx[i] + 40, y + 9, 27, P[col[j]], 'left', 750); if (!i) g.text(st[j] > 0 ? 'more styled' : 'plain', cx[0] - 44, y + 9, 26, P[col[j]], 'right', 600); }); }));
      [0, 1].forEach(i => g.fade(i ? part(t, 5, 5.6) : part(t, 2.4, 2.9), () => names.forEach((_, j) => g.line(cx[i] + 100, Y(sets[i][j]), cx[i + 1] - 34, Y(sets[i + 1][j]), GL[col[j]], 6))));
    } };
  });

  /* ---------- multiple choice: the same model outputs, scored by two answer patterns ---------- */
  demo('parse', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), Q = [['Answer: B', 'B'], ['The best answer is C', 'C'], ['Answer: A', 'A'], ['The best answer is D', 'D'], ['The best answer is B', 'A'], ['Answer: D', 'D']], R = [/^Answer: ([A-D])$/, /^(?:Answer:|The best answer is) ([A-D])$/], res = Q.map(([s, k]) => R.map(p => { const m = s.match(p); return [m ? m[1] : null, m && m[1] === k]; })), one = .75, X = [1010, 1430];
    return { dur: .5 + one * Q.length + .6, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = clamp(Math.floor((t - .5) / one) + 1, 0, Q.length);
      g.text('model output', 40, 34, 28, P.muted, 'left', 650); g.text('key', 640, 34, 28, P.muted, 'center', 650); g.text('first pattern', X[0], 34, 28, P.rose, 'center', 750); g.text('second pattern', X[1], 34, 28, P.green, 'center', 750);
      Q.forEach(([s, key], i) => { const y = 56 + i * 66, on = i < k; g.box(30, y, 540, 54, on ? P.gray : '#fff', on && i === k - 1 && k < Q.length ? P.ink : '#dbe8e2', 3, 10); g.text(s, 54, y + 37, 28, P.ink, 'left', 500, P.mono); g.text(key, 640, y + 38, 30, P.ink, 'center', 700, P.mono); if (on) res[i].forEach(([a, ok], j) => { g.box(X[j] - 150, y, 300, 54, ok ? P.greenBg : P.roseBg, ok ? '#8ccbb6' : '#e3a0aa', 3, 10); g.text(a ? `${a}  ${ok ? 'correct' : 'wrong'}` : 'no answer found', X[j], y + 37, 27, ok ? P.green : P.rose, 'center', 650); }); });
      [0, 1].forEach(j => { const c = res.slice(0, k).filter(q => q[j][1]).length; g.text(`${c} / ${Q.length}`, X[j], 512, 46, j ? P.green : P.rose, 'center', 780); }); g.text('score', 640, 508, 32, P.ink, 'center', 700);
    } };
  });
})();
