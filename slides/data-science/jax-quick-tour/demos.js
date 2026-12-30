/* The demos of this deck. Everything on screen is computed here; numbers quoted from the notebook say so on the slide. */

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
    /* draw f() with opacity a */
    fade(a, f) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); },
    /* the tracer: a round label with two eyes */
    tracer(x, y, label, w = 210) { this.box(x - w / 2, y - 34, w, 68, P.blueBg, P.blue, 34, 5); this.text(label, x, y + 3, { size: 28, color: P.blue, mono: true, weight: 700 }); [-22, 22].forEach(d => { this.dot(x + d, y - 38, 13, '#fff', P.blue); this.dot(x + d + 3, y - 37, 5, P.ink); }); },
  };
}

/* ---------- a tracer walks through g and writes the jaxpr ---------- */
demo('tracer', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), cx = 40, y = [130, 210, 290, 370];      // code lines on the left
  const code = ['def g(x):', '    print("tracing!")', '    y = x * 2.0', '    return y + 1.0'];
  const jx = 900, jy = [130, 210, 290, 370];
  const paper = [['lambda ; a:f32[3]. let', .9], ['  b:f32[3] = mul a 2.0:f32[]', 3.7], ['  c:f32[3] = add b 1.0:f32[]', 5.2], ['in (c,)', 6.1]];
  return { dur: 7.6, draw(t) {
    ctx.clearRect(0, 0, W, H);
    // which line the tracer is on
    const at = t < 1.4 ? 0 : t < 2.6 ? 1 : t < 4.2 ? 2 : 3, from = Math.max(0, at - 1), t0 = [0, 1.4, 2.6, 4.2][at];
    const ly = at ? lerp(y[from], y[at], ease((t - t0) / .5)) : y[0], done = t > 6;
    g.text('your Python function', cx + 20, 60, { size: 30, color: P.muted, align: 'left' });
    g.box(cx, 90, 760, 330, P.gray, P.line, 18);
    if (!done) g.box(cx + 10, ly - 36, 740, 72, P.greenBg, null, 12);
    code.forEach((s, k) => g.text(s, cx + 30, y[k], { size: 33, mono: true, align: 'left', weight: 500 }));
    const name = t < 3.2 ? 'a:f32[3]' : t < 4.9 ? 'b:f32[3]' : 'c:f32[3]';
    if (!done) g.tracer(cx + 620, ly, name, 200);
    // what print does
    g.fade((t - 1.9) / .3, () => { g.text('prints now, once', cx + 30, 470, { size: 30, color: P.amber, align: 'left', weight: 700 }); g.text('a side effect: nothing to record', cx + 300, 470, { size: 28, color: P.muted, align: 'left', weight: 500 }); });
    // the recording
    g.text('the recording: a jaxpr', jx + 20, 60, { size: 30, color: P.green, align: 'left', weight: 700 });
    g.box(jx, 90, 756, 330, '#fff', P.green, 18, 5);
    paper.forEach(([s, at], k) => { const n = Math.floor(clamp((t - at) / .7) * s.length); g.text(s.slice(0, n), jx + 30, jy[k], { size: 33, mono: true, align: 'left', weight: k === 1 || k === 2 ? 700 : 500, color: k === 1 || k === 2 ? P.green : P.ink }); });
    // a written operation flies to the paper
    [[3.3, 2, 'mul'], [4.8, 3, 'add']].forEach(([s, k, op]) => { const u = (t - s) / .5; if (u > 0 && u < 1) g.box(lerp(cx + 720, jx + 30, ease(u)) - 45, lerp(y[k], jy[k - 1], ease(u)) - 26, 90, 52, P.greenBg, P.green, 26), g.text(op, lerp(cx + 720, jx + 30, ease(u)), lerp(y[k], jy[k - 1], ease(u)), { size: 26, color: P.green, mono: true, weight: 700 }); });
    g.fade((t - 6.4) / .6, () => { g.text('Only this is compiled: no print, no Python', jx + 378, 470, { size: 30, color: P.green, weight: 700 }); });
    g.fade((t - 7) / .5, () => { g.text('shape and dtype are known, the numbers are not', jx + 378, 520, { size: 28, color: P.muted, weight: 500 }); });
  } };
});

