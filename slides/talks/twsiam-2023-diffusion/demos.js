/* Animations of this deck. Everything is computed in the browser from the formulas on the slides, with fixed seeds,
   so every replay is the same. Click a picture to replay it. */
(() => {
/* ---------- small helpers ---------- */
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, seg = (t, a, b) => ease((t - a) / (b - a));
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
const range = n => Array.from({ length: n }, (_, i) => i);
const kit = (c, P) => ({
  text(s, x, y, size = 26, color = P.ink, align = 'left', weight = 500, font = P.sans) { c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); },
  line(pts, color, w = 4, dash = []) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
  dot(x, y, r, color, ring, w = 3) { c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, TAU); if (color) { c.fillStyle = color; c.fill(); } if (ring) { c.strokeStyle = ring; c.lineWidth = w; c.stroke(); } },
  box(x, y, w, h, r, fill, stroke, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } },
  arrow(a, b, color, w = 4, h = 12) { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 1) return; h = Math.min(h, d * .7); this.line([a, [b[0] - Math.cos(t) * h, b[1] - Math.sin(t) * h]], color, w); c.beginPath(); c.moveTo(...b); for (const q of [2.65, -2.65]) c.lineTo(b[0] + h * 1.3 * Math.cos(t + q), b[1] + h * 1.3 * Math.sin(t + q)); c.closePath(); c.fillStyle = color; c.fill(); },
});
const PLANE = (W, H, s, ox = W / 2, oy = H / 2) => (x, y) => [ox + x * s, oy - y * s];

/* ---------- exact diffusion on small data sets ----------
   Data = a mixture of Gaussians, M = {m: [[x, y], …], w: [weights], s: width}.
   With x_t = √ᾱ x0 + √(1-ᾱ) ε the best denoiser E[x0 | x_t] and the score have closed forms, so nothing here is a trained network. */
const E_ = new Float64Array(512);
const post = (x, y, ab, M) => { const a = Math.sqrt(ab), v = ab * M.s * M.s + 1 - ab, k = a * M.s * M.s / v, n = M.m.length, X_ = M.X ||= Float64Array.from(M.m, p => p[0]), Y_ = M.Y ||= Float64Array.from(M.m, p => p[1]); let best = 1e9, W = 0, X = 0, Y = 0;
  for (let i = 0; i < n; i++) { const p = x - a * X_[i], q = y - a * Y_[i], e = (p * p + q * q) / 2 / v; E_[i] = e; if (e < best) best = e; }
  for (let i = 0; i < n; i++) { const d = best - E_[i]; if (d < -16) continue; const w = (M.w ? M.w[i] : 1) * Math.exp(d); W += w; X += w * X_[i]; Y += w * Y_[i]; }
  X /= W; Y /= W; return [X + k * (x - a * X), Y + k * (y - a * Y)]; };
const score = (x, y, ab, M) => { const [p, q] = post(x, y, ab, M), a = Math.sqrt(ab); return ab === 1 ? scoreData(x, y, M) : [(a * p - x) / (1 - ab), (a * q - y) / (1 - ab)]; };
const scoreData = (x, y, M) => { let W = 0, X = 0, Y = 0; M.m.forEach((m, i) => { const w = (M.w ? M.w[i] : 1) * Math.exp(-((x - m[0]) ** 2 + (y - m[1]) ** 2) / 2 / M.s ** 2); W += w; X += w * (m[0] - x); Y += w * (m[1] - y); }); return W < 1e-280 ? [0, 0] : [X / W / M.s ** 2, Y / W / M.s ** 2]; };
const dens = (x, y, M) => M.m.reduce((q, m, i) => q + (M.w ? M.w[i] : 1 / M.m.length) * Math.exp(-((x - m[0]) ** 2 + (y - m[1]) ** 2) / 2 / M.s ** 2), 0) / TAU / M.s ** 2;
/* linear β schedule of DDPM: 1e-4 … 0.02 over 1000 steps */
const AB = (() => { const o = [1]; for (let t = 1; t <= 1000; t++) o.push(o[t - 1] * (1 - (1e-4 + (.02 - 1e-4) * (t - 1) / 999))); return o; })();
/* ancestral sampling on a coarser grid of N steps; returns every stage of every particle */
const reverse = (M, n, N, seed, D = (x, y, ab) => post(x, y, ab, M)) => { const g = gauss(rng(seed)), ts = range(N + 1).map(i => Math.round(1000 * (1 - i / N) ** 1.5)), run = [range(n).map(() => [g(), g()])], hat = [];
  for (let i = 0; i < N; i++) { const a0 = AB[ts[i]], a1 = AB[ts[i + 1]], al = a0 / a1, be = 1 - al, sd = Math.sqrt(be * (1 - a1) / (1 - a0)), h = [];
    run.push(run[i].map(([x, y]) => { const [p, q] = D(x, y, a0); h.push([p, q]); const c0 = Math.sqrt(a1) * be / (1 - a0), c1 = Math.sqrt(al) * (1 - a1) / (1 - a0); return [c0 * p + c1 * x + sd * g(), c0 * q + c1 * y + sd * g()]; })); hat.push(h); }
  hat.push(run[N]); return { run, hat, ts }; };
const at = (run, u) => { const k = clamp(u) * (run.length - 1), i = Math.min(run.length - 2, Math.floor(k)); return run[i].map((p, j) => [mix(p[0], run[i + 1][j][0], k - i), mix(p[1], run[i + 1][j][1], k - i)]); };

/* data sets, all scaled to about unit variance */
const SPIRAL = { s: .05, m: range(110).map(i => { const a = 2 + 10.6 * Math.sqrt(i / 109), r = a / 12.6 * 2.05; return [r * Math.cos(a), r * Math.sin(a)]; }) };
const arcPts = (x, y, rx, ry, a, b, n) => range(n).map(i => { const q = mix(a, b, i / (n - 1)); return [x + rx * Math.cos(q), y + ry * Math.sin(q)]; });
const lin = (x0, y0, x1, y1, n) => range(n).map(i => [mix(x0, x1, i / (n - 1)), mix(y0, y1, i / (n - 1))]);
const CAT = { s: .025, m: [...arcPts(0, -.1, 1.45, 1.2, -.32 * Math.PI, 1.32 * Math.PI, 70), ...arcPts(0, -.1, 1.45, 1.2, 1.42 * Math.PI, 1.58 * Math.PI, 10), ...lin(-1.32, .42, -1.2, 1.75, 16), ...lin(-1.2, 1.75, -.36, 1.08, 14), ...lin(1.32, .42, 1.2, 1.75, 16), ...lin(1.2, 1.75, .36, 1.08, 14), ...arcPts(-.55, .2, .13, .17, 0, TAU, 12), ...arcPts(.55, .2, .13, .17, 0, TAU, 12), ...lin(-.1, -.2, .1, -.2, 4), ...arcPts(-.2, -.42, .2, .16, Math.PI, TAU, 9), ...arcPts(.2, -.42, .2, .16, Math.PI, TAU, 9), ...lin(-.95, -.25, -1.95, -.1, 11), ...lin(-.95, -.45, -1.95, -.55, 11), ...lin(.95, -.25, 1.95, -.1, 11), ...lin(.95, -.45, 1.95, -.55, 11)] };
const HILLS = { s: .52, m: [[-1.25, -.55], [1.15, .75], [.95, -1.05]], w: [.45, .35, .2] };

