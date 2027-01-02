/* Demos of this deck. Each one computes its picture from the time t (seconds), see ../../assets/anim.js. */

/* ---------- helpers ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = u => (u = clamp(u)) * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;
const sans = '"Inter","Noto Sans TC",sans-serif', mono = '"JetBrains Mono","Noto Sans TC",monospace';
const box = (c, x, y, w, h, r, fill, stroke, lw = 3) => {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
};
const label = (c, s, x, y, { size = 26, color = '#142b28', align = 'center', weight = 600, font = sans } = {}) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
};
const line = (c, pts, color, lw = 4, dash = []) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = color; c.lineWidth = lw; c.setLineDash(dash); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); c.setLineDash([]); };
const dot = (c, x, y, r, fill, stroke, lw = 3) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
const arrow = (c, x0, y0, x1, y1, color, lw = 4) => {
  const a = Math.atan2(y1 - y0, x1 - x0), h = 9 + lw * 1.6; line(c, [[x0, y0], [x1 - h * .7 * Math.cos(a), y1 - h * .7 * Math.sin(a)]], color, lw);
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - h * Math.cos(a - .45), y1 - h * Math.sin(a - .45)); c.lineTo(x1 - h * Math.cos(a + .45), y1 - h * Math.sin(a + .45)); c.fillStyle = color; c.fill();
};
const fade = (c, a, f) => { if (a <= 0) return; c.save(); c.globalAlpha *= Math.min(1, a); f(); c.restore(); };
/* repeatable random numbers: uniform and normal */
const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const normal = seed => { const r = rand(seed); return () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); };

/* ---------- FramePack: every new section halves all the older ones ---------- */
demo('framepack', ({ ctx: c, W, H, P }) => {
  const S = 540, x0 = 150, y0 = 40, N = 9, col = ['#bfe0d3', '#c6dcf3', '#f7dfa9', '#dccff2', '#f2c9cf'], ink = ['#087d66', '#1d5fae', '#a85a00', '#6a45b0', '#b3364a'];
  /* the square is cut in half again and again: bottom half, right half, bottom half ... */
  const slots = []; let r = [x0, y0, S, S];
  for (let i = 0; i < N + 2; i++) { const [x, y, w, h] = r; if (i % 2) { slots.push([x + w / 2, y, w / 2, h]); r = [x, y, w / 2, h]; } else { slots.push([x, y + h / 2, w, h / 2]); r = [x, y, w, h / 2]; } }
  const cx = 860, cy = 70, cw = 720, ch = 420, X = k => cx + cw * k / N, Y = v => cy + ch - ch * v / N, each = .85;
  return { dur: N * each + .4, draw(t) {
    c.clearRect(0, 0, W, H); const u = Math.min(N, t / each), k = Math.min(N, Math.floor(u) + 1), f = u >= N ? 1 : ease((u - Math.floor(u)) / .6);
    c.save(); c.beginPath(); c.rect(x0 - 3, y0 - 3, S + 6, S + 6); c.clip();
    for (let id = 1; id <= k; id++) {                                   // section id, 1 = the oldest
      const age = k - id, to = slots[age], from = age ? slots[age - 1] : [x0, y0 + S + 10, S, S / 2], [x, y, w, h] = to.map((v, i) => mix(from[i], v, f));
      box(c, x, y, w, h, Math.min(16, w / 8), col[id % 5], P.ink, Math.max(1.5, Math.min(5, w / 40)));
      if (w > 24) label(c, `${id}`, x + w / 2, y + h / 2, { size: Math.min(110, w * .42, h * .5), color: ink[id % 5], weight: 780 });
    }
    c.restore(); c.strokeStyle = P.ink; c.lineWidth = 6; c.strokeRect(x0, y0, S, S);
    label(c, k < N ? 'The newest section takes half' : 'All nine are still there, just at different sizes', x0 + S / 2, 16, { size: 27, color: P.muted });
    line(c, [[cx, cy - 20], [cx, cy + ch], [cx + cw + 20, cy + ch]], P.muted, 3);
    label(c, 'Sections generated', cx + cw / 2, cy + ch + 74, { size: 26, color: P.muted }); label(c, 'Context length', cx + 14, cy - 26, { size: 26, color: P.muted, align: 'left' });
    for (let i = 1; i <= N; i++) label(c, `${i}`, X(i), cy + ch + 30, { size: 25, color: P.muted });
    [2, 4, 6, 8].forEach(v => { label(c, `${v}L`, cx - 16, Y(v), { size: 25, color: P.muted, align: 'right' }); line(c, [[cx, Y(v)], [cx + cw, Y(v)]], P.line, 2, v === 2 ? [] : [6, 8]); });
    const kk = Math.max(0, k - 1 + f), a = [], b = []; for (let i = 0; i <= 60; i++) { const q = kk * i / 60, n0 = Math.floor(q), v = n => 2 - Math.pow(2, 1 - n); a.push([X(q), Y(q)]); b.push([X(q), Y(mix(v(n0), v(n0 + 1), q - n0))]); }
    line(c, a, P.rose, 6); line(c, b, P.green, 8);
    if (k > 2) { label(c, 'All full size', Math.min(X(kk) - 24, X(6.4)), Y(Math.min(kk, 7.4)), { size: 30, color: P.rose, align: 'right', weight: 700 }); label(c, 'FramePack', X(kk), Y(2) - 32, { size: 30, color: P.green, align: 'right', weight: 750 }); }
  } };
});

