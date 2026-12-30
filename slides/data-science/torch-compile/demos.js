/* Demos of this deck, drawn on <canvas data-demo="...">. See anim.js for how demo() works. */

/* ---------- small drawing helpers ---------- */
const tools = (ctx, P) => {
  const box = (x, y, w, h, fill, stroke, r = 14, lw = 3) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
  const text = (s, x, y, { size = 26, color = P.ink, align = 'left', weight = 500, font = P.sans } = {}) => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
  const arrow = (x1, y1, x2, y2, color = P.muted, lw = 4) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 14; ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - h * Math.cos(a), y2 - h * Math.sin(a)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x2, y2); for (const s of [-.45, .45]) ctx.lineTo(x2 - h * 1.25 * Math.cos(a + s), y2 - h * 1.25 * Math.sin(a + s)); ctx.fill(); };
  return { box, text, arrow };
};
const ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

/* ---------- y = relu(x * 2 + 1): three kernels, or one ---------- */
demo('kernels', ({ ctx, W, H, P }) => {
  const { box, text, arrow } = tools(ctx, P);
  // one lane: arrays in GPU memory (top row) and kernels (bottom row); every arrow is a trip to memory
  const lane = (y, title, arrays, kernels, t, color, bg) => {
    const n = kernels.length, x0 = 90, step = 300, half = step / 2, hop = .55, ax = i => x0 + i * step, kx = i => x0 + half + i * step;
    text(title, 0, y - 78, { size: 30, weight: 700, color });
    const trips = Math.min(2 * n, Math.floor(t / hop)), u = t / hop - trips;
    kernels.forEach((k, i) => { const on = trips > 2 * i; box(kx(i) - 105, y + 98, 210, 74, on ? bg : '#fff', on ? color : P.line); text(k, kx(i), y + 136, { size: 25, align: 'center', font: P.mono, weight: 700, color: on ? color : P.muted }); });
    arrays.forEach((a, i) => { const on = trips >= 2 * i; box(ax(i) - 62, y - 36, 124, 64, on ? P.amberBg : '#fff', on ? P.amber : P.line); text(a, ax(i), y - 3, { size: 25, align: 'center', font: P.mono, weight: 700, color: on ? P.amber : P.muted }); });
    for (let k = 0; k < 2 * n; k++) {
      const i = k >> 1, rd = k % 2 === 0, a = rd ? [ax(i) + 14, y + 34, kx(i) - 40, y + 92] : [kx(i) + 40, y + 92, ax(i + 1) - 14, y + 34];
      if (k < trips) arrow(...a, rd ? P.blue : P.rose);
      else if (k === trips && u > 0) { const e = ease(u); ctx.fillStyle = rd ? P.blue : P.rose; ctx.beginPath(); ctx.arc(a[0] + (a[2] - a[0]) * e, a[1] + (a[3] - a[1]) * e, 11, 0, 7); ctx.fill(); }
    }
    return trips;
  };
  const count = (y, v, color) => { text(v, 1490, y + 24, { size: 110, weight: 780, color, align: 'center' }); text('trips to memory', 1490, y + 100, { size: 27, color: P.muted, align: 'center' }); };
  return { dur: 5, draw(t) {
    ctx.clearRect(0, 0, W, H);
    count(110, lane(110, 'Eager: one kernel per operation', ['x', 'tmp1', 'tmp2', 'y'], ['x * 2', '+ 1', 'relu'], t, P.muted, P.gray), P.muted);
    ctx.fillStyle = P.line; ctx.fillRect(0, 318, W, 3);
    count(452, lane(452, 'Compiled: one fused kernel', ['x', 'y'], ['relu(x*2+1)'], t, P.green, P.greenBg), P.green);
  } };
});

