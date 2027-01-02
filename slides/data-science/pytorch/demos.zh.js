/* Computed animations of this deck. demo('name') draws <canvas data-demo="name"> in index.html. Click a picture to replay it. */

/* ---------- small drawing helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const seg = (t, a, b) => ease((t - a) / (b - a));          // 0 before a, 1 after b
const mix = (a, b, u) => a + (b - a) * u;
const along = (pts, u) => { let L = 0; const d = pts.slice(1).map((p, i) => { const q = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += q; return q; }); let s = clamp(u) * L; for (let i = 0; i < d.length; i++) { if (s <= d[i] || i === d.length - 1) return [mix(pts[i][0], pts[i + 1][0], s / d[i]), mix(pts[i][1], pts[i + 1][1], s / d[i])]; s -= d[i]; } };
const dice = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };   // same numbers on every replay
const pen = (c, P) => ({
  clear(W, H) { c.clearRect(0, 0, W, H); },
  box(x, y, w, h, fill, stroke, r = 14, lw = 3, dash = []) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.setLineDash(dash); c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); c.setLineDash([]); } },
  text(s, x, y, size = 28, color = P.ink, { align = 'center', w = 600, mono = false } = {}) { c.font = `${w} ${size}px ${mono ? P.mono : P.sans}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y); return c.measureText(s).width; },
  line(pts, color, lw = 4, dash = []) { c.beginPath(); pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.setLineDash(dash); c.strokeStyle = color; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
  dot(x, y, r, fill, ring, lw = 4) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (ring) { c.lineWidth = lw; c.strokeStyle = ring; c.stroke(); } },
  head(x, y, a, color, L = 18) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - L * Math.cos(a - .45), y - L * Math.sin(a - .45)); c.lineTo(x - L * Math.cos(a + .45), y - L * Math.sin(a + .45)); c.closePath(); c.fillStyle = color; c.fill(); },
  arrow(x0, y0, x1, y1, color = P.muted, lw = 5, both) { const a = Math.atan2(y1 - y0, x1 - x0), d = 13; this.line([[x0 + (both ? d * Math.cos(a) : 0), y0 + (both ? d * Math.sin(a) : 0)], [x1 - d * Math.cos(a), y1 - d * Math.sin(a)]], color, lw); this.head(x1, y1, a, color); if (both) this.head(x0, y0, a + Math.PI, color); },
  fade(u, f) { const g = c.globalAlpha; c.globalAlpha = g * clamp(u); if (u > 0) f(); c.globalAlpha = g; },
  card(x, y, w, h, title, sub, fill, stroke, size = 32) { this.box(x, y, w, h, fill, stroke); this.text(title, x + w / 2, y + h / 2 - (sub ? size * .42 : 0), size); if (sub) this.text(sub, x + w / 2, y + h / 2 + size * .72, 24, P.muted, { w: 500 }); },
  tag(s, x, y, fill, color = '#fff', size = 26, mono = true) { c.font = `700 ${size}px ${mono ? P.mono : P.sans}`; const w = c.measureText(s).width + size * 1.2; this.box(x - w / 2, y - size * .85, w, size * 1.7, fill, null, size * .5); this.text(s, x, y + 1, size, color, { w: 700, mono }); return w; },
  /* blob person: x, y is the middle of the feet */
  blob(x, y, h, color, mouth = 1) { const s = h / 220; c.save(); c.translate(x, y); c.scale(s, s); const p = new Path2D('M0 -220C56 -220 78 -176 78 -128V-22Q78 0 56 0H-56Q-78 0 -78 -22V-128C-78 -176 -56 -220 0 -220Z'); c.fillStyle = color; c.fill(p); c.strokeStyle = P.ink; c.lineWidth = Math.max(6, 3 / s); c.lineJoin = c.lineCap = 'round'; c.stroke(p); this.dot(-26, -138, 9, P.ink); this.dot(26, -138, 9, P.ink); c.beginPath(); c.moveTo(-15, -114); c.quadraticCurveTo(0, -114 + 18 * mouth, 15, -114); c.stroke(); c.restore(); },
});

