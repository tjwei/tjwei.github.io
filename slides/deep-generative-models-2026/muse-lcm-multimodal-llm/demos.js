/* Computed animations of the deck "Muse, LCM, Multimodal LLM". Each demo('name', …) belongs to <canvas data-demo="name"> in index.html.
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

  /* ---------- masking rate: r = sin(πu/2) has density 2/π (1 − r²)^(−1/2) ---------- */
  demo('maskrate', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(13), N = 600, D = Array.from({ length: N }, () => Math.sin(Math.PI / 2 * r())), nb = 20, X = v => 95 + v * 730, Y = v => 540 - v * 120, f = v => 2 / Math.PI / Math.sqrt(1 - v * v), order = Array.from({ length: 64 }, () => r());
    const rank = order.map(v => order.filter(u => u < v).length);
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = clamp(t / 6.4), n = Math.max(30, Math.round(N * u * u)), c = Array(nb).fill(0); let s = 0; for (let i = 0; i < n; i++) { c[Math.min(nb - 1, Math.floor(D[i] * nb))]++; s += D[i]; }
      for (let v = 1; v <= 4; v++) { g.line(95, Y(v), 825, Y(v), P.line, 2); g.text(v, 77, Y(v) + 10, 28, P.ink, 'right'); } g.text('0', 77, 550, 28, P.ink, 'right'); for (let v = 0; v <= 5; v++) g.text((v / 5).toFixed(1), X(v / 5), 580, 28, P.ink);
      c.forEach((v, i) => g.box(X(i / nb) + 2, Y(Math.min(4.05, v / n * nb)), 730 / nb - 4, Math.min(4.05, v / n * nb) * 120, GL.green, null, 0, 3));
      g.curve(f, 0, .9876, X, Y, P.green, 6, 300); g.line(95, 50, 95, 540, P.ink, 4); g.line(95, 540, 825, 540, P.ink, 4);
      const m = s / n; g.line(X(m), 540, X(m), 258, P.amber, 5, [13, 9]); g.text(n < N ? `mean so far ${m.toFixed(2)}` : 'expected rate 0.64', X(m) - 8, 248, 31, P.amber, 'right', 700);
      const q = D[n - 1], k = Math.round(64 * q), gx = 122, gy = 66, a = 18; for (let i = 0; i < 64; i++) g.box(gx + i % 8 * a, gy + Math.floor(i / 8) * a, a - 3, a - 3, rank[i] < k ? '#c3d0cb' : P.blue, null, 0, 4); g.dot(X(q), 540, 11, P.blue, '#fff', 3); g.text(`r = ${q.toFixed(2)}`, gx + 162, gy + 26, 30, P.blue, 'left', 700); g.text(`${n} samples`, gx + 162, gy + 62, 28, P.muted, 'left');
      g.text('masking rate r', 460, 614, 29, P.ink); g.text('p(r)', 108, 44, 30, P.ink, 'left', 600);
    } };
  });

  /* ---------- 25 tokens: one per pass against four passes on a cosine schedule ---------- */
  demo('parallel', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(3), n = 25, K = 4, conf = Array.from({ length: n }, () => r()), rank = conf.map(v => conf.filter(u => u > v).length), left = t => Math.floor(n * Math.cos(Math.PI / 2 * t / K) + 1e-9), pass = .34, a = 74;
    const col = i => { const c = i % 5, y = Math.floor(i / 5); return (c === 3 || c === 4) && y < 2 && !(c === 3 && y === 1) ? '#f2c14e' : y >= 4 || (y === 3 && c < 3) ? '#4f9b83' : y === 3 ? '#8cc79a' : '#8db8ea'; };
    const grid = (x, y, done, fresh, k) => { for (let i = 0; i < n; i++) { const cx = x + i % 5 * a, cy = y + Math.floor(i / 5) * a, on = done(i), nw = fresh(i); g.box(cx, cy, a - 7, a - 7, on ? col(i) : '#e9efec', nw ? P.amber : on ? null : '#b9ccc5', nw ? 7 : 2, 10); } };
    const bar = (x, y, k, tot) => { for (let i = 0; i < 25; i++) g.box(x + i % 13 * 25, y + Math.floor(i / 13) * 30, 19, 22, i < k ? P.amber : i < tot ? P.line : null, null, 0, 5); };
    return { dur: 25 * pass + .8, draw(t) {
      ctx.clearRect(0, 0, W, H); const p = Math.max(0, Math.min(25, Math.floor(t / pass + .35))), q = Math.min(K, p), over = t > 25 * pass + .5;
      g.text('Autoregressive', 0, 90, 38, P.ink, 'left', 750); g.text('one token per pass', 0, 134, 30, P.body, 'left'); g.text(p >= 25 ? '25 passes' : `pass ${p}`, 0, 230, 50, p >= 25 ? P.green : P.amber, 'left', 750); bar(0, 264, p, 25);
      grid(400, 56, i => i < p, i => i === p - 1 && !over);
      g.text('Parallel', 900, 90, 38, P.ink, 'left', 750); g.text('many tokens per pass', 900, 134, 30, P.body, 'left'); g.text(q >= K ? '4 passes' : `pass ${q}`, 900, 230, 50, q >= K ? P.green : P.amber, 'left', 750); bar(900, 264, q, K);
      grid(1300, 56, i => rank[i] < n - left(q), i => q && p <= K && rank[i] < n - left(q) && rank[i] >= n - left(q - 1));
      g.text(`${25 - p} masked`, 582, 470, 28, P.muted); g.text(`${left(q)} masked`, 1482, 470, 28, P.muted);
    } };
  });

  /* ---------- consistency: probability flow ODE of a two-cluster distribution, exact score ---------- */
  demo('consistency', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), mu = [-1, 1], s0 = .13, T = 1.7, eps = .01, den = (x, t) => { const v = s0 * s0 + t * t, w = softmax(mu.map(m => -((x - m) ** 2) / 2 / v)); return sum(mu.map((m, i) => w[i] * (m + s0 * s0 / v * (x - m)))); };   // E[x0 | x_t]
    const S = 160, tt = Array.from({ length: S + 1 }, (_, i) => T * (eps / T) ** (i / S)), path = x => { const o = [x]; for (let i = 0; i < S; i++) { const h = tt[i + 1] - tt[i], d1 = (x - den(x, tt[i])) / tt[i], y = x + h * d1, d2 = (y - den(y, tt[i + 1])) / tt[i + 1]; x += h * (d1 + d2) / 2; o.push(x); } return o; };
    const A = [-3.1, -2.4, -1.75, -1.15, -.6, -.2, .2, .6, 1.15, 1.75, 2.4, 3.1].map(path), pick = 8, X = t => 70 + t / T * 640, Y = x => 300 - x * 76;
    const arc = (i, k, lift) => { const x1 = X(tt[i]), y1 = Y(A[pick][i]), x0 = X(eps), y0 = Y(A[pick][S]), cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - lift; ctx.beginPath(); const q = v => [(1 - v) ** 2 * x1 + 2 * v * (1 - v) * cx + v * v * x0, (1 - v) ** 2 * y1 + 2 * v * (1 - v) * cy + v * v * y0]; for (let j = 0; j <= 40; j++) ctx[j ? 'lineTo' : 'moveTo'](...q(k * j / 40)); ctx.strokeStyle = P.rose; ctx.lineWidth = 5; ctx.setLineDash([13, 9]); ctx.stroke(); ctx.setLineDash([]); };
    const pts = [[42, 'x', 't', 60], [15, 'x', 't′', 120], [0, 'x', 'T', 190]];
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = S * part(t, .3, 3), i = Math.min(S - 1, Math.floor(u)), f = u - i;
      g.text('Data', X(0), 34, 30, P.green, 'center', 700); g.text('Noise', X(T), 34, 30, P.muted, 'center', 700); g.line(X(0), 556, X(T), 556, P.ink, 4); g.text('time t', 390, 594, 28, P.ink); g.text('ε', X(0), 594, 28, P.ink); g.text('T', X(T), 594, 28, P.ink); g.line(X(0), 60, X(0), 556, P.line, 3);
      const hot = part(t, 3, 3.5); A.forEach((a, k) => { const on = k === pick; ctx.beginPath(); for (let j = 0; j <= i; j++) ctx[j ? 'lineTo' : 'moveTo'](X(tt[j]), Y(a[j])); ctx.lineTo(X(mix(tt[i], tt[i + 1], f)), Y(mix(a[i], a[i + 1], f))); ctx.strokeStyle = on && hot > .5 ? P.blue : GL.blue; ctx.lineWidth = on && hot > .5 ? 7 : 4; ctx.stroke(); if (u < S) g.dot(X(mix(tt[i], tt[i + 1], f)), Y(mix(a[i], a[i + 1], f)), 6, P.blue); else g.dot(X(eps), Y(a[S]), 7, P.green); });
      pts.forEach(([j, a, b, lift], k) => { const t0 = 3.6 + k * .95; if (t < t0) return; const x = X(tt[j]), y = Y(A[pick][j]); arc(j, part(t, t0 + .1, t0 + .8), lift); g.dot(x, y, 12, P.rose, '#fff', 3); g.text(a, x + 4, y + 46, 32, P.rose, 'center', 700); g.text(b, x + 20, y + 54, 23, P.rose, 'center', 700); });
      if (t > 4.4) g.dot(X(eps), Y(A[pick][S]), 13, P.green, '#fff', 3);
    } };
  });

  /* ---------- contrastive training: gradient descent on the symmetric cross entropy of the similarity matrix ---------- */
  demo('contrast', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), n = 6, tau = .18, S = 110, C = ['#087d66', '#1d5fae', '#d98200', '#b3364a', '#6a45b0', '#56716a'];
    const sim = z => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Math.cos(z[i] - z[n + j]))), T = M => M[0].map((_, j) => M.map(r => r[j]));
    const loss = z => { const M = sim(z), ce = Q => -sum(Q.map((r, i) => Math.log(softmax(r, tau)[i]))) / n; return (ce(M) + ce(T(M))) / 2; }, hits = z => { const M = sim(z); return M.filter((r, i) => r.indexOf(Math.max(...r)) === i).length; };
    let Z, L, sd = 0; do { const r = rng(++sd); let z = Array.from({ length: 2 * n }, () => 2 * Math.PI * r()); Z = [z]; for (let s = 0; s < S; s++) { const q = z.map((v, i) => { const a = [...z], b = [...z]; a[i] += 1e-3; b[i] -= 1e-3; return (loss(a) - loss(b)) / 2e-3; }); z = z.map((v, i) => v - .22 * q[i]); Z.push(z); } L = Z.map(loss); } while (sd < 60 && !(hits(Z[S]) === n && hits(Z[0]) <= 1 && L[S] < .35));
    const cx = 760, cy = 158, R = 118, X = s => 1090 + s / S * 540, Y = v => 270 - v / L[0] * 190, c = 43;
    return { dur: 6.5, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = S * part(t, .6, 6), i = Math.min(S - 1, Math.floor(u)), f = u - i, z = Z[i].map((v, k) => mix(v, Z[i + 1][k], f)), M = sim(z);
      const ic = (x, y, k, txt) => txt ? g.box(x - 11, y - 11, 22, 22, C[k], '#fff', 3, 4) : g.dot(x, y, 12, C[k], '#fff', 3);
      M.forEach((r, a) => { const p = softmax(r, tau); ic(118, 46 + a * c + 20, a, false); r.forEach((_, b) => { g.box(142 + b * c, 46 + a * c, c - 3, c - 3, tint('#087d66', .06 + .94 * p[b]), a === b ? P.amber : null, 4, 5); }); }); for (let b = 0; b < n; b++) ic(142 + b * c + 20, 26, b, true); g.text('images', 4, 180, 26, P.body, 'left'); g.text('texts', 412, 36, 27, P.body, 'left');
      g.dot(cx, cy, R, '#fff', P.line, 4); for (let k = 0; k < n; k++) { const q = (a, r) => [cx + r * Math.cos(a), cy - r * Math.sin(a)]; g.line(...q(z[k], R), ...q(z[n + k], R), GL.green, 3); } for (let k = 0; k < n; k++) { const q = (a, r) => [cx + r * Math.cos(a), cy - r * Math.sin(a)]; ic(...q(z[k], R + 13), k, false); ic(...q(z[n + k], R - 13), k, true); }
      g.text('contrastive loss', 1090, 34, 29, P.ink, 'left', 700); g.text(mix(L[i], L[i + 1], f).toFixed(2), 1630, 34, 34, P.green, 'right', 750); g.line(1080, 272, 1640, 272, P.ink, 3); ctx.beginPath(); for (let s = 0; s <= i; s++) ctx[s ? 'lineTo' : 'moveTo'](X(s), Y(L[s])); ctx.lineTo(X(u), Y(mix(L[i], L[i + 1], f))); ctx.strokeStyle = P.green; ctx.lineWidth = 6; ctx.stroke(); g.dot(X(u), Y(mix(L[i], L[i + 1], f)), 9, P.green);
      g.text('training step', 1630, 306, 26, P.muted, 'right'); g.text('toy example: ● image embedding, ■ its text embedding', 735, 324, 25, P.muted); g.text(`${hits(z)} of 6 matched`, 1090, 306, 27, P.body, 'left', 650);
    } };
  });
})();
