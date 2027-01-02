/* Computed animations of this deck. Every number on screen comes from the formulas below; the random seed is fixed.
   How a demo is registered and played: see the top of ../../assets/anim.js. MNIST is in mnist2d.js. */
const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const text = (ctx, s, x, y, size, color, align = 'left', weight = 500, font = '"Inter","Noto Sans TC",sans-serif') => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); };
const dot = (ctx, x, y, r, fill, stroke, w = 3) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); } };
const psub = (ctx, sub, x, y, size, color, tail = '') => { text(ctx, 'p', x, y, size, color, 'left', 750); let w = ctx.measureText('p').width; text(ctx, sub, x + w, y + size * .2, size * .66, color, 'left', 700); w += ctx.measureText(sub).width; if (tail) { text(ctx, tail, x + w, y, size, color, 'left', 600); w += ctx.measureText(tail).width; } return x + w; };   // p with a subscript
const box = (ctx, x, y, w, h, r, fill, stroke, lw = 3) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };

/* ---------- a digit image read as numbers, row by row ---------- */
demo('pixels', ({ ctx, W, H, P }) => {
  const c = 46, X = 40, Y = 8, X2 = W - 14 * c - 40;
  return { dur: 3.6, draw(t) {
    ctx.clearRect(0, 0, W, H); const k = clamp(t / 3.2) * 196;
    box(ctx, X - 4, Y - 4, 14 * c + 8, 14 * c + 8, 6, '#fff', P.ink, 4);
    MNIST.one.forEach((row, i) => row.forEach((v, j) => {
      ctx.fillStyle = `rgba(20,43,40,${v})`; ctx.fillRect(X + j * c, Y + i * c, c + .5, c + .5);
      if (i * 14 + j > k) return;
      ctx.fillStyle = v ? `rgba(8,125,102,${.12 + .5 * v})` : P.gray; ctx.fillRect(X2 + j * c + 1.5, Y + i * c + 1.5, c - 3, c - 3);
      text(ctx, v === 0 ? '0' : v === 1 ? '1' : v.toFixed(1).slice(1), X2 + (j + .5) * c, Y + (i + .5) * c + 8, 23, v ? P.ink : '#8a9c96', 'center', v ? 700 : 400);
    }));
    if (k < 196) { const i = Math.floor(k / 14), j = Math.floor(k) % 14; ctx.strokeStyle = '#d98200'; ctx.lineWidth = 5; ctx.strokeRect(X + j * c, Y + i * c, c, c); }
    text(ctx, '≃', W / 2, H / 2 + 26, 80, P.muted, 'center', 500);
  } };
});

