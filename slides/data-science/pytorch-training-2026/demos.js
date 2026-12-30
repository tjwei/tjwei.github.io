/* Demos of this deck. Each one computes its picture from the time t (seconds), see anim.js. */

/* ---------- helpers ---------- */
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;
/* position on a list of key frames [time, x, y]; it rests between two equal frames */
const at = (kf, t) => {
  if (t <= kf[0][0]) return kf[0].slice(1);
  for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) {
    const u = ease((t - kf[i - 1][0]) / (kf[i][0] - kf[i - 1][0]));
    return kf[i].slice(1).map((v, k) => mix(kf[i - 1][k + 1], v, u));
  }
  return kf.at(-1).slice(1);
};
const box = (c, x, y, w, h, r, fill, stroke, lw = 3) => {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
};
const label = (c, s, x, y, { size = 26, color = '#142b28', align = 'center', weight = 600, font = '"Inter","Noto Sans TC",sans-serif' } = {}) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
};
const mono = '"JetBrains Mono",monospace';
const tones = P => [[P.green, P.greenBg], [P.blue, P.blueBg], [P.amber, P.amberBg], [P.violet, P.violetBg]];
/* an index card, x and y are its centre */
const card = (c, n, x, y, [ink, bg], { w = 76, h = 88, a = 1 } = {}) => {
  if (a <= 0) return;
  c.globalAlpha = a; box(c, x - w / 2, y - h / 2, w, h, 12, bg, ink); label(c, n, x, y + 1, { size: w > 60 ? 34 : 26, color: ink, weight: 700, font: mono }); c.globalAlpha = 1;
};
const arrow = (c, x1, y1, x2, y2, color, lw = 4) => {
  const a = Math.atan2(y2 - y1, x2 - x1); c.strokeStyle = c.fillStyle = color; c.lineWidth = lw;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - 12 * Math.cos(a), y2 - 12 * Math.sin(a)); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 18 * Math.cos(a - .42), y2 - 18 * Math.sin(a - .42)); c.lineTo(x2 - 18 * Math.cos(a + .42), y2 - 18 * Math.sin(a + .42)); c.fill();
};

/* ---------- sampler, batch sampler, collate: the ten numbers of one epoch ---------- */
demo('deal', ({ ctx: c, W, H, P }) => {
  const order = [4, 2, 0, 6, 8, 7, 9, 1, 5, 3], T = tones(P), plain = [P.muted, P.gray];
  const x0 = 470, dx = 116, row = [60, 220, 380, 540];
  const gx = k => x0 + k * dx + Math.floor(k / 4) * 44;
  return { dur: 7.5, draw(t) {
    c.clearRect(0, 0, W, H);
    [['dataset indices', 'range(len(dataset))'], ['shuffle', 'RandomSampler'], ['cut into batches', 'BatchSampler'], ['load and stack', 'dataset[i], collate_fn']].forEach(([a, b], k) => {
      label(c, a, 0, row[k] - 17, { align: 'left', size: 30, weight: 700 }); label(c, b, 0, row[k] + 21, { align: 'left', size: 23, color: P.muted, weight: 400, font: mono });
    });
    for (let i = 0; i < 10; i++) card(c, i, x0 + i * dx, row[0], plain);
    order.forEach((n, k) => {
      const s = .5 + k * .16, b = 3 + k * .1, g = Math.floor(k / 4);
      if (t > s) card(c, n, ...at([[s, x0 + n * dx, row[0]], [s + .9, x0 + k * dx, row[1]]], t), plain);
      if (t > b) card(c, n, ...at([[b, x0 + k * dx, row[1]], [b + .8, gx(k), row[2]]], t), T[g]);
    });
    [0, 1, 2].forEach(g => {
      const ks = [...order.keys()].filter(k => Math.floor(k / 4) === g), a = ease((t - 5 - g * .6) / .6); if (!a) return;
      const x = gx(ks[0]) - 44, w = gx(ks.at(-1)) + 44 - x;
      c.globalAlpha = a; arrow(c, x + w / 2, row[2] + 54, x + w / 2, row[3] - 40, T[g][0]);
      box(c, x, row[3] - 34, w, 68, 14, '#fff', T[g][0]); label(c, `[${ks.map(k => order[k]).join(', ')}]`, x + w / 2, row[3] + 1, { size: 30, color: T[g][0], font: mono, weight: 700 }); c.globalAlpha = 1;
    });
  } };
});

