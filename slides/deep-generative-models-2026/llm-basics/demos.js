/* Computed animations of the LLM Basics deck. Each demo('name', …) belongs to <canvas data-demo="name"> in index.html.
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

  /* ---------- order-4 character model: count, look up, sample, slide the window ---------- */
  demo('ordern', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), n = 4, show = c => c === ' ' ? '␣' : c;
    const corpus = 'the quick fox met the quiet queen. the quiet queen gave the quick fox a quilt. the quilt was quite warm. the quick quiz was quite fun. the queen quit the quiz and the fox quit too. the q';
    const count = {}; for (let i = 0; i + n < corpus.length; i++) { const h = corpus.slice(i, i + n), c = corpus[i + n]; (count[h] ||= {})[c] = (count[h][c] || 0) + 1; }
    let S, sd = 0; do { const r = rng(++sd); S = []; let s = 'the qui'; for (let k = 0; k < 9; k++) { const h = s.slice(-n), e = Object.entries(count[h]).sort((a, b) => b[1] - a[1]), N = sum(e.map(a => a[1])); let u = r() * N, j = 0; while ((u -= e[j][1]) > 0) j++; S.push({ s, h, e, N, j }); s += e[j][0]; if (k > 4 && h === ' qui') break; } } while (S.at(-1).h !== ' qui' || S.at(-1).s.length > 17);
    const tw = 84, gap = 12, x0 = 20, y = 46, one = .95, dur = 1.6 + S.length * one;
    const tl = (x, c, col, a = 1) => g.fade(a, () => { g.box(x, y, tw, 96, { gray: P.gray, green: P.greenBg, amber: P.amberBg }[col], { gray: P.muted, green: P.green, amber: P.amber }[col], 3, 14); g.text(show(c), x + tw / 2, y + 65, 50, { gray: P.muted, green: P.green, amber: P.amber }[col], 'center', 700, P.mono); });
    return { dur, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = t < 1.6 ? t / 1.6 * .5 : .5 + (t - 1.6) / one, k = Math.min(S.length - 1, Math.floor(u)), f = Math.min(1, u - k), q = S[k], slide = k + 1 < S.length ? part(f, .78, 1) : 0, hit = f > .42;
      const L = 7, start = q.s.length - L, X = i => x0 + (i - start - slide) * (tw + gap);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x0 + 8 * (tw + gap), 160); ctx.clip();
      for (let i = Math.max(0, start); i < q.s.length; i++) tl(X(i), q.s[i], i >= q.s.length - n ? 'green' : 'gray', i === start ? 1 - slide : 1);
      tl(X(q.s.length), hit ? q.e[q.j][0] : '?', 'amber'); if (slide > 0) tl(X(q.s.length + 1), '?', 'amber', slide); ctx.restore();
      const a = x0 + 3 * (tw + gap), b = a + 4 * tw + 3 * gap; [[a, b, a, b]].forEach(() => { g.line(a, y + 114, a, y + 130, P.green, 4); g.line(b, y + 114, b, y + 130, P.green, 4); g.line(a, y + 130, b, y + 130, P.green, 4); });
      g.text('history: the last n = 4 characters', (a + b) / 2, y + 172, 30, P.green, 'center', 650);
      g.text(q.s + (hit ? q.e[q.j][0] : ''), x0, 330, 40, P.ink, 'left', 700, P.mono); g.text('text so far', x0, 282, 26, P.muted, 'left'); g.text('counts from a toy text of seven sentences', x0, 408, 26, P.muted, 'left');
      const bx = 960; g.text('P( next | history )', bx, 40, 34, P.ink, 'left', 700);
      q.e.forEach(([c, v], i) => { const yy = 70 + i * 60, w = 380 * v / q.N * part(f, 0, .25), on = hit && i === q.j; g.box(bx, yy, 48, 46, on ? P.amberBg : P.gray, on ? P.amber : P.line, 3, 8); g.text(show(c), bx + 24, yy + 34, 32, on ? P.amber : P.body, 'center', 700, P.mono); g.box(bx + 64, yy + 4, w, 38, on ? P.amber : GL.green, null, 0, 6); g.text(`${v}/${q.N}`, bx + 76 + w, yy + 34, 28, on ? P.amber : P.muted, 'left', on ? 700 : 500); });
    } };
  });

  /* ---------- sinusoidal position encoding, row by row ---------- */
  demo('pe', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), D = 128, N = 100, pe = (pos, i) => { const w = pos / 10000 ** (2 * Math.floor(i / 2) / D); return i % 2 ? Math.cos(w) : Math.sin(w); };
    const cv = document.createElement('canvas'); cv.width = D; cv.height = N; const c2 = cv.getContext('2d'), im = c2.createImageData(D, N), A = [29, 95, 174], Bc = [255, 255, 255], C = [168, 90, 0];
    const col = v => v < 0 ? A.map((a, k) => mix(Bc[k], a, -v)) : C.map((a, k) => mix(Bc[k], a, v));
    for (let p = 0; p < N; p++) for (let i = 0; i < D; i++) { const c = col(pe(p, i)); im.data.set([...c, 255], 4 * (p * D + i)); } c2.putImageData(im, 0, 0);
    const x0 = 90, y0 = 10, w = 680, h = 430, y1 = 545, amp = 48;
    return { dur: 6.5, draw(t) {
      ctx.clearRect(0, 0, W, H); const p = Math.min(N - 1, Math.floor(N * clamp(t / 6.2))), rh = h / N;
      ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, D, p + 1, x0, y0, w, (p + 1) * rh); g.box(x0, y0, w, h, null, P.ink, 3, 0);
      [0, 20, 40, 60, 80].forEach(v => g.text(v, x0 - 12, y0 + v * rh + 14, 24, P.muted, 'right')); ctx.save(); ctx.translate(24, y0 + h / 2); ctx.rotate(-Math.PI / 2); g.text('position pos', 0, 0, 26, P.ink); ctx.restore();
      g.box(x0 - 4, y0 + p * rh - 3, w + 8, rh + 6, null, P.green, 4, 3);
      for (let k = 0; k <= 100; k++) { ctx.fillStyle = `rgb(${col(1 - k / 50)})`; ctx.fillRect(x0 + w + 24, y0 + k * h / 101, 22, h / 101 + 1); } g.text('1', x0 + w + 56, y0 + 18, 24, P.muted, 'left'); g.text('−1', x0 + w + 54, y0 + h, 24, P.muted, 'left'); g.text('0', x0 + w + 56, y0 + h / 2 + 8, 24, P.muted, 'left');
      g.text(`row ${p}: PE of position ${p}`, x0, 480, 26, P.green, 'left', 700); g.line(x0, y1, x0 + w, y1, P.line, 3);
      ctx.beginPath(); for (let i = 0; i < D; i++) ctx[i ? 'lineTo' : 'moveTo'](x0 + (i + .5) * w / D, y1 - amp * pe(p, i)); ctx.strokeStyle = P.green; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
      [0, 20, 40, 60, 80, 100, 120].forEach(v => g.text(v, x0 + (v + .5) * w / D, 622, 24)); g.text('dimension', x0 + w, 480, 26, P.ink, 'right');
    } };
  });

  /* ---------- RoPE: rotate q by mθ and k by nθ ---------- */
  demo('rope', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), th = .42, q0 = [1, .35], k0 = [.95, .5], ang = v => Math.atan2(v[1], v[0]), len = v => Math.hypot(...v), cx = 180, cy = 180, R = 138, vec = (v, a) => [cx + R * len(v) / 1.12 * Math.cos(ang(v) + a), cy - R * len(v) / 1.12 * Math.sin(ang(v) + a)];
    const dot = dm => len(q0) * len(k0) * Math.cos(ang(q0) - ang(k0) + dm * th), X = v => 440 + v * 56, Y = v => 200 - v * 92;
    return { dur: 7.4, draw(t) {
      ctx.clearRect(0, 0, W, H); const s = 6 * part(t, .5, 3.6), e = 5 * part(t, 4.2, 6.8), n = s, m = 2 + s + e, a = vec(q0, m * th), b = vec(k0, n * th);
      g.dot(cx, cy, R + 10, P.gray, P.line, 3); g.line(cx - R - 24, cy, cx + R + 24, cy, P.line, 3); g.line(cx, cy - R - 24, cx, cy + R + 24, P.line, 3);
      ctx.beginPath(); ctx.arc(cx, cy, 46, -ang(q0) - m * th, -ang(k0) - n * th); ctx.strokeStyle = P.green; ctx.lineWidth = 6; ctx.stroke();
      g.arrow(cx, cy, ...b, P.amber, 8); g.arrow(cx, cy, ...a, P.blue, 8);
      const lab = (v, an, s2, c) => g.text(s2, cx + (R * len(v) / 1.12 + 26) * Math.cos(ang(v) + an), cy - (R * len(v) / 1.12 + 26) * Math.sin(ang(v) + an) + 12, 34, c, 'center', 750); lab(q0, m * th, 'q', P.blue); lab(k0, n * th, 'k', P.amber);
      g.line(X(0), Y(-1.15), X(0), Y(1.3), P.line, 3); g.line(X(0), Y(0), X(8.2), Y(0), P.ink, 3); g.curve(v => dot(v), 0, 8, X, Y, GL.green, 5); for (let v = 0; v <= 8; v += 2) g.text(v, X(v), Y(-1.15) + 34, 24); g.text('m − n', X(8.4), Y(0) - 14, 26, P.ink, 'right', 650);
      g.dot(X(m - n), Y(dot(m - n)), 14, P.green, '#fff', 4); g.text('q · k after rotation', X(0) + 12, 32, 27, P.green, 'left', 700);
      g.text(`m = ${m.toFixed(1)}`, X(5), 30, 27, P.blue, 'left', 700); g.text(`n = ${n.toFixed(1)}`, X(5), 64, 27, P.amber, 'left', 700); g.text(`q · k = ${dot(m - n).toFixed(2).replace('-', '−')}`, X(5), 98, 27, P.green, 'left', 700);
    } };
  });

  /* ---------- sampling 60 times from the same distribution ---------- */
  demo('sample', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), v = [381, 246, 232, 220, 183, 183, 174, 147, 141, 117, 108, 72, 69, 66, 56, 51, 51, 40, 40, 36], name = { 0: 'restroom', 2: 'grocery', 4: 'store', 6: 'airport', 8: 'bathroom', 10: 'beach', 12: 'doctor', 14: 'hospital', 16: 'pub', 18: 'gym' }, tot = sum(v), M = 60;
    const draw1 = r => { let u = r() * tot, i = 0; while ((u -= v[i]) > 0) i++; return i; }; let D, sd = 0; do { const r = rng(++sd); D = Array.from({ length: M }, () => draw1(r)); } while (D[0] !== 8 || D[1] === 8);
    const y = i => 14 + i * 31, bx = 760, when = k => k ? 2.4 + (k - 1) * .075 : .9;
    return { dur: 7.2, draw(t) {
      ctx.clearRect(0, 0, W, H); g.text('He wanted', 20, 300, 40, P.ink, 'left'); g.text('to go to the', 20, 352, 40, P.ink, 'left'); g.arrow(262, 318, 334, 318, P.ink, 5);
      g.box(344, 235, 250, 166, P.greenBg, P.green, 3, 26); g.text('Model', 469, 334, 46, P.green, 'center', 750); g.arrow(600, 290, 738, 120, P.ink, 5); g.arrow(600, 346, 738, 540, P.ink, 5);
      const k = D.findLastIndex((_, j) => t >= when(j)), cur = k < 0 ? -1 : k < M - 1 || t < when(M - 1) + .3 ? D[k] : -1, c = Array(20).fill(0);
      v.forEach((w, i) => { const on = i === cur || (i === 8 && k >= 0 && t < 2.4); g.box(bx, y(i), w * .78, 20, on ? P.rose : GL.rose, null, 0, 3); if (name[i]) g.text(name[i], bx + 330, y(i) + 21, i === 8 ? 34 : 29, i === 8 && k >= 0 ? P.rose : P.muted, 'left', i === 8 && k >= 0 ? 750 : 500); });
      for (let j = 0; j <= k; j++) { const i = D[j]; g.dot(bx + 516 + c[i]++ * 19, y(i) + 10, 7.5, j ? P.blue : P.rose); }
      g.text(k < 1 ? '1st draw' : `${k + 1} draws`, W - 10, 628, 32, P.ink, 'right', 700);
      if (k < 0) { const f = clamp(t / .9), i = Math.floor(f * 40) % 20; g.dot(bx - 14, y(i) + 10, 7, P.rose); }
    } };
  });

  /* ---------- top-k keeps a number of tokens, top-p keeps an amount of probability ---------- */
  demo('nucleus', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), z = [3, 2.75, 2.5, 2.35, 2.1, 1.9, 1.7, 1.45, 1.2, .9, .6, .3], K = 4, p0 = .9, base = 186, bw = 54;
    const panel = (x, p, keep, c, title, note) => { p.forEach((v, i) => { const h = v * 280, on = i < keep; g.box(x + i * (bw + 8), base - h, bw, h, on ? P[c] : GL[c], null, 0, 5); }); g.line(x - 6, base, x + 12 * (bw + 8), base, P.ink, 3); const w = keep * (bw + 8); g.box(x - 7, base + 9, w + 4, 10, P[c], null, 0, 5); g.text(title, x + 12 * (bw + 8), 34, 32, P[c], 'right', 700); g.text(note, x + 12 * (bw + 8), 72, 28, P.body, 'right'); };
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const T = mix(3.2, .26, part(t, .8, 6.4)), p = softmax(z, T); let s = 0, n = 0; while (s < p0) s += p[n++];
      panel(40, p, K, 'amber', 'top-k, k = 4', `keeps ${Math.round(100 * sum(p.slice(0, K)))}% of the probability`); panel(910, p, n, 'green', 'top-p, p = 0.9', `keeps ${n} token${n > 1 ? 's' : ''}`);
      g.text(t < 3.4 ? 'flatter' : 'peakier', 40, 228, 28, P.muted, 'left'); g.text(t < 3.4 ? 'flatter' : 'peakier', 910, 228, 28, P.muted, 'left');
    } };
  });

  /* ---------- DPO on a toy policy: softmax over five answers, gradient descent on the loss ---------- */
  demo('dpo', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), z0 = [.2, -.4, .5, 1.1, -.2], w = 1, l = 3, beta = 1, lr = .35, N = 40, S = [], ref = softmax(z0); let z = [...z0];
    for (let s = 0; s <= N; s++) { const p = softmax(z), r = i => beta * Math.log(p[i] / ref[i]), wt = 1 / (1 + Math.exp(r(w) - r(l))); S.push({ p, wt, loss: -Math.log(1 - wt) }); z = z.map((v, i) => v + lr * beta * wt * ((i === w) - (i === l))); }   // ∇ log p(w) − ∇ log p(l) = e_w − e_l
    const base = 214, bw = 104, X = s => 1010 + s / N * 600, Y = v => 214 - v * 330;
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = N * part(t, .8, 5.6), i = Math.min(N - 1, Math.floor(u)), f = u - i, p = S[i].p.map((v, j) => mix(v, S[i + 1].p[j], f)), wt = mix(S[i].wt, S[i + 1].wt, f);
      p.forEach((v, j) => { const x = 60 + j * (bw + 44), h = v * 320, c = j === w ? P.green : j === l ? P.rose : '#b9cbc4'; g.box(x, base - h, bw, h, c, null, 0, 6); const hr = ref[j] * 320; g.line(x - 8, base - hr, x + bw + 8, base - hr, P.ink, 4, [9, 8]); g.text(['y₁', '', 'y₂', '', 'y₃'][j], x + bw / 2, 250, 30, P.muted); if (j === w || j === l) { g.text('y', x + bw / 2 - 6, 248, 34, c, 'center', 750); g.text(j === w ? 'w' : 'l', x + bw / 2 + 14, 256, 24, c, 'center', 750); } });
      g.line(40, base, 780, base, P.ink, 3); g.text('π(y | x) of a toy policy; dashed: π', 40, 34, 28, P.ink, 'left', 650); g.text('ref', 40 + g.width('π(y | x) of a toy policy; dashed: π', 28, 650) + 2, 42, 20, P.ink, 'left', 650);
      g.line(X(0), 214, X(N), 214, P.ink, 3); g.line(X(0), 214, X(0), 40, P.line, 3); ctx.beginPath(); S.forEach((q, j) => { if (j <= u) ctx[j ? 'lineTo' : 'moveTo'](X(j), Y(q.wt)); }); ctx.lineTo(X(u), Y(wt)); ctx.strokeStyle = P.amber; ctx.lineWidth = 6; ctx.stroke(); g.dot(X(u), Y(wt), 11, P.amber, '#fff', 3);
      g.text('0.5', X(0) - 12, Y(.5) + 9, 24, P.muted, 'right'); g.text('0', X(0) - 12, 222, 24, P.muted, 'right'); g.text('gradient step', X(N), 250, 26, P.muted, 'right'); g.text(`weight σ(r(y`, X(N) - 330, 52, 28, P.amber, 'left', 700); let x = X(N) - 330 + g.width('weight σ(r(y', 28, 700); g.text('l', x, 60, 20, P.amber, 'left', 700); x += 8; g.text(') − r(y', x, 52, 28, P.amber, 'left', 700); x += g.width(') − r(y', 28, 700); g.text('w', x, 60, 20, P.amber, 'left', 700); x += 16; g.text(')) = ' + wt.toFixed(2), x, 52, 28, P.amber, 'left', 700);
    } };
  });
})();
