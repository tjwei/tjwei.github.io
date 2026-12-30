/* Demos of this deck. See anim.js for how a demo works. */
const box = (ctx, x, y, w, h, fill, stroke, lw = 3, r = 12) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);

/* A 3 × 3 matrix unit computes y = x W. The weights sit still, the rows of x enter from the left (each one a beat later),
   partial sums move down one cell per beat. All numbers on screen are computed. */
demo('systolic', ({ ctx, W, H, P }) => {
  const w = [[1, 0, 2], [3, 1, 0], [0, 2, 1]], x = [[2, 1, 3], [0, 4, 1], [1, 1, 0]], n = 3, s = 132, X = 330, Y = 130, beats = 3 * n + 1;
  const part = (r, i, j) => { let v = 0; for (let k = 0; k <= i; k++) v += x[r][k] * w[k][j]; return v; };
  return { dur: beats * 1.05 + .6, draw(t) {
    const b = t / 1.05, now = Math.floor(b), u = ease((b - now) * 1.8);
    ctx.clearRect(0, 0, W, H); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = `650 28px ${P.sans}`; ctx.fillStyle = P.blue; ctx.fillText('inputs x', X - 210, Y - 34); ctx.fillStyle = P.green; ctx.fillText('weights W stay in place', X + n * s / 2, Y - 34); ctx.fillStyle = P.amber; ctx.fillText('sums move down', X + n * s / 2, Y + n * s + 170);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const r = now - i - j, on = r >= 0 && r < n, cx = X + j * s, cy = Y + i * s; box(ctx, cx + 5, cy + 5, s - 10, s - 10, on ? P.greenBg : P.gray, on ? P.green : P.line, on ? 5 : 3);
      ctx.font = `700 34px ${P.sans}`; ctx.fillStyle = P.green; ctx.fillText(w[i][j], cx + s / 2, cy + 52);
      if (on) { ctx.font = `600 24px ${P.sans}`; ctx.fillStyle = P.blue; ctx.fillText('× ' + x[r][i], cx + s / 2, cy + 82); ctx.fillStyle = P.amber; ctx.fillText('sum ' + part(r, i, j), cx + s / 2, cy + 110); }
    }
    for (let i = 0; i < n; i++) for (let r = 0; r < n; r++) {                          // rows of x waiting on the left
      const k = r + i - b; if (k < -.05) continue; const px = X - 52 - k * 64; if (px < 20) continue; ctx.globalAlpha = Math.min(1, 1.3 - k * .16); ctx.beginPath(); ctx.arc(px, Y + i * s + s / 2, 26, 0, 7); ctx.fillStyle = P.blueBg; ctx.fill(); ctx.strokeStyle = P.blue; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = P.blue; ctx.font = `700 28px ${P.sans}`; ctx.fillText(x[r][i], px, Y + i * s + s / 2 + 10); ctx.globalAlpha = 1;
    }
    const ox = X + n * s + 150, oy = Y + 26; ctx.font = `650 28px ${P.sans}`; ctx.fillStyle = P.amber; ctx.fillText('y = x W', ox + 114, Y - 34);
    for (let r = 0; r < n; r++) for (let j = 0; j < n; j++) {                          // finished sums leave at the bottom and fill the result
      const out = r + n - 1 + j + 1, seen = b >= out + .3; box(ctx, ox + j * 78, oy + r * 78, 72, 72, seen ? P.amberBg : P.gray, seen ? P.amber : P.line); if (seen) { ctx.fillStyle = P.amber; ctx.font = `700 30px ${P.sans}`; ctx.fillText(part(r, n - 1, j), ox + j * 78 + 36, oy + r * 78 + 47); }
      if (now === out && t < beats * 1.05) { const cx = X + j * s + s / 2, cy = Y + n * s + 20 + u * 34; box(ctx, cx - 34, cy, 68, 54, P.amberBg, P.amber); ctx.fillStyle = P.amber; ctx.font = `700 28px ${P.sans}`; ctx.fillText(part(r, n - 1, j), cx, cy + 37); }
    }
    if (t < this.dur) return;                                                            // at the end: x, W and y, with one entry written out
    for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) { box(ctx, 20 + i * 78, Y + 26 + r * 78, 72, 72, P.blueBg, P.blue); ctx.fillStyle = P.blue; ctx.font = `700 30px ${P.sans}`; ctx.fillText(x[r][i], 56 + i * 78, Y + 73 + r * 78); }
    for (let i = 0; i < n; i++) { ctx.strokeStyle = P.amber; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(X + s / 2, Y + i * s + 74); ctx.lineTo(X + s / 2, Y + i * s + 118); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(X + s / 2 - 13, Y + n * s + 6); ctx.lineTo(X + s / 2 + 13, Y + n * s + 6); ctx.lineTo(X + s / 2, Y + n * s + 30); ctx.fillStyle = P.amber; ctx.fill(); ctx.font = `700 32px ${P.sans}`; ctx.textAlign = 'center'; ctx.fillText('2·1 + 1·3 + 3·0 = 5', X + s / 2 + 50, Y + n * s + 82);
  } };
});