/* ---------- discriminative: fit P(Y|X) and look only at the border ---------- */
const plane = (W, H) => { const s = Math.min(W / 7.4, H / 5.4); return { x: z => W / 2 + (z - .55) * s, y: z => H / 2 - z * s, ix: x => (x - W / 2) / s + .55, iy: y => (H / 2 - y) / s, s }; };
demo('disc', ({ ctx, W, H, P }) => {
  const p = plane(W, H), pts = MNIST.pts, path = [];
  let w = [-1.1, 2.2, .4];                                                    // logistic regression, a bad starting line
  const prob = (w, a, b) => 1 / (1 + Math.exp(-(w[0] * a + w[1] * b + w[2])));   // P(Y = 1 | z)
  for (let i = 0; i <= 400; i++) {
    const g = [0, 0, 0]; let ok = 0;
    for (const [a, b, y] of pts) { const e = prob(w, a, b) - y; g[0] += e * a; g[1] += e * b; g[2] += e; ok += Math.abs(e) < .5; }
    path.push({ w: [...w], acc: ok / pts.length }); w = w.map((v, k) => v - .35 * g[k] / pts.length);
  }
  return { dur: 5, draw(t) {
    ctx.clearRect(0, 0, W, H); const i = Math.round(400 * ease(t / 4.6) ** 2), s = path[i], c = 40;
    for (let x = 0; x < W; x += c) for (let y = 0; y < H; y += c) { const q = prob(s.w, p.ix(x + c / 2), p.iy(y + c / 2)); ctx.fillStyle = q > .5 ? `rgba(29,95,174,${(q - .5) * .34})` : `rgba(168,90,0,${(.5 - q) * .34})`; ctx.fillRect(x, y, c, c); }
    const [a, b, d] = s.w, n = Math.hypot(a, b), ox = -a * d / n / n, oy = -b * d / n / n;   // the line a z1 + b z2 + d = 0
    ctx.beginPath(); ctx.moveTo(p.x(ox - b / n * 9), p.y(oy + a / n * 9)); ctx.lineTo(p.x(ox + b / n * 9), p.y(oy - a / n * 9)); ctx.strokeStyle = P.ink; ctx.lineWidth = 7; ctx.stroke();
    for (const [u, v, y] of pts) dot(ctx, p.x(u), p.y(v), 9, y ? P.blue : '#d98200', '#fff', 2);
    box(ctx, 16, H - 74, 412, 58, 14, '#fffffff0', P.line); text(ctx, `${(s.acc * 100).toFixed(1)}% correct (140 images)`, 34, H - 36, 28, P.ink, 'left', 700);
    text(ctx, 'is 1', 26, 48, 32, P.blue, 'left', 750); text(ctx, 'is 0', W - 26, 48, 32, P.amber, 'right', 750);
  } };
});

/* ---------- generative: fit p(x, y), then draw new points and turn them back into pictures ---------- */
demo('gen', ({ ctx, W, H, P }) => {
  const h = H - 190, p = plane(W, h), r = rng(20), N = 6, fit = MNIST.fit;
  const chol = ([[a, b], [, d]]) => { const l = Math.sqrt(a); return [l, b / l, Math.sqrt(d - b * b / a)]; }, L = fit.map(f => chol(f.cov));
  const at = (k, u, v) => [fit[k].mean[0] + L[k][0] * u, fit[k].mean[1] + L[k][1] * u + L[k][2] * v];
  const new_ = Array.from({ length: N }, () => { const y = r() < fit[1].n / (fit[0].n + fit[1].n) ? 1 : 0; return { y, z: at(y, normal(r), normal(r)) }; });
  const pic = z => { const c = document.createElement('canvas'); c.width = c.height = 14; const g = c.getContext('2d'), d = g.createImageData(14, 14);   // picture = mean + z1 pc1 + z2 pc2
    MNIST.mean.forEach((m, i) => { const v = clamp(m + z[0] * MNIST.pc[0][i] + z[1] * MNIST.pc[1][i]); d.data.set([255 - 235 * v, 255 - 212 * v, 255 - 215 * v, 255], 4 * i); }); g.putImageData(d, 0, 0); return c; };
  const pics = new_.map(s => pic(s.z)), tile = 126, gap = (W - N * tile) / (N - 1);
  return { dur: 6.4, draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (const [u, v, y] of MNIST.pts) dot(ctx, p.x(u), p.y(v), 6, y ? '#1d5fae40' : '#d9820050');
    fit.forEach((f, k) => [2, 1].forEach(q => { const s = q * ease(t / 1.2); ctx.beginPath(); for (let a = 0; a <= 64; a++) { const z = at(k, s * Math.cos(a / 64 * 2 * Math.PI), s * Math.sin(a / 64 * 2 * Math.PI)); ctx.lineTo(p.x(z[0]), p.y(z[1])); } ctx.fillStyle = k ? '#1d5fae24' : '#d9820026'; ctx.fill(); ctx.strokeStyle = k ? P.blue : '#d98200'; ctx.lineWidth = 4; ctx.stroke(); }));
    new_.forEach((s, i) => { const e = (t - 1.4 - i * .5) / .5, x = i * (tile + gap), y = H - tile - 6, c = s.y ? P.blue : '#d98200'; if (e < 0) return;
      const X = p.x(s.z[0]), Y = p.y(s.z[1]), k = ease(e);
      if (e < 1.6) { ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + (x + tile / 2 - X) * k, Y + (y - Y) * k); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.stroke(); }
      dot(ctx, X, Y, 15, c, '#fff', 3); text(ctx, i + 1, X, Y + 7, 20, '#fff', 'center', 750);
      if (e < 1) return;
      ctx.imageSmoothingEnabled = true; ctx.drawImage(pics[i], x, y, tile, tile); box(ctx, x, y, tile, tile, 8, null, c, 4); text(ctx, i + 1, x + 10, y + 26, 22, c, 'left', 750); });
  } };
});