/* ---------- the same arithmetic as the code above it: ceil((end - start) / num_workers) ---------- */
demo('split', ({ ctx, W, H, P }) => { const g = pen(ctx, P), start = 0, end = 10, nw = 3, per = Math.ceil((end - start) / nw), S = [[P.green, P.greenBg], [P.blue, P.blueBg], [P.amber, P.amberBg]], s = 94;
  const parts = Array.from({ length: nw }, (_, id) => [start + id * per, Math.min(start + id * per + per, end)]), x0 = i => 360 + i * (s + 6), x1 = i => 330 + i * (s + 8) + (i / per | 0) * 36;
  return { dur: 5, draw(t) { g.clear(W, H); g.text('range(0, 10)', 10, 60, 32, P.ink, { align: 'left', mono: true, w: 700 }); g.text('num_workers = 3', 10, 104, 25, P.muted, { align: 'left', mono: true, w: 500 }); g.text('per_worker = 4', 10, 140, 25, P.muted, { align: 'left', mono: true, w: 500 });
    parts.forEach(([a, b], id) => { const u = seg(t, .8 + id * 1.2, 1.6 + id * 1.2), [c, bg] = S[id];
      for (let i = a; i < b; i++) { const x = mix(x0(i), x1(i), u), y = 52 - 16 * Math.sin(Math.PI * u); g.box(x, y, s, s, u > .5 ? bg : P.gray, u > .5 ? c : '#a9beb6', 12, 4); g.text(i, x + s / 2, y + s / 2 + 1, 38, u > .5 ? c : P.muted, { w: 750 }); }
      const v = seg(t, 1.3 + id * 1.2, 1.9 + id * 1.2), L = x1(a), R = x1(b - 1) + s, m = (L + R) / 2; if (v > 0) g.line([[mix(m, L, v), 172], [mix(m, R, v), 172]], c, 7); g.fade(v, () => { g.text('worker ' + id, m, 212, 32, c, { w: 750 }); g.text(`range(${a}, ${b})`, m, 254, 26, P.ink, { mono: true, w: 500 }); }); }); } }; });

/* ---------- one process that does everything, or two workers that load ahead (loading one batch = 2 training steps) ---------- */
demo('workers', ({ ctx, W, H, P }) => { const g = pen(ctx, P), LOAD = 2, STEP = 1, T = 13, cols = [P.green, P.blue, P.amber, P.violet, P.rose, '#0b8f9c'];
  const one = [], two = []; for (let k = 0, t = 0; t < T; k++) { one.push({ a: t, b: t + LOAD, s: t + LOAD, e: t + LOAD + STEP }); t += LOAD + STEP; }
  const free = [0, 0]; for (let k = 0, m = 0; m < T; k++) { const w = k % 2, a = free[w], b = a + LOAD, s = Math.max(b, m); free[w] = b; m = s + STEP; two.push({ w, a, b, s, e: m }); }
  const card = (x, y, w, h, a, b, bg, c) => { g.box(x, y, w, h, bg, c); g.text(a, x + w / 2, y + h / 2 - 16, 28, c, { w: 700 }); g.text(b, x + w / 2, y + h / 2 + 20, 23, P.ink, { w: 500 }); };
  const chip = (k, x, y, u) => { g.box(x - 26, y - 26, 52, 52, '#fff', cols[k % 6], 9, 4); g.box(x - 22, y + 22 - 44 * u, 44, 44 * u, cols[k % 6] + '44', null, 5); g.text(k, x, y + 1, 28, cols[k % 6], { w: 750 }); };
  return { dur: 11, draw(sec) { g.clear(W, H); const t = Math.min(T - .001, sec / 10 * T), end = sec >= 10.4;
    g.text('num_workers=0', 330, 26, 30, P.ink, { mono: true, w: 700 }); g.text('num_workers=2', 1200, 26, 30, P.green, { mono: true, w: 700 }); g.line([[690, 10], [690, 460]], P.line, 3, [10, 10]);
    card(30, 170, 250, 130, 'Main process', '載入資料', P.gray, P.muted); g.arrow(292, 235, 388, 235); card(395, 170, 230, 130, '訓練', '一個 step', P.violetBg, P.violet);
    card(740, 80, 250, 110, 'Worker 0', 'batch 0, 2, 4, …', P.greenBg, P.green); card(740, 280, 250, 110, 'Worker 1', 'batch 1, 3, 5, …', P.greenBg, P.green); g.arrow(1002, 135, 1118, 205); g.arrow(1002, 335, 1118, 265); card(1125, 170, 250, 130, 'Main process', '收集 batch', P.gray, P.muted); g.arrow(1387, 235, 1458, 235); card(1465, 170, 230, 130, '訓練', '一個 step', P.violetBg, P.violet);
    let d1 = 0, d2 = 0; one.forEach((b, k) => { if (t >= b.e) d1++; if (end) return; if (t >= b.a && t < b.b) chip(k, 155, 340, (t - b.a) / LOAD); else if (t >= b.s && t < b.e) chip(k, 510, 340, 1); });
    two.forEach((b, k) => { if (t >= b.e) d2++; if (end) return; if (t >= b.a && t < b.b) chip(k, 700 + 14 + 10, b.w ? 335 : 135, (t - b.a) / LOAD); else if (t >= b.b && t < b.s) chip(k, 1250, 340 + 0, 1); else if (t >= b.s && t < b.e) chip(k, 1580, 340, 1); });
    g.text(`完成 ${d1} 個 step`, 330, 424, 32, P.violet, { w: 750 }); g.text(`完成 ${d2} 個 step`, 1200, 424, 32, P.violet, { w: 750 }); g.text('模擬：載入一個 batch 的時間，等於兩個 training step', W / 2, 458, 22, P.muted, { w: 500 }); } }; });