/* ---------- Dynamo unrolls a Python loop ---------- */
demo('unroll', ({ ctx, W, H, P }) => {
  const { box, text, arrow } = tools(ctx, P);
  const code = ['def f(x, w):', '    h = x @ w', '    for _ in range(2):', '        h = torch.relu(h * 2 + 1)', '    return h.sum()'];
  // [line, graph nodes recorded, what happens]
  const run = [[0, [], 'Dynamo starts reading the function'], [1, ['@'], 'a tensor operation: record it'], [2, [], 'plain Python: just run it, first pass'],
    [3, ['* 2', '+ 1', 'relu'], 'three tensor operations: record them'], [2, [], 'plain Python again, second pass'], [3, ['* 2', '+ 1', 'relu'], 'three more: record them again'],
    [2, [], 'the loop is over; it left no trace'], [4, ['sum'], 'record the last operation'], [-1, [], '8 operations in the graph, and no loop']];
  const T = 1.1, all = run.flatMap(r => r[1]);
  return { dur: run.length * T, draw(t) {
    ctx.clearRect(0, 0, W, H); const k = Math.min(run.length - 1, Math.floor(t / T)), [line, , note] = run[k], u = t / T - k;
    text('Your code', 0, 26, { size: 30, weight: 700 }); text('The graph', 860, 26, { size: 30, weight: 700, color: P.green });
    box(0, 62, 760, 340, '#f7faf9', P.line);
    code.forEach((c, i) => { const y = 108 + i * 62; if (i === line) box(12, y - 29, 736, 58, i === 2 || i === 0 ? P.amberBg : P.greenBg, null, 10); text(c, 32, y, { size: 29, font: P.mono, weight: i === line ? 700 : 400, color: i === line ? P.ink : P.body }); });
    let shown = run.slice(0, k).reduce((s, r) => s + r[1].length, 0) + (run[k][1].length ? Math.min(run[k][1].length, Math.ceil(run[k][1].length * u * 1.6)) : 0);
    all.forEach((op, i) => {   // two rows of four nodes
      const r = i >> 2, c = i % 4, x = 860 + c * 214, y = 96 + r * 190, on = i < shown, col = op === 'relu' ? P.violet : op === '@' || op === 'sum' ? P.blue : P.green, bg = op === 'relu' ? P.violetBg : op === '@' || op === 'sum' ? P.blueBg : P.greenBg;
      if (on) { box(x, y, 158, 92, bg, col); text(op, x + 79, y + 47, { size: 32, weight: 700, font: P.mono, align: 'center', color: col }); }
      else box(x, y, 158, 92, null, P.line);
      if (i + 1 < all.length && i + 1 < shown) { if (c < 3) arrow(x + 164, y + 46, x + 208, y + 46); else { ctx.strokeStyle = P.muted; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 79, y + 98); ctx.lineTo(x + 79, y + 142); ctx.lineTo(939, y + 142); ctx.stroke(); arrow(939, y + 140, 939, y + 184); } }
    });
    const py = line === 2 || line === 0; box(0, 440, W, 84, line < 0 || !py ? P.greenBg : P.amberBg, null, 16); text(note, W / 2, 483, { size: 34, weight: 650, align: 'center', color: line < 0 || !py ? P.green : P.amber });
  } };
});

/* ---------- guards: five calls of scale(x) ---------- */
demo('guards', ({ ctx, W, H, P }) => {
  const { box, text } = tools(ctx, P), T = 1.5;
  // the outcomes are the ones PyTorch 2.16 logged; versions: 0 = [4] float32, 1 = [any] float32, 2 = [any] float64
  const calls = [['randn(4)', 'compile', 0], ['randn(4)', 'reuse', 0], ['randn(8)', 'recompile', 1], ['randn(16)', 'reuse', 1], ['randn(16, float64)', 'recompile', 2]];
  const versions = [['size 4', 'float32'], ['any size', 'float32'], ['any size', 'float64']], bornAt = [0, 2, 4];
  return { dur: calls.length * T, draw(t) {
    ctx.clearRect(0, 0, W, H); const k = Math.min(calls.length, Math.floor(t / T)), u = t / T - k;
    text('Calls to scale(x)', 0, 24, { size: 30, weight: 700 }); text('What happens', 560, 24, { size: 30, weight: 700 }); text('Compiled versions', 1130, 24, { size: 30, weight: 700, color: P.green });
    calls.forEach(([a, what, v], i) => {
      const y = 66 + i * 98, now = i === k, done = i < k || (now && u > .55); if (i > k) return;
      const cost = what !== 'reuse', col = cost ? P.amber : P.green;
      box(0, y, 440, 74, now ? P.blueBg : P.gray, now ? P.blue : P.line); text(a, 24, y + 38, { size: 29, font: P.mono, weight: 700 });
      if (now && u < .55) { const x = 460 + 70 * ease(u / .5); ctx.fillStyle = P.blue; ctx.beginPath(); ctx.arc(x, y + 37, 11, 0, 7); ctx.fill(); }
      if (done) { box(560, y, 420, 74, cost ? P.amberBg : P.greenBg, col); text(what === 'reuse' ? 'guards pass: reuse' : i ? 'guard fails: recompile' : 'first call: compile', 770, y + 38, { size: 29, weight: 700, align: 'center', color: col }); }
    });
    versions.forEach(([s, d], v) => {
      const y = 66 + v * 166, on = bornAt[v] < k || (bornAt[v] === k && u > .55), used = k < calls.length && calls[k][2] === v && u > .55;
      box(1130, y, 566, 134, on ? (used ? P.greenBg : '#fff') : null, on ? P.green : P.line, 18, used ? 6 : 3);
      if (on) { text(`version ${v}`, 1160, y + 44, { size: 31, weight: 700, color: P.green }); text(s, 1160, y + 94, { size: 28, font: P.mono }); text(d, 1430, y + 94, { size: 28, font: P.mono, color: d === 'float64' ? P.violet : P.body }); }
    });
  } };
});

