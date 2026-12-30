/* The demos of this deck. Everything on screen is computed here or loaded from img/ (made by real training runs). */

/* ---------- small drawing helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, u) => a + (b - a) * u;
function pen(ctx, P) {
  return {
    box(x, y, w, h, fill, stroke, r = 12, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } },
    text(s, x, y, { size = 28, color = P.ink, align = 'center', weight = 600, mono = false, alpha = 1 } = {}) { ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${weight} ${size}px ${mono ? P.mono : P.sans}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore(); },
    line(pts, color, lw = 4, dash = []) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]); },
    dot(x, y, r, color, ring) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); if (ring) { ctx.lineWidth = 4; ctx.strokeStyle = ring; ctx.stroke(); } },
    arrow(x0, y0, x1, y1, color, lw = 5) { const a = Math.atan2(y1 - y0, x1 - x0), L = 18; this.line([[x0, y0], [x1 - L * .8 * Math.cos(a), y1 - L * .8 * Math.sin(a)]], color, lw); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - L * Math.cos(a - .45), y1 - L * Math.sin(a - .45)); ctx.lineTo(x1 - L * Math.cos(a + .45), y1 - L * Math.sin(a + .45)); ctx.fillStyle = color; ctx.fill(); },
  };
}
/* a picture for a canvas; again() repaints once it has loaded */
const picture = (src, again) => { const im = new Image(); im.onload = () => again(); im.src = src; return im; };

/* ---------- from_numpy shares memory, torch.tensor copies ---------- */
demo('share', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), base = [0, 1, 2, 3, 4, 5], cw = 92;
  const strip = (x, y, vals, fill, stroke, hot) => vals.forEach((v, k) => { g.box(x + k * cw, y, cw, 76, k === 0 && hot ? P.amberBg : fill, k === 0 && hot ? P.amber : stroke, 6); g.text(v, x + k * cw + cw / 2, y + 40, { size: k === 0 && hot ? 34 : 32, color: k === 0 && hot ? P.amber : P.ink, mono: true, weight: 700 }); });
  return { dur: 5, draw(t) {
    ctx.clearRect(0, 0, W, H);
    const write = ease((t - 1.5) / .8), changed = t > 2.2, vals = changed ? [100, ...base.slice(1)] : base;
    const mx = 70, my = 250;
    g.text('one block of memory', mx + 3 * cw, my + 118, { size: 26, color: P.muted, weight: 500 });
    strip(mx, my, vals, P.greenBg, P.green, changed);
    g.box(mx, 60, 230, 84, P.blueBg, P.blue); g.text('a  (numpy)', mx + 115, 103, { size: 28, color: P.blue, mono: true });
    g.box(mx + 322, 60, 230, 84, P.greenBg, P.green); g.text('t  (torch)', mx + 437, 103, { size: 28, color: P.green, mono: true });
    g.arrow(mx + 115, 148, mx + 115, my - 8, P.blue); g.arrow(mx + 437, 148, mx + 437, my - 8, P.green);
    if (write > 0 && t < 2.4) { const cx = lerp(mx + 437, mx + 130, write), cy = lerp(200, my + 38, write); ctx.save(); ctx.globalAlpha = 1 - ease((t - 2.1) / .3); g.box(cx - 135, cy - 30, 270, 58, P.amberBg, P.amber, 29); ctx.restore(); g.text('t[0, 0] = 100', lerp(mx + 437, mx + 130, write), lerp(200, my + 38, write), { size: 30, color: P.amber, mono: true, weight: 700, alpha: 1 - ease((t - 2.1) / .3) }); }
    // the copy
    g.box(800, 60, 380, 84, P.gray, P.muted); g.text('torch.tensor(a)', 990, 103, { size: 28, mono: true });
    g.arrow(990, 148, 990, my - 8, P.muted);
    base.forEach((v, k) => { g.box(714 + k * cw, my, cw, 76, P.gray, P.muted, 6); g.text(v, 714 + k * cw + cw / 2, my + 40, { size: 32, mono: true, weight: 700 }); });
    g.text('its own copy: still 0', 990, my + 118, { size: 26, color: P.muted, weight: 500 });
    const a = ease((t - 3) / .7);
    ctx.save(); ctx.globalAlpha = a; g.text('a[0, 0] is now 100, too', mx + 3 * cw, my + 160, { size: 30, color: P.amber, weight: 700 }); ctx.restore();
  } };
});