/* ---------- Wan2.2: two experts share the denoising steps. x_t = (1 - t) x0 + t eps, with the timestep shift of T2V-A14B ---------- */
demo('moe', ({ ctx: c, W, H, P }) => {
  const n = 84, k = document.createElement('canvas'); k.width = k.height = n; const g = k.getContext('2d', { willReadFrequently: true });
  /* the clean picture: a dog in front of a fire ring */
  g.fillStyle = '#23405f'; g.fillRect(0, 0, n, n); g.fillStyle = '#3f7d5e'; g.fillRect(0, 66, n, 18); g.lineWidth = 5; g.strokeStyle = '#ff9a3c'; g.beginPath(); g.arc(42, 40, 31, 0, 7); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#ffe08a'; g.beginPath(); g.arc(42, 40, 31, 0, 7); g.stroke();
  g.fillStyle = '#c9803e'; g.beginPath(); g.ellipse(23, 40, 7, 13, .25, 0, 7); g.ellipse(61, 40, 7, 13, -.25, 0, 7); g.fill(); g.fillStyle = '#f0b26d'; g.beginPath(); g.arc(42, 42, 19, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(42, 50, 10, 8, 0, 0, 7); g.fill(); g.fillStyle = '#142b28'; g.beginPath(); g.arc(35, 38, 3, 0, 7); g.arc(49, 38, 3, 0, 7); g.ellipse(42, 46, 4, 3, 0, 0, 7); g.fill();
  const x0 = g.getImageData(0, 0, n, n).data, nz = normal(5), eps = Float32Array.from({ length: n * n * 3 }, nz), out = g.createImageData(n, n);
  const steps = 40, shift = 12, at = u => shift * u / (1 + (shift - 1) * u), T = Array.from({ length: steps + 1 }, (_, i) => at(1 - i / steps)), first = T.findIndex(v => v < .875);
  const face = (x, y, ink, fill, on, tool) => { c.save(); c.translate(x, y); c.globalAlpha *= on ? 1 : .32; line(c, [[0, -62], [0, -84]], P.ink, 6); dot(c, 0, -90, 9, '#ffd76a', P.ink, 5); box(c, -70, -62, 140, 112, 32, fill, P.ink, 6); dot(c, -24, -12, 9, P.ink); dot(c, 24, -12, 9, P.ink); c.beginPath(); c.arc(0, 8, 18, .2, Math.PI - .2); c.strokeStyle = P.ink; c.lineWidth = 5; c.stroke(); tool(); c.restore(); };
  return { dur: 8, draw(t) {
    const i = Math.min(steps, Math.floor(t / 7.4 * steps)), s = T[i], high = i < first, px = out.data;
    for (let q = 0; q < n * n; q++) { for (let a = 0; a < 3; a++) px[q * 4 + a] = 127.5 + 127.5 * ((1 - s) * (x0[q * 4 + a] / 127.5 - 1) + s * eps[q * 3 + a] * .8); px[q * 4 + 3] = 255; }
    g.putImageData(out, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; c.drawImage(k, 40, 30, 520, 520); c.strokeStyle = P.ink; c.lineWidth = 6; c.strokeRect(40, 30, 520, 520);
    label(c, `t = ${s.toFixed(3)}`, 300, 584, { size: 32, font: mono, weight: 700 });
    const card = (x, on, ink, bg, a, b, tool) => { box(c, x, 40, 490, 300, 24, on ? bg : '#fff', on ? ink : P.line, on ? 6 : 3); face(x + 118, 200, ink, bg === P.amberBg ? '#f7dfa9' : '#bfe0d3', on, tool); fade(c, on ? 1 : .45, () => { label(c, a, x + 200, 130, { align: 'left', size: 30, color: ink, weight: 750 }); label(c, b, x + 206, 184, { align: 'left', size: 30, weight: 500 }); label(c, '14B', x + 206, 252, { align: 'left', size: 46, color: ink, weight: 780 }); }); };
    card(640, high, P.amber, P.amberBg, 'High-noise expert', 'Sets the layout', () => line(c, [[-78, 40], [-96, -30]], P.amber, 16)); card(1180, !high, P.green, P.greenBg, 'Low-noise expert', 'Refines the details', () => line(c, [[-78, 40], [-92, -34]], P.green, 6));
    const bx = 640, by = 420, bw = 1030, sw = bw / steps; for (let q = 0; q < steps; q++) box(c, bx + q * sw + 2, by, sw - 4, 62, 5, q < i || (q === i && i < steps) ? (q < first ? '#e3a13a' : '#4fb096') : '#eef4f2');
    label(c, `${first} steps`, bx + first * sw / 2, by + 104, { size: 32, color: P.amber, weight: 700 }); label(c, `${steps - first} steps`, bx + (first + steps) * sw / 2, by + 104, { size: 32, color: P.green, weight: 700 });
    line(c, [[bx + first * sw, by - 22], [bx + first * sw, by + 122]], P.ink, 4, [8, 8]); label(c, 'switch at t < 0.875', bx + first * sw, by - 42, { size: 27 }); label(c, `Step ${Math.min(i + 1, steps)} of ${steps}`, bx + bw, by + 160, { size: 27, color: P.muted, align: 'right' });
  } };
});

/* ---------- a cartoon cat drawn from four numbers in [-1, 1]: ear height, stripes, colour (orange to blue), smile ---------- */
const cat = (c, x, y, s, [ear, stripe, hue, smile]) => {
  const h = clamp((hue + 1) / 2), rgb = [[240, 178, 109], [138, 158, 201]].reduce((a, b) => a.map((v, i) => Math.round(mix(v, b[i], h)))), body = `rgb(${rgb})`, dark = `rgb(${rgb.map(v => Math.round(v * .55))})`, e = mix(46, 96, clamp((ear + 1) / 2));
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#142b28'; c.lineWidth = 5;
  [-1, 1].forEach(q => { c.beginPath(); c.moveTo(q * 60, -26); c.lineTo(q * 62, -20 - e); c.lineTo(q * 22, -56); c.closePath(); c.fillStyle = body; c.fill(); c.stroke(); });
  c.beginPath(); c.ellipse(0, 0, 74, 64, 0, 0, 7); c.fillStyle = body; c.fill(); c.stroke();
  fade(c, clamp((stripe + 1) / 2), () => [[-16, -60, -16, -32], [2, -62, 2, -28], [20, -60, 20, -34], [-72, 4, -48, 4], [72, 4, 48, 4], [-68, 20, -50, 16], [68, 20, 50, 16]].forEach(([a, b, d, f]) => line(c, [[a, b], [d, f]], dark, 8)));
  dot(c, -26, 0, 8, '#142b28'); dot(c, 26, 0, 8, '#142b28'); c.beginPath(); c.moveTo(-9, 16); c.lineTo(9, 16); c.lineTo(0, 26); c.fillStyle = '#b3364a'; c.fill();
  c.beginPath(); c.moveTo(-22, 34); c.quadraticCurveTo(0, 34 + 18 * smile, 22, 34); c.strokeStyle = '#142b28'; c.lineWidth = 4; c.stroke(); c.restore();
};

/* ---------- Textual Inversion: the generator g is frozen, gradient descent moves only the vector v ---------- */
demo('inversion', ({ ctx: c, W, H, P }) => {
  const M = [[.9, .5], [1.1, -.35], [.35, 1.15], [-.3, .9]], q = [-.1, -.2, .1, .1], g = ([a, b]) => M.map(([m, k], i) => Math.tanh(m * a + k * b + q[i]));
  const words = { cat: [-.95, -.55], dog: [-1.55, .55], tiger: [.35, -1.15], painting: [-.45, 1.45], toy: [1.5, -1.5], ocean: [-1.6, -1.55] }, star = [1.15, .8], nz = normal(21);
  const photos = [0, 1, 2].map(() => g(star).map(v => clamp(v + .16 * nz(), -1, 1))), loss = v => { const y = g(v); return photos.reduce((s, x) => s + x.reduce((r, a, i) => r + (y[i] - a) ** 2, 0), 0) / 3; };
  const path = [words.cat.slice()], N = 90, lr = .028; for (let i = 0; i < N; i++) { const v = path[i], e = 1e-4, d = [0, 1].map(k => { const a = v.slice(), b = v.slice(); a[k] += e; b[k] -= e; return (loss(a) - loss(b)) / 2 / e; }); path.push(v.map((z, k) => z - lr * d[k])); }
  const S = 560, x0 = 20, y0 = 44, X = a => x0 + S * (a + 2.1) / 4.2, Y = b => y0 + S * (2.1 - b) / 4.2, L = path.map(loss), top = loss([-2, -2]);
  const bg = document.createElement('canvas'); bg.width = bg.height = 140; const k = bg.getContext('2d'), I = k.createImageData(140, 140);
  for (let j = 0; j < 140; j++) for (let i = 0; i < 140; i++) { const u = clamp(loss([-2.1 + 4.2 * i / 139, 2.1 - 4.2 * j / 139]) / top), z = Math.round(Math.sqrt(u) * 9) / 9; I.data.set([mix(191, 253, z), mix(224, 253, z), mix(211, 253, z), 255], (j * 140 + i) * 4); } k.putImageData(I, 0, 0);
  return { dur: 7, draw(t) {
    const f = clamp((t - .6) / 5.8) * N, i = Math.floor(f), v = path[Math.min(N, i)].map((a, j) => mix(a, path[Math.min(N, i + 1)][j], f - i));
    c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = true; c.drawImage(bg, x0, y0, S, S); c.strokeStyle = P.line; c.lineWidth = 3; c.strokeRect(x0, y0, S, S);
    label(c, 'Embedding space (darker = smaller loss)', x0 + S / 2, 18, { size: 26, color: P.muted });
    for (const w in words) { dot(c, X(words[w][0]), Y(words[w][1]), 7, P.blue); label(c, w, X(words[w][0]) + 14, Y(words[w][1]) + (w === 'cat' ? 24 : -6), { align: 'left', size: 27, color: P.blue }); }
    line(c, path.slice(0, i + 1).concat([v]).map(p => [X(p[0]), Y(p[1])]), P.rose, 5); dot(c, X(v[0]), Y(v[1]), 14, P.rose, '#fff', 4); label(c, 'S*', X(v[0]) + 4, Y(v[1]) - 34, { size: 34, color: P.rose, weight: 780 });
    label(c, 'The three input photos', 1000, 18, { size: 26, color: P.muted }); photos.forEach((p, j) => { box(c, 690 + j * 214, 44, 196, 190, 16, P.greenBg, '#bfe0d3'); cat(c, 788 + j * 214, 156, .92, p); });
    label(c, 'What g(v) draws now', 850, 276, { size: 26, color: P.muted }); box(c, 690, 300, 320, 304, 20, '#fdf0f1', '#f2c9cf', 4); cat(c, 850, 494, 1.4, g(v));
    const lx = 1090, ly = 330, lw = 560, lh = 220; line(c, [[lx, ly - 16], [lx, ly + lh], [lx + lw, ly + lh]], P.muted, 3); label(c, 'loss', lx + 14, ly - 18, { align: 'left', size: 26, color: P.muted }); label(c, 'Training steps', lx + lw / 2, ly + lh + 32, { size: 26, color: P.muted });
    line(c, L.slice(0, i + 1).map((l, j) => [lx + lw * j / N, ly + lh - lh * l / L[0]]), P.rose, 6); label(c, `Step ${Math.round(f)}   loss ${loss(v).toFixed(3)}`, lx + lw, ly + 26, { align: 'right', size: 30, color: P.rose, weight: 700 });
  } };
});

/* ---------- DreamBooth on points: mean = a + b [V], log sigma = s0 + s1 [V]; "a dog" has [V] = 0, "a [V] dog" has [V] = 1 ---------- */
demo('prior', ({ ctx: c, W, H, P }) => {
  const r = normal(9), z = Array.from({ length: 70 }, () => [r(), r()]), mine = [[2.35, 1.2], [2.6, 1.45], [2.2, 1.5], [2.5, 1.02]], pr = Array.from({ length: 60 }, () => [r() - 0, r()]);
  pr.forEach(p => { p[0] -= 0; }); const m0 = [0, 1].map(k => pr.reduce((s, p) => s + p[k], 0) / pr.length); pr.forEach(p => { p[0] -= m0[0]; p[1] -= m0[1]; });
  const N = 400, lr = .012, run = lam => { let a = [0, 0], b = [0, 0], s0 = 0, s1 = 0; const H = [{ a, b, s0, s1 }];
    for (let i = 0; i < N; i++) { const v1 = Math.exp(2 * (s0 + s1)), v0 = Math.exp(2 * s0), ga = [0, 0], gb = [0, 0]; let g0 = 0, g1 = 0;
      mine.forEach(p => { let d2 = 0; [0, 1].forEach(k => { const d = a[k] + b[k] - p[k]; ga[k] += d / v1 / 4; gb[k] += d / v1 / 4; d2 += d * d; }); const q = (2 - d2 / v1) / 4; g0 += q; g1 += q; });
      if (lam) pr.forEach(p => { let d2 = 0; [0, 1].forEach(k => { const d = a[k] - p[k]; ga[k] += lam * d / v0 / pr.length; d2 += d * d; }); g0 += lam * (2 - d2 / v0) / pr.length; });
      const cl = x => clamp(x, -6, 6); a = a.map((x, k) => x - lr * cl(ga[k])); b = b.map((x, k) => x - lr * cl(gb[k])); s0 -= lr * cl(g0); s1 = Math.max(s1 - lr * cl(g1), -1.75 - s0 < s1 - lr * cl(g1) ? -9 : -1.75 - s0); H.push({ a, b, s0, s1 }); } return H; };
  const A = run(0), B = run(1);
  const panel = (x0, hist, title, ink, f) => {
    const i = Math.floor(f), h = hist[Math.min(N, i)], X = u => x0 + 300 + u * 118, Y = v => 330 - v * 100; box(c, x0, 56, 820, 536, 20, '#fff', P.line);
    label(c, title, x0 + 410, 24, { size: 32, color: ink, weight: 750 }); c.save(); c.beginPath(); c.rect(x0 + 3, 59, 814, 530); c.clip();
    dot(c, X(0), Y(0), 208, null, '#9fc1e6', 3); label(c, 'Original “a dog”', X(0) - 10, 560, { size: 25, color: P.blue, weight: 500 });
    z.forEach(p => dot(c, X(h.a[0] + Math.exp(h.s0) * p[0]), Y(h.a[1] + Math.exp(h.s0) * p[1]), 9, 'rgba(29,95,174,.55)'));
    z.slice(0, 26).forEach(p => dot(c, X(h.a[0] + h.b[0] + Math.exp(h.s0 + h.s1) * p[0]), Y(h.a[1] + h.b[1] + Math.exp(h.s0 + h.s1) * p[1]), 8, 'rgba(217,130,0,.6)'));
    mine.forEach(p => { c.save(); c.translate(X(p[0]), Y(p[1])); c.rotate(.785); box(c, -11, -11, 22, 22, 3, P.rose, '#fff', 3); c.restore(); }); c.restore();
  };
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const f = N * clamp((t - .7) / 5.6); panel(10, A, 'Reconstruction loss only', P.rose, f); panel(866, B, 'With prior preservation loss', P.green, f);
    [10, 866].forEach(x => { dot(c, x + 500, 452, 9, 'rgba(29,95,174,.7)'); label(c, 'Samples of “a dog”', x + 522, 453, { align: 'left', size: 25 }); dot(c, x + 500, 494, 9, 'rgba(217,130,0,.8)'); label(c, 'Samples of “a [V] dog”', x + 522, 495, { align: 'left', size: 25 }); c.save(); c.translate(x + 500, 536); c.rotate(.785); box(c, -9, -9, 18, 18, 3, P.rose); c.restore(); label(c, 'Photos of your dog', x + 522, 537, { align: 'left', size: 25 }); });
    label(c, `Step ${Math.round(f)}`, 848, 24, { size: 26, color: P.muted });
  } };
});

