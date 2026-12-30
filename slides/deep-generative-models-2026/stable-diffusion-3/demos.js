/* Animations of this deck. Each demo('name') belongs to a <canvas data-demo="name"> in index.html.
   Everything is computed here from the formulas on the slides with a fixed seed, so every replay is the same. */
(() => {
  /* ---------- small helpers ---------- */
  const TAU = Math.PI * 2, INK = '#142b28', clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, seg = (t, a, b) => ease((t - a) / (b - a));
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
  const text = (c, s, x, y, size, color = INK, o = {}) => { c.font = `${o.i ? 'italic ' : ''}${o.w || 500} ${size}px ${o.f || (o.mono ? '"JetBrains Mono",monospace' : '"Inter","Noto Sans TC",sans-serif')}`; c.fillStyle = color; c.textAlign = o.a || 'left'; c.textBaseline = o.b || 'alphabetic'; c.fillText(s, x, y); };
  const line = (c, pts, color, w = 3, dash = []) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = color; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.setLineDash(dash); c.stroke(); c.setLineDash([]); };
  const disk = (c, x, y, r, fill, stroke, w = 4) => { c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } };
  const box = (c, x, y, w, h, r, fill, stroke, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const arrow = (c, a, b, color, w = 4, h = 13, dash) => { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), e = [b[0] - Math.cos(t) * h * .8, b[1] - Math.sin(t) * h * .8]; line(c, [a, e], color, w, dash); c.beginPath(); c.moveTo(b[0], b[1]); for (const k of [2.7, -2.7]) c.lineTo(b[0] + h * 1.25 * Math.cos(t + k), b[1] + h * 1.25 * Math.sin(t + k)); c.closePath(); c.fillStyle = color; c.fill(); };
  const mtext = (c, s, x, y, size, color = INK, a = 'left') => { const run = [...s.matchAll(/([A-Za-zα-ω\u0303′]+)|([^A-Za-zα-ω\u0303′]+)/g)].map(m => [m[0], m[1] ? `italic 400 ${size}px KaTeX_Math,Georgia,serif` : `400 ${size}px KaTeX_Main,Georgia,serif`]); let w = 0; const ws = run.map(([q, f]) => { c.font = f; const k = c.measureText(q).width; w += k; return k; }); x -= a === 'center' ? w / 2 : a === 'right' ? w : 0; c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; run.forEach(([q, f], i) => { c.font = f; c.fillText(q, x, y); x += ws[i]; }); return w; };
  const math = (c, s, x, y, size, color = INK, a = 'center') => mtext(c, s, x, y, size, color, a);
  const sub = (c, s, b, x, y, size, color = INK) => { const w = mtext(c, s, x, y, size, color); return w + mtext(c, b, x + w + 1, y + size * .22, size * .68, color) + 1; };
  const DENS = [[255, 255, 255], [213, 239, 229], [124, 201, 177], [31, 155, 127], [11, 95, 78], [20, 43, 40]], shade = v => { v = clamp(v) * 5; const i = Math.min(4, Math.floor(v)), k = v - i; return [0, 1, 2].map(j => mix(DENS[i][j], DENS[i + 1][j], k)); };
  const heat = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), im = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const [r, g, b] = shade(f(i % w, Math.floor(i / w))); im.data.set([r, g, b, 255], i * 4); } x.putImageData(im, 0, 0); return cv; };

  /* ---------- cover: noise moves to a picture along straight lines ---------- */
  demo('cover', ({ ctx: c, W, H, P }) => {
    const pts = [], add = (x, y, k, r = 7) => pts.push([x, y, k, r]), inE = (x, y, a, b, r, s) => ((x - a) / r) ** 2 + ((y - b) / s) ** 2 < 1, tri = (x, y, [a, b, d]) => { const s = (p, q) => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]), u = s(a, b), v = s(b, d), w = s(d, a); return !((u < 0 || v < 0 || w < 0) && (u > 0 || v > 0 || w > 0)); };
    const ears = [[[138, 120], [128, 300], [262, 214]], [[502, 120], [512, 300], [378, 214]]], inner = [[[162, 168], [160, 262], [226, 218]], [[478, 168], [480, 262], [414, 218]]];
    for (let j = 0; j < 34; j++) for (let i = -18; i < 18; i++) { const x = 320 + (i + (j % 2) * .5) * 17.4, y = 99.9 + (j - 1) * 15.1, head = inE(x, y, 320, 364, 204, 172); if (!head && !ears.some(e => tri(x, y, e))) continue;
      let k = '#eba23f'; if (inner.some(e => tri(x, y, e))) k = '#e79aa7'; if (inE(x, y, 320, 440, 84, 60)) k = '#f6d9a0'; if (inE(x, y, 241.7, 341.6, 26, 26) || inE(x, y, 398.3, 341.6, 26, 26)) k = INK; if (inE(x, y, 320, 408, 20, 13)) k = '#b3364a'; if (y < 262 && Math.abs(x - 320) < 62 && Math.abs(Math.abs(x - 320) - 44) < 9 || y < 270 && Math.abs(x - 320) < 7) k = '#a85a00'; add(x, y, k); }
    for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) { add(320 + s * (160 + i * 20), 410 + i * -5, INK, 4); add(320 + s * (158 + i * 20), 442 + i * 5, INK, 4); } for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI; add(320 + s * 20 + 20 * Math.cos(a), 434 + 15 * Math.sin(a), INK, 5); } }
    const r = rng(6), g = gauss(r), n = pts.length, X0 = pts.map(() => { let x, y; do { x = 320 + 118 * g(); y = 330 + 118 * g(); } while (Math.hypot(x - 320, y - 330) > 300); return [x, y]; }), d = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    for (let k = 0; k < 160000; k++) { const i = Math.floor(r() * n), j = Math.floor(r() * n); if (d(X0[i], pts[i]) + d(X0[j], pts[j]) > d(X0[j], pts[i]) + d(X0[i], pts[j])) [X0[i], X0[j]] = [X0[j], X0[i]]; }
    return { dur: 5, draw(t) { c.clearRect(0, 0, W, H); const k = seg(t, .8, 4.6), tail = 4 * k * (1 - k);
      pts.forEach((p, i) => { const a = X0[i], x = mix(a[0], p[0], k), y = mix(a[1], p[1], k); if (tail > .02) line(c, [[mix(a[0], p[0], Math.max(0, k - .25)), mix(a[1], p[1], Math.max(0, k - .25))], [x, y]], `rgba(124,201,177,${.7 * tail})`, 2.5); });
      pts.forEach((p, i) => { const a = X0[i]; disk(c, mix(a[0], p[0], k), mix(a[1], p[1], k), mix(6, p[3], k), P.blue); if (k > .3) { c.globalAlpha = clamp((k - .3) / .6); disk(c, mix(a[0], p[0], k), mix(a[1], p[1], k), mix(6, p[3], k) + .3, p[2]); c.globalAlpha = 1; } }); } };
  });

  /* ---------- 1-D: the exact marginal flow from N(0,1) to a mixture of three Gaussians ---------- */
  demo('flow1d', ({ ctx: c, W, H, P }) => {
    const M = [-2.6, -.4, 2.5], S = [.55, .6, .6], Q = [.34, .32, .34], pv = (x, t) => { let p = 0, u = 0; for (let i = 0; i < 3; i++) { const v = t * t * S[i] ** 2 + (1 - t) ** 2, d = x - t * M[i], q = Q[i] * Math.exp(-d * d / (2 * v)) / Math.sqrt(TAU * v); p += q; u += q * (M[i] + (t * S[i] ** 2 - (1 - t)) / v * d); } return [p, u / p]; };
    const L = 90, R = W - 10, T0 = H - 170, T1 = 180, X = z => L + (z + 5) / 10 * (R - L), Y = t => mix(T0, T1, t), K = 260, sm = 230;
    const im = heat(180, 130, (i, j) => pv(-5 + (i + .5) / 18, 1 - (j + .5) / 130)[0] / .5), step = (x, t, h) => x + h * pv(x + h / 2 * pv(x, t)[1], t + h / 2)[1];
    const run = z => { const a = [z]; for (let k = 0; k < K; k++) a.push(step(a[k], k / K, 1 / K)); return a; }, main = Array.from({ length: 17 }, (_, i) => run(-2.4 + .3 * i)), g = gauss(rng(12)), dots = Array.from({ length: 90 }, () => run(g()));
    const at = (a, t) => { const k = Math.min(K - 1e-6, t * K), i = Math.floor(k); return mix(a[i], a[i + 1], k - i); };
    const hump = (t, y0, h, col, fill) => { const p = []; for (let i = 0; i <= 160; i++) { const z = -5 + i / 16; p.push([X(z), y0 - pv(z, t)[0] * h]); } c.beginPath(); c.moveTo(X(-5), y0); p.forEach(q => c.lineTo(...q)); c.lineTo(X(5), y0); c.closePath(); c.fillStyle = fill; c.fill(); line(c, p, col, 5); };
    return { dur: 7.5, draw(tm) { const t = clamp((tm - .7) / 6); c.clearRect(0, 0, W, H);
      hump(0, H - 14, sm * 1.4 * .4, P.blue, '#e3edf9'); line(c, [[L, H - 14], [R, H - 14]], P.muted, 2);
      c.save(); c.beginPath(); c.rect(L, Y(t), R - L, T0 - Y(t)); c.clip(); c.imageSmoothingEnabled = true; c.drawImage(im, L, T1, R - L, T0 - T1); c.restore();
      main.forEach(a => { const p = []; for (let k = 0; k <= t * K; k += 4) p.push([X(a[k]), Y(k / K)]); p.push([X(at(a, t)), Y(t)]); line(c, p, '#e0961f', 2.6); });
      if (t < 1) { c.globalAlpha = .92; hump(t, Y(t), 150, P.green, 'rgba(255,255,255,.72)'); c.globalAlpha = 1; } else { hump(1, T1 - 12, 330, P.green, P.greenBg); line(c, [[L, T1 - 12], [R, T1 - 12]], P.muted, 2); }
      c.globalAlpha = t < 1 ? 1 : .0; if (t < 1) dots.forEach(a => disk(c, X(at(a, t)), Y(t), 5, P.blue)); c.globalAlpha = 1;
      c.strokeStyle = P.muted; c.lineWidth = 2.5; c.strokeRect(L, T1, R - L, T0 - T1); sub(c, 't', '1', L - 46, T1 + 14, 38, P.green); sub(c, 't', '0', L - 46, T0 + 6, 38, P.blue); math(c, 't', L - 34, (T0 + T1) / 2 + 10, 38, P.muted); math(c, 'z', R - 14, H - 26, 34, P.muted);
      const lab = (b, x, y, col) => { const w = mtext(c, 'p(z(t', x, y, 34, col); text(c, b, x + w + 2, y + 8, 22, col, { w: 400, f: 'KaTeX_Main,Georgia,serif' }); math(c, '))', x + w + 16, y, 34, col, 'left'); }; if (t >= 1) lab('1', L, 40, P.green); lab('0', L, H - 112, P.blue);
    } };
  });

  /* ---------- 2-D flow from N(0, I) to two moons: p_t and u_t as averages over 90 data points ---------- */
  const SM = .11, moons = (() => { const r = rng(2), a = []; for (let i = 0; i < 90; i++) { const q = (Math.floor(i / 2) + .5) / 45 * Math.PI, u = i % 2; a.push([((u ? 1 - Math.cos(q) : Math.cos(q)) - .5) * 1.75, ((u ? .5 - Math.sin(q) : Math.sin(q)) - .25) * 1.75]); } return a; })();
  const field = (x, y, t, D = moons, sm = SM) => { const s = 1 - (1 - sm) * t; let p = 0, a = 0, b = 0, m = 1e9; const e = D.map(d => { const q = ((x - t * d[0]) ** 2 + (y - t * d[1]) ** 2) / (2 * s * s); m = Math.min(m, q); return q; }); D.forEach((d, i) => { const k = Math.exp(m - e[i]); p += k; a += k * (d[0] - (1 - sm) * x) / s; b += k * (d[1] - (1 - sm) * y) / s; }); return [a / p, b / p, p * Math.exp(-m) / D.length / (TAU * s * s)]; };
  const frame = (c, P, W, H) => { c.beginPath(); c.roundRect(2, 2, W - 4, H - 4, 18); c.strokeStyle = P.line; c.lineWidth = 4; c.stroke(); };
  demo('density', ({ ctx: c, W, H, P }) => {
    const G = 110, R = 3.4, cache = {}, get = k => cache[k] || (cache[k] = (() => { const t = k / 50, v = new Float64Array(G * G); let mx = 0, s = 0; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const x = -R + (i + .5) / G * 2 * R, y = R - (j + .5) / G * 2 * R, sg = 1 - (1 - SM) * t; let p = 0; for (const d of moons) p += Math.exp(-((x - t * d[0]) ** 2 + (y - t * d[1]) ** 2) / (2 * sg * sg)); p /= 90 * TAU * sg * sg; v[j * G + i] = p; mx = Math.max(mx, p); s += p; } return { im: heat(G, G, (i, j) => v[j * G + i] / mx * .92), sum: s * (2 * R / G) ** 2, mx }; })());
    return { dur: 7, draw(tm) { const k = Math.round(50 * clamp((tm - .6) / 5.8)), f = get(k), S = W; c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.roundRect(2, 2, S - 4, S - 4, 18); c.clip(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(f.im, 0, 0, S, S); c.restore(); frame(c, P, W, S);
      const y = S + 34; line(c, [[60, y], [S - 60, y]], P.line, 8); line(c, [[60, y], [60 + (S - 120) * k / 50, y]], P.green, 8); disk(c, 60 + (S - 120) * k / 50, y, 13, P.green); math(c, 't = ' + (k / 50).toFixed(2), 100, y + 54, 34, P.green); const w = mtext(c, '∫ p', S - 306, y + 54, 34); math(c, 't', S - 306 + w + 6, y + 62, 24); math(c, '(x) dx = ' + f.sum.toFixed(2), S - 306 + w + 15, y + 54, 34, INK, 'left'); } };
  });
  demo('field', ({ ctx: c, W, H, P }) => {
    const R = 3, S = W / (2 * R), A = (x, y) => [W / 2 + x * S, W / 2 - y * S], g = gauss(rng(31)), N = 70, K = 220, E = 1, tr = Array.from({ length: N }, () => { let p; do p = [g(), g()]; while (Math.hypot(...p) > 2.6); const a = [p]; for (let k = 0; k < K; k++) { const t = k / K * E, h = E / K, u = field(...a[k], t), m = field(a[k][0] + h / 2 * u[0], a[k][1] + h / 2 * u[1], t + h / 2); a.push([a[k][0] + h * m[0], a[k][1] + h * m[1]]); } return a; }), n = 13, memo = {}, arrows = q => memo[q] || (memo[q] = Array.from({ length: n * n }, (_, i) => { const x = -R + .3 + i % n * (2 * R - .6) / (n - 1), y = -R + .3 + Math.floor(i / n) * (2 * R - .6) / (n - 1), u = field(x, y, q / 60 * E), l = Math.hypot(u[0], u[1]), f = .4 * l / (l + 1.6) / l; return [x, y, u[0] * f, u[1] * f]; }));
    return { dur: 7.5, draw(tm) { const s = clamp((tm - .6) / 6.2), a = arrows(Math.floor(s * 60)), b = arrows(Math.min(60, Math.floor(s * 60) + 1)), f = s * 60 % 1, k = s * K, i0 = Math.min(K - 1, Math.floor(k)); c.clearRect(0, 0, W, H); frame(c, P, W, W);
      a.forEach((p, i) => { const u = mix(p[2], b[i][2], f), v = mix(p[3], b[i][3], f); arrow(c, A(p[0] - u / 2, p[1] - v / 2), A(p[0] + u / 2, p[1] + v / 2), '#7ba6d8', 3.4, 9); });
      tr.forEach(q => { const x = mix(q[i0][0], q[i0 + 1][0], k - i0), y = mix(q[i0][1], q[i0 + 1][1], k - i0), o = Math.max(0, i0 - 14); if (s < 1) line(c, [...q.slice(o, i0 + 1).map(z => A(...z)), A(x, y)], '#8fcab8', 3); disk(c, ...A(x, y), 7, P.green); });
      const y = W + 34; line(c, [[60, y], [W - 60, y]], P.line, 8); line(c, [[60, y], [60 + (W - 120) * s * E, y]], P.blue, 8); disk(c, 60 + (W - 120) * s * E, y, 13, P.blue); math(c, 't = ' + (s * E).toFixed(2), 100, y + 54, 34, P.blue); } };
  });

  /* ---------- one conditional path: a Gaussian that moves to x1 and shrinks ---------- */
  demo('conditional', ({ ctx: c, W, H, P }) => {
    const ts = [0, .25, .5, .75, 1], col = ['#1d5fae', '#1b6b9a', '#15778a', '#0d7c76', '#087d66'], S = W / 8.1, A = (x, y) => [1.85 * S + x * S, H * .56 - y * S], g = gauss(rng(5)), Z = Array.from({ length: 60 }, () => { let p; do p = [g(), g()]; while (Math.hypot(...p) > 1.65); return p; });
    const blob = (t, k, al) => { const m = A(4.6 * t, 1.5 * t), s = (1 - .88 * t) * S; c.globalAlpha = .1 * al; disk(c, ...m, 1.7 * s, k); c.globalAlpha = .24 * al; disk(c, ...m, s, k); c.globalAlpha = al; disk(c, ...m, 1.7 * s, null, k, 3); c.globalAlpha = 1; };
    return { dur: 6, draw(tm) { const t = seg(tm, .6, 5.6); c.clearRect(0, 0, W, H); line(c, [A(0, 0), A(4.6, 1.5)], INK, 2.5, [9, 9]); ts.forEach((q, i) => { const a = clamp((t - q) / .04 + (q ? 0 : 1)); if (a > 0) blob(q, col[i], t < 1 ? .45 * a + .1 : 1); }); if (t < 1) blob(t, P.amber, 1);
      Z.forEach(z => { const s = 1 - .88 * t; disk(c, ...A(4.6 * t + s * z[0], 1.5 * t + s * z[1]), 4.5, t < 1 ? P.amber : P.green); }); disk(c, ...A(4.6, 1.5), 9, INK); sub(c, 'x', '1', A(4.95, 1.5)[0], A(4.95, 1.5)[1] + 10, 42);
      const y = H * .56 + 2.35 * S; math(c, 't =', A(-.95, 0)[0], y, 34); ts.forEach((q, i) => math(c, String(q), A(4.6 * q, 0)[0], y, 34, col[i])); } };
  });

  /* ---------- the marginal field at x: conditional fields averaged with weights p_t(x | x1) q(x1) / p_t(x) ---------- */
  demo('marginal', ({ ctx: c, W, H, P }) => {
    const D = [[-1.5, 1.35], [-.1, 1.75], [1.45, 1.1], [1.35, -.9], [-1.2, -1.15]], t = .6, sm = .1, s = 1 - (1 - sm) * t, S = W / 4.6, A = p => [W / 2 + p[0] * S, H * .47 - p[1] * S];
    return { dur: 9, draw(tm) { const k = seg(tm, .4, 8.4) * 1.62, x = [.95 * Math.cos(TAU * k * .62 + 1), .72 * Math.sin(TAU * k * .62 + 1)]; c.clearRect(0, 0, W, H); frame(c, P, W, H);
      const e = D.map(d => Math.exp(-((x[0] - t * d[0]) ** 2 + (x[1] - t * d[1]) ** 2) / (2 * s * s))), z = e.reduce((a, b) => a + b), w = e.map(v => v / z), u = D.map(d => [(d[0] - (1 - sm) * x[0]) / s, (d[1] - (1 - sm) * x[1]) / s]), m = [0, 1].map(j => u.reduce((a, v, i) => a + w[i] * v[j], 0)), f = .3;
      D.forEach((d, i) => { const q = A([t * d[0], t * d[1]]); c.globalAlpha = .1; disk(c, ...q, s * S, P.green); c.globalAlpha = 1; });
      D.forEach((d, i) => { disk(c, ...A(d), 12, P.green); const q = A(d); text(c, w[i].toFixed(2), q[0], q[1] - 24, 27, P.green, { a: 'center', w: 700 }); });
      D.forEach((d, i) => { c.globalAlpha = .18 + .82 * Math.sqrt(w[i]); arrow(c, A(x), A([x[0] + f * u[i][0], x[1] + f * u[i][1]]), '#2f9d80', 2 + 9 * w[i], 9 + 9 * w[i]); c.globalAlpha = 1; });
      arrow(c, A(x), A([x[0] + f * m[0], x[1] + f * m[1]]), P.rose, 9, 22); disk(c, ...A(x), 12, INK); math(c, 'x', A(x)[0] - 4, A(x)[1] + 42, 36);
      disk(c, 34, H - 72, 9, P.green); sub(c, 'x', '1', 54, H - 62, 34); text(c, 'with its weight', 98, H - 63, 26, P.green, { w: 650 }); arrow(c, [22, H - 28], [70, H - 28], P.rose, 7, 16); text(c, 'weighted average', 86, H - 19, 26, P.rose, { w: 650 }); } };
  });

  /* ---------- VP and OT conditional trajectories to the same x1 ---------- */
  demo('traj', ({ el, ctx: c, W, H, P }) => {
    const vp = el.dataset.kind === 'vp', x1 = [1.5, 1.5], st = [[0, 0, P.blue], [0, 2, P.green], [0, 1, '#d264a8'], [-1, 0, P.rose], [2, 0, '#d98200'], [1, 0, P.violet], [0, -1, '#8a5a3c']], S = W / 4, A = (x, y) => [(x + 1) * S, H - (y + 1) * S];
    const al = t => { const q = 1 - t; return vp ? Math.exp(-.5 * (.1 * q + .5 * 19.9 * q * q)) : t; }, pos = (s, t) => { const a = al(t), b = vp ? Math.sqrt(1 - a * a) : 1 - t; return [a * x1[0] + b * s[0], a * x1[1] + b * s[1]]; };
    const bg = heat(80, 80, (i, j) => 0), gx = bg.getContext('2d'), im = gx.createImageData(80, 80); for (let i = 0; i < 6400; i++) { const x = -1 + (i % 80 + .5) / 20, y = 3 - (Math.floor(i / 80) + .5) / 20, v = Math.exp(-(x * x + y * y) / 1.1); im.data.set([255 - 70 * v, 255 - 50 * v, 255 - 21 * v, 255], i * 4); } gx.putImageData(im, 0, 0);
    return { dur: 6, draw(tm) { const t = clamp((tm - .5) / 5); c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.roundRect(2, 2, W - 4, H - 4, 12); c.clip(); c.drawImage(bg, 0, 0, W, H);
      st.forEach(s => { const p = []; for (let i = 0; i <= 120; i++) p.push(A(...pos(s, t * i / 120))); line(c, p, s[2], 7); }); c.fillStyle = INK; const o = A(0, 0); c.fillRect(o[0] - 11, o[1] - 11, 22, 22); if (t < 1) st.forEach(s => disk(c, ...A(...pos(s, t)), 13, s[2], '#fff', 4)); disk(c, ...A(...x1), 13, INK); const q = A(...x1); sub(c, 'x', '1', q[0] + 20, q[1] - 22, 46); text(c, '0', o[0] - 34, o[1] + 40, 38, INK, { f: 'KaTeX_Main,Georgia,serif', w: 400 }); if (t < 1) math(c, 't = ' + t.toFixed(2), W - 90, H - 24, 34, P.muted);
      c.restore(); c.beginPath(); c.roundRect(2, 2, W - 4, H - 4, 12); c.strokeStyle = P.muted; c.lineWidth = 3; c.stroke(); } };
  });

  /* ---------- rectified flow on a small picture: z_t = (1 - t) x0 + t eps, pixel by pixel ---------- */
  demo('rf', ({ ctx: c, W, H, P }) => {
    const art = ['bbbbbbbbbbbbbb', 'bbkkbbbbbbkkbb', 'bbkokbbbbkokbb', 'bbkookkkkookbb', 'bbkoooooooo kbb'.replace(' ', ''), 'bbkokooookokbb', 'bbkokooookokbb', 'bbkoooppoookbb', 'bbkowokkowokbb', 'bbbkowwwwokbbb', 'ggggkkkkkkgggg', 'gggkooooookggg', 'gggkooooookggg', 'gggggggggggggg'], pal = { b: [198, 220, 243], k: [20, 43, 40], o: [240, 185, 90], p: [179, 54, 74], w: [255, 247, 230], g: [124, 201, 177] }, n = 14;
    const X0 = [], E = [], g = gauss(rng(17)); for (let i = 0; i < n * n; i++) { const p = pal[(art[Math.floor(i / n)] || '')[i % n] || 'b']; X0.push(p.map(v => v / 127.5 - 1)); E.push([g(), g(), g()]); }
    const pic = (t, x, y, s, st) => { const q = s / n; box(c, x - 5, y - 5, s + 10, s + 10, 8, '#fff', st, 5); for (let i = 0; i < n * n; i++) { const v = X0[i].map((a, j) => Math.round(clamp(((1 - t) * a + t * E[i][j] + 1) / 2) * 255)); c.fillStyle = `rgb(${v})`; c.fillRect(x + i % n * q, y + Math.floor(i / n) * q, q + .5, q + .5); } };
    const a = [100, 356], b = [W - 100, 296], at = t => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    return { dur: 7, draw(tm) { const t = tm < 3.4 ? seg(tm, .5, 3.4) : 1 - .6 * seg(tm, 3.9, 6.4), z = at(t); c.clearRect(0, 0, W, H); line(c, [a, b], '#7cc9b1', 8); pic(0, a[0] - 78, a[1] + 34, 156, P.green); pic(1, b[0] - 78, b[1] + 34, 156, P.blue); disk(c, ...a, 18, P.green); disk(c, ...b, 18, P.blue);
      const w = 214, x = clamp(z[0] - w / 2, 6, W - w - 6); pic(t, x, z[1] - w - 62, w, '#d98200'); const arrowTo = [z[0] + 130 * .995, z[1] - 13.5]; if (t < .82) { arrow(c, z, arrowTo, INK, 6, 18); if (t < .5) sub(c, 'ε − x', '0', z[0] + 96, z[1] + 46, 32); } disk(c, ...z, 17, '#d98200');
      let q = a[0] - 60; q += sub(c, 'x', '0', q, a[1] + 236, 34) + 12; text(c, 'data', q, a[1] + 235, 28, INK, { w: 700 }); math(c, 'ε', b[0] - 50, b[1] + 236, 36); text(c, 'noise', b[0] - 32, b[1] + 235, 28, INK, { w: 700 });
      const F = (s, b) => { if (b) q += sub(c, s, b, q, 470, 34); else q += mtext(c, s, q, 470, 34); }; q = W / 2 - 128; F('z', 't'); F(' = (1−t) x', '0'); F(' + t ε'); math(c, 't = ' + t.toFixed(2), W / 2, 524, 34, P.amber); } };
  });

  /* ---------- timesteps drawn uniformly, and from the logit-normal density with m = 0, s = 1 ---------- */
  demo('timesteps', ({ ctx: c, W, H, P }) => {
    const r = rng(40), g = gauss(r), N = 480, B = 40, U = Array.from({ length: N }, () => r()), L = Array.from({ length: N }, () => 1 / (1 + Math.exp(-g()))), pw = 760, y0 = H - 46, bh = 6.6, bw = pw / B, ln = t => Math.exp(-(Math.log(t / (1 - t)) ** 2) / 2) / (Math.sqrt(TAU) * t * (1 - t));
    const panel = (x0, D, f, col, bg, name, t) => { const cnt = Array(B).fill(0), k = Math.floor(clamp((t - .4) / 5.4) * N); for (let i = 0; i < N; i++) { const at = .4 + i / N * 5.4, u = clamp((t - at) / .35); if (u <= 0) continue; const b = Math.min(B - 1, Math.floor(D[i] * B)), y = y0 - 4 - (cnt[b]++ + .5) * bh; box(c, x0 + b * bw + 1.5, mix(34, y, u * u) - bh / 2 + .6, bw - 3, bh - 1.2, 2, col); }
      const e = seg(t, 5.9, 6.7); if (e) { const p = []; for (let i = 1; i < 200; i++) { const q = i / 200; if (i / 200 <= e) p.push([x0 + q * pw, y0 - 4 - f(q) * N / B * bh]); } line(c, p, INK, 5); }
      line(c, [[x0, y0], [x0 + pw, y0]], INK, 4); ['0', '0.5', '1'].forEach((s, i) => text(c, s, x0 + pw * i / 2, y0 + 36, 25, P.muted, { a: i === 0 ? 'left' : i === 1 ? 'center' : 'right' })); math(c, 't', x0 + pw * .75, y0 + 36, 32, P.muted); text(c, name, x0, 28, 28, col === '#9fb5ae' ? P.muted : P.green, { w: 700 }); };
    return { dur: 6.9, draw(t) { c.clearRect(0, 0, W, H); panel(20, U, () => 1, '#9fb5ae', '', 'uniform', t); panel(W - pw - 20, L, ln, '#2f9d80', '', 'logit-normal, m = 0, s = 1', t); } };
  });

  /* ---------- non-dominated sorting, run on the twelve points of the sketch ---------- */
  demo('pareto', ({ ctx: c, W, H, P }) => {
    const pts = [[120, 380], [170, 240], [290, 140], [480, 80], [230, 410], [290, 300], [410, 210], [590, 150], [360, 430], [420, 360], [530, 290], [660, 240]], dom = (a, b) => a !== b && a[0] <= b[0] && a[1] <= b[1], fronts = []; let left = [...pts]; while (left.length) { const f = left.filter(p => !left.some(q => dom(q, p))); fronts.push(f.sort((a, b) => a[0] - b[0])); left = left.filter(p => !f.includes(p)); }
    const col = [P.green, P.blue, '#d98200'], tc = [P.green, P.blue, P.amber];
    return { dur: 8, draw(t) { c.clearRect(0, 0, W, H); arrow(c, [70, 470], [700, 470], INK, 3.5, 14); arrow(c, [70, 470], [70, 20], INK, 3.5, 14); text(c, 'FID ↓', 380, 512, 28, INK, { a: 'center', w: 700 }); c.save(); c.translate(42, 250); c.rotate(-Math.PI / 2); text(c, 'CLIP score ↑', 0, 0, 28, INK, { a: 'center', w: 700 }); c.restore();
      fronts.forEach((f, i) => { const s = .6 + i * 2.4, a = seg(t, s + .9, s + 1.7), on = t > s, next = i < 2 && t > s + 2.4 && t < 7.4;
        if (on && t < s + 1.1) f.forEach(p => { c.globalAlpha = .16 * seg(t, s, s + .4) * (1 - seg(t, s + .7, s + 1.1)); box(c, p[0], p[1], 700 - p[0], 466 - p[1], 0, col[i]); c.globalAlpha = 1; });
        c.globalAlpha = next ? .35 : 1; if (a > 0) { const k = a * (f.length - 1), q = f.slice(0, Math.floor(k) + 1); if (k < f.length - 1) { const j = Math.floor(k); q.push([mix(f[j][0], f[j + 1][0], k - j), mix(f[j][1], f[j + 1][1], k - j)]); } line(c, q, col[i], 4, [9, 8]); }
        f.forEach(p => disk(c, ...p, 14, t > s + .4 ? col[i] : '#b9cbc4')); if (a >= 1) { const e = f[f.length - 1]; text(c, `rank ${i + 1}`, e[0] + 24, e[1] + 9, 28, tc[i], { w: 700 }); } c.globalAlpha = 1; }); } };
  });
})();
