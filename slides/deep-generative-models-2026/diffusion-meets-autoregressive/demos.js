/* Computed animations of the deck "Diffusion Meets Autoregressive Models". Each demo('name', …) belongs to <canvas data-demo="name"> in index.html.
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

  /* ---------- block diffusion: blocks in order, tokens inside a block in any order ---------- */
  demo('blocks', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), T = [['the', 'little', 'robot', 'drew'], ['a', 'cat', 'that', 'looked'], ['like', 'a', 'fluffy', 'cloud']], when = [[3, 1, 2, 4], [2, 1, 4, 3], [4, 2, 3, 1]].map(o => o.map(k => k * .5)), one = 2.7, X = b => 10 + b * 570, line = '#7cc4ae', al = '#e3b565';
    return { dur: 3 * one, draw(t) {
      ctx.clearRect(0, 0, W, H); const cur = Math.min(2, Math.floor(t / one));
      T.forEach((w, b) => {
        const s = t - b * one, done = b < cur, c = done ? P.green : P.amber; if (s < 0) return; g.fade(part(s, 0, .25), () => {
          if (b) g.arrow(X(b) - 56, 145, X(b) - 6, 145, P.ink, 4); g.text(`Block ${b + 1}`, X(b) + 255, 47, 32, c, 'center', 700);
          ctx.setLineDash(done ? [] : [12, 8]); g.box(X(b), 70, 510, 150, done ? P.greenBg : '#fff', done ? line : al, 4, 18); ctx.setLineDash([]);
          w.forEach((v, i) => { const on = s >= when[b][i], x = X(b) + 22 + i * 120, k = on ? 1 + .14 * (1 - part(s, when[b][i], when[b][i] + .3)) : 1; ctx.save(); ctx.translate(x + 53, 145); ctx.scale(k, k); ctx.setLineDash(on ? [] : [8, 6]); g.box(-53, -40, 106, 80, on ? '#fff' : P.amberBg, done ? line : al, 4, 12); ctx.setLineDash([]); g.text(on ? v : 'mask', 0, 9, 27, on ? P.ink : P.amber, 'center', on ? 650 : 500); ctx.restore(); });
        });
      });
      const br = (a, b, c, s) => { g.line(a, 248, a, 262, c, 5); g.line(a, 262, b, 262, c, 5); g.line(b, 262, b, 248, c, 5); g.text(s, Math.max(296, (a + b) / 2), 308, 30, c, 'center', 700); };
      br(X(cur), X(cur) + 510, P.amber, 'Diffusion within the block'); if (cur) br(X(0), X(cur - 1) + 510, P.green, 'Condition on previous blocks (KV cache)');
    } };
  });

  /* ---------- vector quantization: codes move to the mean of the features that pick them ---------- */
  demo('codebook', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(21), C = [[.16, .3], [.3, .72], [.47, .34], [.62, .7], [.78, .28], [.88, .66]], F = Array.from({ length: 210 }, (_, i) => { const c = C[i % 6]; return [c[0] + .045 * gauss(r), c[1] + .1 * gauss(r)]; }).filter(p => p[0] > .02 && p[0] < .98 && p[1] > .04 && p[1] < .96);
    const ar = 2.6, d2 = (a, b) => ((a[0] - b[0]) * ar) ** 2 + (a[1] - b[1]) ** 2, near = (f, Z) => { let m = 0; Z.forEach((z, i) => { if (d2(f, z) < d2(f, Z[m])) m = i; }); return m; }, col = ['green', 'blue', 'amber', 'rose', 'violet'];
    const run = K => { let Z = Array.from({ length: K }, () => [...F[Math.floor(r() * F.length)]]); const out = []; for (let s = 0; s <= 14; s++) { const a = F.map(f => near(f, Z)); out.push({ Z, a, e: sum(F.map((f, i) => d2(f, Z[a[i]]))) / F.length }); Z = Z.map((z, k) => { const m = F.filter((_, i) => a[i] === k); return m.length ? [0, 1].map(j => z[j] + .5 * (sum(m.map(p => p[j])) / m.length - z[j])) : z; }); } return out; };
    const KS = [4, 8, 16], S = KS.map(run), one = 2.5, pw = 990, X = v => 10 + v * pw, Y = v => H - 12 - v * (H - 24), eMax = S[0][14].e * 1.05;
    return { dur: KS.length * one, draw(t) {
      ctx.clearRect(0, 0, W, H); const j = Math.min(2, Math.floor(t / one)), u = 14 * part(t - j * one, .3, 2.1), i = Math.min(13, Math.floor(u)), f = u - i, q = S[j][Math.round(u)], Z = S[j][i].Z.map((z, k) => [0, 1].map(a => mix(z[a], S[j][i + 1].Z[k][a], f)));
      g.box(10, 6, pw, H - 12, P.gray, P.line, 3, 14); F.forEach((p, k) => { const z = Z[q.a[k]]; g.line(X(p[0]), Y(p[1]), X(z[0]), Y(z[1]), GL[col[q.a[k] % 5]], 2); }); F.forEach((p, k) => g.dot(X(p[0]), Y(p[1]), 5, P[col[q.a[k] % 5]]));
      Z.forEach((z, k) => { ctx.save(); ctx.translate(X(z[0]), Y(z[1])); ctx.rotate(Math.PI / 4); g.box(-13, -13, 26, 26, P[col[k % 5]], '#fff', 4, 4); ctx.restore(); });
      g.text('mean squared quantization error', 1060, 44, 29, P.ink, 'left', 700); KS.forEach((K, k) => { if (k > j) return; const e = k < j ? S[k][14].e : mix(S[k][i].e, S[k][i + 1].e, f), y = 78 + k * 68; g.text(`K = ${K}`, 1060, y + 35, 32, k === j ? P.green : P.muted, 'left', 700); g.box(1190, y, 340 * Math.min(1, e / eMax), 48, k === j ? P.green : GL.green, null, 0, 7); g.text(e.toFixed(3), 1204 + 340 * Math.min(1, e / eMax), y + 35, 30, P.ink, 'left', 650); });
      ctx.save(); ctx.translate(1074, 306); ctx.rotate(Math.PI / 4); g.box(-11, -11, 22, 22, P.green, '#fff', 3, 4); ctx.restore(); g.text('codebook vector z', 1100, 316, 28, P.body, 'left'); g.dot(1374, 306, 6, P.green); g.text('feature f', 1390, 316, 28, P.body, 'left'); g.text('simulated 2-D features', 1060, 362, 28, P.muted, 'left');
    } };
  });

  /* ---------- classifier-free guidance on eight logits ---------- */
  demo('cfg', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), lu = [1.2, 1.7, .5, 1, 1.4, .2, .8, 1.1], lc = [1.1, 1.5, 1.6, .8, 2.1, .1, 1.2, .6], n = 8, Y = v => 216 - v * 23, X = i => 80 + i * 92, X2 = i => 960 + i * 88;
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const s = 4 * part(t, .4, 5.4), lg = lu.map((u, i) => u + s * (lc[i] - u)), p = softmax(lg);
      g.text('logits', 34, 34, 30, P.ink, 'left', 700); g.line(34, Y(0), 800, Y(0), P.line, 3); for (let i = 0; i < n; i++) { const x = X(i); g.arrow(x + 14, Y(lu[i]), x + 14, Y(lg[i]), Math.abs(lg[i] - lu[i]) > .12 ? P.green : 'transparent', 5); g.dot(x - 14, Y(lu[i]), 10, '#fff', P.muted, 4); g.dot(x - 14, Y(lc[i]), 9, P.blue); g.dot(x + 14, Y(lg[i]), 13, P.green, '#fff', 3); g.text(i + 1, x, 290, 25); }
      const lab = (x, c, a, b, ring) => { ring ? g.dot(x, 24, 9, '#fff', P.muted, 4) : g.dot(x, 24, 10, c); g.text(a, x + 20, 34, 32, ring ? P.muted : c, 'left', 700); g.text(b, x + 31, 42, 23, ring ? P.muted : c, 'left', 700); }; lab(250, P.muted, 'ℓ', 'u', true); lab(350, P.blue, 'ℓ', 'c'); lab(450, P.green, 'ℓ', 'g');
      g.text(`s = ${s.toFixed(1)}`, 800, 36, 38, P.green, 'right', 750); g.text('probability of each token', 920, 34, 30, P.ink, 'left', 700); g.line(910, 250, 1640, 250, P.ink, 3);
      p.forEach((v, i) => { const h = v * 200, m = v === Math.max(...p); g.box(X2(i) - 30, 250 - h, 60, h, m ? P.green : GL.green, null, 0, 6); if (v >= .005) g.text(v.toFixed(2), X2(i), 240 - h, 25, m ? P.green : P.muted, 'center', 650); g.text(i + 1, X2(i), 290, 25); });
      g.text('eight example tokens; s = 1 is the conditional model', W / 2, 324, 27, P.muted);
    } };
  });
})();
