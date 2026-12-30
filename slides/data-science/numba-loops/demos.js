/* The demos of this deck. Everything on screen is computed here: the overflow, the circles, the fractal, the random walks,
   the edit-distance table and the spins. */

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

/* ---------- one turn of a Python loop, against machine code. 47 ns and 0.62 ns per turn were measured ---------- */
demo('overhead', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), PY = 47, NB = .62, turns = Math.floor(PY / NB);
  const jobs = [['type', 'of i?'], ['find the', 'right *'], ['multiply', ''], ['new', 'object'], ['find the', 'right +='], ['add', ''], ['new', 'object']], bw = 178, gap = 22;
  return { dur: 8, draw(t) {
    ctx.clearRect(0, 0, W, H); const u = clamp((t - .4) / 7), k = Math.min(6.999, u * 7);
    g.text('Python interpreter, one turn', 4, 30, { size: 30, align: 'left', color: P.amber, weight: 700 });
    jobs.forEach(([a, b], j) => { const x = 4 + j * (bw + gap), math = j === 2 || j === 5, on = u > 0 && u < 1 && (k | 0) === j, past = u * 7 >= j + 1;
      g.box(x, 66, bw, 118, on ? P.amber : math ? P.greenBg : past ? P.amberBg : P.gray, math ? P.green : P.amber);
      const c = on ? '#fff' : math ? P.green : P.ink; if (b) { g.text(a, x + bw / 2, 106, { size: 28, color: c }); g.text(b, x + bw / 2, 143, { size: 28, color: c }); } else g.text(a, x + bw / 2, 125, { size: 28, color: c }); });
    g.box(4, 200, 7 * bw + 6 * gap, 12, P.line, null, 6); g.box(4, 200, Math.max(12, (7 * bw + 6 * gap) * u), 12, P.amber, null, 6);
    g.text('Compiled loop, in the same time', 4, 286, { size: 30, align: 'left', color: P.green, weight: 700 });
    const n = Math.floor(turns * u);
    for (let j = 0; j < turns; j++) { const x = 4 + (j % 38) * 26.5, y = 320 + (j / 38 | 0) * 52; g.box(x, y, 20, 42, j < n ? P.green : P.greenBg, null, 5); }
    g.text(String(n), 1120, 366, { size: 84, color: P.green, weight: 780, align: 'left' }); g.text('turns', 1240, 378, { size: 32, color: P.muted, align: 'left' });
  } };
});

/* ---------- int64 wraps around: the exact sum of squares, modulo 2^64 ---------- */
demo('wrap', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), N = 1e7, M = 2 ** 63, x0 = 150, y0 = H / 2 - 20, sx = (W - x0 - 30) / N, sy = (H / 2 - 70) / M;
  const exact = n => { n = BigInt(n); return (n - 1n) * n * (2n * n - 1n) / 6n; }, wrapped = n => Number(BigInt.asIntN(64, exact(n)));
  const S = 4000, v = Array.from({ length: S + 1 }, (_, k) => wrapped(Math.round(N * k / S)));
  let lo = 1, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; exact(m) > BigInt('9223372036854775807') ? hi = m : lo = m; }
  return { dur: 7, draw(t) {
    ctx.clearRect(0, 0, W, H); const k1 = Math.round(S * ease((t - .3) / 6));
    g.box(x0, y0 - M * sy, W - x0 - 30, 2 * M * sy, P.gray, P.line, 0, 2);
    // 2 to the 63 with a drawn exponent: the font has no superscript 6
    g.text('− 1', x0 - 14, y0 - M * sy, { size: 26, align: 'right', color: P.muted }); g.text('63', x0 - 54, y0 - M * sy - 10, { size: 18, align: 'right', color: P.muted }); g.text('2', x0 - 76, y0 - M * sy, { size: 26, align: 'right', color: P.muted }); g.text('0', x0 - 14, y0, { size: 26, align: 'right', color: P.muted }); g.text('63', x0 - 14, y0 + M * sy - 10, { size: 18, align: 'right', color: P.muted }); g.text('−2', x0 - 36, y0 + M * sy, { size: 26, align: 'right', color: P.muted });
    g.line([[x0, y0], [W - 30, y0]], P.line, 3);
    [0, 5, 10].forEach(m => g.text(m + (m ? ' million' : ''), x0 + m * 1e6 * sx, y0 + M * sy + 34, { size: 26, color: P.muted, align: m === 10 ? 'right' : m ? 'center' : 'left' }));
    let wraps = 0, part = [[x0, y0]]; const h = P.rose;
    for (let k = 1; k <= k1; k++) { if (v[k] < v[k - 1]) { g.line(part, wraps ? h : P.green, 4); part = []; wraps++; } part.push([x0 + N * k / S * sx, y0 - v[k] * sy]); }
    if (part.length > 1) g.line(part, wraps ? h : P.green, 4);
    if (wraps) { const x = x0 + lo * sx; g.line([[x, y0 - M * sy - 22], [x, y0 + M * sy]], P.amber, 3, [8, 8]); g.text('first overflow', x - 14, y0 + M * sy - 66, { size: 26, color: P.amber, align: 'right' }); g.text(`i = ${num(lo)}`, x - 14, y0 + M * sy - 30, { size: 26, color: P.amber, align: 'right' }); }
    g.text(`wrapped ${wraps} times`, W - 30, y0 - M * sy - 26, { size: 28, color: P.rose, align: 'right', weight: 700 });
  } };
});