/* noise turns into a drawing: ancestral sampling with the exact denoiser of the cat drawing */
demo('hero', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), S = PLANE(W, H, H / 5.4, W / 2, H * .47), R = reverse(CAT, 420, 60, 3);
  return { dur: 6, draw(t) { const u = clamp((t - .5) / 4.8); c.clearRect(0, 0, W, H); at(R.run, u).forEach((p, i) => k.dot(...S(...p), 5.5, [P.green, P.green, P.blue, P.amber][i % 4]));
    const n = Math.round(mix(1000, 0, 1 - (1 - u) ** 1.5)); k.text(`t = ${n}`, W / 2, H - 14, 34, P.muted, 'center', 650, P.mono); } };
});

/* density of three hills, then its score field */
const hills = (c, W, H, S, M, P) => { const n = 5, top = Math.max(...M.m.map(m => dens(...m, M))), L = [.08, .22, .4, .6, .8], inv = (X, Y) => { const o = S(0, 0), u = S(1, 0)[0] - o[0]; return [(X - o[0]) / u, (o[1] - Y) / u]; };
  const shade = ['#f2faf6', '#ddf1e8', '#c3e5d7', '#a3d5c2', '#7fc2aa'];
  for (let Y = 0; Y < H; Y += n) for (let X = 0; X < W; X += n) { const d = dens(...inv(X + n / 2, Y + n / 2), M) / top; let i = -1; L.forEach((l, j) => { if (d > l) i = j; }); if (i >= 0) { c.fillStyle = shade[i]; c.fillRect(X, Y, n + .5, n + .5); } } };
const still = (W, H, paint) => { const o = document.createElement('canvas'); o.width = W; o.height = H; paint(o.getContext('2d')); return o; };
demo('field', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), S = PLANE(W, H, 150), bg = still(W, H, x => hills(x, W, H, S, HILLS, P)), G = []; for (let x = -2.9; x <= 2.95; x += .345) for (let y = -1.95; y <= 1.96; y += .345) { const [a, b] = scoreData(x, y, HILLS), d = Math.hypot(a, b), l = .3 * d / (d + 2.2); G.push([x, y, a / d * l, b / d * l, Math.hypot(x, y)]); }
  return { dur: 4, draw(t) { c.clearRect(0, 0, W, H); c.drawImage(bg, 0, 0); G.forEach(([x, y, a, b, r]) => { const u = seg(t, .5 + r * .55, 1.3 + r * .55); if (u > .05) k.arrow(S(x, y), S(x + a * u, y + b * u), P.ink, 3, 10); });
    HILLS.m.forEach(m => k.dot(...S(...m), 8, P.rose, '#fff')); } };
});

/* Langevin dynamics: x ← x + ε · score + √(2ε) z */
demo('langevin', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), S = PLANE(W, H, 150), bg = still(W, H, x => hills(x, W, H, S, HILLS, P)), e = .012, N = 320, r = rng(8), g = gauss(r), col = [P.blue, P.rose, P.amber, P.violet], run = [[-2.6, 1.7], [2.7, 1.8], [2.5, -1.7], [-2.7, -1.75]].map(s => { const o = [s]; for (let i = 0; i < N; i++) { const [x, y] = o[i], [a, b] = scoreData(x, y, HILLS); o.push([x + e * a + Math.sqrt(2 * e) * g(), y + e * b + Math.sqrt(2 * e) * g()]); } return o; });
  return { dur: 9, draw(t) { const i = Math.floor(N * clamp((t - .4) / 8.2)); c.clearRect(0, 0, W, H); c.drawImage(bg, 0, 0);
    run.forEach((o, j) => { c.globalAlpha = .45; k.line(o.slice(0, i + 1).map(p => S(...p)), col[j], 2.5); c.globalAlpha = 1; k.dot(...S(...o[0]), 7, '#fff', col[j], 4); k.dot(...S(...o[i]), 13, col[j], '#fff'); });
    k.box(W / 2 - 95, H - 58, 190, 48, 12, '#ffffffe6', P.line); k.text(`step ${i}`, W / 2 - 77, H - 24, 28, P.ink, 'left', 650, P.mono); } };
});

/* the same sampler on two separate clusters, without and with a decreasing sequence of noise levels */
demo('anneal', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), M = { s: .35, m: [[-2, -1.1], [2, 1.1]], w: [.8, .2] }, n = 420, blur = q => ({ m: M.m, w: M.w, s: Math.hypot(M.s, q) });
  const run = noisy => { const r = rng(5), g = gauss(r), sig = noisy ? range(10).map(i => 4 * .005 ** (i / 9)) : range(10).map(() => 0); let p = range(n).map(() => [(r() - .5) * 7, (r() - .5) * 5.6]); const o = [p], lv = [sig[0]];
    sig.forEach(q => { const B = blur(q), e = .3 * B.s ** 2; for (let i = 0; i < 40; i++) { p = p.map(([x, y]) => { const [a, b] = scoreData(x, y, B); return [x + e / 2 * a + Math.sqrt(e) * g(), y + e / 2 * b + Math.sqrt(e) * g()]; }); if (i % 4 === 3) { o.push(p); lv.push(q); } } }); return { o, lv }; };
  const A = [run(false), run(true)], w = W / 2 - 20;
  return { dur: 7.5, draw(t) { const u = clamp((t - .5) / 6.4); c.clearRect(0, 0, W, H); A.forEach((a, j) => { const ox = j * (w + 40), S = PLANE(w, H, 84, ox + w / 2, H / 2 + 6), i = Math.round(u * (a.o.length - 1)); k.box(ox + 2, 62, w - 4, H - 140, 18, P.gray, P.line); M.m.forEach(m => k.dot(...S(...m), 62, j ? P.greenBg : P.roseBg, j ? '#bfe0d3' : '#f2c9cf'));
    c.save(); c.beginPath(); c.roundRect(ox + 2, 62, w - 4, H - 140, 18); c.clip(); at(a.o, u).forEach(p => k.dot(...S(...p), 4.6, j ? P.green : P.rose)); c.restore();
    k.text(j ? 'Annealed: noise level σ from 4 down to 0.02' : 'Plain Langevin dynamics', ox + 6, 40, 30, j ? P.green : P.rose, 'left', 700); if (j) k.box(ox + w - 170, 72, 160, 46, 10, '#ffffffe6'), k.text(`σ = ${a.lv[i].toFixed(2)}`, ox + w - 24, 104, 28, P.muted, 'right', 650);
    const q = a.o[i].filter(p => p[0] * 2 + p[1] * 1.1 < 0).length / n; k.text(`lower-left cluster: ${Math.round(q * 100)}%`, ox + 6, H - 30, 32, P.ink, 'left', 700); k.text('true share 80%', ox + w - 8, H - 30, 30, P.muted, 'right', 600); }); } };
});