/* ---------- LoRA on a 6 x 8 matrix: gradient descent on A and B only, B starts at zero ---------- */
demo('lora', ({ ctx: c, W, H, P }) => {
  const n = 6, m = 8, r = normal(4), R = (a, b, s) => Array.from({ length: a }, () => Array.from({ length: b }, () => s * r()));
  const W0 = R(n, m, .8), u = [1.2, -.9, .3, 1.1, -.6, .8], v = [.9, -.7, 1.1, .2, -1, .6, -.3, .8], D = u.map(a => v.map(b => a * b)), X = R(m, 24, 1);
  let A = u.map(() => .45 * r()), B = v.map(() => 0); const hist = [], N = 120, lr = .035;
  const C = X.map(a => X.map(b => a.reduce((s, q, i) => s + q * b[i], 0) / 24));                        // input covariance
  for (let k = 0; k <= N; k++) {
    const E = D.map((row, i) => row.map((d, j) => A[i] * B[j] - d)), G = E.map(row => C[0].map((_, j) => row.reduce((s, e, q) => s + e * C[q][j], 0)));
    hist.push({ A: A.slice(), B: B.slice(), l: E.reduce((s, row, i) => s + row.reduce((q, e, j) => q + e * G[i][j], 0), 0) / n });
    const dA = G.map(row => row.reduce((s, g, j) => s + g * B[j], 0)), dB = B.map((_, j) => G.reduce((s, row, i) => s + row[j] * A[i], 0)); A = A.map((a, i) => a - lr * dA[i]); B = B.map((b, j) => b - lr * dB[j]);
  }
  const s = 52, tone = q => { const z = clamp(Math.abs(q) / 1.8); return `rgb(${(q > 0 ? [8, 125, 102] : [179, 54, 74]).map(a => Math.round(mix(255, a, z * .75)))})`; };
  const grid = (x, y, a, b, f, ink) => { for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const q = f(i, j), z = Math.abs(q) < .05 ? 0 : q; box(c, x + j * s + 1.5, y + i * s + 1.5, s - 3, s - 3, 6, tone(z)); label(c, z.toFixed(1).replace('-', '−'), x + j * s + s / 2, y + i * s + s / 2 + 1, { size: 20, weight: 500, color: Math.abs(z) > 1.2 ? '#fff' : P.ink }); } c.strokeStyle = ink; c.lineWidth = 4; c.strokeRect(x - 3, y - 3, b * s + 6, a * s + 6); };
  return { dur: 8, draw(t) {
    const f = N * Math.pow(clamp((t - .8) / 6.4), 1.5), k = Math.min(N, Math.floor(f)), h = hist[k], y = 150; c.clearRect(0, 0, W, H);
    grid(30, y, n, m, (i, j) => W0[i][j], '#8fa69e'); label(c, 'W (frozen)', 238, y - 34, { size: 30, color: P.muted, weight: 700 }); label(c, '+', 500, y + 156, { size: 60, weight: 700 });
    grid(560, y, n, 1, i => h.A[i], P.rose); grid(636, y - 76, 1, m, (i, j) => h.B[j], P.rose); label(c, 'A', 540, y - 38, { size: 34, color: P.rose, weight: 780 }); label(c, 'Bᵀ', 1082, y - 50, { size: 34, color: P.rose, weight: 780 });
    grid(636, y, n, m, (i, j) => h.A[i] * h.B[j], '#f2c9cf'); label(c, 'ΔW = A Bᵀ', 844, y + 346, { size: 30, color: P.rose, weight: 700 }); label(c, '=', 1130, y + 156, { size: 60, weight: 700 });
    grid(1190, y, n, m, (i, j) => W0[i][j] + h.A[i] * h.B[j], P.green); label(c, 'W′', 1398, y - 38, { size: 34, color: P.green, weight: 780 });
    const lx = 210, ly = 548, lw = 1250, lh = 76; line(c, [[lx, ly - 10], [lx, ly + lh], [lx + lw, ly + lh]], P.muted, 3); label(c, 'loss', lx - 18, ly + 10, { align: 'right', size: 26, color: P.muted });
    line(c, hist.slice(0, k + 1).map((q, i) => [lx + lw * i / N, ly + lh - lh * q.l / hist[0].l]), P.rose, 6); label(c, `Step ${k}   loss ${h.l.toFixed(3)}`, lx + lw, ly, { align: 'right', size: 30, color: P.rose, weight: 700 });
  } };
});

