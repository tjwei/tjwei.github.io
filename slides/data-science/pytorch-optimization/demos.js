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

/* ---------- a gradient of 2e-8 in half precision, without and with a scale of 65,536 ---------- */
const fp16 = x => { const a = Math.abs(x); if (!a) return 0; const e = Math.max(-14, Math.floor(Math.log2(a))), q = 2 ** (e - 10), r = Math.round(a / q) * q; return Math.sign(x) * (r > 65504 ? Infinity : r); };
demo('amp', ({ ctx, W, H, P }) => { const g = pen(ctx, P), S = 65536, grad = 2e-8, stored = fp16(grad * S), w = 236, X = i => 4 + i * 290.4, sci = v => v === 0 ? '0' : v.toExponential(1).replace('e-', ' × 10⁻').replace(/⁻(\d+)/, (_, d) => '⁻' + [...d].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''));
  const B = [[['Forward pass', 'FP16 or FP32,', 'per operation'], P.greenBg, P.green], [['Loss'], P.greenBg, P.green], [['Scale loss up', 'loss × S'], P.violetBg, P.violet], [['Backward pass', 'scaled gradients'], P.blueBg, P.blue], [['Unscale', 'gradients ÷ S'], P.violetBg, P.violet], [['Optimizer step', 'FP32 weights'], P.amberBg, P.amber]];
  const pill = (s, i, y, c, u) => g.fade(u, () => { g.box(X(i) + 8, y - 26, w - 16, 52, '#fff', c, 12, 4); g.text(s, X(i) + w / 2, y + 1, 26, c, { w: 750 }); });
  return { dur: 8, draw(t) { g.clear(W, H); const k = Math.min(5, Math.floor((t - .3) / 1.1)); g.box(X(0) - 2, 52, X(1) + w + 6, 176, null, P.green, 18, 4, [12, 9]); g.text('torch.autocast', (X(0) + X(1) + w) / 2, 24, 28, P.green, { mono: true, w: 700 });
    g.line([[X(2) + w / 2, 82], [X(2) + w / 2, 54], [X(4) + w / 2, 54], [X(4) + w / 2, 82]], P.violet, 4, [12, 9]); g.text('GradScaler', X(3) + w / 2, 24, 28, P.violet, { mono: true, w: 700 });
    B.forEach(([l, bg, c], i) => { g.box(X(i) + (i < 2 ? 12 - i * 12 : 0), 88, w - (i < 2 ? 12 : 0), 112, bg, c, 14, i === k && t < 7.2 ? 7 : 3); l.forEach((s, j) => g.text(s, X(i) + w / 2 + (i < 1 ? 6 : 0), 144 + (j - (l.length - 1) / 2) * 30, j ? 23 : 27, j ? P.ink : c, { w: j ? 500 : 700 })); if (i) g.arrow(X(i) - 50, 144, X(i) - 6, 144, P.muted, 4); });
    const r1 = 292, r2 = 384; g.text('gradient 2.0 × 10⁻⁸, no scaling', 14, r1, 27, P.rose, { align: 'left', w: 700 }); g.text('same gradient, S = 65,536', 14, r2, 27, P.green, { align: 'left', w: 700 });
    const at = i => seg(t, .6 + i * 1.1, 1.1 + i * 1.1);
    pill(sci(fp16(grad)), 3, r1, P.rose, at(3)); pill(sci(fp16(grad)), 5, r1, P.rose, at(5)); if (at(5) > 0) g.arrow(X(3) + w + 6, r1, X(5) - 4, r1, P.rose, 4);
    pill('× 65,536', 2, r2, P.violet, at(2)); pill(sci(stored), 3, r2, P.green, at(3)); pill('÷ 65,536', 4, r2, P.violet, at(4)); pill(sci(stored / S), 5, r2, P.green, at(5)); for (const i of [2, 3, 4]) if (at(i + 1) > 0) g.arrow(X(i) + w + 4, r2, X(i + 1) + 2, r2, P.green, 4);
    g.fade(at(3), () => g.text('in FP16', X(3) + w / 2, 436, 24, P.muted, { w: 500 })); } }; });