/* forward process on the spiral, exact samples from q(x_t | x_0) */
demo('forward', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), g = gauss(rng(31)), n = 440, S = PLANE(W, H, 88, W / 2, 262), stops = [0, .2, .45, 1], D = range(n).map(i => { const m = SPIRAL.m[i % 110]; return [m[0] + .05 * g(), m[1] + .05 * g(), g(), g(), i % 110]; }), hue = i => `hsl(${mix(165, 262, i / 109)} 62% 38%)`;
  /* the noise itself is a random walk, so points wander instead of moving on straight lines */
  const K = 60, walk = D.map(() => { const o = [[0, 0]]; for (let i = 1; i <= K; i++) { const a0 = AB[Math.round((i - 1) / K * 1000)], a1 = AB[Math.round(i / K * 1000)], f = Math.sqrt(a1 / a0), s = Math.sqrt(1 - a1 / a0), [x, y] = o[i - 1]; o.push([f * x + s * g(), f * y + s * g()]); } return o; });
  const place = u => { const q = u * K, i = Math.min(K - 1, Math.floor(q)), a = Math.sqrt(AB[Math.round(u * 1000)]); return D.map((d, j) => [a * d[0] + mix(walk[j][i][0], walk[j][i + 1][0], q - i), a * d[1] + mix(walk[j][i][1], walk[j][i + 1][1], q - i)]); };
  return { dur: 6.5, draw(t) { const u = clamp((t - .7) / 5.2); c.clearRect(0, 0, W, H); place(u).forEach((p, j) => k.dot(...S(...p), 5.5, hue(D[j][4]))); k.text(`t = ${Math.round(u * 1000)}`, W - 20, 40, 34, P.ink, 'right', 700, P.mono);
    stops.forEach((q, j) => { const ox = 14 + j * 202, Z = PLANE(186, 130, 23, ox + 93, 590); k.box(ox, 524, 186, 132, 12, P.gray, P.line); if (u + 1e-6 >= q) { c.save(); c.beginPath(); c.roundRect(ox, 524, 186, 132, 12); c.clip(); place(q).forEach((p, i) => k.dot(...Z(...p), 1.9, hue(D[i][4]))); c.restore(); } k.text(`t = ${q * 1000}`, ox + 93, 690, 24, P.muted, 'center', 600); }); } };
});

/* a small picture, 48 × 48, painted from a formula: hill, sun, boat */
const PIC = (() => { const n = 48, o = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n, y = j / n; let p = y < .62 ? [.72 + .2 * y, .87, .98] : [.2, .56 + .2 * (y - .62), .72]; if (Math.hypot(x - .74, y - .22) < .12) p = [.98, .78, .25]; if (y < .62 && y > .62 - .3 * Math.max(0, 1 - Math.abs(x - .22) / .26)) p = [.25, .62, .45]; if (y > .6 && y < .7 && x > .42 + (y - .6) * .7 && x < .78 - (y - .6) * .7) p = [.66, .2, .28]; if (x > .53 && x < .6 && y > .34 && y <= .6 || (x >= .6 && y > .36 && y < .58 && x < .6 + (y - .36) * .7)) p = x < .555 && x > .53 ? [.35, .25, .2] : [.98, .98, .95]; o.push(p.map(v => v * 2 - 1)); } return { n, o }; })();
const paint = (c, img, n, x, y, s) => { const d = s / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = img[j * n + i]; c.fillStyle = `rgb(${p.map(v => Math.round(clamp((v + 1) / 2) * 255)).join()})`; c.fillRect(x + i * d, y + j * d, d + .6, d + .6); } };
const NOISE = (() => { const g = gauss(rng(77)); return PIC.o.map(() => [g(), g(), g()]); })();
const noised = ab => PIC.o.map((p, i) => p.map((v, q) => Math.sqrt(ab) * v + Math.sqrt(1 - ab) * NOISE[i][q]));

/* q(x_t | x_0) jumps straight to any t */
demo('jump', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), x0 = 640, x1 = W - 40, y0 = H - 90, y1 = 60, X = t => mix(x0, x1, t / 1000), Y = v => mix(y0, y1, v), stops = [0, 120, 250, 450, 700, 1000, 300];
  return { dur: 9, draw(t) { const u = clamp((t - .4) / 8) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(u)), T = Math.round(mix(stops[i], stops[i + 1], ease((u - i) * 1.6))), ab = AB[T]; c.clearRect(0, 0, W, H); paint(c, noised(ab), 48, 20, 6, 484); k.box(20, 6, 484, 484, 4, null, P.line, 3); k.text(`t = ${T}`, 270, H - 22, 36, P.ink, 'center', 700, P.mono);
    k.line([[x0, y1 - 20], [x0, y0], [x1, y0]], P.muted, 3); [0, 250, 500, 750, 1000].forEach(q => k.text(q, X(q), y0 + 38, 24, P.muted, 'center')); [0, .5, 1].forEach(q => k.text(q, x0 - 14, Y(q) + 8, 24, P.muted, 'right')); k.line(range(101).map(q => [X(q * 10), Y(Math.sqrt(AB[q * 10]))]), P.green, 6); k.line(range(101).map(q => [X(q * 10), Y(Math.sqrt(1 - AB[q * 10]))]), P.rose, 6);
    k.line([[X(T), y0], [X(T), y1]], P.muted, 3, [6, 8]); k.dot(X(T), Y(Math.sqrt(ab)), 12, P.green, '#fff'); k.dot(X(T), Y(Math.sqrt(1 - ab)), 12, P.rose, '#fff'); k.text(`signal √ᾱ = ${Math.sqrt(ab).toFixed(2)}`, x1, Y(.62), 32, P.green, 'right', 700); k.text(`noise √(1−ᾱ) = ${Math.sqrt(1 - ab).toFixed(2)}`, x1, Y(.5), 32, P.rose, 'right', 700); } };
});