/* ---------- KL divergence: gradient descent moves p_model onto p_data ---------- */
const KL = (() => {
  const n = 240, lo = -5, dx = 10 / n, xs = Array.from({ length: n }, (_, i) => lo + (i + .5) * dx);
  const g = (x, m, s) => Math.exp(-(((x - m) / s) ** 2) / 2) / s / Math.sqrt(2 * Math.PI);
  const mix = q => { const w = 1 / (1 + Math.exp(-q[0])), s1 = Math.exp(q[2]), s2 = Math.exp(q[4]); return xs.map(x => w * g(x, q[1], s1) + (1 - w) * g(x, q[3], s2)); };
  const data = mix([Math.log(.6 / .4), -1.7, Math.log(.7), 1.8, Math.log(.55)]);
  const kl = m => data.reduce((a, p, i) => a + p * Math.log(p / m[i]) * dx, 0), logl = m => data.reduce((a, p, i) => a + p * Math.log(m[i]) * dx, 0);
  let q = [0, 1.6, Math.log(1.3), 2.6, Math.log(1.3)]; const run = [];
  for (let i = 0; i <= 260; i++) { const m = mix(q), k = kl(m); run.push({ m, kl: k, ll: logl(m) }); const d = q.map((v, j) => { const r = [...q]; r[j] += 1e-4; return (kl(mix(r)) - k) / 1e-4; }); q = q.map((v, j) => v - .12 * d[j]); }
  return { xs, dx, data, run };
})();
demo('kl', ({ ctx, W, H, P }) => {
  const w = 1040, X = x => 20 + (x + 5) * (w - 40) / 10, top = 330, Y = p => top - p * 760, base = 500, Z = v => base - v * 190;
  const curve = (f, y) => { ctx.beginPath(); KL.xs.forEach((x, i) => ctx.lineTo(X(x), y(f[i]))); };
  const gx = i => w + 110 + i / 260 * (W - w - 140), gy = v => 560 - v / KL.run[0].kl * 330;
  return { dur: 7, draw(t) {
    ctx.clearRect(0, 0, W, H); const i = Math.round(260 * clamp((t - .8) / 5.8) ** 1.7), s = KL.run[i], f = KL.data.map((p, j) => p * Math.log(p / s.m[j]));
    curve(KL.data, Y); ctx.lineTo(X(5), top); ctx.lineTo(X(-5), top); ctx.fillStyle = '#087d6622'; ctx.fill(); curve(KL.data, Y); ctx.strokeStyle = P.green; ctx.lineWidth = 6; ctx.stroke();
    curve(s.m, Y); ctx.strokeStyle = P.rose; ctx.lineWidth = 6; ctx.setLineDash([18, 10]); ctx.stroke(); ctx.setLineDash([]);
    curve(KL.run[0].m, Y); ctx.strokeStyle = '#b3364a50'; ctx.lineWidth = 4; ctx.setLineDash([6, 10]); ctx.stroke(); ctx.setLineDash([]); text(ctx, 'start', X(2.75), Y(.17), 26, '#b3364aa0', 'left', 600);
    ctx.fillStyle = P.line; ctx.fillRect(20, top, w - 40, 4); ctx.fillRect(20, base, w - 40, 4);
    const f0 = KL.data.map((p, j) => p * Math.log(p / KL.run[0].m[j]));   // the starting point stays visible, very light
    KL.xs.forEach((x, j) => { ctx.fillStyle = f0[j] > 0 ? '#d9820022' : '#1d5fae22'; const y = Math.max(Z(f0[j]), top + 12); ctx.fillRect(X(x) - 2.2, Math.min(y, base), 4.6, Math.abs(base - y)); });
    KL.xs.forEach((x, j) => { ctx.fillStyle = f[j] > 0 ? '#d98200b0' : '#1d5faea0'; const y = Math.max(Z(f[j]), top + 12); ctx.fillRect(X(x) - 2.2, Math.min(y, base), 4.6, Math.abs(base - y)); });
    psub(ctx, 'data', X(-4.7), 60, 38, P.green); psub(ctx, 'model', X(-4.7), 112, 38, P.rose);
    psub(ctx, 'model', psub(ctx, 'data', psub(ctx, 'data', 20, 600, 28, P.muted, ' · log( '), 600, 28, P.muted, ' / '), 600, 28, P.muted, '), orange is positive, blue negative; the pale curve is the start');
    text(ctx, 'KL =', w + 110, 76, 40, P.ink, 'left', 700); text(ctx, s.kl.toFixed(3), w + 215, 78, 68, P.amber, 'left', 780);
    text(ctx, 'E[ log', w + 110, 142, 30, P.muted, 'left', 600); text(ctx, '−' + Math.abs(s.ll).toFixed(3), psub(ctx, 'model', w + 206, 142, 30, P.muted, ' ] =') + 14, 142, 32, P.green, 'left', 750);
    ctx.strokeStyle = P.line; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(gx(0), 200); ctx.lineTo(gx(0), 560); ctx.lineTo(gx(260), 560); ctx.stroke();
    ctx.beginPath(); for (let j = 0; j <= i; j += 2) ctx.lineTo(gx(j), gy(KL.run[j].kl)); ctx.strokeStyle = '#d98200'; ctx.lineWidth = 6; ctx.stroke(); dot(ctx, gx(i), gy(s.kl), 11, '#d98200', '#fff'); text(ctx, KL.run[0].kl.toFixed(3), gx(0) + 16, gy(KL.run[0].kl) + 34, 26, P.amber, 'left', 700);
    text(ctx, 'gradient descent steps', gx(260), 602, 28, P.muted, 'right'); text(ctx, 'KL', gx(0), 188, 28, P.muted, 'center');
  } };
});