/* ---------- per-sample gradients: 32 real gradients and their average ---------- */
demo('persample', ({ ctx, W, H, P }) => {
  const { text, box, arrow } = tools(ctx, P), g = PER_SAMPLE.w, mean = PER_SAMPLE.mean, cw = 68, ch = 17, x0 = 120, y0 = 60, m = 6;
  const color = v => { const a = Math.min(1, Math.abs(v) / m); const c = v > 0 ? [179, 54, 74] : [29, 95, 174]; return `rgb(${c.map(q => Math.round(255 + (q - 255) * a)).join()})`; };
  return { dur: 5, draw(t) {
    ctx.clearRect(0, 0, W, H); const rows = Math.min(32, Math.floor(t / 3 * 32)), avg = ease((t - 3.4) / 1);
    text('32 examples, 5 weights', x0 + 2.5 * cw, 24, { size: 26, weight: 700, align: 'center' });
    for (let i = 0; i < rows; i++) for (let j = 0; j < 5; j++) { ctx.fillStyle = color(g[i][j]); ctx.fillRect(x0 + j * cw, y0 + i * ch, cw - 3, ch - 2); }
    ctx.strokeStyle = P.line; ctx.lineWidth = 3; ctx.strokeRect(x0 - 6, y0 - 6, 5 * cw + 9, 32 * ch + 10);
    if (rows) text('1', x0 - 24, y0 + 8, { size: 22, align: 'right', color: P.muted }); if (rows > 31) text('32', x0 - 24, y0 + 31 * ch + 8, { size: 22, align: 'right', color: P.muted });
    ctx.globalAlpha = avg; arrow(500, 330, 600, 330); text('mean', 550, 300, { size: 26, align: 'center', color: P.muted });
    text('batch gradient', 730, 270, { size: 26, weight: 700, align: 'center' });
    mean.forEach((v, j) => { ctx.fillStyle = color(v); ctx.fillRect(620 + j * 44, 300, 41, 60); }); ctx.strokeRect(614, 294, 5 * 44 + 9, 72); ctx.globalAlpha = 1;
  } };
});