/* ---------- checkpointing, step by step: which activations are in memory, and how often a layer runs ---------- */
demo('ckpt', ({ ctx, W, H, P }) => { const g = pen(ctx, P), N = 5, keep = [new Set([1, 2, 3, 4, 5]), new Set([1, 4])];
  const run = K => { const f = [], mem = new Set(); let runs = 0, peak = 0; const snap = (at, back, re) => { peak = Math.max(peak, mem.size); f.push({ mem: new Set(mem), at, back, re, runs, peak }); };
    for (let l = 1; l <= N; l++) { runs++; if (K.has(l)) mem.add(l); snap(l); }
    for (let l = N; l >= 1; l--) { if (!mem.has(l)) { let s = l; while (!mem.has(s)) s--; for (let q = s + 1; q <= l; q++) { runs++; mem.add(q); snap(q, false, true); } } snap(l, true); mem.delete(l); } snap(0, true); return f; };
  const F = keep.map(run), beats = Math.max(...F.map(f => f.length));
  return { dur: 11, draw(t) { g.clear(W, H); const over = t > 10.2, i = Math.floor(clamp((t - .3) / 9.6) * beats);
    F.forEach((f, r) => { const y = r * 304, s = f[Math.min(f.length - 1, i)], K = keep[r]; g.text(['Standard: store every activation', 'Checkpointed: discard, then re-compute'][r], 2, y + 20, 27, P.ink, { align: 'left', w: 700 });
      for (let l = 1; l <= N; l++) { const x = 4 + (l - 1) * 152, hot = !over && s.at === l; if (l > 1) g.arrow(x - 38, y + 84, x - 3, y + 84, P.muted, 4); g.box(x, y + 48, 112, 72, hot ? (s.back ? '#f2c9cf' : s.re ? '#ffe39a' : '#c6dcf3') : P.blueBg, hot && s.back ? P.rose : hot && s.re ? '#d98200' : P.blue, 12, hot ? 6 : 3); g.text('layer ' + l, x + 56, y + 85, 24, hot && s.back ? P.rose : P.blue, { w: 700 });
        const on = over ? K.has(l) : s.mem.has(l), passed = over || s.back || s.re || s.at >= l; g.line([[x + 56, y + 122], [x + 56, y + 142]], P.muted, 4); if (on) { g.box(x + 6, y + 144, 100, 56, P.amberBg, P.amber, 12, 3); g.text(K.has(l) ? 'kept' : 'temp', x + 56, y + 173, 23, P.amber, { w: 700 }); } else if (passed) { g.box(x + 6, y + 144, 100, 56, null, P.muted, 12, 3, [8, 7]); g.text('freed', x + 56, y + 173, 23, P.muted, { w: 600 }); } }
      const tot = over ? f[f.length - 1] : s; g.text(`most in memory: ${tot.peak}`, 4, y + 234, 25, P.amber, { align: 'left', w: 700 }); g.text(`layer runs: ${tot.runs}`, 360, y + 234, 25, P.blue, { align: 'left', w: 700 }); if (!over) g.text(s.at === 0 ? '' : s.back ? 'backward' : s.re ? 're-compute' : 'forward', 756, y + 234, 25, s.back ? P.rose : s.re ? '#a85a00' : P.muted, { align: 'right', w: 700 }); }); } }; });

