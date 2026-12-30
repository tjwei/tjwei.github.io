/* Animations of this deck. Each demo('name') belongs to a <canvas data-demo="name"> in index.html.
   Everything is computed here with fixed seeds, so every replay is the same. The two trained models come from weights.js. */
(() => {
  /* ---------- small helpers ---------- */
  const TAU = Math.PI * 2, INK = '#142b28', clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, seg = (t, a, b) => ease((t - a) / (b - a)), range = n => Array.from({ length: n }, (_, i) => i);
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r()), sigm = z => 1 / (1 + Math.exp(-z));
  const text = (c, s, x, y, size = 26, color = INK, o = {}) => { c.font = `${o.i ? 'italic ' : ''}${o.w || 500} ${size}px ${o.f || (o.mono ? '"JetBrains Mono",monospace' : o.i ? 'KaTeX_Math,Georgia,serif' : '"Inter","Noto Sans TC",sans-serif')}`; c.fillStyle = color; c.textAlign = o.a || 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); };
  const line = (c, pts, color, w = 3, dash = []) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = color; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.setLineDash(dash); c.stroke(); c.setLineDash([]); };
  const area = (c, pts, y0, color) => { if (pts.length < 2) return; c.beginPath(); c.moveTo(pts[0][0], y0); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(pts[pts.length - 1][0], y0); c.closePath(); c.fillStyle = color; c.fill(); };
  const disk = (c, x, y, r, fill, stroke, w = 4) => { c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } };
  const box = (c, x, y, w, h, r, fill, stroke, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const arrow = (c, a, b, color, w = 4, h = 13) => { const t = Math.atan2(b[1] - a[1], b[0] - a[0]); line(c, [a, [b[0] - Math.cos(t) * h * .8, b[1] - Math.sin(t) * h * .8]], color, w); c.beginPath(); c.moveTo(b[0], b[1]); for (const k of [2.7, -2.7]) c.lineTo(b[0] + h * 1.25 * Math.cos(t + k), b[1] + h * 1.25 * Math.sin(t + k)); c.closePath(); c.fillStyle = color; c.fill(); };
  const redblue = v => { const k = clamp(Math.abs(v)); return v >= 0 ? `rgb(${mix(255, 8, k)},${mix(255, 125, k)},${mix(255, 102, k)})` : `rgb(${mix(255, 179, k)},${mix(255, 54, k)},${mix(255, 74, k)})`; };   // green +, rose −

  /* ========== AR(p) ========== */
  const arSeries = (phi, n, seed, burn = 200) => { const g = gauss(rng(seed)), x = Array(phi.length).fill(0); for (let t = 0; t < n + burn; t++) x.push(phi.reduce((s, p, i) => s + p * x[x.length - 1 - i], 0) + g()); return x.slice(-n); };

  /* the five processes of the slide, all driven by the same white noise */
  demo('arfive', ({ ctx: c, W, H, P }) => {
    const N = 230, rows = [[[], 'AR(0)', 'white noise', P.rose], [[.3], 'AR(1)', 'φ = 0.3', P.amber], [[.9], 'AR(1)', 'φ = 0.9', P.green], [[.3, .3], 'AR(2)', 'φ₁ = 0.3, φ₂ = 0.3', P.blue], [[.9, -.8], 'AR(2)', 'φ₁ = 0.9, φ₂ = −0.8', P.violet]].map(r => [...r, arSeries(r[0], N, 21)]);
    const X0 = 150, X1 = W - 330, h = H / 5;
    return { dur: 6, draw(t) {
      c.clearRect(0, 0, W, H); const m = clamp(t / 5.6) * (N - 1);
      rows.forEach(([, name, par, col, x], j) => { const y0 = (j + .5) * h, X = i => mix(X0, X1, i / (N - 1)), Y = v => y0 - v * h * .088;
        box(c, X0, j * h + 5, X1 - X0, h - 10, 8, P.gray); line(c, [[X0, y0], [X1, y0]], P.line, 2);
        const pts = x.slice(0, Math.floor(m) + 1).map((v, i) => [X(i), Y(v)]); c.globalAlpha = .3; area(c, pts, y0, col); c.globalAlpha = 1; line(c, pts, col, 3);
        text(c, name, 0, y0 + 11, 34, col, { w: 700 }); text(c, par, X1 + 26, y0 + 10, 29, P.ink, { w: 600 }); });
    } };
  });

  /* AR(2) to play with: drag the dot inside the triangle of stationary processes */
  demo('arplay', ({ el, ctx: c, W, H, P }) => {
    const N = 170, burn = 200, g = gauss(rng(8)), e = range(N + burn).map(g), cx = 270, cy = 268, sx = 118, sy = 205, px = (a, b) => [cx + a * sx, cy - b * sy];
    const run = (a, b) => { let p = 0, q = 0; const x = e.map(v => { const n = a * p + b * q + v; q = p; p = n; return n; }).slice(burn); return x; };
    const keys = [[0, 0], [.9, 0], [.3, .3], [-.8, 0], [-.5, -.8], [.9, -.8], [1.6, -.93]]; let user = null, down = false;
    const inside = (a, b) => { b = clamp(b, -.97, .97); const m = .98 * (1 - b); return [clamp(a, -m, m), b]; };
    const at = t => { const u = clamp((t - .6) / 10.8) * (keys.length - 1), i = Math.min(keys.length - 2, Math.floor(u)), k = ease((u - i - .35) / .65); return [mix(keys[i][0], keys[i + 1][0], k), mix(keys[i][1], keys[i + 1][1], k)]; };
    const paint = t => {
      const [a, b] = user || at(t), x = run(a, b); c.clearRect(0, 0, W, H);
      c.beginPath(); [[-2, -1], [2, -1], [0, 1]].forEach((p, i) => i ? c.lineTo(...px(...p)) : c.moveTo(...px(...p))); c.closePath(); c.fillStyle = P.greenBg; c.fill();
      c.beginPath(); c.moveTo(...px(-2, -1)); range(41).forEach(i => { const q = -2 + i / 10; c.lineTo(...px(q, -q * q / 4)); }); c.closePath(); c.fillStyle = '#dccff2'; c.fill();   // complex roots
      line(c, [px(-2, -1), px(2, -1), px(0, 1), px(-2, -1)], P.green, 4); line(c, [px(-2.1, 0), px(2.1, 0)], P.muted, 2, [6, 6]); line(c, [px(0, -1.08), px(0, 1.1)], P.muted, 2, [6, 6]);
      text(c, 'φ₁', cx + 2.02 * sx, cy - 14, 30, P.ink, { a: 'right', w: 650 }); text(c, 'φ₂', cx + 14, 44, 30, P.ink, { w: 650 }); text(c, 'swings', cx, cy + 162, 26, P.violet, { a: 'center', w: 650 }); text(c, 'zigzags', cx - 84, 156, 26, P.green, { a: 'right', w: 650 }); text(c, 'drifts', cx + 84, 156, 26, P.green, { w: 650 });
      const q = px(a, b); disk(c, q[0], q[1], 19, P.rose, '#fff', 5); text(c, `φ₁ = ${a.toFixed(2)}　φ₂ = ${b.toFixed(2)}`.replace(/-/g, '−'), cx, H - 74, 34, P.ink, { a: 'center', w: 700 }); text(c, 'drag the dot, it stays inside', cx, H - 28, 27, P.rose, { a: 'center', w: 600 });
      const X0 = 610, X1 = W - 10, sd = Math.sqrt(x.reduce((s, v) => s + v * v, 0) / N), k = Math.min(30, 118 / (Math.max(...x.map(Math.abs)) || 1)), y0 = 190;
      box(c, X0, 50, X1 - X0, 280, 10, P.gray); line(c, [[X0, y0], [X1, y0]], P.line, 2); text(c, 'the process', X0, 34, 28, P.muted, { w: 600 }); text(c, `spread ${sd.toFixed(1)} × noise`, X1, 34, 26, P.muted, { a: 'right' });
      const pts = x.map((v, i) => [mix(X0 + 8, X1 - 8, i / (N - 1)), y0 - v * k]); c.globalAlpha = .25; area(c, pts, y0, P.blue); c.globalAlpha = 1; line(c, pts, P.blue, 3.5);
      const rho = [1, a / (1 - b)]; for (let i = 2; i <= 24; i++) rho.push(a * rho[i - 1] + b * rho[i - 2]);   // Yule-Walker recursion
      const Y = 500, bw = (X1 - X0) / 25; text(c, 'correlation with k steps earlier', X0, 392, 28, P.muted, { w: 600 }); line(c, [[X0, Y], [X1, Y]], '#a9beb6', 2);
      rho.forEach((v, i) => { c.fillStyle = v >= 0 ? P.green : P.rose; c.fillRect(X0 + i * bw + 9, Math.min(Y, Y - v * 82), bw - 18, Math.max(2, Math.abs(v) * 82)); if (i % 4 === 0) text(c, i, X0 + i * bw + bw / 2, H - 20, 24, P.muted, { a: 'center' }); });
    };
    const D = 13, pos = ev => { const r = el.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; };
    const grab = ev => { const [x, y] = pos(ev); user = inside((x - cx) / sx, (cy - y) / sy); paint(D); };
    let mine = false;
    el.addEventListener('pointerdown', ev => { mine = pos(ev)[0] < 560; if (mine) { down = true; el.setPointerCapture?.(ev.pointerId); grab(ev); } });
    el.addEventListener('pointermove', ev => { if (down) grab(ev); }); ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, () => { down = false; }));
    el.addEventListener('click', ev => { if (mine) { ev.stopImmediatePropagation(); mine = false; } });   // a click in the triangle moves the dot, a click elsewhere replays
    ['touchstart', 'touchend'].forEach(n => el.addEventListener(n, ev => { if (mine || down) ev.stopPropagation(); }, { passive: true }));
    return { dur: D, reset() { user = null; }, draw: paint };
  });

  /* an autoregression fitted to the airline passengers, one month predicted from the months before */
  const AIR = [112, 118, 132, 129, 121, 135, 148, 148, 136, 119, 104, 118, 115, 126, 141, 135, 125, 149, 170, 170, 158, 133, 114, 140, 145, 150, 178, 163, 172, 178, 199, 199, 184, 162, 146, 166, 171, 180, 193, 181, 183, 218, 230, 242, 209, 191, 172, 194, 196, 196, 236, 235, 229, 243, 264, 272, 237, 211, 180, 201, 204, 188, 235, 227, 234, 264, 302, 293, 259, 229, 203, 229, 242, 233, 267, 269, 270, 315, 364, 347, 312, 274, 237, 278, 284, 277, 317, 313, 318, 374, 413, 405, 355, 306, 271, 306, 315, 301, 356, 348, 355, 422, 465, 467, 404, 347, 305, 336, 340, 318, 362, 348, 363, 435, 491, 505, 404, 359, 310, 337, 360, 342, 406, 396, 420, 472, 548, 559, 463, 407, 362, 405, 417, 391, 419, 461, 472, 535, 622, 606, 508, 461, 390, 432];
  const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = i + 1; r < n; r++) { const f = M[r][i] / M[i][i]; for (let k = i; k <= n; k++) M[r][k] -= f * M[i][k]; } } const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) x[i] = (M[i][n] - M[i].slice(i + 1, n).reduce((s, v, k) => s + v * x[i + 1 + k], 0)) / M[i][i]; return x; };
  const fitAR = (y, p) => {   // least squares on y_t = c + Σ φ_i y_{t−i}
    const m = y.reduce((a, b) => a + b) / y.length, z = y.map(v => v - m), R = [], T = []; for (let t = p; t < z.length; t++) { R.push([1, ...range(p).map(i => z[t - 1 - i])]); T.push(z[t]); }
    const n = p + 1, w = solve(range(n).map(i => range(n).map(j => R.reduce((s, r) => s + r[i] * r[j], 0))), range(n).map(i => R.reduce((s, r, k) => s + r[i] * T[k], 0)));
    const res = R.map((r, k) => T[k] - r.reduce((s, v, i) => s + v * w[i], 0)), sd = Math.sqrt(res.reduce((s, v) => s + v * v, 0) / (res.length - n));
    const roll = (h, noise) => { const s = [...z]; for (let i = 0; i < h; i++) s.push(w[0] + range(p).reduce((a, k) => a + w[k + 1] * s[s.length - 1 - k], 0) + (noise ? sd * noise() : 0)); return s.slice(z.length).map(v => v + m); };
    return { sd, roll };
  };
  demo('airline', ({ ctx: c, W, H, P }) => {
    const T = 108, F = 36, y = AIR.slice(0, T).map(Math.log), M = [1, 13].map(p => ({ p, m: fitAR(y, p) })), g = gauss(rng(3)); M.forEach(o => { o.f = o.m.roll(F).map(Math.exp); o.err = o.f.reduce((s, v, i) => s + Math.abs(v - AIR[T + i]) / AIR[T + i], 0) / F; });
    const S = range(400).map(() => M[1].m.roll(F, g).map(Math.exp)), band = range(F).map(i => { const v = S.map(s => s[i]).sort((a, b) => a - b); return [v[20], v[379]]; });
    const X = i => 80 + i / 143 * (W - 420), Y = v => H - 56 - (v - 60) / 660 * (H - 90);
    return { dur: 8.5, draw(t) {
      c.clearRect(0, 0, W, H); [100, 200, 300, 400, 500, 600, 700].forEach(v => { line(c, [[80, Y(v)], [X(143), Y(v)]], P.line, 2); text(c, v, 66, Y(v) + 9, 25, P.muted, { a: 'right' }); }); range(12).forEach(k => k % 2 || text(c, 1949 + k, X(k * 12), H - 14, 25, P.muted, { a: 'center' }));
      const h = Math.floor(clamp(t / 1.8) * (T - 1)) + 1; line(c, range(h).map(i => [X(i), Y(AIR[i])]), P.ink, 4);
      const n1 = Math.floor(clamp((t - 2) / 1.6) * F), n2 = Math.floor(clamp((t - 4) / 3.4) * F), end = seg(t, 7.5, 8.1), last = [X(T - 1), Y(AIR[T - 1])];
      if (n2) { c.beginPath(); c.moveTo(...last); range(n2).forEach(i => c.lineTo(X(T + i), Y(band[i][1]))); range(n2).reverse().forEach(i => c.lineTo(X(T + i), Y(band[i][0]))); c.closePath(); c.fillStyle = '#c6dcf3'; c.fill(); }
      if (end) { c.globalAlpha = end; line(c, range(F + 1).map(i => [X(T - 1 + i), Y(AIR[T - 1 + i])]), P.ink, 3, [3, 8]); c.globalAlpha = 1; }
      if (n1) line(c, [last, ...range(n1).map(i => [X(T + i), Y(M[0].f[i])])], '#d98200', 5); if (n2) line(c, [last, ...range(n2).map(i => [X(T + i), Y(M[1].f[i])])], P.blue, 5);
      line(c, [[X(T - .5), 20], [X(T - .5), H - 56]], P.muted, 2, [8, 8]);
      const L = W - 300; text(c, '1,000s of passengers', 80, 24, 25, P.muted); line(c, [[L, 70], [L + 50, 70]], P.ink, 4); text(c, 'observed', L + 66, 79, 28, P.ink, { w: 600 });
      [[M[0], '#d98200', P.amber, 150, 3.5], [M[1], P.blue, P.blue, 290, 7.4]].forEach(([o, col, tc, yy, t0]) => { const k = seg(t, t0 - 1.4, t0 - .8); c.globalAlpha = k; line(c, [[L, yy], [L + 50, yy]], col, 5); text(c, `AR(${o.p})`, L + 66, yy + 10, 32, tc, { w: 700 }); c.globalAlpha = seg(t, 7.5, 8.1); text(c, `off by ${(o.err * 100).toFixed(1)}%`, L + 66, yy + 50, 28, P.ink); c.globalAlpha = 1; });
      c.globalAlpha = seg(t, 6, 6.6); box(c, L, 372, 50, 34, 6, '#c6dcf3'); text(c, '90% of 400', L + 66, 388, 26, P.muted); text(c, 'sampled futures', L + 66, 420, 26, P.muted); c.globalAlpha = 1;
    } };
  });

  /* ========== FVSBN and NADE, trained in advance on 14 × 14 threes ========== */
  const Z = window.AR_WEIGHTS, S = 14, D = 196, i8 = s => Int8Array.from(atob(s), ch => ch.charCodeAt(0)), u8 = s => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
  const fv = (() => { const w = i8(Z.fvsbn.w), k = Z.fvsbn.scale, b = Z.fvsbn.b, W = (i, j) => w[i * (i - 1) / 2 + j] * k; return { W, p: (x, i) => { let s = b[i]; for (let j = 0; j < i; j++) if (x[j]) s += W(i, j); return sigm(s); } }; })();
  const nd = (() => { const { H, su, sv, c, b } = Z.nade, U = i8(Z.nade.U), V = i8(Z.nade.V); return { H, c, col: i => range(H).map(h => U[i * H + h] * su), out: (a, i) => { let s = b[i]; for (let h = 0; h < H; h++) s += sigm(a[h]) * V[i * H + h] * sv; return sigm(s); } }; })();
  const probs = { mean: x => Z.mean, fvsbn: x => range(D).map(i => fv.p(x, i)), nade: x => { const a = [...nd.c]; return range(D).map(i => { const p = nd.out(a, i); if (x[i]) nd.col(i).forEach((v, h) => a[h] += v); return p; }); } };
  const sample = (kind, seed) => { const r = rng(seed), x = [], ps = [], a = [...nd.c]; for (let i = 0; i < D; i++) { const p = kind === 'mean' ? Z.mean[i] : kind === 'fvsbn' ? fv.p(x, i) : nd.out(a, i), v = r() < p ? 1 : 0; if (v && kind === 'nade') nd.col(i).forEach((w, h) => a[h] += w); x.push(v); ps.push(p); } return { x, ps }; };
  const data = (() => { const b = u8(Z.data), n = b.length / 25; return range(n).map(k => range(D).map(i => b[k * 25 + (i >> 3)] >> 7 - (i & 7) & 1)); })();
  const pic = (c, x, X, Y, s, n = D, grid = '#e6efeb') => { for (let i = 0; i < D; i++) { const a = X + i % S * s, b = Y + Math.floor(i / S) * s; c.fillStyle = i < n ? (x[i] ? INK : '#fff') : '#eef4f2'; c.fillRect(a, b, s, s); if (grid) { c.strokeStyle = grid; c.lineWidth = 1; c.strokeRect(a, b, s, s); } } c.strokeStyle = '#a9beb6'; c.lineWidth = 3; c.strokeRect(X, Y, S * s, S * s); };

  demo('fvsbn', ({ ctx: c, W, H, P }) => {
    const { x, ps } = sample('fvsbn', 12), more = [31, 14, 9, 4, 27, 6].map(k => sample('fvsbn', k).x), s = 36, Y = 56, X2 = 580, X3 = 1150, FOCUS = 104;
    const when = i => i < 60 ? i * .02 : i < 68 ? 1.2 + (i - 60) * .5 : i < 100 ? 5.2 + (i - 68) * .05 : i < 106 ? 6.8 + (i - 100) * .5 : 9.8 + (i - 106) * .025, dur = when(D) + .8;   // slow down twice so that single coins can be seen
    return { dur, draw(t) {
      c.clearRect(0, 0, W, H); let i = 0; while (i < D && when(i + 1) <= t) i++; const done = i >= D, k = done ? FOCUS : i, p = ps[k], cell = (X, j) => [X + j % S * s, Y + Math.floor(j / S) * s];
      text(c, done ? 'the sample' : 'the picture so far', 0, 38, 28, P.ink, { w: 700 }); pic(c, x, 0, Y, s, done ? D : i); const q = cell(0, k); box(c, q[0], q[1], s, s, 0, null, P.rose, 6);
      text(c, `weights of pixel ${k + 1}`, X2, 38, 28, P.ink, { w: 700 });
      for (let j = 0; j < D; j++) { const [a, b] = cell(X2, j); c.fillStyle = j < k ? redblue(fv.W(k, j) / 1.1) : '#eef4f2'; c.fillRect(a, b, s, s); if (j < k && x[j]) disk(c, a + s / 2, b + s / 2, 6, P.ink); } c.strokeStyle = '#a9beb6'; c.lineWidth = 3; c.strokeRect(X2, Y, S * s, S * s); const r = cell(X2, k); box(c, r[0], r[1], s, s, 0, '#fff', P.rose, 6);
      text(c, 'green: ink here makes ink more likely', X2, Y + S * s + 38, 25, P.green, { w: 600 }); text(c, 'dot: this pixel is ink', X3, Y + S * s + 38, 25, P.muted);
      text(c, `p(ink | pixels before)`, X3, 38, 28, P.ink, { w: 700 }); box(c, X3, 62, 420, 46, 8, P.gray, '#a9beb6'); if (p > .012) box(c, X3, 62, 420 * p, 46, 8, P.green); text(c, p.toFixed(2), X3, 156, 44, P.green, { w: 750 }); text(c, `flip a coin: ${x[k] ? 'ink' : 'blank'}`, X3 + 120, 154, 30, x[k] ? P.ink : P.muted, { w: 650 });
      const m = 9.6; text(c, 'more samples', X3, 236, 28, P.ink, { w: 700 }); more.forEach((z, j) => pic(c, z, X3 + j % 3 * 146, 254 + Math.floor(j / 3) * 146, m, done ? D : 0, null));
    } };
  });

  /* NADE: the hidden sums are never recomputed, each pixel only adds one column of W */
  demo('nade', ({ ctx: c, W, H, P }) => {
    const { x, ps } = sample('nade', 19), A = [[...nd.c]]; x.forEach((v, i) => A.push(A[i].map((a, h) => a + (v ? nd.col(i)[h] : 0)))); const inks = range(D).filter(i => x[i]);
    const slow = inks.slice(8, 13), t0 = 1.1, when = []; let T = 0; range(D).forEach(i => { when.push(T); T += slow.includes(i) ? 1.15 : .022; }); when.push(T); const dur = T + 1, FOCUS = slow[4], K = nd.H, cw = 60, ch = 34;
    const strip = (v, X, Y, f) => { v.forEach((a, h) => { c.fillStyle = f(a); c.fillRect(X + h % 6 * cw * .72, Y + Math.floor(h / 6) * ch, cw * .72 - 2, ch - 2); }); c.strokeStyle = '#a9beb6'; c.lineWidth = 3; c.strokeRect(X - 2, Y - 2, 6 * cw * .72 + 2, 8 * ch + 2); };
    return { dur, draw(t) {
      c.clearRect(0, 0, W, H); let i = 0; while (i < D && when[i + 1] <= t) i++; const done = i >= D, k = done ? FOCUS : i, u = done ? 1 : ease((t - when[i]) / (when[i + 1] - when[i]) * 1.5), s = 30, Y = 60;
      text(c, `pixel ${k + 1}`, 0, 40, 28, P.rose, { w: 700 }); pic(c, x, 0, Y, s, done ? D : i + 1); box(c, k % S * s, Y + Math.floor(k / S) * s, s, s, 0, null, P.rose, 6);
      const now = A[k].map((a, h) => a + (A[k + 1][h] - a) * u), f = v => redblue(v / 5), X1 = 520, X2 = 870, X3 = 1220, YY = 96;
      [['old sums a', X1], ['+ column of W', X2], ['new sums a', X3]].forEach(([l, X]) => text(c, l, X, 72, 28, P.ink, { w: 700 })); strip(A[k], X1, YY, f); c.globalAlpha = x[k] ? 1 : .15; strip(nd.col(k), X2, YY, v => redblue(v / 1.6)); c.globalAlpha = 1; strip(now, X3, YY, f);
      text(c, '+', 822, YY + 152, 54, P.muted, { a: 'center', w: 600 }); text(c, '=', 1172, YY + 152, 54, P.muted, { a: 'center', w: 600 });
      const n = done ? D : i + 1, a1 = n * K, a2 = K * n * (n - 1) / 2, B = 1000, top = K * D * (D - 1) / 2, Yb = 470;
      text(c, 'Additions so far for the hidden layers', 520, Yb - 34, 28, P.ink, { w: 700 }); [['add one column', a1, P.green], ['start again', a2, P.rose]].forEach(([l, v, col], j) => { const y = Yb + j * 58; text(c, l, 520, y + 31, 27, col, { w: 650 }); const w = Math.max(4, v / top * 560); box(c, 750, y, w, 42, 6, col); text(c, v.toLocaleString('en-US'), 750 + w + 16, y + 31, 27, P.ink, { w: 650 }); });
    } };
  });

  demo('compare', ({ ctx: c, W, H, P }) => {
    const nll = k => data.reduce((s, x) => { const p = probs[k](x); return s - x.reduce((a, v, i) => a + Math.log(clamp(v ? p[i] : 1 - p[i], 1e-6, 1)), 0); }, 0) / data.length;
    const M = [['mean', 'Every pixel on its own', D, P.rose], ['fvsbn', 'FVSBN', D * (D - 1) / 2 + D, P.green], ['nade', 'NADE, 48 hidden units', 2 * D * nd.H + nd.H + D, P.blue]].map(([k, l, n, col], j) => ({ l, n, col, e: nll(k), s: range(8).map(i => sample(k, 40 + i + 10 * j).x) })), w = 480, g = (W - 3 * w) / 2;
    return { dur: 5.5, draw(t) {
      c.clearRect(0, 0, W, H); const n = clamp((t - .2) / 3.4) * D; M.forEach((m, j) => { const X = j * (w + g); text(c, m.l, X, 34, 32, m.col, { w: 700 }); m.s.forEach((x, i) => pic(c, x, X + i % 4 * 122, 58 + Math.floor(i / 4) * 124, 8.1, n, null));
        const k = seg(t, 3.7, 5); text(c, 'nats per held-out picture', X, 368, 26, P.muted); box(c, X, 384, w, 46, 8, P.gray); box(c, X, 384, Math.max(9, w * m.e / 55 * k), 46, 8, m.col); if (k > .4) text(c, m.e.toFixed(1), X + 16, 418, 32, '#fff', { w: 700 }); text(c, `${m.n.toLocaleString('en-US')} numbers to learn`, X, 480, 28, P.ink, { w: 600 }); });
    } };
  });

  /* ========== ImageGPT: a picture becomes a sequence of palette numbers ========== */
  const duck = (() => { const n = 20, f = (u, v) => {   // u to the right, v down, 0 to 1
      const el = (a, b, p, q) => ((u - a) / p) ** 2 + ((v - b) / q) ** 2 < 1; if (el(.62, .33, .035, .035)) return [20, 43, 40]; if (u > .7 && u < .86 && v > .34 && v < .42) return [217, 120, 0]; if (el(.6, .34, .16, .15)) return [245, 200, 66]; if (el(.4, .58, .06, .06)) return [222, 170, 40]; if (el(.44, .6, .3, .17)) return [245, 200, 66];
      if (v > .68) return Math.sin(u * 20 + v * 60) > .55 ? [150, 200, 235] : [70, 140, 205]; if (el(.12, .14, .1, .1)) return [255, 236, 170]; return [mix(176, 224, v), mix(212, 238, v), mix(240, 246, v)]; };
    return { n, px: range(n * n).map(i => f((i % n + .5) / n, (Math.floor(i / n) + .5) / n)) }; })();
  demo('palette', ({ ctx: c, W, H, P }) => {
    const { n, px } = duck, K = 8, r = rng(4), d = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0); let C = [px[0]]; while (C.length < K) { const e = px.map(p => Math.min(...C.map(q => d(p, q)))); C.push(px[e.indexOf(Math.max(...e))]); }
    let id; for (let it = 0; it < 12; it++) { id = px.map(p => { let b = 0; C.forEach((q, j) => { if (d(p, q) < d(p, C[b])) b = j; }); return b; }); C = C.map((q, j) => { const m = px.filter((_, i) => id[i] === j); return m.length ? q.map((_, a) => m.reduce((s, p) => s + p[a], 0) / m.length) : q; }); }
    const rgb = q => `rgb(${q.map(Math.round)})`, s = 21, L = C.map(q => q[0] * .3 + q[1] * .59 + q[2] * .11), cw = 60, cols = 26, row0 = 8 * n;
    const show = 2 * cols;
    return { dur: 8, draw(t) {
      c.clearRect(0, 0, W, H); const m = Math.floor(clamp((t - .8) / 6.4) * (row0 + n)), X2 = 1100, Y = 50; text(c, 'picture', 0, 34, 28, P.ink, { w: 700 }); text(c, `nearest of ${K} palette colors`, X2, 34, 28, P.ink, { w: 700 });
      px.forEach((p, i) => { c.fillStyle = rgb(p); c.fillRect(i % n * s, Y + Math.floor(i / n) * s, s + .5, s + .5); }); id.forEach((k, i) => { c.fillStyle = rgb(C[k]); c.fillRect(X2 + i % n * s, Y + Math.floor(i / n) * s, s + .5, s + .5); });
      text(c, 'palette from k-means', 540, 74, 28, P.ink, { w: 700 }); C.forEach((q, k) => { const x = 540 + k % 4 * 112, y = 96 + Math.floor(k / 4) * 92; box(c, x, y, 100, 78, 10, rgb(q), '#a9beb6'); text(c, k + 1, x + 50, y + 51, 34, L[k] > 140 ? INK : '#fff', { a: 'center', w: 700 }); });
      text(c, 'read row by row,', 540, 340, 30, P.muted); text(c, 'each pixel is one token', 540, 380, 30, P.muted); arrow(c, [440, 440], [1080, 440], P.muted, 4);
      if (m > 0) { const i = Math.min(m, n * n) - 1; box(c, X2 + i % n * s, Y + Math.floor(i / n) * s, s, s, 0, null, P.rose, 5); }
      const from = Math.max(0, m - show + 1); for (let j = from; j < Math.min(m, from + show); j++) { const x = (j - from) % cols * cw, y = 496 + Math.floor((j - from) / cols) * 64; box(c, x, y, cw - 5, 56, 6, rgb(C[id[j]]), '#a9beb6', 2); text(c, id[j] + 1, x + 27, y + 38, 27, L[id[j]] > 140 ? INK : '#fff', { a: 'center', w: 700 }); }
      const q = m - from; box(c, q % cols * cw, 496 + Math.floor(q / cols) * 64, cw - 5, 56, 6, '#fff', P.rose, 4); text(c, '?', q % cols * cw + 27, 496 + Math.floor(q / cols) * 64 + 39, 30, P.rose, { a: 'center', w: 750 });
    } };
  });

  /* ========== WaveNet ========== */
  const stack = dil => ({ ctx: c, W, H, P }) => {
    const n = 16, R = 5, X = i => 30 + i * (W - 330) / 15, Y = l => H - 84 - l * (H - 124) / 4, names = dil[1] > 1 ? ['Input', ...dil.map((d, i) => [i < 3 ? 'Hidden layer' : 'Output', `dilation ${d}`])] : ['Input', ...range(3).map(() => 'Hidden layer'), 'Output'];
    const tree = k => { const L = [new Set([k])], E = []; for (let l = 4; l >= 1; l--) { const next = new Set(), d = dil[l - 1]; L[4 - l].forEach(i => [i, i - d].forEach(j => { if (j >= 0) { E.push([l, i, j]); next.add(j); } })); L.push(next); } return { on: L.reverse(), E }; };
    const outs = [...range(7).map(i => 8 + i), 15];
    return { dur: 7.4, draw(t) {
      c.clearRect(0, 0, W, H); const walk = clamp((t - .3) / 3) * 7, last = t > 3.3, k = last ? 15 : outs[Math.min(6, Math.floor(walk))], { on, E } = tree(k), grown = last ? (t - 3.5) / .8 : 9;
      range(4).forEach(l => range(n).forEach(i => [i, i - dil[l]].forEach(j => { if (j >= 0) line(c, [[X(j), Y(l)], [X(i), Y(l + 1)]], '#cbd9d3', 2, [5, 7]); })));
      E.forEach(([l, i, j]) => { const g = clamp(grown - (4 - l)); if (g <= 0) return; const a = [X(i), Y(l)], b = [X(j), Y(l - 1)]; const v = Math.hypot(a[0] - b[0], a[1] - b[1]), e = 19 / v, p = [mix(b[0], a[0], e), mix(b[1], a[1], e)], q = [mix(b[0], a[0], 1 - e), mix(b[1], a[1], 1 - e)]; g < 1 ? line(c, [q, [mix(q[0], p[0], g), mix(q[1], p[1], g)]], P.ink, 4) : arrow(c, p, q, P.ink, 4, 11); });
      range(5).forEach(l => range(n).forEach(i => { const lit = on[l].has(i) && grown >= 4 - l - .01; disk(c, X(i), Y(l), 15, l === 0 ? (lit ? P.blue : '#c6dcf3') : l === 4 ? (lit ? '#d98200' : '#fbe3c4') : lit ? '#bfe0d3' : '#fff', lit ? P.ink : '#a9beb6', lit ? 4 : 3); }));
      names.forEach((v, l) => { const [a, b] = Array.isArray(v) ? v : [v]; text(c, a, X(15) + 40, Y(l) + (b ? -2 : 9), 28, P.ink, { w: 700 }); if (b) text(c, b, X(15) + 40, Y(l) + 30, 26, P.muted); });
      if (grown >= 4) { const f = Math.min(...on[0]), cnt = on[0].size; line(c, [[X(f) - 15, Y(0) + 32], [X(k) + 15, Y(0) + 32]], P.blue, 6); text(c, `sees ${cnt} samples`, clamp((X(f) + X(k)) / 2, 110, W), H - 12, 27, P.blue, { a: 'center', w: 700 }); }
    } };
  };
  demo('causal', stack([1, 1, 1, 1])); demo('dilated', stack([1, 2, 4, 8]));

  /* change one input sample and look which outputs move: causal filters against ordinary centred ones */
  demo('impulse', ({ ctx: c, W, H, P }) => {
    const n = 200, r = rng(5), g = gauss(r), dil = [1, 2, 4, 8, 16, 32], f = dil.map(() => [g(), g(), g()].map(v => v * .8)), x = range(n).map(i => .7 * Math.sin(i / 7) + .35 * Math.sin(i / 2.7 + 1) + .15 * g());
    const net = (x, causal) => dil.reduce((y, d, l) => y.map((v, i) => { const at = j => y[j] ?? 0; return v + .7 * Math.tanh(causal ? f[l][0] * v + f[l][1] * at(i - d) : f[l][0] * v + f[l][1] * at(i - d) + f[l][2] * at(i + d)); }), x);
    const base = [true, false].map(k => net(x, k)), at = t => 60 + Math.round(60 * clamp((t - .6) / 5.4)), X = i => 330 + i / (n - 1) * (W - 340), rows = [90, 280, 470], amp = 40;
    return { dur: 6.6, draw(t) {
      c.clearRect(0, 0, W, H); const s = at(t), z = x.slice(); z[s] += 1.6; const d = [true, false].map((k, j) => net(z, k).map((v, i) => Math.abs(v - base[j][i]))), top = Math.max(...d[0], ...d[1]);
      rows.forEach((y, j) => { box(c, 320, y - 76, W - 320, 152, 10, P.gray); line(c, [[330, j ? y + 60 : y], [W - 10, j ? y + 60 : y]], '#c3d3cc', 2); });
      text(c, 'Input', 0, rows[0] - 6, 32, P.ink, { w: 700 }); text(c, 'one sample moved', 0, rows[0] + 32, 27, P.rose, { w: 600 }); line(c, x.map((v, i) => [X(i), rows[0] - v * amp]), P.muted, 3); line(c, [[X(s), rows[0] - x[s] * amp], [X(s), rows[0] - z[s] * amp]], P.rose, 6); disk(c, X(s), rows[0] - z[s] * amp, 9, P.rose);
      [['Causal', 'change in the output', P.green], ['Ordinary', 'also changes the past', P.amber]].forEach(([a, b, col], j) => { const y = rows[j + 1]; text(c, a, 0, y - 6, 32, col, { w: 700 }); text(c, b, 0, y + 32, 27, P.muted); d[j].forEach((v, i) => { if (v < 1e-9) return; c.fillStyle = i < s ? P.rose : col; const h = 3 + v / top * 120; c.fillRect(X(i) - 2.6, y + 60 - h, 5.2, h); }); });
      line(c, [[X(s), 14], [X(s), H - 14]], P.rose, 3, [8, 8]); text(c, 'past', X(s) - 18, H - 10, 27, P.rose, { a: 'right', w: 700 }); text(c, 'future', X(s) + 18, H - 10, 27, P.green, { w: 700 });
    } };
  });
})();
