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

/* pictures painted from formulas, any size: hill, sun, boat; opt.sun moves the sun, opt.x moves the boat */
const scene = (n, o = {}) => { const a = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / n, y = (j + .5) / n, bx = o.x || 0, sx = o.sun ?? .74; let p = y < .62 ? [.72 + .2 * y, .87, .98] : [.2, .56 + .2 * (y - .62), .72]; if (Math.hypot(x - sx, y - .22) < .12) p = [.98, .78, .25]; if (y < .62 && y > .62 - .3 * Math.max(0, 1 - Math.abs(x - .22) / .26)) p = [.25, .62, .45]; const q = x - bx;
  if (o.whale) { const w = Math.hypot((x - .6) / 1.7, y - .62); if (w < .11 && y < .68) p = [.27, .36, .62]; if (Math.hypot(x - .72, y - .59) < .014) p = [1, 1, 1]; if (Math.abs(x - .6 - .05 * Math.sin((.5 - y) * 26)) < .012 && y > .36 && y < .5) p = [.96, .99, 1]; if (Math.hypot((x - .36) / 1.1, (y - .52) / 1.3) < .045) p = [.27, .36, .62]; }
  else if (!o.empty) { if (y > .6 && y < .7 && q > .42 + (y - .6) * .7 && q < .78 - (y - .6) * .7) p = [.66, .2, .28]; if (q > .53 && q < .6 && y > .34 && y <= .6 || (q >= .6 && y > .36 && y < .58 && q < .6 + (y - .36) * .7)) p = q < .555 ? [.35, .25, .2] : [.98, .98, .95]; }
  a.push(p.map(v => v * 2 - 1)); } return a; };
const canvasOf = (n, img) => { const o = document.createElement('canvas'); o.width = o.height = n; const c = o.getContext('2d'), d = c.createImageData(n, n); img.forEach((p, i) => { const q = p.length ? p : [p, p, p]; for (let k = 0; k < 3; k++) d.data[i * 4 + k] = clamp((q[k] + 1) / 2) * 255; d.data[i * 4 + 3] = 255; }); c.putImageData(d, 0, 0); return o; };
const show = (c, o, x, y, w, h = w) => { c.imageSmoothingEnabled = false; c.drawImage(o, x, y, w, h); c.imageSmoothingEnabled = true; };
const noiseOf = (n, seed) => { const g = gauss(rng(seed)); return range(n * n).map(() => [g(), g(), g()]); };
const noisy = (img, z, ab) => img.map((p, i) => p.map((v, k) => Math.sqrt(ab) * v + Math.sqrt(1 - ab) * z[i][k]));

/* the noising formula played backwards, x_t = √ᾱ x0 + √(1-ᾱ) ε */
demo('emerge', ({ ctx: c, W, H, P }) => { const k = kit(c, P), n = 64, img = scene(n), z = noiseOf(n, 5), s = H - 60, F = range(41).map(i => canvasOf(n, noisy(img, z, AB[Math.round(1000 * (1 - i / 40) ** 1.7)])));
  return { dur: 6, draw(t) { const u = clamp((t - .6) / 4.6), i = Math.round(u * 40), x = (W - s) / 2; c.clearRect(0, 0, W, H); show(c, F[i], x, 0, s); k.box(x, 0, s, s, 6, null, P.line, 4); k.text(`t = ${Math.round(1000 * (1 - i / 40) ** 1.7)}`, W / 2, H - 14, 34, P.muted, 'center', 650, P.mono); } }; });