/* ---------- broadcasting: the row is stretched down ---------- */
demo('broadcast', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), cw = 92, ch = 78, add = [100, 200, 300, 400];
  const cell = (x, y, v, fill, stroke, alpha = 1) => { ctx.save(); ctx.globalAlpha = alpha; g.box(x, y, cw, ch, fill, stroke, 6); g.text(v, x + cw / 2, y + ch / 2 + 2, { size: 30, mono: true, weight: 700 }); ctx.restore(); };
  return { dur: 5.2, draw(t) {
    ctx.clearRect(0, 0, W, H); const y0 = 80;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) cell(10 + c * cw, y0 + r * ch, r * 4 + c, P.greenBg, P.green);
    g.text('+', 425, y0 + 1.5 * ch, { size: 56, color: P.muted }); g.text('=', 885, y0 + 1.5 * ch, { size: 56, color: P.muted });
    for (let r = 2; r >= 0; r--) { const u = ease((t - .6 - r * .35) / .8); for (let c = 0; c < 4; c++) if (r === 0 || u > 0) cell(470 + c * cw, y0 + (r ? r * u : 0) * ch, add[c], r ? '#f8fbff' : P.blueBg, r ? '#9dbfe6' : P.blue); }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const u = ease((t - 2.4 - (r * 4 + c) * .16) / .4); if (u > 0) cell(930 + c * cw, y0 + r * ch, r * 4 + c + add[c], P.amberBg, P.amber, u); }
    g.text('x   (3, 4)', 10 + 2 * cw, y0 + 3 * ch + 46, { size: 28, color: P.green, mono: true });
    g.text('(4,)  acts like  (3, 4)', 470 + 2 * cw, y0 + 3 * ch + 46, { size: 28, color: P.blue, mono: true });
    g.text('(3, 4)', 930 + 2 * cw, y0 + 3 * ch + 46, { size: 28, color: P.amber, mono: true });
  } };
});

/* ---------- asynchronous GPU: the CPU only queues the work (a schematic timeline) ---------- */
demo('async', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), n = 5, x0 = 170, q = 62, run = 210;
  return { dur: 6.4, draw(t) {
    ctx.clearRect(0, 0, W, H); const now = x0 + t * 205, yC = 90, yG = 230;
    g.text('CPU', 80, yC + 36, { size: 34, color: P.blue, weight: 750 }); g.text('GPU', 80, yG + 36, { size: 34, color: P.green, weight: 750 });
    g.line([[x0, yC + 100], [W - 30, yC + 100]], P.line, 3); g.line([[x0, yG + 100], [W - 30, yG + 100]], P.line, 3);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, now, H); ctx.clip();
    for (let k = 0; k < n; k++) { g.box(x0 + k * q, yC, q - 6, 72, P.blueBg, P.blue, 8); g.text('@', x0 + k * q + q / 2 - 3, yC + 38, { size: 28, color: P.blue, mono: true }); }
    const queued = x0 + n * q, done = x0 + 30 + n * run;
    g.box(queued + 4, yC, done - queued - 4, 72, '#fff', P.rose, 8); g.text('torch.cuda.synchronize()  waits', (queued + done) / 2, yC + 38, { size: 28, color: P.rose, mono: true });
    for (let k = 0; k < n; k++) { g.box(x0 + 30 + k * run, yG, run - 6, 72, P.greenBg, P.green, 8); g.text('a @ b', x0 + 30 + k * run + run / 2, yG + 38, { size: 28, color: P.green, mono: true }); }
    ctx.restore();
    const stop = (x, label, color, y, at) => { if (now >= at) { g.line([[x, 40], [x, yG + 112]], color, 4, [10, 8]); g.text(label, x + 14, y, { size: 27, color, align: 'left', weight: 700 }); } };
    stop(queued, 'stop the clock here: too early', P.amber, 24, queued); stop(done, '', P.green, 24, done);
    if (now >= done) g.text('here: correct', done + 14, 24, { size: 27, color: P.green, align: 'left', weight: 700 });
  } };
});