/* ancestral sampling: x_t next to the guess of x_0 made from it */
demo('ancestral', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), R = reverse(SPIRAL, 420, 60, 12), w = W / 2 - 20;
  return { dur: 7.5, draw(t) { const u = clamp((t - .6) / 6.2), i = Math.round(u * 60); c.clearRect(0, 0, W, H); [R.run, R.hat].forEach((r, j) => { const ox = j * (w + 40), S = PLANE(w, H, 118, ox + w / 2, H / 2 + 22); k.box(ox + 2, 58, w - 4, H - 62, 18, '#fff', P.line); c.save(); c.beginPath(); c.roundRect(ox + 2, 58, w - 4, H - 62, 18); c.clip(); at(r, u).forEach(p => k.dot(...S(...p), 5, j ? P.blue : P.green)); c.restore(); k.text(j ? 'x̂₀, the clean point guessed from xₜ' : 'xₜ', ox + 8, 38, 32, j ? P.blue : P.green, 'left', 700); }); k.text(`t = ${R.ts[i]}`, w - 12, 38, 30, P.muted, 'right', 650, P.mono); } };
});

/* ᾱ of the linear and the cosine schedule, and what the picture looks like along the way */
demo('schedules', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), f = t => Math.cos((t / 1000 + .008) / 1.008 * Math.PI / 2) ** 2, CO = t => clamp(f(t) / f(0)), x0 = 90, x1 = 700, y0 = H - 76, y1 = 40, X = t => mix(x0, x1, t / 1000), Y = v => mix(y0, y1, v), ts = range(7).map(i => Math.round(i / 6 * 1000)), s = 132;
  const strip = [t => AB[t], CO].map(a => ts.map(t => still(s, s, q => paint(q, noised(a(t)), 48, 0, 0, s))));
  return { dur: 5, draw(t) { const u = clamp((t - .3) / 4.2), T = u * 1000; c.clearRect(0, 0, W, H); k.line([[x0, y1 - 20], [x0, y0], [x1, y0]], P.muted, 3); [0, 500, 1000].forEach(q => k.text(q, X(q), y0 + 36, 24, P.muted, 'center')); [0, .5, 1].forEach(q => k.text(q, x0 - 14, Y(q) + 8, 24, P.muted, 'right')); k.text('ᾱₜ', x0 + 86, y1 + 4, 30, P.ink, 'left', 700); k.text('t', x1, y0 - 14, 30, P.ink, 'right', 700);
    [[q => AB[Math.round(q)], P.rose], [CO, P.green]].forEach(([a, col]) => { k.line(range(101).filter(q => q / 100 <= u + 1e-9).map(q => [X(q * 10), Y(a(q * 10))]), col, 6); k.dot(X(T), Y(a(T)), 10, col, '#fff'); });
    strip.forEach((r, j) => { const y = 74 + j * 260; k.text(j ? 'cosine' : 'linear', 780, y - 14, 32, j ? P.green : P.rose, 'left', 700); r.forEach((im, i) => { if (T + 1 >= ts[i]) c.drawImage(im, 780 + i * (s - 8), y, s - 14, s - 14); }); }); k.text('t = 0', 780, H - 20, 24, P.muted); k.text('t = 1000', 780 + 7 * (s - 8) - 8, H - 20, 24, P.muted, 'right'); } };
});

/* denoising score matching: the score at x is the weighted average of arrows towards √ᾱ·(data points) */
demo('dsm', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), M = { s: .0001, m: [[-1.5, .7], [-.9, -.8], [.2, 1.05], [1.05, .1], [.7, -1.15], [1.7, .95]] }, ab = .55, a = Math.sqrt(ab), v = 1 - ab, S = PLANE(W, H, 150, 470, H / 2), path = u => [-1 + 2.1 * u, .15 + .75 * Math.sin(u * 5)];
  return { dur: 8, draw(t) { const u = ease((t - .5) / 6.6), [x, y] = path(u), e = M.m.map(m => Math.exp(-((x - a * m[0]) ** 2 + (y - a * m[1]) ** 2) / 2 / v)), Z = e.reduce((p, q) => p + q), w = e.map(q => q / Z), each = M.m.map(m => [(a * m[0] - x) / v, (a * m[1] - y) / v]), avg = each.reduce((q, s, i) => [q[0] + w[i] * s[0], q[1] + w[i] * s[1]], [0, 0]), ex = score(x, y, ab, M); c.clearRect(0, 0, W, H);
    M.m.forEach((m, i) => { const q = S(a * m[0], a * m[1]); k.line([S(x, y), q], P.blue, 1.5 + 16 * w[i]); k.dot(...q, 15, '#fff', P.blue, 5); }); k.arrow(S(x, y), S(x + avg[0] * v, y + avg[1] * v), P.rose, 9, 24); k.dot(...S(x, y), 14, P.ink, '#fff');
    const X0 = 980; k.text('weight of each data point, given xₜ', X0, 46, 28, P.blue, 'left', 700); w.forEach((q, i) => { k.box(X0, 72 + i * 50, 440, 30, 8, P.blueBg); k.box(X0, 72 + i * 50, Math.max(440 * q, 3), 30, 8, P.blue); k.text((q * 100).toFixed(0) + '%', X0 + 456, 97 + i * 50, 26, P.ink, 'left', 650); });
    const f = q => `(${q.map(z => z.toFixed(2).replace('-', '−')).join(', ')})`; k.text('weighted average of the arrows', X0, 430, 28, P.rose, 'left', 700); k.text(f(avg), X0, 472, 32, P.ink, 'left', 650, P.mono); k.text('∇ log of the mixture density', X0, 530, 28, P.green, 'left', 700); k.text(f(ex), X0, 572, 32, P.ink, 'left', 650, P.mono); } };
});

