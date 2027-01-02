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

/* ---------- inside pipeline(): sentence -> token ids -> model -> two scores -> softmax. The last two numbers are the ones printed above. ---------- */
demo('pipeline', ({ ctx, W, H, P }) => { const g = pen(ctx, P), tok = ['[CLS]', 'we', 'are', 'very', 'happy', 'to', 'show', 'you', 'the', '[UNK]', 'transformers', 'library', '.', '[SEP]'], ids = [101, 2057, 2024, 2200, 3407, 2000, 2265, 2017, 1996, 100, 19081, 3075, 1012, 102];
  const pos = .9998, gap = Math.log(pos / (1 - pos)), row = [[], []]; tok.forEach((s, i) => row[i < 8 ? 0 : 1].push(i)); const wd = i => Math.max(76, 26 + tok[i].length * 14.5), place = []; row.forEach((r, k) => { let x = 6; r.forEach(i => { place[i] = [x, 36 + k * 82]; x += wd(i) + 12; }); });
  return { dur: 7.4, draw(t) { g.clear(W, H); g.text('tokenizer', 6, 18, 26, P.blue, { align: 'left', mono: true, w: 700 });
    tok.forEach((s, i) => { const [x, y] = place[i], u = seg(t, .3 + i * .1, .7 + i * .1), v = seg(t, 2 + i * .07, 2.4 + i * .07), fly = seg(t, 3.4 + i * .04, 4.1 + i * .04), w = wd(i); g.fade(u, () => { g.box(x, y, w, 72, P.blueBg, P.blue, 10, 3); g.text(s, x + w / 2, y + 24, 24, P.ink, { mono: true, w: 600 }); g.fade(v, () => g.text(ids[i], x + w / 2, y + 52, 22, P.blue, { mono: true, w: 700 })); }); if (fly > 0 && fly < 1) g.dot(mix(x + w / 2, 1056, fly), mix(y + 52, 116, fly), 8, P.blue); });
    const on = t > 3.8 && t < 5; g.arrow(886, 116, 946, 116, t > 3.4 ? P.blue : P.muted); g.box(956, 36, 216, 158, P.greenBg, P.green, 18, on ? 8 : 3); g.text('model', 1064, 62, 30, P.green, { w: 700 }); for (let k = 0; k < 6; k++) g.box(984, 90 + k * 16, 160, 10, t > 3.9 + k * .15 ? P.green : '#bfe0d3', null, 5);
    g.arrow(1184, 116, 1244, 116, t > 4.9 ? P.green : P.muted); g.text('softmax', 1260, 18, 26, P.violet, { align: 'left', mono: true, w: 700 });
    const z = gap * seg(t, 4.9, 6.4), p = 1 / (1 + Math.exp(-z)); [['NEGATIVE', 1 - p, P.rose], ['POSITIVE', p, P.green]].forEach(([s, q, c], k) => { const y = 38 + k * 82; g.text(s, 1260, y + 14, 25, c, { align: 'left', w: 700 }); g.text(q.toFixed(4), 1686, y + 14, 27, P.ink, { align: 'right', mono: true, w: 700 }); g.box(1260, y + 32, 426, 32, P.gray, P.line, 9, 2); if (q > .004) g.box(1260, y + 32, Math.max(10, 426 * q), 32, c, null, 9); }); } }; });