/* DDIM from the same starting noise with 2, 4, 10 and 50 steps; the denoiser is the exact one for the cat drawing */
demo('steps', ({ ctx: c, W, H, P }) => { const k = kit(c, P), Ns = [2, 4, 10, 50], w = (W - 72) / 4, run = N => { const g = gauss(rng(9)); let p = range(420).map(() => [g(), g()]); const o = [p]; for (let i = 0; i < N; i++) { const a = AB[Math.round(1000 * (1 - i / N))], b = AB[Math.round(1000 * (1 - (i + 1) / N))]; p = p.map(([x, y]) => { const [X, Y] = post(x, y, a, CAT), s = Math.sqrt((1 - b) / (1 - a)); return [Math.sqrt(b) * X + s * (x - Math.sqrt(a) * X), Math.sqrt(b) * Y + s * (y - Math.sqrt(a) * Y)]; }); o.push(p); } return o; }, R = Ns.map(run);
  const off = R.map(o => o.at(-1).reduce((q, p) => q + Math.min(...CAT.m.map(m => Math.hypot(m[0] - p[0], m[1] - p[1]))), 0) / 420);
  return { dur: 6.5, draw(t) { const u = clamp((t - .5) / 5.2); c.clearRect(0, 0, W, H); R.forEach((r, j) => { const ox = j * (w + 24), S = PLANE(w, H - 130, 76, ox + w / 2, 62 + (H - 130) * .47), i = Math.min(Ns[j], Math.floor(u * Ns[j] + 1e-6)); k.box(ox + 2, 62, w - 4, H - 130, 18, '#fff', P.line); c.save(); c.beginPath(); c.roundRect(ox + 2, 62, w - 4, H - 130, 18); c.clip(); r[i].forEach(p => k.dot(...S(...p), 4, j === 3 ? P.green : P.blue)); c.restore(); k.text(`${Ns[j]} steps`, ox + 6, 42, 34, j === 3 ? P.green : P.blue, 'left', 700); k.text(`step ${i}`, ox + w - 8, 42, 27, P.muted, 'right', 600); if (t > 5.6) k.text(`mean distance ${off[j].toFixed(2)}`, ox + w / 2, H - 20, 28, P.muted, 'center', 650); }); } }; });

/* Canny edge detection, computed: blur, gradient, thin to one pixel, two thresholds */
const canny = (n, lo, hi) => { const src = scene(n), G = src.map(p => ((p[0] + 1) * .299 + (p[1] + 1) * .587 + (p[2] + 1) * .114) / 2), at2 = (a, x, y) => a[clamp(y, 0, n - 1) * n + clamp(x, 0, n - 1)], K = [1, 4, 6, 4, 1], blur = (a, dx, dy) => a.map((_, i) => K.reduce((q, w, k) => q + w / 16 * at2(a, i % n + dx * (k - 2), Math.floor(i / n) + dy * (k - 2)), 0)), B = blur(blur(G, 1, 0), 0, 1);
  const gx = B.map((_, i) => { const x = i % n, y = Math.floor(i / n); return [-1, 0, 1].reduce((q, d) => q + (d ? 1 : 2) * (at2(B, x + 1, y + d) - at2(B, x - 1, y + d)), 0); }), gy = B.map((_, i) => { const x = i % n, y = Math.floor(i / n); return [-1, 0, 1].reduce((q, d) => q + (d ? 1 : 2) * (at2(B, x + d, y + 1) - at2(B, x + d, y - 1)), 0); }), mag = gx.map((v, i) => Math.hypot(v, gy[i]));
  const thin = mag.map((m, i) => { const x = i % n, y = Math.floor(i / n), a = (Math.atan2(gy[i], gx[i]) * 180 / Math.PI + 180) % 180, [dx, dy] = a < 22.5 || a >= 157.5 ? [1, 0] : a < 67.5 ? [1, 1] : a < 112.5 ? [0, 1] : [-1, 1]; return m > at2(mag, x + dx, y + dy) && m >= at2(mag, x - dx, y - dy) ? m : 0; });
  const keep = thin.map(m => m > hi), st = []; keep.forEach((v, i) => v && st.push(i)); while (st.length) { const i = st.pop(), x = i % n, y = Math.floor(i / n); for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy, j = Y * n + X; if (X >= 0 && Y >= 0 && X < n && Y < n && !keep[j] && thin[j] > lo) { keep[j] = true; st.push(j); } } } return { src, B, mag, thin, keep }; };
