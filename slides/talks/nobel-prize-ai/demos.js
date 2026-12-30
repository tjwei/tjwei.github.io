/* Animations of this deck. Everything shown is computed here from the formula or the table on the slide. */
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const kit = (c, P) => ({
  text(s, x, y, size = 26, color = P.ink, align = 'left', weight = 500, font = P.sans) { c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); },
  line(pts, color, w = 4, dash = []) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
  dot(x, y, r, color, ring) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); if (ring) { c.strokeStyle = ring; c.lineWidth = 3; c.stroke(); } },
  box(x, y, w, h, r, fill, stroke, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } },
});

/* 5x7 letters and small pictures drawn with characters: # = +1, . = -1 */
const bits = rows => rows.flatMap(r => [...r].map(c => c === '#' ? 1 : -1));

/* 2D Ising model, Metropolis updates at three temperatures (J = 1, k = 1, critical temperature 2.27) */
demo('ising', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), n = 44, Ts = [1.4, 2.27, 5], M = 260, s = 11; let st, done;
  const reset = () => { done = 0; const r = rand(12), init = Array.from({ length: n * n }, () => r() < .5 ? 1 : -1); st = Ts.map((T, i) => ({ T, r: rand(20 + i), a: init.slice() })); };
  const sweep = o => { for (let q = 0; q < n * n; q++) { const x = Math.floor(o.r() * n), y = Math.floor(o.r() * n), i = y * n + x, a = o.a, d = 2 * a[i] * (a[y * n + (x + 1) % n] + a[y * n + (x + n - 1) % n] + a[(y + 1) % n * n + x] + a[(y + n - 1) % n * n + x]); if (d <= 0 || o.r() < Math.exp(-d / o.T)) a[i] = -a[i]; } };
  reset();
  return { dur: 9, reset, draw(t) {
    const goal = Math.round(M * (t / 9) ** 1.5); if (goal < done) reset(); while (done < goal) { st.forEach(sweep); done++; }
    c.clearRect(0, 0, W, H);
    st.forEach((o, j) => { const ox = 40 + j * 570, oy = 62; k.text(['低溫', '臨界溫度', '高溫'][j] + `　T = ${o.T}`, ox, 38, 32, [P.blue, P.violet, P.rose][j], 'left', 700); c.fillStyle = '#e6eef8'; c.fillRect(ox, oy, n * s, n * s); c.fillStyle = P.blue; o.a.forEach((v, i) => { if (v > 0) c.fillRect(ox + (i % n) * s, oy + Math.floor(i / n) * s, s, s); }); const m = Math.abs(o.a.reduce((x, y) => x + y, 0)) / n / n; k.text(`磁化強度 |m| = ${m.toFixed(2)}`, ox, oy + n * s + 44, 30, P.ink, 'left', 650); });
    k.text(`第 ${done} 輪`, W - 40, 38, 28, P.muted, 'right');
  } };
});

/* Hopfield network: Hebbian weights from three pictures, one random unit updated at a time, energy E = -1/2 s'Ws */
demo('hopfield', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), w = 10, h = 12, N = w * h, pat = [
    ['..........', '..########', '..########', '......##..', '......##..', '......##..', '......##..', '......##..', '.##...##..', '.##...##..', '..######..', '...####...'],
    ['##......##', '###.....##', '####....##', '##.##...##', '##.##...##', '##..##..##', '##..##..##', '##...##.##', '##...##.##', '##....####', '##.....###', '##......##'],
    ['....##....', '....##....', '....##....', '.########.', '##......##', '##.#..#.##', '##......##', '##.####.##', '.########.', '...#..#...', '.###..###.', '..........']].map(bits);
  const Wt = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => i === j ? 0 : pat.reduce((q, p) => q + p[i] * p[j], 0) / N));
  const E = s => { let e = 0; for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) e -= Wt[i][j] * s[i] * s[j]; return e; };
  const r = rand(9), s0 = pat[0].map(v => r() < .24 ? -v : v), run = [{ s: s0, E: E(s0), i: -1 }], order = [];
  for (let q = 0; q < 3; q++) { const o = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } order.push(...o); }
  let s = s0; order.forEach((i, n) => { const f = Wt[i].reduce((q, v, j) => q + v * s[j], 0), v = f >= 0 ? 1 : -1; if (v !== s[i]) { s = s.slice(); s[i] = v; run.push({ s, E: E(s), i, n: n + 1 }); } });

  const grid = (a, x, y, d, col, hot) => a.forEach((v, i) => { const X = x + (i % w + .5) * d, Y = y + (Math.floor(i / w) + .5) * d; k.dot(X, Y, d * .4, v > 0 ? col : '#fff'); c.beginPath(); c.arc(X, Y, d * .4, 0, 7); c.strokeStyle = i === hot ? P.rose : v > 0 ? col : '#b9cbc5'; c.lineWidth = i === hot ? 6 : 2; c.stroke(); });
  return { dur: 7, draw(t) {
    const m = Math.min(run.length - 1, Math.max(0, Math.floor((t - .9) / 5.4 * run.length))), q = run[m]; c.clearRect(0, 0, W, H);
    k.text('輸入（24% 機率翻轉）', 20, 34, 28, P.muted, 'left', 650); grid(s0, 20, 60, 32, '#7d938d');
    k.text('網路現在的狀態', 430, 34, 30, P.green, 'left', 700); grid(q.s, 430, 60, 44, P.green, t < 6.4 ? q.i : -1);
    const x0 = 980, x1 = W - 60, y0 = 330, e0 = run[0].E, e1 = run.at(-1).E, X = i => x0 + (x1 - x0) * i / (run.length - 1), Y = e => 80 + (e0 - e) / (e0 - e1) * 230;
    k.text('能量 E', x0, 34, 30, P.blue, 'left', 700); k.text(q.E.toFixed(1), x0 + 130, 34, 32, P.blue, 'left', 780); k.line([[x0, 60], [x0, y0], [x1, y0]], P.muted, 3); k.line(run.slice(0, m + 1).map((o, i) => [X(i), Y(o.E)]), P.blue, 6); k.dot(X(m), Y(q.E), 12, P.blue, '#fff'); k.text('翻轉次數', x1, y0 + 36, 26, P.muted, 'right');
    k.text('和三個記憶的重疊程度', x0, 408, 28, P.ink, 'left', 650);
    pat.forEach((p, j) => { const ov = p.reduce((a, v, i) => a + v * q.s[i], 0) / N, x = x0 + j * 225; grid(p, x, 428, 9.4, j ? '#9db3ac' : P.green); k.text(Math.round(ov * 100) + '%', x + 106, 496, 34, j ? P.muted : P.green, 'left', 750); });
  } };
});