/* ---------- ControlNet in one dimension: locked output + zero convolution (w = 0 at the start) of the copy's features ---------- */
demo('zero', ({ ctx: c, W, H, P }) => {
  const r = normal(12), K = 8, n = 121, xs = Array.from({ length: n }, (_, i) => i / (n - 1)), cond = xs.map(x => x > .28 && x < .52 || x > .7 && x < .84 ? 1 : 0);
  const locked = xs.map(x => .55 * Math.sin(5.2 * x + .4) + .18 * Math.sin(13 * x)), target = xs.map((x, i) => locked[i] + (cond[i] ? (x < .6 ? .75 : -.7) : 0));
  const q = Array.from({ length: K }, () => [2.2 * r(), 1.6 * r(), 1.3 * r()]), feat = xs.map((x, i) => q.map(([a, b, d]) => Math.tanh(a * (2 * x - 1) + b * (2 * cond[i] - 1) + d)));   // the copy sees x and c
  const N = 300, lr = .5, hist = []; let w = Array(K).fill(0);
  for (let k = 0; k <= N; k++) { const y = feat.map((h, i) => locked[i] + h.reduce((s, a, j) => s + a * w[j], 0)), e = y.map((v, i) => v - target[i]); hist.push({ w, y, l: e.reduce((s, v) => s + v * v, 0) / n }); w = w.map((v, j) => v - lr * e.reduce((s, z, i) => s + z * feat[i][j], 0) / n); }
  const x0 = 60, pw = 960, X = x => x0 + pw * x, Y = v => 262 - v * 150, M = Math.max(...hist[N].w.map(Math.abs));
  return { dur: 7.5, draw(t) {
    const k = Math.min(N, Math.round(N * Math.pow(clamp((t - 1.1) / 5.8), 1.8))), h = hist[k]; c.clearRect(0, 0, W, H);
    box(c, x0 - 20, 40, pw + 40, 420, 18, '#fff', P.line); line(c, xs.map((x, i) => [X(x), Y(locked[i])]), '#8fa69e', 5, [4, 11]); line(c, xs.map((x, i) => [X(x), Y(target[i])]), '#e3a13a', 5, [14, 10]); line(c, xs.map((x, i) => [X(x), Y(h.y[i])]), P.green, 7);
    [['Original (locked)', '#6b827b'], ['Target', P.amber], ['With ControlNet', P.green]].forEach(([s, col], i) => label(c, s, x0 + [150, 400, 640][i], 14, { size: 27, color: col, weight: 700 }));
    label(c, 'Condition c', x0 - 10, 512, { align: 'left', size: 26, color: P.blue, weight: 700 }); line(c, xs.map((x, i) => [X(x), 566 - cond[i] * 58]), P.blue, 5);
    label(c, 'Zero convolution weights', 1370, 14, { size: 28, color: P.rose, weight: 700 }); line(c, [[1090, 250], [1670, 250]], P.muted, 3); label(c, '0', 1074, 250, { size: 26, color: P.muted });
    h.w.forEach((v, j) => { const bh = v / M * 185; box(c, 1102 + j * 71, bh > 0 ? 250 - bh : 250, 54, Math.abs(bh), 6, '#e27d8c'); });
    label(c, k ? `Step ${k}` : 'Step 0: all weights are 0', 1380, 500, { size: 34, weight: 700 }); label(c, k ? `loss ${h.l.toFixed(4)}` : 'Output matches the original exactly', 1380, 552, { size: 30, color: P.green, weight: 700 });
  } };
});