/* ---------- one compiled version per shape and dtype ---------- */
demo('retrace', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P);
  const calls = [['g(arange(3.0))', 'float32[3]', '[1. 3. 5.]'], ['g(arange(3.0) + 10)', 'float32[3]', '[21. 23. 25.]'], ['g(arange(5.0))', 'float32[5]', '[1. 3. 5. 7. 9.]'], ['g(arange(3))', 'int32[3]', '[1 3 5]']];
  const start = [.2, 2.6, 4.4, 6.8], x = [20, 520, 930, 1330];
  return { dur: 9, draw(t) {
    ctx.clearRect(0, 0, W, H);
    ['the call', 'compiled versions', 'what happens', 'result'].forEach((s, k) => g.text(s, x[k], 30, { size: 28, color: P.muted, align: 'left' }));
    g.line([[0, 62], [W, 62]], P.line, 3);
    const cache = {};
    calls.forEach(([c, sig, res], k) => {
      const u = t - start[k], y = 130 + k * 124; if (u < 0) return;
      const fresh = !(sig in cache); if (fresh) cache[sig] = y;
      if (k) g.line([[0, y - 62], [W, y - 62]], P.line, 2);
      g.fade(u / .3, () => g.text(c, x[0], y, { size: 31, mono: true, align: 'left', weight: 600 }));
      const col = fresh ? P.amber : P.green, bg = fresh ? P.amberBg : P.greenBg;
      g.fade((u - .4) / .3, () => {
        if (fresh) { g.box(x[1], y - 38, 270, 76, P.blueBg, P.blue, 14, 4); g.text(sig, x[1] + 135, y + 1, { size: 29, color: P.blue, mono: true, weight: 700 }); }
        else { const yy = cache[sig] + 44; g.arrow(x[1] + 135, y, x[1] + 135, yy, P.green, 6); g.text('found', x[1] + 160, y - 14, { size: 28, color: P.green, align: 'left', weight: 700 }); }
      });
      g.fade((u - .9) / .3, () => { g.box(x[2], y - 32, 330, 64, bg, col, 32); g.text(fresh ? 'trace + compile' : 'just run', x[2] + 165, y + 1, { size: 29, color: col, weight: 700 }); });
      g.fade((u - 1.4) / .3, () => g.text(res, x[3], y, { size: 29, mono: true, align: 'left', weight: 600 }));
    });
  } };
});

/* ---------- a Python loop is recorded N times, fori_loop once ---------- */
demo('unroll', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), Ns = [3, 10, 100];
  return { dur: 8.4, draw(t) {
    ctx.clearRect(0, 0, W, H);
    const k = t < 2.4 ? 0 : t < 4.8 ? 1 : 2, N = Ns[k], u = ease((t - [0, 2.4, 4.8][k]) / 1.6), n = Math.round(u * N);
    g.text(`N = ${N}`, W / 2, 36, { size: 42, weight: 750, mono: true });
    // left: the unrolled recording, up to 100 small slips
    const cols = N <= 10 ? 2 : 10, rows = Math.ceil(N / cols), x0 = 30, y0 = 90, w = 730, h = 310, cw = w / cols, ch = Math.min(62, h / rows);
    g.box(10, 72, 770, 346, '#fff', P.amber, 18, 4);
    for (let i = 0; i < n; i++) { const X = x0 + (i % cols) * cw, Y = y0 + Math.floor(i / cols) * ch; g.box(X, Y, cw - 6, ch - 6, P.amberBg, P.amber, 6, 2); g.text(N <= 10 ? `sin   # ${i + 1}` : 'sin', X + (cw - 6) / 2, Y + (ch - 6) / 2 + 1, { size: N <= 10 ? 28 : 22, color: P.amber, mono: true, weight: 600 }); }
    g.text(`Python for: ${n} recorded operation${n === 1 ? '' : 's'}`, 395, 460, { size: 32, color: P.amber, weight: 700 });
    // right: one loop
    const rx = 916, a = (t % 1.6) / 1.6 * 2 * Math.PI;
    g.box(rx, 72, 770, 346, '#fff', P.green, 18, 4);
    g.box(rx + 215, 157, 340, 110, P.greenBg, P.green, 16, 4); g.text('sin', rx + 385, 213, { size: 42, color: P.green, mono: true, weight: 700 });
    ctx.beginPath(); ctx.ellipse(rx + 385, 212, 290, 108, 0, 0, 7); ctx.strokeStyle = '#bfe0d3'; ctx.lineWidth = 8; ctx.stroke();
    g.dot(rx + 385 + 290 * Math.cos(a), 212 + 108 * Math.sin(a), 15, P.green);
    g.text(`length = ${N}`, rx + 385, 386, { size: 30, color: P.green, mono: true, weight: 700 });
    g.text('lax.fori_loop: 1 recorded operation', rx + 385, 460, { size: 32, color: P.green, weight: 700 });
  } };
});

