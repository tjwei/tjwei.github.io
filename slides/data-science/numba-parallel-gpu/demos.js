/* ---------- small drawing helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, u) => a + (b - a) * u;
const num = n => Math.round(n).toLocaleString('en-US');
/* the same "random" numbers on every replay */
const dice = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function pen(ctx, P) {
  return {
    box(x, y, w, h, fill, stroke, r = 12, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } },
    text(s, x, y, { size = 28, color = P.ink, align = 'center', weight = 600, mono = false } = {}) { ctx.font = `${weight} ${size}px ${mono ? P.mono : P.sans}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y); },
    line(pts, color, lw = 4, dash = []) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]); },
    dot(x, y, r, color, ring) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); if (ring) { ctx.lineWidth = 4; ctx.strokeStyle = ring; ctx.stroke(); } },
    arrow(x0, y0, x1, y1, color, lw = 5) { const a = Math.atan2(y1 - y0, x1 - x0), L = 18; this.line([[x0, y0], [x1 - L * .8 * Math.cos(a), y1 - L * .8 * Math.sin(a)]], color, lw); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - L * Math.cos(a - .45), y1 - L * Math.sin(a - .45)); ctx.lineTo(x1 - L * Math.cos(a + .45), y1 - L * Math.sin(a + .45)); ctx.fillStyle = color; ctx.fill(); },
  };
}
/* matplotlib's "twilight_shifted" colormap, 48 samples, as in the notebook's colorize() */
const LUT = '2f133734103f3c114c45135d4e18705521825a2c915c389c5d45a65e53ad5f60b3606cb76278bb6684bd6c8fbf749ac17fa4c28baec59ab8c7aac1cbbacad0c9d1d6d6d6dcdfd9e1e1d8deded3d4dacac4d5c0b4d1b4a1cda88fca9b7ec78d70c37f65bf725cba6657b35952ac4d50a3414f9a364f8f2c50822450761e4f67194c5916474b13423f113c3511382f1436'.match(/../g).map(h => parseInt(h, 16));
const color = u => { const v = clamp(u) * 47, k = Math.min(46, v | 0), f = v - k; return [0, 1, 2].map(c => lerp(LUT[3 * k + c], LUT[3 * k + 3 + c], f)); };

/* ---------- the notebook's Mandelbrot loop, one row at a time ---------- */
function mandel(W, H, maxIter) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c2 = cv.getContext('2d'), row1 = c2.createImageData(W, 1), steps = new Float64Array(H);   // steps[row]: turns of the while loop in that row
  let done = 0;
  const row = r => { let sum = 0; const y = -1.2 + 2.4 * r / (H - 1);
    for (let col = 0; col < W; col++) { const x = -2.2 + 3 * col / (W - 1); let a = 0, b = 0, n = 0; while (n < maxIter && a * a + b * b <= 4) { const t = a * a - b * b + x; b = 2 * a * b + y; a = t; n++; } sum += n; const q = color(Math.log1p(n) / Math.log1p(maxIter)); row1.data.set([q[0], q[1], q[2], 255], 4 * col); }
    steps[r] = sum; c2.putImageData(row1, 0, r); };
  return { cv, steps, upTo(r) { while (done < Math.min(r, H)) row(done++); } };
}

/* ---------- prange: every thread gets an equal share of the rows, but not of the work ---------- */
demo('prange', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), NT = 8, R = 240, C = 300, s = 640 / R, share = R / NT, m = mandel(C, R, 500); m.upTo(R);
  const cols = [P.green, P.blue, P.amber, P.violet, P.rose, P.green, P.blue, P.amber];
  const work = Array.from({ length: NT }, (_, k) => m.steps.slice(k * share, (k + 1) * share).reduce((a, b) => a + b, 0)), all = work.reduce((a, b) => a + b, 0), most = Math.max(...work);
  const X = C * s + 190, L = W - X - 10;
  return { dur: 8, draw(t) {
    ctx.clearRect(0, 0, W, H); const u = clamp((t - .4) / 7) * most;   // steps every thread has done by now
    g.box(0, 30, C * s, 640, P.gray, null, 0);
    g.text('thread', X - 40, 14, { size: 24, align: 'right', color: P.muted }); g.text('steps computed so far', X, 14, { size: 24, align: 'left', color: P.muted });
    for (let k = 0; k < NT; k++) {
      let left = u, r = 0; while (r < share && left >= m.steps[k * share + r]) left -= m.steps[k * share + r++];
      const y = 30 + k * 80, busy = u < work[k];
      if (r) ctx.drawImage(m.cv, 0, k * share, C, r, 0, y, C * s, r * s);
      if (busy) g.line([[0, y + r * s], [C * s, y + r * s]], cols[k], 5);
      g.line([[C * s + 12, y + 4], [C * s + 12, y + 76]], cols[k], 10);
      g.dot(C * s + 62, y + 40, 24, busy ? cols[k] : '#cfdcd6'); g.text(k, C * s + 62, y + 42, { size: 28, color: '#fff', weight: 750 });
      const w = Math.min(u, work[k]) / most * L; g.box(X, y + 16, L, 48, P.gray, null, 8); if (w > 3) g.box(X, y + 16, w, 48, cols[k], null, 8);
      if (!busy) g.text('done', Math.min(X + w + 16, X + L - 70), y + 42, { size: 24, align: 'left', color: w > L - 90 ? '#fff' : P.muted });
    }
    g.text(`one thread: ${num(all / 1e4) / 100} million steps in a row`, 0, 706, { size: 26, align: 'left', color: P.muted }); g.text(`slowest of 8 threads: ${(most / 1e6).toFixed(2)} million`, X, 706, { size: 26, align: 'left', weight: 700 });
  } };
});

/* ---------- race condition: two threads, one counter ---------- */
demo('race', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), acts = [[0, 'read'], [1, 'read'], [0, 'add 1'], [1, 'add 1'], [0, 'write'], [1, 'write']], names = ['read h[7]', 'add 1', 'write h[7]'];
  const cx = [230, W - 230], col = [P.blue, P.violet], bg = [P.blueBg, P.violetBg];
  return { dur: 9, draw(t) {
    ctx.clearRect(0, 0, W, H); const at = (t - .6) / 1.3, n = clamp(Math.floor(at + .45), 0, 6), local = [null, null]; let mem = 41;
    for (let k = 0; k < n; k++) { const [w, a] = acts[k]; if (a === 'read') local[w] = mem; else if (a === 'add 1') local[w]++; else mem = local[w]; }
    g.text('shared memory', W / 2, 40, { size: 28, color: P.muted }); g.box(W / 2 - 130, 70, 260, 170, P.amberBg, P.amber, 18, 5); g.text('h[7]', W / 2, 108, { size: 30, mono: true, color: P.amber }); g.text(mem, W / 2, 180, { size: 80, weight: 800 });
    [0, 1].forEach(w => {
      g.text('thread ' + 'AB'[w], cx[w], 40, { size: 32, color: col[w], weight: 750 }); g.box(cx[w] - 120, 70, 240, 170, bg[w], col[w], 18, 4);
      g.text('my copy', cx[w], 108, { size: 26, color: P.muted }); g.text(local[w] ?? '–', cx[w], 180, { size: 72, weight: 780, color: local[w] == null ? P.muted : P.ink });
      names.forEach((s, q) => { const k = 2 * q + w, now = at >= k && at < k + 1 && t < 8.4, past = k < n; g.box(cx[w] - 160, 290 + q * 76, 320, 62, now ? col[w] : past ? bg[w] : '#fff', col[w], 12, now ? 0 : 2); g.text(s, cx[w], 322 + q * 76, { size: 28, mono: true, color: now ? '#fff' : past ? col[w] : P.muted }); g.text(k + 1, cx[w] + (w ? -190 : 190), 322 + q * 76, { size: 26, color: P.muted }); });
      const k = Math.floor(at), f = ease((at - k) * 1.6);
      if (k >= 0 && k < 6 && acts[k][0] === w && acts[k][1] !== 'add 1' && t < 8.4) { const a = cx[w] + (w ? -120 : 120), b = W / 2 + (w ? 130 : -130), rd = acts[k][1] === 'read', x = rd ? lerp(b, a, f) : lerp(a, b, f); g.line([[a, 155], [b, 155]], P.line, 4, [10, 10]); g.dot(x, 155, 34, rd ? P.amber : col[w]); g.text(rd ? 41 : 42, x, 157, { size: 30, color: '#fff', weight: 750 }); }
    });
    if (n === 6) { g.text('two updates,', W / 2, 330, { size: 34, weight: 700 }); g.text('one of them lost', W / 2, 378, { size: 34, weight: 700, color: P.rose }); g.text('42 instead of 43', W / 2, 450, { size: 34, mono: true, color: P.rose, weight: 700 }); }
    else g.text('time order 1 to 6', W / 2, 390, { size: 28, color: P.muted });
  } };
});

/* ---------- Game of Life and HighLife: the real rule, running in the page ---------- */
const lifeStep = (grid, H, W, born) => { const out = new Uint8Array(H * W); for (let i = 0; i < H; i++) { const u = (i + H - 1) % H * W, m = i * W, d = (i + 1) % H * W; for (let j = 0; j < W; j++) { const l = (j + W - 1) % W, r = (j + 1) % W, n = grid[u + l] + grid[u + j] + grid[u + r] + grid[m + l] + grid[m + r] + grid[d + l] + grid[d + j] + grid[d + r]; out[m + j] = grid[m + j] ? +(n === 2 || n === 3) : +born.includes(n); } } return out; };
const lifeDemo = (name, H, W, gens, born, start, rate, still = gens) => demo(name, ({ ctx, W: cw, P }) => {
  let grid, n; const g = pen(ctx, P), s = cw / W, all = H * s, reset = () => { grid = start(); n = 0; };
  const paint = () => { ctx.clearRect(0, 0, cw, all + 60); g.box(1, 1, cw - 2, all - 2, '#fff', P.line, 0, 2); ctx.fillStyle = P.green; for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) if (grid[i * W + j]) ctx.fillRect(j * s, i * s, s - .6, s - .6); g.text(`generation ${n}`, 0, all + 32, { size: 28, align: 'left', weight: 700 }); g.text(`${num(grid.reduce((a, b) => a + b, 0))} cells alive`, cw, all + 32, { size: 28, align: 'right', color: P.muted }); };
  const upTo = k => { while (n < k) { grid = lifeStep(grid, H, W, born); n++; } };
  return { dur: gens / rate + 1, loop: 3, reset, draw(t) { upTo(Math.min(gens, Math.max(0, Math.floor((t - .8) * rate)))); paint(); }, final() { reset(); upTo(still); paint(); } };
});
lifeDemo('life', 120, 160, 150, [3], () => { const r = dice(1); return Uint8Array.from({ length: 120 * 160 }, () => +(r() < .3)); }, 12);
lifeDemo('highlife', 128, 128, 200, [3, 6], () => { const a = new Uint8Array(128 * 128); ['00111', '01001', '10001', '10010', '11100'].forEach((row, i) => [...row].forEach((v, j) => { a[(60 + i) * 128 + 60 + j] = +v; })); return a; }, 14, 180);   // on paper: generation 180, with its row of copies

/* ---------- the CUDA grid: 75 x 60 blocks of 16 x 16 threads ---------- */
demo('grid', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), BX = 75, BY = 60, b = 10, y0 = 50, pic = mandel(600, 480, 500); pic.upTo(480);
  const r = dice(4), order = Array.from({ length: BX * BY }, (_, k) => k); for (let k = order.length - 1; k > 0; k--) { const j = r() * (k + 1) | 0; [order[k], order[j]] = [order[j], order[k]]; }
  const bx = 59, by = 15, X = 750 + 230, S = 35, stepsOf = (row, col) => { const cr = -2.2 + 3 * col / 1199, ci = -1.2 + 2.4 * row / 959; let a = 0, q = 0, n = 0; while (n < 500 && a * a + q * q <= 4) { const t = a * a - q * q + cr; q = 2 * a * q + ci; a = t; n++; } return n; };
  const cell = Array.from({ length: 256 }, (_, k) => stepsOf(by * 16 + (k >> 4), bx * 16 + (k & 15))), top = Math.log1p(500);
  return { dur: 8, draw(t) {
    ctx.clearRect(0, 0, W, H); const done = Math.floor(BX * BY * clamp((t - .5) / 6.5)), n = Math.exp(top * clamp((t - .5) / 6.5)) - 1;
    g.text('grid: 75 × 60 blocks', 0, 20, { size: 28, align: 'left', weight: 700 }); g.box(0, y0, BX * b, BY * b, P.gray, null, 0);
    if (done === BX * BY) ctx.drawImage(pic.cv, 0, y0, BX * b, BY * b);
    else for (let k = 0; k < done; k++) { const x = order[k] % BX, y = order[k] / BX | 0; ctx.drawImage(pic.cv, x * 8, y * 8, 8, 8, x * b, y0 + y * b, b, b); }
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = 0; x <= BX; x++) { ctx.moveTo(x * b, y0); ctx.lineTo(x * b, y0 + BY * b); } for (let y = 0; y <= BY; y++) { ctx.moveTo(0, y0 + y * b); ctx.lineTo(BX * b, y0 + y * b); } ctx.stroke();
    const px = bx * b, py = y0 + by * b; g.line([[px + b, py], [X, y0]], P.amber, 3); g.line([[px + b, py + b], [X, y0 + 16 * S]], P.amber, 3); g.box(px - 2, py - 2, b + 4, b + 4, null, P.amber, 0, 4);
    g.text('one block: 16 × 16 threads', X, 20, { size: 28, align: 'left', weight: 700 }); let busy = 0;
    cell.forEach((m, k) => { const x = X + (k & 15) * S, y = y0 + (k >> 4) * S, fin = m <= n + .5; if (!fin) busy++; const c = color(Math.log1p(m) / top); g.box(x + 1, y + 1, S - 2, S - 2, fin ? `rgb(${c.map(Math.round)})` : P.amberBg, fin ? null : '#e9cf98', 3, 1.5); });
    g.box(X, y0, 16 * S, 16 * S, null, P.amber, 0, 4);
    g.text(busy ? `step ${num(n)}: ${busy} threads still running` : 'step 500: all 256 threads finished', X, y0 + 16 * S + 32, { size: 28, align: 'left', color: busy ? P.amber : P.green, weight: 700 });
  } };
});