/* ---------- IP-Adapter: the same queries look at the text and at the picture. K, Q and V are small hand-made vectors; everything else is computed ---------- */
demo('decoupled', ({ ctx: c, W, H, P }) => {
  const parts = ['Scarf', 'Face', 'Eyes', 'Scene'], Q = [[3, 0, 0, .4], [0, 3, .6, 0], [0, .8, 3, 0], [.3, 0, 0, 3]];
  const words = ['a', 'girl', 'with', 'sunglasses'], Kt = [[.3, .3, .3, .5], [.8, 2.6, .3, .2], [.3, .3, .6, .3], [0, .2, 2.8, .1]], Vt = [[0, 0, 0], [.42, .22, .08], [0, 0, 0], [-.42, -.44, -.44]];
  const img = ['Blue, yellow scarf', 'Pearl earring', 'Profile', 'Dark scene'], Ki = [[2.8, .1, 0, .2], [.5, .7, .1, .1], [.1, 2.2, .7, 0], [.2, 0, 0, 2.8]], Vi = [[-.3, -.08, .34], [.3, .3, .3], [.12, .03, -.05], [-.42, -.4, -.38]];
  const att = K => Q.map(q => { const s = K.map(k => Math.exp(q.reduce((a, b, i) => a + b * k[i], 0) / 2)), z = s.reduce((a, b) => a + b); return s.map(v => v / z); }), At = att(Kt), Ai = att(Ki);
  const out = (A, V) => A.map(row => [0, 1, 2].map(k => row.reduce((s, a, j) => s + a * V[j][k], 0))), Zt = out(At, Vt), Zi = out(Ai, Vi);
  const Vref = [Vi[0], [.4, .24, .1], [-.02, -.12, -.16], Vi[3]];                                       // the reference picture itself, without sunglasses
  const rgb = z => `rgb(${z.map(v => Math.round(255 * clamp(.56 + v))).join()})`;
  const portrait = (x, y, z) => { c.save(); c.translate(x, y); box(c, 0, 0, 330, 380, 20, rgb(z[3]), P.ink, 5); c.beginPath(); c.roundRect(0, 0, 330, 380, 20); c.clip(); c.lineWidth = 5; c.strokeStyle = P.ink; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(50, 400); c.quadraticCurveTo(60, 300, 165, 296); c.quadraticCurveTo(270, 300, 285, 400); c.fillStyle = '#c79a4a'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(236, 110); c.quadraticCurveTo(292, 160, 276, 300); c.lineTo(228, 290); c.closePath(); c.fillStyle = rgb(z[0].map((v, i) => v + [.28, .16, -.3][i] * .8)); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(165, 186, 88, 108, 0, 0, 7); c.fillStyle = rgb(z[1]); c.fill(); c.stroke(); c.beginPath(); c.moveTo(74, 150); c.quadraticCurveTo(80, 46, 170, 48); c.quadraticCurveTo(258, 50, 258, 150); c.quadraticCurveTo(165, 96, 74, 150); c.fillStyle = rgb(z[0]); c.fill(); c.stroke();
    [-1, 1].forEach(q => { c.beginPath(); c.roundRect(165 + q * 40 - 32, 166, 64, 42, 16); c.fillStyle = rgb(z[2]); c.fill(); c.stroke(); }); line(c, [[157, 182], [173, 182]], P.ink, 6); line(c, [[146, 254], [184, 254]], '#8c3b3b', 7); dot(c, 254, 236, 12, '#fff', P.ink, 4); c.restore(); };
  const heat = (x, y, A, names, ink, title) => { label(c, title, x + 170, y - 72, { size: 30, color: ink, weight: 750 }); A.forEach((row, i) => { label(c, parts[i], x - 16, y + i * 52 + 24, { align: 'right', size: 25 }); row.forEach((a, j) => { box(c, x + j * 86, y + i * 52, 80, 46, 8, `rgba(${ink === P.blue ? '29,95,174' : '179,54,74'},${(.05 + .75 * a).toFixed(3)})`); label(c, a.toFixed(2), x + j * 86 + 40, y + i * 52 + 24, { size: 23, color: a > .6 ? '#fff' : P.ink }); }); }); names.forEach((w, j) => { c.save(); c.translate(x + j * 86 + 24, y - 12); c.rotate(-.42); label(c, w, 0, 0, { align: 'left', size: 22, color: ink }); c.restore(); }); };
  return { dur: 6.5, draw(t) {
    const L = ease((t - 1.4) / 4), Z = Zt.map((z, i) => z.map((v, k) => v + L * Zi[i][k])); c.clearRect(0, 0, W, H);
    heat(100, 90, At, words, P.blue, 'Look at the text'); heat(100, 398, Ai, img, P.rose, '');
    label(c, 'Look at the image: new K′, V′', 470, 580, { align: 'left', size: 28, color: P.rose, weight: 750 }); label(c, 'Same Q for both', 470, 130, { align: 'left', size: 26, color: P.muted });
    arrow(c, 460, 200, 726, 276, P.blue, 5); arrow(c, 460, 480, 734, 322, P.rose, 5); label(c, '+', 766, 292, { size: 60, weight: 750 }); label(c, `λ = ${L.toFixed(2)}`, 660, 460, { align: 'left', size: 38, color: P.rose, weight: 780 });
    portrait(880, 100, Z); label(c, `Generated`, 1045, 66, { size: 28, weight: 700 }); arrow(c, 810, 292, 866, 292, P.ink, 5);
    portrait(1330, 100, Vref); label(c, 'Reference', 1495, 66, { size: 28, weight: 700, color: P.rose });
    label(c, L < .02 ? 'λ = 0: listens to the text only' : L > .98 ? 'λ = 1: glasses from text, scarf and scene from image' : 'The image’s influence comes in slowly', 1270, 540, { size: 30, color: P.green, weight: 700 });
  } };
});

