/* Computed animations of the introduction deck. Each demo('name', …) belongs to <canvas data-demo="name"> in index.html. */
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

  const sub = (g, a, b, x, y, size, color, tail = '') => { g.text(a, x, y, size, color, 'left', 700); let w = g.width(a, size, 700); g.text(b, x + w, y + size * .22, size * .72, color, 'left', 700); w += g.width(b, size * .72, 700); g.text(tail, x + w, y, size, color, 'left', 700); };

  /* ---------- maximum likelihood: EM fits a mixture of two Gaussians to nine points ---------- */
  demo('mle', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), D = [2.4, 3, 3.45, 3.9, 5.6, 6.1, 6.5, 7, 7.9], n = D.length;
    const p = (x, q) => q.w * npdf(x, q.a, q.s) + (1 - q.w) * npdf(x, q.b, q.r), ll = q => sum(D.map(x => Math.log(p(x, q))));
    const em = q => { const h = D.map(x => q.w * npdf(x, q.a, q.s) / p(x, q)), A = sum(h), B = n - A, a = sum(h.map((v, i) => v * D[i])) / A, b = sum(h.map((v, i) => (1 - v) * D[i])) / B; return { w: A / n, a, b, s: Math.sqrt(sum(h.map((v, i) => v * (D[i] - a) ** 2)) / A), r: Math.sqrt(sum(h.map((v, i) => (1 - v) * (D[i] - b) ** 2)) / B) }; };
    const Q = [{ w: .5, a: 1.2, b: 2, s: .75, r: .9 }]; for (let i = 0; i < 60; i++) Q.push(em(Q[i]));
    const X = x => 40 + x * 100, base = H - 74, Y = v => base - v * 600;
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = clamp((t - .6) / 5) ** 2 * 60, i = Math.min(59, Math.floor(u)), f = u - i, q = {}; for (const k in Q[0]) q[k] = mix(Q[i][k], Q[i + 1][k], f);
      ctx.beginPath(); ctx.moveTo(X(-.2), base); for (let x = -.2; x <= 10; x += .05) ctx.lineTo(X(x), Y(p(x, q))); ctx.lineTo(X(10), base); ctx.fillStyle = P.greenBg; ctx.fill();
      D.forEach(x => g.line(X(x), base, X(x), Y(p(x, q)), P.amber, 4, [7, 8]));
      g.curve(x => p(x, q), -.2, 10, X, Y, P.green, 7); g.line(20, base, W - 20, base, P.ink, 4); D.forEach(x => g.dot(X(x), base, 12, P.amber, '#fff', 3));
      sub(g, 'p', 'model', W - 260, 54, 40, P.green, '(x; θ)'); g.text('training examples', X(5), H - 16, 32, P.amber, 'center', 700);
      g.text(`Σ log p = ${ll(q).toFixed(1).replace('-', '−')}`, W - 260, 116, 34, P.ink, 'left', 700);
    } };
  });

  /* ---------- KL divergence: gradient descent on D_KL(p_data || p_model) ---------- */
  demo('kl', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), dx = .05, G = Array.from({ length: 201 }, (_, i) => i * dx), pd = x => .34 * npdf(x, 3, .75) + .1 * npdf(x, 4.4, .9) + .56 * npdf(x, 6.4, .95);
    const pm = (x, q) => { const w = 1 / (1 + Math.exp(-q[0])); return w * npdf(x, q[1], Math.exp(q[3])) + (1 - w) * npdf(x, q[2], Math.exp(q[4])); };
    const kl = q => sum(G.map(x => pd(x) * Math.log(pd(x) / pm(x, q)))) * dx;
    const Q = [[.3, 3.4, 5, .3, .5]]; for (let s = 0; s < 400; s++) { const q = Q[s]; Q.push(q.map((v, i) => { const a = [...q], b = [...q]; a[i] += 1e-3; b[i] -= 1e-3; return v - .22 * (kl(a) - kl(b)) / 2e-3; })); }
    const K = Q.map(kl), X = x => 60 + x * 108, base = H - 24, Y = v => base - v * 1130;
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = clamp((t - .6) / 5) ** 1.5 * 400, i = Math.min(399, Math.floor(u)), q = Q[i].map((v, j) => mix(v, Q[i + 1][j], u - i));
      ctx.beginPath(); ctx.moveTo(X(0), base); G.forEach(x => ctx.lineTo(X(x), Y(pd(x)))); ctx.lineTo(X(10), base); ctx.fillStyle = P.blueBg; ctx.fill();
      g.curve(pd, 0, 10, X, Y, P.blue, 6); g.curve(x => pm(x, q), 0, 10, X, Y, P.green, 6, 200, [18, 12]); g.line(30, base, W - 30, base, P.ink, 4);
      sub(g, 'p', 'data', 160, 110, 40, P.blue); sub(g, 'p', 'model', 950, 180, 40, P.green); sub(g, 'D', 'KL', 950, 60, 40, P.ink, ` = ${mix(K[i], K[i + 1], u - i).toFixed(3)}`);
    } };
  });
})();
