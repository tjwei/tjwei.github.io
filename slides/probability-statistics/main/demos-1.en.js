/* 「機率、統計與實驗」上半的計算動畫。名稱都以 a- 開頭；亂數種子固定，每次重播結果相同。
   每個 demo('名稱', …) 對應 index.html 裡的 <canvas data-demo="名稱">。 */
(() => {
  /* ---------- 共用工具 ---------- */
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const part = (t, a, b) => ease((t - a) / (b - a));           // 0 → 1，在第 a 到 b 秒之間
  const mix = (a, b, k) => a + (b - a) * k;
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  const fact = n => n < 2 ? 1 : n * fact(n - 1);
  const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
  const npdf = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s / Math.sqrt(2 * Math.PI);
  const GL = { green: '#bfe0d3', blue: '#c6dcf3', amber: '#f3dba8', rose: '#f2c9cf', violet: '#dccff2' };

  const pen = (ctx, P) => {
    const text = (s, x, y, size = 28, color = P.muted, align = 'center', weight = 500) => { ctx.font = `${weight} ${size}px ${P.sans}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); };
    const line = (x1, y1, x2, y2, color = P.ink, w = 3, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    const dot = (x, y, r, color, edge) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke(); } };
    const box = (x, y, w, h, fill, edge, lw = 3, r = 8) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const curve = (f, a, b, X, Y, color, w = 5, n = 160) => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; ctx[i ? 'lineTo' : 'moveTo'](X(x), Y(f(x))); } ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); };
    const person = (x, y, s, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y - s * .62, s * .34, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y + s * .3, s * .52, Math.PI, 0); ctx.lineTo(x + s * .52, y + s * .42); ctx.lineTo(x - s * .52, y + s * .42); ctx.fill(); };
    const die = (x, y, s, n, fill = '#fff', edge = P.ink) => { box(x - s / 2, y - s / 2, s, s, fill, edge, s / 16, s * .2); const d = s * .26, at = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }[n]; at.forEach(([i, j]) => dot(x + i * d, y + j * d, s * .085, edge)); };
    return { text, line, dot, box, curve, person, die };
  };

  /* ---------- 檢查 100 張相片 ---------- */
  demo('a-photos', ({ ctx, W, H, P }) => { const g = pen(ctx, P), s = 58, gap = 8, x0 = (W - 10 * s - 9 * gap) / 2; return { dur: 4, draw(t) {
    ctx.clearRect(0, 0, W, H); const n = Math.floor(100 * clamp(t / 3.6));
    for (let i = 0; i < 100; i++) {
      const x = x0 + i % 10 * (s + gap), y = 6 + Math.floor(i / 10) * (s + gap), ok = i < n;
      g.box(x, y, s, s, ok ? P.greenBg : '#fff', ok ? P.green : P.line, 3, 9);
      ctx.fillStyle = ok ? GL.green : P.line; ctx.beginPath(); ctx.moveTo(x + 8, y + s - 9); ctx.lineTo(x + 24, y + 26); ctx.lineTo(x + 36, y + 40); ctx.lineTo(x + 42, y + 33); ctx.lineTo(x + s - 8, y + s - 9); ctx.fill(); g.dot(x + 42, y + 16, 5.5, ok ? P.green : P.line);
    }
    g.text(`${n} checked`, x0, H - 14, 34, P.ink, 'left', 700); g.text('0 violations', x0 + 10 * s + 9 * gap, H - 14, 34, P.rose, 'right', 700);
  } }; });

  /* ---------- 五種抽樣方法 ---------- */
  demo('a-sampling', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(20), cols = 8, rows = 8, all = [...Array(64).keys()], grade = i => Math.floor(i / 16), col = ['green', 'blue', 'amber', 'violet'];
    const pick = (a, k) => { a = [...a]; const o = []; while (o.length < k) o.push(...a.splice(Math.floor(r() * a.length), 1)); return o; };
    const start = Math.floor(r() * 5), two = pick([0, 1, 2, 3], 2);
    const near = i => (i % cols - 7) ** 2 + (Math.floor(i / cols) - 7) ** 2;
    const M = [
      ['Simple random', 'simple random', pick(all, 12), 'Everyone equally likely'],
      ['Systematic', 'systematic', all.filter(i => i % 5 === start), 'Random start, every 5th'],
      ['Stratified', 'stratified', [0, 1, 2, 3].flatMap(k => pick(all.filter(i => grade(i) === k), 3)), '3 from each year'],
      ['Cluster', 'cluster', all.filter(i => two.includes(grade(i))), 'All in the chosen years'],
      ['Convenience', 'convenience', [...all].sort((a, b) => near(a) - near(b)).slice(0, 12), 'The first 12 you meet'],
    ];
    const pw = W / 5, c = 35;
    return { dur: 7.5, draw(t) {
      ctx.clearRect(0, 0, W, H);
      M.forEach(([zh, en, sel, note], m) => {
        const x0 = m * pw + (pw - cols * c) / 2 + c / 2, y0 = 150, tt = (t - m * 1.4) / 1.3, n = Math.floor(sel.length * clamp(tt * 1.05)), on = new Set(sel.slice(0, n));
        g.text(zh, m * pw + pw / 2, 46, 36, P.ink, 'center', 700); g.text('sampling', m * pw + pw / 2, 84, 26, P.muted);
        g.box(m * pw + 8, 108, pw - 16, 8 * 46 + 34, '#fff', m === 2 || m === 3 ? P.line : P.line, 3, 16);
        all.forEach(i => { const q = Math.floor(i / cols), x = x0 + i % cols * c, y = y0 + q * 46, k = col[grade(i)], hit = on.has(i); if (hit) g.dot(x, y - 2, 19, GL[k]); g.person(x, y, hit ? 25 : 21, hit ? P[k] : '#cfdcd7'); });
        if (m === 4) { g.box(x0 + 7 * c - 4, y0 + 7 * 46 + 22, 26, 0); }
        g.text(note, m * pw + pw / 2, 558, 27, P.body, 'center', 500);
      });
      ['Freshman', 'Sophomore', 'Junior', 'Senior'].forEach((s, k) => { const x = W / 2 - 400 + k * 220; g.person(x, 614, 26, P[col[k]]); g.text(s, x + 24, 622, 28, P[col[k]], 'left', 700); });
    } };
  });

  /* ---------- 抽樣誤差與抽樣偏差 ---------- */
  demo('a-bias', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(7), pop = [...Array(400)].map(() => 50 + 10 * gauss(r)), mu = mean(pop), N = 60, n = 10;
    const draw1 = biased => { let s = 0, k = 0; while (k < n) { const v = pop[Math.floor(r() * pop.length)]; if (biased && r() > 1 / (1 + Math.exp(-(v - 52) / 5))) continue; s += v; k++; } return s / n; };
    const A = [...Array(N)].map(() => draw1(false)), B = [...Array(N)].map(() => draw1(true));
    const X = v => 60 + (v - 40) / 25 * (W - 120), bin = .75;
    const lane = (V, y, color, light, name, note, t) => {
      g.line(40, y, W - 40, y, P.ink, 3); const stack = {};
      const k = clamp(t / 4.6) * (N + 4);
      V.forEach((v, i) => { if (i > k) return; const b = Math.round(v / bin), h = stack[b] = (stack[b] || 0) + 1, f = ease((k - i) / 4); g.dot(X(b * bin), mix(y - 112, y - 13 - (h - 1) * 23, f), 11, color, '#fff'); });
      g.text(name, 50, y - 168, 36, color, 'left', 700); g.text(note, 50, y - 128, 28, P.body, 'left');
      if (t > 4.6) { ctx.globalAlpha = part(t, 4.6, 5.2); const m = mean(V); g.line(X(m), y + 6, X(m), y + 26, color, 6); g.text(`Center of sample means ${m.toFixed(1)}`, X(m) + 14, y + 38, 28, color, 'left', 700); ctx.globalAlpha = 1; }
    };
    return { dur: 5.4, draw(t) {
      ctx.clearRect(0, 0, W, H);
      g.line(X(mu), 54, X(mu), H - 52, P.amber, 4, [12, 10]); g.text(`Population mean μ = ${mu.toFixed(1)}`, X(mu), 36, 30, P.amber, 'center', 700);
      lane(A, 270, P.green, GL.green, 'Sampling error', 'Varies, but around μ', t); lane(B, 550, P.rose, GL.rose, 'Sampling bias', 'Large values are favored', t);
    } };
  });

  /* ---------- 直方圖：100 個身高，改變組距 ---------- */
  demo('a-hist', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), rep = (v, k) => Array(k).fill(v);
    const D = [60, 60.5, 61, 61, 61.5, ...rep(63.5, 3), ...rep(64, 7), ...rep(64.5, 8), ...rep(66, 10), ...rep(66.5, 11), ...rep(67, 12), ...rep(67.5, 7), ...rep(68, 2), ...rep(69, 10), ...rep(69.5, 5), ...rep(70, 6), ...rep(70.5, 3), ...rep(71, 3), ...rep(72, 3), ...rep(72.5, 2), 73, 73.5, 74];
    const r = rng(3), O = D.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(a => a[1]), lo = 59.95, hi = 75.95, L = 90, B = H - 90;
    const X = v => L + (v - lo) / (hi - lo) * (W - L - 30), Y = c => B - c / 60 * (B - 70);
    const count = (w, data) => { const c = Array(Math.round((hi - lo) / w)).fill(0); data.forEach(v => c[Math.floor((v - lo) / w)]++); return c; };
    const bars = (w, data, a, k = 1) => { ctx.globalAlpha = a; count(w, data).forEach((c, i) => { if (!c) return; const x = X(lo + i * w), y = Y(c * k); g.box(x + 1.5, y, X(lo + w) - X(lo) - 3, B - y, P.green, null, 0, 4); if (k === 1 && a === 1) g.text(c, x + (X(lo + w) - X(lo)) / 2, y - 10, 26, P.ink, 'center', 700); }); ctx.globalAlpha = 1; };
    const plan = [[3.2, 2], [4.4, 1], [6.0, 4], [7.6, 2]];
    return { dur: 8.2, draw(t) {
      ctx.clearRect(0, 0, W, H);
      for (let c = 0; c <= 60; c += 10) { g.line(L, Y(c), W - 30, Y(c), P.line, 2); g.text(c, L - 14, Y(c) + 9, 24, P.muted, 'right'); }
      let w = 2;
      if (t < plan[1][0]) { const n = Math.floor(100 * clamp(t / 3)); bars(2, O.slice(0, n), 1); if (n < 100 && n) { const v = O[n], f = (100 * t / 3) % 1; g.dot(X(v), mix(60, 200, f), 10, P.amber); } }
      else { const i = plan.findLastIndex(p => t >= p[0]), k = part(t, plan[i][0], plan[i][0] + .5); w = plan[i][1]; if (k < 1) bars(plan[i - 1][1], O, 1 - k, .999); bars(w, O, k, k < 1 ? k : 1); }
      g.line(L, B, W - 30, B); for (let v = lo; v < hi + .1; v += 2) g.text(v.toFixed(2), X(v), B + 34, 23, P.muted);
      g.text('Heights (inches)', (L + W) / 2, H - 14, 27, P.ink); g.text('Frequency', L + 6, 42, 27, P.ink, 'left');
      g.box(W - 330, 14, 290, 62, P.amberBg, GL.amber, 3, 31); g.text(`width = ${w} in`, W - 185, 56, 34, P.amber, 'center', 700);
    } };
  });

  /* ---------- 盒鬚圖：40 個排序後的身高 ---------- */
  demo('a-box', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), D = '59 60 61 62 62 63 63 64 64 64 65 65 65 65 65 65 65 65 65 66 66 67 67 68 68 69 70 70 70 70 70 71 71 72 72 73 74 74 75 77'.split(' ').map(Number);
    const med = a => (a[a.length / 2 - 1] + a[a.length / 2]) / 2, q = [D[0], med(D.slice(0, 20)), med(D), med(D.slice(20)), D[39]], names = ['Min', 'Q1', 'Median', 'Q3', 'Max'];
    const X = v => 70 + (v - 58) / 20 * (W - 140), top = 350, by = 470, bh = 104, quarter = ['green', 'blue', 'amber', 'violet'];
    return { dur: 6.4, draw(t) {
      ctx.clearRect(0, 0, W, H); const st = {}, n = 45 * clamp(t / 2);
      D.forEach((v, i) => { if (i > n) return; const h = st[v] = (st[v] || 0) + 1, f = ease((n - i) / 5); g.dot(X(v), mix(0, top - 18 - (h - 1) * 34, f), 15, t > 2.4 ? P[quarter[Math.floor(i / 10)]] : '#9db4ac', '#fff'); });
      g.line(50, top, W - 50, top); for (let v = 58; v <= 78; v += 2) g.text(v, X(v), top + 32, 24);
      const show = [[2, 2.6], [1, 3.3], [3, 3.3], [0, 4.8], [4, 4.8]];
      if (t > 3.6) { const k = part(t, 3.7, 4.4), a = mix(X(q[2]), X(q[1]), k), b = mix(X(q[2]), X(q[3]), k); g.box(a, by - bh / 2, b - a, bh, P.greenBg, P.green, 6, 8); }
      if (t > 4.5) { const k = part(t, 4.5, 5.3), a = mix(X(q[1]), X(q[0]), k), b = mix(X(q[3]), X(q[4]), k); g.line(X(q[1]) - 3, by, a, by, P.ink, 6); g.line(X(q[3]) + 3, by, b, by, P.ink, 6); if (k > .95) { g.line(a, by - 30, a, by + 30, P.ink, 6); g.line(b, by - 30, b, by + 30, P.ink, 6); } }
      show.forEach(([i, t0]) => { if (t < t0) return; ctx.globalAlpha = part(t, t0, t0 + .4); const c = i === 2 ? P.amber : P.ink; if (i === 2) g.line(X(q[2]), by - bh / 2 + 3, X(q[2]), by + bh / 2 - 3, P.amber, 8); if (i > 0 && i < 4) g.line(X(q[i]), top + 46, X(q[i]), by - bh / 2 - 6, i === 2 ? P.amber : P.green, 3, [8, 8]); const dx = i === 1 ? -14 : 0; g.text(names[i], X(q[i]) + dx, by + 96, 28, c, 'center', 700); g.text(q[i], X(q[i]) + dx, by + 134, 32, c, 'center', 700); ctx.globalAlpha = 1; });
    } };
  });

  /* ---------- 異常值拉走平均，拉不動中位數 ---------- */
  demo('a-mean', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), D = [22, 24, 25, 27, 28, 30, 31, 33], X = v => 60 + (v - 15) / 85 * (W - 120), y = 260;
    return { dur: 5, draw(t) {
      ctx.clearRect(0, 0, W, H); const o = mix(35, 92, part(t, .8, 4.2)), all = [...D, o].sort((a, b) => a - b), m = mean(all), md = all[4];
      g.line(40, y, W - 40, y); for (let v = 20; v <= 100; v += 10) { g.line(X(v), y, X(v), y + 10); g.text(v, X(v), y + 42, 26); }
      D.forEach(v => g.dot(X(v), y - 20, 17, P.green, '#fff')); g.dot(X(o), y - 20, 20, P.rose, '#fff');
      const hx = X(o); if (t > .5) { g.text('Outlier', hx - 6, y - 60, 32, P.rose, 'center', 700); if (t < 4.2) { g.line(hx + 34, y - 20, hx + 78, y - 20, P.rose, 5); g.line(hx + 78, y - 20, hx + 64, y - 32, P.rose, 5); g.line(hx + 78, y - 20, hx + 64, y - 8, P.rose, 5); } }
      const mark = (v, c, s, yy, up) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X(v), up ? y - 48 : y + 58); ctx.lineTo(X(v) - 20, up ? y - 84 : y + 94); ctx.lineTo(X(v) + 20, up ? y - 84 : y + 94); ctx.fill(); g.text(s, X(v), yy, 36, c, 'center', 700); };
      mark(md, P.blue, `Median ${md.toFixed(0)}`, y - 104, true); mark(m, P.amber, `Mean ${m.toFixed(1)}`, y + 140, false);
    } };
  });

  /* ---------- 標準差：同樣的中心，不同的離散度 ---------- */
  demo('a-sd', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), Z = [-1.7, -1.1, -.7, -.3, 0, .2, .6, .9, 1.3], z = Z.map(v => v - mean(Z)), X = v => W / 2 + v * 12.4, R = [[4, 'green'], [10, 'blue'], [22, 'violet']];
    return { dur: 3.6, draw(t) {
      ctx.clearRect(0, 0, W, H); g.line(X(0), 44, X(0), H - 10, P.amber, 4, [12, 10]); g.text('Mean', X(0), 32, 30, P.amber, 'center', 700);
      R.forEach(([k, c], i) => { const y = 150 + i * 180, f = k * part(t, .3 + i * .5, 2.2 + i * .5), v = z.map(a => a * f), s = sd(v); g.box(X(-s), y - 44, Math.max(X(s) - X(-s), 2), 88, { green: P.greenBg, blue: P.blueBg, violet: P.violetBg }[c], GL[c], 3, 14); g.line(40, y, W - 40, y, P.line, 3); v.forEach(a => g.dot(X(a), y, 15, P[c], '#fff')); g.text(`s = ${s.toFixed(1)}`, 40, y - 56, 38, P[c], 'left', 700); });
    } };
  });

  /* ---------- 擲骰子：平均值走向 3.5 ---------- */
  demo('a-dice', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(328), N = 1000, roll = [...Array(N)].map(() => 1 + Math.floor(6 * r())), avg = []; roll.reduce((s, v, i) => (avg[i] = (s + v) / (i + 1), s + v), 0);
    const L = 420, R = W - 40, T = 50, B = H - 90, X = n => L + Math.log10(n) / 3 * (R - L), Y = v => B - (v - 1) / 5 * (B - T);
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const n = Math.max(1, Math.min(N, Math.floor(10 ** (3 * clamp(t / 5.6)))));
      for (let v = 1; v <= 6; v++) { g.line(L, Y(v), R, Y(v), P.line, 2); g.text(v, L - 18, Y(v) + 9, 26, P.muted, 'right'); }
      g.line(L, B, R, B); [1, 10, 100, 1000].forEach(k => { g.line(X(k), B, X(k), B + 10); g.text(k.toLocaleString(), X(k), B + 42, 26); }); g.text('Number of rolls (log scale)', (L + R) / 2, H - 8, 26, P.ink);
      g.line(L, Y(3.5), R, Y(3.5), P.amber, 4, [12, 10]); g.text('E[X] = 3.5', R - 6, Y(3.5) - 18, 32, P.amber, 'right', 700);
      ctx.beginPath(); for (let i = 1; i <= n; i++) ctx[i > 1 ? 'lineTo' : 'moveTo'](X(i), Y(avg[i - 1])); ctx.strokeStyle = P.green; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke(); g.dot(X(n), Y(avg[n - 1]), 11, P.green, '#fff');
      ctx.save(); ctx.translate(160, 170); ctx.rotate(t < 5.6 ? Math.sin(t * 7) * .12 : 0); g.die(0, 0, 190, roll[n - 1], P.greenBg, P.green); ctx.restore();
      g.text(`Roll ${n.toLocaleString()}`, 160, 330, 34, P.ink, 'center', 700); g.text('Average so far', 160, 400, 30, P.muted); g.text(avg[n - 1].toFixed(2), 160, 480, 76, P.green, 'center', 780);
    } };
  });

  /* ---------- 平移與縮放對變異數的影響 ---------- */
  demo('a-varscale', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), X = v => W * .3 + v * 78, hgt = 128;
    return { dur: 4, draw(t) {
      ctx.clearRect(0, 0, W, H); const k1 = part(t, .4, 1.8), k2 = part(t, 2, 3.6);
      const row = (y, m, s, c, name, v) => { g.line(20, y, W - 20, y, P.ink, 3); const Y = f => y - f * hgt / .4; ctx.beginPath(); ctx.moveTo(X(m - 3.4 * s), y); for (let i = 0; i <= 80; i++) { const x = m - 3.4 * s + 6.8 * s * i / 80; ctx.lineTo(X(x), Y(npdf(x, m, s))); } ctx.lineTo(X(m + 3.4 * s), y); ctx.fillStyle = GL[c]; ctx.fill(); g.curve(x => npdf(x, m, s), m - 3.4 * s, m + 3.4 * s, X, Y, P[c], 5); g.line(X(m - s), y + 18, X(m + s), y + 18, P[c], 7); g.text('±σ', X(m), y + 50, 25, P[c], 'center', 700); g.text(name, W - 24, y - 88, 36, P[c], 'right', 700); g.text(v, W - 24, y - 42, 30, P.body, 'right', 600); };
      row(160, 0, 1, 'green', 'X', 'Var = 1'); row(370, 2.4 * k1, 1, 'blue', 'X + a', 'Var = 1'); const s = 1 + k2; row(580, 0, s, 'violet', `aX, a = ${s.toFixed(1)}`, `Var = ${(s * s).toFixed(2)}`);
    } };
  });

  /* ---------- 條件機率：把 B 放大成整個世界 ---------- */
  demo('a-cond', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(5), pB = .4, aB = .75, aN = 1 / 3, N = 400, S = 560, x0 = 20, y0 = 40;
    const D = [...Array(N)].map(() => [r(), r()]), inB = d => d[1] < pB, inA = d => d[0] < (inB(d) ? aB : aN), nB = D.filter(inB).length, nAB = D.filter(d => inB(d) && inA(d)).length;
    return { dur: 5.6, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = part(t, 2.4, 4.2), hB = mix(S * pB, S, k), n = N * clamp(t / 1.8), rest = 1 - k;
      ctx.save(); ctx.beginPath(); ctx.rect(x0 - 4, y0 - 4, S + 8, S + 8); ctx.clip();
      g.box(x0, y0, S, hB, P.blueBg, null, 0, 0); g.box(x0, y0, S * aB, hB, GL.blue, null, 0, 0);
      ctx.globalAlpha = rest; g.box(x0, y0 + hB, S, S * (1 - pB), P.gray, null, 0, 0); g.box(x0, y0 + hB, S * aN, S * (1 - pB), GL.amber, null, 0, 0); ctx.globalAlpha = 1;
      D.forEach((d, i) => { if (i > n) return; const b = inB(d), y = b ? d[1] / pB * hB : hB + (d[1] - pB) * S; ctx.globalAlpha = b ? 1 : rest; g.dot(x0 + d[0] * S, y0 + y, 6, inA(d) ? (b ? P.blue : P.amber) : '#9db4ac'); }); ctx.globalAlpha = 1; ctx.restore();
      g.box(x0, y0, S, S, null, P.ink, 5, 4); if (rest > 0) { ctx.globalAlpha = rest; g.line(x0, y0 + hB, x0 + S, y0 + hB, P.blue, 5); ctx.globalAlpha = 1; }
      const L = S + 70; g.text('B', L, y0 + 60, 50, P.blue, 'left', 750); g.text(`${nB} points, P(B) ≈ ${(nB / N).toFixed(2)}`, L + 60, y0 + 56, 34, P.body, 'left');
      g.text('A AND B', L, y0 + 150, 38, P.blue, 'left', 750); g.text(`${nAB} points, P(A AND B) ≈ ${(nAB / N).toFixed(2)}`, L, y0 + 200, 34, P.body, 'left');
      if (t > 4) { ctx.globalAlpha = part(t, 4, 4.8); g.box(L - 10, y0 + 260, W - L, 210, P.blueBg, GL.blue, 3, 22); g.text('Look only inside B', L + 24, y0 + 316, 34, P.blue, 'left', 700); g.text(`P(A | B) ≈ ${nAB} / ${nB}`, L + 24, y0 + 376, 40, P.ink, 'left', 700); g.text(`≈ ${(nAB / nB).toFixed(2)}`, L + 24, y0 + 436, 48, P.blue, 'left', 780); ctx.globalAlpha = 1; }
      g.text(k < .5 ? 'The square is all outcomes, dark is A' : 'Now the square is B, dark is A', x0 + S / 2, H - 6, 30, P.muted);
    } };
  });

  /* ---------- 落球板：10 次成功或失敗 ---------- */
  demo('a-galton', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(42), n = 10, N = 400, dx = 66, dy = 32, cx = W / 2, top = 46, floor = H - 84, binTop = top + n * dy + 26;
    const B = [...Array(N)].map(() => { const p = [0]; for (let i = 0; i < n; i++) p.push(p[i] + (r() < .5 ? 0 : 1)); return p; }), per = (floor - binTop - 34) / (N * .27), fall = 1.5, gap = 5 / N;
    const at = (row, k) => cx + (k - row / 2) * dx;
    return { dur: 6.6, draw(t) {
      ctx.clearRect(0, 0, W, H); const c = Array(n + 1).fill(0), fly = [];
      B.forEach((p, i) => { const u = (t - i * gap) / fall; if (u >= 1) c[p[n]]++; else if (u >= 0) fly.push([p, u]); });
      for (let i = 0; i < n; i++) for (let k = 0; k <= i; k++) g.dot(at(i, k), top + i * dy, 6, '#9db4ac');
      c.forEach((v, k) => { const h = v * per; if (v) g.box(at(n, k) - dx / 2 + 4, floor - h, dx - 8, h, P.green, null, 0, 5); if (v) g.text(v, at(n, k), Math.min(floor - h, t > 5.6 ? floor - N * choose(n, k) / 2 ** n * per : floor) - 10, 24, P.ink, 'center', 700); g.text(k, at(n, k), floor + 32, 26, P.muted); });
      g.line(at(n, 0) - dx / 2, floor, at(n, n) + dx / 2, floor);
      fly.forEach(([p, u]) => { const s = u * (n + 1), i = Math.min(n - 1, Math.floor(s)), f = clamp(s - i); if (s < n) g.dot(mix(at(i, p[i]), at(i + 1, p[i + 1]), f), top - 14 + i * dy + dy * f - 14 * Math.sin(Math.PI * f), 8, P.amber); else g.dot(at(n, p[n]), mix(top + n * dy - 14, floor - c[p[n]] * per, f), 8, P.amber); });
      if (t > 5.6) { ctx.globalAlpha = part(t, 5.8, 6.5); for (let k = 0; k <= n; k++) { const e = N * choose(n, k) / 2 ** n; g.line(at(n, k) - dx / 2 + 4, floor - e * per, at(n, k) + dx / 2 - 4, floor - e * per, P.rose, 5); } g.text('Red: 400 × B(10, ½)', 8, 40, 27, P.rose, 'left', 700); ctx.globalAlpha = 1; }
      g.text(`${c.reduce((a, b) => a + b, 0)} balls`, W - 8, 40, 32, P.ink, 'right', 700); g.text('Number of bounces to the right', cx, H - 12, 26, P.ink);
    } };
  });

  /* ---------- 無記憶性：失敗 5 次之後，剩下的分佈長得一樣 ---------- */
  demo('a-memless', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), p = .2, k0 = 5, L = 70, B = H - 80, M = 20, X = k => L + (k - .5) / M * (W - L - 20), w = (W - L - 20) / M, Y = v => B - v / .22 * (B - 80), f = n => (1 - p) ** (n - 1) * p;
    return { dur: 5.6, draw(t) {
      ctx.clearRect(0, 0, W, H); const fade = part(t, 1, 1.8), grow = part(t, 2, 3), slide = part(t, 3.4, 4.8), q = (1 - p) ** k0;
      [0, .05, .1, .15, .2].forEach(v => { g.line(L, Y(v), W - 20, Y(v), P.line, 2); g.text(v.toFixed(2), L - 10, Y(v) + 8, 22, P.muted, 'right'); });
      for (let k = 1; k <= M; k++) { ctx.globalAlpha = 1 - .75 * Math.max(fade * (k <= k0), slide * (k <= k0)); if (k <= k0) { g.box(X(k) - w / 2 + 5, Y(f(k)), w - 10, B - Y(f(k)), '#9db4ac', null, 0, 5); } ctx.globalAlpha = 1; }
      for (let k = k0 + 1; k <= M + k0; k++) { const v = f(k) * mix(1, 1 / q, grow), x = X(k - k0 * slide); if (x > W - 20 - w / 2 + 6) continue; g.box(x - w / 2 + 5, Y(v), w - 10, B - Y(v), P.green, null, 0, 5); }
      if (slide > .98) { ctx.strokeStyle = P.amber; for (let k = 1; k <= M; k++) g.line(X(k) - w / 2 + 5, Y(f(k)), X(k) + w / 2 - 5, Y(f(k)), P.amber, 6); }
      g.line(L, B, W - 20, B); for (let k = 1; k <= M; k++) g.text(k, X(k), B + 34, 24, P.muted);
      g.text(slide > .5 ? 'How many more trials from now on' : 'Trial of the first success', (L + W) / 2, H - 8, 27, P.ink);
      const s = t < 1 ? 'P(X = n), p = 0.2' : t < 2 ? '5 failures so far' : t < 3.4 ? 'Recalculate given this condition' : slide < .98 ? 'Forget the 5 failures' : 'Orange: the original P(X = n), a perfect match'; g.text(s, W - 24, 48, 34, slide > .98 ? P.amber : P.green, 'right', 700);
    } };
  });

  /* ---------- 地磚上的口香糖：卜瓦松 ---------- */
  demo('a-gum', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(12), C = 12, R = 9, T = C * R, lam = 2, N = T * lam, s = 66, D = [...Array(N)].map(() => [r() * C, r() * R, 5 + 3 * r()]), cell = d => Math.floor(d[0]) + C * Math.floor(d[1]);
    const L = C * s + 130, B = H - 84, KM = 8, w = (W - L - 20) / KM, Y = v => B - v / .32 * (B - 90), pois = k => Math.exp(-lam) * lam ** k / fact(k);
    return { dur: 5.4, draw(t) {
      ctx.clearRect(0, 0, W, H); const n = Math.floor(N * clamp(t / 4.4)), c = Array(T).fill(0); D.slice(0, n).forEach(d => c[cell(d)]++);
      for (let i = 0; i < T; i++) g.box(8 + i % C * s + 2, 8 + Math.floor(i / C) * s + 2, s - 4, s - 4, '#e9efed', '#d3dfda', 2, 5);
      D.slice(0, n).forEach(([x, y, q]) => { const cl = v => Math.floor(v) + clamp(v % 1, .14, .86); g.dot(8 + cl(x) * s, 8 + cl(y) * s, q + 2, P.rose, '#fff'); });
      g.text(`${T} stones, ${n} pieces of gum`, 8 + C * s / 2, H - 14, 32, P.ink, 'center', 700);
      [0, .1, .2, .3].forEach(v => { g.line(L, Y(v), W - 20, Y(v), P.line, 2); g.text(v.toFixed(1), L - 12, Y(v) + 8, 24, P.muted, 'right'); });
      for (let k = 0; k < KM; k++) { const v = c.filter(a => a === k).length / T, x = L + k * w; if (v) g.box(x + 6, Y(Math.min(v, .33)), w - 12, B - Y(Math.min(v, .33)), GL.rose, P.rose, 3, 5); g.text(k, x + w / 2, B + 34, 26, P.muted); }
      g.line(L, B, W - 20, B); g.text('Pieces on one stone', (L + W - 20) / 2, H - 10, 27, P.ink); g.text('Share of stones', L, 40, 27, P.rose, 'left', 700);
      if (t > 4.4) { ctx.globalAlpha = part(t, 4.5, 5.2); for (let k = 0; k < KM; k++) { const x = L + (k + .5) * w; if (k) g.line(x - w, Y(pois(k - 1)), x, Y(pois(k)), P.green, 4); } for (let k = 0; k < KM; k++) g.dot(L + (k + .5) * w, Y(pois(k)), 10, P.green, '#fff'); g.text('Poisson λ = 2', W - 24, 40, 32, P.green, 'right', 700); ctx.globalAlpha = 1; }
    } };
  });

  /* ---------- 二項分佈的極限 ---------- */
  demo('a-limit', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), lam = 4, S = [5, 10, 20, 50, 200, 1000], K = 14, L = 90, B = H - 84, w = (W - L - 20) / K, Y = v => B - v / .42 * (B - 90), pois = k => Math.exp(-lam) * lam ** k / fact(k);
    const b = (n, k) => { if (k > n) return 0; const p = lam / n; return choose(n, k) * p ** k * (1 - p) ** (n - k); };
    return { dur: 6.4, draw(t) {
      ctx.clearRect(0, 0, W, H); const i = Math.min(S.length - 1, Math.floor(t / 1.1)), f = i ? part(t, i * 1.1, i * 1.1 + .5) : 1, n = S[i];
      [0, .1, .2, .3, .4].forEach(v => { g.line(L, Y(v), W - 20, Y(v), P.line, 2); g.text(v.toFixed(1), L - 12, Y(v) + 8, 24, P.muted, 'right'); });
      for (let k = 0; k < K; k++) { const v = mix(b(S[Math.max(0, i - 1)], k), b(n, k), f), x = L + k * w; g.box(x + 5, Y(v), w - 10, B - Y(v), GL.blue, P.blue, 3, 5); g.text(k, x + w / 2, B + 34, 26, P.muted); }
      for (let k = 1; k < K; k++) g.line(L + (k - .5) * w, Y(pois(k - 1)), L + (k + .5) * w, Y(pois(k)), P.rose, 4); for (let k = 0; k < K; k++) g.dot(L + (k + .5) * w, Y(pois(k)), 9, P.rose, '#fff');
      g.line(L, B, W - 20, B); g.text('k', (L + W) / 2, H - 10, 28, P.ink);
      g.text(`Binomial n = ${n.toLocaleString()}, p = λ/n = ${lam / n}`, W - 24, 46, 34, P.blue, 'right', 700); g.text('Poisson λ = 4', W - 24, 94, 32, P.rose, 'right', 700);
    } };
  });

  /* ---------- 等待時間與次數：指數與卜瓦松 ---------- */
  demo('a-events', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(9), lam = 2, U = 600, E = []; for (let x = 0; ;) { x += -Math.log(1 - r()) / lam; if (x >= U) break; E.push(x); }
    const gaps = E.map((x, i) => x - (i ? E[i - 1] : 0)), cnt = Array(U).fill(0); E.forEach(x => cnt[Math.floor(x)]++);
    const L = 40, R = W - 40, X = v => L + v / 10 * (R - L), ty = 120, B = H - 70, T = 320, half = W / 2 - 40;
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const s = 10 * clamp(t / 3.2), u = t < 3.2 ? s : mix(10, U, ((t - 3.2) / 2.6 > 1 ? 1 : (t - 3.2) / 2.6) ** 2);
      g.line(L, ty, R, ty, P.ink, 4); for (let i = 0; i <= 10; i++) { g.line(X(i), ty - 40, X(i), ty + 16, P.line, 3); if (i < 10 && s >= i + 1) g.text(`${cnt[i]}`, X(i + .5), ty + 48, 28, P.blue, 'center', 700); }
      E.forEach(x => { if (x < s) g.dot(X(x), ty, 12, P.rose, '#fff'); }); if (s < 10) g.line(X(s), ty - 50, X(s), ty + 24, P.amber, 5);
      g.text('Each red dot is one event, on average λ = 2 per unit time', L, 48, 30, P.ink, 'left', 700);
      const ne = E.filter(x => x < u), gp = gaps.slice(0, ne.length), cu = cnt.slice(0, Math.floor(u));
      const hist = (x0, vals, nb, bw, dens, fn, c, title, xl, disc) => {
        const w = half / nb, m = vals.length || 1, Y = v => B - v / dens * (B - T);
        for (let i = 0; i < nb; i++) { const k = vals.filter(v => disc ? v === i : Math.floor(v / bw) === i).length, v = Math.min(k / m / bw, dens * 1.02); if (k) g.box(x0 + i * w + 3, Y(v), w - 6, B - Y(v), GL[c], P[c], 3, 5); if (disc || i % 2 === 0) g.text(disc ? i : (i * bw).toFixed(1), x0 + (i + (disc ? .5 : 0)) * w, B + 30, 23, P.muted); }
        g.line(x0, B, x0 + half, B); g.text(title, x0, T - 34, 32, P[c], 'left', 700); g.text(xl, x0 + half, B + 62, 25, P.ink, 'right');
        if (t > 5) { ctx.globalAlpha = part(t, 5.2, 5.8); if (disc) { for (let i = 0; i < nb; i++) { if (i) g.line(x0 + (i - .5) * w, Y(fn(i - 1)), x0 + (i + .5) * w, Y(fn(i)), P.ink, 4); } for (let i = 0; i < nb; i++) g.dot(x0 + (i + .5) * w, Y(fn(i)), 8, P.ink); } else g.curve(fn, 0, nb * bw, v => x0 + v / bw * w, Y, P.ink, 5); ctx.globalAlpha = 1; }
      };
      hist(20, gp, 10, .25, 2.05, v => lam * Math.exp(-lam * v), 'rose', 'Time between events: exponential, mean μ = ½', 'Gap', false);
      hist(W / 2 + 20, cu, 8, 1, .32, k => Math.exp(-lam) * lam ** k / fact(k), 'blue', 'Events per unit time: Poisson λ = 1/μ = 2', 'Count', true);
    } };
  });

  /* ---------- 68–95–99.7：1000 個隨機點 ---------- */
  demo('a-rule', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(78), N = 1000, D = [...Array(N)].map(() => gauss(r)), X = z => W / 2 + z * (W - 60) / 7.4, B = H - 70, bin = .2, per = 5.6, zone = z => Math.abs(z) < 1 ? 'green' : Math.abs(z) < 2 ? 'blue' : 'rose';
    return { dur: 5, draw(t) {
      ctx.clearRect(0, 0, W, H); const n = Math.floor(N * clamp(t / 4.4) ** 1.5), c = {}, w = X(bin) - X(0), d = D.slice(0, n); d.forEach(z => { const b = Math.floor(z / bin + 1e-9); c[b] = (c[b] || 0) + 1; });
      [1, 2, 3].forEach(k => [-k, k].forEach(z => g.line(X(z), 40, X(z), B, P.line, 3, [8, 8])));
      Object.entries(c).forEach(([b, v]) => { const k = zone((+b + .5) * bin); g.box(X(b * bin) + 1.5, B - v * per, w - 3, v * per, GL[k], P[k], 2, 3); });
      if (t > 4.4) { ctx.globalAlpha = part(t, 4.4, 5); g.curve(z => N * bin * npdf(z), -3.6, 3.6, X, v => B - v * per, P.ink, 4); ctx.globalAlpha = 1; }
      g.line(20, B, W - 20, B); ['μ−3σ', 'μ−2σ', 'μ−σ', 'μ', 'μ+σ', 'μ+2σ', 'μ+3σ'].forEach((s, i) => g.text(s, X(i - 3), B + 40, 28));
      [[1, 'green'], [2, 'blue'], [3, 'rose']].forEach(([k, q], i) => { const y = 84 + i * 62, v = n ? 100 * d.filter(z => Math.abs(z) < k).length / n : 0; g.text(`±${k}σ`, 30, y, 32, P[q], 'left', 700); g.text(`${v.toFixed(1)}%`, 290, y, 38, P[q], 'right', 780); });
      g.text(`${n} points`, W - 30, 84, 34, P.ink, 'right', 700);
    } };
  });

  /* ---------- 中央極限定理 ---------- */
  demo('a-clt', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(30), n = 30, N = 1000, S = [...Array(N)].map(() => [...Array(n)].map(() => -Math.log(1 - r()))), M = S.map(mean);
    const L = 60, X = v => L + v / 5 * (W - 2 * L), yT = 250, X2 = v => L + (v - .2) / 1.6 * (W - 2 * L), yB = H - 60, bin = .05, per = 225 / (N * bin * npdf(0, 0, 1 / Math.sqrt(n)));
    const T0 = [0, 1.1, 2.2], quick = 3.2, end = 7;
    return { dur: 7.8, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const Y = v => yT - v * 180; ctx.beginPath(); ctx.moveTo(X(0), yT); for (let i = 0; i <= 80; i++) ctx.lineTo(X(i / 16), Y(Math.exp(-i / 16))); ctx.lineTo(X(5), yT); ctx.fillStyle = P.amberBg; ctx.fill(); g.curve(v => Math.exp(-v), 0, 5, X, Y, P.amber, 5);
      g.line(L - 20, yT, W - L + 20, yT); [0, 1, 2, 3, 4, 5].forEach(v => g.text(v, X(v), yT + 32, 24)); g.text('Population: very skewed (exponential, μ = 1, σ = 1)', W - L, 70, 34, P.amber, 'right', 700);
      const k = t < quick ? T0.filter(a => t >= a + 1).length : Math.min(N, 3 + Math.floor((N - 3) * clamp((t - quick) / (end - quick)) ** 2)), now = Math.min(N - 1, k), c = {};
      M.slice(0, k).forEach(m => { const b = Math.floor(m / bin); c[b] = (c[b] || 0) + 1; }); const w = X2(bin) - X2(0);
      Object.entries(c).forEach(([b, v]) => { if (b * bin < .2 || b * bin > 1.75) return; const h = Math.max(v * per, 5); g.box(X2(b * bin) + 2, yB - h, w - 4, h, P.green, null, 0, 4); });
      g.line(L - 20, yB, W - L + 20, yB); [.4, .6, .8, 1, 1.2, 1.4, 1.6].forEach(v => g.text(v.toFixed(1), X2(v), yB + 34, 24));
      if (t < end) { const j = t < quick ? T0.findLastIndex(a => t >= a) : now, u = t < quick ? t - T0[j] : 1; S[j].forEach(v => { const x = X(Math.min(v, 5)); g.dot(x, t < quick ? mix(112, yT - 12, part(u, 0, .4)) : yT - 12, 9, P.rose, '#fff'); }); if (t < quick && u > .45) { const f = part(u, .5, 1); g.dot(mix(X(M[j]), X2(M[j]), f), mix(yT - 12, yB - 12, f), 14, P.green, '#fff'); } }
      g.text(`Distribution of sample means (n = 30 each)`, L, 356, 34, P.green, 'left', 700); g.text(`${k.toLocaleString()} samples`, L, 404, 32, P.ink, 'left', 700);
      if (t > end) { ctx.globalAlpha = part(t, end, end + .7); g.curve(v => N * bin * npdf(v, 1, 1 / Math.sqrt(n)), .3, 1.7, X2, v => yB - v * per, P.ink, 5); g.text(`Mean ${mean(M).toFixed(2)}, SD ${sd(M).toFixed(2)}`, W - L, 356, 34, P.ink, 'right', 700); g.text(`σ/√n = 1/√30 ≈ ${(1 / Math.sqrt(30)).toFixed(2)}`, W - L, 404, 32, P.muted, 'right'); ctx.globalAlpha = 1; }
    } };
  });

  /* ---------- 樣本越大，平均越集中（指數母體，樣本平均的精確密度是 Gamma） ---------- */
  demo('a-lln', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), lg = n => { let s = 0; for (let i = 2; i < n; i++) s += Math.log(i); return s; }, pdf = n => { const c = n * Math.log(n) - lg(n); return x => x <= 0 ? (n === 1 ? 1 : 0) : Math.exp(c + (n - 1) * Math.log(x) - n * x); };
    const S = [1, 2, 4, 8, 16, 32, 64], X = v => 50 + v / 3 * (W - 100), B = H - 60, Y = v => B - v / 3.4 * (B - 70), hue = ['#e6a8b1', '#e8b68a', '#e2c36f', '#a9cbb0', '#7fb9a5', '#3f9c83', P.green];
    return { dur: 5, draw(t) {
      ctx.clearRect(0, 0, W, H); g.line(X(1), 50, X(1), B, P.amber, 4, [12, 10]); g.text('μ = 1', X(1) - 14, 44, 32, P.amber, 'right', 700);
      const k = Math.min(S.length, 1 + Math.floor(t / .7)); for (let i = 0; i < k; i++) { ctx.globalAlpha = part(t, i * .7, i * .7 + .4) || (i ? 0 : 1); g.curve(pdf(S[i]), 0, 3, X, Y, hue[i], i === k - 1 ? 7 : 4, 240); ctx.globalAlpha = 1; }
      g.line(30, B, W - 30, B); [0, 1, 2, 3].forEach(v => g.text(v, X(v), B + 38, 26));
      const n = S[k - 1]; g.text(`n = ${n}`, W - 50, 90, 52, hue[k - 1] === P.green ? P.green : P.ink, 'right', 780); g.text(`Variance σ²/n = ${n === 1 ? 1 : (1 / n).toFixed(3)}`, W - 50, 144, 32, P.body, 'right', 600); g.text('Distribution of the sample mean', W - 50, 190, 28, P.muted, 'right');
    } };
  });
})();