/* 24 training points on a ring: the minimiser of the training loss against the true posterior mean, both exact */
demo('perfect', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), g0 = rng(21), g = gauss(g0), draw1 = () => { const a = TAU * g0(), r = 1.35 + .1 * g(); return [r * Math.cos(a), r * Math.sin(a)]; }, train = range(24).map(draw1), test = range(400).map(draw1), PF = { s: 1e-4, m: train }, ID = { s: .1, m: range(120).map(i => [1.35 * Math.cos(TAU * i / 120), 1.35 * Math.sin(TAU * i / 120)]) }, mean = [0, 1].map(q => train.reduce((a, p) => a + p[q], 0) / 24);
  const Ds = [(x, y, a) => post(x, y, a, PF), (x, y, a) => post(x, y, a, ID), () => mean], loss = (D, S) => { const h = gauss(rng(4)), J = Math.ceil(4000 / S.length); let q = 0; for (const p of S) for (let j = 0; j < J; j++) { const a = AB[1 + Math.floor(400 * (j + .5) / J)], x = Math.sqrt(a) * p[0] + Math.sqrt(1 - a) * h(), y = Math.sqrt(a) * p[1] + Math.sqrt(1 - a) * h(), d = D(x, y, a); q += (d[0] - p[0]) ** 2 + (d[1] - p[1]) ** 2; } return q / J / S.length; };
  const L = Ds.map(D => [loss(D, train), loss(D, test)]), R = [reverse(PF, 260, 60, 6), reverse(ID, 260, 60, 6)], w = 430, top = Math.max(...L.flat());
  return { dur: 7, draw(t) { const u = clamp((t - .5) / 5); c.clearRect(0, 0, W, H); R.forEach((r, j) => { const ox = j * (w + 30), S = PLANE(w, w, 112, ox + w / 2, 64 + w / 2); k.box(ox + 2, 64, w - 4, w, 18, '#fff', P.line); c.save(); c.beginPath(); c.roundRect(ox + 2, 64, w - 4, w, 18); c.clip(); at(r.run, u).forEach(p => k.dot(...S(...p), 5, j ? P.green : P.rose)); train.forEach(p => k.dot(...S(...p), 9, null, P.ink, 3)); c.restore(); k.text(j ? 'True score' : '“Perfect” on the training set', ox + 6, 42, 29, j ? P.green : P.rose, 'left', 700); });
    k.dot(16, w + 98, 9, null, P.ink, 3); k.text('training point', 36, w + 108, 26, P.muted);
    const X0 = 980, bw = 440, v = seg(t, 1, 3); k.text('Denoising loss, t from 1 to 400', X0, 42, 29, P.ink, 'left', 700); ['Perfect', 'True score', 'Mean'].forEach((s, i) => { const y = 74 + i * 142; k.text(s, X0, y + 24, 28, [P.rose, P.green, P.muted][i], 'left', 700); L[i].forEach((q, j) => { k.box(X0, y + 40 + j * 40, bw * q / top * v, 32, 6, j ? P.amber : P.blue); k.text(q.toFixed(2), X0 + bw * q / top * v + 12, y + 65 + j * 40, 26, P.ink, 'left', 650); }); }); k.box(X0, w + 84, 26, 26, 5, P.blue); k.text('training', X0 + 36, w + 106, 26, P.muted); k.box(X0 + 190, w + 84, 26, 26, 5, P.amber); k.text('testing', X0 + 226, w + 106, 26, P.muted); } };
});

/* classifier-free guidance on three overlapping classes: ε̃ = (1+w) ε(x|c) − w ε(x), deterministic sampler */
demo('guidance', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), col = [P.blue, P.green, P.amber], C = [[-1.05, -.6], [1.05, -.6], [0, 1.15]], sd = .55, ALL = { s: sd, m: C }, ONE = { s: sd, m: [C[2]] }, N = 60, ts = range(N + 1).map(i => Math.round(1000 * (1 - i / N) ** 1.5)), eps = (x, y, a, M) => { const [p, q] = post(x, y, a, M), s = Math.sqrt(a), v = Math.sqrt(1 - a); return [(x - s * p) / v, (y - s * q) / v]; };
  const run = w => { const g = gauss(rng(17)); let p = range(300).map(() => [g(), g()]); const o = [p]; for (let i = 0; i < N; i++) { const a = AB[ts[i]], b = AB[ts[i + 1]]; p = p.map(([x, y]) => { const u = eps(x, y, a, ALL), v = w === null ? u : eps(x, y, a, ONE), e = w === null ? u : [0, 1].map(q => (1 + w) * v[q] - w * u[q]); return [[x, e[0]], [y, e[1]]].map(([z, n]) => Math.sqrt(b) * (z - Math.sqrt(1 - a) * n) / Math.sqrt(a) + Math.sqrt(1 - b) * n); }); o.push(p); } return o; };
  const R = [null, 0, 1, 4].map(run), w = (W - 3 * 24) / 4, name = ['no class', 'w = 0', 'w = 1', 'w = 4'], sp = o => { const p = o.at(-1), m = [0, 1].map(q => p.reduce((a, b) => a + b[q], 0) / p.length); return Math.sqrt(p.reduce((a, b) => a + (b[0] - m[0]) ** 2 + (b[1] - m[1]) ** 2, 0) / p.length / 2); };
  return { dur: 6, draw(t) { const u = clamp((t - .5) / 4.8); c.clearRect(0, 0, W, H); R.forEach((r, j) => { const ox = j * (w + 24), S = PLANE(w, w, 62, ox + w / 2, 64 + w / 2 + 62), h = H - 130; k.box(ox + 2, 64, w - 4, h, 18, '#fff', P.line); C.forEach((m, i) => { k.dot(...S(...m), sd * 62 * 2, i === 2 || !j ? [P.blueBg, P.greenBg, P.amberBg][i] : P.gray); }); c.save(); c.beginPath(); c.roundRect(ox + 2, 64, w - 4, h, 18); c.clip(); at(r, u).forEach(p => k.dot(...S(...p), 4.6, j ? P.amber : P.ink)); c.restore(); k.text(name[j], ox + 6, 42, 32, j ? P.amber : P.ink, 'left', 700); if (t > 5.2) k.text(`spread ${sp(r).toFixed(2)}`, ox + w / 2, H - 18, 28, P.muted, 'center', 650); }); } };
});