/* ---------- walking in a latent space: a tiny decoder made of one formula ---------- */
demo('latent', ({ ctx, W, H, P }) => {
  const a = H - 70, X = z => 70 + (z + 2.6) * a / 5.2, Y = z => 16 + a - (z + 2.6) * a / 5.2, mix = (p, q, k) => p.map((v, i) => Math.round(v + (q[i] - v) * k));
  const shape = (z1, z2, cx, cy, R, face) => {                                 // z1: how deep the petals are, z2: how big, and the colour
    const depth = .30 / (1 + Math.exp(-1.7 * z1)), big = 1 + .15 * z2, c = mix([191, 224, 211], [240, 190, 110], 1 / (1 + Math.exp(-1.5 * z2)));
    ctx.beginPath(); for (let i = 0; i <= 120; i++) { const u = i / 120 * 2 * Math.PI, r = R * big * (1 - depth + depth * Math.cos(6 * u)); ctx.lineTo(cx + r * Math.sin(u), cy - r * Math.cos(u)); }
    ctx.fillStyle = `rgb(${c})`; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = face ? 7 : 2.5; ctx.lineJoin = 'round'; ctx.stroke(); if (!face) return;
    R *= big; const e = R * .17; dot(ctx, cx - e, cy - R * .06, R * .05, P.ink); dot(ctx, cx + e, cy - R * .06, R * .05, P.ink); ctx.beginPath(); ctx.arc(cx, cy + R * .03, R * .13, .15 * Math.PI, .85 * Math.PI); ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt';
  };
  const walk = u => [1.75 * Math.sin(2 * Math.PI * u + .5), 1.75 * Math.sin(4 * Math.PI * u + 1.1)];
  return { dur: 9, draw(t) {
    ctx.clearRect(0, 0, W, H); const u = ease(t / 9), [z1, z2] = walk(u);
    box(ctx, 70, 16, a, a, 20, '#fff', P.line, 3);
    for (let r = 6; r > 0; r--) { ctx.beginPath(); ctx.arc(X(0), Y(0), r / 6 * a * .47, 0, 2 * Math.PI); ctx.fillStyle = 'rgba(29,95,174,.035)'; ctx.fill(); }
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) shape(i, j, X(i), Y(j), 38);
    ctx.beginPath(); for (let k = 0; k <= 200 * u; k++) { const z = walk(k / 200); ctx.lineTo(X(z[0]), Y(z[1])); } ctx.strokeStyle = '#b3364aa0'; ctx.lineWidth = 5; ctx.stroke(); dot(ctx, X(z1), Y(z2), 17, P.rose, '#fff', 5);
    text(ctx, 'z₁ →', 70 + a, H - 14, 32, P.muted, 'right', 700); text(ctx, 'z₂', 34, 60, 32, P.muted, 'center', 700); text(ctx, '↑', 34, 28, 30, P.muted, 'center', 700);
    const mx = 70 + a; ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(mx + 34, H / 2); ctx.lineTo(mx + 74, H / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx + 80, 170); ctx.lineTo(mx + 300, 90); ctx.lineTo(mx + 300, H - 90); ctx.lineTo(mx + 80, H - 170); ctx.closePath(); ctx.fillStyle = P.greenBg; ctx.fill(); ctx.lineJoin = 'round'; ctx.strokeStyle = P.green; ctx.stroke();
    text(ctx, 'Decoder', mx + 190, H / 2 - 24, 36, P.green, 'center', 750); text(ctx, `z₁ = ${z1.toFixed(2)}`, mx + 190, H / 2 + 34, 32, P.ink, 'center', 650); text(ctx, `z₂ = ${z2.toFixed(2)}`, mx + 190, H / 2 + 80, 32, P.ink, 'center', 650);
    ctx.strokeStyle = P.ink; ctx.beginPath(); ctx.moveTo(mx + 306, H / 2); ctx.lineTo(mx + 346, H / 2); ctx.stroke();
    shape(z1, z2, mx + 580, H / 2, 200, true);
  } };
});