/* Energy landscape: a height map drawn row by row, and a ball that follows the negative gradient */
demo('landscape', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), B = [[.2, .3, .10, .55], [.42, .16, .09, .8], [.72, .2, .09, .62], [.9, .42, .09, .6], [.1, .7, .1, .42], [.5, .5, .1, .5], [.6, .82, .09, .28], [.92, .8, .1, .4], [.3, .55, .13, -.42], [.74, .58, .13, -.75], [.28, .9, .08, .3]];
  const f = (x, y) => B.reduce((q, [a, b, s, h]) => q + h * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / 2 / s / s), 0), path = [[.56, .36]];
  for (let i = 0; i < 900; i++) { const [x, y] = path.at(-1), e = 1e-4, gx = (f(x + e, y) - f(x - e, y)) / 2 / e, gy = (f(x, y + e) - f(x, y - e)) / 2 / e; path.push([x - .0016 * gx, y - .0016 * gy]); }
  const R = 30, S = (x, y, z) => [150 + x * 960 + (1 - y) * 70 - x * (1 - y) * 140, 200 + y * 330 - z * 190];
  return { dur: 6, draw(t) {
    c.clearRect(0, 0, W, H); const drop = Math.min(1, Math.max(0, (t - .3) / .9)), i = Math.round(900 * ease((t - 1.2) / 4.2)), p = path[i], z = f(...p), d = path.slice(0, i + 1);
    for (let q = 0; q <= R; q++) { const y = q / R, pts = []; for (let j = 0; j <= 120; j++) pts.push(S(j / 120, y, f(j / 120, y))); c.beginPath(); pts.forEach((a, j) => j ? c.lineTo(...a) : c.moveTo(...a)); const e = S(1, y, -1.6), g = S(0, y, -1.6); c.lineTo(e[0], q === R ? 640 : e[1]); c.lineTo(g[0], q === R ? 640 : g[1]); c.closePath(); c.fillStyle = q === R ? '#dcefe8' : '#fff'; c.fill(); k.line(pts, q === R ? P.ink : '#7f9c94', q === R ? 5 : 2.5); }
    c.clearRect(0, 600, W, 60);
    if (i > 1) k.line(d.map(a => S(a[0], a[1], f(...a))), P.rose, 8); const b = S(p[0], p[1], z); k.dot(b[0], b[1] - 12 - (1 - drop * drop) * 190, 19, P.blue, P.ink);
    k.line([[70, 590], [70, 130]], P.muted, 5); k.line([[56, 156], [70, 130], [84, 156]], P.muted, 5); c.save(); c.translate(48, 400); c.rotate(-Math.PI / 2); k.text('ENERGY LEVEL', 0, 0, 26, P.muted, 'center', 700); c.restore();
  } };
});

/* Boltzmann distribution over six energy levels: p(E) = exp(-E/T) / Z; the 60 balls sit at fixed quantiles */
demo('boltzmann', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), u = Array.from({ length: 60 }, (_, i) => (i + .5) / 60), Y = e => 540 - e * 88;
  return { dur: 7, draw(t) {
    const T = 6 * (.35 / 6) ** ease(t / 6.6), e = [0, 1, 2, 3, 4, 5].map(q => Math.exp(-q / T)), Z = e.reduce((a, b) => a + b), p = e.map(q => q / Z); c.clearRect(0, 0, W, H);
    let cum = 0; const cnt = [0, 0, 0, 0, 0, 0]; const lev = u.map(q => { let a = 0, i = 0; while (i < 5 && (a += p[i]) < q) i++; return i; });
    p.forEach((q, i) => { k.line([[150, Y(i)], [900, Y(i)]], P.ink, 5); k.text(`E = ${i}`, 130, Y(i) + 10, 30, P.muted, 'right', 650); k.box(1000, Y(i) - 40, 520 * q, 40, 8, P.green); k.text((100 * q).toFixed(1) + '%', 1016 + 520 * q, Y(i) - 11, 30, P.ink, 'left', 700); });
    lev.forEach(l => { const i = cnt[l]++, row = Math.floor(i / 30); k.dot(172 + (i % 30) * 24.4, Y(l) - 14 - row * 24, 11, P.blue); });
    k.text('60 顆球待在哪一層', 150, 30, 28, P.muted, 'left', 650); k.text('機率 p(E)', 1000, 30, 28, P.muted, 'left', 650);
    k.text(`T = ${T.toFixed(2)}`, W - 30, 34, 40, P.rose, 'right', 780);
  } };
});