/* Ten batches of text with different lengths. A new shape has to be compiled (schematic durations); padding to 64 or 128 leaves two shapes. */
demo('shapes', ({ ctx, W, H, P }) => {
  const len = [37, 52, 37, 81, 64, 113, 90, 52, 101, 45], bucket = len.map(l => l <= 64 ? 64 : 128), C = 104, R = 34, X = 20;
  const lane = a => { const seen = new Set(); let t = 0; return a.map(l => { const c = !seen.has(l); seen.add(l); const o = { l, c, t }; t += (c ? C : 0) + R + 6; return o; }); };
  const A = lane(len), B = lane(bucket), end = A[9].t + (A[9].c ? C : 0) + R;
  const row = (y, L, title, col, bg, T, real) => {
    const n = L.filter(o => o.c && o.t <= T).length, k = L.filter(o => o.t + (o.c ? C : 0) + R <= T).length;
    ctx.textAlign = 'left'; ctx.font = `700 32px ${P.sans}`; ctx.fillStyle = P.ink; ctx.fillText(title, X, y); ctx.textAlign = 'right'; ctx.fillStyle = col; ctx.fillText(`${n} compilation${n === 1 ? '' : 's'}, ${k} of 10 batches done`, W - 20, y);
    L.forEach((o, i) => { let x = X + o.t; if (o.t > T) return;
      if (o.c) { const w = Math.min(C, T - o.t); box(ctx, x, y + 26, w, 96, P.roseBg, P.rose, 3, 8); if (w > 96) { ctx.fillStyle = P.rose; ctx.textAlign = 'center'; ctx.font = `600 21px ${P.sans}`; ctx.fillText('compile', x + C / 2, y + 66); ctx.font = `700 26px ${P.sans}`; ctx.fillText(o.l, x + C / 2, y + 100); } x += C; }
      const w = Math.min(R, T - o.t - (o.c ? C : 0)); if (w > 0) { box(ctx, x, y + 26, w, 96, bg, col, 3, 6); if (w > 30) { ctx.save(); ctx.translate(x + R / 2 + 8, y + 74); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.font = `700 22px ${P.sans}`; ctx.fillStyle = col; ctx.fillText(real[i], 0, 0); ctx.restore(); } } });
  };
  return { dur: 9, draw(t) { const T = Math.min(end, t / 8.6 * end); ctx.clearRect(0, 0, W, H); row(44, A, 'As they come', P.blue, P.blueBg, T, len); row(254, B, 'Padded to 64 or 128', P.green, P.greenBg, T, len);
    ctx.textAlign = 'right'; ctx.font = `600 24px ${P.sans}`; ctx.fillStyle = P.muted; ctx.fillText('time →', W - 20, H - 8); } };
});