/* ---------- only what the next computation needs crosses the bus ---------- */
demo('offload', ({ ctx, W, H, P }) => { const g = pen(ctx, P), it = [['parameters', P.blue, P.blueBg], ['gradients', P.rose, P.roseBg], ['optimizer states', P.violet, P.violetBg]];
  return { dur: 8.4, draw(t) { g.clear(W, H); g.box(3, 3, 300, 470, P.greenBg, P.green, 18); g.text('GPU VRAM', 153, 40, 30, P.green, { w: 700 }); g.box(540, 3, 297, 470, P.gray, P.muted, 18); g.text('System RAM', 688, 40, 30, P.ink, { w: 700 });
    g.box(27, 172, 252, 124, '#fff', P.ink, 14, 3); g.text('what is needed', 153, 216, 26, P.ink); g.text('right now', 153, 252, 26, P.ink); g.arrow(312, 234, 531, 234, P.rose, 6, true); g.text('PCIe bus', 421, 196, 27, P.rose, { w: 700 }); g.text('slow link', 421, 276, 24, P.muted, { w: 500 });
    it.forEach(([s, c, bg], i) => { const y = 84 + i * 128, a = .3 + i * 2.65, u = seg(t, a, a + .9) - seg(t, a + 1.7, a + 2.5), x0 = 562, x1 = 27; g.box(x0, y, 252, 96, u > 0 ? '#fff' : bg, u > 0 ? P.line : c, 14, 3, u > 0 ? [8, 8] : []); if (u <= 0) g.text(s, x0 + 126, y + 49, 27, c, { w: 700 }); });
    it.forEach(([s, c, bg], i) => { const y = 84 + i * 128, a = .3 + i * 2.65, u = seg(t, a, a + .9) - seg(t, a + 1.7, a + 2.5); if (u > 0) { const x = mix(562, 27, u), Y = mix(y, 172, Math.min(1, u * 2.2)); g.box(x, Y, 252, mix(96, 124, u), bg, c, 14, 5); g.text(s, x + 126, Y + mix(49, 62, u), 27, c, { w: 700 }); } }); } }; });

/* ---------- four ways to share the same four layers between two GPUs ---------- */
const LC = [['#c6dcf3', '#1d5fae'], ['#f3dba8', '#a85a00'], ['#dccff2', '#6a45b0'], ['#bfe0d3', '#087d66']];
const gpus = (g, P) => { [0, 1].forEach(k => { g.text('GPU ' + k, 85 + k * 180, 14, 22, P.muted, { w: 600 }); g.box(6 + k * 180, 30, 158, 206, '#fff', P.muted, 14, 3); }); };
const bar = (g, x, i, w, on, full = true) => g.box(x, 44 + i * 47, w, 38, full ? LC[i][0] : '#fff', full ? LC[i][1] : '#dbe8e2', 8, on ? 6 : 2.5);
demo('ddp', ({ ctx, W, H, P }) => { const g = pen(ctx, P); return { dur: 5, draw(t) { g.clear(W, H); gpus(g, P); const i = Math.floor((t - .4) / .7); for (let l = 0; l < 4; l++) for (const k of [0, 1]) bar(g, 20 + k * 180, l, 130, l === i); if (t > 3.3 && t < 4.6) { const u = seg(t, 3.4, 4.5); g.dot(mix(85, 265, u), 133, 13, P.rose, '#fff'); g.dot(mix(265, 85, u), 133, 13, P.rose, '#fff'); } } }; });
demo('fsdp', ({ ctx, W, H, P }) => { const g = pen(ctx, P); return { dur: 6.4, draw(t) { g.clear(W, H); gpus(g, P); for (let l = 0; l < 4; l++) { const a = .4 + l * 1.4, u = seg(t, a, a + .5), v = 1 - seg(t, a + .95, a + 1.25), hot = u >= 1 && v >= 1; for (const k of [0, 1]) { const x0 = 20 + k * 180; bar(g, x0, l, 130, hot, hot); if (!hot) { bar(g, x0 + k * 65, l, 65, false); if (u > 0 && v > 0) { const ox = 20 + (1 - k) * 180 + (1 - k) * 65; ctx.globalAlpha = v; bar(g, mix(ox, x0 + (1 - k) * 65, u), l, 65, true); ctx.globalAlpha = 1; } } } } } }; });
demo('tp', ({ ctx, W, H, P }) => { const g = pen(ctx, P); return { dur: 4, draw(t) { g.clear(W, H); gpus(g, P); const i = Math.floor((t - .4) / .8); for (let l = 0; l < 4; l++) for (const k of [0, 1]) { bar(g, 20 + k * 180, l, 130, l === i); g.text(k ? 'right half' : 'left half', 85 + k * 180, 64 + l * 47, 21, LC[l][1], { w: 700 }); } } }; });
demo('pp', ({ ctx, W, H, P }) => { const g = pen(ctx, P), pos = [[85, 63], [85, 110], [265, 157], [265, 204]]; return { dur: 5, draw(t) { g.clear(W, H); gpus(g, P); const i = Math.floor((t - .4) / 1.1); g.arrow(152, 118, 198, 152, P.muted, 4); pos.forEach(([x, y], l) => { bar(g, x - 65, l, 130, l === i); g.text('layer ' + (l + 1), x, y + 1, 21, LC[l][1], { w: 700 }); }); } }; });