/* ---------- added after checking the original pages ---------- */
/* the two-cluster picture of Song's blog: a weak cluster lower left, a strong one upper right */
const TWO = s => ({ s, m: [[-1.4, -1.4], [1.4, 1.4]], w: [.25, .75] });
const sampleTwo = (n, s, seed) => { const r = rng(seed), g = gauss(r); return range(n).map(() => { const m = r() < .25 ? -1.4 : 1.4; return [m + s * g(), m + s * g()]; }); };
const heat = (c, M, x0, y0, w, R) => { const n = 6, top = Math.max(...M.m.map(m => dens(...m, M))); for (let Y = 0; Y < w; Y += n) for (let X = 0; X < w; X += n) { const v = dens((X + n / 2) / w * 2 * R - R, R - (Y + n / 2) / w * 2 * R, M) / top; if (v > .02) { c.fillStyle = `rgba(168,90,0,${(.62 * v ** .7).toFixed(3)})`; c.fillRect(x0 + X, y0 + Y, Math.min(n, w - X) + .4, Math.min(n, w - Y) + .4); } } };
const arrows = (k, f, x0, y0, w, R, color, u = 1, n = 13, lw = 2.6) => { const q = 2 * R / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -R + q * (i + .5), y = -R + q * (j + .5), [a, b] = f(x, y), d = Math.hypot(a, b) || 1, l = q * .92 * d / (d + 1.6) * u, X = x0 + (x + R) / 2 / R * w, Y = y0 + (R - y) / 2 / R * w, s = w / 2 / R; k.arrow([X - a / d * l * s / 2, Y + b / d * l * s / 2], [X + a / d * l * s / 2, Y - b / d * l * s / 2], color, lw, 8); } };
const subText = (c, k, parts, x, y, size, color, align = 'center') => { const W = parts.map((p, i) => { c.font = `600 ${i % 2 ? size * .66 : size}px "KaTeX_Main",serif`; return c.measureText(p).width; }), tot = W.reduce((a, b) => a + b, 0); let X = align === 'center' ? x - tot / 2 : x; parts.forEach((p, i) => { k.text(p, X, y + (i % 2 ? size * .24 : 0), i % 2 ? size * .66 : size, color, 'left', 600, '"KaTeX_Main",serif'); X += W[i]; }); };

/* the chain x_T … x_0 of the note, the pictures are really noised with √ᾱ x0 + √(1-ᾱ) ε */
demo('chain', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), y = 210, X = [80, 640, 1080, W - 80], pics = [1000, 330, 230, 0].map(t => still(150, 150, q => paint(q, noised(AB[t]), 48, 0, 0, 150))), names = [['x', 'T'], ['x', 't'], ['x', 't−1'], ['x', '0']];
  return { dur: 4.5, draw(t, step) { c.clearRect(0, 0, W, H); const u = seg(t, .2, 1), v = seg(t, 1.2, 2.2);
    c.globalAlpha = u; k.box(535, 66, 650, 520, 26, null, P.muted, 3); c.globalAlpha = 1; k.text('Use the variational lower bound', 860, 40, 32, P.ink, 'center', 700);
    [[X[0] + 62, 280], [400, X[1] - 62], [X[2] + 62, 1284], [1400, X[3] - 62]].forEach(([a, b]) => k.arrow([a, y], [b, y], P.ink, 5, 16)); [340, 1342].forEach(x => k.text('· · ·', x, y + 10, 40, P.ink, 'center', 800));
    if (v > .02) k.arrow([X[1] + 62, y], [mix(X[1] + 62, X[2] - 62, v), y], P.green, 7, 20); subText(c, k, ['p', 'θ', '(x', 't−1', ' | x', 't', ')'], 860, y - 28, 38, P.green);
    names.forEach((n, i) => { k.dot(X[i], y, 58, i === 3 ? '#fff' : P.gray, P.ink, 5); subText(c, k, n, X[i], y + 14, 46, P.ink); });
    [0, 1, 2, 3].forEach(i => { const x = i === 0 ? X[0] - 80 : i === 3 ? X[3] - 70 : X[i] - 75; c.drawImage(pics[i], x, 420); k.box(x, 420, 150, 150, 6, null, P.line, 3); });
    const curve = (a, b, d, col, dash) => { c.beginPath(); c.moveTo(a, y + 64); c.bezierCurveTo(a + (b - a) * .15, y + d, b - (b - a) * .15, y + d, b, y + 64); c.strokeStyle = col; c.lineWidth = 5; c.setLineDash(dash); c.stroke(); c.setLineDash([]); };
    if (step > 0) { curve(X[2] - 30, X[1] + 30, 150, P.blue, [14, 10]); k.arrow([X[1] + 36, y + 84], [X[1] + 28, y + 60], P.blue, 5, 18); subText(c, k, ['q(x', 't', ' | x', 't−1', ')'], 860, y + 104, 34, P.blue); }
    if (step > 1) { c.fillStyle = '#fff'; c.fillRect(730, 392, 260, 150); subText(c, k, ['q(x', 't−1', ' | x', 't', ')'], 860, 450, 38, P.rose); k.text('is unknown', 860, 500, 32, P.rose, 'center', 700); } },
    final() { this.draw(4.5, 2); } };
});

/* data samples → scores → new samples */
demo('pipeline', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), w = 400, R = 3, M = TWO(.42), y0 = 60, xs = [10, W / 2 - w / 2, W - w - 10], D = sampleTwo(260, .42, 7), S = (p, i) => [xs[i] + (p[0] + R) / 2 / R * w, y0 + (R - p[1]) / 2 / R * w];
  const run = (() => { const r = rng(12), g = gauss(r), sig = range(10).map(i => 3 * .01 ** (i / 9)); let p = range(260).map(() => [(r() - .5) * 5.8, (r() - .5) * 5.8]); const o = [p]; sig.forEach(q => { const B = TWO(Math.hypot(.42, q)), e = .15 * B.s ** 2; for (let i = 0; i < 30; i++) { p = p.map(([x, y]) => { const [a, b] = scoreData(x, y, B); return [x + e * a + Math.sqrt(2 * e) * g(), y + e * b + Math.sqrt(2 * e) * g()]; }); if (i % 5 === 4) o.push(p); } }); return o; })();
  return { dur: 7, draw(t) { c.clearRect(0, 0, W, H); const u = seg(t, 1.2, 2.4), v = clamp((t - 3) / 3.6); ['Data samples', 'Scores', 'New samples'].forEach((s, i) => { k.box(xs[i], y0, w, w, 10, '#fff', P.line, 3); k.text(s, xs[i] + w / 2, 38, 34, [P.blue, P.ink, P.green][i], 'center', 700); });
    const pts = (a, i, col) => { c.save(); c.beginPath(); c.rect(xs[i], y0, w, w); c.clip(); a.forEach(p => k.dot(...S(p, i), 5, col)); c.restore(); }; pts(D, 0, P.blue); if (u > .03) arrows(k, (x, y) => scoreData(x, y, M), xs[1], y0, w, R, P.ink, u); if (t > 2.9) pts(at(run, v), 2, P.green);
    [['score', 'matching', 1.1], ['Langevin', 'dynamics', 2.7]].forEach(([a, b, s], i) => { if (t < s) return; const x = (xs[i] + w + xs[i + 1]) / 2; k.text(a, x, y0 + w / 2 - 74, 30, P.rose, 'center', 700); k.text(b, x, y0 + w / 2 - 38, 30, P.rose, 'center', 700); k.arrow([x - 70, y0 + w / 2], [x + 70, y0 + w / 2], P.rose, 10, 26); }); } };
});