/* Metropolis walk on a rugged curve: never uphill (T = 0) against slowly falling temperature */
demo('anneal', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), f = x => 1.1 * (x - .72) ** 2 * 3 + .32 * Math.cos(21 * x + .3) + .12 * Math.cos(47 * x), N = 700; let best = 0; for (let x = 0; x <= 1; x += .002) if (f(x) < f(best)) best = x;
  const walk = (seed, hot) => { const r = rand(seed); let x = .1; const o = [x]; for (let i = 0; i < N; i++) { const T = hot ? .9 * Math.exp(-6.5 * i / N) : 1e-9, y = x + (r() - .5) * .16; if (y > 0 && y < 1) { const d = f(y) - f(x); if (d <= 0 || r() < Math.exp(-d / T)) x = y; } o.push(x); } return o; };
  const rate = hot => { let a = 0; for (let i = 0; i < 200; i++) a += Math.abs(walk(1000 + i, hot).at(-1) - best) < .06; return a / 2; }, runs = [[walk(3, 0), rate(0)], [walk(11, 1), rate(1)]];
  return { dur: 8, draw(t) {
    const i = Math.round(N * Math.min(1, t / 7.4)), T = .9 * Math.exp(-6.5 * i / N); c.clearRect(0, 0, W, H);
    runs.forEach(([o, q], j) => { const ox = 30 + j * 860, X = x => ox + x * 760, Y = v => 400 - v * 150, col = j ? P.green : P.rose; k.text(j ? '模擬退火：先熱後冷' : '只准往下走', ox, 38, 34, col, 'left', 750); if (j) k.text(`T = ${T.toFixed(3)}`, ox + 760, 38, 32, P.amber, 'right', 750);
      const pts = []; for (let x = 0; x <= 1.0001; x += .005) pts.push([X(x), Y(f(x))]); c.beginPath(); pts.forEach((a, n) => n ? c.lineTo(...a) : c.moveTo(...a)); c.lineTo(X(1), 470); c.lineTo(X(0), 470); c.fillStyle = P.gray; c.fill(); k.line(pts, P.ink, 5);
      const v = f(best); k.line([[X(best), Y(v) + 14], [X(best), Y(v) + 44]], P.muted, 5); k.text('最低點', X(best), Y(v) + 76, 26, P.muted, 'center', 650);
      for (let n = Math.max(0, i - 36); n < i; n += 2) { c.globalAlpha = .06 + .3 * (n - i + 36) / 36; k.dot(X(o[n]), Y(f(o[n])) - 16, 10, col); } c.globalAlpha = 1; k.dot(X(o[i]), Y(f(o[i])) - 16, 17, col, '#fff');
      k.text('跑 200 次，走到最低點的比例', ox, 540, 28, P.muted, 'left', 600); k.text(q.toFixed(0) + '%', ox + 760, 546, 48, col, 'right', 780); });
  } };
});

/* Restricted Boltzmann machine, 9 visible and 10 hidden units, exact likelihood gradient over all 512 pictures */
demo('rbm', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), V = 9, Hn = 10, r = rand(2), data = new Set(); for (let m = 0; m < 8; m++) { let a = 0, b = 0; for (let i = 0; i < 9; i++) { if (m >> Math.floor(i / 3) & 1) a |= 1 << i; if (m >> (i % 3) & 1) b |= 1 << i; } data.add(a); data.add(b); }
  const D = [...data], st = Array.from({ length: 512 }, (_, s) => Array.from({ length: V }, (_, i) => s >> i & 1)), n = V * Hn + V + Hn, w = Float64Array.from({ length: n }, (_, i) => i < V * Hn ? .3 * (r() - .5) : 0), m1 = new Float64Array(n), m2 = new Float64Array(n), sig = x => 1 / (1 + Math.exp(-x)), snap = [];
  const field = (v, w) => { const o = new Float64Array(Hn); for (let j = 0; j < Hn; j++) { let q = w[V * Hn + V + j]; for (let i = 0; i < V; i++) if (v[i]) q += w[i * Hn + j]; o[j] = q; } return o; };
  const T = 300; for (let it = 0; it <= T; it++) {
    const F = st.map(v => field(v, w)), lp = st.map((v, s) => { let q = 0; for (let i = 0; i < V; i++) if (v[i]) q += w[V * Hn + i]; for (const x of F[s]) q += Math.log1p(Math.exp(x)); return q; }), mx = Math.max(...lp); let Z = 0; const p = lp.map(q => { const e = Math.exp(q - mx); Z += e; return e; }).map(q => q / Z);
    if (it % 10 === 0) snap.push({ it, p: D.map(s => p[s]), kl: D.reduce((q, s) => q - Math.log(p[s] * D.length) / D.length, 0), w: w.slice() });
    const g = new Float64Array(n); st.forEach((v, s) => { const q = (data.has(s) ? 1 / D.length : 0) - p[s]; if (Math.abs(q) < 1e-9) return; for (let j = 0; j < Hn; j++) { const h = q * sig(F[s][j]); g[V * Hn + V + j] += h; for (let i = 0; i < V; i++) if (v[i]) g[i * Hn + j] += h; } for (let i = 0; i < V; i++) if (v[i]) g[V * Hn + i] += q; });
    for (let i = 0; i < n; i++) { m1[i] = .9 * m1[i] + .1 * g[i]; m2[i] = .99 * m2[i] + .01 * g[i] * g[i]; w[i] += .08 * m1[i] / (1 - .9 ** (it + 1)) / (Math.sqrt(m2[i] / (1 - .99 ** (it + 1))) + 1e-8); }
  }
  snap.forEach((o, q) => { const g = rand(70 + q); o.dream = Array.from({ length: 10 }, () => { let v = Array.from({ length: V }, () => g() < .5 ? 1 : 0); for (let s = 0; s < 60; s++) { const h = [...field(v, o.w)].map(x => g() < sig(x) ? 1 : 0); v = v.map((_, i) => { let x = o.w[V * Hn + i]; for (let j = 0; j < Hn; j++) if (h[j]) x += o.w[i * Hn + j]; return g() < sig(x) ? 1 : 0; }); } return v; }); });
  const pic = (v, x, y, d, ok) => { v.forEach((b, i) => { c.fillStyle = b ? P.ink : '#fff'; c.fillRect(x + (i % 3) * d, y + Math.floor(i / 3) * d, d, d); }); k.box(x - 2, y - 2, 3 * d + 4, 3 * d + 4, 4, null, ok ? P.green : '#b9cbc5', ok ? 6 : 3); };
  return { dur: 8, draw(t) {
    const o = snap[Math.round((snap.length - 1) * (Math.min(1, t / 7.4)) ** 1.6)], tot = o.p.reduce((a, b) => a + b), y0 = 300; c.clearRect(0, 0, W, H);
    k.text(`第 ${o.it} 步`, 20, 38, 34, P.ink, 'left', 750); k.text('要學的 14 張 3×3 圖，模型給每一張的機率', 220, 38, 28, P.muted, 'left', 600);
    o.p.forEach((q, i) => { const x = 20 + i * 84; k.box(x, y0 - q * 2500, 60, q * 2500, [8, 8, 0, 0], P.blue); pic(st[D[i]], x, y0 + 18, 20); }); k.line([[10, y0], [1190, y0]], P.muted, 3); k.line([[10, y0 - 2500 / 14], [1190, y0 - 2500 / 14]], P.amber, 3, [10, 8]); k.text('目標 1/14', 1180, y0 - 2500 / 14 - 12, 26, P.amber, 'right', 700);
    k.text('14 張合計', 1290, 90, 28, P.muted, 'left', 650); k.text((100 * tot).toFixed(1) + '%', 1290, 166, 72, P.blue, 'left', 780); k.text('其他 498 張', 1290, 236, 28, P.muted, 'left', 650); k.text((100 - 100 * tot).toFixed(1) + '%', 1290, 288, 46, P.rose, 'left', 750);
    k.text('Gibbs sampling 抽出的圖（綠框：真的在那 14 張裡）', 20, 446, 28, P.ink, 'left', 650); o.dream.forEach((v, i) => pic(v, 24 + i * 134, 472, 32, data.has(v.reduce((q, b, j) => q | b << j, 0))));
  } };
});