/* ---------- all-reduce, done in two halves ---------- */
demo('allreduce', ({ ctx, W, H, P }) => { const g = pen(ctx, P), L = ['A', 'B', 'C', 'D'], cw = 104, rh = 54, T = 92, Bt = 384, px = [14, 608, 1244];
  const blue = ['#edf4fc', '#c6dcf3', '#8bb6e2', '#5f97d4'], red = ['#fdf0f1', '#f6d3d8', '#eba5af', '#dc7785'], pur = ['#efe8fa', '#dccff2', '#b79fe0', '#8d69c9'], dk = i => i === 3 ? '#fff' : P.ink;
  const cell = (x, y, w, h, s, fill, col, z = 25) => { g.box(x, y, w, h, fill, P.ink, 2, 2); if (s) s.split('|').forEach((q, i, a) => g.text(q, x + w / 2, y + h / 2 + (i - (a.length - 1) / 2) * (z + 4) + 1, z, col, { w: 700 })); };
  return { dur: 9.2, draw(t) { g.clear(W, H); const a = seg(t, .5, 1.6);
    ['All-reduce', 'Reduce-scatter', 'All-gather'].forEach((s, i) => { const m = px[i] + 2 * cw; g.text(s, m, 22, 34, P.ink, { w: 750 }); g.text('GPUs', m, 62, 25, P.muted, { w: 500 }); g.arrow(m, 318, m, 374, P.muted, 5); }); g.text('=', 520, 200, 70, P.green, { w: 700 }); g.text('+', 1136, 200, 70, P.green, { w: 700 });
    for (let c = 0; c < 4; c++) { cell(px[0] + c * cw, T, cw, 4 * rh, L[c], blue[c], dk(c), 34); cell(px[0] + c * cw, Bt, cw, 4 * rh, '', '#fff', P.ink);
      for (let r = 0; r < 4; r++) { cell(px[1] + c * cw, T + r * rh, cw, rh, L[c] + r, red[c], dk(c)); cell(px[1] + c * cw, Bt + r * rh, cw, rh, '', '#fff'); cell(px[2] + c * cw, T + r * rh, cw, rh, c === r ? L[c] : '', c === r ? pur[c] : '#fff', dk(c), 28); cell(px[2] + c * cw, Bt + r * rh, cw, rh, '', '#fff'); } }
    if (a > 0) for (let c = 0; c < 4; c++) { ctx.globalAlpha = a; cell(px[0] + c * cw, Bt, cw, 4 * rh, 'A|+B|+C|+D', P.blue, '#fff', 34); ctx.globalAlpha = 1; }
    for (let r = 0; r < 4; r++) { const s = 2 + r * .7, u = seg(t, s, s + .9), x = px[1] + r * cw, y = Bt + r * rh; if (u > 0 && u < 1) for (let c = 0; c < 4; c++) cell(mix(px[1] + c * cw, x, u), mix(T + r * rh, y, u), cw, rh, L[c] + r, red[c], dk(c)); if (u >= 1) cell(x, y, cw, rh, `A${r}+B${r}|+C${r}+D${r}`, P.rose, '#fff', 21); }
    for (let r = 0; r < 4; r++) { const s = 5.4 + r * .7, u = seg(t, s, s + .5), v = seg(t, s + .5, s + 1.1), x = px[2] + r * cw, y = Bt + r * rh; if (u > 0) for (let c = 0; c < 4; c++) cell(v > 0 ? mix(x, px[2] + c * cw, v) : x, mix(T + r * rh, y, u), cw, rh, L[r], pur[r], dk(r), 28); } } }; });