/* a small score model fitted to samples: linear in 49 Gaussian bumps plus a quadratic, solved by score matching
   (minimise the mean of ½|s|² + div s over the samples; no true score is used for fitting) */
const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let q = i; q < n; q++) A[r][q] -= f * A[i][q]; b[r] -= f * b[i]; } } for (let i = n - 1; i >= 0; i--) { for (let q = i + 1; q < n; q++) b[i] -= A[i][q] * b[q]; b[i] /= A[i][i]; } return b; };
const fitScore = (pts, h) => { const C = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) C.push([i - 3, j - 3]); const B = C.length, K = B + 4, G = range(K).map(() => new Float64Array(K)), b = new Float64Array(K);
  for (const [x, y] of pts) { const gx = [], gy = []; C.forEach(([p, q], j) => { const dx = x - p, dy = y - q, r = (dx * dx + dy * dy) / h / h, e = Math.exp(-r / 2) / h / h; gx.push(-dx * e); gy.push(-dy * e); b[j] -= (r - 2) * e / pts.length; }); gx.push(1, 0, x, 0); gy.push(0, 1, 0, y); b[B + 2] -= 1 / pts.length; b[B + 3] -= 1 / pts.length; for (let i = 0; i < K; i++) for (let j = 0; j <= i; j++) G[i][j] += (gx[i] * gx[j] + gy[i] * gy[j]) / pts.length; }
  for (let i = 0; i < K; i++) { for (let j = 0; j < i; j++) G[j][i] = G[i][j]; G[i][i] += 1e-3; } const a = solve(G.map(r => [...r]), [...b]);
  return (x, y) => { let X = a[B] + a[B + 2] * x, Y = a[B + 1] + a[B + 3] * y; C.forEach(([p, q], j) => { const dx = x - p, dy = y - q, e = a[j] * Math.exp(-(dx * dx + dy * dy) / 2 / h / h) / h / h; X -= dx * e; Y -= dy * e; }); return [X, Y]; }; };
const threePanels = (s, n, h, title) => ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), w = 460, R = 3, y0 = 62, xs = [10, W / 2 - w / 2, W - w - 10], M = TWO(s), D = sampleTwo(n, s, 9), F = fitScore(D, h), T = (x, y) => scoreData(x, y, M), N = 15, q = 2 * R / N, bg = still(w, w, x => heat(x, M, 0, 0, w, R)), bad = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = -R + q * (i + .5), y = -R + q * (j + .5), a = F(x, y), b = T(x, y); bad.push([i, j, Math.hypot(a[0] - b[0], a[1] - b[1]) / (Math.hypot(...b) + 1 / s) > .35]); }
  return { dur: 4.5, draw(t) { c.clearRect(0, 0, W, H); const u = seg(t, .6, 1.6), v = seg(t, 1.6, 2.6), z = seg(t, 2.8, 4); c.drawImage(bg, xs[0], y0); c.save(); c.beginPath(); c.rect(xs[0], y0, w, w); c.clip(); D.slice(0, 400).forEach(p => k.dot(xs[0] + (p[0] + R) / 2 / R * w, y0 + (R - p[1]) / 2 / R * w, 3.4, P.blue)); c.restore();
    [1, 2].forEach(i => { c.globalAlpha = z; bad.forEach(([a, b, e]) => { c.fillStyle = e ? '#f2c9cf' : '#d3ecdf'; c.fillRect(xs[i] + a * w / N, y0 + (N - 1 - b) * w / N, w / N + .5, w / N + .5); }); c.globalAlpha = 1; });
    if (u > .03) arrows(k, T, xs[1], y0, w, R, P.ink, u, N); if (v > .03) arrows(k, F, xs[2], y0, w, R, P.ink, v, N);
    title.forEach((s, i) => { k.box(xs[i], y0, w, w, 4, null, P.line, 3); k.text(s, xs[i] + w / 2, 40, 34, P.ink, 'center', 700); });
    if (z > .5) { k.box(xs[1], H - 46, 30, 30, 6, '#d3ecdf', P.green); k.text('estimate is accurate', xs[1] + 44, H - 22, 28, P.green, 'left', 650); k.box(xs[2], H - 46, 30, 30, 6, '#f2c9cf', P.rose); k.text('estimate is inaccurate', xs[2] + 44, H - 22, 28, P.rose, 'left', 650); } } };
};
demo('raw', threePanels(.42, 500, 1, ['Data density', 'Data scores', 'Estimated scores']));
demo('perturbed', threePanels(1.2, 2000, 1.2, ['Perturbed density', 'Perturbed scores', 'Estimated scores']));

/* three noise levels: samples above, scores below */
demo('sigmas', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), w = 300, R = 3, sg = [.3, .7, 1.5], xs = [170, 670, W - w - 90], y1 = 62, y2 = 386, g = gauss(rng(41)), base = sampleTwo(330, .2, 15), z = base.map(() => [g(), g()]), Ms = sg.map(s => TWO(Math.hypot(.2, s))), bg = Ms.map(M => still(w, w, x => heat(x, M, 0, 0, w, R)));
  return { dur: 5, draw(t) { c.clearRect(0, 0, W, H); sg.forEach((s, i) => { const u = seg(t, .3 + i * .9, 1.5 + i * .9), v = seg(t, 3, 4.4), X = xs[i]; c.globalAlpha = u; c.drawImage(bg[i], X, y1); c.drawImage(bg[i], X, y2); c.globalAlpha = 1; subText(c, k, ['σ', String(i + 1)], X + w / 2, 42, 48, P.ink);
    c.save(); c.beginPath(); c.rect(X, y1, w, w); c.clip(); base.forEach((p, j) => k.dot(X + (p[0] + s * u * z[j][0] + R) / 2 / R * w, y1 + (R - p[1] - s * u * z[j][1]) / 2 / R * w, 3.6, P.blue)); c.restore(); if (v > .03) arrows(k, (x, y) => scoreData(x, y, Ms[i]), X, y2, w, R, P.ink, v, 11, 2.4); k.box(X, y1, w, w, 4, null, P.line, 3); k.box(X, y2, w, w, 4, null, P.line, 3); if (i < 2) k.text('<', (X + w + xs[i + 1]) / 2, 44, 50, P.ink, 'center', 600); });
    k.text('samples', 146, y1 + w / 2, 28, P.blue, 'right', 700); k.text('scores', 146, y2 + w / 2, 28, P.ink, 'right', 700); } };
});