/* ---------- one circle on a 60 × 40 canvas: test every pixel, or only the bounding box ---------- */
demo('paint', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), w = 60, h = 40, s = 12, cx = 34, cy = 17, r = 8, all = w * h, side = 2 * r + 1, boxN = side * side;
  const panel = (X, n, visit, title, c, done) => {
    g.text(title, X, 26, { size: 30, align: 'left', weight: 700 }); g.box(X - 2, 58, w * s + 4, h * s + 4, '#fff', P.line, 4);
    for (let k = 0; k < n; k++) { const [x, y] = visit(k), inside = (x - cx) ** 2 + (y - cy) ** 2 < r * r; ctx.fillStyle = inside ? '#e08a2c' : done ? '#cfe0f5' : c; ctx.fillRect(X + x * s + 1, 60 + y * s + 1, s - 2, s - 2); }
    g.text(num(n), X, 60 + h * s + 48, { size: 48, align: 'left', weight: 780, color: P.blue }); g.text('pixels tested', X + (n > 999 ? 158 : 108), 60 + h * s + 52, { size: 28, align: 'left', color: P.muted });
  };
  return { dur: 7.5, draw(t) {
    ctx.clearRect(0, 0, W, H); const n = Math.floor(all * clamp((t - .3) / 6.6));
    panel(4, n, k => [k % w, k / w | 0], 'Whole mask', '#cfe0f5');
    const X = 4 + w * s + 110; panel(X, Math.min(n, boxN), k => [cx - r + k % side, cy - r + (k / side | 0)], 'Bounding box only', '#cfe0f5');
    g.box(X + (cx - r) * s, 60 + (cy - r) * s, side * s, side * s, null, P.blue, 2, 3);
  } };
});

/* ---------- Mandelbrot, row by row, 600 × 480 and at most 200 steps, as in the notebook ---------- */
const SET = mandel(600, 480, 200);
demo('mandel', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), pw = 900, ph = 720;
  return { dur: 8, draw(t) {
    ctx.clearRect(0, 0, W, H); const r = Math.floor(480 * clamp((t - .2) / 7.4)); SET.upTo(r);
    g.box(0, 0, pw, ph, P.gray, null, 0); if (r) ctx.drawImage(SET.cv, 0, 0, 600, r, 0, 0, pw, ph * r / 480);
    if (r && r < 480) g.line([[0, ph * r / 480], [pw, ph * r / 480]], '#e08a2c', 4);
    let s = 0; for (let k = 0; k < r; k++) s += SET.steps[k];
    const X = pw + 60, L = W - X - 10, full = 600 * 480 * 200;
    g.text(`row ${r} of 480`, X, 40, { size: 32, align: 'left', weight: 700 });
    g.text('steps with early exit', X, 180, { size: 28, align: 'left', color: P.muted }); g.box(X, 206, L, 44, P.greenBg, null, 8); g.box(X, 206, Math.max(8, L * s / full), 44, P.green, null, 8); g.text(num(s), X, 290, { size: 44, align: 'left', color: P.green, weight: 780 });
    g.text('200 steps for every pixel', X, 400, { size: 28, align: 'left', color: P.muted }); g.box(X, 426, L, 44, P.amberBg, null, 8); g.box(X, 426, Math.max(8, L * r / 480), 44, '#e08a2c', null, 8); g.text(num(r * 600 * 200), X, 510, { size: 44, align: 'left', color: P.amber, weight: 780 });
  } };
});