/* ---------- Mandelbrot in whole-array steps: escaped pixels are still computed ---------- */
demo('mandel', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), w = 300, h = 240, steps = 60, esc = new Uint8Array(w * h).fill(255);
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const cr = -2.2 + 3 * c / (w - 1), ci = -1.2 + 2.4 * r / (h - 1); let x = 0, y = 0;
    for (let i = 0; i < steps; i++) { const nx = x * x - y * y + cr; y = 2 * x * y + ci; x = nx; if (x * x + y * y > 4) { esc[r * w + c] = i; break; } }
  }
  const alive = Array.from({ length: steps + 1 }, () => 0);       // pixels still inside after k steps
  for (const e of esc) for (let k = 0; k <= steps; k++) if (e >= k) alive[k]++;
  const make = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const A = make(), B = make(), a2 = A.getContext('2d'), b2 = B.getContext('2d'), ia = a2.createImageData(w, h), ib = b2.createImageData(w, h);
  const stops = [[255, 250, 235], [250, 200, 90], [225, 95, 50], [130, 35, 100], [25, 15, 50]];
  const colour = v => { v = clamp(v) * 4; const i = Math.min(3, Math.floor(v)), u = v - i; return stops[i].map((s, k) => lerp(s, stops[i + 1][k], u)); };
  const pal = Array.from({ length: steps + 1 }, (_, k) => colour(Math.log1p(k) / Math.log1p(steps)));
  return { dur: 9, draw(t) {
    ctx.clearRect(0, 0, W, H);
    const k = Math.max(1, Math.round(clamp(t / 8.4) ** 1.6 * steps));
    for (let p = 0; p < w * h; p++) {
      const on = esc[p] >= k, q = p * 4, c = pal[Math.min(k, esc[p])];
      ia.data[q] = on ? 8 : 253; ia.data[q + 1] = on ? 125 : 224; ia.data[q + 2] = on ? 102 : 226; ia.data[q + 3] = 255;
      ib.data[q] = c[0]; ib.data[q + 1] = c[1]; ib.data[q + 2] = c[2]; ib.data[q + 3] = 255;
    }
    a2.putImageData(ia, 0, 0); b2.putImageData(ib, 0, 0); ctx.imageSmoothingEnabled = true;
    ctx.drawImage(B, 0, 56, 575, 460); ctx.drawImage(A, 610, 56, 575, 460);
    ctx.strokeStyle = P.line; ctx.lineWidth = 2; ctx.strokeRect(0, 56, 575, 460); ctx.strokeRect(610, 56, 575, 460);
    g.text('count so far', 287, 26, { size: 30 }); g.text('who still needs work', 897, 26, { size: 30 });
    g.box(640, 540, 30, 30, '#087d66', null, 6); g.text('still inside', 682, 556, { size: 28, align: 'left', weight: 500 });
    g.box(880, 540, 30, 30, '#fde0e2', P.rose, 6, 2); g.text('escaped, still computed', 922, 556, { size: 28, align: 'left', weight: 500 });
    let useful = 0; for (let i = 0; i < k; i++) useful += alive[i];
    const frac = useful / (k * w * h), x = 1240, X = 440;
    g.text(`step ${k}`, x, 90, { size: 46, align: 'left', weight: 750 });
    g.text('pixel updates so far', x, 170, { size: 28, align: 'left', color: P.muted, weight: 500 });
    g.box(x, 196, X, 76, P.roseBg, P.rose, 10); g.box(x, 196, X * frac, 76, P.green, null, 10);
    g.text(`${(frac * 100).toFixed(0)}% useful`, x, 312, { size: 34, align: 'left', color: P.green, weight: 750 });
    g.text(`${(100 - +(frac * 100).toFixed(0))}% wasted`, x, 362, { size: 34, align: 'left', color: P.rose, weight: 750 });
    g.text('Every step updates', x, 440, { size: 28, align: 'left', weight: 500 }); g.text('the whole array.', x, 478, { size: 28, align: 'left', weight: 500 });
  } };
});