/* ---------- autoregressive generation with a bigram model counted from twelve sentences ---------- */
const BI = (() => {
  const corpus = ['the cat chased the mouse', 'the mouse hid in the house', 'the cat slept in the house', 'the dog chased the cat', 'a mouse escaped the cat', 'the cat put on a hat', 'a dog slept on the mat', 'the mouse put on a hat', 'the dog hid the hat', 'a cat slept on the dog', 'the cat hid in a hat', 'the dog chased a mouse'];
  const c = {}; for (const s of corpus) { const w = ['⟨s⟩', ...s.split(' '), '⟨/s⟩']; for (let i = 1; i < w.length; i++) { const m = c[w[i - 1]] ??= {}; m[w[i]] = (m[w[i]] || 0) + 1; } }
  return prev => { const m = Object.entries(c[prev]), n = m.reduce((a, e) => a + e[1], 0); return m.map(([w, k]) => ({ w, k, n, p: k / n })).sort((a, b) => b.p - a.p || (a.w < b.w ? -1 : 1)); };
})();
const sample = seed => { const r = rng(seed), out = []; let w = '⟨s⟩', P = 1; while (w !== '⟨/s⟩' && out.length < 20) { const d = BI(w), u = r(); let a = 0, j = 0; while (a + d[j].p < u) a += d[j++].p; P *= d[j].p; out.push({ prev: w, d, u, j, P }); w = d[j].w; } return out; };
demo('ar', ({ ctx, W, H, P }) => {
  const S = sample(35), T = 1.5, col = [P.green, P.blue, '#a85a00', P.rose, P.violet, '#56716a', '#24423d'];
  const chip = (s, x, y, on, k = 1) => { ctx.font = '700 40px "Inter",sans-serif'; const w = ctx.measureText(s).width + 44; ctx.globalAlpha = k; box(ctx, x, y - 48, w, 70, 16, on ? P.amberBg : P.greenBg, on ? '#d98200' : '#bfe0d3', 4); text(ctx, s, x + 22, y, 40, P.ink, 'left', 700); ctx.globalAlpha = 1; return w; };
  return { dur: S.length * T + .3, draw(t) {
    ctx.clearRect(0, 0, W, H); const i = Math.min(Math.floor(t / T), S.length - 1), e = t - i * T, s = S[i], done = e > 1.1;
    let x = 4; x += chip('⟨s⟩', x, 60, !done && i === 0) + 14; for (let k = 0; k < i; k++) x += chip(S[k].d[S[k].j].w, x, 60, !done && k === i - 1) + 14;
    if (done) chip(s.d[s.j].w, x, 60, true, clamp((e - 1.1) / .25)); else { ctx.setLineDash([10, 8]); box(ctx, x, 12, 130, 70, 16, null, '#8fa09b', 4); ctx.setLineDash([]); text(ctx, '?', x + 65, 62, 42, P.muted, 'center', 750); }
    text(ctx, `after the word ${s.prev}, the 12 sentences continue with:`, 4, 158, 32, P.muted);
    let a = 0; const bw = W - 8, y = 196, h = 116, g = ease(e / .35);
    s.d.forEach((d, j) => { const X = 4 + a * bw * g, w = d.p * bw * g, c = col[j % col.length], hit = done && j === s.j; box(ctx, X + 2, y, Math.max(w - 4, 1), h, 12, hit ? c : c + '26', c, hit ? 6 : 3);
      if (w > 90) { text(ctx, d.w, X + w / 2, y + 50, w < 130 ? 26 : 34, hit ? '#fff' : P.ink, 'center', 700); if (w > 130) text(ctx, `${d.k}/${d.n} = ${d.p.toFixed(2)}`, X + w / 2, y + 92, w < 170 ? 21 : 27, hit ? '#fff' : P.muted, 'center'); } a += d.p; });
    if (e > .35) { const k = ease((e - .35) / .6), px = 4 + bw * (s.u + (1 - k) * .35 * Math.cos(k * 14)), q = clamp(px, 10, W - 10); ctx.beginPath(); ctx.moveTo(q, y + h + 8); ctx.lineTo(q - 20, y + h + 44); ctx.lineTo(q + 20, y + h + 44); ctx.closePath(); ctx.fillStyle = '#d98200'; ctx.fill(); if (k === 1) text(ctx, `u = ${s.u.toFixed(2)}`, clamp(q, 80, W - 80), y + h + 82, 32, P.amber, 'center', 750); }
    const Pn = done ? s.P : i ? S[i - 1].P : 1, n = done ? i + 1 : i; text(ctx, `p(x) = ${n ? S.slice(0, n).map(v => v.d[v.j].p.toFixed(2)).join(' × ') : '1'}`, 4, 474, 32, P.ink, 'left', 600); text(ctx, `= ${Pn.toPrecision(3)}`, 4, 526, 42, P.green, 'left', 780);
  } };
});