/* ---------- LoRA on a 24 x 24 matrix: gradient descent on B and A only, W never changes ---------- */
demo('lora', ({ ctx, W, H, P }) => { const g = pen(ctx, P), R = dice(12), n = 24, r = 2, nor = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2832 * R()), M = (a, b, f) => Array.from({ length: a }, (_, i) => Array.from({ length: b }, (_, j) => f(i, j)));
  const W0 = M(n, n, () => nor() * .45), goal = M(n, n, (i, j) => Math.sin(i / 3.2) * Math.cos(j / 4) * 1.3 + (i > 11 ? .8 : -.8) * (j > 15 ? 1 : -.4)); let B = M(n, r, () => 0), A = M(r, n, () => nor() * .3); const snaps = [], prod = (B, A) => M(n, n, (i, j) => { let s = 0; for (let k = 0; k < r; k++) s += B[i][k] * A[k][j]; return s; });
  for (let s = 0; s <= 240; s++) { const p = prod(B, A); if (s % 4 === 0) snaps.push({ s, B: B.map(v => [...v]), A: A.map(v => [...v]), p, err: Math.sqrt(p.reduce((a, v, i) => a + v.reduce((b, q, j) => b + (q - goal[i][j]) ** 2, 0), 0) / n / n) }); const E = M(n, n, (i, j) => p[i][j] - goal[i][j]), gB = M(n, r, (i, k) => { let q = 0; for (let j = 0; j < n; j++) q += E[i][j] * A[k][j]; return q; }), gA = M(r, n, (k, j) => { let q = 0; for (let i = 0; i < n; i++) q += B[i][k] * E[i][j]; return q; }); B = B.map((v, i) => v.map((q, k) => q - .004 * gB[i][k])); A = A.map((v, k) => v.map((q, j) => q - .004 * gA[k][j])); }
  const heat = (m, x, y, w, h, c, s = 1.7) => { const a = m.length, b = m[0].length; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const v = clamp(m[i][j] / s, -1, 1); ctx.fillStyle = v >= 0 ? `rgba(8,125,102,${v})` : `rgba(179,54,74,${-v})`; ctx.fillRect(x + j * w / b, y + i * h / a, w / b + .3, h / a + .3); } g.box(x, y, w, h, null, c, 4, 4); };
  return { dur: 7, draw(t) { g.clear(W, H); const s = snaps[Math.round(clamp((t - .8) / 5.6) * (snaps.length - 1))], y = 6, S = 264, m = y + S / 2;
    heat(W0, 10, y, S, S, P.muted); g.text('+', 320, m, 62, P.ink); heat(s.B, 366, y, 44, S, P.green); g.text('×', 450, m, 50, P.ink); heat(s.A, 490, m - 22, S, 44, P.green); g.text('=', 802, m, 60, P.ink); heat(M(n, n, (i, j) => W0[i][j] + s.p[i][j]), 850, y, S, S, P.blue, 2.4);
    [['W', 142], ['B', 388], ['A', 622]].forEach(([q, x], k) => { const Y = k === 2 ? m - 52 : k ? y + S + 28 : m; if (k === 0) g.box(x - 34, m - 34, 68, 68, '#ffffffdd', null, 12); g.text(q, k === 1 ? x + 44 + 26 : x, k === 1 ? y + 26 : Y, k ? 40 : 52, P.ink, { w: 750 }); });
    g.text('凍結', 142, 298, 28, P.muted); g.text('訓練', 388, 298, 28, P.green); g.text('訓練', 622, 298, 28, P.green); g.text(`第 ${s.s} 個 training step`, 982, 298, 28, P.blue, { w: 700 });
    g.text('576 個數字', 142, 332, 24, P.muted, { w: 500 }); g.text('48', 388, 332, 24, P.muted, { w: 500 }); g.text('48', 622, 332, 24, P.muted, { w: 500 });
    g.text('Low rank', 1180, 90, 36, P.ink, { align: 'left', w: 750 }); g.text('B 又高又窄，', 1180, 142, 34, P.ink, { align: 'left', w: 500 }); g.text('A 又矮又寬。', 1180, 190, 34, P.ink, { align: 'left', w: 500 }); } }; });

/* ---------- drawn on top of the diagram: one pass on the left, three turns of the loop on the right ---------- */
demo('react', ({ ctx, W, H, P }) => { const g = pen(ctx, P), left = [[110, 200], [110, 277], [110, 432], [240, 432], [240, 610]], down = [[850, 277], [850, 432], [850, 530]], loop = [[1060, 530], [1500, 530], [1515, 515], [1515, 374], [1515, 236], [1500, 220], [1140, 220], [1140, 277], [850, 277]];
  return { dur: 13, draw(t) { g.clear(W, H); if (t < .3 || t > 12.6) return; const u = clamp((t - .3) / 3.4); if (u < 1) g.dot(...along(left, u), 16, P.green, '#fff', 5);
    const q = t - .3, T = 4, k = Math.min(2, Math.floor(q / T)), s = q - k * T, d = clamp(s / 1.6); let p; if (s < 1.6) p = along([[850, k ? 277 : 200], ...down], d); else if (k < 2) p = along(loop, (s - 1.7) / 2.3); else p = along([[850, 530], [850, 612]], (s - 1.7) / 1);
    g.dot(p[0], p[1], 16, P.rose, '#fff', 5); const mem = Math.min(2, k + (k < 2 && s > 3 ? 1 : 0)); for (let i = 0; i < mem; i++) g.tag('observation ' + (i + 1), 1370, 408 + i * 46, i ? P.blue : P.violet, '#fff', 21, false); } }; });