/* ---------- the slope of f at x is the height of f'(x) ---------- */
demo('tangent', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), f = x => Math.sin(x) * x * x, df = x => Math.cos(x) * x * x + 2 * x * Math.sin(x);
  const a = 0, b = 3.4, L = 90, R = 780, pw = R - L, D = 890;                // left plot from L to R, right plot shifted by D
  const X = x => L + (x - a) / (b - a) * pw, Y1 = y => 470 - y * 88, Y2 = y => 330 - y * 26;
  const plot = (fn, X, Y, to, color) => { const p = []; for (let i = 0; i <= 200; i++) { const x = a + (b - a) * i / 200; if (x > to) break; p.push([X(x), Y(fn(x))]); } if (p.length > 1) g.line(p, color, 6); };
  const axis = (X, y0) => { g.line([[X(a), y0], [X(b), y0]], P.muted, 3); g.line([[X(a), 100], [X(a), 580]], P.muted, 3); [1, 2, 3].forEach(v => { g.line([[X(v), y0], [X(v), y0 + 10]], P.muted, 3); g.text(v, X(v), y0 + 32, { size: 25, color: P.muted, weight: 500 }); }); };
  return { dur: 9, draw(t) {
    ctx.clearRect(0, 0, W, H); const X2 = x => X(x) + D;
    // sweep, pause at 1.5 (the value on the slide before), sweep to the end, come back to 1.5
    const x = t < 3 ? lerp(0, 1.5, ease(t / 3)) : t < 4 ? 1.5 : t < 7 ? lerp(1.5, b, ease((t - 4) / 3)) : lerp(b, 1.5, ease((t - 7.2) / 1.3)), seen = t < 7 ? x : b;
    g.text('f(x) = sin(x) · x²', L + pw / 2, 36, { size: 34, color: P.green, weight: 750 }); g.text('df = jax.grad(f)', L + D + pw / 2, 36, { size: 34, color: P.rose, weight: 750, mono: true });
    g.arrow(L + pw / 2 + 210, 36, L + D + pw / 2 - 230, 36, P.muted, 5);
    axis(X, Y1(0)); axis(X2, Y2(0));
    plot(f, X, Y1, b, P.green); plot(df, X2, Y2, seen, P.rose);
    const m = df(x), d = Math.min(.75, 125 / Math.hypot(X(1) - X(0), 88 * m));
    g.line([[X(x - d), Y1(f(x) - m * d)], [X(x + d), Y1(f(x) + m * d)]], P.rose, 7); g.dot(X(x), Y1(f(x)), 13, P.green, '#fff');
    g.line([[X2(x), Y2(0)], [X2(x), Y2(m)]], P.rose, 4, [10, 8]); g.dot(X2(x), Y2(m), 13, P.rose, '#fff');
    g.text(`x = ${x.toFixed(2)}`, L + 40, 130, { size: 32, align: 'left', weight: 700, mono: true });
    g.text(`slope ${m.toFixed(2)}`, L + 40, 176, { size: 32, align: 'left', weight: 700, color: P.rose, mono: true });
    g.text(`df(${x.toFixed(2)}) = ${m.toFixed(2)}`, L + D + 40, 540, { size: 32, align: 'left', weight: 700, color: P.rose, mono: true });
  } };
});

/* ---------- vmap: one function, all rows at once (the notebook's w and X) ---------- */
demo('vmap', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), w = [.5, -1, 2], X = [0, 1, 2, 3].map(r => [0, 1, 2].map(c => (3 * r + c) / 10)), out = X.map(x => Math.tanh(x.reduce((s, v, k) => s + v * w[k], 0)));
  const cw = 92, ch = 72, y = r => 160 + r * 104, x0 = 40;
  const row = (vals, x, Y, fill, stroke) => vals.forEach((v, k) => { g.box(x + k * cw, Y - ch / 2, cw, ch, fill, stroke, 6); g.text(v.toFixed(1), x + k * cw + cw / 2, Y + 2, { size: 29, mono: true, weight: 650 }); });
  const machine = (Y, label) => { g.box(640, Y - 42, 420, 84, P.greenBg, P.green, 18, 4); g.text(label, 850, Y + 2, { size: 30, mono: true, color: P.green, weight: 700 }); };
  return { dur: 7, draw(t) {
    ctx.clearRect(0, 0, W, H);
    const lift = ease((t - 2.6) / 1.1), mid = y(1.5);
    g.text('X, one example per row', x0 + 1.5 * cw, 60, { size: 30, color: P.blue, weight: 700 });
    g.text(lift < .5 ? 'predict_one(w, x)' : 'jax.vmap(predict_one, in_axes=(None, 0))', 850, 60, { size: 31, color: P.green, weight: 700, mono: true });
    g.text('one number each', 1440, 60, { size: 30, color: P.amber, weight: 700 });
    // the single function first, on row 0
    X.forEach((r, k) => row(r, x0, y(k), P.blueBg, P.blue));
    for (let k = 3; k >= 0; k--) if (k === 0 || lift > 0) g.fade(k === 0 ? 1 : lift, () => machine(lerp(y(0), y(k), lift), 'tanh(w @ x)'));
    const go = (k, s) => {
      const u = ease((t - s) / .7), v = ease((t - s - .9) / .6), Y = y(k); if (u <= 0) return;
      g.fade(u, () => g.arrow(x0 + 3 * cw + 16, Y, 626, Y, P.blue));
      g.fade(v, () => { g.arrow(1074, Y, 1290, Y, P.amber); g.box(1310, Y - 38, 260, 76, P.amberBg, P.amber, 12); g.text(out[k].toFixed(4), 1440, Y + 2, { size: 33, mono: true, weight: 700, color: P.amber }); });
    };
    go(0, .4); [1, 2, 3].forEach(k => go(k, 3.9));
    // the shared w
    g.text('the same w = [0.5, -1.0, 2.0] for every row', 850, 566, { size: 30, color: P.violet, weight: 700, alpha: ease((t - 5.4) / .6) });
  } };
});