/* ---------- activation checkpointing: activations kept in memory, 16 layers ---------- */
demo('ckpt', ({ ctx, W, H, P }) => {
  // counting model: a Linear + GELU layer saves 2 activations; forward costs 1 unit of time, backward 2
  const L = 16, { text } = tools(ctx, P), std = [[0, 0]], ck = [[0, 0]]; let t1 = 0, m1 = 0, t2 = 0, m2 = 0;
  for (let i = 0; i < L; i++) { std.push([++t1, m1 += 2]); ck.push([++t2, ++m2]); }
  for (let i = 0; i < L; i++) { std.push([t1 += 2, m1 -= 2]); ck.push([++t2, ++m2]); ck.push([t2 += 2, m2 -= 2]); }
  const x0 = 110, y0 = H - 80, X = v => x0 + v / 66 * (W - x0 - 20), Y = v => y0 - v / 34 * (y0 - 30);
  const line = (pts, T, col, bg) => { ctx.beginPath(); let last = pts[0]; ctx.moveTo(X(0), Y(0)); for (const p of pts) { if (p[0] > T) { const a = (T - last[0]) / (p[0] - last[0]); last = [T, last[1] + (p[1] - last[1]) * a]; ctx.lineTo(X(last[0]), Y(last[1])); break; } ctx.lineTo(X(p[0]), Y(p[1])); last = p; } ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineTo(X(last[0]), Y(0)); ctx.fillStyle = bg; ctx.fill(); };
  return { dur: 6, draw(t) {
    ctx.clearRect(0, 0, W, H); const T = t / 6 * t2;
    for (const v of [0, 8, 16, 24, 32]) { ctx.strokeStyle = P.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, Y(v)); ctx.lineTo(W - 20, Y(v)); ctx.stroke(); text(v, x0 - 16, Y(v), { size: 24, align: 'right', color: P.muted }); }
    line(std, T, P.amber, '#d9820022'); line(ck, T, P.green, '#087d6626');
    text('time in one training step', (x0 + W) / 2, H - 24, { size: 25, align: 'center', color: P.muted });
    if (T > 17) text('keep everything', X(23), Y(28), { size: 28, weight: 700, color: P.amber });
    if (T > 34) text('checkpointed', X(43), Y(14), { size: 28, weight: 700, color: P.green });
  } };
});

/* ---------- FlexAttention: which 128 × 128 blocks are computed ---------- */
demo('flex', ({ ctx, W, H, P }) => {
  const { text } = tools(ctx, P), N = 8, S = 520, c = S / N, B = 128;
  const masks = [['causal', (q, k) => q >= k], ['sliding window of 64', (q, k) => q >= k && q - k < 64]];
  // a block is computed when at least one of its positions is allowed; its shading shows the exact mask
  const used = f => { const u = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { let any = false; for (let a = 0; a < B && !any; a++) for (let b = 0; b < B; b++) if (f(i * B + a, j * B + b)) { any = true; break; } u.push(any); } return u; };
  const blocks = masks.map(m => used(m[1]));
  return { dur: 3.6, draw(t) {
    ctx.clearRect(0, 0, W, H); const shown = Math.floor(t / 3.2 * N * N + .001);
    masks.forEach(([name, f], g) => {
      const x = 90 + g * 850, y = 62, u = blocks[g]; let n = 0;
      text(name, x + S / 2, 24, { size: 30, weight: 700, align: 'center' });
      for (let i = 0; i < N * N; i++) { const r = i >> 3, q = i % 8, bx = x + q * c, by = y + r * c; if (i < shown && u[i]) { ctx.fillStyle = P.greenBg; ctx.fillRect(bx, by, c, c); n++; } else if (i < shown) { ctx.fillStyle = '#f1f4f3'; ctx.fillRect(bx, by, c, c); } }
      const row = Math.min(N, shown / N) * c; ctx.save(); ctx.beginPath(); ctx.rect(x, y, S, row); ctx.clip(); ctx.fillStyle = '#5bb39b'; ctx.beginPath(); // the allowed positions themselves
      const w = 64 / 1024 * S; if (g === 0) { ctx.moveTo(x, y); ctx.lineTo(x + S, y + S); ctx.lineTo(x, y + S); } else { ctx.moveTo(x, y); ctx.lineTo(x + S, y + S); ctx.lineTo(x + S - w, y + S); ctx.lineTo(x, y + w); } ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (let i = 1; i < N; i++) { ctx.beginPath(); ctx.moveTo(x + i * c, y); ctx.lineTo(x + i * c, y + S); ctx.moveTo(x, y + i * c); ctx.lineTo(x + S, y + i * c); ctx.stroke(); }
      ctx.strokeStyle = P.green; ctx.strokeRect(x, y, S, S);
      ctx.save(); ctx.translate(x - 28, y + S / 2); ctx.rotate(-Math.PI / 2); text('query', 0, 0, { size: 24, align: 'center', color: P.muted }); ctx.restore(); text('key', x + S / 2, y + S + 26, { size: 24, align: 'center', color: P.muted });
      text(n, x + S + 105, y + 210, { size: 96, weight: 780, align: 'center', color: P.green }); text('of 64 blocks', x + S + 105, y + 290, { size: 26, align: 'center', color: P.muted }); text('computed', x + S + 105, y + 324, { size: 26, align: 'center', color: P.muted });
    });
  } };
});