/* ---------- the GPU is attached for the length of the call, then given back ---------- */
demo('zerogpu', ({ ctx, W, H, P }) => { const g = pen(ctx, P), runs = [[380, 570], [880, 1010], [1300, 1520]], x0 = 200, x1 = 1660;
  return { dur: 9, draw(t) { g.clear(W, H); const x = mix(x0, x1, clamp((t - .4) / 8.2)), end = t >= 8.6, i = runs.findIndex(([a, b]) => x >= a - 40 && x <= b + 40), near = i < 0 ? 0 : seg(x, runs[i][0] - 40, runs[i][0]) * (1 - seg(x, runs[i][1], runs[i][1] + 40));
    g.text('你的 Space', 6, 170, 31, P.ink, { align: 'left', w: 700 }); g.line([[x0, 170], [x1, 170]], P.line, 14); g.line([[x0, 170], [x, 170]], '#a9beb6', 14);
    runs.forEach(([a, b], k) => { if (x > a) { g.box(a, 148, Math.min(x, b) - a, 44, P.green, null, 8); } else g.box(a, 148, b - a, 44, '#fff', P.line, 8, 3, [8, 8]); g.fade(end ? 1 : clamp((x - a) / 60), () => g.text('generate()', (a + b) / 2, 218, 28, P.green, { mono: true, w: 700 })); });
    [[725, 570], [1155, 1010]].forEach(([m, b]) => g.fade(end ? 1 : clamp((x - b) / 80), () => g.text('沒有佔用 GPU', m, 216, 28, P.muted, { w: 500 })));
    if (!end) { const y = mix(36, 100, near), X = i < 0 ? x : x; g.fade(.35 + .65 * near, () => { g.box(X - 58, y - 32, 116, 64, near > .5 ? P.green : '#93a9ba', P.ink, 10, 4); g.text('GPU', X, y + 1, 28, '#fff', { w: 750 }); for (let k = -1; k < 2; k++) g.line([[X + k * 30, y + 32], [X + k * 30, y + 40]], P.ink, 4); }); g.dot(x, 170, 13, P.rose, '#fff', 4); }
    else runs.forEach(([a, b]) => { const X = (a + b) / 2; g.box(X - 58, 62, 116, 64, P.green, P.ink, 10, 4); g.text('GPU', X, 95, 28, '#fff', { w: 750 }); for (let k = -1; k < 2; k++) g.line([[X + k * 30, 126], [X + k * 30, 134]], P.ink, 4); }); } }; });

/* ---------- question -> model -> search -> model -> answer ---------- */
demo('ground', ({ ctx, W, H, P }) => { const g = pen(ctx, P), box = (x, s, f, c, on) => { g.box(x, 50, 380, 130, f, c, 16, on ? 8 : 3); g.text(s, x + 190, 116, 36, P.ink, { w: 700 }); };
  return { dur: 6.4, draw(t) { g.clear(W, H); const leg = [[.4, 1.4, 404, 641, 0], [1.9, 2.9, 1049, 1286, 0], [3.4, 4.4, 1286, 1049, 1], [4.9, 5.9, 641, 404, 1]]; box(10, '你的問題', P.gray, P.muted, t > 5.8 && t < 6.3); box(655, 'Gemini', P.blueBg, P.blue, t > 1.3 && t < 2 || t > 4.3 && t < 5); box(1300, 'Google 搜尋', P.amberBg, P.amber, t > 2.8 && t < 3.5);
    g.arrow(404, 118, 641, 118, P.muted, 5, true); g.arrow(1049, 118, 1286, 118, P.muted, 5, true); g.text('prompt、回答', 522, 84, 27, P.muted, { w: 500 }); g.text('最新的結果', 1167, 84, 27, P.muted, { w: 500 });
    leg.forEach(([a, b, p, q, back]) => { const u = seg(t, a, b); if (u > 0 && u < 1) g.dot(mix(p, q, u), 118, 17, back ? P.green : P.rose, '#fff', 5); }); } }; });
