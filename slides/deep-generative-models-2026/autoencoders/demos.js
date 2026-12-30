/* Animations of this deck. Each demo('name') belongs to a <canvas data-demo="name"> in index.html.
   Everything is computed here with a fixed seed, so every replay is the same. */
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
  const math = (c, s, x, y, size, color = INK) => mtext(c, s, x, y, size, color, 'center');

  /* ---------- a real autoencoder, 2 numbers -> 1 number -> 2 numbers, trained with Adam on simulated points ---------- */
  demo('fit', ({ ctx: c, W, H, P }) => {
    const r = rng(17), g = gauss(r), n = 160, X = Array.from({ length: n }, () => { const a = mix(-.12, 1.12, r()) * Math.PI; return [1.05 * Math.cos(a) + .07 * g(), 1.3 * Math.sin(a) - .4 + .07 * g()]; });
    const h = 14, sizes = [2, h, 1, h, 2], w = [], m = [], v = []; for (let l = 0; l < 4; l++) { const k = (sizes[l] + 1) * sizes[l + 1]; w.push(Float64Array.from({ length: k }, () => g() * .9 / Math.sqrt(sizes[l]))); m.push(new Float64Array(k)); v.push(new Float64Array(k)); }
    const layer = (l, a) => { const I = sizes[l], O = sizes[l + 1], o = new Float64Array(O); for (let j = 0; j < O; j++) { let s = w[l][j * (I + 1) + I]; for (let i = 0; i < I; i++) s += w[l][j * (I + 1) + i] * a[i]; o[j] = l === 0 || l === 2 ? Math.tanh(s) : s; } return o; };
    const all = x => { const a = [x]; for (let l = 0; l < 4; l++) a.push(layer(l, a[l])); return a; };
    const snaps = [], snap = s => { const R = X.map(x => all(x)), loss = R.reduce((q, a, i) => q + (a[4][0] - X[i][0]) ** 2 + (a[4][1] - X[i][1]) ** 2, 0) / n, z = R.map(a => a[2][0]), lo = Math.min(...z), hi = Math.max(...z), cv = []; for (let i = 0; i <= 80; i++) { const q = layer(3, layer(2, [mix(lo, hi, i / 80)])); cv.push([q[0], q[1]]); } snaps.push({ s, loss, out: R.map(a => [a[4][0], a[4][1]]), cv }); };
    const T = 1200, marks = new Set(Array.from({ length: 90 }, (_, i) => Math.round(T * Math.pow(i / 89, 2.2)))); snap(0);
    for (let s = 1; s <= T; s++) { const G = w.map(q => new Float64Array(q.length)); for (let b = 0; b < 32; b++) { const x = X[Math.floor(r() * n)], a = all(x); let d = [2 * (a[4][0] - x[0]) / 32, 2 * (a[4][1] - x[1]) / 32]; for (let l = 3; l >= 0; l--) { const I = sizes[l], O = sizes[l + 1], back = new Float64Array(I); for (let j = 0; j < O; j++) { const e = d[j] * (l === 0 || l === 2 ? 1 - a[l + 1][j] ** 2 : 1); for (let i = 0; i < I; i++) { G[l][j * (I + 1) + i] += e * a[l][i]; back[i] += e * w[l][j * (I + 1) + i]; } G[l][j * (I + 1) + I] += e; } d = back; } }
      const lr = .02 * (s < T * .7 ? 1 : .3); w.forEach((q, l) => { for (let i = 0; i < q.length; i++) { m[l][i] = .9 * m[l][i] + .1 * G[l][i]; v[l][i] = .999 * v[l][i] + .001 * G[l][i] ** 2; q[i] -= lr * (m[l][i] / (1 - .9 ** s)) / (Math.sqrt(v[l][i] / (1 - .999 ** s)) + 1e-8); } }); if (marks.has(s)) snap(s); }
    const S = W / 3.1, A = p => [W / 2 + p[0] * S, H * .5 - p[1] * S];
    return { dur: 7, draw(t) {
      c.clearRect(0, 0, W, H); box(c, 2, 2, W - 4, H - 4, 20, '#fff', P.line, 4); const q = clamp((t - .5) / 6) * (snaps.length - 1), i = Math.min(snaps.length - 2, Math.floor(q)), k = q - i, a = snaps[i], b = snaps[i + 1], lp = (u, v) => [mix(u[0], v[0], k), mix(u[1], v[1], k)];
      X.forEach((x, j) => line(c, [A(x), A(lp(a.out[j], b.out[j]))], '#e6c98f', 2.5)); X.forEach(x => disk(c, ...A(x), 6, P.blue)); line(c, a.cv.map((p, j) => A(lp(p, b.cv[j]))), P.violet, 7);
      X.forEach((x, j) => disk(c, ...A(lp(a.out[j], b.out[j])), 4, '#fff', P.violet, 3));
      disk(c, 34, H - 74, 8, P.blue); text(c, 'input', 52, H - 65, 26, P.blue, { w: 650 }); line(c, [[24, H - 32], [46, H - 32]], P.violet, 7); text(c, 'reconstruction', 58, H - 23, 26, P.violet, { w: 650 });
      text(c, `step ${Math.round(mix(a.s, b.s, k))}`, W - 26, H - 65, 26, P.muted, { a: 'right' }); text(c, `squared error ${mix(a.loss, b.loss, k).toFixed(3)}`, W - 26, H - 23, 26, P.rose, { a: 'right', w: 650 });
    } };
  });

  /* ---------- PCA: turn the direction w and watch the size of the projections ---------- */
  demo('pca', ({ ctx: c, W, H, P }) => {
    const g = gauss(rng(8)), n = 420, u = [Math.sqrt(3) / 2, .5], X = Array.from({ length: n }, () => { const a = 3 * g(), b = g(); return [a * u[0] - b * u[1], a * u[1] + b * u[0]]; });
    const mx = X.reduce((s, p) => s + p[0], 0) / n, my = X.reduce((s, p) => s + p[1], 0) / n; X.forEach(p => { p[0] -= mx; p[1] -= my; });
    const cov = [0, 0, 0]; X.forEach(([a, b]) => { cov[0] += a * a / n; cov[1] += a * b / n; cov[2] += b * b / n; }); const V = th => { const a = Math.cos(th), b = Math.sin(th); return cov[0] * a * a + 2 * cov[1] * a * b + cov[2] * b * b; }, best = .5 * Math.atan2(2 * cov[1], cov[0] - cov[2]);
    const S = 47, O = [W / 2, H / 2 - 24], A = (x, y) => [O[0] + x * S, O[1] - y * S], k = 1.9;
    return { dur: 9, draw(t) {
      c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.roundRect(2, 2, W - 4, H - 70, 18); c.clip();
      for (let i = -10; i <= 10; i += 2) { line(c, [A(i, -9), A(i, 9)], P.line, 2); line(c, [A(-11, i), A(11, i)], P.line, 2); }
      const end = seg(t, 7.2, 7.9), start = best - 1.9, th = t < 5 ? mix(start, start + Math.PI, ease(t / 5)) : mix(start + Math.PI, best + Math.PI, seg(t, 5.2, 6.9)), a = Math.cos(th), b = Math.sin(th);
      X.forEach(([x, y], i) => { if (i % 3 === 0 && end < 1) { const q = x * a + y * b; c.globalAlpha = .4 * (1 - end); line(c, [A(x, y), A(q * a, q * b)], P.muted, 1.5); c.globalAlpha = 1; } }); c.globalAlpha = .45; X.forEach(p => disk(c, ...A(...p), 4.5, P.blue)); c.globalAlpha = 1;
      c.globalAlpha = 1 - end; line(c, [A(-14 * a, -14 * b), A(14 * a, 14 * b)], INK, 4); X.forEach(([x, y], i) => { if (i % 3 === 0) { const q = x * a + y * b; disk(c, ...A(q * a, q * b), 4.5, P.rose); } }); c.globalAlpha = 1;
      const sweep = t < 5 ? ease(t / 5) * Math.PI : Math.PI, tr = d => { const p = []; for (let i = 0; i <= 90; i++) { const q = start + sweep * i / 90, s = Math.sqrt(V(q)) * k * d; p.push(A(s * Math.cos(q), s * Math.sin(q))); } return p; }; c.globalAlpha = 1 - .55 * end; line(c, tr(1), P.green, 5); line(c, tr(-1), P.green, 5); c.globalAlpha = 1;
      if (end) { c.globalAlpha = end; const s1 = Math.sqrt(V(best)) * k * end, s2 = Math.sqrt(V(best + Math.PI / 2)) * k * end, e1 = A(s1 * Math.cos(best), s1 * Math.sin(best)), e2 = A(-s2 * Math.sin(best), s2 * Math.cos(best)); arrow(c, O, e1, P.rose, 9, 24); arrow(c, O, e2, P.amber, 9, 24); c.lineWidth = 9; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.font = `700 34px ${P.sans}`; c.textAlign = 'left'; c.strokeText('PC 1', e1[0] + 14, e1[1] - 14); c.textAlign = 'right'; c.strokeText('PC 2', e2[0] - 14, e2[1] - 12); text(c, 'PC 1', e1[0] + 14, e1[1] - 14, 34, P.rose, { w: 700 }); text(c, 'PC 2', e2[0] - 14, e2[1] - 12, 34, P.amber, { a: 'right', w: 700 }); c.globalAlpha = 1; }
      c.restore(); box(c, 2, 2, W - 4, H - 70, 18, null, P.line, 4);
      if (end < .5) { text(c, 'mean squared length of the projections', 6, H - 22, 28, P.muted); text(c, V(th).toFixed(2), W - 8, H - 18, 40, P.green, { a: 'right', w: 750 }); }
      else { c.globalAlpha = end; text(c, `along PC 1: ${V(best).toFixed(2)}`, 6, H - 20, 32, P.rose, { w: 700 }); text(c, `along PC 2: ${V(best + Math.PI / 2).toFixed(2)}`, W - 8, H - 20, 32, P.amber, { a: 'right', w: 700 }); c.globalAlpha = 1; }
    } };
  });

  /* ---------- corrupted points and the best guess E[x | x~], computed exactly for points on a known curve ---------- */
  demo('manifold', ({ ctx: c, W, H, P }) => {
    const N = 240, C = Array.from({ length: N }, (_, i) => { const a = i / (N - 1) * 1.72 * Math.PI + .35, q = .5 + .16 * a; return [q * Math.cos(a), q * Math.sin(a) * .92]; }), s = .17, g = gauss(rng(21)), idx = Array.from({ length: 70 }, (_, i) => Math.round((i + .5) / 70 * (N - 1)));
    const pts = idx.map(i => { const x = C[i], y = [x[0] + s * g(), x[1] + s * g()]; let a = 0, b = 0, w = 0; for (const q of C) { const k = Math.exp(-((q[0] - y[0]) ** 2 + (q[1] - y[1]) ** 2) / (2 * s * s)); w += k; a += k * q[0]; b += k * q[1]; } return { x, y, z: [a / w, b / w] }; });
    const S = Math.min(W, H) / 2.75, A = p => [W * .47 + p[0] * S, H * .45 - p[1] * S], lp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    return { dur: 6.5, draw(t) {
      c.clearRect(0, 0, W, H); box(c, 2, 2, W - 4, H - 4, 20, '#fff', P.line, 4); line(c, C.map(A), '#c6dcf3', 12);
      pts.forEach((p, i) => { const d = i / 70 * .8, a = seg(t, .8 + d, 1.6 + d), b = seg(t, 3.4 + d, 4.6 + d); if (b > 0) { const q = A(p.y), e = A(lp(p.y, p.z, b)); if (Math.hypot(q[0] - e[0], q[1] - e[1]) > 16) arrow(c, q, e, '#7fb9a7', 3, 9); else line(c, [q, e], '#7fb9a7', 3); } if (a > 0) line(c, [A(p.x), A(lp(p.x, p.y, a))], b > 0 ? '#0000' : '#f3dba8', 2.5); disk(c, ...A(lp(p.x, p.y, a)), 7, a > 0 ? '#d98200' : P.blue); if (b >= 1) disk(c, ...A(p.z), 6, P.green); });
      [['clean', '#c6dcf3', P.blue, 40], ['corrupted', '#d98200', P.amber, 172], ['denoised', P.green, P.green, 366]].forEach(([s, f, q, x], i) => { if (i === 1 && t < 1 || i === 2 && t < 4) return; disk(c, x, H - 36, 10, f); text(c, s, x + 18, H - 27, 27, q, { w: 650 }); });
    } };
  });

  /* ---------- a 7 x 7 digit is corrupted and restored ----------
     Every pixel flips with probability 0.12. z is the mean of ten known digits, each weighted by how well it explains the corrupted picture. */
  demo('dae', ({ ctx: c, W, H, P }) => {
    const D = ['.###.##.####.####.##.###.', '.##..###...##...##..####.', '####....##.###.##...#####', '####....##.###....#####' + '.'.repeat(2), '##.####.#######...##...##', '#######...####....#####' + '.'.repeat(2), '.###.##...####.##.##.###.', '#####...##..##..##...##..', '.###.##.##.###.##.##.###.', '.###.##.##.####...##.###.'];
    const fix = ['####.', '...##', '.###.', '...##', '####.'].join(''), five = ['#####', '##...', '####.', '...##', '####.'].join(''); D[3] = fix; D[5] = five;
    const pic = d => { const a = new Float64Array(49); [...D[d]].forEach((v, i) => { if (v === '#') a[(1 + Math.floor(i / 5)) * 7 + 1 + i % 5] = 1; }); return a; }, all = D.map((_, d) => pic(d)), pf = .12, r = rng(29);
    const runs = [2, 8, 4, 7].map(d => { const x = all[d], y = x.map(v => r() < pf ? 1 - v : v), w = all.map(a => { let h = 0; a.forEach((v, i) => { h += v !== y[i]; }); return Math.pow(pf / (1 - pf), h); }), s = w.reduce((a, b) => a + b), z = x.map((_, i) => w.reduce((q, k, j) => q + k * all[j][i], 0) / s); return { x, y, z }; });
    const draw = (x0, y0, a, col, shown = 49) => { for (let i = 0; i < 49; i++) { const x = x0 + i % 7 * 30, y = y0 + Math.floor(i / 7) * 30; box(c, x, y, 30, 30, 0, '#fff', P.line, 2); if (i < shown && a[i] > .01) { c.globalAlpha = a[i]; box(c, x, y, 30, 30, 0, col, P.line, 2); c.globalAlpha = 1; } } };
    const each = 2.7;
    return { dur: each * 4 - .3, draw(t) {
      const n = Math.min(3, Math.floor(t / each)), u = t - n * each, { x, y, z } = runs[n]; c.clearRect(0, 0, W, H);
      const a = clamp((u - .3) / .8), e = seg(u, 1.2, 1.5), f = seg(u, 1.6, 2.2), z0 = n ? runs[n - 1].z : all[0].map(() => 0), y0 = n ? runs[n - 1].y : y.map(() => 0);
      draw(0, 60, x, P.blue); draw(470, 60, y.map((v, i) => Math.floor(i % 7) <= a * 7 - .01 || a >= 1 ? v : 0), P.amber); draw(1486, 60, z.map(v => v * f), P.violet);
      math(c, 'x', 105, 40, 42); math(c, 'x̃', 575, 40, 42); math(c, 'z', 1591, 40, 42); box(c, 940, 90, 120, 150, 14, e > 0 && f < 1 ? '#ffe9bd' : P.amberBg, P.amber, 3); math(c, 'h', 1000, 179, 42);
      const act = [a > 0 && a < 1, e > 0 && e < 1, f > 0 && f < 1]; [[222, 458], [692, 928], [1072, 1474]].forEach(([p, q], i) => arrow(c, [p, 165], [q, 165], act[i] ? [P.amber, P.green, P.violet][i] : P.muted, act[i] ? 7 : 4));
      [['corrupt', 340, P.amber], ['encode', 810, P.green], ['decode', 1273, P.violet]].forEach(([s, q, k]) => text(c, s, q, 145, 30, k, { a: 'center', w: 650 }));
      const sub = (s, b, rest, q, z) => { math(c, s, q, 210, z); const w = c.measureText(s).width; text(c, b, q + w / 2, 220, z * .68, INK, { i: 1, w: 400, f: 'KaTeX_Math,KaTeX_Main,Georgia,serif' }); const v = c.measureText(b).width; if (rest) text(c, rest, q + w / 2 + v + 3, 210, z, INK, { i: 1, w: 400, f: 'KaTeX_Math,KaTeX_Main,Georgia,serif' }); };
      sub('q', 'D', '(x̃ | x)', 285, 36); sub('f', 'θ', '', 806, 38); sub('g', 'θ′', '', 1266, 38);
      line(c, [[105, 290], [105, 350], [1591, 350], [1591, 290]], P.muted, 4, [12, 10]); arrow(c, [105, 296], [105, 284], P.muted, 4); arrow(c, [1591, 296], [1591, 284], P.muted, 4); box(c, 640, 322, 416, 56, 0, '#fff'); text(c, 'recover the clean input', 848, 360, 30, INK, { a: 'center', w: 650 });
      text(c, 'clean', 105, 410, 25, P.muted, { a: 'center' }); text(c, 'reconstruction', 1591, 410, 25, P.muted, { a: 'center' });
    } };
  });
})();