/* ---------- a real forward pass through the untrained network: 669,706 random weights, scaled as nn.Linear does ---------- */
demo('forward', ({ ctx, W, H, P }) => { const g = pen(ctx, P), R = dice(7), px = new Float32Array(784);
  for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) { const shaft = x >= 7 && x <= 15 && y >= 4 && y < 14, foot = y >= 12 && y <= 20 && x >= 7 && x <= 16 + Math.min(9, (y - 11) * 2.2), sole = y > 20 && y <= 22 && x >= 6 && x <= 26, lace = x > 11 && x < 17 && y > 5 && y < 15 && y % 3 === 0; px[y * 28 + x] = sole ? 1 : lace ? .2 : shaft || foot ? .62 + .2 * ((x * 3 + y * 5) % 7) / 7 : 0; }
  const lin = (v, n) => { const o = new Float32Array(n), b = 1 / Math.sqrt(v.length); for (let i = 0; i < n; i++) { let s = (2 * R() - 1) * b; for (let j = 0; j < v.length; j++) s += (2 * R() - 1) * b * v[j]; o[i] = s; } return o; }, relu = v => v.map(x => Math.max(0, x));
  const a1 = lin(px, 512), r1 = relu(a1), a2 = lin(r1, 512), r2 = relu(a2), a3 = lin(r2, 10), vecs = [px, px, a1, r1, a2, r2, a3, a3];
  const B = [['X', '28 × 28', 128, '#fff', P.muted], ['Flatten', '', 150, P.gray, P.muted], ['Linear', '784 → 512', 196, P.greenBg, P.green], ['ReLU', '', 128, P.amberBg, P.amber], ['Linear', '512 → 512', 196, P.greenBg, P.green], ['ReLU', '', 128, P.amberBg, P.amber], ['Linear', '512 → 10', 196, P.greenBg, P.green], ['logits', '10', 128, P.violetBg, P.violet]]; let x = 4; B.forEach(b => { b.x = x; x += b[2] + 62.5; });
  const strip = vecs.map((v, k) => { const n = v.length, cv = document.createElement('canvas'), sq = k === 0; cv.width = sq ? 28 : 1; cv.height = sq ? 28 : n; const c = cv.getContext('2d'), im = c.createImageData(cv.width, cv.height), m = Math.max(...v.map(Math.abs)); v.forEach((q, i) => { const u = Math.min(1, Math.abs(q) / m * 1.15), t = k < 2 ? [20, 43, 40] : q >= 0 ? [8, 125, 102] : [179, 54, 74]; for (let j = 0; j < 3; j++) im.data[4 * i + j] = 255 + (t[j] - 255) * u; im.data[4 * i + 3] = 255; }); c.putImageData(im, 0, 0); return cv; });
  return { dur: 7.4, draw(t) { g.clear(W, H); g.box(B[2].x - 24, 56, B[6].x + B[6][2] - B[2].x + 48, 164, null, P.green, 18, 3, [12, 9]); g.text('linear_relu_stack', (B[2].x + B[6].x + B[6][2]) / 2, 26, 27, P.green, { mono: true, w: 700 }); g.text('flatten', B[1].x + 75, 26, 27, P.muted, { mono: true, w: 500 });
    B.forEach(([a, b, w, bg, c], k) => { const s = .3 + k * .8, u = seg(t, s, s + .7), hot = t > s && t < s + .8; g.box(b.x ?? B[k].x, 84, w, 108, bg, c, 14, hot ? 7 : 3); const X = B[k].x + w / 2; g.text(a, X, b ? 124 : 138, 30, c, { w: 700 }); if (b) g.text(b, X, 162, 25, P.ink, { w: 500 }); if (k < 7) g.arrow(B[k].x + w + 8, 138, B[k + 1].x - 8, 138, P.muted, 4);
      if (u <= 0) return; ctx.imageSmoothingEnabled = false; const im = strip[k], n = vecs[k].length;
      if (k === 0) { ctx.globalAlpha = u; ctx.drawImage(im, X - 64, 236, 128, 128); g.box(X - 64, 236, 128, 128, null, P.ink, 2, 3); ctx.globalAlpha = 1; }
      else { const h = n === 784 ? 196 : n === 512 ? 128 : 100, ww = n === 10 ? 40 : 34; ctx.save(); ctx.beginPath(); ctx.rect(X - ww / 2, 236, ww, h * u); ctx.clip(); ctx.drawImage(im, X - ww / 2, 236, ww, h); ctx.restore(); g.box(X - ww / 2, 236, ww, h * u, null, P.ink, 2, 3); g.text(n, X + (k === 7 ? -44 : 50), 250, 25, P.ink, { w: 700 }); } });
    g.fade(seg(t, 6.6, 7.2), () => { g.text('綠：正，紅：負，白：零。權重是隨機的，還沒訓練。', W / 2 + 130, 414, 25, P.muted, { w: 500 }); }); } }; });