/* running_mean of BatchNorm with momentum 0.1 on data with mean 5: the update rule, and a buffer that never moves. */
demo('batchnorm', ({ ctx, W, H, P }) => ({
  dur: 5,
  draw(t) {
    const N = 20, k = t / 4.6 * N, X = n => 80 + n * (W - 250) / N, Y = v => H - 70 - v * (H - 130) / 5.4; ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'alphabetic';
    ctx.font = `24px ${P.sans}`; for (let v = 0; v <= 5; v++) { ctx.strokeStyle = P.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(80, Y(v)); ctx.lineTo(X(N), Y(v)); ctx.stroke(); ctx.fillStyle = P.muted; ctx.textAlign = 'right'; ctx.fillText(v, 64, Y(v) + 8); }
    ctx.textAlign = 'center'; [0, 5, 10, 15, 20].forEach(n => ctx.fillText(n, X(n), H - 34)); ctx.fillText('training batches', X(10), H - 4);
    ctx.setLineDash([12, 10]); ctx.strokeStyle = P.muted; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(80, Y(5)); ctx.lineTo(X(N), Y(5)); ctx.stroke(); ctx.setLineDash([]); ctx.textAlign = 'left'; ctx.fillStyle = P.muted; ctx.font = `600 24px ${P.sans}`; ctx.fillText('true mean', X(N) + 14, Y(5) + 8);
    const line = (f, col, name) => { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); const e = Math.min(N, k); for (let n = 0; n <= e; n += .1) n ? ctx.lineTo(X(n), Y(f(n))) : ctx.moveTo(X(0), Y(f(0))); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(e), Y(f(e)), 11, 0, 7); ctx.fill(); if (k >= N) { ctx.font = `700 26px ${P.sans}`; name.forEach((s, i) => ctx.fillText(s, X(N) + 18, Y(f(N)) + (name.length > 1 ? 4 : 8) + i * 30)); } };
    line(n => 5 * (1 - .9 ** n), P.green, ['expected', '4.4']); line(() => 0, P.rose, ['TorchTPU']);
  } }));

/* The same 1,500 training steps on both machines, 20 times faster than real life. */
demo('race', ({ ctx, W, H, P }) => ({
  dur: 185 / 20 + .5,
  draw(t) {
    const s = Math.min(185, t * 20), X = 250, L = W - X - 270; ctx.clearRect(0, 0, W, H);
    [['T4 GPU', 185, P.blue, P.blueBg], ['TPU v5e-1', 74, P.green, P.greenBg]].forEach(([name, T, col, bg], i) => {
      const y = 40 + i * 190, u = Math.min(1, s / T), x = X + u * L, done = u >= 1;
      ctx.font = `700 34px ${P.sans}`; ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(name, 10, y + 72); box(ctx, X, y + 20, L + 70, 84, P.gray, P.line, 3, 42); box(ctx, X, y + 20, u * L + 70, 84, bg, null, 0, 42);
      for (let k = 0; k < 3; k++) for (const [dx, dy, w, h] of [[-26 + k * 22, -44, 8, 12], [-26 + k * 22, 32, 8, 12]]) { ctx.fillStyle = col; ctx.fillRect(x + 35 + dx, y + 62 + dy, w, h); }   // a chip with feet
      box(ctx, x + 1, y + 28, 68, 68, '#fff', col, 5, 14); ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(x + 25, y + 55, 5, 0, 7); ctx.arc(x + 47, y + 55, 5, 0, 7); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x + 36, y + 66, done ? 13 : 8, .25, Math.PI - .25); ctx.stroke();
      ctx.font = `750 44px ${P.sans}`; ctx.fillStyle = done ? col : P.muted; ctx.textAlign = 'right'; ctx.fillText((T === 185 ? '~' : '') + Math.round(Math.min(s, T)) + ' s', W - 6, y + 78);
      ctx.font = `600 24px ${P.sans}`; ctx.fillStyle = P.muted; ctx.textAlign = 'left'; ctx.fillText(`step ${Math.round(u * 1500).toLocaleString('en-US')} of 1,500`, X + 20, y + 136);
    });
  } }));