/* ---------- workers. "map": the main process deals batches of indices. "iter": every worker runs its own __iter__ ---------- */
const workers = kind => ({ ctx: c, W, H, P }) => {
  const T = tones(P), wk = [T[1], T[2]], map = kind === 'map';
  const out = map ? [[[1, 8, 6, 7], 0], [[9, 4, 3, 5], 1], [[0, 2], 0]] : [[[0, 1, 2, 3], 0], [[0, 1, 2, 3], 1], [[4, 5, 6, 7], 0], [[4, 5, 6, 7], 1], [[8, 9], 0], [[8, 9], 1]];
  const lane = [140, 440], start = map ? [.8, 1.4, 3.6] : [.8, .8, 2.6, 2.6, 4.4, 4.4], dur = map ? 7 : 8;
  const oy = k => map ? 120 + k * 170 : 62 + k * 92, step = 64;
  const chip = (nums, x, y, tone) => nums.forEach((n, i) => card(c, n, x + i * step, y, tone, { w: 56, h: 60 }));
  const face = (x, y, tone, busy, t) => {          // a small worker with a hard hat
    box(c, x - 46, y - 30, 92, 74, 20, '#fff', tone[0], 4);
    c.fillStyle = tone[0]; c.beginPath(); c.arc(x, y - 30, 40, Math.PI, 0); c.fill(); c.fillRect(x - 56, y - 34, 112, 9);
    const look = busy ? 5 * Math.sin(t * 7) : 0; [-16, 16].forEach(d => { c.beginPath(); c.arc(x + d + look, y - 2, 6, 0, 7); c.fill(); });
    c.beginPath(); c.lineWidth = 4; c.strokeStyle = tone[0]; c.arc(x, y + 12, 13, .3, Math.PI - .3); c.stroke();
  };
  return { dur, draw(t) {
    c.clearRect(0, 0, W, H);
    label(c, map ? 'main process: index batches' : 'main process: no indices to give', 0, 14, { align: 'left', size: 26, weight: 700 });
    label(c, 'workers', 760, 14, { size: 26, weight: 700 }); label(c, 'batches received', 1290, 14, { align: 'left', size: 26, weight: 700 });
    lane.forEach((y, w) => {
      box(c, 560, y - 104, 400, 208, 22, wk[w][1], wk[w][0]);
      const busy = out.some(([, ww], k) => ww === w && t > start[k] + .7 && t < start[k] + 1.7);
      face(640, y - 22, wk[w], busy, t); label(c, `worker ${w}`, 640, y + 68, { size: 25, color: wk[w][0] });
      label(c, map ? 'dataset[i]' : 'own copy of', 820, y - 34, { size: 25, font: map ? mono : undefined, weight: 500 }); label(c, map ? 'for its indices' : '__iter__: 0…9', 820, y + 2, { size: 25, font: map ? undefined : mono, weight: 500 });
      const k = out.findIndex(([, ww], k) => ww === w && t > start[k] + .7 && t < start[k] + 1.7), u = k < 0 ? 0 : (t - start[k] - .7);
      box(c, 730, y + 42, 180, 14, 7, '#fff', wk[w][0], 2); if (u) box(c, 730, y + 42, 180 * u, 14, 7, wk[w][0]);
    });
    if (map) out.forEach(([nums, w], k) => {
      const y = 120 + k * 170; box(c, 0, y - 48, 300, 96, 14, P.gray, P.line); chip(nums, 54, y, [P.muted, '#fff']);
      if (t > start[k] && t < start[k] + .7) chip(nums, ...at([[start[k], 54, y], [start[k] + .7, 560, lane[w]]], t), wk[w]);
    });
    else { [0, 1].forEach(w => arrow(c, 330, 290, 552, lane[w], P.muted)); box(c, 0, 210, 330, 160, 20, P.gray, P.line); label(c, 'dataset object', 165, 268, { size: 27 }); label(c, 'copied to every worker', 165, 312, { size: 24, color: P.muted, weight: 500 }); }
    out.forEach(([nums, w], k) => {
      const s = start[k] + 1.7, y = oy(k); if (t < s) return;
      chip(nums, ...at([[s, 960, lane[w]], [s + .8, 1320, y]], t), wk[w]);
      const a = ease((t - s - .8) / .3); c.globalAlpha = a; label(c, map ? `batch ${k}, worker ${w}` : `worker ${w}`, map ? 1290 : 1572, map ? y + 52 : y, { align: 'left', size: 24, color: wk[w][0] }); c.globalAlpha = 1;
    });
  } };
};
demo('workers', workers('map'));
demo('twice', workers('iter'));