/* ---------- spatial attention inside one frame, then temporal attention through all frames ---------- */
demo('temporal', ({ ctx: c, W, H, P }) => {
  const F = 8, g = 4, s = 44, gap = 22, fw = g * s, x0 = 60, y0 = 190, X = f => x0 + f * (fw + gap), sel = 5;
  const by = f => { const u = (f / 7 * 2) % 1; return .5 + 2.9 * (2 * u - 1) ** 2; };
  return { dur: 9, draw(t) {
    c.clearRect(0, 0, W, H); const sp = t < 4.2, last = t > 8.6;
    for (let f = 0; f < F; f++) {
      box(c, X(f) - 4, y0 - 4, fw + 8, fw + 8, 8, '#fff', P.ink, 4);
      for (let i = 0; i < g * g; i++) { const x = X(f) + (i % g) * s, y = y0 + Math.floor(i / g) * s; let col = '#edf4fc';
        if ((sp || last) && f === 3) col = i === sel ? '#e3a13a' : `rgba(227,161,58,${.42 * ease((t - .5 - Math.abs(i - sel) * .06) / .5)})`;
        if (!sp && i === sel) { const a = ease((t - 4.4 - Math.abs(f - 3) * .3) / .5); if (f !== 3 || last) col = `rgba(8,125,102,${.2 + .6 * a})`; if (f === 3) col = P.green; }
        box(c, x + 2, y + 2, s - 4, s - 4, 5, col, '#c6dcf3', 1.5); }
      dot(c, X(f) + (.45 + f * 3.1 / 7) * s, y0 + by(f) * s, 17, '#e4572e', P.ink, 4); label(c, `Frame ${f + 1}`, X(f) + fw / 2, y0 + fw + 34, { size: 26, color: P.muted });
    }
    const q = [X(3) + (sel % g + .5) * s, y0 + (Math.floor(sel / g) + .5) * s];
    if (sp || last) { const a = ease((t - .5) / .6); fade(c, a, () => { label(c, '① Spatial attention: look around within one frame', X(3) + fw / 2, 560, { size: 36, color: P.amber, weight: 750 }); label(c, 'Each frame by itself is a sensible picture', X(3) + fw / 2, 604, { size: 27, color: P.muted, weight: 500 }); line(c, [[X(3) + fw / 2, y0 + fw + 62], [X(3) + fw / 2, 530]], P.amber, 4); }); }
    if (!sp) for (let f = 0; f < F; f++) if (f !== 3) { const u = ease((t - 4.4 - Math.abs(f - 3) * .3) / .5), p = X(f) + (sel % g + .5) * s; fade(c, u, () => { c.beginPath(); c.moveTo(q[0], q[1] - 20); c.quadraticCurveTo((q[0] + p) / 2, q[1] - 90 - 32 * Math.abs(f - 3), p, q[1] - 20); c.strokeStyle = P.green; c.lineWidth = 4; c.stroke(); }); }
    if (!sp) fade(c, ease((t - 4.6) / .6), () => { label(c, '② Temporal attention: one position, all times', W / 2, 30, { size: 36, color: P.green, weight: 750 }); label(c, 'Where the ball comes from, where it is going', W / 2, 74, { size: 27, color: P.muted, weight: 500 }); });
  } };
});