/* ---------- gradient descent on y = (x - 2)², the numbers of the notebook ---------- */
function descend(lr, n, x = 5) { const xs = [x]; for (let k = 0; k < n; k++) { x -= lr * 2 * (x - 2); xs.push(x); } return xs; }
demo('descent', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), n = 30, xs = descend(.1, n), X = x => 90 + (x + 2) / 8 * (W - 130), Y = y => H - 80 - y / 13 * (H - 130);
  return { dur: 9, draw(t) {
    ctx.clearRect(0, 0, W, H);
    g.line([[60, Y(0)], [W - 30, Y(0)]], P.line, 3);
    for (let v = -1; v <= 5; v++) g.text(v, X(v), Y(0) + 42, { size: 24, color: P.muted, weight: 500 });
    const c = []; for (let v = -1.55; v <= 5.55; v += .05) c.push([X(v), Y((v - 2) ** 2)]); g.line(c, '#9ccfbf', 7);
    const s = clamp(t / 8.6) * n, k = Math.min(n - 1, Math.floor(s)), u = ease(s - k), x = s >= n ? xs[n] : lerp(xs[k], xs[k + 1], u);
    for (let j = 0; j <= Math.min(k + (s >= n ? 1 : 0), n); j++) g.dot(X(xs[j]), Y((xs[j] - 2) ** 2), 7, P.green);
    const sl = 2 * (x - 2), len = 1.1 / Math.hypot(1, sl / 2.2);
    if (Math.abs(sl) > .02) g.line([[X(x - len), Y((x - 2) ** 2 - sl * len)], [X(x + len), Y((x - 2) ** 2 + sl * len)]], P.amber, 5);
    g.dot(X(x), Y((x - 2) ** 2), 19, P.rose, '#fff');
    const step = s >= n ? n : k;
    g.text(`step ${step}`, X(1.55), 48, { size: 34, weight: 750, align: 'left' });
    g.text(`x = ${xs[step].toFixed(4)}`, X(1.55), 96, { size: 32, color: P.rose, mono: true, align: 'left' });
    g.text(`dy/dx = ${(2 * (xs[step] - 2)).toFixed(4)}`, X(1.55), 142, { size: 32, color: P.amber, mono: true, align: 'left' });
  } };
});

/* ---------- three learning rates on the same curve ---------- */
demo('rates', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), n = 30, w = 540, gap = (W - 3 * w) / 2;
  const runs = [[.01, P.amber, 'too small: still far away'], [.1, P.green, 'fine: close to 2'], [1.02, P.rose, 'too large: it flies away']].map(([lr, color, note]) => ({ lr, color, note, xs: descend(lr, n) }));
  return { dur: 7, draw(t) {
    ctx.clearRect(0, 0, W, H); const s = clamp(t / 6.6) * n;
    runs.forEach((r, j) => {
      const x0 = j * (w + gap), X = x => x0 + 24 + (x + 9) / 22 * (w - 48), Y = y => 420 - y / 105 * 350;
      g.box(x0 + 2, 2, w - 4, H - 4, '#fff', P.line, 20);
      const c = []; for (let v = -8; v <= 12.01; v += .1) c.push([X(v), Y((v - 2) ** 2)]); g.line(c, '#c9dcd5', 5);
      const k = Math.floor(s + 1e-9), P2 = i => [X(r.xs[i]), Y((r.xs[i] - 2) ** 2)];
      const trail = []; for (let i = 0; i <= Math.min(k, n); i++) trail.push(P2(i)); g.line(trail, r.color, 3); trail.forEach(p => g.dot(p[0], p[1], 6, r.color));
      const e = trail[trail.length - 1]; g.dot(e[0], e[1], 16, r.color, '#fff');
      g.text(`lr = ${r.lr}`, x0 + w / 2, 476, { size: 34, color: r.color, mono: true, weight: 700 });
      g.text(`x = ${r.xs[Math.min(k, n)].toFixed(3)} after ${Math.min(k, n)} steps`, x0 + w / 2, 524, { size: 27, mono: true });
      ctx.save(); ctx.globalAlpha = ease((t - 6.2) / .6); g.text(r.note, x0 + w / 2, 570, { size: 28, color: P.muted }); ctx.restore();
    });
  } };
});

