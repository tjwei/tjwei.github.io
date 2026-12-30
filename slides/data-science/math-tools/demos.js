/* Demos of this deck. Everything shown is computed here, unless a comment names the source. See anim.js for how a demo works. */
const txt = (ctx, s, x, y, font, color, align = 'left') => { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); };
const seg = (ctx, x1, y1, x2, y2, color, w, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
const dot = (ctx, x, y, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
const ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

/* 0.1 added ten times: float64 against fractions. */
demo('tenths', ({ ctx, W, H, P }) => {
  const F = ['1/10', '1/5', '3/10', '2/5', '1/2', '3/5', '7/10', '4/5', '9/10', '1'], S = []; let s = 0; for (let i = 0; i < 10; i++) S.push(s += .1);
  return { dur: 7, draw(t) {
    ctx.clearRect(0, 0, W, H); const n = Math.min(10, Math.floor(t / .62) + 1), h = 41;
    txt(ctx, 'steps', 90, 32, `600 28px ${P.sans}`, P.muted, 'center'); txt(ctx, '0.1 + 0.1 + …  in float64', 250, 32, `600 28px ${P.sans}`, P.blue); txt(ctx, 'Rational(1, 10) + …', 1080, 32, `600 28px ${P.sans}`, P.green);
    for (let i = 0; i < n; i++) {
      const y = 52 + i * h, off = S[i] !== (i + 1) / 10, now = i === n - 1;
      if (now) { ctx.fillStyle = P.gray; ctx.fillRect(20, y, W - 40, h); }
      txt(ctx, i + 1, 90, y + 30, `600 28px ${P.mono}`, P.muted, 'center');
      txt(ctx, String(S[i]), 250, y + 30, `600 30px ${P.mono}`, off ? P.rose : P.ink);
      if (off) txt(ctx, 'off', 690, y + 30, `600 26px ${P.sans}`, P.rose);
      txt(ctx, F[i], 1080, y + 30, `600 30px ${P.mono}`, P.green);
      if (i === 9) { txt(ctx, '== 1.0 ?  False', 790, y + 30, `600 26px ${P.mono}`, P.rose); txt(ctx, '== 1 ?  True', 1200, y + 30, `600 26px ${P.mono}`, P.green); }
    }
  } };
});

/* Taylor polynomials of exp, degree 0 to 5. */
demo('taylor', ({ ctx, W, H, P }) => {
  const X = x => 70 + (x + 3) * 140, Y = y => H - 90 - y * 40, cols = ['#a9b9b4', P.amber, P.rose, P.violet, P.blue, P.green];
  const poly = (d, x, part = 1) => { let s = 0, c = 1; for (let i = 0; i <= d; i++) { s += (i === d ? part : 1) * c; c *= x / (i + 1); } return s; };
  const curve = (f, color, w, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.setLineDash(dash); ctx.beginPath(); for (let i = 0; i <= 240; i++) { const x = -3 + i / 40; ctx.lineTo(X(x), Y(f(x))); } ctx.stroke(); ctx.setLineDash([]); };
  return { dur: 8.4, draw(t) {
    ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.rect(20, 10, W - 40, H - 20); ctx.clip();
    seg(ctx, 40, Y(0), W - 30, Y(0), P.muted, 2.5); seg(ctx, X(0), 20, X(0), H - 20, P.line, 2.5);
    for (const v of [-3, -2, -1, 1, 2, 3]) txt(ctx, v, X(v), Y(0) + 32, `24px ${P.sans}`, P.muted, 'center');
    curve(Math.exp, '#bfd0ca', 13);
    const d = Math.min(5, Math.floor(t / 1.4)), u = ease((t - d * 1.4) / .8);
    for (let i = 0; i < d; i++) curve(x => poly(i, x), cols[i], 2.5, [8, 8]);
    curve(x => poly(d, x, d ? u : 1), cols[d], 6); ctx.restore();
    const names = ['1', '+ x', '+ x²/2', '+ x³/6', '+ x⁴/24', '+ x⁵/120'];
    for (let i = 0; i <= d; i++) txt(ctx, names[i], 80, 60 + i * 46, `700 32px ${P.mono}`, cols[i] === '#a9b9b4' ? P.muted : cols[i]);
    txt(ctx, 'eˣ', X(2.3), 100, `700 40px ${P.sans}`, P.muted, 'right');
  } };
});

/* Square layers of cubes; the running total is compared with n(n-1)(2n-1)/6. */
demo('pyramid', ({ ctx, W, H, P }) => {
  const N = 6, a = 34, b = 19, h = 38, cx = 300, cy = 510, L = [];
  for (let l = 0; l < N; l++) { const m = N - l; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) L.push([l, i + l / 2, j + l / 2, m]); }
  const col = [['#bfe0d3', '#87c4af', '#5aa78f'], ['#cfe0f6', '#9dc0ea', '#6f9fd6'], ['#f3dba8', '#dfbb70', '#c39a45'], ['#dccff2', '#b8a2e0', '#957bc9'], ['#f2c9cf', '#e09aa5', '#c97381'], ['#bfe0d3', '#87c4af', '#5aa78f']];
  const face = (p, c) => { ctx.fillStyle = c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); p.forEach(q => ctx.lineTo(...q)); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  return { dur: 8, draw(t) {
    ctx.clearRect(0, 0, W, H); const n = Math.min(L.length, Math.floor(t / 7.4 * L.length) + 1);
    for (let k = 0; k < n; k++) {
      const [l, i, j] = L[k], c = col[l], x = cx + (i - j) * a, y = cy - (2 * N - 2 - i - j) * b + (N - 1) * b - l * h - 112;
      face([[x, y - b], [x + a, y], [x, y + b], [x - a, y]], c[0]); face([[x - a, y], [x, y + b], [x, y + b + h], [x - a, y + h]], c[1]); face([[x + a, y], [x, y + b], [x, y + b + h], [x + a, y + h]], c[2]);
    }
    const lay = L[n - 1][0]; let sum = 0;
    for (let l = 0; l <= lay; l++) { const m = N - l, got = Math.min(m * m, n - L.findIndex(q => q[0] === l)); sum += got; txt(ctx, `${m}² = ${m * m}`, 800, 520 - l * 62, `600 32px ${P.mono}`, got === m * m ? col[l][2] === '#5aa78f' ? P.green : [P.green, P.blue, P.amber, P.violet, P.rose][l] : P.muted, 'right'); }
    seg(ctx, 620, 540, 805, 540, P.ink, 3); txt(ctx, sum, 800, 584, `700 40px ${P.mono}`, P.ink, 'right');
    if (n === L.length) txt(ctx, `n = ${N + 1}:  7·6·13 / 6 = ${7 * 6 * 13 / 6}`, 20, 584, `600 30px ${P.mono}`, P.green);
  } };
});

/* [[2,1],[1,2]] applied to the unit circle. */
demo('eigen', ({ ctx, W, H, P }) => ({ dur: 5, draw(t) {
  const u = ease((t - .8) / 3), s = 92, cx = W / 2, cy = H / 2, m = (x, y) => [cx + s * (x + u * (x + y)), cy - s * (y + u * (x + y))];
  ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  for (let i = -5; i <= 5; i++) { seg(ctx, ...m(i, -5), ...m(i, 5), '#e6efeb', 2); seg(ctx, ...m(-5, i), ...m(5, i), '#e6efeb', 2); }
  const d = 400; seg(ctx, cx - d, cy + d, cx + d, cy - d, '#bfe0d3', 4, [10, 10]); seg(ctx, cx - d, cy - d, cx + d, cy + d, '#f3dba8', 4, [10, 10]); ctx.restore();
  ctx.strokeStyle = P.blue; ctx.lineWidth = 5; ctx.fillStyle = 'rgba(198,220,243,.45)'; ctx.beginPath(); for (let i = 0; i <= 120; i++) ctx.lineTo(...m(Math.cos(i * Math.PI / 60), Math.sin(i * Math.PI / 60))); ctx.fill(); ctx.stroke();
  const r = Math.SQRT1_2, ar = (x, y, c, w) => { const [X, Y] = m(x, y), L = Math.hypot(X - cx, Y - cy), ux = (X - cx) / L, uy = (Y - cy) / L; seg(ctx, cx, cy, X - ux * 16, Y - uy * 16, c, w); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - ux * 26 - uy * 13, Y - uy * 26 + ux * 13); ctx.lineTo(X - ux * 26 + uy * 13, Y - uy * 26 - ux * 13); ctx.fill(); return [X, Y]; };
  ar(1, 0, '#8fa39d', 4); ar(0, 1, '#8fa39d', 4); ar(r, r, P.green, 8); ar(-r, r, P.amber, 8);
  txt(ctx, `× ${(1 + 2 * u).toFixed(u === 1 || u === 0 ? 0 : 1)}`, 700, 60, `700 38px ${P.sans}`, P.green, 'right'); txt(ctx, '× 1', 60, 60, `700 38px ${P.sans}`, P.amber); txt(ctx, 'these two keep their direction', cx, H - 24, `600 28px ${P.sans}`, P.ink, 'center');
} }));

