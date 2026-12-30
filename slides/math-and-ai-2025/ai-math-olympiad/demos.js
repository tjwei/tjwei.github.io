/* 「當 AI 拿到數奧金牌」的計算動畫 */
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

  /* ---------- 1 + 3 + 5 + … + 99：50 條長條折成 25 對，每對高 100 ---------- */
  demo('odd-sum', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), odd = [...Array(50)].map((_, i) => 2 * i + 1), B = H - 46, u = (B - 20) / 100, bw = 22, gap = 6, x0 = (W - 50 * (bw + gap)) / 2;
    const X = i => x0 + i * (bw + gap);
    return staged(3.2, (s, u0) => {
      ctx.clearRect(0, 0, W, H); if (s < 1) return g.line(x0 - 14, B + 2, x0 + 50 * (bw + gap) + 8, B + 2, P.line, 4);
      const f = s === 1 ? 0 : s === 2 ? u0 : 1e9, slide = s < 3 ? 0 : s === 3 ? part(u0, 0, .8) : 1, dx = slide * (W / 2 - (X(0) + X(24) + bw) / 2);
      g.line(x0 - 14, B + 2, x0 + 50 * (bw + gap) + 8, B + 2, P.line, 4);
      odd.forEach((v, i) => {
        const grow = s === 1 ? part(u0, i * .02, i * .02 + .4) : 1;
        if (i < 25) g.box(X(i) + dx, B - v * u * grow, bw, v * u * grow, P.green, null, 0, 3);
        else {                                    // 從大的那端折過來，疊在小的上面
          const j = 49 - i, k = part(f, .15 + j * .05, .95 + j * .05), x = mix(X(i), X(j), k), lift = Math.sin(Math.PI * k) * 26, y = mix(B, B - odd[j] * u, k);
          g.box(x + dx, y - v * u * grow - lift * (k < 1 ? 1 : 0) * .2, bw, v * u * grow, P.blue, null, 0, 3);
        }
        if (grow > .9 && (s === 1 || f < .1) && [0, 1, 2, 49].includes(i)) g.text(v, X(i) + bw / 2, B + 34, 24, i < 25 ? P.green : P.blue, 'center', 700);
      });
      if (s === 1) g.alpha(part(u0, 1, 1.4), () => g.text('…', W / 2, B + 34, 30, P.muted));
      const a = s === 2 ? part(u0, 2.3, 2.8) : s > 2 ? 1 : 0;
      g.alpha(a, () => { const x = X(24) + bw + dx + 16, t = B - 100 * u; g.line(x, t, x, B, P.amber, 5); g.line(x - 7, t, x + 7, t, P.amber, 5); g.line(x - 7, B, x + 7, B, P.amber, 5); g.text('100', x + 18, (t + B) / 2 + 12, 36, P.amber, 'left', 750); });
      g.alpha(s === 3 ? part(u0, .7, 1.1) : s > 3 ? 1 : 0, () => { const a = X(0) + dx, b = X(24) + bw + dx, y = B + 14; g.line(a, y, b, y, P.amber, 5); ctx.clearRect((a + b) / 2 - 40, y - 5, 80, 40); g.text('25', (a + b) / 2, y + 22, 36, P.amber, 'center', 750); });
    });
  });
})();