demo('canny', ({ ctx: c, W, H, P }) => { const k = kit(c, P), n = 150, R = canny(n, .06, .16), top = .7, im = [canvasOf(n, R.src), canvasOf(n, R.mag.map(v => 1 - 2 * Math.min(1, v / top))), canvasOf(n, R.thin.map(v => 1 - 2 * Math.min(1, v / top * 1.6))), canvasOf(n, R.keep.map(v => v ? -1 : 1))], name = ['Input image', 'Brightness change', 'Sharpest line only', 'After two thresholds'], s = (W - 96) / 4;
  return { dur: 5, draw(t) { c.clearRect(0, 0, W, H); im.forEach((o, j) => { const x = j * (s + 32), u = j ? seg(t, .3 + j, 1.2 + j) : 1; k.text(name[j], x + s / 2, 36, 30, j === 3 ? P.green : P.ink, 'center', 700); k.box(x, 60, s, s, 4, P.gray, P.line); if (u > 0) { c.save(); c.beginPath(); c.rect(x, 60, s, s * u); c.clip(); show(c, o, x, 60, s); c.restore(); if (u < 1) k.line([[x, 60 + s * u], [x + s, 60 + s * u]], P.green, 5); } k.box(x, 60, s, s, 4, null, j === 3 ? P.green : P.line, 4); }); } }; });

/* vector quantisation: 4 × 4 patches replaced by the nearest entry of a codebook learned with k-means */
demo('codebook', ({ ctx: c, W, H, P }) => { const n = 96, b = 4, k = kit(c, P), img = scene(n), m = n / b, patch = range(m * m).map(i => { const X = i % m * b, Y = Math.floor(i / m) * b, o = []; for (let y = 0; y < b; y++) for (let x = 0; x < b; x++) o.push(...img[(Y + y) * n + X + x]); return o; }), d2 = (a, q) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - q[i]) ** 2; return s; };
  const fit = K => { const r = rng(3); let C = [patch[Math.floor(r() * patch.length)]]; while (C.length < K) { let best = -1, bi = 0; patch.forEach((p, i) => { const d = Math.min(...C.map(q => d2(p, q))); if (d > best) { best = d; bi = i; } }); C.push(patch[bi]); } let id; for (let it = 0; it < 8; it++) { id = patch.map(p => { let q = 0, e = 1e9; C.forEach((v, j) => { const d = d2(p, v); if (d < e) { e = d; q = j; } }); return q; }); C = C.map((v, j) => { const S = patch.filter((_, i) => id[i] === j); return S.length ? v.map((_, z) => S.reduce((a, p) => a + p[z], 0) / S.length) : v; }); } const out = Array(n * n); id.forEach((q, i) => { const X = i % m * b, Y = Math.floor(i / m) * b; for (let y = 0; y < b; y++) for (let x = 0; x < b; x++) out[(Y + y) * n + X + x] = C[q].slice((y * b + x) * 3, (y * b + x) * 3 + 3); }); return { K, C, id, im: canvasOf(n, out), tiles: C.map(v => canvasOf(b, range(16).map(z => v.slice(z * 3, z * 3 + 3)))), err: Math.sqrt(out.reduce((a, p, i) => a + (p[0] - img[i][0]) ** 2 + (p[1] - img[i][1]) ** 2 + (p[2] - img[i][2]) ** 2, 0) / n / n / 3) / 2 }; };
  const F = [2, 4, 8, 16, 48].map(fit), src = canvasOf(n, img), s = 460;
  return { dur: 7.5, draw(t) { const j = clamp(Math.floor((t - .6) / 1.35), 0, 4), f = F[j]; c.clearRect(0, 0, W, H); k.text('Original, 96 × 96', s / 2, 34, 28, P.ink, 'center', 700); show(c, src, 0, 56, s); k.box(0, 56, s, s, 4, null, P.line, 4); k.text(`codebook: ${f.K} codes`, s + 60 + 240, 34, 28, P.violet, 'center', 700); f.tiles.forEach((o, i) => { const x = s + 64 + i % 8 * 60, y = 60 + Math.floor(i / 8) * 60; show(c, o, x, y, 52); k.box(x, y, 52, 52, 4, null, P.ink, 2.5); }); k.text(`${m} × ${m} indices`, s + 64, 480, 28, P.muted, 'left', 650); k.text(`${Math.log2(f.K) % 1 ? 'log₂' + f.K + ' ≈ ' + Math.log2(f.K).toFixed(1) : Math.log2(f.K)} bits each`, s + 64, 516, 28, P.muted, 'left', 650);
    const X = s + 600; k.text('Rebuilt from the codes', X + s / 2, 34, 28, P.green, 'center', 700); show(c, f.im, X, 56, s); k.box(X, 56, s, s, 4, null, P.green, 4); k.text(`mean error ${(f.err * 100).toFixed(1)}%`, X + s / 2, 556, 30, P.ink, 'center', 700); } }; });