/* n² + n + 41, tested by trial division. */
demo('primes', ({ ctx, W, H, P }) => {
  const div = v => { for (let d = 2; d * d <= v; d++) if (v % d === 0) return d; return 0; }, V = [...Array(41).keys()].map(n => [n, n * n + n + 41]).map(([n, v]) => [n, v, div(v)]);
  return { dur: 9, draw(t) {
    const n = Math.min(41, Math.floor(t / 8.4 * 41) + 1), w = 121, h = 82; ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < 41; i++) {
      const x = 6 + i % 7 * w, y = 6 + Math.floor(i / 7) * h, on = i < n, bad = on && V[i][2];
      ctx.fillStyle = bad ? P.roseBg : on ? P.greenBg : P.gray; ctx.strokeStyle = bad ? P.rose : on && i === n - 1 ? P.green : on ? '#bfe0d3' : P.line; ctx.lineWidth = bad ? 5 : 3; ctx.beginPath(); ctx.roundRect(x, y, w - 10, h - 10, 12); ctx.fill(); ctx.stroke();
      if (on) { txt(ctx, `n = ${V[i][0]}`, x + (w - 10) / 2, y + 26, `20px ${P.sans}`, P.muted, 'center'); txt(ctx, V[i][1], x + (w - 10) / 2, y + 59, `700 30px ${P.mono}`, bad ? P.rose : P.green, 'center'); }
    }
    const [m, v, d] = V[n - 1]; txt(ctx, d ? `${v} = ${d} × ${v / d}: not a prime` : `${v}: no divisor up to ${Math.floor(Math.sqrt(v))}, prime`, 10, 560, `700 34px ${P.sans}`, d ? P.rose : P.green);
    txt(ctx, `${n - (d ? 1 : 0)} primes so far`, 10, 610, `28px ${P.sans}`, P.muted);
  } };
});