/* Two trained networks from pinn.js */
demo('pinn', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), D = window.PINN;
  return { dur: 6.5, draw(t) {
    const i = Math.round((D.it.length - 1) * Math.min(1, t / 6)); c.clearRect(0, 0, W, H);
    [['data', '只看資料', P.rose], ['pinn', '資料＋物理方程式', P.green]].forEach(([key, name, col], j) => { const ox = 60 + j * 850, X = x => ox + x / 4 * 740, Y = v => 270 - Math.max(-1.5, Math.min(1.5, v)) * 150; k.text(name, ox, 36, 34, col, 'left', 750); k.text(`第 ${D.it[i]} 步`, ox + 740, 36, 28, P.muted, 'right');
      k.line([[ox, Y(0)], [ox + 740, Y(0)]], P.line, 3); k.line([[ox, 60], [ox, 500]], P.line, 3); k.line(D.t.map((x, q) => [X(x), Y(D.exact[q])]), '#a9bfb8', 6, [12, 12]); k.line(D.t.map((x, q) => [X(x), Y(D[key][i][q])]), col, 7);
      D.td.forEach((x, q) => k.dot(X(x), Y(D.ud[q]), 12, P.amber, '#fff')); k.text('t', ox + 740, Y(0) + 34, 28, P.muted, 'right'); const e = Math.sqrt(D.exact.reduce((s, v, q) => s + (v - D[key][i][q]) ** 2, 0) / D.t.length); k.text(`和真解的 RMS 誤差 ${e.toFixed(3)}`, ox, 540, 30, col, 'left', 700); });
  } };
});