/* ---------- shuffle buffer: the generator of the notebook, one step at a time ---------- */
demo('buffer', ({ ctx: c, W, H, P }) => {
  const N = 16, B = 4, dt = .42, T = tones(P);
  let seed = 11; const rnd = n => { seed = (seed * 1664525 + 1013904223) % 4294967296; return Math.floor(seed / 4294967296 * n); };
  const sx = i => 250 + i * 92, bx = i => 760 + i * 118, Y = [60, 290, 520], kf = Array.from({ length: N }, (_, i) => [[0, sx(i), Y[0]]]);
  let buf = [], outN = 0, t = .6; const go = (n, t0, x, y) => { const last = kf[n].at(-1); if (last[0] < t0) kf[n].push([t0, ...last.slice(1)]); kf[n].push([t0 + .38, x, y]); };
  const leave = (i, t0) => { const n = buf[i], last = buf.pop(); if (i < buf.length) { buf[i] = last; go(last, t0 + .1, bx(i), Y[1]); } go(n, t0, sx(outN++), Y[2]); };
  for (let i = 0; i < N; i++) { buf.push(i); go(i, t, bx(buf.length - 1), Y[1]); t += dt; if (buf.length >= B) { leave(rnd(buf.length), t); t += dt; } }
  while (buf.length) { leave(rnd(buf.length), t); t += dt; }
  const order = [...kf.keys()].sort((a, b) => kf[a].at(-1)[1] - kf[b].at(-1)[1]);
  return { dur: t + .6, draw(now) {
    c.clearRect(0, 0, W, H);
    [['stream', 'in order'], ['buffer', 'buffer_size = 4'], ['output', 'random pick']].forEach(([a, b], k) => { label(c, a, 0, Y[k] - 16, { align: 'left', size: 30, weight: 700 }); label(c, b, 0, Y[k] + 20, { align: 'left', size: 23, color: P.muted, weight: 500 }); });
    box(c, bx(0) - 64, Y[1] - 66, 4 * 118 + 10, 132, 20, P.greenBg, P.green, 4);
    for (let i = 0; i < N; i++) { c.setLineDash([6, 8]); box(c, sx(i) - 34, Y[2] - 40, 68, 80, 12, null, P.line, 2); c.setLineDash([]); if (now > kf[i][1][0]) box(c, sx(i) - 34, Y[0] - 40, 68, 80, 12, P.gray, P.line, 2); }
    for (let i = 0; i < N; i++) card(c, i, ...at(kf[i], now), T[Math.floor(i / 4)], { w: 68, h: 80 });
    if (now >= t) for (let i = 0; i < N; i++) label(c, i, sx(i), Y[0], { size: 28, color: '#9db3ad', font: mono });
  } };
});

