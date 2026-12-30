/* Computed animation for the Math and AI intro deck */
(() => {
  /* ---------- 共用工具 ---------- */
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const part = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };   // 0 → 1，在第 a 到 b 秒之間
  // 由 data-step 控制的動畫：f(step, u)，u 是這一步開始後的秒數；往回翻時直接是完成的樣子
  const staged = (len, f) => { let s = -1, at = 0, done = false; return { dur: 36000, reset() { s = -1; done = false; }, final() { f(99, 1e9); }, draw(t, step) { if (step !== s) { at = step < s ? -1e9 : t; s = step; done = false; } if (done) return; const u = t - at; f(step, u); done = u > len; } }; };
  const pen = (ctx, P) => {
    const text = (s, x, y, size = 28, color = P.muted, align = 'center', weight = 500, font = P.sans) => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); };
    const line = (x1, y1, x2, y2, color = P.ink, w = 3, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    const poly = (pts, color, w = 5, fill, close) => { if (!pts.length) return; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); if (close) ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (color) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); } };
    const dot = (x, y, r, color, edge, lw = 2) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); if (color) { ctx.fillStyle = color; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const box = (x, y, w, h, fill, edge, lw = 3, r = 8) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const arrow = (x1, y1, x2, y2, color = P.ink, w = 4, h = 14) => { const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a); line(x1, y1, x2 - c * h * .8, y2 - s * h * .8, color, w); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - c * h * 1.3 - s * h * .7, y2 - s * h * 1.3 + c * h * .7); ctx.lineTo(x2 - c * h * 1.3 + s * h * .7, y2 - s * h * 1.3 - c * h * .7); ctx.fillStyle = color; ctx.fill(); };
    const alpha = (a, f) => { if (a <= 0) return; const o = ctx.globalAlpha; ctx.globalAlpha = o * Math.min(1, a); f(); ctx.globalAlpha = o; };
    return { text, line, poly, dot, box, arrow, alpha };
  };
  const LT = { green: '#bfe0d3', blue: '#c6dcf3', amber: '#f3dba8', rose: '#f2c9cf', violet: '#dccff2' };

  /* ---------- Disjoint groups of discs: A(t) = (1 − t) diag(A) + t A. The discs grow with t, the eigenvalues are recomputed at every t ---------- */
  demo('groups', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(8), U = 100, C = [[310, 190, 130], [480, 150, 100], [1010, 200, 120], [1165, 140, 90], [1270, 220, 110]], n = 5, cx = 800, cy = 180;
    const d = C.map(([x, y]) => [(x - cx) / U, (y - cy) / U]);
    // off-diagonal entries: random complex numbers, each row scaled so that its absolute values add up to the radius
    const B = C.map(([, , R], i) => { const m = C.map((_, j) => i === j ? 0 : (i < 2) === (j < 2) ? 1 + .6 * r() : .06 * r()), s = m.reduce((a, b) => a + b, 0); return m.map(v => { const a = .9 * (r() - .5) - .5, q = v / s * R / U; return [q * Math.cos(a), q * Math.sin(a)]; }); });
    const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const q = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / q, (a[1] * b[0] - a[0] * b[1]) / q]; };
    const det = M => { M = M.map(q => q.slice()); let o = [1, 0]; for (let k = 0; k < n; k++) { let p = k; for (let i = k + 1; i < n; i++) if (Math.hypot(...M[i][k]) > Math.hypot(...M[p][k])) p = i; if (p !== k) { [M[p], M[k]] = [M[k], M[p]]; o = [-o[0], -o[1]]; } o = mul(o, M[k][k]); for (let i = k + 1; i < n; i++) { const f = div(M[i][k], M[k][k]); for (let j = k; j < n; j++) { const q = mul(f, M[k][j]); M[i][j] = [M[i][j][0] - q[0], M[i][j][1] - q[1]]; } } } return o; };
    const chi = (t, z) => det(B.map((q, i) => q.map((v, j) => i === j ? [z[0] - d[i][0], z[1] - d[i][1]] : [-t * v[0], -t * v[1]])));
    // Durand–Kerner on det(z − A(t)), started from the eigenvalues of the previous t
    const path = [d.map((z, i) => [z[0] + 1e-4 * i, z[1]])], T = 160;
    for (let k = 1; k <= T; k++) { let z = path[k - 1].map(a => a.slice()); for (let it = 0; it < 12; it++) z = z.map((a, i) => { let q = [1, 0]; z.forEach((b, j) => { if (j !== i) q = mul(q, [a[0] - b[0], a[1] - b[1]]); }); const s = div(chi(k / T, a), q); return [a[0] - s[0], a[1] - s[1]]; }); path.push(z); }
    const X = z => cx + z[0] * U, Y = z => cy + z[1] * U;
    return { dur: 5, draw(t) {
      ctx.clearRect(0, 0, W, H); const s = part(t, .6, 4.4), k = Math.round(s * T);
      C.forEach(([x, y, R], i) => { ctx.globalAlpha = .8; g.dot(x, y, R * s, i < 2 ? P.greenBg : P.blueBg); ctx.globalAlpha = 1; });
      C.forEach(([x, y, R], i) => { const c = i < 2 ? P.green : P.blue; g.dot(x, y, R * s, null, c, 5); g.dot(x, y, 6, c); });
      for (let i = 0; i < n; i++) { g.poly(path.slice(0, k + 1).map(z => [X(z[i]), Y(z[i])]), P.rose, 3); const x = X(path[k][i]), y = Y(path[k][i]); g.line(x - 9, y - 9, x + 9, y + 9, P.rose, 6); g.line(x - 9, y + 9, x + 9, y - 9, P.rose, 6); }
      g.text('A(t) = (1 − t) diag(A)', 1598, 26, 24, P.muted, 'right'); g.text('+ t A', 1598, 58, 24, P.muted, 'right'); g.text(`t = ${s.toFixed(2)}`, 1598, 100, 30, P.ink, 'right', 700);
    } };
  });
})();
