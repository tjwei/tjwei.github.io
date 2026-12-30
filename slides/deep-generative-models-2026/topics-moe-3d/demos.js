/* Computed animations of the Topics deck. Each demo('name', …) belongs to <canvas data-demo="name"> in index.html.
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
  const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = sum(e); return e.map(v => v / s); };
  const GL = { green: '#bfe0d3', blue: '#c6dcf3', amber: '#f3dba8', rose: '#f2c9cf', violet: '#dccff2' };   // light tints
  const rgb = c => `rgb(${c.map(v => Math.round(255 * clamp(v))).join()})`;
  const pen = (ctx, P) => {
    const text = (s, x, y, size = 28, color = P.muted, align = 'center', weight = 500, font = P.sans) => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); };
    const line = (x1, y1, x2, y2, color = P.ink, w = 3, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    const dot = (x, y, r, color, edge, lw = 2) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (color) { ctx.fillStyle = color; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const box = (x, y, w, h, fill, edge, lw = 3, r = 8) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const path = (pts, color, w = 5) => { ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); };
    const arrow = (x1, y1, x2, y2, color = P.muted, w = 5) => { const a = Math.atan2(y2 - y1, x2 - x1), s = w * 2.8; if (Math.hypot(x2 - x1, y2 - y1) < s) return; line(x1, y1, x2 - Math.cos(a) * s * .6, y2 - Math.sin(a) * s * .6, color, w); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - s * Math.cos(a - .5), y2 - s * Math.sin(a - .5)); ctx.lineTo(x2 - s * Math.cos(a + .5), y2 - s * Math.sin(a + .5)); ctx.fill(); };
    const fade = (a, f) => { if (a <= 0) return; const g = ctx.globalAlpha; ctx.globalAlpha = g * Math.min(1, a); f(); ctx.globalAlpha = g; };
    return { text, line, dot, box, path, arrow, fade };
  };
  /* Longer simulations: advance() does one step and returns false when finished. The steps run in small slices
     after the page has loaded; whatever is still missing is computed when the picture is needed. */
  const inBackground = advance => {
    let done = false, waiting = [];
    const slice = () => { const t = performance.now(); while (!done && performance.now() - t < 12) done = !advance(); if (done) waiting.splice(0).forEach(f => f()); else setTimeout(slice, 4); };
    setTimeout(slice, 300);
    return { all() { while (!done) done = !advance(); }, then(f) { done ? f() : waiting.push(f); }, get done() { return done; } };
  };
  /* A demo whose frames come from such a simulation: the first final() (page load) waits for the background work. */
  const simulated = (dur, sim, draw) => { let first = true; return { dur, draw(t) { sim.all(); draw(t); }, final() { if (first && !sim.done) { first = false; sim.then(() => draw(dur)); return; } sim.all(); draw(dur); } }; };

  /* ---------- 1991: three linear experts and a gate, trained together by EM ---------- */
  demo('local', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(4), N = 96, f = x => x < 2 ? .5 + .85 * x : x < 4 ? 3.9 - .95 * x + .4 : -4.3 + 1.05 * x;
    const D = Array.from({ length: N }, (_, i) => { const x = 6 * (i + r()) / N; return [x, f(x) + .13 * gauss(r)]; });
    let E = [[.1, 2.1], [-.1, 1.3], [.1, .5]], G = [[-.4, .6], [0, 0], [.4, -.6]], hist = [], S = 60;
    const gate = (x, G) => softmax(G.map(([u, v]) => u * (x - 3) + v)), s2 = k => Math.max(.03, .7 * .9 ** k);
    for (let k = 0; k <= S; k++) {
      const R = D.map(([x, y]) => { const p = gate(x, G), l = E.map(([a, b], i) => Math.log(p[i] + 1e-12) - (y - a * x - b) ** 2 / 2 / s2(k)); return softmax(l); });
      hist.push({ E: E.map(e => [...e]), G: G.map(e => [...e]), R });
      E = E.map((e, i) => { let w = 0, sx = 0, sy = 0, xx = 0, xy = 0; D.forEach(([x, y], n) => { const q = R[n][i]; w += q; sx += q * x; sy += q * y; xx += q * x * x; xy += q * x * y; }); const d = w * xx - sx * sx + 1e-3 * w; const a = (w * xy - sx * sy) / d, b = (sy - a * sx) / w; return [mix(e[0], a, .5), mix(e[1], b, .5)]; });
      for (let q = 0; q < 12; q++) { const d = G.map(() => [0, 0]); D.forEach(([x], n) => { const p = gate(x, G); G.forEach((_, i) => { const e = R[n][i] - p[i]; d[i][0] += e * (x - 3); d[i][1] += e; }); }); G = G.map((v, i) => [v[0] + 2 * d[i][0] / N, v[1] + 2 * d[i][1] / N]); }
    }
    const C = ['green', 'blue', 'violet'], hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), X = x => 70 + x * (W - 110) / 6, Y = y => 350 - y * 115;
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const kf = S * part(t, .5, 6.6), k = Math.min(S - 1, Math.floor(kf)), a = hist[k], b = hist[k + 1], q = kf - k, E = a.E.map((e, i) => e.map((v, j) => mix(v, b.E[i][j], q))), G = a.G.map((e, i) => e.map((v, j) => mix(v, b.G[i][j], q)));
      ctx.save(); ctx.beginPath(); ctx.rect(70, 0, W - 110, 372); ctx.clip();
      E.forEach(([m, c], i) => { for (let j = 0; j < 60; j++) { const x = j / 10, p = gate(x + .05, G)[i]; g.line(X(x), Y(m * x + c), X(x + .1), Y(m * (x + .1) + c), p > .5 ? P[C[i]] : GL[C[i]], p > .5 ? 7 : 3); } });
      D.forEach(([x, y], n) => { const c = [0, 1, 2].map(ch => sum(C.map((s, i) => a.R[n][i] * hex(P[s])[ch]))); g.dot(X(x), Y(y), 7, rgb(c), '#fff', 2); }); ctx.restore();
      g.line(70, 376, W - 40, 376, P.muted, 3); g.box(74, 4, 330, 42, '#fff', null, 0, 6); g.text('training cases (x, y)', 80, 34, 28, P.ink, 'left', 650);
      g.text(`step ${Math.round(kf)}`, W - 44, 34, 28, P.muted, 'right', 650);
      const y0 = 555, h = 118, M = 120; let base = Array(M + 1).fill(0); C.forEach((c, i) => { ctx.beginPath(); for (let j = 0; j <= M; j++) ctx[j ? 'lineTo' : 'moveTo'](X(6 * j / M), y0 - h * base[j]); base = base.map((v, j) => v + gate(6 * j / M, G)[i]); for (let j = M; j >= 0; j--) ctx.lineTo(X(6 * j / M), y0 - h * base[j]); ctx.fillStyle = GL[c]; ctx.fill(); });
      g.box(70, y0 - h, W - 110, h, null, P.ink, 3, 0); g.text('gating network: weight of each expert at x', 70, 420, 27, P.ink, 'left', 650);
      C.forEach((c, i) => { let best = 0, bx = 3; for (let j = 0; j <= M; j++) { const p = gate(6 * j / M, G)[i]; if (p > best + 1e-6) { best = p; } } let n = 0; bx = 0; for (let j = 0; j <= M; j++) if (gate(6 * j / M, G)[i] > best * .9) { bx += 6 * j / M; n++; } let off = 0; const p = gate(bx / n, G); for (let j = 0; j < i; j++) off += p[j]; if (best > .4) g.text(`expert ${i + 1}`, clamp(X(bx / n), 140, W - 110), y0 - h * (off + p[i] / 2) + 10, 27, P[c], 'center', 700); });
    } };
  });

  /* ---------- noisy top-k gating: H = x·W_g + noise, keep the top 2, softmax ---------- */
  demo('noisy', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(12), clean = [.3, -.9, 1.5, .2, 1.0, -.4, .7, -1.2], sd = clean.map(() => .75), n = 8, one = 1.5, K = 5;
    const top2 = z => z.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(a => a[1]);
    const T = Array.from({ length: K }, () => { const e = clean.map((_, i) => sd[i] * gauss(r)), z = clean.map((v, i) => v + e[i]), top = top2(z), p = softmax(top.map(i => z[i])); return { z, top, p }; });
    const many = Array(n).fill(0); for (let q = 0; q < 2000; q++) top2(clean.map((v, i) => v + sd[i] * gauss(r))).forEach(i => many[i]++);
    const X = i => 90 + i * (W - 130) / n, bw = (W - 130) / n - 18, y0 = 206, u = 54;
    return { dur: K * one + 1, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = Math.min(K - 1, Math.floor(t / one)), f = Math.min(1, t / one - k), q = T[k], prev = k ? T[k - 1].z : clean, move = part(f, .05, .4), pick = f > .45, fin = part(f, .5, .7);
      g.text('x · W', 50, 34, 27, P.muted, 'left', 650); g.box(142, 14, 34, 22, null, '#9db4ac', 3, 4); g.text('with noise', 236, 34, 27, P.ink, 'left', 650); g.box(388, 14, 34, 22, GL.green, null, 0, 4); g.text(`draw ${k + 1} for the same token`, W - 30, 34, 27, P.muted, 'right', 650);
      for (let i = 0; i < n; i++) { const v = mix(prev[i], q.z[i], move), on = pick && q.top.includes(i); g.box(X(i), v > 0 ? y0 - v * u : y0, bw, Math.max(3, Math.abs(v) * u), on ? P.green : pick ? '#e3ebe8' : GL.green, null, 0, 5); ctx.setLineDash([7, 6]); const c = clean[i]; g.box(X(i), c > 0 ? y0 - c * u : y0, bw, Math.abs(c) * u, null, '#9db4ac', 3, 5); ctx.setLineDash([]); }
      g.line(70, y0, W - 30, y0, P.ink, 3);
      for (let i = 0; i < n; i++) { const j = q.top.indexOf(i); if (j >= 0 && fin > 0) g.fade(fin, () => { g.text(q.p[j].toFixed(2), X(i) + bw / 2, 372, 31, P.green, 'center', 750); }); else if (pick) g.text('0', X(i) + bw / 2, 372, 28, '#8aa099'); }
      g.text('G(x)', 74, 372, 27, P.ink, 'right', 700); const end = part(t, K * one, K * one + .9);
      for (let i = 0; i < n; i++) { g.box(X(i), 570 - 118 * many[i] / 2000 * end, bw, 118 * many[i] / 2000 * end, GL.blue, null, 0, 5); if (end > .6) g.text(Math.round(many[i] / 20) + '%', X(i) + bw / 2, 560 - 118 * many[i] / 2000, 25, P.blue, 'center', 650); g.text(i + 1, X(i) + bw / 2, 602, 27, P.ink, 'center', 650); }
      g.line(70, 570, W - 30, 570, P.ink, 3); g.text('how often each expert is picked in 2,000 noisy draws', 74, 424, 27, P.blue, 'left', 650);
    } };
  });

  /* ---------- GShard: top-1 plus a random second expert, with a capacity per expert ---------- */
  demo('capacity', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), word = ['To', 'be', 'or', 'not', 'to', 'be', ',', 'that', 'is', 'the', 'question', ':', 'whether', 'nobler'], n = 4, C = 6, col = ['green', 'blue', 'amber', 'violet']; let R, sd = 0;
    do { const r = rng(++sd), load = Array(n).fill(0), bias = [.1, 1.2, -.3, .5]; R = word.map(w => { const p = softmax(bias.map(b => b + .9 * gauss(r))), a = p.indexOf(Math.max(...p)); let u = r() * (1 - p[a]), b = 0; for (let i = 0; i < n; i++) if (i !== a) { b = i; u -= p[i]; if (u <= 0) break; } const put = i => load[i] < C ? load[i]++ : -1; return { w, p, a, b, sa: put(a), sb: put(b) }; }); }
    while (R.filter(q => q.sa < 0 && q.sb < 0).length !== 2 || R[R.length - 1].sa < 0);
    const one = .62, X = i => 40 + i * 330, chip = (s, x, y, c, solid) => { g.box(x, y, 136, 44, solid ? P[c] : P[c + 'Bg'], P[c], 3, 10); g.text(s, x + 68, y + 31, 25, solid ? '#fff' : P[c], 'center', 650); };
    return { dur: .4 + one * word.length, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = Math.min(word.length - 1, Math.floor((t - .4) / one)), f = clamp((t - .4 - k * one) / one), q = R[Math.max(k, 0)];
      word.forEach((w, i) => { const x = 36 + i * 119, now = i === k && t < .4 + one * word.length - .02; g.box(x, 8, 112, 46, i < k || !now && k === word.length - 1 ? '#f6f9f8' : now ? P.ink : '#fff', now ? P.ink : '#b9cbc4', 3, 10); g.text(w, x + 56, 40, 25, now ? '#fff' : i <= k ? '#8aa099' : P.ink, 'center', 650); });
      for (let i = 0; i < n; i++) { const x = X(i), used = Math.max(0, ...R.slice(0, k + 1).flatMap(z => [z.a === i ? z.sa + 1 : 0, z.b === i ? z.sb + 1 : 0])), full = used >= C;
        g.box(x, 232, 300, 26, '#eef4f2', null, 0, 6); if (k >= 0) g.box(x, 232, Math.max(6, 300 * q.p[i] * part(f, 0, .3)), 26, GL[col[i]], null, 0, 6); if (k >= 0 && f > .3) g.text(q.p[i].toFixed(2), x + 294, 254, 23, P[col[i]], 'right', 700);
        g.box(x, 272, 300, 222, '#fff', full ? P.rose : P[col[i]], full ? 6 : 4, 18); for (let s = 0; s < C; s++) g.box(x + 9 + s % 2 * 146, 284 + (s >> 1) * 68, 136, 56, '#f6f9f8', '#dbe8e2', 2, 10); g.text(`expert ${i + 1}`, x + 150, 538, 30, P[col[i]], 'center', 700); if (full) g.text('full', x + 292, 538, 28, P.rose, 'right', 700); }
      const slot = (i, s) => [X(i) + 9 + s % 2 * 146, 290 + (s >> 1) * 68]; let nOver = 0; const xO = 1370;
      g.box(xO, 272, 290, 222, P.roseBg, P.rose, 4, 18); g.text('overflowed', xO + 145, 538, 30, P.rose, 'center', 700); g.text('router p', 1370, 254, 25, P.muted, 'left', 650);
      R.forEach((z, j) => { if (j > k) return; const go = j < k ? 1 : part(f, .3, .95), from = [36 + j * 119, 8], fly = (to, c, solid) => chip(z.w, mix(from[0], to[0], go), mix(from[1], to[1], go), c, solid); if (go <= 0) return; if (z.sb >= 0) fly(slot(z.b, z.sb), col[z.b], false); if (z.sa >= 0) fly(slot(z.a, z.sa), col[z.a], true); if (z.sa < 0 && z.sb < 0) { fly([xO + 77, 290 + nOver * 68], 'rose', true); nOver++; } });
      if (k >= 0) { g.text('“' + q.w + '”', 40, 128, 34, P.ink, 'left', 700); g.text(`best expert: ${q.a + 1}${q.sa < 0 ? ' (full)' : ''}`, 260, 128, 30, P[col[q.a]], 'left', 700); g.text(`second, drawn at random: ${q.b + 1}${q.sb < 0 ? ' (full)' : ''}`, 600, 128, 30, P[col[q.b]], 'left', 700); }
      g.text('solid: first choice     light: second choice     6 slots per expert', 40, 186, 27, P.muted, 'left');
    } };
  });

  /* ---------- consistent self-attention: the same attention with and without tokens sampled from the other frames ---------- */
  demo('csa', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), F = 5, per = 4, S = 26, key = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];      // three parts: hat, body, scarf
    const run = share => { const r = rng(21), r2 = rng(5); let X = Array.from({ length: F }, () => { const c = key.map((_, k) => { const [lo, hi] = [[3.4, 5], [-.7, .7], [.4, 1.4]][k], h = (mix(lo, hi, r()) + 6) % 6; return [0, 4, 2].map(o => .32 + .62 * clamp(Math.abs((h + o) % 6 - 3) - 1)); }); return key.flatMap((k, i) => Array.from({ length: per }, () => ({ k: i, c: c[i].map(v => v + .05 * gauss(r)) }))); }); const hist = [X];
      for (let s = 0; s < S; s++) { X = X.map((frame, a) => { const pool = [...frame]; if (share) X.forEach((o, b) => { if (b !== a) o.forEach(q => r2() < .5 && pool.push(q)); }); return frame.map(q => { const w = softmax(pool.map(p => 6 * (q.k === p.k) + 0 * p.k)); return { k: q.k, c: q.c.map((v, i) => mix(v, sum(pool.map((p, j) => w[j] * p.c[i])), .3)) }; }); }); hist.push(X); } return hist; };
    const A = run(false), B = run(true), col = (X, f, k) => [0, 1, 2].map(i => sum(X[f].filter(q => q.k === k).map(q => q.c[i])) / per), spread = X => { let v = 0; key.forEach((_, k) => { const c = X.map((_, f) => col(X, f, k)), m = [0, 1, 2].map(i => sum(c.map(q => q[i])) / F); v += sum(c.map(q => sum(q.map((z, i) => (z - m[i]) ** 2)))); }); return Math.sqrt(v / F / 3); };
    const scene = [(x, y, w, h) => { ctx.fillStyle = '#e4f0fb'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#d5e4dd'; ctx.fillRect(x, y + h * .72, w, h * .28); g.dot(x + w * .8, y + h * .22, 20, '#ffd76a'); }, (x, y, w, h) => { ctx.fillStyle = '#eaf6f1'; ctx.fillRect(x, y, w, h); [.1, .3, .75, .92].forEach((a, i) => { ctx.fillStyle = '#bfe0d3'; ctx.beginPath(); ctx.moveTo(x + w * a - 36, y + h); ctx.lineTo(x + w * a, y + h * (.2 + .1 * (i % 2))); ctx.lineTo(x + w * a + 36, y + h); ctx.fill(); }); }, (x, y, w, h) => { ctx.fillStyle = '#dfe3f6'; ctx.fillRect(x, y, w, h); [[.15, .2], [.35, .12], [.85, .3], [.7, .12]].forEach(([a, b]) => g.dot(x + w * a, y + h * b, 5, '#fff')); ctx.fillStyle = '#c9cfe0'; ctx.fillRect(x, y + h * .78, w, h * .22); g.dot(x + w * .18, y + h * .88, 12, '#b4bbd2'); }, (x, y, w, h) => { ctx.fillStyle = '#fff7e6'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#cfe6f7'; ctx.fillRect(x, y + h * .62, w, h * .38); g.dot(x + w * .22, y + h * .24, 22, '#f3b76a'); }, (x, y, w, h) => { ctx.fillStyle = '#fdf0f1'; ctx.fillRect(x, y, w, h); g.box(x + 16, y + 22, 58, 62, '#dff0fb', '#c9b3a4', 5, 4); ctx.fillStyle = '#ead9cc'; ctx.fillRect(x, y + h * .8, w, h * .2); }];
    const pose = [0, -.07, .06, -.04, .08];
    const who = (x, y, X, f) => { const [hat, body, scarf] = [0, 1, 2].map(k => rgb(col(X, f, k))); ctx.save(); ctx.translate(x, y); ctx.rotate(pose[f]); ctx.lineJoin = 'round'; ctx.strokeStyle = P.ink; ctx.lineWidth = 5; const s = (d, c) => { const p = new Path2D(d); if (c) { ctx.fillStyle = c; ctx.fill(p); } ctx.stroke(p); };
      s('M-52 98C-58 20 -44 -34 0 -34C44 -34 58 20 52 98Z', body); s('M-40 -34C-40 -74 40 -74 40 -34C40 2 -40 2 -40 -34Z', '#fbe6cf'); s('M-44 2C-20 18 20 18 44 2L46 20C20 36 -20 36 -46 20Z', scarf); s('M20 24L34 62L52 54L38 18Z', scarf); s('M-46 -50C-40 -104 40 -104 46 -50Z', hat); s('M-54 -50H54', null); g.dot(0, -96, 9, '#fff', P.ink, 4); g.dot(-14, -30, 5, P.ink); g.dot(14, -30, 5, P.ink); const m = new Path2D('M-9 -15Q0 -7 9 -15'); ctx.lineWidth = 4; ctx.stroke(m); ctx.restore(); };
    const w = 232, h = 222, X0 = i => 330 + i * 256;
    return { dur: 5.5, draw(t) {
      ctx.clearRect(0, 0, W, H); const s = Math.round(S * part(t, .8, 5.1));
      [[A, 20, 'Self-attention', 'each frame alone', P.muted], [B, 304, 'Consistent', 'self-attention', P.green]].forEach(([Z, y, a, b, c], row) => { g.text(a, 0, y + 74, 34, c, 'left', 750); g.text(b, 0, y + 116, 34, c, 'left', row ? 750 : 500); g.text('color spread', 0, y + 166, 25, P.muted, 'left'); g.text(spread(Z[s]).toFixed(2), 172, y + 167, 30, c, 'left', 750);
        for (let f = 0; f < F; f++) { ctx.save(); ctx.beginPath(); ctx.roundRect(X0(f), y, w, h, 16); ctx.clip(); scene[f](X0(f), y, w, h); who(X0(f) + w / 2, y + 126, Z[s], f); ctx.restore(); g.box(X0(f), y, w, h, null, row ? P.green : '#b9cbc4', 4, 16); if (row && f) { const k = part(t, .5, .9) * (1 - part(t, 4.9, 5.3)) * .8 + .2; g.fade(k, () => { g.line(X0(f) - 24, y + h / 2, X0(f), y + h / 2, P.green, 6); }); } } });
      g.text(`attention step ${s}`, W, H - 6, 26, P.muted, 'right', 650);
    } };
  });

  /* ---------- a tiny radiance field: soft ellipsoids, rendered by marching rays ---------- */
  const FIELD = (() => { const e = (c, r, col, d = 14) => ({ c, r, col, d }), gr = [.13, .55, .38], g2 = [.2, .65, .42], pot = [.84, .43, .24];
    return [e([0, -.62, 0], [.4, .3, .4], pot), e([0, -.36, 0], [.46, .09, .46], [.92, .55, .33]), e([0, .12, 0], [.25, .55, .25], gr), e([.4, .14, 0], [.2, .1, .1], g2), e([.52, .32, 0], [.1, .24, .1], g2), e([-.36, -.04, .04], [.18, .09, .09], g2), e([-.48, .16, .04], [.1, .24, .1], g2), e([.02, .7, 0], [.17, .1, .17], [.93, .36, .55]), e([0, .76, 0], [.07, .06, .07], [1, .84, .3]), e([.09, .22, .235], [.032, .045, .03], [.05, .1, .1], 30), e([-.09, .22, .235], [.032, .045, .03], [.05, .1, .1], 30), e([0, .08, .245], [.06, .02, .03], [.05, .1, .1], 30)]; })();
  const marchRay = (o, d, n = 34, near = 1.5, far = 3.7) => { let T = 1, r = 0, gg = 0, b = 0; const dt = (far - near) / n; for (let i = 0; i < n && T > .01; i++) { const s = near + (i + .5) * dt, x = o[0] + d[0] * s, y = o[1] + d[1] * s, z = o[2] + d[2] * s; let den = 0, cr = 0, cg = 0, cb = 0; if (x * x + z * z > .55 || y > 1 || y < -1) continue; for (const e of FIELD) { const u = (x - e.c[0]) / e.r[0], v = (y - e.c[1]) / e.r[1], w = (z - e.c[2]) / e.r[2], q = u * u + v * v + w * w; if (q > 1.4) continue; const sg = e.d / (1 + Math.exp((q - 1) * 9)) * (e.d > 20 ? 6 : 1), sh = .72 + .28 * clamp(.5 + .5 * (v * .7 + u * .4 + w * .4)); den += sg; cr += sg * e.col[0] * sh; cg += sg * e.col[1] * sh; cb += sg * e.col[2] * sh; } if (den < 1e-3) continue; const a = 1 - Math.exp(-den * dt), k = T * a / den; r += k * cr; gg += k * cg; b += k * cb; T *= 1 - a; } return [r + T, gg + T, b + T]; };
  const camera = (az, el, R = 2.6) => { const o = [R * Math.cos(el) * Math.sin(az), R * Math.sin(el), R * Math.cos(el) * Math.cos(az)], f = o.map(v => -v / R), rt = [Math.cos(az), 0, -Math.sin(az)], up = [f[1] * rt[2] - f[2] * rt[1], f[2] * rt[0] - f[0] * rt[2], f[0] * rt[1] - f[1] * rt[0]].map(v => -v); return { o, f, rt, up }; };
  const render = (cv, cam, size) => { cv.width = cv.height = size; const c = cv.getContext('2d'), im = c.createImageData(size, size); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const u = (i + .5) / size * 2 - 1, v = 1 - (j + .5) / size * 2, d = [0, 1, 2].map(k => cam.f[k] + .4 * (u * cam.rt[k] + v * cam.up[k])), L = Math.hypot(...d), q = marchRay(cam.o, d.map(x => x / L)); const p = 4 * (j * size + i); for (let k = 0; k < 3; k++) im.data[p + k] = 255 * clamp(q[k]); im.data[p + 3] = 255; } c.putImageData(im, 0, 0); };
  demo('orbit', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(9), cams = Array.from({ length: 100 }, () => [2 * Math.PI * r(), Math.asin(.05 + .85 * r())]), view = camera(.35, .42, 7), cv = document.createElement('canvas'), cv0 = document.createElement('canvas'); render(cv0, camera(.35, .42), 130);
    const pr = p => { const q = [0, 1, 2].map(i => p[i] - view.o[i]), z = sum(q.map((v, i) => v * view.f[i])); return [300 + 660 * sum(q.map((v, i) => v * view.rt[i])) / z, 330 - 660 * sum(q.map((v, i) => v * view.up[i])) / z, z]; };
    const frustum = (az, el, c, w, s = .16) => { const k = camera(az, el, 2.6), pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => pr(k.o.map((v, i) => v + s * (1.6 * k.f[i] + a * k.rt[i] * .8 + b * k.up[i] * .8)))), o = pr(k.o); pts.forEach((p, i) => { const n = pts[(i + 1) % 4]; g.line(p[0], p[1], n[0], n[1], c, w); g.line(o[0], o[1], p[0], p[1], c, w); }); return o; };
    let last = -1; return { dur: 9, reset() { last = -1; }, draw(t) {
      const f = Math.round(t * 16) / 16; if (f === last) return; last = f; const az = -1.7 + 7.7 * part(f, 0, 9), el = .3 + .25 * Math.sin(1.3 * f);
      ctx.clearRect(0, 0, W, H); ctx.imageSmoothingEnabled = true; const seen = Math.round(100 * part(f, 0, 2)); cams.slice(0, seen).forEach(([a, e]) => { if (Math.cos(a - .35) <= 0) frustum(a, e, '#c9d8d2', 2); }); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(cv0, 176, 218, 250, 250); ctx.restore(); cams.slice(0, seen).forEach(([a, e]) => { if (Math.cos(a - .35) > 0) frustum(a, e, '#a9beb6', 2); });
      const o = frustum(az, el, P.amber, 5, .24), c = pr([0, 0, 0]); g.line(o[0], o[1], mix(o[0], c[0], .75), mix(o[1], c[1], .75), P.amber, 3, [9, 9]);
      render(cv, camera(az, el), f >= 9 ? 240 : 104); g.box(690, 40, 500, 500, '#fff', P.amber, 6, 14); ctx.drawImage(cv, 700, 50, 480, 480);
      g.text('100 input views on a hemisphere', 300, 34, 28, P.ink, 'center', 650); g.text('new view, rendered ray by ray', 940, 24, 28, P.amber, 'center', 650);
    } };
  });

  /* ---------- volume rendering along one ray ---------- */
  demo('ray', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), n = 44, L = 6, dt = L / n, S = Array.from({ length: n }, (_, i) => { const s = (i + .5) * dt, a = 1.1 * Math.exp(-(((s - 1.7) / .42) ** 2)), b = 5 * Math.exp(-(((s - 4) / .5) ** 2)), d = a + b; return { s, d, c: d < 1e-4 ? [1, 1, 1] : [[.96, .68, .2], [.06, .5, .41]].reduce((q, c, j) => q.map((v, i) => v + c[i] * (j ? b : a) / d), [0, 0, 0]) }; });
    let T = 1; const C = [0, 0, 0]; S.forEach(q => { q.T = T; q.a = 1 - Math.exp(-q.d * dt); q.w = T * q.a; T *= 1 - q.a; q.c.forEach((v, i) => C[i] += q.w * v); q.C = [...C]; q.left = T; });
    const x0 = 262, x1 = 1340, X = s => x0 + s / L * (x1 - x0), rows = [['density  σ', 306, 78, 'd', 5.4, P.ink], ['transmittance  T', 424, 78, 'T', 1, P.blue], ['weight  T·α', 542, 78, 'w', .42, P.rose]];
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = Math.round(n * part(t, .5, 6.4)), blob = (s, r, c) => { const q = ctx.createRadialGradient(X(s), 110, 5, X(s), 110, r); q.addColorStop(0, c); q.addColorStop(1, c.slice(0, 7) + '00'); ctx.fillStyle = q; ctx.fillRect(X(s) - r, 0, 2 * r, 225); };
      blob(1.7, 118, '#f5ad3390'); blob(4, 122, '#0f8069ff');
      ctx.beginPath(); ctx.moveTo(62, 110); ctx.quadraticCurveTo(110, 62, 158, 110); ctx.quadraticCurveTo(110, 158, 62, 110); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); g.dot(114, 110, 19, P.blue, P.ink, 4); g.dot(116, 110, 8, P.ink); g.arrow(168, 110, x1 + 34, 110, P.ink, 4);
      S.forEach((q, i) => g.dot(X(q.s), 110, i === k - 1 && k < n ? 12 : 6.5, i < k ? rgb(q.d > .02 ? q.c : [.72, .8, .77]) : '#fff', P.ink, 2));
      rows.forEach(([name, y, h, key, max, c]) => { g.text(name, 240, y - 26, 27, c, 'right', 700); g.line(x0, y, x1, y, '#9db4ac', 2); S.slice(0, k).forEach(q => { const v = h * q[key] / max; g.box(X(q.s) - 9, y - v, 18, Math.max(v, 1.5), key === 'w' && q.d > .02 ? rgb(q.c) : key === 'T' ? GL.blue : key === 'd' ? '#9db4ac' : '#dbe8e2', null, 0, 3); }); });
      const q = S[Math.max(0, k - 1)], sofar = k ? q.C : [0, 0, 0], left = k ? q.left : 1; g.text('pixel so far', 1520, 60, 29, P.ink, 'center', 700); g.box(1420, 80, 200, 200, rgb(sofar.map(v => v + left)), P.ink, 5, 16); g.text('light still', 1520, 340, 28, P.blue, 'center', 650); g.text('getting through', 1520, 374, 28, P.blue, 'center', 650); g.text(Math.round(100 * left) + '%', 1520, 436, 50, P.blue, 'center', 750); g.text(`sample ${k} / ${n}`, 1520, 540, 28, P.muted, 'center', 600);
    } };
  });

  /* ---------- positional encoding: the same small MLP fits one row of pixels from x and from γ(x) ---------- */
  demo('pe', ({ ctx, W, H, P }) => {
    const N = 110, hid = 28, steps = 420, xs = Array.from({ length: N }, (_, i) => (i + .5) / N * 2 - 1), bump = (x, a, b) => 1 / (1 + Math.exp(-60 * (x - a))) - 1 / (1 + Math.exp(-60 * (x - b))), y = xs.map(x => .3 + .22 * Math.sin(2.2 * x) + .5 * bump(x, -.72, -.52) - .28 * bump(x, -.2, -.12) + .4 * bump(x, -.02, .06) - .3 * bump(x, .14, .22) + .13 * Math.sin(38 * x) * bump(x, .42, .95));
    const net = (enc, seed) => { const r = rng(seed), I = xs.map(enc), d = I[0].length, sz = [d, hid, hid, 1], Ws = [0, 1, 2].map(l => Float64Array.from({ length: (sz[l] + 1) * sz[l + 1] }, (_, i) => (i + 1) % (sz[l] + 1) ? gauss(r) * Math.sqrt(2 / sz[l]) : (l ? 0 : gauss(r) * .5))), M = Ws.map(w => new Float64Array(w.length)), V = Ws.map(w => new Float64Array(w.length)); let s = 0; const hist = [];
      const step = () => { const Gd = Ws.map(w => new Float64Array(w.length)), out = []; for (let n = 0; n < N; n++) { const A = [I[n]]; for (let l = 0; l < 3; l++) { const a = A[l], m = sz[l] + 1, b = new Array(sz[l + 1]); for (let j = 0; j < sz[l + 1]; j++) { let v = Ws[l][j * m + m - 1]; for (let i = 0; i < m - 1; i++) v += Ws[l][j * m + i] * a[i]; b[j] = l < 2 ? Math.max(0, v) : v; } A.push(b); } out.push(A[3][0]); let del = [2 * (A[3][0] - y[n]) / N]; for (let l = 2; l >= 0; l--) { const m = sz[l] + 1, a = A[l], nd = new Array(m - 1).fill(0); for (let j = 0; j < sz[l + 1]; j++) { const e = del[j]; if (!e) continue; for (let i = 0; i < m - 1; i++) { Gd[l][j * m + i] += e * a[i]; nd[i] += e * Ws[l][j * m + i]; } Gd[l][j * m + m - 1] += e; } del = l ? nd.map((v, i) => a[i] > 0 ? v : 0) : nd; } }
        s++; const lr = .012 * Math.min(1, (steps - s) / (steps * .4) + .1); Ws.forEach((w, l) => { for (let i = 0; i < w.length; i++) { M[l][i] = .9 * M[l][i] + .1 * Gd[l][i]; V[l][i] = .99 * V[l][i] + .01 * Gd[l][i] ** 2; w[i] -= lr * M[l][i] / (1 - .9 ** s) / (Math.sqrt(V[l][i] / (1 - .99 ** s)) + 1e-8); } }); hist.push(Float32Array.from(out)); }; return { step, hist }; };
    const g = pen(ctx, P), A = net(x => [x], 3), B = net(x => [x, ...[0, 1, 2, 3, 4].flatMap(k => [Math.sin(2 ** k * Math.PI * x), Math.cos(2 ** k * Math.PI * x)])], 3), sim = inBackground(() => { A.step(); B.step(); return A.hist.length < steps; });
    const psnr = o => -10 * Math.log10(sum([...o].map((v, i) => (clamp(v) - y[i]) ** 2)) / N);
    return simulated(7, sim, t => {
      ctx.clearRect(0, 0, W, H); const s = Math.min(steps - 1, Math.floor(steps * clamp((t - .3) / 6.3) ** 1.8));
      [[A, 'from x alone', P.rose, 0], [B, 'from γ(x), five frequencies', P.green, 870]].forEach(([Z, name, c, ox]) => { const o = Z.hist[s], x0 = ox + 86, bw = 736, X = i => x0 + i * (bw / (N - 1)), Y = v => 330 - 240 * v, strip = (v, yy) => { for (let i = 0; i < N; i++) { const q = clamp(v[i]); ctx.fillStyle = rgb([mix(.08, .97, q), mix(.17, .95, q), mix(.24, .84, q)]); ctx.fillRect(x0 + i * bw / N, yy, bw / N + 1, 52); } g.box(x0, yy, bw, 52, null, P.ink, 2, 0); };
        g.text(name, x0, 38, 32, c, 'left', 750); g.text(`${psnr(o).toFixed(1)} dB`, x0 + bw, 38, 32, c, 'right', 750); g.path([...y].map((v, i) => [X(i), Y(v)]), '#b9cbc4', 10); g.path([...o].map((v, i) => [X(i), Y(clamp(v, -.05, 1.15))]), c, 5); strip(y, 372); strip(o, 446); g.text('target', x0 - 14, 407, 26, P.muted, 'right', 650); g.text('fit', x0 - 14, 481, 26, c, 'right', 650); });
      g.text(`${s + 1} steps of Adam on the same network, two hidden layers of ${hid}`, W / 2, H - 8, 28, P.muted, 'center');
    });
  });

  /* ---------- 2D Gaussians fitted to a picture: alpha compositing, gradients by hand, Adam, clone and split ---------- */
  demo('splat', ({ ctx, W, H, P }) => {
    const w = 96, h = 78, g = pen(ctx, P), off = document.createElement('canvas'); off.width = w; off.height = h; const o = off.getContext('2d', { willReadFrequently: true });
    { const sky = o.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#8cc4ec'); sky.addColorStop(1, '#fbeccb'); o.fillStyle = sky; o.fillRect(0, 0, w, h); o.fillStyle = '#fff6d8'; o.beginPath(); o.arc(16, 15, 7, 0, 7); o.fill(); o.fillStyle = '#7db79b'; o.beginPath(); o.ellipse(22, 80, 44, 22, 0, 0, 7); o.fill(); o.fillStyle = '#2f8a6c'; o.beginPath(); o.ellipse(80, 84, 40, 20, 0, 0, 7); o.fill();
      o.save(); o.beginPath(); o.arc(56, 27, 19, 0, 7); o.rect(47, 42, 18, 9); o.clip(); ['#c8344c', '#f7d15a', '#c8344c', '#f7d15a', '#c8344c'].forEach((c, i) => { o.fillStyle = c; o.fillRect(37 + i * 7.8, 0, 8, 60); }); o.restore(); o.fillStyle = '#8a4b1e'; o.fillRect(51, 57, 10, 7); o.strokeStyle = '#5a3a20'; o.lineWidth = .8; o.beginPath(); o.moveTo(48, 50); o.lineTo(51, 57); o.moveTo(64, 50); o.lineTo(61, 57); o.stroke(); }
    const D = o.getImageData(0, 0, w, h).data, tgt = new Float32Array(w * h * 3); for (let i = 0; i < w * h; i++) for (let k = 0; k < 3; k++) tgt[3 * i + k] = D[4 * i + k] / 255;
    const bgc = [0, 1, 2].map(k => { let s = 0; for (let i = 0; i < w * h; i++) s += tgt[3 * i + k]; return s / w / h; }), sg = x => 1 / (1 + Math.exp(-x)), r = rng(2), steps = 330, snaps = [];
    const mk = (x, y, s, c) => ({ p: [x, y, Math.log(s), Math.log(s), 0, ...c, .4], m: new Float64Array(9), v: new Float64Array(9), g: 0 }); let G = Array.from({ length: 14 }, () => { const x = w * r(), y = h * r(), i = 3 * ((y | 0) * w + (x | 0)); return mk(x, y, 9, [tgt[i], tgt[i + 1], tgt[i + 2]].map(v => mix(v, .5, .3))); });
    const LR = [.45, .45, .035, .035, .03, .02, .02, .02, .05]; let s = 0;
    const pass = grad => { const im = new Float32Array(w * h * 3), hits = []; for (let i = 0; i < w * h; i++) for (let k = 0; k < 3; k++) im[3 * i + k] = bgc[k];
      G.forEach(q => { const [x, y, lx, ly, th] = q.p, a = Math.exp(-lx), b = Math.exp(-ly), c = Math.cos(th), sn = Math.sin(th), al = sg(q.p[8]), R = 3 * Math.exp(Math.max(lx, ly)), H = []; for (let j = Math.max(0, Math.ceil(y - R)); j <= Math.min(h - 1, y + R); j++) for (let i = Math.max(0, Math.ceil(x - R)); i <= Math.min(w - 1, x + R); i++) { const dx = i - x, dy = j - y, u = (c * dx + sn * dy) * a, v = (-sn * dx + c * dy) * b, z = u * u + v * v; if (z > 9) continue; const f = al * Math.exp(-z / 2), n = 3 * (j * w + i); if (grad) H.push(n, f, u, v, im[n], im[n + 1], im[n + 2]); for (let k = 0; k < 3; k++) im[n + k] = f * q.p[5 + k] + (1 - f) * im[n + k]; } hits.push(H); });
      if (!grad) return im; const adj = new Float32Array(im.length); let L = 0; for (let i = 0; i < im.length; i++) { const e = im[i] - tgt[i]; L += e * e; adj[i] = 2 * e; } s++;
      for (let q = G.length - 1; q >= 0; q--) { const z = G[q], H = hits[q], d = new Float64Array(9), a = Math.exp(-z.p[2]), b = Math.exp(-z.p[3]), c = Math.cos(z.p[4]), sn = Math.sin(z.p[4]), al = sg(z.p[8]); for (let i = 0; i < H.length; i += 7) { const n = H[i], f = H[i + 1], u = H[i + 2], v = H[i + 3]; let df = 0; for (let k = 0; k < 3; k++) { df += adj[n + k] * (z.p[5 + k] - H[i + 4 + k]); d[5 + k] += adj[n + k] * f; adj[n + k] *= 1 - f; } const t = df * f; d[0] += t * (u * a * c - v * b * sn); d[1] += t * (u * a * sn + v * b * c); d[2] += t * u * u; d[3] += t * v * v; d[4] += t * (-u * v * a / b + v * u * b / a); d[8] += df * f * (1 - al); }
        z.g = .8 * z.g + .2 * Math.hypot(d[0], d[1]); for (let i = 0; i < 9; i++) { z.m[i] = .85 * z.m[i] + .15 * d[i]; z.v[i] = .97 * z.v[i] + .03 * d[i] ** 2; z.n = z.n || 0; z.p[i] -= LR[i] * (s > steps * .7 ? .35 : 1) * z.m[i] / (Math.sqrt(z.v[i]) + 1e-4); } z.p[2] = clamp(z.p[2], -.5, 3.6); z.p[3] = clamp(z.p[3], -.5, 3.6); for (let k = 5; k < 8; k++) z.p[k] = clamp(z.p[k]); }
      return L / im.length; };
    const grow = () => { const A = [...G].sort((a, b) => b.g - a.g).slice(0, Math.ceil(G.length * .55)), out = []; G.forEach(q => { if (!A.includes(q)) return out.push(q); const S = Math.max(q.p[2], q.p[3]), long = q.p[2] >= q.p[3] ? q.p[4] : q.p[4] + Math.PI / 2, R = Math.exp(S) * .7, cp = (k, sh) => { const p = [...q.p]; p[0] += k * R * Math.cos(long); p[1] += k * R * Math.sin(long); p[2] -= sh; p[3] -= sh; return { p, m: new Float64Array(9), v: Float64Array.from(q.v), g: 0 }; }; S > Math.log(5) ? out.push(cp(-1, .47), cp(1, .47)) : out.push(q, cp(.8, 0)); }); G = out; };
    const snap = L => { const im = pass(false), q = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) q[4 * i + k] = 255 * im[3 * i + k]; q[4 * i + 3] = 255; } snaps.push({ q, s, n: G.length, L, e: G.map(z => [...z.p]) }); };
    const sim = inBackground(() => { if (!s) snap(1); const L = pass(true); if ([50, 95, 140, 185].includes(s)) grow(); if (s % 3 === 0) snap(L); return s < steps; });
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const X = [0, 575, 1150], sw = 546, shh = sw * h / w;
    return simulated(9, sim, t => {
      ctx.clearRect(0, 0, W, H); const z = snaps[Math.min(snaps.length - 1, Math.floor(snaps.length * clamp((t - .4) / 8.2) ** 1.25))]; cv.getContext('2d').putImageData(new ImageData(z.q, w, h), 0, 0); ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, X[0], 48, sw, shh); ctx.drawImage(cv, X[1], 48, sw, shh); ctx.save(); ctx.beginPath(); ctx.rect(X[2], 48, sw, shh); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(X[2], 48, sw, shh); const k = sw / w; z.e.forEach(p => { ctx.beginPath(); ctx.ellipse(X[2] + (p[0] + .5) * k, 48 + (p[1] + .5) * k, Math.exp(p[2]) * k * 1.25, Math.exp(p[3]) * k * 1.25, p[4], 0, 7); ctx.globalAlpha = .35 + .5 * sg(p[8]); ctx.fillStyle = rgb(p.slice(5, 8)); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8; ctx.stroke(); }); ctx.restore();
      X.forEach(x => g.box(x + 1, 49, sw - 2, shh - 2, null, P.ink, 3, 4)); g.text('target image', X[0] + sw / 2, 34, 29, P.ink, 'center', 700); g.text('rendered', X[1] + sw / 2, 34, 29, P.green, 'center', 700); g.text('the Gaussians', X[2] + sw / 2, 34, 29, P.blue, 'center', 700);
      const y = 48 + shh + 46; g.text(`step ${z.s}`, X[0] + 4, y, 32, P.ink, 'left', 700); g.text(`PSNR ${(z.L < 1 ? -10 * Math.log10(z.L) : -10 * Math.log10(snaps[1].L)).toFixed(1)} dB`, X[1] + 4, y, 32, P.green, 'left', 700); g.text(`${z.n} Gaussians`, X[2] + 4, y, 32, P.blue, 'left', 700);
    });
  });

  /* ---------- score distillation on a toy: x = g(θ) = θ in the plane; the frozen "diffusion model" knows one Gaussian per prompt ---------- */
  demo('sds', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), M = [[-1.3, .55, 'a cactus', 'green'], [1.25, .5, 'a robot', 'blue'], [.1, -.75, 'a teapot', 'amber']], s0 = .16, r = rng(7), N = 66, S = 260, U = 215, X = x => W / 2 + U * x, Y = y => H / 2 - 6 - U * y;
    let th = Array.from({ length: N }, () => [2 * (2 * r() - 1), 1.3 * (2 * r() - 1)]); const hist = [th], y = i => M[i % 3];
    for (let k = 0; k < S; k++) { th = th.map((p, i) => { const t = .02 + .96 * r(), a = Math.cos(Math.PI * t / 2), s = Math.sin(Math.PI * t / 2), e = [gauss(r), gauss(r)], lr = .05 * (1 - .85 * k / S); return p.map((v, j) => { const z = a * v + s * e[j], hat = s * (z - a * y(i)[j]) / (a * a * s0 * s0 + s * s); return v - lr * (hat - e[j]) * s; }); }); hist.push(th); }
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = Math.round(S * part(t, .5, 6.6)); M.forEach(([a, b, s, c]) => { const q = ctx.createRadialGradient(X(a), Y(b), 4, X(a), Y(b), 120); q.addColorStop(0, GL[c]); q.addColorStop(1, GL[c] + '00'); ctx.fillStyle = q; ctx.fillRect(X(a) - 120, Y(b) - 120, 240, 240); });
      for (let i = 0; i < N; i++) { const h = hist.slice(Math.max(0, k - 16), k + 1); if (h.length > 1) g.path(h.map(q => [X(q[i][0]), Y(q[i][1])]), GL[y(i)[3]], 3); } hist[k].forEach((q, i) => g.dot(X(q[0]), Y(q[1]), 9.5, P[y(i)[3]], '#fff', 2.5)); M.forEach(([a, b, s, c]) => { ctx.font = `700 30px ${P.sans}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = '#fff'; ctx.strokeText(`“${s}”`, X(a), Y(b) - 112); g.text(`“${s}”`, X(a), Y(b) - 112, 30, P[c], 'center', 700); }); g.box(2, 2, W - 4, H - 4, null, '#b9cbc4', 3, 18); g.text(`step ${k}`, W - 26, 44, 29, P.ink, 'right', 700);
    } };
  });

  /* ---------- swiss roll: noise is added, then removed with the exact score of the training points ---------- */
  demo('swiss', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(3), N = 340, D = Array.from({ length: N }, () => { const a = 1.4 * Math.PI * (1 + 1.7 * Math.sqrt(r())), q = a / 11.5; return [q * Math.cos(a) * 1.05 + .012 * gauss(r), q * Math.sin(a) * 1.05 + .012 * gauss(r)]; }), E = D.map(() => [gauss(r) * .8, gauss(r) * .8]), K = 54, sg = k => .004 + .996 * (k / K) ** 2, al = k => Math.sqrt(1 - sg(k) ** 2 * .9999), F = [], B = [];
    for (let k = 0; k <= K; k++) F.push(D.map((d, i) => d.map((v, j) => al(k) * v + sg(k) * E[i][j]))); let X = D.map(() => [gauss(r) * .8, gauss(r) * .8]), k = K; B.push(X);
    const sim = inBackground(() => { const a = al(k), s = sg(k), a2 = al(k - 1), s2 = sg(k - 1), v = 2 * (.64 * s * s + 2e-4 * a * a); X = X.map(x => { let W = 0, m0 = 0, m1 = 0, best = 1e9; const q = D.map(d => { const z = ((x[0] - a * d[0]) ** 2 + (x[1] - a * d[1]) ** 2) / v; if (z < best) best = z; return z; }); q.forEach((z, i) => { const w = Math.exp(best - z); W += w; m0 += w * D[i][0]; m1 += w * D[i][1]; }); return [m0 / W, m1 / W].map((m, j) => a2 * m + s2 * (x[j] - a * m) / s); }); B.push(X); return --k > 0; });
    const pane = (x, Z, c, name) => { g.box(x, 52, 560, 480, '#fff', '#b9cbc4', 3, 14); Z.forEach(q => g.dot(x + 280 + 205 * q[0], 292 + 205 * q[1], 5, c)); g.text(name, x + 280, 34, 30, c, 'center', 700); };
    return simulated(9, sim, t => { ctx.clearRect(0, 0, W, H); const a = Math.round(K * part(t, .3, 4)), b = Math.round(K * part(t, 4.6, 8.7)), clip = Z => Z.filter(q => Math.abs(q[0]) < 1.33 && Math.abs(q[1]) < 1.13); pane(0, clip(F[a]), P.blue, 'forward: add noise'); pane(650, clip(B[b]), P.rose, 'reverse: remove noise'); g.arrow(572, 292, 640, 292, P.muted, 6); g.text(`t = ${(a / K).toFixed(2)} T`, 280, H - 6, 28, P.blue, 'center', 650); g.text(`t = ${(1 - b / K).toFixed(2)} T`, 930, H - 6, 28, P.rose, 'center', 650); });
  });
})();