/* ---------- random crop + flip on a whole batch; offsets of the first run come from gpu_augment itself ---------- */
demo('augment', ({ ctx: c, W, H, P }) => {
  const S = 6, real = { dx: [0, 4, 0, 3, 7, 4], dy: [7, 6, 5, 7, 8, 2], flip: [1, 1, 1, 0, 0, 1] };
  const img = new Image(), k = 5.6, big = 40 * k, small = 32 * k, gap = 58, X = i => 40 + i * (big + gap); let now = 0, run = 0, o = real, me;
  img.onload = () => me.draw(now); img.src = 'img/padded.png';
  return me = { dur: 4.6,
    reset() { if (run++) { const r = n => Math.floor(Math.random() * n); o = { dx: real.dx.map(() => r(9)), dy: real.dy.map(() => r(9)), flip: real.dx.map(() => r(2)) }; } },
    draw(t) {
      now = t; c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; if (!img.complete || !img.naturalWidth) return;
      for (let i = 0; i < S; i++) {
        const u = ease((t - .5 - i * .08) / 1.2), x = X(i), ox = mix(4, o.dx[i], u), oy = mix(4, o.dy[i], u);
        c.globalAlpha = .38; c.drawImage(img, i * 40, 0, 40, 40, x, 0, big, big); c.globalAlpha = 1;
        c.drawImage(img, i * 40 + ox, oy, 32, 32, x + ox * k, oy * k, small, small);
        c.strokeStyle = P.green; c.lineWidth = 5; c.strokeRect(x + ox * k, oy * k, small, small);
        const v = ease((t - 2 - i * .08) / .7); if (!v) continue;
        const f = o.flip[i] ? mix(1, -1, ease((t - 3 - i * .08) / .7)) : 1, cx = x + big / 2, y = mix(oy * k, 318, v);
        c.save(); c.translate(mix(x + (ox + 16) * k, cx, v), y + small / 2); c.scale(f, 1);
        c.drawImage(img, i * 40 + ox, oy, 32, 32, -small / 2, -small / 2, small, small); c.restore();
        c.globalAlpha = ease((t - 3.8) / .5); label(c, `dx=${o.dx[i]} dy=${o.dy[i]}`, cx, 526, { size: 23, font: mono, weight: 400, color: P.body });
        label(c, o.flip[i] ? 'flipped' : 'not flipped', cx, 560, { size: 24, color: o.flip[i] ? P.blue : P.muted }); c.globalAlpha = 1;
      }
    } };
});