/* The same field dh/dt = f(h, t): five Euler steps (a residual network) against a fine Runge-Kutta solution */
demo('node', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), f = (h, t) => .85 * h * Math.sin(1.1 * (t - 2.3)) + .45 * Math.sin(1.4 * h + .6 * t), starts = [-5, -3.4, -2, -.8, .8, 2, 3.4, 5];
  const euler = h => { const o = [[h, 0]]; for (let t = 0; t < 5; t++) { h += f(h, t); o.push([h, t + 1]); } return o; }, rk = h => { const o = [[h, 0]], d = .05; for (let i = 0; i < 100; i++) { const t = i * d, a = f(h, t), b = f(h + d * a / 2, t + d / 2), e = f(h + d * b / 2, t + d / 2), g = f(h + d * e, t + d); h += d * (a + 2 * b + 2 * e + g) / 6; o.push([h, t + d]); } return o; };
  return { dur: 5.5, draw(t) {
    const T = 5 * ease(t / 5); c.clearRect(0, 0, W, H);
    [['Residual Network', euler, P.blue], ['ODE Network', rk, P.green]].forEach(([name, sol, col], j) => { const ox = 90 + j * 830, w = 680, X = h => ox + (h + 8) / 16 * w, Y = d => 540 - d * 92; k.text(name, ox + w / 2, 40, 34, col, 'center', 750); c.save(); c.beginPath(); c.rect(ox, 66, w, 480); c.clip();
      for (let d = 0; d <= 5; d += j ? .5 : 1) for (let h = -7.6; h < 8; h += .8) { const v = f(h, d), a = Math.atan2(92 * 1, v * w / 16), L = 26, x = X(h), y = Y(d), q = Math.max(-1, Math.min(1, v / 2)); k.line([[x, y], [x + L * Math.cos(a), y - L * Math.sin(a)]], q > 0 ? `rgba(179,54,74,${.12 + .4 * q})` : `rgba(106,69,176,${.12 - .4 * q})`, 3); }
      starts.forEach(h => { const p = sol(h).filter(q => q[1] <= T + 1e-6), all = sol(h), n = p.length; if (n < all.length) { const a = all[n - 1], b = all[n], u = (T - a[1]) / (b[1] - a[1]); p.push([mix(a[0], b[0], u), T]); } k.line(p.map(q => [X(q[0]), Y(q[1])]), P.ink, 4); (j ? p.filter((_, i) => i % 10 === 0) : p).forEach(q => k.dot(X(q[0]), Y(q[1]), 7, P.ink)); k.dot(X(p.at(-1)[0]), Y(p.at(-1)[1]), 11, col); });
      c.restore(); k.box(ox, 66, w, 480, 4, null, P.muted, 3); for (let d = 0; d <= 5; d++) k.text(d, ox - 14, Y(d) + 9, 24, P.muted, 'right'); k.text('Input / Hidden / Output', ox + w / 2, 586, 26, P.muted, 'center'); if (!j) { c.save(); c.translate(34, 306); c.rotate(-Math.PI / 2); k.text('Depth', 0, 0, 26, P.muted, 'center'); c.restore(); } });
  } };
});

/* A continuous normalizing flow with an exact velocity field: the path x_t = (1-t) z + t x from a Gaussian to two moons */
demo('flow', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(8), K = 70, s = .11, C = Array.from({ length: K }, (_, i) => { const a = Math.PI * (i % 35 + .5) / 35; return i < 35 ? [1.25 * Math.cos(a) - .62, 1.25 * Math.sin(a) - .3] : [.62 - 1.25 * Math.cos(a), .3 - 1.25 * Math.sin(a)]; });
  const vel = (x, y, t) => { const v = (1 - t) ** 2 + (t * s) ** 2, a = (t * s * s - (1 - t)) / v; let W0 = 0, vx = 0, vy = 0, mn = 1e9; const d = C.map(([p, q]) => { const e = ((x - t * p) ** 2 + (y - t * q) ** 2) / 2 / v; if (e < mn) mn = e; return e; }); C.forEach(([p, q], i) => { const w = Math.exp(mn - d[i]); W0 += w; vx += w * (p + a * (x - t * p)); vy += w * (q + a * (y - t * q)); }); return [vx / W0, vy / W0]; };
  const G = () => { const u = Math.sqrt(-2 * Math.log(1 - r())), a = 2 * Math.PI * r(); return [u * Math.cos(a), u * Math.sin(a)]; }, M = 44, run = ([x, y]) => { const o = [[x, y]]; for (let i = 0; i < M; i++) { const t = i / M, h = 1 / M, [a, b] = vel(x, y, t), [p, q] = vel(x + h * a / 2, y + h * b / 2, t + h / 2); x += h * p; y += h * q; o.push([x, y]); } return o; };
  const pts = Array.from({ length: 340 }, () => run(G())), lines = []; for (let g = -2; g <= 2.01; g += .5) { const a = [], b = []; for (let q = -2; q <= 2.01; q += .125) { a.push(run([g, q])); b.push(run([q, g])); } lines.push(a, b); }
  const panel = (cx, i, title, col) => { const S = ([x, y]) => [cx + x * 118, 318 - y * 118]; k.box(cx - 258, 60, 516, 516, 14, '#fff', P.line, 3); c.save(); c.beginPath(); c.rect(cx - 256, 62, 512, 512); c.clip(); lines.forEach(l => k.line(l.map(q => S(q[i])), '#cfdcd8', 2.5)); pts.forEach(p => { const [x, y] = S(p[i]); k.dot(x, y, 5, p[0][0] < 0 ? P.blue : P.rose); }); c.restore(); k.text(title, cx, 40, 32, col, 'center', 720); };
  return { dur: 10, draw(t) {
    const u = t < 4.4 ? ease(t / 4) : t < 8.8 ? 1 - ease((t - 4.8) / 4) : .55 * ease((t - 8.8) / 1.1), i = Math.round(M * u); c.clearRect(0, 0, W, H);
    panel(270, 0, 'Latent space Z', P.blue); panel(1420, M, 'Data space X', P.green); panel(845, i, t < 4.6 ? 'Generation　x = f⁻¹(z)' : t < 8.8 ? 'Inference　z = f(x)' : '半路上', P.violet); k.box(588, 592, 514, 12, 6, '#e7efec'); k.box(588, 592, 514 * u, 12, 6, P.violet);
  } };
});