/* ---------- causal 3D VAE along time: 1 + 8 frames become 1 + 2 latents, each sees only the past ---------- */
demo('causal', ({ ctx: c, W, H, P }) => {
  const n = 9, fw = 96, fx = i => 150 + i * 128 + (i ? 40 : 0), ink = [P.violet, P.blue, P.green], bg = ['#dccff2', '#c6dcf3', '#bfe0d3'], grp = i => i ? 1 + Math.floor((i - 1) / 4) : 0, lx = j => j ? (fx(4 * j - 3) + fx(4 * j) + fw) / 2 - 60 : fx(0) + fw / 2 - 60;
  return { dur: 6.4, draw(t) {
    c.clearRect(0, 0, W, H); label(c, 'Frames', 130, 60, { align: 'right', size: 26, color: P.muted }); label(c, 'latent', 130, 308, { align: 'right', size: 26, color: P.muted });
    const cur = Math.min(2, Math.floor((t - .4) / 1.9)), end = t > 6.2;
    for (let j = 0; j < 3; j++) { const u = ease((t - .4 - j * 1.9) / .7); fade(c, u, () => { const seen = 4 * j; if (j === cur && !end) box(c, fx(0) - 10, 8, fx(seen) + fw - fx(0) + 20, 108, 14, null, ink[j], 5);
      const a = j ? fx(4 * j - 3) : fx(0), b = fx(4 * j) + fw; c.beginPath(); c.moveTo(a, 126); c.lineTo(b, 126); c.lineTo(lx(j) + 120, 262); c.lineTo(lx(j), 262); c.closePath(); c.fillStyle = bg[j]; c.globalAlpha *= .45; c.fill(); }); fade(c, ease((t - .9 - j * 1.9) / .5), () => { box(c, lx(j), 266, 120, 86, 12, bg[j], ink[j], 5); label(c, `z${j}`, lx(j) + 60, 310, { size: 34, color: ink[j], weight: 750 }); }); }
    for (let i = 0; i < n; i++) { const g = grp(i); box(c, fx(i), 16, fw, 90, 10, bg[g], ink[g], 4); dot(c, fx(i) + 14 + i * 8.5, 61 + 26 * Math.cos(i * 1.6), 10, '#e4572e', P.ink, 3); label(c, `${i}`, fx(i) + fw - 14, 90, { size: 21, color: ink[g] }); }
    label(c, 'causal: looks back only', 1516, 176, { size: 30, color: P.ink, weight: 700 }); label(c, end || cur < 0 ? '9 frames → 3 latents' : [`z0 sees only frame 0`, 'z1 sees frames 0 to 4', 'z2 sees frames 0 to 8'][cur], 1530, 222, { size: 28, color: end || cur < 0 ? P.muted : ink[cur], weight: 700 });
  } };
});