/* ---------- quiz picture: sin, its autograd derivative, cos ---------- */
demo('sincos', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), X = x => 80 + x / (2 * Math.PI) * (W - 120), Y = y => H / 2 - 20 - y * (H / 2 - 80), N = 100;
  const pts = f => Array.from({ length: N }, (_, k) => 2 * Math.PI * k / (N - 1)).map(x => [X(x), Y(f(x))]);
  const s = pts(Math.sin), c = pts(Math.cos), part = (a, u) => a.slice(0, Math.max(2, Math.ceil(clamp(u) * a.length)));
  return { dur: 5, draw(t) {
    ctx.clearRect(0, 0, W, H);
    [-1, 0, 1].forEach(v => { g.line([[80, Y(v)], [W - 40, Y(v)]], P.line, 3); g.text(v, 48, Y(v), { size: 26, color: P.muted, weight: 500 }); });
    [[0, '0'], [Math.PI, 'π'], [2 * Math.PI, '2π']].forEach(([x, l]) => g.text(l, X(x), Y(-1) + 36, { size: 28, color: P.muted, weight: 500 }));
    g.line(part(s, t / 1.4), P.blue, 5);
    if (t > 1.6) g.line(part(c, (t - 1.6) / 1.4), '#f2c37a', 16);
    if (t > 3.2) g.line(part(c, (t - 3.2) / 1.2), P.ink, 4, [14, 12]);
    const y = H - 26; [['sin(x)', P.blue, 90], ['autograd d/dx sin(x)', '#c98a23', 290], ['cos(x)', P.ink, 700]].forEach(([l, col, x]) => { g.line([[x, y], [x + 46, y]], col, 8, l === 'cos(x)' ? [14, 12] : []); g.text(l, x + 62, y, { size: 27, align: 'left' }); });
  } };
});

/* ---------- quiz picture: SGD and Adam on the Rosenbrock function ---------- */
demo('rosenbrock', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), N = 5000, f = (x, y) => (1 - x) ** 2 + 100 * (y - x * x) ** 2, df = (x, y) => [-2 * (1 - x) - 400 * x * (y - x * x), 200 * (y - x * x)];
  const sgd = [[-1, 2]], adam = [[-1, 2]];
  for (let k = 0, [x, y] = [-1, 2]; k < N; k++) { const d = df(x, y); x -= 1e-3 * d[0]; y -= 1e-3 * d[1]; sgd.push([x, y]); }
  for (let k = 1, p = [-1, 2], m = [0, 0], v = [0, 0]; k <= N; k++) { const d = df(...p); for (let j = 0; j < 2; j++) { m[j] = .9 * m[j] + .1 * d[j]; v[j] = .999 * v[j] + .001 * d[j] ** 2; p[j] -= 1e-2 * (m[j] / (1 - .9 ** k)) / (Math.sqrt(v[j] / (1 - .999 ** k)) + 1e-8); } adam.push([...p]); }
  const x0 = -1.75, x1 = 1.6, y0 = -.45, y1 = 2.35, X = x => (x - x0) / (x1 - x0) * W, Y = y => H - (y - y0) / (y1 - y0) * H;
  // the landscape, once, on its own canvas: bands of equal log loss
  const bg = document.createElement('canvas'); bg.width = W; bg.height = H; const b = bg.getContext('2d'), im = b.createImageData(W, H);
  const level = (i, j) => Math.log10(1e-3 + f(x0 + i / W * (x1 - x0), y0 + (1 - j / H) * (y1 - y0)));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = Math.floor(level(i, j) * 2.5), u = clamp((q / 2.5 + 2) / 5), edge = Math.floor(level(i + 1, j) * 2.5) !== q || Math.floor(level(i, j + 1) * 2.5) !== q, o = 4 * (j * W + i), a = edge ? .84 : 1; im.data[o] = lerp(196, 252, u) * a; im.data[o + 1] = lerp(232, 254, u) * a; im.data[o + 2] = lerp(220, 253, u) * a; im.data[o + 3] = 255; }
  b.putImageData(im, 0, 0);
  return { dur: 10, draw(t) {
    ctx.clearRect(0, 0, W, H); ctx.drawImage(bg, 0, 0, W, H);
    const k = Math.round(N * clamp(t / 9.6) ** 1.8), way = (a, c, lw) => { const p = []; for (let i = 0; i <= k; i += i < 60 ? 1 : 10) p.push([X(a[i][0]), Y(a[i][1])]); p.push([X(a[k][0]), Y(a[k][1])]); g.line(p, c, lw); g.dot(...p[p.length - 1], 13, c, '#fff'); };
    way(sgd, '#7fabe0', 13); way(adam, P.rose, 5);
    g.dot(X(-1), Y(2), 9, P.ink); g.text('start (−1, 2)', X(-1) + 20, Y(2) - 22, { size: 26, align: 'left' });
    ctx.save(); ctx.translate(X(1), Y(1)); ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 21, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(r * Math.cos(a), r * Math.sin(a)); } ctx.closePath(); ctx.fillStyle = '#e8a317'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    g.text('minimum (1, 1)', X(1) - 24, Y(1) - 34, { size: 26, align: 'right' });
    g.box(W - 312, H - 158, 292, 138, '#ffffffee', P.line, 14); g.text(`step ${k}`, W - 290, H - 128, { size: 27, align: 'left', weight: 700 });
    g.dot(W - 280, H - 88, 9, '#7fabe0'); g.text(`SGD   ${f(...sgd[k]).toPrecision(2)}`, W - 258, H - 87, { size: 25, align: 'left', mono: true });
    g.dot(W - 280, H - 48, 9, P.rose); g.text(`Adam  ${f(...adam[k]).toPrecision(2)}`, W - 258, H - 47, { size: 25, align: 'left', mono: true });
  } };
});