/* A small drawn picture as pixels in [-1, 1] and the DDPM forward process x_t = sqrt(a) x_0 + sqrt(1-a) noise */
const PUP = (() => { let o; return () => { if (o) return o; const n = 72, q = document.createElement('canvas'); q.width = q.height = n; const g = q.getContext('2d', { willReadFrequently: true }), e = (x, y, a, b, f, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = f; g.fill(); };
  const G = g.createLinearGradient(0, 0, 0, n); G.addColorStop(0, '#2b4a2c'); G.addColorStop(.45, '#4d7d3a'); G.addColorStop(1, '#7fb04a'); g.fillStyle = G; g.fillRect(0, 0, n, n); e(36, 55, 15, 15, '#f4f1ea'); e(28, 68, 6, 4, '#fff'); e(44, 68, 6, 4, '#fff'); e(36, 29, 16, 15, '#fffdf8'); e(20, 29, 5.5, 12, '#e4d9c6', .25); e(52, 29, 5.5, 12, '#e4d9c6', -.25); e(30, 27, 2.4, 2.8, '#1b1b1b'); e(42, 27, 2.4, 2.8, '#1b1b1b'); e(36, 34, 3.4, 2.6, '#1b1b1b'); g.strokeStyle = '#1b1b1b'; g.lineWidth = 1.2; g.beginPath(); g.arc(33.5, 37.5, 2.5, 0, 3.1); g.moveTo(41, 37.5); g.arc(38.5, 37.5, 2.5, 0, 3.1); g.stroke();
  const px = g.getImageData(0, 0, n, n).data, r = rand(12), x0 = [], z = []; for (let i = 0; i < n * n; i++) for (let j = 0; j < 3; j++) { x0.push(px[4 * i + j] / 127.5 - 1); z.push(Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())); } return o = { n, x0, z }; }; })();
const LIN = (() => { const a = [1]; for (let i = 0; i < 1000; i++) a.push(a[i] * (1 - (1e-4 + (.02 - 1e-4) * i / 999))); return a; })(), COS = Array.from({ length: 1001 }, (_, t) => { const f = q => Math.cos((q / 1000 + .008) / 1.008 * Math.PI / 2) ** 2; return Math.max(0, f(t) / f(0)); });
const noisy = a => { const { n, x0, z } = PUP(), q = document.createElement('canvas'); q.width = q.height = n; const g = q.getContext('2d'), m = g.createImageData(n, n), s = Math.sqrt(a), u = Math.sqrt(1 - a); for (let i = 0; i < n * n; i++) { for (let j = 0; j < 3; j++) m.data[4 * i + j] = 127.5 * (s * x0[3 * i + j] + u * z[3 * i + j] + 1); m.data[4 * i + 3] = 255; } g.putImageData(m, 0, 0); return q; };
const pup = (c, im, x, y, s) => { c.imageSmoothingEnabled = false; c.drawImage(im, x, y, s, s); };

demo('chain', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), nodes = [[130, 'T', 1000], [560, 't', 420], [980, 't−1', 380], [1500, '0', 0]], ims = nodes.map(n => noisy(LIN[n[2]]));
  const arrow = (x0, x1, y, col, e) => { if (e <= 0) return; const x = mix(x0, x1, e), d = x1 > x0 ? 1 : -1; k.line([[x0, y], [x, y]], col, 6); k.line([[x - 20 * d, y - 13], [x, y], [x - 20 * d, y + 13]], col, 6); };
  return { dur: 5, draw(t) {
    c.clearRect(0, 0, W, H); nodes.forEach(([x, s, n], i) => { const a = ease((t - (3 - i) * .55) * 2.2); c.globalAlpha = a; k.dot(x, 190, 62, i === 3 ? '#fff' : '#e3ebe8', P.ink); k.text('x', x - (s.length > 1 ? 26 : 10), 204, 46, P.ink, 'center', 750); k.text(s, x + (s.length > 1 ? 14 : 18), 218, 28, P.ink, 'center', 650); pup(c, ims[i], x - 95, 290, 190); k.box(x - 97, 288, 194, 194, 6, null, P.ink, 4); k.text(`t = ${n}`, x, 524, 28, P.muted, 'center', 600); c.globalAlpha = 1; });
    const q = ease((t - .3) / 1.8), p = ease((t - 2.8) / 1.8);
    [[1420, 1060], [900, 640], [480, 210]].forEach(([a, b], i) => arrow(a, b, 112, P.rose, Math.min(1, Math.max(0, q * 3 - i)))); [[210, 480], [640, 900], [1060, 1420]].forEach(([a, b], i) => arrow(a, b, 190, P.green, Math.min(1, Math.max(0, p * 3 - i))));
    if (q > .5) k.text('q：一步一步加雜訊', 770, 72, 32, P.rose, 'center', 720); if (p > .5) k.text('p：學著一步步還原', 770, 246, 29, P.green, 'center', 720);
  } };
});

demo('noise', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), n = 11, s = 142, ims = [LIN, COS].map(a => Array.from({ length: n }, (_, i) => noisy(a[i * 100])));
  return { dur: 5, draw(t) {
    c.clearRect(0, 0, W, H); const m = Math.min(n, 1 + Math.floor(t / 4.4 * n));
    ims.forEach((r, j) => { const y = 54 + j * 272; k.text(j ? 'cosine schedule' : 'linear schedule', 10, y - 14, 30, j ? P.green : P.blue, 'left', 720); r.slice(0, m).forEach((im, i) => { const x = 10 + i * (s + 10); pup(c, im, x, y, s); k.text((100 * (j ? COS : LIN)[i * 100]).toFixed(0) + '%', x + s / 2, y + s + 36, 26, P.ink, 'center', 650); }); });
    Array.from({ length: m }, (_, i) => k.text(`t=${i * 100}`, 10 + i * (s + 10) + s / 2, 560, 26, P.muted, 'center'));
  } };
});