/* ---------- values recovered from the printed gradient: dL/dz = (sigmoid(z) - y) / 3, with y = 0 ---------- */
demo('graph', ({ ctx, W, H, P }) => { const g = pen(ctx, P), grad = [.3313, .0626, .2530], z = grad.map(d => Math.log(3 * d / (1 - 3 * d))), loss = z.reduce((s, v) => s + Math.log1p(Math.exp(v)), 0) / 3, Y = 140, Q = 326;
  const N = [['x', 80, P.white, P.muted, 62], ['*', 330, P.gray, P.muted, 62], ['+', 580, P.gray, P.muted, 62], ['z', 830, P.white, P.muted, 62], ['CE', 1080, P.gray, P.muted, 62], ['loss', 1370, P.violetBg, P.violet, 100]];
  const node = (s, x, y, bg, c, rx, r, hot) => { ctx.beginPath(); ctx.ellipse(x, y, rx, r, 0, 0, 7); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = hot ? 8 : 4; ctx.stroke(); g.text(s, x, y + 2, 34, c, { w: 700 }); };
  return { dur: 9, draw(t) { g.clear(W, H); const f = clamp((t - .4) / 3.2), b = clamp((t - 4.6) / 3.4), X = 80 + 1290 * f, back = 1370 - 1040 * b, fmt = v => v.toFixed(1).replace('-', '−');
    g.box(235, 250, 440, 152, null, P.green, 18, 3, [12, 9]); g.text('參數', 220, Q, 28, P.green, { align: 'right', w: 700 });
    N.forEach((n, k) => { if (k) g.arrow(N[k - 1][1] + N[k - 1][4] + 8, Y, n[1] - n[4] - 8, Y, f * 1290 + 80 > n[1] - 40 ? P.blue : P.muted, 5); });
    [[330], [580], [1080]].forEach(([x]) => g.arrow(x, Q - 62, x, Y + 70, X > x - 60 && f > 0 ? P.blue : P.muted, 5));
    N.forEach((n, k) => node(n[0], n[1], Y, n[2], n[3], n[4], 62, f > 0 && f < 1 && Math.abs(X - n[1]) < 70 || b > 0 && b < 1 && Math.abs(back - n[1]) < 70)); node('w', 330, Q, P.greenBg, P.green, 56, 56, b > .97); node('b', 580, Q, P.greenBg, P.green, 56, 56, b > .76); node('y', 1080, Q, P.blueBg, P.blue, 56, 56);
    if (f > 0 && f < 1) g.dot(X, Y, 15, P.blue, '#fff');
    if (b > 0) { for (let k = 5; k > 1; k--) { const x0 = N[k][1] - N[k][4] - 8, x1 = N[k - 1][1] + N[k - 1][4] + 8; if (back < x1) g.arrow(x0, Y + 26, x1, Y + 26, P.rose, 5); } if (b > .76) g.arrow(606, Y + 68, 606, Q - 58, P.rose, 5); if (b >= 1) g.arrow(356, Y + 68, 356, Q - 58, P.rose, 5); if (b < 1) g.dot(back, Y + 26, 15, P.rose, '#fff'); }
    g.fade(seg(t, 2, 2.6), () => g.text(`z = ${z.map(fmt).join(',  ')}`, 830, 30, 28, P.blue, { w: 700 })); g.fade(seg(t, 3.5, 4), () => g.text(`loss = ${loss.toFixed(2)}`, 1370, 30, 28, P.blue, { w: 700 })); g.fade(seg(t, .5, 1), () => g.text('x = 1, 1, 1, 1, 1', 80 - 78, 30, 28, P.blue, { align: 'left', w: 700 })); g.fade(seg(t, 2.6, 3.1), () => g.text('0, 0, 0', 1160, Q, 28, P.blue, { align: 'left', w: 700 }));
    const G = grad.map(v => v.toFixed(4)).join('  '); g.fade(seg(t, 7, 7.5), () => { g.text('b.grad', 700, 430, 26, P.rose, { align: 'left', mono: true, w: 700 }); g.text(G, 820, 430, 26, P.rose, { align: 'left', mono: true, w: 500 }); }); g.fade(seg(t, 7.9, 8.4), () => { g.text('w.grad', 236, 430, 26, P.rose, { align: 'left', mono: true, w: 700 }); g.text('5 列都一樣', 356, 430, 26, P.rose, { align: 'left', w: 500 }); }); } }; });