/* ---------- follow one point: move the mouse to choose c ---------- */
demo('orbit', ({ el, ctx, W, H, P }) => {
  const g = pen(ctx, P), px = x => (x + 2.2) / 3 * W, py = y => (y + 1.2) / 2.4 * H;
  const list = [[-.12, .74], [.28, .52], [-.75, .12], [.42, .36]]; let mine = null;
  const orbit = ([x, y]) => { const p = [[0, 0]]; let a = 0, b = 0; while (p.length <= 200 && a * a + b * b <= 4) { [a, b] = [a * a - b * b + x, 2 * a * b + y]; p.push([a, b]); } return p; };
  const paint = (c, upto) => {
    SET.upTo(480); ctx.clearRect(0, 0, W, H); ctx.globalAlpha = .42; ctx.drawImage(SET.cv, 0, 0, W, H); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(px(0), py(0), px(2) - px(0), 0, 7); ctx.strokeStyle = P.muted; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.stroke(); ctx.setLineDash([]);
    const o = orbit(c), n = Math.min(upto, o.length - 1), esc = o.length <= 200 || o.at(-1)[0] ** 2 + o.at(-1)[1] ** 2 > 4;
    g.line(o.slice(0, n + 1).map(([a, b]) => [px(a), py(b)]), P.blue, 3); o.slice(0, n + 1).forEach(([a, b]) => g.dot(px(a), py(b), 6, P.blue));
    g.dot(px(c[0]), py(c[1]), 13, '#e08a2c', '#fff');
    g.box(18, 18, 470, 104, '#fffffff0', P.line, 14, 2); g.text(`c = ${c[0].toFixed(2)} ${c[1] < 0 ? '−' : '+'} ${Math.abs(c[1]).toFixed(2)}i`, 40, 50, { size: 30, align: 'left', mono: true, color: P.amber, weight: 700 });
    g.text(n < o.length - 1 ? `step ${n}` : esc ? `escapes after ${o.length - 1} steps` : 'still inside after 200 steps', 40, 92, { size: 28, align: 'left', color: esc ? P.rose : P.green, weight: 700 });
  };
  el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); mine = [-2.2 + 3 * (e.clientX - b.left) / b.width, -1.2 + 2.4 * (e.clientY - b.top) / b.height]; paint(mine, 999); });
  el.addEventListener('pointerleave', () => { mine = null; });
  return { dur: 14, draw(t) { if (mine) return; const k = Math.min(3, t / 3.5 | 0), u = t - 3.5 * k; paint(list[k], Math.floor(200 * (u / 3) ** 2) + Math.floor(u * 4)); }, final() { paint(list[2], 999); } };
});

/* ---------- gambler's ruin: 20 games with a fair coin, 20 with p = 0.49 ---------- */
demo('ruin', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), MAX = 9000, pw = 690, y0 = 470, y1 = 90;
  const games = p => { const rnd = dice(p === .5 ? 11 : 5); return Array.from({ length: 20 }, () => { const m = [50]; let v = 50; while (v > 0 && v < 100) { v += rnd() < p ? 1 : -1; m.push(v); } return m; }); };
  const A = games(.5), B = games(.49), Y = m => lerp(y0, y1, m / 100);
  const panel = (X, set, title, c, n) => {
    g.text(title, X, 26, { size: 32, align: 'left', weight: 700, color: c });
    g.line([[X, y1], [X + pw, y1]], P.green, 4); g.line([[X, y0], [X + pw, y0]], P.rose, 4);
    let win = 0, lose = 0;
    set.forEach(m => { const e = Math.min(n, m.length - 1), st = Math.max(1, m.length / 700 | 0), pts = []; for (let k = 0; k <= e; k += st) pts.push([X + pw * k / MAX, Y(m[k])]); pts.push([X + pw * e / MAX, Y(m[e])]); ctx.globalAlpha = .5; g.line(pts, c, 2); ctx.globalAlpha = 1; if (e === m.length - 1) { m[e] ? win++ : lose++; g.dot(X + pw * e / MAX, Y(m[e]), 8, m[e] ? P.green : P.rose); } });
    g.text('$100: goal', X + pw, y1 - 24, { size: 26, align: 'right', color: P.green }); g.text('$0: ruined', X + pw, y0 + 30, { size: 26, align: 'right', color: P.rose });
    g.text(`${win} reached the goal, ${lose} ruined`, X, y0 + 78, { size: 30, align: 'left', weight: 700 });
  };
  const last = Math.max(...A.concat(B).map(m => m.length));
  return { dur: 8, draw(t) { ctx.clearRect(0, 0, W, H); const n = Math.floor(last * clamp((t - .3) / 7) ** 1.5); panel(4, A, 'Fair coin, p = 0.50', P.blue, n); panel(W - pw - 4, B, 'Casino, p = 0.49', P.violet, n); } };
});