/* Digits from the notebook's calls, NumPy 2 and mpmath 1.3. */
demo('almost', ({ ctx, W, H, P }) => {
  const D = '262537412640768743.99999999999925007259719818568888', F = '262537412640768256';
  return { dur: 8, draw(t) {
    ctx.clearRect(0, 0, W, H); const cw = 30.6, x = 40; ctx.font = `700 51px ${P.mono}`; ctx.textAlign = 'left';
    txt(ctx, 'float64', x, 40, `600 28px ${P.sans}`, P.blue);
    const f = Math.min(F.length, Math.floor(t / .06)); for (let i = 0; i < f; i++) txt(ctx, F[i], x + i * cw, 104, `700 48px ${P.mono}`, i < 15 ? P.blue : P.rose);
    if (f === F.length) txt(ctx, 'printed as 2.6253741264076826e+17', x + 20 * cw, 100, `30px ${P.mono}`, P.muted);
    txt(ctx, 'mpmath, 50 digits', x, 200, `600 28px ${P.sans}`, P.green);
    const n = Math.min(D.length, Math.max(0, Math.floor((t - 1.8) / .1))), p = D.indexOf('.');
    for (let i = 0; i < n; i++) { const nine = i > p && i <= p + 12; if (nine) { ctx.fillStyle = P.amberBg; ctx.fillRect(x + i * cw, 218, cw, 62); } txt(ctx, D[i], x + i * cw, 266, `700 48px ${P.mono}`, nine ? P.amber : i > p ? P.green : P.ink); }
    if (n >= p + 13) { const a = x + (p + 1) * cw, b = x + (p + 13) * cw; seg(ctx, a, 298, b, 298, P.amber, 5); txt(ctx, 'twelve 9s', (a + b) / 2, 340, `700 32px ${P.sans}`, P.amber, 'center'); }
  } };
});