/* ---------- the loop with a model of one weight: loss = (w - 3)², learning rate 0.2 ---------- */
demo('step', ({ ctx, W, H, P }) => { const g = pen(ctx, P), S = [['pred = model(X)', 'forward pass', P.blueBg, P.blue], ['loss_fn(pred, y)', '差多少？', P.violetBg, P.violet], ['loss.backward()', '計算梯度', P.roseBg, P.rose], ['optimizer.step()', '調整參數', P.greenBg, P.green], ['optimizer.zero_grad()', '梯度歸零', P.gray, P.muted]];
  const ws = [0]; for (let k = 0; k < 4; k++) ws.push(ws[k] - .2 * 2 * (ws[k] - 3)); const y = k => 10 + k * 138, h = 100;
  return { dur: 11.4, draw(t) { g.clear(W, H); const q = Math.max(0, t - .4) / .7, k = q >= 15 ? -1 : Math.floor(q % 5), round = Math.min(2, Math.floor(q / 5)), w = ws[round + (k > 2 || k < 0 ? 1 : 0)], L = (ws[round] - 3) ** 2;
    g.line([[92, y(4) + 50], [34, y(4) + 50], [34, 60], [78, 60]], k === 0 && q > 1 ? P.rose : P.muted, k === 0 && q > 1 ? 7 : 4); g.head(92, 60, 0, k === 0 && q > 1 ? P.rose : P.muted);
    S.forEach(([a, b, bg, c], i) => { g.box(98, y(i), 452, h, bg, c, 14, i === k ? 8 : 3); g.text(a, 124, y(i) + 34, 28, c, { mono: true, w: 700, align: 'left' }); g.text(b, 124, y(i) + 72, 24, P.ink, { w: 500, align: 'left' }); if (i < 4) g.arrow(324, y(i) + h + 4, 324, y(i + 1) - 4, P.muted, 4); });
    if (k >= 0) { if (k > 0) g.tag(`loss ${L.toFixed(2)}`, 470, y(1) + 72, P.violet, '#fff', 20); if (k > 1) g.tag(`grad ${(2 * (ws[round] - 3)).toFixed(1)}`.replace('-', '−'), 470, y(2) + 72, P.rose, '#fff', 20); if (k > 2) g.tag(`w ${w.toFixed(2)}`, 478, y(3) + 72, P.green, '#fff', 20); } } }; });