/* every frame redrawn on its own against the same starting noise for all frames; the "style" is a function of the noise */
demo('frames', ({ ctx: c, W, H, P }) => { const k = kit(c, P), n = 40, N = 8, sty = z => scene(n, {}).length && (x => x.map(p => [p[0] * z[0] + z[3], p[1] * z[1] + z[4], p[2] * z[2] + z[5]])), mk = shared => range(N).map(i => { const g = gauss(rng(shared ? 40 : 40 + i * 7)), z = [1 + .22 * g(), 1 + .22 * g(), 1 + .22 * g(), .3 * g(), .3 * g(), .3 * g()]; return sty(z)(scene(n, { x: -.18 + i * .05 })); }), A = [mk(false), mk(true)], D = A.map(f => f.slice(1).map((q, i) => q.reduce((a, p, j) => a + Math.abs(p[0] - f[i][j][0]) + Math.abs(p[1] - f[i][j][1]) + Math.abs(p[2] - f[i][j][2]), 0) / n / n / 6 * 100)), I = A.map(f => f.map(q => canvasOf(n, q))), s = (W - 7 * 14) / N;
  return { dur: 5.5, draw(t) { c.clearRect(0, 0, W, H); I.forEach((f, r) => { const y = 50 + r * 320, col = r ? P.green : P.rose; k.text(r ? 'Same noise for every frame' : 'New noise for every frame', 0, y - 14, 30, col, 'left', 700); f.forEach((o, i) => { const u = seg(t, .3 + i * .5, .7 + i * .5); if (!u) return; c.globalAlpha = u; show(c, o, i * (s + 14), y, s); k.box(i * (s + 14), y, s, s, 4, null, P.line, 3); if (i) { const d = D[r][i - 1], x = i * (s + 14) - 7; k.box(x - 22, y + s + 56 - d * .98, 44, d * .98, 4, col); k.text(d.toFixed(0) + '%', x + 32, y + s + 52, 24, P.muted, 'left', 650); } c.globalAlpha = 1; }); }); k.text('Bars: mean difference from the previous frame', W, 36, 26, P.muted, 'right', 600); } }; });

/* two key frames: cross-fade against moving the object along the motion */
demo('interp', ({ ctx: c, W, H, P }) => { const k = kit(c, P), n = 80, a = scene(n, { x: -.34, sun: .8 }), b = scene(n, { x: .16, sun: .8 }), M = 24, F = range(M + 1).map(i => { const u = i / M; return [canvasOf(n, a.map((p, j) => p.map((v, q) => mix(v, b[j][q], u)))), canvasOf(n, scene(n, { x: mix(-.34, .16, u), sun: .8 }))]; }), s = 400, ends = [canvasOf(n, a), canvasOf(n, b)];
  return { dur: 6, draw(t) { const u = t < 5 ? .5 - .5 * Math.cos(clamp((t - .4) / 4.2) * Math.PI) : mix(1, .5, seg(t, 5, 5.9)), i = Math.round(u * M); c.clearRect(0, 0, W, H); ends.forEach((o, j) => { const x = j ? W - 230 : 0; show(c, o, x, 145, 230); k.box(x, 145, 230, 230, 4, null, P.ink, 4); k.text(j ? 'Image 2' : 'Image 1', x + 115, 128, 28, P.ink, 'center', 700); });
    [0, 1].forEach(j => { const x = 300 + j * (s + 50), col = j ? P.green : P.rose; show(c, F[i][j], x, 60, s); k.box(x, 60, s, s, 4, null, col, 5); k.text(j ? 'Interpolate along the motion' : 'Overlay and cross-fade', x + s / 2, 40, 30, col, 'center', 700); }); k.box(300, 500, 2 * s + 50, 12, 6, P.line); k.dot(300 + (2 * s + 50) * u, 506, 15, P.blue, '#fff'); k.text(`${u.toFixed(2)}`, 300 + s + 25, 556, 28, P.blue, 'center', 700, P.mono); } }; });