/* 32-bit unsigned addition on a ring. */
demo('ring', ({ ctx, W, H, P }) => {
  const M = 2 ** 32, a = 3e9, b = 2e9, wrapped = new Uint32Array([a + b])[0], cx = W / 2, cy = 330, R = 215, an = v => v / M * 2 * Math.PI - Math.PI / 2, pt = (v, r = R) => [cx + r * Math.cos(an(v)), cy + r * Math.sin(an(v))], fmt = v => Math.round(v).toLocaleString('en-US');
  const arc = (from, to, r, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(cx, cy, r, an(from), an(to)); ctx.stroke(); };
  return { dur: 7, draw(t) {
    ctx.clearRect(0, 0, W, H); const u = ease(t / 2.4), v = ease((t - 2.8) / 2.2);
    arc(0, M, R, P.line, 26); seg(ctx, cx, cy - R - 26, cx, cy - R + 26, P.ink, 5); txt(ctx, '0 = 2³²', cx, cy - R - 42, `700 32px ${P.sans}`, P.ink, 'center');
    for (const q of [1, 2, 3, 4]) { const [x, y] = pt(q * 1e9, R + 52); if (q !== 3) { seg(ctx, ...pt(q * 1e9, R - 18), ...pt(q * 1e9, R + 18), P.muted, 3); txt(ctx, `${q} billion`, x + (q < 2.1 ? 34 : -34), y + 8, `24px ${P.sans}`, P.muted, 'center'); } }
    if (u > 0) arc(0, a * u, R, '#9dc0ea', 26);
    if (v > 0) arc(a, a + b * v, R - 38, P.amber, 18);
    if (u >= 1) { dot(ctx, ...pt(a), 16, P.blue); txt(ctx, 'a = 3 billion', cx - R - 40, cy - 60, `700 26px ${P.sans}`, P.blue, 'right'); }
    if (v > .1) txt(ctx, '+ b', cx + 0, cy - 100, `700 36px ${P.sans}`, P.amber, 'center');
    if (v > 0) { const s = (a + b * v) % M; dot(ctx, ...pt(s, R - 38), 14, P.amber); txt(ctx, fmt(s), cx, cy + 10, `700 38px ${P.mono}`, a + b * v >= M ? P.rose : P.ink, 'center'); }
    else txt(ctx, fmt(a * u), cx, cy + 10, `700 38px ${P.mono}`, P.ink, 'center');
    if (v >= 1) { const [x, y] = pt(wrapped); dot(ctx, x, y, 16, P.rose); txt(ctx, 'wrapped!', cx, cy + 60, `700 34px ${P.sans}`, P.rose, 'center'); txt(ctx, 'a + b', x + 34, y - 8, `700 28px ${P.sans}`, P.rose); }
  } };
});