/* ---------- federated averaging: each client fits the mean of its own numbers, the server averages the three models ---------- */
demo('fed', ({ ctx, W, H, P }) => { const g = pen(ctx, P), R = dice(4), C = [[130, P.greenBg, P.green, 2.4], [400, P.blueBg, P.blue, 5.2], [670, P.violetBg, P.violet, 7.6]].map(c => [...c, Array.from({ length: 7 }, () => clamp(c[3] + (R() - .5) * 3, .3, 9.7))]), mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const glob = [1], loc = []; for (let r = 0; r < 3; r++) { loc.push(C.map(c => { let m = glob[r]; for (let i = 0; i < 4; i++) m -= .25 * (m - mean(c[4])); return m; })); glob.push(mean(loc[r])); }
  return { dur: 13.2, draw(t) { g.clear(W, H); const r = Math.min(2, Math.floor(t / 4.3)), q = t >= 12.9 ? 4.3 : t - r * 4.3, down = seg(q, .1, 1), train = seg(q, 1.1, 2.3), up = seg(q, 2.5, 3.4), avg = seg(q, 3.5, 4);
    g.box(250, 12, 300, 136, P.amberBg, P.amber); g.text('Server', 400, 44, 30, P.amber, { w: 700 }); g.text('整合各家的更新', 400, 80, 23, P.ink, { w: 500 }); g.text(`model ${mix(glob[r], glob[r + 1], avg).toFixed(2)}`, 400, 118, 26, P.ink, { mono: true, w: 700 });
    C.forEach(([x, bg, c, , data], k) => { const a = [mix(400, x, .32), 158], b = [mix(400, x, .97), 344]; g.arrow(...a, ...b, P.muted, 4, true);
      g.box(x - 122, 352, 244, 112, bg, c); g.text('Client ' + (k + 1), x, 384, 28, c, { w: 700 }); g.text('在自己這邊訓練', x, 414, 22, P.ink, { w: 500 }); const m = q < .9 ? (r ? glob[r] : 1) : mix(glob[r], loc[r][k], train);
      g.text(m.toFixed(2), x, 443, 24, P.ink, { mono: true, w: 700 }); g.box(x - 122, 484, 244, 100, '#fff', P.muted, 10); g.text('自己的資料', x, 508, 24, P.muted, { w: 500 }); const X = v => x - 104 + v * 20.8; g.line([[X(0), 552], [X(10), 552]], P.line, 5); data.forEach(v => g.dot(X(v), 552, 8, c)); g.line([[X(m), 532], [X(m), 572]], P.rose, 6);
      if (down > 0 && down < 1) g.dot(mix(a[0], b[0], down), mix(a[1], b[1], down), 14, P.amber, '#fff'); if (up > 0 && up < 1) g.dot(mix(b[0], a[0], up), mix(b[1], a[1], up), 14, c, '#fff'); });
    g.text('模型的更新', 146, 232, 24, P.muted, { w: 500 }); } }; });