/* thin-plate spline: a few control points move, the smoothest warp carries everything else along */
demo('tps', ({ ctx: c, W, H, P }) => { const k = kit(c, P), Q = [[-1.2, 1.55], [1.2, 1.55], [-1.45, -.2], [1.45, -.2], [0, -1.35], [0, -.35], [-.55, .25], [.55, .25]], To = [[-1.75, 1.35], [.75, 1.85], [-1.5, -.45], [1.35, .05], [.35, -1.3], [-.12, -.2], [-.72, .28], [.35, .5]], U = r => r < 1e-9 ? 0 : r * r * Math.log(r);
  const solve = (A, B) => { const n = A.length; A = A.map((r, i) => [...r, ...B[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let q = i; q < A[i].length; q++) A[j][q] -= f * A[i][q]; } } return A.map((r, i) => r.slice(n).map(v => v / r[i])); };
  const m = Q.length, L = [...Q.map(p => [...Q.map(q => U(Math.hypot(p[0] - q[0], p[1] - q[1]))), 1, ...p]), [...Q.map(() => 1), 0, 0, 0], [...Q.map(p => p[0]), 0, 0, 0], [...Q.map(p => p[1]), 0, 0, 0]], w = 640;
  return { dur: 6, draw(t) { const u = seg(t, .7, 2.6) * (1 - 1.35 * seg(t, 2.6, 4.2) + 1.35 * seg(t, 4.2, 5.8)), now = Q.map((p, i) => [mix(p[0], To[i][0], u), mix(p[1], To[i][1], u)]), X = solve(L, [...now, [0, 0], [0, 0], [0, 0]]), f = (x, y) => [0, 1].map(d => Q.reduce((s, q, i) => s + X[i][d] * U(Math.hypot(x - q[0], y - q[1])), X[m][d] + X[m + 1][d] * x + X[m + 2][d] * y)); c.clearRect(0, 0, W, H);
    [0, 1].forEach(j => { const S = PLANE(w, H, 126, j ? W - w / 2 - 12 : w / 2, H / 2 + 34), g = j ? f : (x, y) => [x, y]; for (let a = -2.2; a <= 2.21; a += .4) { k.line(range(25).map(i => S(...g(a, -1.8 + i * .15))), P.line, 2.5); if (Math.abs(a) < 1.9) k.line(range(31).map(i => S(...g(-2.2 + i * 4.4 / 30, a))), P.line, 2.5); } CAT.m.forEach(p => k.dot(...S(...g(...p)), 6, j ? P.green : P.muted)); (j ? now : Q).forEach((p, i) => { if (j) k.arrow(S(...Q[i]), S(...p), P.rose, 4, 12); k.dot(...S(...p), 11, '#fff', P.rose, 5); }); k.text(j ? 'The control points move the whole image' : 'Original with 8 control points', j ? W - w / 2 : w / 2, 32, 30, j ? P.green : P.ink, 'center', 700); }); } }; });

