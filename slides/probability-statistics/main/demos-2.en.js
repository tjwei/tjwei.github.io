/* 機率、統計與實驗（後半）的動畫。每個 demo 對應投影片裡的 <canvas data-demo="b-...">。
   數字都是現場用公式或固定種子的模擬算出來的，所以每次重播都一樣。 */
(() => {
  /* ---------- 亂數與機率函數 ---------- */
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = r => () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const lgamma = z => { const c = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z); z -= 1; let x = 0.99999999999980993; c.forEach((v, i) => { x += v / (z + i + 1); }); const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); };
  const tpdf = (x, v) => Math.exp(lgamma((v + 1) / 2) - lgamma(v / 2)) / Math.sqrt(Math.PI * v) * Math.pow(1 + x * x / v, -(v + 1) / 2);
  const chi2pdf = (x, k) => x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lgamma(k / 2));
  const integrate = (f, a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  const Phi = x => x < -8 ? 0 : x > 8 ? 1 : 0.5 + (x < 0 ? -1 : 1) * integrate(phi, 0, Math.abs(x), 200);
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const vari = a => { const m = mean(a); return a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1); };

  /* ---------- 畫圖 ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const kit = (ctx, P) => ({
    text(s, x, y, { size = 26, color = P.ink, align = 'left', weight = 500, base = 'alphabetic', font = P.sans } = {}) { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillText(s, x, y); },
    line(x1, y1, x2, y2, color = P.ink, w = 3, dash = []) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); },
    curve(f, a, b, X, Y, color, w = 5, dash = []) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.setLineDash(dash); ctx.beginPath(); for (let i = 0; i <= 240; i++) { const x = a + (b - a) * i / 240; i ? ctx.lineTo(X(x), Y(f(x))) : ctx.moveTo(X(x), Y(f(x))); } ctx.stroke(); ctx.setLineDash([]); },
    area(f, a, b, X, Y, color) { if (b <= a) return; ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(X(a), Y(0)); for (let i = 0; i <= 160; i++) { const x = a + (b - a) * i / 160; ctx.lineTo(X(x), Y(f(x))); } ctx.lineTo(X(b), Y(0)); ctx.closePath(); ctx.fill(); },
    dot(x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); },
    box(x, y, w, h, r, fill, stroke, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } },
    ticks(vals, X, y, fmt = String) { vals.forEach(v => { this.line(X(v), y, X(v), y + 9, P.muted, 2.5); this.text(fmt(v), X(v), y + 38, { size: 23, color: P.muted, align: 'center' }); }); },
    big(label, value, x, y, color) { this.text(label, x, y, { size: 25, color: P.muted }); this.text(value, x, y + 58, { size: 54, weight: 750, color }); },
  });

  /* ---------- 區間寬度：樣本數與信心水準 ---------- */
  demo('b-width', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), sig = 15, z95 = 1.959964;
    const L = [5, 10, 20, 40, 80, 160].map(n => ({ a: `n = ${n}`, e: z95 * sig / Math.sqrt(n) }));
    const R = [['80%', 1.281552], ['90%', 1.644854], ['95%', z95], ['99%', 2.575829], ['99.9%', 3.290527]].map(([a, z]) => ({ a, e: z * sig / Math.sqrt(20) }));
    const panel = (x0, w, title, rows, color, t, t0) => {
      k.text(title, x0, 40, { size: 30, weight: 700 });
      const cx = x0 + 150 + (w - 330) / 2, s = (w - 330) / 2 / 14, y0 = 100, dy = (H - 150) / rows.length;
      k.line(cx, y0 - 26, cx, H - 40, P.line, 4); k.text('x̄', cx, H - 4, { align: 'center', size: 28, weight: 700 });
      rows.forEach((r, i) => {
        const u = ease((t - t0 - i * .5) / .8), y = y0 + dy * (i + .4); if (u <= 0) return;
        ctx.globalAlpha = u; k.text(r.a, x0, y + 9, { size: 27, weight: 650 });
        const e = r.e * s * u; k.line(cx - e, y, cx + e, y, color, 8); [-1, 1].forEach(d => k.line(cx + d * e, y - 15, cx + d * e, y + 15, color, 6)); k.dot(cx, y, 9, P.ink);
        k.text('±' + r.e.toFixed(2), x0 + w - 10, y + 9, { size: 27, align: 'right', color, weight: 700 }); ctx.globalAlpha = 1;
      });
    };
    return { dur: 6.6, draw(t) {
      ctx.clearRect(0, 0, W, H);
      panel(10, W / 2 - 60, '95% confidence: more samples, narrower', L, P.green, t, .2);
      k.line(W / 2, 20, W / 2, H - 20, P.line, 3);
      panel(W / 2 + 50, W / 2 - 60, 'n = 20: higher confidence, wider', R, P.blue, t, 3.4);
    } };
  });

  /* ---------- t 分布趨近常態 ---------- */
  demo('b-tdist', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), stops = [[1, 12.706], [2, 4.303], [3, 3.182], [5, 2.571], [10, 2.228], [30, 2.042]];   // 第二欄：97.5 百分位 c
    const X = x => 60 + (x + 5) / 10 * 1080, Y = y => H - 70 - y / .42 * (H - 120);
    return { dur: 8, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const s = clamp(t / 7.4) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(s)), u = ease(clamp((s - i - .35) / .65)), v = Math.exp(lerp(Math.log(stops[i][0]), Math.log(stops[i + 1][0]), u)), at = u > .5 ? i + 1 : i;
      k.line(60, Y(0), 1140, Y(0), P.ink, 3); k.ticks([-4, -2, 0, 2, 4], X, Y(0));
      for (let j = 0; j <= i; j++) k.curve(x => tpdf(x, stops[j][0]), -5, 5, X, Y, '#bfe0d3', 3);
      k.curve(phi, -5, 5, X, Y, P.blue, 5, [14, 12]); k.curve(x => tpdf(x, v), -5, 5, X, Y, P.rose, 7);
      k.text('N(0, 1)', X(.95), Y(.33), { color: P.blue, weight: 700, size: 28 }); k.text('t distribution', X(2.35), Y(.075), { color: P.rose, weight: 700, size: 28 });
      k.big('Degrees of freedom ν', String(Math.round(v)), 1220, 70, P.rose);
      k.text('97.5th percentile c', 1220, 210, { size: 25, color: P.muted });
      stops.forEach(([n, c], j) => { if (j > at) return; const y = 256 + j * 46, now = j === at; k.text(`ν = ${n}`, 1220, y, { size: 28, weight: now ? 750 : 500, color: now ? P.rose : P.body }); k.text(c.toFixed(3), 1560, y, { size: 28, align: 'right', weight: now ? 750 : 500, color: now ? P.rose : P.body }); });
      if (at === stops.length - 1) { k.line(1220, 508, 1560, 508, P.line, 3); k.text('ν → ∞', 1220, 548, { size: 28, color: P.blue, weight: 700 }); k.text('1.960', 1560, 548, { size: 28, align: 'right', color: P.blue, weight: 700 }); }
    } };
  });

  /* ---------- 重複抽樣：100 個信賴區間，再看長期頻率 ---------- */
  demo('b-ci100', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), mu = 100, sig = 15, n = 25, e = 1.959964 * sig / Math.sqrt(n), N = 5000, g = gauss(rng(55)), m = [], hit = [];
    for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < n; j++) s += mu + sig * g(); m.push(s / n); hit.push((hit[i - 1] || 0) + (Math.abs(s / n - mu) < e)); }
    const X = i => 30 + (i + .5) / 100 * 1010, Y = v => 76 + (115 - v) / 30 * (H - 90);
    const LX = i => 1190 + Math.log10(i) / Math.log10(N) * 440, LY = p => 170 + (1 - p) / .3 * (H - 260);
    return { dur: 9, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const c = Math.round(clamp(t / 5.5) * 100), miss = c - (hit[c - 1] || 0);
      k.line(20, Y(mu), 1050, Y(mu), P.ink, 4); k.text('μ', 1062, Y(mu) + 9, { size: 32, weight: 700 });
      for (let i = 0; i < c; i++) { const ok = Math.abs(m[i] - mu) < e, col = ok ? P.green : P.rose; k.line(X(i), Y(m[i] - e), X(i), Y(m[i] + e), col, ok ? 4 : 7); k.dot(X(i), Y(m[i]), ok ? 4 : 6, col); }
      k.text(`${c} samples drawn, intervals missing μ:`, 30, 44, { size: 30, weight: 650 }); const w = ctx.measureText(`${c} samples drawn, intervals missing μ:`).width; k.text(`${miss}`, 42 + w, 44, { size: 34, weight: 780, color: P.rose });
      const q = t < 5.5 ? Math.max(1, c) : Math.round(Math.pow(10, lerp(2, Math.log10(N), clamp((t - 5.6) / 3))));
      k.text('Share covering μ (running)', 1190, 44, { size: 28, weight: 650 }); k.text((100 * hit[q - 1] / q).toFixed(1) + '%', 1190, 112, { size: 58, weight: 780, color: P.green });
      k.line(1190, LY(.7), 1640, LY(.7), P.ink, 3); k.line(1190, LY(.95), 1640, LY(.95), P.blue, 3, [10, 9]); k.text('95%', 1650, LY(.95) + 32, { size: 24, color: P.blue, weight: 700, align: 'right' });
      ctx.save(); ctx.beginPath(); ctx.rect(1180, LY(1) - 6, 480, LY(.7) - LY(1) + 6); ctx.clip(); ctx.strokeStyle = P.green; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 1; i <= q; i += Math.max(1, Math.floor(i / 60))) { const y = LY(hit[i - 1] / i); i === 1 ? ctx.moveTo(LX(i), y) : ctx.lineTo(LX(i), y); } ctx.stroke(); ctx.restore();
      [1, 10, 100, 1000].forEach(v => { k.line(LX(v), LY(.7), LX(v), LY(.7) + 8, P.muted, 2.5); k.text(String(v), LX(v), LY(.7) + 36, { size: 23, color: P.muted, align: 'center' }); }); k.text('Number of samples', LX(70), LY(.7) + 72, { size: 23, color: P.muted, align: 'center' });
    } };
  });

  /* ---------- 阿布斯諾特：連續 82 年 ---------- */
  demo('b-arbuthnot', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), cols = 14, dx = 118, dy = 74;
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const n = Math.max(1, Math.round(82 * Math.pow(clamp(t / 6.4), 1.3)));
      for (let i = 0; i < 82; i++) { const x = 60 + (i % cols) * dx, y = 40 + Math.floor(i / cols) * dy, on = i < n; k.box(x - 44, y - 24, 100, 50, 25, on ? P.blueBg : P.gray, on ? P.blue : P.line, 3); k.text(String(1629 + i), x + 6, y + 9, { size: 24, align: 'center', weight: on ? 650 : 500, color: on ? P.blue : '#9db0a9' }); }
      const den = (2n ** BigInt(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      k.text(`${n} years in a row, more boys than girls`, 16, 540, { size: 30, weight: 650 });
      k.text(`(1/2)`, 16, 610, { size: 50, weight: 750, color: P.green }); k.text(String(n), 138, 584, { size: 30, weight: 750, color: P.green }); k.text('= 1 / ' + den, 190, 610, { size: 50, weight: 750, color: P.green });
    } };
  });

  /* ---------- 女士品茶：70 種挑法 ---------- */
  demo('b-tea', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), truth = [0, 2, 5, 6], all = [];
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let c = b + 1; c < 8; c++) for (let d = c + 1; d < 8; d++) { const s = [a, b, c, d]; all.push({ s, ok: s.filter(v => truth.includes(v)).length }); }
    const r = rng(7); for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    const top = all.findIndex(o => o.ok === 4); all.push(all.splice(top, 1)[0]);   // 全對的那一種放最後
    const cup = (x, y, milk, pick) => { k.box(x - 34, y - 26, 68, 52, [6, 6, 26, 26], milk ? P.white : '#e9c08a', P.ink, 4); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + 38, y - 4, 12, -1.4, 1.4); ctx.stroke(); k.text(milk ? 'M' : 'T', x, y + 9, { size: 25, align: 'center', weight: 700 }); if (pick) { k.box(x - 52, y - 46, 112, 92, 18, null, P.violet, 6); } };
    const cx = i => 900 + i * 170, cw = 33, ch = 33, base = H - 100;
    return { dur: 8, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const n = Math.min(70, Math.floor(70 * Math.pow(clamp(t / 7.3), .8)) + (t > 0 ? 1 : 0)), cur = all[Math.max(0, n - 1)], cnt = [0, 0, 0, 0, 0];
      k.text('Choose 4 cups as “milk first”', 10, 44, { size: 30, weight: 700 }); k.text(`Choice ${n} of 70`, 10, 88, { size: 27, color: P.muted });
      for (let i = 0; i < 8; i++) cup(80 + (i % 4) * 170, 190 + Math.floor(i / 4) * 150, truth.includes(i), cur.s.includes(i));
      k.text('Right', 10, 490, { size: 28, color: P.muted }); k.text(`${cur.ok} cups`, 90, 494, { size: 54, weight: 780, color: cur.ok === 4 ? P.rose : P.violet });
      for (let i = 0; i < n; i++) { const c = all[i].ok, q = cnt[c]++, col = c === 4 ? P.rose : P.green; k.box(cx(c) - 2 * cw + (q % 4) * cw + 2, base - ch - Math.floor(q / 4) * ch + 2, cw - 4, ch - 4, 7, i === n - 1 && n < 70 ? P.violet : col); }
      k.line(cx(0) - 85, base + 4, cx(4) + 85, base + 4, P.ink, 3);
      cnt.forEach((c, i) => { k.text(`${i} right`, cx(i), base + 42, { size: 27, align: 'center', weight: 650 }); k.text(n >= 70 ? `${c}/70` : String(c), cx(i), base + 82, { size: 27, align: 'center', color: i === 4 ? P.rose : P.muted, weight: i === 4 ? 750 : 500 }); });
      if (n >= 70) { k.text('All 4 right: 1/70 ≈ 1.43%', cx(4) + 85, base - 164, { size: 30, align: 'right', weight: 750, color: P.rose }); }
    } };
  });

  /* ---------- 型一錯誤、型二錯誤與檢定力 ---------- */
  demo('b-power', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), d = 2.5, X = x => 40 + (x + 3.6) / 9.8 * 1130, Y = y => H - 70 - y / .42 * (H - 150), f1 = x => phi(x - d);
    return { dur: 8, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const c = t < 3.2 ? lerp(.4, 3, ease(t / 3)) : t < 3.6 ? 3 : lerp(3, 1.644854, ease((t - 3.6) / 3.6)), a = 1 - Phi(c), b = Phi(c - d);
      k.area(f1, c, 6.2, X, Y, '#e2f1eb'); k.area(f1, -3.6, c, X, Y, '#f6d9a0'); k.area(phi, c, 6.2, X, Y, '#e79aa7');
      k.line(40, Y(0), 1170, Y(0), P.ink, 3); k.curve(phi, -3.6, 6.2, X, Y, P.blue, 6); k.curve(f1, -3.6, 6.2, X, Y, P.green, 6);
      k.text('H₀ true', X(-.85), Y(.33), { align: 'right', color: P.blue, weight: 700, size: 28 }); k.text('H₀ false', X(d + .85), Y(.33), { align: 'left', color: P.green, weight: 700, size: 28 });
      k.line(X(c), 40, X(c), Y(0), P.ink, 5, [14, 10]); k.text('threshold', X(c), 28, { align: 'center', weight: 700, size: 27 });
      k.text('← don’t reject', X(c) - 24, Y(0) + 44, { align: 'right', size: 26, color: P.muted }); k.text('reject H₀ →', X(c) + 24, Y(0) + 44, { size: 26, color: P.muted });
      k.big('Type I error α', a.toFixed(3), 1240, 80, P.rose); k.big('Type II error β', b.toFixed(3), 1240, 240, P.amber); k.big('Power 1 − β', (1 - b).toFixed(3), 1240, 400, P.green);
    } };
  });

  /* ---------- p 值：尾巴的面積 ---------- */
  demo('b-ptail', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), pw = W / 2 - 40;
    const panel = (x0, z, two) => {
      const X = x => x0 + (x + 3.8) / 7.6 * pw, Y = y => H - 60 - y / .42 * (H - 210), p = (1 - Phi(z)) * (two ? 2 : 1);
      k.text(two ? 'Two-sided' : 'Right tail', x0, 48, { size: 32, weight: 750 }); k.text('p = ' + p.toFixed(3), x0, 112, { size: 50, weight: 780, color: P.rose });
      k.area(phi, z, 3.8, X, Y, '#e79aa7'); if (two) k.area(phi, -3.8, -z, X, Y, '#e79aa7');
      k.line(x0, Y(0), x0 + pw, Y(0), P.ink, 3); k.curve(phi, -3.8, 3.8, X, Y, P.blue, 6);
      k.line(X(z), Y(0), X(z), Y(phi(z)) - 34, P.rose, 5); k.text('t = ' + z.toFixed(2), X(z) + 10, Y(phi(z)) - 44, { size: 27, weight: 700, color: P.rose, align: z > .9 ? 'left' : 'center' });
      if (two) { k.line(X(-z), Y(0), X(-z), Y(phi(z)) - 34, P.rose, 5); if (z > .9) k.text('−t', X(-z) - 10, Y(phi(z)) - 44, { size: 27, weight: 700, color: P.rose, align: 'right' }); }
      k.ticks([-3, -2, -1, 0, 1, 2, 3], X, Y(0));
    };
    return { dur: 6, draw(t) { ctx.clearRect(0, 0, W, H); const z = 1.96 * ease(t / 5.6); panel(10, z, false); panel(W / 2 + 40, z, true); } };
  });

  /* ---------- Z 檢定例子：隨機抽 55 人，平均會是多少？ ---------- */
  demo('b-ztest', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), g = gauss(rng(2024)), N = 5000, bw = .4, lo = 93.2, bins = 34, m = [];
    for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < 55; j++) s += 100 + 12 * g(); m.push(s / 55); }
    const X = x => 40 + (x - lo) / (bins * bw) * 1130, top = .27 * N * bw, Y = c => H - 70 - c / top * (H - 130), se = 12 / Math.sqrt(55);
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const n = Math.max(1, Math.round(N * Math.pow(clamp(t / 6), 2.2))), h = Array(bins).fill(0); let low = 0;
      for (let i = 0; i < n; i++) { const b = Math.floor((m[i] - lo) / bw); if (b >= 0 && b < bins) h[b]++; low += m[i] <= 96; }
      h.forEach((c, b) => { const x = lo + b * bw; if (c) { ctx.fillStyle = x + bw <= 96.001 ? P.rose : '#9ccfc0'; ctx.fillRect(X(x) + 1, Y(c), X(x + bw) - X(x) - 2, Y(0) - Y(c)); } });
      k.line(40, Y(0), 1170, Y(0), P.ink, 3); k.ticks([94, 96, 98, 100, 102, 104, 106], X, Y(0));
      ctx.globalAlpha = ease((t - 6) / .8); k.curve(x => N * bw * phi((x - 100) / se) / se, lo, lo + bins * bw, X, Y, P.blue, 5); ctx.globalAlpha = 1;
      k.line(X(96), 70, X(96), Y(0), P.rose, 5, [14, 10]); k.text('This school: 96', X(96) - 6, 50, { size: 28, weight: 700, color: P.rose, align: 'center' });
      k.big('Simulated samples of 55', n.toLocaleString('en'), 1230, 90, P.ink); k.big('Times the mean was ≤ 96', String(low), 1230, 250, P.rose); k.big('Share', (100 * low / n).toFixed(2) + '%', 1230, 410, P.rose);
    } };
  });

  /* ---------- Student 與 Welch：變異數與樣本數都不等 ---------- */
  demo('b-welch', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), g = gauss(rng(77)), N = 4000, n1 = 10, n2 = 40, s1 = 3, s2 = 1, A = [0], B = [0];
    const crit = [];   // 0.975 分位數，依自由度查表，用積分求根一次
    const tq = v => { const key = Math.round(v * 4); if (crit[key]) return crit[key]; const d = key / 4; let lo = 1.9, hi = 4; for (let i = 0; i < 30; i++) { const c = (lo + hi) / 2; integrate(x => tpdf(x, d), 0, c, 60) < .475 ? lo = c : hi = c; } return crit[key] = (lo + hi) / 2; };
    for (let i = 0; i < N; i++) {
      const a = Array.from({ length: n1 }, () => s1 * g()), b = Array.from({ length: n2 }, () => s2 * g()), va = vari(a), vb = vari(b), d = Math.abs(mean(a) - mean(b));
      const sp = Math.sqrt(((n1 - 1) * va + (n2 - 1) * vb) / (n1 + n2 - 2)), ea = va / n1, eb = vb / n2, df = (ea + eb) ** 2 / (ea ** 2 / (n1 - 1) + eb ** 2 / (n2 - 1));
      A.push(A[i] + (d / (sp * Math.sqrt(1 / n1 + 1 / n2)) > tq(n1 + n2 - 2))); B.push(B[i] + (d / Math.sqrt(ea + eb) > tq(df)));
    }
    const X = i => 90 + i / N * 1030, Y = p => H - 70 - p / .4 * (H - 110);
    const path = (S, q, col) => { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 20; i <= q; i += 8) i === 20 ? ctx.moveTo(X(i), Y(S[i] / i)) : ctx.lineTo(X(i), Y(S[i] / i)); ctx.stroke(); };
    return { dur: 6.5, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const q = Math.max(20, Math.round(N * clamp(t / 6)));
      k.line(90, Y(0), 1130, Y(0), P.ink, 3); k.ticks([0, 1000, 2000, 3000, 4000], X, Y(0));
      [0, .1, .2, .3, .4].forEach(v => { if (v) k.line(90, Y(v), 1130, Y(v), P.line, 2); k.text(Math.round(v * 100) + '%', 76, Y(v) + 8, { size: 23, color: P.muted, align: 'right' }); });
      k.line(90, Y(.05), 1130, Y(.05), P.blue, 3, [12, 10]); path(A, q, P.rose); path(B, q, P.green);
      k.big('Student', (100 * A[q] / q).toFixed(1) + '%', 1210, 90, P.rose); k.big('Welch', (100 * B[q] / q).toFixed(1) + '%', 1210, 250, P.green); k.big('Nominal α', '5.0%', 1210, 410, P.blue);
    } };
  });

  /* ---------- 卡方：k 個標準常態的平方和 ---------- */
  demo('b-chisq', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), g = gauss(rng(12)), K = 3, N = 4000, D = Array.from({ length: N }, () => Array.from({ length: K }, g)), Q = D.map(z => z.reduce((s, v) => s + v * v, 0));
    const col = [P.green, P.blue, P.amber], bw = .5, bins = 28, X = x => 760 + x / 14 * 860, Y = c => H - 70 - c / (.27 * N * bw) * (H - 130), ZX = z => 30 + (z + 3.4) / 6.8 * 600;
    return { dur: 8, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const slow = 4, n = t < slow ? Math.floor(t / .8) + 1 : Math.round(lerp(6, N, Math.pow(clamp((t - slow) / 3.4), 2))), i = Math.min(N, n) - 1, z = D[i], q = Q[i];
      k.text('Draw three standard normals', 30, 44, { size: 30, weight: 700 }); k.curve(phi, -3.4, 3.4, ZX, y => 260 - y / .4 * 180, P.ink, 4); k.line(30, 260, 630, 260, P.ink, 3);
      z.forEach((v, j) => { const x = ZX(clamp(v, -3.4, 3.4)); k.line(x, 260, x, 260 - phi(v) / .4 * 180, col[j], 4); k.dot(x, 260, 12, col[j]); });
      k.text('Square them and add up', 30, 356, { size: 30, weight: 700 }); let x0 = 30; z.forEach((v, j) => { const w = v * v / 14 * 600; k.box(x0, 380, Math.max(2, w), 60, 4, col[j]); x0 += w; });
      z.forEach((v, j) => k.text(`Z${'₁₂₃'[j]}² = ${(v * v).toFixed(2)}`, 30 + j * 205, 484, { size: 25, weight: 650, color: col[j] })); k.text(`Q = ${q.toFixed(2)}`, 30, 548, { size: 46, weight: 780 });
      const h = Array(bins).fill(0); for (let j = 0; j <= i; j++) { const b = Math.floor(Q[j] / bw); if (b < bins) h[b]++; }
      const grow = i < 60 ? 24 : 1; h.forEach((c, b) => { if (!c) return; const y = Math.max(60, i < 60 ? Y(0) - c * grow : Y(c)); ctx.fillStyle = '#9ccfc0'; ctx.fillRect(X(b * bw) + 1, y, X(bw) - X(0) - 2, Y(0) - y); });
      k.text('Distribution of Q', 760, 44, { size: 30, weight: 700 }); k.text(`${(i + 1).toLocaleString('en')} times so far`, 1620, 44, { size: 27, align: 'right', color: P.muted });
      k.line(760, Y(0), 1620, Y(0), P.ink, 3); k.ticks([0, 2, 4, 6, 8, 10, 12, 14], X, Y(0)); k.dot(X(Math.min(q, 14)), Y(0), 11, P.rose);
      const u = ease((t - 7.2) / .7); if (u) { ctx.globalAlpha = u; k.curve(x => N * bw * chi2pdf(x, K), .001, 14, X, Y, P.violet, 6); k.text('density of χ²(3)', X(5.2), Y(N * bw * .16), { size: 30, weight: 700, color: P.violet }); ctx.globalAlpha = 1; }
    } };
  });

  /* ---------- 骰子公不公平 ---------- */
  demo('b-dice', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), N = 120, roll = (seed, w) => { const r = rng(seed), out = []; for (let i = 0; i < N; i++) { let u = r(), j = 0; while (u >= w[j]) u -= w[j++]; out.push(j); } return out; };
    const sets = [{ name: 'Fair die', col: P.green, d: roll(5, [1, 1, 1, 1, 1, 1].map(v => v / 6 + 1e-9)) }, { name: 'Loaded die', col: P.amber, d: roll(9, [.14, .14, .14, .14, .14, .3 + 1e-9]) }];
    const pip = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]], face = (x, y, s, v, c) => { k.box(x, y, s, s, s * .22, P.white, P.ink, 3); pip[v].forEach(p => k.dot(x + s * (.25 + .25 * (p % 3)), y + s * (.25 + .25 * Math.floor(p / 3)), s * .085, c)); };
    return { dur: 7.5, draw(t) {
      ctx.clearRect(0, 0, W, H); const n = Math.max(1, Math.round(N * clamp(t / 7)));
      sets.forEach((s, q) => {
        const x0 = 20 + q * (W / 2 + 10), O = Array(6).fill(0); for (let i = 0; i < n; i++) O[s.d[i]]++;
        const E = n / 6, chi = O.reduce((a, o) => a + (o - E) ** 2 / E, 0), base = H - 110, sc = (H - 280) / 42, X = j => x0 + j * 125;
        k.text(s.name, x0, 44, { size: 32, weight: 750 }); k.text(`${n} rolls`, x0, 88, { size: 27, color: P.muted });
        k.text(`χ² = ${chi.toFixed(2)}`, x0 + 740, 58, { size: 46, weight: 780, align: 'right', color: chi > 11.07 ? P.rose : P.green }); k.text(chi > 11.07 ? 'above 11.07' : 'below 11.07', x0 + 740, 98, { size: 26, align: 'right', color: chi > 11.07 ? P.rose : P.muted, weight: 650 });
        O.forEach((o, j) => { k.box(X(j) + 8, base - o * sc, 94, o * sc, [8, 8, 0, 0], s.col); if (o * sc > 40) k.text(String(o), X(j) + 55, base - 16, { size: 26, align: 'center', color: P.white, weight: 700 }); face(X(j) + 25, base + 20, 60, j, P.ink); });
        k.line(x0, base, x0 + 745, base, P.ink, 3); k.line(x0, base - E * sc, x0 + 745, base - E * sc, P.rose, 4, [14, 10]); k.text('N/6', x0 + 756, base - E * sc + 8, { size: 25, color: P.rose, weight: 700 });
      });
    } };
  });

  /* ---------- ANOVA：組間變異與組內變異 ---------- */
  demo('b-anova', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), g = gauss(rng(31)), n = 10, col = [P.green, P.blue, P.amber];
    const e = col.map(() => { const a = Array.from({ length: n }, g), m = mean(a), s = Math.sqrt(vari(a)); return a.map(v => (v - m) / s * 5); }), off = [-.12, .05, .07], far = [-8, 1, 7];
    const Y = v => H - 60 - (v - 30) / 40 * (H - 100), X = j => 190 + j * 320;
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const u = ease((t - 1.2) / 5), mu = far.map((f, j) => 50 + lerp(off[j] * 5, f, u)), G = mean(mu), msb = n * mu.reduce((s, m) => s + (m - G) ** 2, 0) / 2, msw = 25, F = msb / msw;
      k.line(30, Y(G), 1010, Y(G), P.ink, 3, [12, 10]); k.text('Grand mean', 1024, Y(G) + 9, { size: 26, weight: 650 });
      mu.forEach((m, j) => { k.box(X(j) - 130, Y(m + 12), 260, Y(m - 12) - Y(m + 12), 24, [P.greenBg, P.blueBg, P.amberBg][j]); e[j].forEach((v, i) => k.dot(X(j) - 100 + i * 22, Y(m + v), 10, col[j])); k.line(X(j) - 120, Y(m), X(j) + 120, Y(m), col[j], 7); k.text(`Group ${j + 1}`, X(j), H - 14, { align: 'center', size: 27, weight: 700, color: col[j] }); if (Math.abs(m - G) > .8) k.line(X(j) + 142, Y(G), X(j) + 142, Y(m), P.rose, 6); });
      const bx = 1210, bar = (y, label, v, c) => { k.text(label, bx, y, { size: 27, weight: 650 }); k.box(bx, y + 16, Math.max(3, Math.min(v, 600) / 600 * 400), 44, 8, c); k.text(v.toFixed(1), bx + Math.min(v, 600) / 600 * 400 + 14, y + 48, { size: 27, weight: 700, color: c }); };
      bar(70, 'Mean square between', msb, P.rose); bar(200, 'Mean square within', msw, P.muted);
      k.text('F = between / within', bx, 350, { size: 27, color: P.muted }); k.text(F.toFixed(2), bx, 420, { size: 70, weight: 780, color: F > 3.354 ? P.rose : P.ink });
      k.text('Critical value at α = 0.05: 3.35', bx, 474, { size: 26, color: P.muted }); k.text(F > 3.354 ? 'Reject “all means are equal”' : 'No difference seen', bx, 524, { size: 29, weight: 700, color: F > 3.354 ? P.rose : P.muted });
    } };
  });

  /* ---------- 分組前後的相關 ---------- */
  demo('b-simpson', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), g = gauss(rng(3)), col = [P.green, P.blue, P.amber, P.rose, P.violet], C = [[3, 10.4], [5, 8.8], [7, 7.3], [9, 5.2], [11, 3.6]], pts = [];
    C.forEach(([a, b], j) => { for (let i = 0; i < 90; i++) { const u = g(), x = a + u, y = b + .95 * u + .9 * g(); pts.push([x, y, j]); } });
    const fit = p => { const mx = mean(p.map(q => q[0])), my = mean(p.map(q => q[1])); let sxy = 0, sxx = 0, syy = 0; p.forEach(q => { sxy += (q[0] - mx) * (q[1] - my); sxx += (q[0] - mx) ** 2; syy += (q[1] - my) ** 2; }); return { b: sxy / sxx, a: my - sxy / sxx * mx, r: sxy / Math.sqrt(sxx * syy), lo: Math.min(...p.map(q => q[0])), hi: Math.max(...p.map(q => q[0])) }; };
    const all = fit(pts), grp = C.map((_, j) => fit(pts.filter(q => q[2] === j))), X = x => 80 + x / 14.5 * 1040, Y = y => H - 60 - (y + 1) / 15.5 * (H - 80), mix = (c, u) => u <= 0 ? '#7f948d' : u >= 1 ? c : `color-mix(in srgb, ${c} ${Math.round(u * 100)}%, #7f948d)`;
    const seg = (f, u, c, w) => { const x2 = lerp(f.lo, f.hi, u); k.line(X(f.lo), Y(f.a + f.b * f.lo), X(x2), Y(f.a + f.b * x2), c, w); };
    return { dur: 6.5, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = ease((t - 2.6) / 1.2), v = ease((t - 3.8) / 1.4);
      k.line(80, Y(-1), 1130, Y(-1), P.ink, 3); k.line(80, Y(-1), 80, 20, P.ink, 3); k.text('X', 1144, Y(-1) + 8, { size: 26, weight: 700 }); k.text('Y', 66, 38, { size: 26, weight: 700, align: 'right' });
      pts.forEach(q => { ctx.globalAlpha = .75; k.dot(X(q[0]), Y(q[1]), 6.5, mix(col[q[2]], u)); }); ctx.globalAlpha = 1;
      if (t > .3) seg(all, ease((t - .3) / 1.2), P.ink, 6); if (v) grp.forEach((f, j) => seg(f, v, P.white, 13)); if (v) grp.forEach((f, j) => seg(f, v, col[j], 7));
      k.big('All together, correlation', all.r.toFixed(2).replace('-', '−'), 1210, 70, P.ink);
      ctx.globalAlpha = v; k.text('Five groups, correlation in each', 1210, 210, { size: 25, color: P.muted }); grp.forEach((f, j) => { k.dot(1224, 250 + j * 50, 11, col[j]); k.text('Group ' + (j + 1), 1250, 260 + j * 50, { size: 28 }); k.text('+' + f.r.toFixed(2), 1470, 260 + j * 50, { size: 30, weight: 750, align: 'right', color: col[j] }); }); ctx.globalAlpha = 1;
    } };
  });

  /* ---------- 基本比率謬誤：符合檢驗的一千人 ---------- */
  demo('b-crowd', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), cols = 50, rows = 20, dx = 23.5, dy = (H - 20) / rows, killer = 613, ming = 287;
    const man = (i, c, s = 1) => { const x = 16 + (i % cols) * dx, y = 6 + Math.floor(i / cols) * dy; k.dot(x, y + 7, 5.2 * s, c); k.box(x - 7 * s, y + 13, 14 * s, 13 * s, [7 * s, 7 * s, 2, 2], c); };
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const n = Math.round(1000 * Math.pow(clamp(t / 4.2), 1.6)), u = ease((t - 4.5) / .6), v = ease((t - 5.4) / .6);
      for (let i = 0; i < 1000; i++) man(i, i < n ? '#6fb8a5' : '#e3ece8');
      if (v) man(killer, P.rose, 1 + .5 * v); if (u) man(ming, P.amber, 1 + .5 * u);
      const x0 = 1240; k.big('Citizens tested', (n * 1000).toLocaleString('en'), x0, 60, P.ink); k.big('Matches (about 1 in 1000)', n.toLocaleString('en'), x0, 200, P.green);
      ctx.globalAlpha = u; k.dot(x0 + 12, 358, 13, P.amber); k.text('Xiaoming is one of them', x0 + 40, 368, { size: 30, weight: 700, color: P.amber });
      ctx.globalAlpha = v; k.dot(x0 + 12, 412, 13, P.rose); k.text('Only one is the murderer', x0 + 40, 422, { size: 30, weight: 700, color: P.rose }); k.text('Probability that it’s Xiaoming', x0, 502, { size: 27, color: P.muted }); k.text('≈ 1/1000', x0, 566, { size: 60, weight: 780, color: P.rose }); ctx.globalAlpha = 1;
    } };
  });
})();