/* ---------- softmax: logits of one real test digit turn into probabilities ---------- */
const one = z => z.toFixed(1).replace('-0.0', '0.0');
const LOGITS = [0.167, -8.681, 1.55, 4.277, -2.704, 0.032, -7.509, 10.345, -0.045, 2.568];
demo('softmax', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), e = LOGITS.map(Math.exp), sum = e.reduce((a, b) => a + b), p = e.map(v => v / sum), cw = W / 10;
  return { dur: 4.6, draw(t) {
    ctx.clearRect(0, 0, W, H); const u = ease(t / 1), v = ease((t - 1.8) / 1.4), z0 = 170, b0 = H - 60;
    g.text('logits z', 4, 22, { size: 30, color: P.blue, align: 'left', weight: 750 }); g.text('softmax(z)', 4, 338, { size: 30, color: P.green, align: 'left', weight: 750 });
    g.line([[0, z0], [W, z0]], P.line, 3); g.line([[0, b0], [W, b0]], P.line, 3);
    LOGITS.forEach((z, k) => {
      const x = k * cw + cw / 2, h = z * 11 * u; g.box(x - 34, Math.min(z0, z0 - h), 68, Math.abs(h) + .1, k === 7 ? P.blue : '#b9d2ef', null, 5);
      g.text(one(z), x, h > 0 ? z0 - h - 20 : z0 - h + 22, { size: 25, mono: true, color: k === 7 ? P.blue : P.muted, alpha: u });
      const q = p[k] * 190 * v; g.box(x - 34, b0 - q - 2, 68, q + 2, k === 7 ? P.green : '#a8d6c7', null, 5);
      g.text(p[k] < .0005 ? '0.000' : p[k].toFixed(3), x, b0 - q - 22, { size: 25, mono: true, color: k === 7 ? P.green : P.muted, alpha: v });
      g.text(k, x, H - 28, { size: 30, weight: 750 });
    });
  } };
});

