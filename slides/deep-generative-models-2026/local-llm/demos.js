/* Computed animations of the Local LLM deck. Each demo('name', …) belongs to <canvas data-demo="name"> in index.html.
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

  /* ---------- file sizes from the model list ---------- */
  demo('sizes', ({ ctx, W, H, P }) => { const g = pen(ctx, P), R = [['FP16', 16.07, GL.blue], ['Q4_K_M', 4.92, P.green], ['Q4_K_S', 4.69, P.green]]; return { dur: 1.8, draw(t) {
    ctx.clearRect(0, 0, W, H); R.forEach(([s, v, c], i) => { const y = 4 + i * 68, w = v * 78 * part(t, .1 + i * .3, 1.1 + i * .3); g.text(s, 190, y + 41, 36, P.ink, 'right', 700); g.box(220, y, Math.max(w, 2), 56, c, null, 0, 8); g.text(`${v.toFixed(2)} GB`, 240 + w, y + 41, 37, P.ink, 'left', 700); });
  } }; });

  /* ---------- 4-bit quantization: every weight moves to the nearest of 16 levels ---------- */
  demo('quant', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(9), N = 6000, w = Array.from({ length: N }, () => .035 * gauss(r) * (r() < .12 ? 1.9 : 1)).filter(v => Math.abs(v) < .12), M = .12, step = 2 * M / 15, q = w.map(v => -M + step * Math.round((v + M) / step));
    const nb = 120, bin = v => Math.max(0, Math.min(nb - 1, Math.floor((v + M) / (2 * M) * nb))), X = v => 60 + (v + M) / (2 * M) * 1120, base = 292, h1 = Array(nb).fill(0), lv = Array(16).fill(0); w.forEach(v => h1[bin(v)]++); q.forEach(v => lv[Math.round((v + M) / step)]++);
    const mx = Math.max(...h1), ml = Math.max(...lv), err = Math.sqrt(sum(w.map((v, i) => (v - q[i]) ** 2)) / w.length);
    return { dur: 5.6, draw(t) {
      ctx.clearRect(0, 0, W, H); const a = part(t, .2, 1.4), k = part(t, 2, 4.4), cnt = new Float64Array(nb); g.line(40, base, 1200, base, P.ink, 3);
      if (k < 1) { w.forEach((v, i) => cnt[bin(mix(v, q[i], k))]++); const top = mix(mx, ml, k); cnt.forEach((c, i) => { const h = c / Math.max(...cnt) * 250 * a; g.box(X(-M + (i + .5) * 2 * M / nb) - 4, base - h, 8, h, k ? tint(P.green, mix(.45, 1, k)) : GL.blue, null, 0, 2); }); }
      else lv.forEach((c, i) => { const h = c / ml * 250; g.box(X(-M + i * step) - 13, base - h, 26, h, P.green, null, 0, 4); });
      const f = part(t, 1.3, 2); for (let i = 0; i < 16; i++) g.fade(f, () => { g.line(X(-M + i * step), base + 6, X(-M + i * step), base + 18, P.amber, 5); if (i % 3 === 0) g.text(i.toString(2).padStart(4, '0'), X(-M + i * step), base + 48, 25, P.amber, 'center', 700, P.mono); });
      const x = 1250; g.text(k < 1 ? 'float weights' : '4-bit weights', x, 60, 36, k < 1 ? P.blue : P.green, 'left', 750); g.text('6,000 simulated weights', x, 104, 28, P.muted, 'left'); g.fade(f, () => { g.text('4 bits = 16 levels', x, 176, 34, P.amber, 'left', 700); }); g.fade(part(t, 4.4, 5.2), () => { g.text('typical rounding error', x, 236, 28, P.body, 'left'); g.text(err.toFixed(4), x, 286, 38, P.ink, 'left', 750); });
    } };
  });
})();
