/* Computed animations of the Popular LLMs deck. Each demo('name', …) belongs to <canvas data-demo="name"> in index.html.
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
  const softmax = (z, T = 1) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), s = sum(e); return e.map(v => v / s); };
  const npdf = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s / Math.sqrt(2 * Math.PI);
  const GL = { green: '#bfe0d3', blue: '#c6dcf3', amber: '#f3dba8', rose: '#f2c9cf', violet: '#dccff2' };   // line tints
  const tint = (hex, a) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(255 + (v - 255) * a); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };   // colour on white with opacity a
  const pen = (ctx, P) => {
    const text = (s, x, y, size = 28, color = P.muted, align = 'center', weight = 500, font = P.sans) => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); };
    const line = (x1, y1, x2, y2, color = P.ink, w = 3, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    const dot = (x, y, r, color, edge, lw = 2) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const box = (x, y, w, h, fill, edge, lw = 3, r = 8) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const curve = (f, a, b, X, Y, color, w = 5, n = 160, dash = []) => { ctx.setLineDash(dash); ctx.beginPath(); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; ctx[i ? 'lineTo' : 'moveTo'](X(x), Y(f(x))); } ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); ctx.setLineDash([]); };
    const arrow = (x1, y1, x2, y2, color = P.muted, w = 5, k = 1) => { if (k <= 0) return; const x = mix(x1, x2, k), y = mix(y1, y2, k), a = Math.atan2(y2 - y1, x2 - x1), s = w * 2.6; line(x1, y1, x - Math.cos(a) * s * .6, y - Math.sin(a) * s * .6, color, w); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s * Math.cos(a - .5), y - s * Math.sin(a - .5)); ctx.lineTo(x - s * Math.cos(a + .5), y - s * Math.sin(a + .5)); ctx.fill(); };
    const fade = (a, f) => { if (a <= 0) return; const g = ctx.globalAlpha; ctx.globalAlpha = g * Math.min(1, a); f(); ctx.globalAlpha = g; };
    const width = (s, size, weight = 500, font = P.sans) => { ctx.font = `${weight} ${size}px ${font}`; return ctx.measureText(s).width; };
    return { text, line, dot, box, curve, arrow, fade, width };
  };

  const NAMES = ['green', 'blue', 'amber', 'rose'];
  const sub = (g, a, b, x, y, size, color, align = 'left') => { const w1 = g.width(a, size, 700), w2 = g.width(b, size * .8, 700); if (align === 'center') x -= (w1 + w2) / 2; g.text(a, x, y, size, color, 'left', 700); g.text(b, x + w1, y + size * .28, size * .8, color, 'left', 700); return w1 + w2; };

  /* ---------- RoPE: every pair of coordinates turns by m·θ_i ---------- */
  demo('speeds', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), word = ['Enhanced', 'Transformer', 'with', 'Rotary', 'Position', 'Embedding'], th = [1, 2, 3, 4].map(i => 10000 ** (-2 * (i - 1) / 8)), one = 1;
    const line = { green: '#8ccbb6', blue: '#9cc3ea', amber: '#e8c27a', rose: '#e3a0aa' };
    return { dur: .3 + 6 * one, draw(t) {
      ctx.clearRect(0, 0, W, H); g.text('Query / key', 440, 40, 28, P.ink, 'center', 700); g.text('Position m', 860, 40, 28, P.ink, 'center', 700); g.text('Position-encoded query / key', 1330, 40, 28, P.ink, 'center', 700);
      NAMES.forEach((c, i) => { sub(g, 'θ', i + 1, 260 + i * 130, 88, 30, P[c], 'center'); sub(g, 'mθ', i + 1, 1105 + i * 150, 88, 30, P[c], 'center'); });
      word.forEach((w, r) => {
        const y = 145 + r * 102, m = r + 1, f = part(t, .3 + r * one, .3 + (r + .9) * one), on = t >= .3 + r * one; g.text(w, 178, y + 9, 27, P.ink, 'right');
        NAMES.forEach((c, i) => { g.box(210 + i * 130, y - 24, 50, 48, P[c + 'Bg'], line[c], 3, 6); g.box(260 + i * 130, y - 24, 50, 48, P[c + 'Bg'], line[c], 3, 6); });
        g.arrow(740, y, 816, y, P.muted, 3); g.dot(860, y, 28, '#fff', on ? P.ink : P.line, 3); g.text(m, 860, y + 10, 28, on ? P.ink : P.muted); g.arrow(904, y, 1040, y, P.muted, 3);
        NAMES.forEach((c, i) => { const x = 1105 + i * 150, a = m * th[i] * f; g.dot(x, y, 40, P[c + 'Bg'], line[c], 3); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 38.5, 0, -a, true); ctx.fillStyle = GL[c]; ctx.fill(); g.line(x, y, x + 40 * Math.cos(a), y - 40 * Math.sin(a), P[c], 5); });
      });
    } };
  });

  /* ---------- mixture of experts: softmax router, top-2, weighted sum ---------- */
  demo('moe', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), n = 8, K = 5; let T, sd = 0;
    do { const r = rng(++sd), Wg = Array.from({ length: n }, () => [gauss(r), gauss(r), gauss(r)]); T = Array.from({ length: K }, () => { const x = [gauss(r), gauss(r), gauss(r)], z = Wg.map(w => 1.1 * sum(w.map((v, i) => v * x[i]))), p = softmax(z), top = z.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(a => a[1]).sort((a, b) => a - b); return { p, top, w: softmax(top.map(i => z[i])) }; }); }
    while (T[K - 1].top.join() !== '2,5' || new Set(T.map(q => q.top.join())).size < 5 || T.some(q => q.top[1] - q.top[0] < 2) || new Set(T.flatMap(q => q.top)).size < 7);
    const ey = i => 48 + i * 70, one = 1.7, cx = 1216, mid = 300, el = (pts, c, w, k) => { let L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), s = k * sum(L); for (let i = 0; i < L.length && s > 0; i++) { const f = Math.min(1, s / L[i]), a = pts[i], b = pts[i + 1]; if (i === L.length - 1 && f > .1) g.arrow(...a, mix(a[0], b[0], f), mix(a[1], b[1], f), c, w); else g.line(...a, mix(a[0], b[0], f), mix(a[1], b[1], f), c, w); s -= L[i]; } };
    return { dur: K * one, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = Math.min(K - 1, Math.floor(t / one)), f = clamp((t - k * one) / one * (k === K - 1 ? 1 : 1.05)), q = T[k], score = part(f, .1, .3), go = part(f, .3, .5), out = part(f, .5, .68), fin = part(f, .68, .85);
      g.text('inputs', 70, mid + 10, 30, P.ink); g.arrow(126, mid, 226, mid, P.muted, 4); g.box(20, mid - 86, 100, 46, '#fff', P.ink, 3, 10); g.text(`token ${k + 1}`, 70, mid - 55, 24, P.ink, 'center', 700);
      const tx = mix(126, 226, part(f, 0, .12)); if (f < .13) g.dot(tx, mid, 13, P.ink);
      g.box(230, 245, 230, 110, P.amberBg, '#e8c27a', 4, 14); g.text('router', 345, 313, 38, P.amber, 'center', 700);
      for (let i = 0; i < n; i++) { const on = q.top.includes(i) && f > .3, y = ey(i); g.box(720, y - 28, 300, 56, '#fff', null, 0, 12); const w = 296 * Math.sqrt(q.p[i]) * 0 + 296 * q.p[i] * score; if (w > 4) g.box(722, y - 26, w, 52, q.top.includes(i) ? GL.green : '#e3ebe8', null, 0, 10); ctx.setLineDash(on ? [] : [8, 7]); g.box(720, y - 28, 300, 56, null, on ? P.green : '#b9cbc4', on ? 5 : 3, 12); ctx.setLineDash([]); g.text(`expert ${i + 1}`, 870, y + 10, 28, on ? P.green : P.muted, 'center', 650); }
      if (go > 0) { g.line(460, mid, mix(460, 590, Math.min(1, go * 2)), mid, P.green, 6); q.top.forEach(i => el([[590, mid], [590, ey(i)], [716, ey(i)]], P.green, 6, clamp(go * 2 - 1))); }
      if (out > 0) { ctx.setLineDash([9, 8]); ctx.strokeStyle = P.amber; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(345, 243); ctx.lineTo(345, 5); ctx.lineTo(mix(345, cx, out), 5); if (out === 1) ctx.lineTo(cx, ey(q.top[1]) - 30); ctx.stroke(); ctx.setLineDash([]); g.text('gating weights', 440, 48, 26, P.amber, 'left', 650); }
      q.top.forEach((i, j) => { if (out <= 0) return; const y = ey(i); el([[1022, y], [1188, y]], P.green, 6, out); if (out > .9) { g.dot(cx, y, 25, '#fff', P.amber, 4); g.line(cx - 10, y - 10, cx + 10, y + 10, P.amber, 4); g.line(cx - 10, y + 10, cx + 10, y - 10, P.amber, 4); g.text(q.w[j].toFixed(2), cx + 34, y - 16, 28, P.amber, 'left', 700); } if (fin > 0) { const up = y < mid ? -1 : y > mid ? 1 : 0; el(up ? [[1242, y], [1400, y], [1400, mid + up * 30]] : [[1242, y], [1370, y]], P.green, 6, fin); } });
      g.dot(1400, mid, 26, '#fff', P.muted, 4); g.line(1386, mid, 1414, mid, P.muted, 4); g.line(1400, mid - 14, 1400, mid + 14, P.muted, 4); g.arrow(1428, mid, 1540, mid, fin === 1 ? P.green : P.muted, 4); g.text('outputs', 1615, mid + 10, 30, P.ink);
    } };
  });

  /* ---------- y = Σ G(x)_i E_i(x) with three linear experts and G = Softmax(x·W) ---------- */
  demo('gate', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), E = [x => .4 + .62 * x, x => 3.1 - .55 * x, x => -2.4 + .75 * x], Z = [x => 0, x => 3.2 * (x - 1.9), x => 3.2 * (x - 1.9) + 3.4 * (x - 4.1)], G = x => softmax(Z.map(f => f(x))), y = x => { const w = G(x); return sum(E.map((e, i) => w[i] * e(x))); };
    const col = ['green', 'blue', 'violet'], X = x => 60 + x * 128, Y = v => 300 - v * 92, X2 = x => 960 + x * 112;
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const x = 6 * part(t, .3, 5.6), w = G(x); ctx.save(); ctx.beginPath(); ctx.rect(50, 0, 800, 304); ctx.clip();
      E.forEach((e, i) => { g.curve(e, 0, 6, X, Y, GL[col[i]], 5, 10); }); E.forEach((e, i) => g.dot(X(x), Y(e(x)), 6 + 14 * w[i], P[col[i]], '#fff', 3)); g.curve(y, 0, Math.max(x, .01), X, Y, P.ink, 8); g.dot(X(x), Y(y(x)), 8, P.ink); ctx.restore();
      g.line(50, 302, 850, 302, P.ink, 3); g.text('x', 846, 334, 31, P.ink, 'right'); const e1 = [.8, 3.1, 5.3]; ['E', 'E', 'E'].forEach((s, i) => sub(g, s, i + 1, X(e1[i]), Y(E[i](e1[i])) - 34, 30, P[col[i]], 'center')); g.text('y', X(5.7), Y(y(5.7)) + 48, 32, P.ink, 'center', 750);
      const N = 120; let base = Array(N + 1).fill(0); col.forEach((c, i) => { ctx.beginPath(); for (let k = 0; k <= N; k++) ctx[k ? 'lineTo' : 'moveTo'](X2(k * 6 / N), 290 - 250 * base[k]); const up = base.map((b, k) => b + G(k * 6 / N)[i]); for (let k = N; k >= 0; k--) ctx.lineTo(X2(k * 6 / N), 290 - 250 * up[k]); ctx.fillStyle = GL[c]; ctx.fill(); base = up; });
      g.box(X2(0), 40, X2(6) - X2(0), 250, null, P.ink, 3, 0); g.line(X2(x), 40, X2(x), 290, P.ink, 5); let b = 0; w.forEach((v, i) => { if (v > .02) g.line(X2(x), 290 - 250 * b, X2(x), 290 - 250 * (b + v), P[col[i]], 11); b += v; });
      [[.8, .5], [3, .5], [5.2, .5]].forEach(([a, v], i) => { const s = 'G(x)'; g.text(s, X2(a) - 8, 176, 33, P[col[i]], 'center', 700); g.text(i + 1, X2(a) + 40, 186, 29, P[col[i]], 'center', 700); }); g.text('1', X2(0) - 12, 60, 30, P.muted, 'right'); g.text('0', X2(0) - 12, 294, 30, P.muted, 'right'); g.text('x', X2(6), 326, 31, P.ink, 'right');
    } };
  });

  /* ---------- KV cache size from the formulas in the table, for n_h = 16 heads and n_g = 4 groups ---------- */
  demo('kvgrow', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), nh = 16, ng = 4, R = [['MHA', 2 * nh, '#9db4ac'], ['GQA', 2 * ng, P.blue], ['MQA', 2, P.amber], ['MLA', 4.5, P.green]], N = 1000;
    return { dur: 5, draw(t) {
      ctx.clearRect(0, 0, W, H); const n = Math.round(N * part(t, .3, 4.6)); R.forEach(([s, k, c], i) => { const y = 12 + i * 47, w = 1000 * k * n / (2 * nh * N); g.text(s, 110, y + 30, 32, c === '#9db4ac' ? P.muted : c, 'right', 700); g.box(130, y, Math.max(w, 3), 38, c, null, 0, 6); g.text(Math.round(k * n).toLocaleString('en-US'), 146 + w, y + 30, 30, P.ink, 'left', 650); });
      g.text(`${n.toLocaleString('en-US')} tokens`, W - 20, 200, 34, P.ink, 'right', 700); g.text('elements in the cache, in units of', 130, 238, 31, P.muted, 'left'); let x = 130 + g.width('elements in the cache, in units of ', 31); g.text('d', x, 238, 32, P.muted, 'left', 700); g.text('h', x + 21, 246, 27, P.muted, 'left', 700); g.text('· l;  example with 16 heads and 4 groups', x + 46, 238, 31, P.muted, 'left');
    } };
  });

  /* ---------- expert load: the favourite experts learn faster and get more tokens; a balance loss pushes back ---------- */
  demo('balance', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), n = 8, M = 300, S = 34, r = rng(8), tok = Array.from({ length: M }, () => Array.from({ length: n }, () => 1.1 * gauss(r))), b0 = Array.from({ length: n }, () => .25 * gauss(r));
    const sim = lam => { let b = [...b0]; const out = []; for (let s = 0; s <= S; s++) { const load = Array(n).fill(0); tok.forEach(z => softmax(z.map((v, i) => v + b[i])).forEach((p, i) => load[i] += p / M)); out.push(load); b = b.map((v, i) => v + (.42 - lam) * (load[i] - 1 / n)); } return out; };
    const A = sim(0), B = sim(3), base = 270, bw = 66, cv = L => { const m = 1 / n; return Math.max(...L) / m; };
    const panel = (x, L, c, name) => { g.text(name, x, 34, 32, P[c], 'left', 700); g.text(`busiest expert: ${cv(L).toFixed(1)} × the average`, x + 750, 34, 27, P.body, 'right', 600); L.forEach((v, i) => { const h = Math.min(v * 340, 214); g.box(x + i * (bw + 30), base - h, bw, h, P[c], null, 0, 6); g.text(i + 1, x + i * (bw + 30) + bw / 2, base + 32, 25); }); const y = base - 340 / n; g.line(x - 8, y, x + 750, y, P.amber, 4, [11, 9]); g.line(x - 8, base, x + 750, base, P.ink, 3); };
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = S * part(t, .4, 5.6), k = Math.min(S - 1, Math.floor(u)), f = u - k, at = Q => Q[k].map((v, i) => mix(v, Q[k + 1][i], f));
      panel(20, at(A), 'rose', 'router alone'); panel(900, at(B), 'green', 'with a balance loss'); g.text('simulated load of eight experts; dashed: equal share', W / 2, 334, 26, P.muted);
    } };
  });
})();