/* ---------- fp16 underflow and the loss scale: gradients on a log axis ---------- */
demo('underflow', ({ ctx: c, W, H, P }) => {
  const g = [3e-10, 4e-9, 1.1e-8, 2.4e-8, 3e-7, 2e-6, 9e-5], S = 65536, lo = -11, hi = 6, x0 = 330, x1 = W - 40;
  const X = v => x0 + (Math.log10(v) - lo) / (hi - lo) * (x1 - x0), Y = [170, 430], ok = v => v > 2 ** -25;   // half of the smallest fp16 number rounds to 0
  return { dur: 5.5, draw(t) {
    c.clearRect(0, 0, W, H);
    [2 ** -24, 2 ** -14].forEach((a, k) => { const b = k ? 65504 : 2 ** -14; c.fillStyle = k ? P.greenBg : P.amberBg; c.fillRect(X(a), 60, X(b) - X(a), H - 130); });
    label(c, 'fp16: full precision', (X(2 ** -14) + X(65504)) / 2, 34, { size: 25, color: P.green }); label(c, 'fewer digits', (X(2 ** -24) + X(2 ** -14)) / 2, 34, { size: 25, color: P.amber }); label(c, 'becomes 0', (x0 + X(2 ** -24)) / 2, 34, { size: 25, color: P.rose });
    label(c, 'plain fp16', 0, Y[0] - 16, { align: 'left', size: 30, weight: 700 }); label(c, 'loss.backward()', 0, Y[0] + 22, { align: 'left', size: 22, color: P.muted, weight: 400, font: mono });
    label(c, 'loss × 65536', 0, Y[1] - 16, { align: 'left', size: 30, weight: 700 }); label(c, 'scaler.scale(loss)', 0, Y[1] + 22, { align: 'left', size: 22, color: P.muted, weight: 400, font: mono });
    Y.forEach(y => { c.strokeStyle = '#9db3ad'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); });
    for (let e = -10; e <= 5; e += 3) { c.strokeStyle = P.line; c.lineWidth = 2; c.beginPath(); c.moveTo(X(10 ** e), 60); c.lineTo(X(10 ** e), H - 62); c.stroke(); label(c, `1e${e}`, X(10 ** e), H - 34, { size: 23, color: P.muted, font: mono, weight: 400 }); }
    g.forEach((v, i) => {
      const lost = !ok(v), a = ease((t - 1 - i * .12) / .5);
      c.beginPath(); c.arc(X(v), Y[0], 17, 0, 7); c.fillStyle = lost ? (a > .5 ? '#fff' : P.blue) : P.blue; c.fill(); c.lineWidth = 4; c.strokeStyle = lost && a > .5 ? P.rose : P.blue; c.stroke();
      if (lost && a > .5) label(c, '0', X(v), Y[0] + 1, { size: 24, color: P.rose, weight: 700, font: mono });
      const u = ease((t - 2.6 - i * .1) / 1.3), x = mix(X(v), X(v * S), u);
      c.globalAlpha = .3; c.beginPath(); c.arc(X(v), Y[1], 11, 0, 7); c.fillStyle = P.blue; c.fill(); c.globalAlpha = 1;
      if (i === 3 && u > 0) { c.globalAlpha = u; arrow(c, X(v) + 6, Y[1] - 62, X(v * S), Y[1] - 62, P.violet); label(c, '× 65536', (X(v) + X(v * S)) / 2, Y[1] - 90, { size: 25, color: P.violet }); c.globalAlpha = 1; }
      c.beginPath(); c.arc(x, Y[1], 17, 0, 7); c.fillStyle = P.blue; c.fill();
    });
  } };
});

/* ---------- OneCycleLR: the formula PyTorch uses (cosine up from max/25, cosine down to max/250000) ---------- */
demo('onecycle', ({ el, ctx: c, W, H, P }) => {
  const N = +el.dataset.steps, max = +el.dataset.max, pct = +el.dataset.pct, epochs = +el.dataset.epochs, top = pct * N - 1;
  const cos = (a, b, u) => b + (a - b) / 2 * (1 + Math.cos(Math.PI * u));
  const lr = n => n <= top ? cos(max / 25, max, n / top) : cos(max, max / 25 / 1e4, (n - top) / (N - 1 - top));
  const L = 110, R = W - 30, B = H - 96, A = 40, X = n => L + n / (N - 1) * (R - L), Y = v => B - v / max * (B - A);
  return { dur: 5, draw(t) {
    const m = Math.round(ease(t / 5) * (N - 1)); c.clearRect(0, 0, W, H);
    c.strokeStyle = P.line; c.lineWidth = 2; for (let e = 0; e <= epochs; e++) { const x = L + e / epochs * (R - L); c.beginPath(); c.moveTo(x, A); c.lineTo(x, B); c.stroke(); label(c, e, x, B + 28, { size: 24, color: P.muted, weight: 500 }); }
    [0, .5, 1].forEach(f => { c.beginPath(); c.moveTo(L, Y(f * max)); c.lineTo(R, Y(f * max)); c.stroke(); label(c, f ? (f * max).toExponential().replace('e-', 'e−') : '0', L - 14, Y(f * max), { size: 24, color: P.muted, align: 'right', weight: 500 }); });
    label(c, 'epoch', (L + R) / 2, H - 22, { size: 25, color: P.muted }); label(c, 'learning rate', L, 14, { size: 25, color: P.muted, align: 'left' });
    c.beginPath(); for (let n = 0; n <= m; n++) c[n ? 'lineTo' : 'moveTo'](X(n), Y(lr(n))); c.strokeStyle = P.green; c.lineWidth = 7; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.arc(X(m), Y(lr(m)), 13, 0, 7); c.fillStyle = P.green; c.fill();
  } };
});