/* ---------- b c h w -> b (c h w): every element keeps its order ---------- */
demo('einops', ({ ctx, W, H, P }) => { const g = pen(ctx, P), cols = ['#bfe0d3', '#c6dcf3', '#f3dba8'];
  return { dur: 5.4, draw(t) { g.clear(W, H); for (let b = 0; b < 2; b++) { const y0 = 24 + b * 126; g.text(b, 10, y0 + 40, 28, P.muted, { w: 700 }); g.arrow(556, y0 + 38, 612, y0 + 38);
      for (let c = 0; c < 3; c++) for (let h = 0; h < 2; h++) for (let w = 0; w < 4; w++) { const n = c * 8 + h * 4 + w, xa = 40 + c * 170 + w * 36, ya = y0 + h * 40, xb = 634 + n * 34.5, yb = y0 + 19, u = seg(t, .5 + n * .13 + b * .5, 1.2 + n * .13 + b * .5);
        g.box(xa, ya, 34, 38, cols[c], null, 5); g.box(xb, yb, 32, 38, null, P.line, 5, 2, [4, 4]); if (u > 0) { g.box(mix(xa, xb, u), mix(ya, yb, u) - 26 * Math.sin(Math.PI * u), 32, 38, cols[c], u < 1 ? P.ink : null, 5, 3); } } }
    g.text('b c h w', 280, 282, 27, P.muted, { mono: true, w: 600 }); g.text('b (c h w)', 1046, 282, 27, P.muted, { mono: true, w: 600 }); } }; });

/* ---------- a homography from four corners, and a rotation: every point of the house goes through the 3 × 3 matrix ---------- */
demo('warp', ({ ctx, W, H, P }) => { const g = pen(ctx, P), house = [[[[0, 0], [220, 0], [220, 200], [0, 200]], P.blueBg, P.blue], [[[44, 184], [44, 100], [176, 100], [176, 184]], P.amberBg], [[[31, 100], [110, 36], [189, 100]], '#f2c9cf'], [[[95, 184], [95, 136], [125, 136], [125, 184]], '#bfe0d3'], [[[59, 116], [81, 116], [81, 136], [59, 136]], '#fff'], [[[139, 116], [161, 116], [161, 136], [139, 136]], '#fff']];
  const solve = q => { const s = [[0, 0], [220, 0], [220, 200], [0, 200]], A = []; s.forEach(([x, y], i) => { const [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }); for (let i = 0; i < 8; i++) { let p = i; for (let r = i; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < 8; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < 9; c++) A[r][c] -= f * A[i][c]; } } const h = A.map((r, i) => r[8] / r[i]); return ([x, y]) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; }; };
  const show = f => house.forEach(([p, fill, st]) => { const q = p.map(f); ctx.beginPath(); q.forEach((v, i) => i ? ctx.lineTo(...v) : ctx.moveTo(...v)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = st || P.ink; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(); });
  const goal = [[50, 330], [230, 370], [255, 590], [10, 560]], from = [[24, 356], [244, 356], [244, 556], [24, 556]];
  return { dur: 5, draw(t) { g.clear(W, H); show(([x, y]) => [170 + x, 10 + y]); g.text('img', 152, 112, 28, P.muted, { align: 'right', mono: true, w: 500 }); g.arrow(230, 224, 146, 306); g.arrow(330, 224, 414, 306);
    const u = seg(t, .8, 2.4), v = seg(t, 2.8, 4.4); show(solve(goal.map((q, i) => [mix(from[i][0], q[0], u), mix(from[i][1], q[1], u)]))); const a = -20 * Math.PI / 180 * v, k = mix(.86, .84, v); show(([x, y]) => { const X = (x - 110) * k, Y = (y - 100) * k; return [425 + X * Math.cos(a) - Y * Math.sin(a), 460 + X * Math.sin(a) + Y * Math.cos(a)]; });
    g.text('warp_perspective', 135, 642, 25, P.green, { mono: true, w: 700 }); g.text('rotate', 425, 642, 25, P.blue, { mono: true, w: 700 }); } }; });