/* ---------- added after checking the original pages ---------- */
const subText = (c, k, parts, x, y, size, color, align = 'center') => { const W = parts.map((p, i) => { c.font = `600 ${i % 2 ? size * .66 : size}px "KaTeX_Main",serif`; return c.measureText(p).width; }), tot = W.reduce((a, b) => a + b, 0); let X = align === 'center' ? x - tot / 2 : x; parts.forEach((p, i) => { k.text(p, X, y + (i % 2 ? size * .24 : 0), i % 2 ? size * .66 : size, color, 'left', 600, '"KaTeX_Main",serif'); X += W[i]; }); };
const PIC64 = scene(64), Z64 = noiseOf(64, 8);
/* the chain x_T … x_0 of the note, the pictures are really noised with √ᾱ x0 + √(1-ᾱ) ε */
demo('chain', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), y = 210, X = [80, 640, 1080, W - 80], pics = [1000, 330, 230, 0].map(t => canvasOf(64, noisy(PIC64, Z64, AB[t]))), names = [['x', 'T'], ['x', 't'], ['x', 't−1'], ['x', '0']];
  return { dur: 4.5, draw(t, step) { c.clearRect(0, 0, W, H); const u = seg(t, .2, 1), v = seg(t, 1.2, 2.2);
    c.globalAlpha = u; k.box(535, 66, 650, 520, 26, null, P.muted, 3); c.globalAlpha = 1; k.text('use variational lower bound', 860, 40, 32, P.ink, 'center', 700);
    [[X[0] + 62, 280], [400, X[1] - 62], [X[2] + 62, 1284], [1400, X[3] - 62]].forEach(([a, b]) => k.arrow([a, y], [b, y], P.ink, 5, 16)); [340, 1342].forEach(x => k.text('· · ·', x, y + 10, 40, P.ink, 'center', 800));
    if (v > .02) k.arrow([X[1] + 62, y], [mix(X[1] + 62, X[2] - 62, v), y], P.green, 7, 20); subText(c, k, ['p', 'θ', '(x', 't−1', ' | x', 't', ')'], 860, y - 28, 38, P.green);
    names.forEach((n, i) => { k.dot(X[i], y, 58, i === 3 ? '#fff' : P.gray, P.ink, 5); subText(c, k, n, X[i], y + 14, 46, P.ink); });
    [0, 1, 2, 3].forEach(i => { const x = i === 0 ? X[0] - 80 : i === 3 ? X[3] - 70 : X[i] - 75; show(c, pics[i], x, 420, 150); k.box(x, 420, 150, 150, 6, null, P.line, 3); });
    const curve = (a, b, d, col, dash) => { c.beginPath(); c.moveTo(a, y + 64); c.bezierCurveTo(a + (b - a) * .15, y + d, b - (b - a) * .15, y + d, b, y + 64); c.strokeStyle = col; c.lineWidth = 5; c.setLineDash(dash); c.stroke(); c.setLineDash([]); };
    if (step > 0) { curve(X[2] - 30, X[1] + 30, 150, P.blue, [14, 10]); k.arrow([X[1] + 36, y + 84], [X[1] + 28, y + 60], P.blue, 5, 18); subText(c, k, ['q(x', 't', ' | x', 't−1', ')'], 860, y + 104, 34, P.blue); }
    if (step > 1) { c.fillStyle = '#fff'; c.fillRect(730, 392, 260, 150); subText(c, k, ['q(x', 't−1', ' | x', 't', ')'], 860, 450, 38, P.rose); k.text('unknown', 860, 500, 32, P.rose, 'center', 700); } },
    final() { this.draw(4.5, 2); } };
});

/* simple walking figure; a: phase, look: colours */
const walker = (c, k, P, x, y, s, a, look, face = 1) => { const L = (p, q, w, col) => k.line([p, q].map(v => [x + v[0] * s, y + v[1] * s]), col, w * s), sw = Math.sin(a), cw = Math.cos(a), bob = -4 * Math.abs(cw);
  L([-10, -96 + bob], [-10 + 20 * sw, 0], 17, look.leg); L([10, -96 + bob], [10 - 20 * sw, 0], 17, look.leg); L([-10 + 20 * sw, 0], [-22 + 20 * sw, 4], 15, P.ink); L([10 - 20 * sw, 0], [-2 - 20 * sw, 4], 15, P.ink);
  L([-30, -176 + bob], [-46 - 16 * sw, -112 + bob], 15, look.arm); k.box(x - 34 * s, y + (-196 + bob) * s, 68 * s, 112 * s, 24 * s, look.body); L([30, -176 + bob], [46 + 16 * sw, -112 + bob], 15, look.arm);
  k.dot(x, y + (-232 + bob) * s, 36 * s, look.skin || '#e8b04a'); if (look.hair) { c.beginPath(); c.arc(x, y + (-236 + bob) * s, 37 * s, Math.PI * 1.02, TAU * .995); c.fillStyle = look.hair; c.fill(); } if (look.hat) { k.box(x - 44 * s, y + (-262 + bob) * s, 88 * s, 12 * s, 5 * s, look.hat); k.box(x - 26 * s, y + (-292 + bob) * s, 52 * s, 34 * s, 8 * s, look.hat); }
  if (face) { k.dot(x - 13 * s, y + (-228 + bob) * s, 4.5 * s, P.ink); k.dot(x + 13 * s, y + (-228 + bob) * s, 4.5 * s, P.ink); c.beginPath(); c.arc(x, y + (-222 + bob) * s, 11 * s, .3, Math.PI - .3); c.strokeStyle = P.ink; c.lineWidth = 4 * s; c.lineCap = 'round'; c.stroke(); } };