/* ---------- video -> latent -> patches -> one long row of tokens, with the sizes of Wan2.1 at 480 x 832, 81 frames ---------- */
demo('patches', ({ ctx: c, W, H, P }) => {
  const iso = (x, y, w, h, d, nx, ny, nz, face, ink, lit) => { const ox = d * .8, oy = d * .5;   // a box with a grid on its three visible faces
    const q = (pts, f) => { c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke(); };
    q([[x, y], [x + ox, y - oy], [x + w + ox, y - oy], [x + w, y]], face[1]); q([[x + w, y], [x + w + ox, y - oy], [x + w + ox, y + h - oy], [x + w, y + h]], face[2]); q([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], face[0]);
    if (lit) lit(ox, oy); c.globalAlpha *= .7;
    for (let i = 1; i < nx; i++) line(c, [[x + w * i / nx + ox, y - oy], [x + w * i / nx, y], [x + w * i / nx, y + h]], ink, 1.4); for (let i = 1; i < ny; i++) line(c, [[x, y + h * i / ny], [x + w, y + h * i / ny], [x + w + ox, y + h * i / ny - oy]], ink, 1.4); for (let i = 1; i < nz; i++) { const a = ox * i / nz, b = oy * i / nz; line(c, [[x + a, y - b], [x + w + a, y - b], [x + w + a, y + h - b]], ink, 1.4); } };
  const total = 21 * 30 * 52, nx = 13, ny = 8, bars = 60;
  return { dur: 8.5, draw(t) {
    c.clearRect(0, 0, W, H);
    c.save(); iso(30, 130, 330, 190, 150, 1, 1, 27, [P.blueBg, '#d9e8f8', '#c6dcf3'], P.blue); c.restore(); dot(c, 120, 236, 24, '#e4572e', P.ink, 4); line(c, [[30, 290], [360, 290]], P.blue, 4);
    label(c, 'video', 195, 358, { size: 32, color: P.blue, weight: 750 }); label(c, '81 × 480 × 832', 195, 400, { size: 29, font: mono });
    fade(c, ease((t - 1) / .7), () => { arrow(c, 510, 226, 610, 226, P.ink, 6); label(c, 'VAE', 555, 184, { size: 28, weight: 700 }); c.save(); iso(640, 160, 210, 122, 90, 1, 1, 7, [P.amberBg, '#fbecc6', '#f7dfa9'], P.amber); c.restore(); label(c, 'latent', 745, 358, { size: 32, color: P.amber, weight: 750 }); label(c, '21 × 60 × 104', 745, 400, { size: 29, font: mono }); });
    fade(c, ease((t - 2.4) / .7), () => { arrow(c, 960, 226, 1070, 226, P.ink, 6); label(c, 'patch', 1013, 152, { size: 26, weight: 700 }); label(c, '1×2×2', 1013, 188, { size: 26, weight: 700 }); c.save(); const u = clamp((t - 3.6) / 4.2), row = u * nx * ny; iso(1100, 120, 400, 220, 150, nx, ny, 7, [P.greenBg, '#d3ebe2', '#bfe0d3'], P.green, () => { for (let i = 0; i < Math.floor(row); i++) box(c, 1100 + (i % nx) * 400 / nx, 120 + Math.floor(i / nx) * 220 / ny, 400 / nx, 220 / ny, 0, '#8fc7b5'); }); c.restore(); label(c, 'token', 1300, 380, { size: 32, color: P.green, weight: 750 }); label(c, '21 × 30 × 52', 1300, 420, { size: 29, font: mono }); });
    const u = clamp((t - 3.6) / 4.2), k = Math.round(total * u); fade(c, ease((t - 3.3) / .5), () => { for (let i = 0; i < bars; i++) box(c, 40 + i * 27, 500, 21, 54, 5, i < Math.ceil(bars * u) ? '#4fb096' : '#eef4f2'); label(c, `In one row: ${k.toLocaleString('en-US')} tokens`, W / 2, 606, { size: 40, color: P.green, weight: 780 }); });
  } };
});