/* ---------- the ten weight templates during one real training run ---------- */
const SNAP = [[0, .0980], [1, .4212], [2, .7007], [4, .6662], [8, .8113], [15, .8304], [30, .8701], [60, .8927], [120, .9016], [235, .9056], [470, .9119], [705, .9140], [940, .9159], [1175, .9204]];
demo('templates', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P); let last = null; const im = picture('img/templates.png', () => last && paint(...last)), avg = picture('img/average-digits.png', () => last && paint(...last));
  const cw = 152, x0 = W - 10 * cw, s = 140;
  const paint = t => {
    last = [t]; ctx.clearRect(0, 0, W, H); ctx.imageSmoothingEnabled = true; const n = SNAP.length, z = clamp(t / 9.5) * (n - 1), k = Math.min(n - 1, Math.floor(z)), u = k < n - 1 ? ease((z - k) * 1.6) : 0;
    g.text('average', x0 - 24, 78, { size: 26, color: P.muted, align: 'right' }); g.text('image', x0 - 24, 110, { size: 26, color: P.muted, align: 'right' });
    g.text('weights', x0 - 24, 262, { size: 26, color: P.muted, align: 'right' });
    for (let d = 0; d < 10; d++) {
      const x = x0 + d * cw + (cw - s) / 2; if (avg.complete) ctx.drawImage(avg, d * 28, 0, 28, 28, x, 20, s, s);
      if (im.complete && im.naturalWidth) { ctx.drawImage(im, d * 28, k * 28, 28, 28, x, 192, s, s); if (u > 0) { ctx.save(); ctx.globalAlpha = u; ctx.drawImage(im, d * 28, (k + 1) * 28, 28, 28, x, 192, s, s); ctx.restore(); } }
      ctx.strokeStyle = P.line; ctx.lineWidth = 2; ctx.strokeRect(x, 192, s, s); g.text(d, x + s / 2, 362, { size: 30, weight: 750 });
    }
    const [step, acc] = SNAP[k], bx = x0 + 6, bw = 10 * cw - 12; g.box(bx, 412, bw, 34, P.gray, P.line, 17, 2); g.box(bx, 412, Math.max(34, bw * acc), 34, P.green, null, 17);
    g.text(`${step} gradient step${step === 1 ? '' : 's'}`, bx, 482, { size: 32, align: 'left', weight: 700 }); g.text(`test accuracy ${(acc * 100).toFixed(1)}%`, bx + bw, 482, { size: 32, color: P.green, align: 'right', weight: 750 });
  };
  return { dur: 10, draw: paint };
});

/* ---------- a real 7 against the ten templates ---------- */
demo('match', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P); let last = 0; const again = () => paint(last), im = picture('img/templates.png', again), pr = picture('img/seven-times-templates.png', again), sv = picture('img/seven.png', again);
  const cw = 138, x0 = W - 10 * cw, s = 126;
  const paint = t => {
    last = t; ctx.clearRect(0, 0, W, H);
    const lab = (a, y, c = P.muted) => g.text(a, x0 - 20, y, { size: 26, color: c, align: 'right' });
    if (sv.complete) { ctx.imageSmoothingEnabled = false; ctx.drawImage(sv, 20, 350, 148, 148); ctx.imageSmoothingEnabled = true; ctx.strokeStyle = P.line; ctx.lineWidth = 3; ctx.strokeRect(20, 350, 148, 148); }
    g.text('image x', 94, 324, { size: 27, weight: 700 }); lab('template', 66); lab('x × template', 0 + 230); lab('add up', 462);
    g.line([[x0, 470], [W, 470]], P.line, 3);
    for (let d = 0; d < 10; d++) {
      const x = x0 + d * cw + 6, u = ease((t - .5 - d * .28) / .5), v = ease((t - 3.8 - d * .1) / .7), win = d === 7 && t > 5.6;
      if (im.complete) ctx.drawImage(im, d * 28, 13 * 28, 28, 28, x, 4, s, s); ctx.strokeStyle = P.line; ctx.lineWidth = 2; ctx.strokeRect(x, 4, s, s);
      ctx.save(); ctx.globalAlpha = u; if (pr.complete) ctx.drawImage(pr, d * 28, 0, 28, 28, x, 166, s, s); ctx.strokeRect(x, 166, s, s); ctx.restore();
      const z = LOGITS[d], h = z * 10 * v; g.box(x + 28, Math.min(470, 470 - h), s - 56, Math.abs(h) + .1, win ? P.green : z > 0 ? '#e3a3ad' : '#a5c3e8', null, 5);
      g.text(one(z), x + s / 2, h > 0 ? 470 - h - 20 : 470 - h + 22, { size: 26, mono: true, alpha: v, color: win ? P.green : P.ink, weight: win ? 700 : 600 });
      if (win) g.box(x - 4, -2, s + 8, 296, null, P.green, 12, 5);
      g.text(d, x + s / 2, H - 22, { size: 30, weight: 750, color: win ? P.green : P.ink });
    }
  };
  return { dur: 6.2, draw: paint };
});