/* one motion, several looks */
demo('looks', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), w = (W - 3 * 26) / 4, S = [{ body: P.rose, arm: '#8f2b3b', leg: P.ink, hair: '#a85a00' }, { body: P.amber, arm: '#8a4a00', leg: P.blue, hair: '#3d2f2a' }, { body: P.violet, arm: '#53368d', leg: '#4a5a57', hat: P.green }];
  return { dur: 8, draw(t) { const a = t * 2.6; c.clearRect(0, 0, W, H); range(4).forEach(i => { const x = i * (w + 26); c.save(); c.beginPath(); c.roundRect(x, 50, w, H - 54, 14); c.clip(); c.fillStyle = i ? '#cfe3f8' : P.ink; c.fillRect(x, 50, w, H - 54); if (i) { [[.2, .22, 60], [.72, .32, 84], [.36, .62, 70]].forEach(([p, q, d]) => { c.beginPath(); c.ellipse(x + p * w, 50 + q * (H - 54), d, d * .5, .3, 0, TAU); c.fillStyle = '#fff'; c.fill(); }); k.line([[x, 330], [x + w * .4, 260], [x + w, 340]], P.blue, 5); }
    const X = x + w / 2, Y = H - 34; if (i) walker(c, k, P, X, Y, 1.35, a, S[i - 1]); else { const s = 1.35, sw = Math.sin(a), b = -4 * Math.abs(Math.cos(a)), J = [[0, -196 + b], [-30, -176 + b], [-46 - 16 * sw, -112 + b], [30, -176 + b], [46 + 16 * sw, -112 + b], [-10, -96 + b], [-10 + 20 * sw, 0], [10, -96 + b], [10 - 20 * sw, 0], [0, -232 + b]].map(p => [X + p[0] * s, Y + p[1] * s]); [[0, 1, '#ff8a5c'], [1, 2, '#ffd166'], [0, 3, '#c5e063'], [3, 4, '#7fe07f'], [0, 5, '#4fd6b8'], [5, 6, '#4fb6e8'], [0, 7, '#5c8dff'], [7, 8, '#a07bff'], [0, 9, '#ff7ab8']].forEach(([p, q, col]) => k.line([J[p], J[q]], col, 9)); J.forEach(p => k.dot(...p, 9, '#fff')); }
    c.restore(); k.box(x, 50, w, H - 54, 14, null, P.line, 3); k.text(['motion', 'look 1', 'look 2', 'look 3'][i], x + 6, 34, 30, i ? P.green : P.ink, 'left', 700); }); } };
});

/* ---------- the other diffusion: solute particles doing a random walk, half of the tank is full at the start ---------- */
demo('solute', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), N = 130, F = 240, top = 96, bot = 420, g = gauss(rng(12)), r = rng(3);
  let p = range(N).map(() => [16 + r() * W * .3, top + 14 + r() * (bot - top - 28)]); const path = [p];
  for (let f = 0; f < F; f++) { p = p.map(([x, y]) => { x += 7.4 * g(); y += 7.4 * g(); if (x < 12) x = 24 - x; if (x > W - 12) x = 2 * (W - 12) - x; if (y < top + 12) y = 2 * (top + 12) - y; if (y > bot - 12) y = 2 * (bot - 12) - y; return [x, y]; }); path.push(p); }
  return { dur: 9, draw(t) {
    const u = clamp(t / 8.6) * F, i = Math.min(F - 1, Math.floor(u)), q = u - i, now = path[i].map((a, j) => [mix(a[0], path[i + 1][j][0], q), mix(a[1], path[i + 1][j][1], q)]);
    c.clearRect(0, 0, W, H); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); k.text('Diffusion', W / 2, 62, 40, P.violet, 'center', 600);
    c.fillStyle = '#cfe3f8'; c.fillRect(0, top, W, bot - top); now.forEach(a => k.dot(a[0], a[1], 9, P.rose, P.ink, 2));
    const B = 10, n = Array(B).fill(0); now.forEach(a => n[Math.min(B - 1, Math.floor(a[0] / W * B))]++);   // how many particles are in each tenth of the tank
    n.forEach((v, b) => { c.globalAlpha = clamp(.08 + v / 40); c.fillStyle = P.rose; c.fillRect(b * W / B, 444, W / B + .5, 30); c.globalAlpha = 1; });
    k.text('Solute concentration', 20, 522, 26, P.ink, 'left', 600); } };
});

})();