/* ---------- edit distance: fill the table row by row ---------- */
demo('edit', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), a = 'kitten', b = 'sitting', s = 80, X = 84, Y = 84, D = [];
  for (let i = 0; i <= 6; i++) { D.push([]); for (let j = 0; j <= 7; j++) D[i].push(!i ? j : !j ? i : Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] !== b[j - 1]))); }
  return { dur: 11, draw(t) {
    ctx.clearRect(0, 0, W, H); const n = t < .8 ? 0 : Math.min(42, 1 + Math.floor((t - .8) / .235)), busy = t < 10.7 && n > 0, ci = ((n - 1) / 7 | 0) + 1, cj = (n - 1) % 7 + 1;
    [...b].forEach((c, j) => g.text(c, X + (j + 1.5) * s, 42, { size: 36, mono: true, weight: 700, color: P.blue })); [...a].forEach((c, i) => g.text(c, 42, Y + (i + 1.5) * s, { size: 36, mono: true, weight: 700, color: P.green }));
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 7; j++) {
      const known = !i || !j || (i - 1) * 7 + j <= n, cur = busy && i === ci && j === cj, par = busy && (i === ci || i === ci - 1) && (j === cj || j === cj - 1) && !cur, end = !busy && n === 42 && i === 6 && j === 7;
      g.box(X + j * s + 3, Y + i * s + 3, s - 6, s - 6, cur || end ? P.green : par ? P.amberBg : !i || !j ? P.gray : known ? P.greenBg : '#fff', cur || end ? P.green : par ? P.amber : P.line, 8, par ? 4 : 2);
      if (known) g.text(D[i][j], X + (j + .5) * s, Y + (i + .5) * s + 2, { size: 34, mono: true, weight: 700, color: cur || end ? '#fff' : P.ink });
    }
  } };
});

/* ---------- the Ising model, live: the Metropolis loop of the notebook on three 200 × 200 grids ---------- */
demo('ising', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), L = 200, S = 460, gap = (W - 3 * S) / 2, Ts = [1.5, 2.27, 3.5], notes = ['cold: big domains', 'critical', 'hot: random'];
  const cvs = Ts.map(() => { const c = document.createElement('canvas'); c.width = c.height = L; return c; }), img = ctx.createImageData(L, L), px = new Uint32Array(img.data.buffer);
  let spin, rnd, sweeps, stills = Ts.map((_, k) => { const im = new Image(); im.onload = () => { if (finished) d.final(); }; im.src = `img/ising${k}.png`; return im; }), finished = false;
  const sweep = (s, T) => { const e4 = Math.exp(-4 / T), e8 = Math.exp(-8 / T); for (let k = 0; k < L * L; k++) { const i = rnd() * L | 0, j = rnd() * L | 0, n = s[(i + 1) % L * L + j] + s[(i + L - 1) % L * L + j] + s[i * L + (j + 1) % L] + s[i * L + (j + L - 1) % L], dE = 2 * s[i * L + j] * n; if (dE <= 0 || rnd() < (dE === 4 ? e4 : e8)) s[i * L + j] *= -1; } };
  const frame = (src, n) => { ctx.clearRect(0, 0, W, H); ctx.imageSmoothingEnabled = false; Ts.forEach((T, k) => { const x = k * (S + gap); if (src[k].complete !== false) ctx.drawImage(src[k], x, 0, S, S); g.box(x, 0, S, S, null, P.muted, 0, 2); g.text(`T = ${T}`, x, S + 40, { size: 32, align: 'left', weight: 700 }); g.text(notes[k], x + S, S + 40, { size: 28, align: 'right', color: P.muted }); }); g.text(`${n} sweeps, ${num(n * L * L)} updates per grid`, W / 2, S + 100, { size: 30, color: P.green, weight: 700 }); };
  const d = { dur: 12, reset() { finished = false; rnd = dice(3); sweeps = 0; spin = Ts.map(() => Int8Array.from({ length: L * L }, () => rnd() < .5 ? 1 : -1)); },
    draw(t) { if (t >= 12 && sweeps < 290) return d.final();   // a slow computer: show the finished pictures
      const goal = Math.floor(300 * clamp((t - .6) / 11) ** 1.6), t0 = performance.now(); while (sweeps < goal && performance.now() - t0 < 25) { spin.forEach((s, k) => sweep(s, Ts[k])); sweeps++; }
      spin.forEach((s, k) => { for (let q = 0; q < L * L; q++) px[q] = s[q] > 0 ? 0xfff0f0f0 : 0xff141414; cvs[k].getContext('2d').putImageData(img, 0, 0); }); frame(cvs, sweeps); },
    final() { finished = true; frame(stills, 300); } };
  return d;
});
