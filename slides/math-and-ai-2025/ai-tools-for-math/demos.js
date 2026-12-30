/* Computed animations for the AI Tools for Math deck */
(() => {
  /* ---------- 共用工具 ---------- */
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
  const part = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };   // 0 → 1，在第 a 到 b 秒之間
  // 由 data-step 控制的動畫：f(step, u)，u 是這一步開始後的秒數；往回翻時直接是完成的樣子
  const staged = (len, f) => { let s = -1, at = 0, done = false; return { dur: 36000, reset() { s = -1; done = false; }, final() { f(99, 1e9); }, draw(t, step) { if (step !== s) { at = step < s ? -1e9 : t; s = step; done = false; } if (done) return; const u = t - at; f(step, u); done = u > len; } }; };
  const pen = (ctx, P) => {
    const text = (s, x, y, size = 28, color = P.muted, align = 'center', weight = 500, font = P.sans) => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); };
    const line = (x1, y1, x2, y2, color = P.ink, w = 3, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    const poly = (pts, color, w = 5, fill, close) => { if (!pts.length) return; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); if (close) ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (color) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); } };
    const dot = (x, y, r, color, edge, lw = 2) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); if (color) { ctx.fillStyle = color; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const box = (x, y, w, h, fill, edge, lw = 3, r = 8) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const arrow = (x1, y1, x2, y2, color = P.ink, w = 4, h = 14) => { const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a); line(x1, y1, x2 - c * h * .8, y2 - s * h * .8, color, w); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - c * h * 1.3 - s * h * .7, y2 - s * h * 1.3 + c * h * .7); ctx.lineTo(x2 - c * h * 1.3 + s * h * .7, y2 - s * h * 1.3 - c * h * .7); ctx.fillStyle = color; ctx.fill(); };
    const alpha = (a, f) => { if (a <= 0) return; const o = ctx.globalAlpha; ctx.globalAlpha = o * Math.min(1, a); f(); ctx.globalAlpha = o; };
    return { text, line, poly, dot, box, arrow, alpha };
  };
  const LT = { green: '#bfe0d3', blue: '#c6dcf3', amber: '#f3dba8', rose: '#f2c9cf', violet: '#dccff2' };
  const SERIF = 'KaTeX_Main, "Times New Roman", serif';

  /* ---------- forward chaining: every new fact follows from two known ones, until the conjecture appears ---------- */
  demo('prover', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(21), N = []; for (let i = 0; i < 7; i++) N.push({ d: 0, x: (i + .5) / 7 });
    for (let d = 1; d <= 4; d++) { const m = [7, 8, 8, 7, 5][d], old = N.filter(q => q.d === d - 1), all = N.slice(); for (let i = 0; i < m; i++) { const x = (i + .5) / m, near = a => a.slice().sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x)); const a = near(old)[Math.floor(r() * 2)], b = near(all.filter(q => q !== a))[Math.floor(r() * 3)]; N.push({ d, x, from: [a, b] }); } }
    const goal = N[N.length - 3], proof = new Set(), walk = q => { proof.add(q); (q.from || []).forEach(walk); }; walk(goal);
    const X = q => 14 + q.x * (W - 28), Y = q => H - 18 - q.d * 50, last = N.indexOf(goal);
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = clamp((t - .4) / 3.8) * (last + 1), lit = part(t, 4.4, 5.6);
      const edge = (q, c, w) => q.from.forEach(p => g.line(X(p), Y(p), X(q), Y(q), c, w));
      N.forEach((q, i) => { if (q.from && i < k) edge(q, '#a9d3c4', 2.5); });
      if (lit > 0) [...proof].sort((a, b) => b.d - a.d).forEach(q => { if (q.from && (4 - q.d) / 4 < lit) edge(q, P.green, 6); });
      N.forEach((q, i) => { if (q.d && i >= k) return; const on = proof.has(q) && lit > 0 && (4 - q.d) / 5 < lit; g.dot(X(q), Y(q), q === goal ? 13 : 9, q === goal ? '#ffd76a' : on ? P.green : q.d ? '#fff' : LT.blue, q === goal ? P.amber : on ? P.green : q.d ? '#7db9a5' : P.blue, 3.5); });
      if (k < last + 1) { g.dot(X(goal), Y(goal), 13, null, P.amber, 3.5); }
    } };
  });

  /* ---------- a random map of 24 regions, coloured by backtracking with four colours ---------- */
  demo('fourcolor', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(5), n = 24, R = W / 2 - 6, dom = [...Array(64)].map((_, i) => { const a = i / 64 * 2 * Math.PI, q = R * (.93 + .05 * Math.sin(3 * a + 1) + .03 * Math.sin(5 * a)); return [W / 2 + q * Math.cos(a), H / 2 + q * Math.sin(a), -1]; });
    let S = [...Array(n)].map(() => { const a = 2 * Math.PI * r(), q = R * .9 * Math.sqrt(r()); return [W / 2 + q * Math.cos(a), H / 2 + q * Math.sin(a)]; }), cells;
    const cell = i => { let p = dom.map(q => q.slice()); S.forEach((s, j) => { if (j === i) return; const [ax, ay] = S[i], mx = (ax + s[0]) / 2, my = (ay + s[1]) / 2, nx = s[0] - ax, ny = s[1] - ay, f = q => (q[0] - mx) * nx + (q[1] - my) * ny, o = []; p.forEach((a, k) => { const b = p[(k + 1) % p.length], fa = f(a), fb = f(b), c = fa / (fa - fb), z = [a[0] + c * (b[0] - a[0]), a[1] + c * (b[1] - a[1])]; if (fa <= 0) { o.push(a); if (fb > 0) o.push([...z, j]); } else if (fb <= 0) o.push([...z, a[2]]); }); p = o; }); return p; };
    const mid = p => { let A = 0, x = 0, y = 0; p.forEach((a, k) => { const b = p[(k + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; A += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; }); return [x / 3 / A, y / 3 / A]; };
    for (let k = 0; k < 4; k++) { cells = S.map((_, i) => cell(i)); if (k < 3) S = cells.map(mid); }
    const adj = cells.map(p => new Set(p.filter((a, k) => { const b = p[(k + 1) % p.length]; return a[2] >= 0 && Math.hypot(a[0] - b[0], a[1] - b[1]) > 3; }).map(a => a[2]))), C = cells.map(mid);
    const order = [...Array(n).keys()].sort((a, b) => C[a][0] + .4 * C[a][1] - C[b][0] - .4 * C[b][1]), col = Array(n).fill(0), log = [];
    const go = k => { if (k === n) return true; const i = order[k]; for (let c = 1; c <= 4; c++) { if ([...adj[i]].some(j => col[j] === c)) continue; col[i] = c; log.push([i, c]); if (go(k + 1)) return true; col[i] = 0; log.push([i, 0]); } return false; }; go(0);
    const F = ['#fff', '#bfe0d3', '#c6dcf3', '#f3dba8', '#f2c9cf'];
    return { dur: 5.2, draw(t) {
      ctx.clearRect(0, 0, W, H); const c = Array(n).fill(0); log.slice(0, Math.ceil(clamp((t - .3) / 4.4) * log.length)).forEach(([i, v]) => { c[i] = v; });
      cells.forEach((p, i) => g.poly(p, P.ink, 3.5, F[c[i]], true)); C.forEach(([x, y], i) => { if (c[i]) g.text(c[i], x, y + 9, 26, P.ink, 'center', 700); });
    } };
  });

  /* ---------- x² + bx + c with b = 2 and c moving: real roots exactly when b² − 4c ≥ 0 ---------- */
  demo('quantifier', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), b = 2, X = x => 190 + 62 * (x + 1), Y = y => 170 - 26 * y;
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const v = 1 - 2.6 * Math.sin(2.5 * Math.PI * clamp((t - .4) / 6.2)), D = b * b - 4 * v, yes = D >= 0;
      g.line(20, Y(0), 370, Y(0), '#9db5ad', 3); g.text('x', 384, Y(0) + 8, 28, P.muted, 'left', 500, SERIF);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 380, H); ctx.clip(); g.poly([...Array(81)].map((_, i) => { const x = -4.2 + i * .08; return [X(x), Y(x * x + b * x + v)]; }), yes ? P.green : P.rose, 6); ctx.restore();
      if (yes) [-1, 1].forEach(s => g.dot(X((-b + s * Math.sqrt(D)) / 2), Y(0), 11, P.green, '#fff', 3));
      const f = x => (Math.abs(x) < .05 ? '0.0' : x.toFixed(1)).replace('-', '−');
      g.text(`b = 2,  c = ${f(v)}`, 420, 90, 30, P.ink, 'left', 600); g.text(`b² − 4c = ${f(D)}`, 420, 140, 30, P.ink, 'left', 600); g.box(420, 172, 150, 60, yes ? P.greenBg : P.roseBg, yes ? P.green : P.rose, 4, 30); g.text(yes ? 'True' : 'False', 495, 213, 32, yes ? P.green : P.rose, 'center', 750);
    } };
  });

  /* ---------- Q-learning in a small maze: the agent acts, sees state and reward, and gets better ---------- */
  demo('maze', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(4), M = ['......#', '.##.#..', '.#..##.', '.#.#...', '...#.#.', '.#...#.', '.#.#...'], n = 7, c = 84, x0 = (W - n * c) / 2, y0 = 6, goal = 6 * n + 6, free = i => M[Math.floor(i / n)][i % n] === '.', dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const go = (i, a) => { const x = i % n + dirs[a][0], y = Math.floor(i / n) + dirs[a][1], j = y * n + x; return x < 0 || y < 0 || x >= n || y >= n || !free(j) ? i : j; };
    const Q = [...Array(n * n)].map(() => [0, 0, 0, 0]), eps = []; for (let e = 0; e < 60; e++) { let i = 0, path = [0], k = 0; const ex = e < 59 ? Math.max(.05, .5 * Math.exp(-e / 12)) : 0; while (i !== goal && k++ < 400) { const q = Q[i], m = Math.max(...q), best = [0, 1, 2, 3].filter(a => q[a] === m), a = r() < ex ? Math.floor(r() * 4) : best[Math.floor(r() * best.length)], j = go(i, a), R = j === goal ? 1 : 0; q[a] += .5 * (R + (j === goal ? 0 : .92 * Math.max(...Q[j])) - q[a]); i = j; path.push(i); } eps.push({ path, V: Q.map(q => Math.max(...q)) }); }
    const show = [0, 4, 14, 59], T = [3, 2.4, 1.8, 2.4], ctr = i => [x0 + (i % n + .5) * c, y0 + (Math.floor(i / n) + .5) * c];
    return { dur: 10, draw(t) {
      ctx.clearRect(0, 0, W, H); let k = 0, s = t - .3; while (k < 3 && s > T[k]) { s -= T[k]; k++; } const E = eps[show[k]], L = E.path.length - 1, q = clamp(s / (T[k] - .5)) * L, i = Math.min(Math.floor(q), L - 1), before = show[k] ? eps[show[k] - 1].V : Q.map(() => 0);
      for (let j = 0; j < n * n; j++) { const x = x0 + j % n * c, y = y0 + Math.floor(j / n) * c; if (!free(j)) { g.box(x + 2, y + 2, c - 4, c - 4, '#2b423e', null, 0, 10); continue; } g.box(x + 2, y + 2, c - 4, c - 4, `rgba(8,125,102,${.05 + .6 * Math.min(1, before[j])})`, P.line, 2, 10); }
      const G = ctr(goal); g.line(G[0] - 12, G[1] + 26, G[0] - 12, G[1] - 26, P.ink, 5); g.poly([[G[0] - 10, G[1] - 26], [G[0] + 24, G[1] - 13], [G[0] - 10, G[1]]], P.ink, 4, '#ffd76a', true);
      const pts = E.path.slice(0, i + 1).map(ctr), a = ctr(E.path[i]), b = ctr(E.path[i + 1]), e = part(q - i, 0, 1), p = [mix(a[0], b[0], e), mix(a[1], b[1], e)]; g.poly([...pts, p], P.blue, 5);
      g.box(p[0] - 25, p[1] - 21, 50, 42, '#fff', P.ink, 5, 13); g.dot(p[0] - 10, p[1], 4.5, P.ink); g.dot(p[0] + 10, p[1], 4.5, P.ink); g.line(p[0], p[1] - 21, p[0], p[1] - 31, P.ink, 4); g.dot(p[0], p[1] - 34, 5, P.amber);
      g.text(`attempt ${show[k] + 1}`, x0, y0 + n * c + 48, 34, P.ink, 'left', 700); g.text(`${Math.round(q)} steps`, x0 + n * c, y0 + n * c + 48, 34, P.blue, 'right', 700); g.text('simulated: Q-learning, reward only at the flag', W / 2, y0 + n * c + 90, 25, P.muted);
    } };
  });

  /* ---------- IMO 2015 Problem 3, recomputed while A moves on the circle: the two circles stay tangent at K ---------- */
  demo('p3', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), O = [393.5, 446], R = 349.8, B = [112.5, 654.2], C = [650.2, 683.5], a0 = Math.atan2(105.2 - 446, 472.5 - 393.5);
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1]], dt = (a, b) => a[0] * b[0] + a[1] * b[1], foot = (p, a, b) => { const d = sub(b, a); return add(a, d, dt(sub(p, a), d) / dt(d, d)); };
    const again = (p, h) => { const d = sub(h, p); return add(p, d, -2 * dt(sub(p, O), d) / dt(d, d)); };                       // second point of the line p h on the circle (O)
    const circum = (a, b, c) => { const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), s = [a, b, c].map(p => dt(p, p)); return [(s[0] * (b[1] - c[1]) + s[1] * (c[1] - a[1]) + s[2] * (a[1] - b[1])) / d, (s[0] * (c[0] - b[0]) + s[1] * (a[0] - c[0]) + s[2] * (b[0] - a[0])) / d]; };
    const right = (v, a, b, k = 22) => { const u = q => { const d = sub(q, v), l = Math.hypot(...d); return [d[0] / l * k, d[1] / l * k]; }, p = u(a), q = u(b); g.poly([add(v, p), add(add(v, p), q), add(v, q)], P.muted, 3); };
    const name = (s, p, dx, dy, c = P.ink, sb) => { const x = p[0] + dx, y = p[1] + dy; ctx.font = `700 30px ${P.sans}`; ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.strokeText(s, x, y); g.text(s, x, y, 30, c, 'center', 700); if (sb) g.text(sb, x + 18, y + 7, 24, c, 'center', 700); };
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const a = a0 + .24 * Math.sin(Math.PI * part(t, .8, 6.8)), A = [O[0] + R * Math.cos(a), O[1] + R * Math.sin(a)], Hh = add(add(add(A, B), C), O, -2), F = foot(A, B, C), M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2], Q = again(add([2 * O[0], 2 * O[1]], A, -1), Hh), K = again(add([2 * O[0], 2 * O[1]], Q, -1), Hh), O1 = circum(F, K, M), O2 = [(Q[0] + Hh[0]) / 2, (Q[1] + Hh[1]) / 2], C1 = foot(C, A, B), L = (p, q, c = P.ink, w = 3, d) => g.line(...p, ...q, c, w, d);
      g.dot(...O, R, null, P.ink, 3); g.dot(...O1, Math.hypot(...sub(K, O1)), null, P.green, 4); g.dot(...O2, Math.hypot(...sub(K, O2)), null, P.green, 4);
      L(A, B); L(B, C); L(A, C); L(A, F); L(A, Q); L(Q, K); L(Hh, K); L(Hh, Q); L(C, C1, P.ink, 3, [5, 7]);
      right(C1, B, C); right(F, B, A); right(Q, A, Hh); right(K, Q, Hh); L(O1, K, P.green, 7);
      [A, B, C, Hh, F, M, Q, O].forEach(p => g.dot(...p, 9, P.ink)); [K, O1, O2].forEach(p => g.dot(...p, 9, P.green));
      name('A', A, 26 * (Math.cos(a) - .4) - 10, -16); name('B', B, -30, 16); name('C', C, 28, 28); name('H', Hh, -26, -8); name('F', F, 12, 42); name('M', M, -14, 42); name('Q', Q, 26, -10); name('K', K, 28, 8, P.green); name('O', O, -28, 8); name('O', O1, -30, -12, P.green, '1'); name('O', O2, 0, -22, P.green, '2');
    } };
  });

  /* ---------- Monte Carlo tree search (UCT) on a small tree with one winning leaf ---------- */
  demo('mcts', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(9), D = 5, win = [2, 0, 1, 2, 1], root = { d: 0, kids: [], n: 0, w: 0, key: [] }, log = [];
    const value = key => { let k = 0; while (k < key.length && key[k] === win[k]) k++; return k === D ? 1 : clamp(.18 * k + .25 * (r() - .5)); };          // noisy hint: how long the right prefix is
    let done = null; for (let s = 0; s < 140 && !done; s++) { let q = root; const path = [q]; while (q.kids.length === 3) { q = q.kids.reduce((a, b) => b.w / b.n + .55 * Math.sqrt(Math.log(q.n) / b.n) > a.w / a.n + .55 * Math.sqrt(Math.log(q.n) / a.n) ? b : a); path.push(q); } if (q.d < D) { const k = { d: q.d + 1, kids: [], n: 0, w: 0, key: [...q.key, q.kids.length], up: q }; q.kids.push(k); path.push(k); q = k; } const v = value(q.key); path.forEach(p => { p.n++; p.w += v; }); log.push(q); if (q.d === D && v === 1) done = q; }
    const good = new Set(); for (let q = done; q; q = q.up) good.add(q);
    const lay = (q, a, b) => { q.x = (a + b) / 2; const w = q.kids.map(k => 1 + Math.sqrt(k.n)), S = w.reduce((s, v) => s + v, 0); let c = a; q.kids.forEach((k, i) => { lay(k, c, c + (b - a) * w[i] / S); c += (b - a) * w[i] / S; }); }; lay(root, 6, W - 6);
    const Y = q => 14 + q.d * (H - 30) / D;
    return { dur: 6.4, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = clamp((t - .4) / 4.6) * log.length, lit = part(t, 5.1, 5.9), on = log.slice(0, Math.ceil(k));
      on.forEach(q => { if (q.up) g.line(q.up.x, Y(q.up), q.x, Y(q), '#d9b27a', 2.5); }); if (lit) good.forEach(q => { if (q.up && q.d / D <= lit + .01) g.line(q.up.x, Y(q.up), q.x, Y(q), P.green, 6); });
      const cur = on[on.length - 1]; if (cur && lit === 0) for (let q = cur; q.up; q = q.up) g.line(q.up.x, Y(q.up), q.x, Y(q), P.amber, 4);
      g.dot(root.x, Y(root), 9, P.amber); on.forEach(q => { const G = lit && good.has(q) && q.d / D <= lit + .01; g.dot(q.x, Y(q), G ? 8 : 5, G ? P.green : '#fff', G ? P.green : P.amber, 2.5); });
    } };
  });

  /* ---------- u_t = u² from u(x, 0) = exp(−x²): u = u₀ / (1 − t u₀) becomes infinite at x = 0, t = 1 ---------- */
  demo('blowup', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), X = x => 250 + 78 * x, Y = u => H - 34 - u * 12, u = (x, s) => { const a = Math.exp(-x * x); return a / (1 - s * a); }, S = [0, .5, .75, .9];
    const curve = s => [...Array(241)].map((_, i) => { const x = -3 + i / 40; return [X(x), Y(Math.min(60, u(x, s)))]; });
    return { dur: 5.5, draw(t) {
      ctx.clearRect(0, 0, W, H); const s = .96 * clamp((t - .4) / 4.6); g.line(10, Y(0), 490, Y(0), '#9db5ad', 3);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 500, H); ctx.clip(); S.forEach(v => { if (v < s) g.poly(curve(v), '#9cc3ea', 3); }); g.poly(curve(s), P.blue, 6); ctx.restore();
      g.text('x', 494, Y(0) + 26, 26, P.muted, 'right', 500, SERIF); g.text('toy example', 520, 60, 26, P.muted, 'left'); g.text('uₜ = u²', 520, 104, 34, P.ink, 'left', 650, SERIF); g.text(`t = ${s.toFixed(2)}`, 520, 150, 30, P.ink, 'left', 650); g.text(`max u = ${(1 / (1 - s)).toFixed(1)}`, 520, 194, 30, P.blue, 'left', 700);
    } };
  });
})();