/* Permutation test for 120/1000 against 150/1000, with real shuffles of the 2000 outcomes. */
demo('perm', ({ ctx, W, H, P }) => {
  const N = 10000, D = []; let top, full;
  const run = () => { D.length = 0; full = {}; const r = Math.random, z = new Uint8Array(2000); z.fill(1, 0, 270); for (let k = 0; k < N; k++) { let s = 0; for (let i = 0; i < 1000; i++) { const j = i + Math.floor(r() * (2000 - i)), q = z[j]; z[j] = z[i]; z[i] = q; s += q; } D.push(270 - 2 * s); } D.forEach(d => full[d] = (full[d] || 0) + 1); top = Math.max(...Object.values(full)); };
  const X = d => W / 2 + d * 7.4, base = H - 86; let fresh = true; run();
  return { dur: 7, reset() { if (!fresh) run(); fresh = false; }, draw(t) {
    ctx.clearRect(0, 0, W, H); const n = Math.min(N, Math.floor(N * (t / 6.6) ** 2) + 1), h = {}; let hit = 0; for (let i = 0; i < n; i++) { h[D[i]] = (h[D[i]] || 0) + 1; if (Math.abs(D[i]) >= 30) hit++; }
    for (const k in h) { ctx.fillStyle = Math.abs(k) >= 30 ? P.rose : '#9dc0ea'; const y = h[k] / top * 430; ctx.fillRect(X(+k) - 6.4, base - y, 12.8, y); }
    seg(ctx, 30, base, W - 30, base, P.muted, 3); for (const p of [-60, -30, 0, 30, 60]) txt(ctx, p ? `${p > 0 ? '+' : '−'}${Math.abs(p) / 10}%` : '0', X(p), base + 34, `${Math.abs(p) === 30 ? 700 : 500} 26px ${P.sans}`, Math.abs(p) === 30 ? P.rose : P.muted, 'center');
    txt(ctx, 'click rate of B − click rate of A, after shuffling', W / 2, base + 72, `24px ${P.sans}`, P.muted, 'center');
    for (const s of [-1, 1]) seg(ctx, X(30 * s) - 8 * s, base, X(30 * s) - 8 * s, 130, P.rose, 3, [8, 8]);
    txt(ctx, 'observed: 3%', X(30) + 10, 160, `700 26px ${P.sans}`, P.rose);
    txt(ctx, `${n.toLocaleString('en-US')} shuffles`, 20, 40, `600 30px ${P.sans}`, P.ink); txt(ctx, `${hit} at least as far`, W - 20, 40, `600 30px ${P.sans}`, P.rose, 'right'); txt(ctx, `= ${(hit / n * 100).toFixed(1)}%`, W - 20, 80, `700 32px ${P.sans}`, P.rose, 'right');
  } };
});

/* Fifty 95% t-intervals for the mean, n = 10, standard normal: [sample mean, half width], drawn with NumPy (default_rng) and SciPy. */
const CI = [[-0.113, 1.245], [-0.152, 0.412], [0.439, 0.595], [-0.339, 0.894], [0.289, 0.528], [-0.205, 0.708], [-0.552, 0.855], [-0.128, 0.775], [0.235, 0.774], [-0.091, 0.649], [0.31, 0.651], [-0.08, 1.033], [0.418, 0.706], [0.047, 0.65], [0.009, 0.815], [-0.37, 0.41], [0.187, 0.749], [0.671, 0.621], [0.508, 0.631], [-0.116, 0.592], [0.098, 0.78], [-0.258, 0.269], [-0.355, 0.855], [-0.422, 0.576], [0.169, 0.757], [0.422, 0.733], [0.346, 0.519], [0.47, 0.517], [0.167, 0.742], [-0.118, 0.966], [-0.365, 0.657], [0.066, 0.617], [-0.273, 0.925], [-0.181, 0.902], [0.192, 0.731], [0.293, 0.69], [-0.395, 0.838], [0.264, 0.573], [0.167, 0.695], [0.104, 0.495], [0.548, 0.7], [0.359, 0.838], [0.377, 0.393], [-0.262, 0.626], [-0.467, 0.631], [0.257, 0.559], [0.533, 0.734], [-0.524, 0.689], [-0.207, 0.643], [0.777, 0.58]];
demo('cover', ({ ctx, W, H, P }) => ({ dur: 6, draw(t) {
  const n = Math.min(50, Math.floor(t / 5.6 * 50) + 1), X = i => 34 + i * 17.2, Y = v => 320 - v * 170; ctx.clearRect(0, 0, W, H);
  seg(ctx, 16, Y(0), W - 16, Y(0), P.ink, 3); let miss = 0;
  for (let i = 0; i < n; i++) { const [m, h] = CI[i], bad = Math.abs(m) > h; miss += bad; const c = bad ? P.rose : P.green; seg(ctx, X(i), Y(m - h), X(i), Y(m + h), c, bad ? 9 : 6); dot(ctx, X(i), Y(m), bad ? 8 : 6, c); }
  txt(ctx, `${n - miss} hit the true mean`, 20, 630, `700 32px ${P.sans}`, P.green); txt(ctx, `${miss} miss`, W - 20, 630, `700 32px ${P.sans}`, P.rose, 'right');
} }));