/* A tiny world model: walk around (preferring places not tried yet), store what each move led to, then plan on the stored map only */
demo('world', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), map = ['..........', '.##..##...', '..#...#.#.', '..#.#...#.', '....##..#.', '.##.....#.'], w = 10, h = 6, wall = (x, y) => x < 0 || y < 0 || x >= w || y >= h || map[y][x] === '#', r = rand(37), D = [[1, 0], [0, 1], [-1, 0], [0, -1]], N = 190, goal = [9, 5], start = [0, 5];
  let [x, y] = [0, 0]; const seen = { '0,0': 1 }, log = [{ x, y }], cnt = {}; for (let i = 0; i < N; i++) { const o = D.map(d => [(cnt[[x + d[0], y + d[1]]] || 0) + r() * .9, d]).sort((a, b) => a[0] - b[0])[0][1], a = x + o[0], b = y + o[1]; cnt[[a, b]] = (cnt[[a, b]] || 0) + 1; if (wall(a, b)) { if (a >= 0 && b >= 0 && a < w && b < h) seen[[a, b]] ??= -(i + 1); } else { x = a; y = b; seen[[x, y]] ??= i + 1; } log.push({ x, y }); }
  const from = [x, y], Q = [from], prev = { [from]: null }; for (const p of Q) for (const d of D) { const q = [p[0] + d[0], p[1] + d[1]]; if (seen[q] > 0 && !(q in prev)) { prev[q] = p; Q.push(q); } } const plan = []; for (let p = goal; p; p = prev[p]) plan.unshift(p);
  const s = 74; return { dur: 10, draw(t) {
    const i = Math.round(N * Math.min(1, t / 5.6)), pl = ease((t - 6) / 1.4), go = Math.min(plan.length - 1, Math.floor(Math.max(0, t - 7.6) / 2 * plan.length)), me = t > 7.6 ? plan[go] : [log[i].x, log[i].y]; c.clearRect(0, 0, W, H);
    [30, 900].forEach((ox, j) => { k.text(j ? '腦中的世界（學到的模型）' : '真實世界', ox, 38, 32, j ? P.violet : P.green, 'left', 750);
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const v = seen[[a, b]], known = v && Math.abs(v) <= i + 1, W1 = map[b][a] === '#'; k.box(ox + a * s + 2, 62 + b * s + 2, s - 4, s - 4, 10, j && !known ? '#eef2f1' : W1 ? '#56716a' : j ? P.violetBg : P.greenBg); if (j && !known) k.text('?', ox + (a + .5) * s, 62 + (b + .5) * s + 11, 30, '#b4c4bf', 'center', 700); }
      const g = [ox + (goal[0] + .5) * s, 62 + (goal[1] + .5) * s]; k.line([[g[0] - 10, g[1] + 24], [g[0] - 10, g[1] - 26]], P.ink, 5); c.beginPath(); c.moveTo(g[0] - 8, g[1] - 26); c.lineTo(g[0] + 24, g[1] - 14); c.lineTo(g[0] - 8, g[1] - 2); c.fillStyle = P.rose; c.fill();
      if (j && pl > 0) k.line(plan.slice(0, 1 + Math.ceil(pl * (plan.length - 1))).map(p => [ox + (p[0] + .5) * s, 62 + (p[1] + .5) * s]), P.amber, 8, [14, 14]);
      const X = ox + (me[0] + .5) * s, Y = 62 + (me[1] + .5) * s; k.box(X - 22, Y - 20, 44, 40, 13, j ? '#dccff2' : '#fff', P.ink, 4); k.dot(X - 9, Y - 2, 4, P.ink); k.dot(X + 9, Y - 2, 4, P.ink); });
    k.text(t < 5.8 ? `到處亂走，記住每一步的結果：第 ${i} 步` : t < 7.6 ? '停下來，只在腦中規劃路線' : `照著計畫走，一次就到（${plan.length - 1} 步）`, 30, 562, 32, P.ink, 'left', 700);
  } };
});

/* The same room twice: turning the picture changes nothing in the room, only the player's idea of "down" */
demo('gate', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P);
  const room = (cx, cy, a) => { c.save(); c.translate(cx, cy); c.rotate(a); k.box(-250, -210, 500, 420, 18, P.gray, P.ink, 6); [[-90, -120], [30, 60], [-40, 130], [90, -60]].forEach(([x, y]) => k.box(x - 26, y - 26, 52, 52, 8, '#dbe8e2', '#9db3ac', 4)); k.box(236, -62, 26, 124, 6, P.rose, P.ink, 5); k.box(-262, -62, 26, 124, 6, P.green, P.ink, 5);
    [[-190, -70], [-196, 10], [-180, 86]].forEach(([x, y]) => { c.save(); c.translate(x, y); c.rotate(-a); k.dot(0, 0, 24, '#e8b04a', P.ink); k.dot(-8, -3, 3.5, P.ink); k.dot(8, -3, 3.5, P.ink); c.restore(); }); k.line([[-140, 10], [196, 10]], P.amber, 6, [14, 14]); k.line([[176, -6], [200, 10], [176, 26]], P.amber, 6); c.restore(); };
  return { dur: 4, draw(t) { const e = ease((t - .9) / 2.2); c.clearRect(0, 0, W, H); room(330, 330, 0); room(1050, 330, e * Math.PI / 2); k.text('敵人的門在對面', 330, 632, 34, P.ink, 'center', 700); c.globalAlpha = ease((t - 2.6) / .8); k.text('敵人的門在下方', 1050, 640, 34, P.rose, 'center', 750); c.globalAlpha = 1; } };
});