/* ---------- a 3×3 filter slides over the same 7 ---------- */
const SEVEN = '0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000bplk840000000000000000000000uyyyyxrrrrrrrrn70000000000009f9fmvyuyyyyvyyj0000000000000000029199982wye000000000000000000000000bys2000000000000000000000003vzb000000000000000000000000hyw6000000000000000000000008yy8000000000000000000000000iyp0000000000000000000000001sy7000000000000000000000000hyo000000000000000000000000ayw7000000000000000000000002uym000000000000000000000000ryu4000000000000000000000005yya000000000000000000000004uyf000000000000000000000000iyy7000000000000000000000008xyy700000000000000000000000gyyu500000000000000000000000gys2000000000000000000000000000000000000000000'
demo('filter', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), px = [...SEVEN].map(c => parseInt(c, 36) / 35), at = (r, c) => r < 0 || c < 0 || r > 27 || c > 27 ? 0 : (px[r * 28 + c] || 0);
  const K = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], out = []; for (let r = 0; r < 28; r++) for (let c = 0; c < 28; c++) { let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += K[i][j] * at(r + i - 1, c + j - 1); out.push(s); }
  const S = 17, A = 10, B = W - 28 * S - 10, Y0 = 46;
  return { dur: 9, draw(t) {
    ctx.clearRect(0, 0, W, H); const k = Math.min(783, Math.floor(clamp(t / 8.8) * 784)), done = t >= 8.8, r0 = Math.floor(k / 28), c0 = k % 28;
    for (let r = 0; r < 28; r++) for (let c = 0; c < 28; c++) {
      const v = 255 - Math.round(at(r, c) * 235); ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(A + c * S, Y0 + r * S, S - .5, S - .5);
      if (r * 28 + c <= k) { const o = out[r * 28 + c] / 3, a = Math.min(1, Math.abs(o)) ** .8, q = o > 0 ? [179, 54, 74] : [29, 95, 174]; ctx.fillStyle = `rgb(${q.map(z => Math.round(255 + (z - 255) * a))})`; ctx.fillRect(B + c * S, Y0 + r * S, S - .5, S - .5); }
    }
    ctx.strokeStyle = P.line; ctx.lineWidth = 3; ctx.strokeRect(A, Y0, 28 * S, 28 * S); ctx.strokeRect(B, Y0, 28 * S, 28 * S);
    g.text('image  1 × 28 × 28', A + 14 * S, 20, { size: 28, weight: 700 }); g.text('feature map  28 × 28', B + 14 * S, 20, { size: 28, weight: 700 });
    const mx = (A + 28 * S + B) / 2, m = 78; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const q = K[i][j]; g.box(mx - 1.5 * m + j * m, 164 + i * m, m - 5, m - 5, q > 0 ? P.roseBg : q < 0 ? P.blueBg : P.gray, q > 0 ? P.rose : q < 0 ? P.blue : P.line, 8); g.text(q, mx - m + j * m - 2, 164 + i * m + m / 2 - 1, { size: 32, mono: true, color: q > 0 ? P.rose : q < 0 ? P.blue : P.muted }); }
    g.text('one 3 × 3 filter', mx, 130, { size: 28, weight: 700 }); g.text('multiply, add up,', mx, 434, { size: 26, color: P.muted }); g.text('move one pixel', mx, 468, { size: 26, color: P.muted });
    if (!done) { ctx.strokeStyle = P.amber; ctx.lineWidth = 5; ctx.strokeRect(A + (c0 - 1) * S, Y0 + (r0 - 1) * S, 3 * S, 3 * S); ctx.strokeRect(B + c0 * S - 2, Y0 + r0 * S - 2, S + 4, S + 4); }
  } };
});