/* forward and reverse SDE on one picture */
demo('sde', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), n = 8, s = 178, gap = (W - n * s) / (n - 1), ts = range(n).map(i => Math.round(1000 * (i / (n - 1)) ** 1.35)), im = ts.map(t => still(s, s, q => paint(q, noised(AB[t]), 48, 0, 0, s)));
  return { dur: 7, draw(t) { c.clearRect(0, 0, W, H); const u = t < 3.4 ? clamp((t - .3) / 2.8) * n : n, v = clamp((t - 3.9) / 2.8); im.forEach((q, i) => { const a = clamp(u - i); if (a > 0) { c.globalAlpha = a; c.drawImage(q, i * (s + gap), 30); c.globalAlpha = 1; } });
    const mark = t < 3.6 ? [Math.min(u, n) / n * W, P.blue, 1] : [W * (1 - v), P.green, -1]; const [x, col, d] = mark; k.line([[4, 12], [W - 4, 12]], '#c6dcf3', 6); k.line([[4, H - 12], [W - 4, H - 12]], '#bfe0d3', 6); if (d > 0) k.arrow([4, 12], [Math.max(30, x - 4), 12], col, 7, 22); else { k.arrow([4, 12], [W - 4, 12], P.blue, 7, 22); k.arrow([W - 4, H - 12], [Math.min(W - 30, x + 4), H - 12], col, 7, 22); } } };
});

/* loss curves of the experiment, values read from the original plots (step 0.05 on the horizontal axis) */
const LOSS = { x: range(20).map(i => .05 * (i + 1)),
  Mean: [899, 378, 215, 134, 86.5, 57.5, 39.7, 27.7, 20.2, 14.2, 10.2, 7.5, 5.5, 4, 3, 2.1, 1.6, 1.1, .7, .5],
  Perfect: [329, 137, 82, 51, 32.9, 23.1, 17.7, 13.7, 10.8, 8.7, 7.3, 5.5, 4.5, 3.4, 2.6, 2, 1.6, 1.1, .7, .5],
  Score: [51, 39, 32, 27, 22.6, 20.1, 17.8, 15.8, 13.7, 11.7, 9.8, 8, 6.7, 5.5, 4.7, 4.1, 3.6, 3.3, 3, 4.8] };
const axes = (c, k, P, b, xt, yt, X, Y) => { yt.forEach(v => { k.line([[b[0], Y(v)], [b[2], Y(v)]], P.line, 2); k.text(v, b[0] - 14, Y(v) + 9, 26, P.muted, 'right'); }); xt.forEach(v => { k.line([[X(v), b[3]], [X(v), b[3] + 10]], P.muted, 2); k.text(v.toFixed(1), X(v), b[3] + 42, 26, P.muted, 'center'); }); k.line([[b[0], b[1]], [b[0], b[3]], [b[2], b[3]]], P.muted, 3); };
const upTo = (xs, ys, u, X, Y) => { const q = u * (xs.length - 1), i = Math.floor(q), o = xs.slice(0, i + 1).map((x, j) => [X(x), Y(ys[j])]); if (i < xs.length - 1 && q > i) o.push([X(mix(xs[i], xs[i + 1], q - i)), Y(mix(ys[i], ys[i + 1], q - i))]); return o; };
demo('losses', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), col = { Mean: P.violet, Perfect: P.rose, Score: P.blue }, boxes = [[90, 40, 700, H - 60], [890, 40, W - 40, H - 60]], from = [0, 4], top = [950, 92];
  return { dur: 4.5, draw(t) { c.clearRect(0, 0, W, H); boxes.forEach((b, i) => { const X = v => mix(b[0] + 14, b[2], (v - (i ? .25 : .05)) / (i ? .75 : .95)), Y = v => mix(b[3], b[1], v / top[i]); axes(c, k, P, b, i ? [.3, .4, .5, .6, .7, .8, .9, 1] : [.2, .4, .6, .8, 1], i ? [0, 20, 40, 60, 80] : [0, 200, 400, 600, 800], X, Y);
    ['Mean', 'Perfect', 'Score'].forEach((n, j) => { const u = seg(t, .3 + j * .8 + i * .5, 1.8 + j * .8 + i * .5), xs = LOSS.x.slice(from[i]), ys = LOSS[n].slice(from[i]); if (u > 0) k.line(upTo(xs, ys, u, X, Y), col[n], 6); if (!i) { k.line([[430, 92 + j * 52], [486, 92 + j * 52]], col[n], 7); k.text(n, 504, 102 + j * 52, 32, col[n], 'left', 700); } });
    if (i) k.text('the same curves from 0.25 on', b[2], b[1] + 34, 28, P.muted, 'right', 600); }); } };
});
demo('bysize', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), b = [110, 36, W - 330, H - 60], xs = LOSS.x.slice(0, 8), X = v => mix(b[0] + 16, b[2], (v - .05) / .35), Y = v => mix(b[3], b[1], v / 860), C = [['100', '#4aa3d8', [806, 346, 189, 119, 76, 55, 40, 29]], ['300', '#c2649a', [677, 286, 159, 100, 67, 48, 35, 26]], ['1,000', P.amber, [582, 245, 135, 85, 59, 42, 31, 23]], ['3,000', '#4b7a22', [471, 200, 116, 72, 50, 36, 27, 21]], ['10,000', P.violet, [403, 169, 96, 61, 43, 31, 24, 19]], ['30,000', P.rose, [344, 149, 86, 54, 36, 26, 21, 17]], ['60,000', P.blue, [336, 142, 80, 52, 34, 24.5, 20, 16.6]]];
  return { dur: 5, draw(t) { c.clearRect(0, 0, W, H); axes(c, k, P, b, [.1, .2, .3, .4], [0, 200, 400, 600, 800], X, Y); C.forEach(([n, col, ys], i) => { const u = seg(t, .3 + i * .5, 1.5 + i * .5); if (u > 0) { k.line(upTo(xs, ys, u, X, Y), col, 6); k.dot(X(.05), Y(ys[0]), 9, col, '#fff'); const y = 70 + i * 62; k.line([[b[2] + 60, y], [b[2] + 112, y]], col, 8); k.text(`N = ${n}`, b[2] + 128, y + 11, 32, col, 'left', 700); } }); } };
});

})();