/* GSM-Symbolic: draw new names and numbers that satisfy x + y + z + ans = total */
demo('gsm', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(11), pick = a => a[Math.floor(r() * a.length)], ri = (a, b) => a + Math.floor(r() * (b - a));
  const S = [['Sophie', 'nephew', 31, 8, 9, 62]]; while (S.length < 7) { const s = [pick(['Olivia', 'Ming', 'Noah', 'Ada', 'Wei', 'Elena']), pick(['nephew', 'cousin', 'brother']), ri(10, 100), ri(10, 100), ri(10, 100), ri(100, 500)], a = s[5] - s[2] - s[3] - s[4]; if (a >= 10 && a < 200) S.push(s); }
  const C = { n: ['#d7eafb', P.blue], f: ['#fde3cf', '#8a4600'], x: ['#e2d8f7', P.violet], y: ['#fbd9de', P.rose], z: ['#fbeab5', '#7a5200'], t: ['#cdeedd', P.green] };
  const seg = s => [['When '], [s[0], 'n'], [' watches her '], [s[1], 'f'], [', she gets out a variety of toys for him.\n'], ['The bag of building blocks has '], [s[2], 'x'], [' blocks in it.\n'], ['The bin of stuffed animals has '], [s[3], 'y'], [' stuffed animals inside.\n'], ['The tower of stacking rings has '], [s[4], 'z'], [' multicolored rings on it.\n'], [s[0], 'n'], [' recently bought a tube of bouncy balls, bringing her total\n'], ['number of toys she bought for her '], [s[1], 'f'], [' up to '], [s[5], 't'], ['.\n'], ['How many bouncy balls came in the tube?']];
  return { dur: 9.1, draw(t) {
    const i = Math.min(6, Math.floor(t / 1.3)), u = ease((t / 1.3 - i) * 3), s = S[i]; c.clearRect(0, 0, W, H);
    k.box(2, 2, W - 4, 400, 22, P.gray, P.line); let x = 44, y = 58; const f = `500 31px ${P.sans}`;
    seg(s).forEach(([w, key]) => { w = String(w); const nl = w.endsWith('\n'); w = w.replace('\n', ''); c.font = f; const ww = c.measureText(w).width; if (key) { c.globalAlpha = i ? .25 + .75 * u : 1; k.box(x - 3, y - 33, ww + 16, 44, 9, C[key][0]); k.text(w, x + 5, y, 31, C[key][1], 'left', 600); c.globalAlpha = 1; x += ww + 12; } else { k.text(w, x, y, 31, P.body); x += ww; } if (nl) { x = 44; y += 52; } });
    const a = s[5] - s[2] - s[3] - s[4], parts = [[s[5], 't'], ['−', 0], [s[2], 'x'], ['−', 0], [s[3], 'y'], ['−', 0], [s[4], 'z'], ['=', 0], [a, 'a']]; x = 44;
    k.text(i ? `第 ${i} 題（隨機產生）` : 'GSM8K 原題', W - 30, 492, 32, P.muted, 'right', 600);
    parts.forEach(([v, key]) => { const w = key ? 128 : 56; if (key) { const [bg, fg] = key === 'a' ? [P.ink, '#fff'] : C[key]; k.box(x, 440, w, 78, 14, bg); k.text(v, x + w / 2, 494, 42, fg, 'center', 750); } else k.text(v, x + w / 2, 494, 44, P.muted, 'center', 600); x += w; });
  } };
});

/* Accuracy over the 50 sampled test sets, as normal curves with the mean and standard deviation printed in the paper's figure */
demo('levels', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), col = [P.green, P.blue, P.amber, P.rose], D = [['Gemma2-9b-it', [84.4, 2.4], [79.1, 3], [68.1, 4.8], [41.8, 6]], ['Phi-3.5-mini-instruct', [87.6, 2], [82.1, 3.4], [64.8, 5.4], [44.8, 6.3]], ['Phi-3-medium-128k-instruct', [89.6, 1.7], [82.5, 2.9], [75.8, 3.9], [53.1, 4.8]], ['GPT-4o-mini', [92.5, 1.6], [91.7, 2], [81.1, 3.1], [72.4, 4.6]], ['GPT-4o', [94.4, 1.6], [94.9, 1.9], [93.9, 2.6], [88, 3.4]], ['o1-mini', [94.9, 1.5], [94.5, 1.6], [94.3, 2.6], [89.1, 3.6]]];
  const w = W / 3, h = 300;
  return { dur: 6, draw(t) {
    c.clearRect(0, 0, W, H);
    D.forEach((d, i) => { const ox = (i % 3) * w + 20, oy = Math.floor(i / 3) * h, X = v => ox + (v - 25) / 77 * (w - 50), y0 = oy + 240; k.text(d[0], ox, oy + 36, 28, i ? P.ink : P.green, 'left', 700);
      k.line([[ox, y0], [ox + w - 50, y0]], P.muted, 3); [40, 60, 80, 100].forEach(v => k.text(v, X(v), y0 + 30, 22, P.muted, 'center'));
      d.slice(1).forEach(([m, s], j) => { const a = ease((t - j * 1.3) / 1.1); if (a <= 0) return; const pts = []; for (let v = Math.max(25, m - 3.4 * s); v <= Math.min(102, m + 3.4 * s); v += .4) pts.push([X(v), y0 - a * 280 / s * Math.exp(-(((v - m) / s) ** 2) / 2)]); c.globalAlpha = .16; c.beginPath(); pts.forEach((p, q) => q ? c.lineTo(...p) : c.moveTo(...p)); c.lineTo(pts.at(-1)[0], y0); c.lineTo(pts[0][0], y0); c.fillStyle = col[j]; c.fill(); c.globalAlpha = 1; k.line(pts, col[j], 4); });
    });
  } };
});
