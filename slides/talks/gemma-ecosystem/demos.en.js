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

/* Elo ratings from simulated pairwise votes: P(A wins) = 1 / (1 + 10^((Rb - Ra)/400)), then R += K (result - P) */
demo('elo', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), names = ['A', 'B', 'C', 'D', 'E'], truth = [1130, 1060, 1000, 940, 870], col = [P.green, P.blue, P.amber, P.violet, P.rose];
  const N = 1600, r = rand(7), R = names.map(() => 1000), log = [R.slice()], games = [];
  const p = (a, b) => 1 / (1 + 10 ** ((b - a) / 400));
  for (let i = 0; i < N; i++) {
    const a = Math.floor(r() * 5), b = (a + 1 + Math.floor(r() * 4)) % 5, win = r() < p(truth[a], truth[b]) ? 1 : 0, e = p(R[a], R[b]), K = i < 200 ? 20 : i < 600 ? 8 : 3;
    R[a] += K * (win - e); R[b] -= K * (win - e); games.push([a, b, win, e]); log.push(R.slice());
  }
  const x0 = 470, x1 = W - 150, y0 = 560, X = i => x0 + (x1 - x0) * i / N, Y = v => y0 - (v - 800) * 1.28;
  return { dur: 9, draw(t) {
    const n = Math.max(1, Math.round(N * (t / 9) ** 1.8)), g = games[Math.min(N - 1, n - 1)], now = log[n];
    c.clearRect(0, 0, W, H);
    k.text('Match', 30, 52, 30, P.muted); k.text(String(n), 190, 54, 44, P.ink, 'center', 750); k.text('\x20', 220, 52, 30, P.muted);
    [0, 1].forEach(s => { const x = 24 + s * 200, m = g[s], won = (s === 0) === (g[2] === 1); k.box(x, 90, 170, 170, 26, won ? P.greenBg : P.gray, won ? P.green : P.line, 5); k.text(names[m], x + 85, 200, 84, col[m], 'center', 780); k.text(won ? 'Win' : 'Loss', x + 85, 240, 26, won ? P.green : P.muted, 'center', 700); });
    k.text('Predicted: left wins', 24, 312, 26, P.muted); k.box(24, 330, 370, 26, 13, '#e7efec'); k.box(24, 330, 370 * g[3], 26, 13, P.blue); k.text((g[3] * 100).toFixed(0) + '%', 394, 312, 28, P.blue, 'right', 700);
    k.text('R ← R + K·(result − predicted)', 24, 424, 26, P.ink, 'left', 600);
    [850, 950, 1050, 1150].forEach(v => { k.line([[x0, Y(v)], [x1, Y(v)]], P.line, 2); k.text(v, x0 - 14, Y(v) + 9, 24, P.muted, 'right'); });
    truth.forEach((v, i) => k.line([[x0, Y(v)], [x1, Y(v)]], col[i] + '66', 3, [10, 10]));
    const st = Math.max(1, Math.floor(n / 400));
    names.forEach((m, i) => { const pts = []; for (let j = 0; j <= n; j += st) pts.push([X(j), Y(log[j][i])]); pts.push([X(n), Y(now[i])]); k.line(pts, col[i], 4.5); });
    names.map((m, i) => [Y(now[i]), i]).sort((a, b) => a[0] - b[0]).reduce((last, [y, i]) => { const yy = Math.max(y, last + 32); k.text(`${names[i]} ${now[i].toFixed(0)}`, X(n) + 16, yy + 9, 28, col[i], 'left', 700); return yy; }, 0);
    k.line([[x0, y0], [x1, y0]], P.muted, 3); k.text('Votes', (x0 + x1) / 2, y0 + 44, 26, P.muted, 'center'); k.text('Dashed: strength set in the simulation', x1, 44, 25, P.muted, 'right');
  } };
});

/* Score before and after style control: numbers from the two tables */
demo('slope', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), D = [['Gemini-Exp-1121', 1365, 1292], ['ChatGPT-4o-latest (2024-11-20)', 1361, 1312], ['Gemini-Exp-1114', 1344, 1268], ['o1-preview', 1334, 1301], ['o1-mini', 1308, 1258], ['Gemini-1.5-Pro-002', 1301, 1266], ['Gemini-1.5-Pro-Exp-0827', 1299, 1269], ['GPT-4o-2024-05-13', 1285, 1262], ['Claude 3.5 Sonnet (20241022)', 1282, 1283]];
  const xa = 560, xb = 1130, rk = j => { const o = D.map((d, i) => i).sort((a, b) => D[b][j] - D[a][j]); return D.map((d, i) => o.indexOf(i)); }, A = rk(1), B = rk(2), Y = r => 96 + r * 64;
  const color = d => /Claude/.test(d[0]) ? P.green : /Exp-11/.test(d[0]) ? P.rose : '#9db3ac';
  return { dur: 4, draw(t) {
    c.clearRect(0, 0, W, H); k.text('Raw score', xa, 40, 30, P.muted, 'center', 700); k.text('Style control', xb, 40, 30, P.muted, 'center', 700);
    D.forEach((d, i) => { const e = ease((t - .5 - i * .12) / 1.6), col = color(d), strong = col !== '#9db3ac', y1 = Y(A[i]), y2 = mix(y1, Y(B[i]), e), x2 = mix(xa, xb, e);
      k.line([[xa, y1], [x2, y2]], col, strong ? 8 : 5); k.dot(xa, y1, 10, col); k.dot(x2, y2, 10, col);
      k.text(d[0], xa - 110, y1 + 10, 27, strong ? col : P.body, 'right', strong ? 700 : 500); k.text(d[1], xa - 24, y1 + 10, 27, P.ink, 'right', 700);
      c.globalAlpha = ease((e - .8) * 5); k.text(d[2], xb + 24, y2 + 10, 27, P.ink, 'left', 700); k.text(d[0], xb + 108, y2 + 10, 27, strong ? col : P.body, 'left', strong ? 700 : 500); c.globalAlpha = 1; });
  } };
});

/* oobabooga benchmark: size against score, and the Pareto frontier found by sweeping from small to large */
demo('pareto', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), D = [['Llama 3.1 70B Q3_K_M', 34.3, 37], ['', 37.1, 37], ['', 38.1, 37], ['70B Q3_K_S', 30.9, 36], ['70B IQ3_XS', 29.3, 35], ['', 37.9, 35], ['', 39.77, 35], ['70B Q2_K', 26.4, 34], ['', 27.4, 34], ['', 31.9, 34], ['Qwen2.5 32B Q8_0', 34.82, 34], ['', 36.5, 34], ['Gemma 2 27B Q4_K_S', 15.74, 33], ['', 16.65, 33]];
  const x0 = 100, x1 = W - 40, y0 = H - 84, X = v => x0 + (v - 12) / 30 * (x1 - x0), Y = v => y0 - (v - 32) * 84 - 20;
  return { dur: 5, draw(t) {
    c.clearRect(0, 0, W, H); const s = mix(12, 42, ease(t / 4.4));
    for (let v = 33; v <= 37; v++) { k.line([[x0, Y(v)], [x1, Y(v)]], P.line, 2); k.text(v + '/48', x0 - 14, Y(v) + 9, 25, P.muted, 'right'); }
    for (let v = 15; v <= 40; v += 5) k.text(v, X(v), y0 + 38, 25, P.muted, 'center');
    k.line([[x0, y0], [x1, y0]], P.muted, 3); k.text('File size (GB)', (x0 + x1) / 2, H - 6, 26, P.muted, 'center');
    let best = 0; const path = [];
    [...D].sort((a, b) => a[1] - b[1] || b[2] - a[2]).forEach(d => { const on = d[1] <= s, front = d[2] > best; if (front && on) { if (path.length) path.push([X(d[1]), path.at(-1)[1]]); path.push([X(d[1]), Y(d[2])]); } if (front) best = d[2]; d.f = front; });
    if (path.length) { path.push([X(s), path.at(-1)[1]]); k.line(path, P.green + '88', 7); }
    D.forEach(d => { const on = d[1] <= s, g = /Gemma/.test(d[0]) || d[1] < 20; k.dot(X(d[1]), Y(d[2]), d.f && on ? 15 : 10, g ? P.rose : d.f && on ? P.green : '#a9bfb8'); if (d[0] && on) { const under = d[0][0] === 'Q'; k.text(d[0], X(d[1]) + (under ? 0 : g ? -20 : -22), Y(d[2]) + (under ? 46 : -18), 26, g ? P.rose : d.f ? P.green : P.muted, under ? 'center' : g ? 'left' : 'right', 700); }; });
    if (t < 4.6) k.line([[X(s), 20], [X(s), y0]], P.amber, 3, [8, 8]);
  } };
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
    k.text(i ? `Problem ${i} (randomly generated)` : 'Original GSM8K problem', W - 30, 492, 32, P.muted, 'right', 600);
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

/* DPO on a toy policy: softmax over four answers, exact gradient of -log sigmoid(beta (log-ratio_w - log-ratio_l)) */
demo('dpo', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), lab = ['Good y_w', 'Bad y_l', 'Other 1', 'Other 2'], col = [P.green, P.rose, '#a9bfb8', '#a9bfb8'], beta = 1, log = []; let th = [0, .7, .3, -.4];
  const soft = a => { const e = a.map(Math.exp), s = e.reduce((x, y) => x + y); return e.map(v => v / s); }, ref = soft(th), sig = v => 1 / (1 + Math.exp(-v));
  for (let i = 0; i <= 120; i++) { const p = soft(th), m = beta * (Math.log(p[0] / ref[0]) - Math.log(p[1] / ref[1])); log.push([p, m, -Math.log(sig(m))]); const g = beta * (1 - sig(m)); th[0] += .09 * g; th[1] -= .09 * g; }
  const y0 = 440, bh = v => v * 470, gx = 1010, X = m => gx + (m + 1) / 6 * 620, Y = l => y0 - l * 260;
  return { dur: 6, draw(t) {
    const i = Math.round(120 * ease(t / 6)), [p, m, L] = log[i]; c.clearRect(0, 0, W, H); k.text(`Step ${i}`, 20, 44, 32, P.ink, 'left', 700); k.text('Dashed box: reference model π_ref', 780, 44, 26, P.muted, 'right');
    p.forEach((v, j) => { const x = 40 + j * 185; k.box(x, y0 - bh(v), 130, bh(v), [12, 12, 0, 0], col[j]); c.setLineDash([10, 8]); k.box(x - 5, y0 - bh(ref[j]), 140, bh(ref[j]), 6, null, P.ink, 3); c.setLineDash([]); k.text((v * 100).toFixed(0) + '%', x + 65, y0 - Math.max(bh(v), bh(ref[j])) - 16, 32, P.ink, 'center', 750); k.text(lab[j], x + 65, y0 + 42, 27, j < 2 ? col[j] : P.muted, 'center', 700); });
    k.line([[20, y0], [780, y0]], P.muted, 3); k.line([[gx, y0], [gx + 620, y0]], P.muted, 3); k.text('Preference gap (difference of log ratios)', gx + 310, y0 + 42, 26, P.muted, 'center');
    const pts = []; for (let v = -1; v <= 5; v += .05) pts.push([X(v), Y(-Math.log(sig(v)))]); k.line(pts, P.blue, 5); k.dot(X(m), Y(L), 15, P.amber, '#fff'); k.text(`−log σ(${m.toFixed(2)}) = ${L.toFixed(3)}`, X(1.1), Y(1.25), 34, P.amber, 'left', 700); k.text('DPO loss', X(1.1), Y(1.45), 27, P.blue, 'left', 700);
  } };
});

/* ReLU, the shifted threshold and JumpReLU */
demo('jump', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(3), Z = Array.from({ length: 15 }, () => -1 + 3.4 * r()), w = W / 2;
  return { dur: 5, draw(t) {
    c.clearRect(0, 0, W, H); const th = 1 * ease((t - .6) / 2.6);
    [['ReLU', 0], ['JumpReLU', th]].forEach(([name, q], j) => { const ox = j * w + 60, y0 = 470, u = 145, X = z => ox + (z + 1.2) * u, Y = f => y0 - f * u * .95;
      k.text(name, ox, 44, 36, j ? P.green : P.blue, 'left', 750); k.line([[X(-1.2), y0], [X(2.6), y0]], P.muted, 3); k.line([[X(0), y0 + 10], [X(0), 70]], P.line, 3);
      if (j && q > .01) { c.fillStyle = P.amberBg; c.fillRect(X(0), 70, q * u, y0 - 70); k.line([[X(q), y0], [X(q), 70]], P.amber, 3, [9, 8]); k.text('θ', X(q), y0 + 42, 34, P.amber, 'center', 750); }
      const col = j ? P.green : P.blue; k.line([[X(-1.2), y0], [X(q), y0]], col, 7); k.line([[X(q), Y(q)], [X(2.55), Y(2.55)]], col, 7);
      let on = 0; Z.forEach(z => { const a = z > q; on += a; const f = a ? z : 0; k.dot(X(z), Y(f), 11, a ? col : '#fff', a ? '#fff' : '#9db3ac'); });
      k.text(`${on} of ${Z.length} inputs get through`, ox, 552, 29, P.ink, 'left', 650);
    });
  } };
});

/* The trained autoencoder in sae.js, run on real digits */
demo('sae', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), M = window.SAE, runs = M.x.map(x => {
    const z = M.be.map((b, j) => b + x.reduce((s, v, i) => s + (v - M.bd[i]) * M.enc[i][j], 0)), on = z.map((v, j) => [v, j]).filter(([v, j]) => v > M.th[j]).sort((a, b) => b[0] - a[0]);
    const rec = [M.bd.slice()]; on.forEach(([v, j]) => rec.push(rec.at(-1).map((q, i) => q + v * M.dec[j][i]))); const v0 = rec[0].reduce((s, q, i) => s + (q - x[i]) ** 2, 0);
    return { x, z, on, rec, err: rec.map(q => q.reduce((s, v, i) => s + (v - x[i]) ** 2, 0) / v0) };
  });
  const pic = (a, x, y, s, atom) => { a.forEach((v, i) => { let f; if (atom) { const q = Math.max(-1, Math.min(1, v * 2.6)); f = q > 0 ? `rgba(8,125,102,${q})` : `rgba(179,54,74,${-q})`; } else { const g = Math.round(255 - 235 * Math.min(1, Math.max(0, v))); f = `rgb(${g},${Math.min(255, g + 8)},${Math.min(255, g + 6)})`; } c.fillStyle = f; c.fillRect(x + (i % 8) * s, y + Math.floor(i / 8) * s, s + .6, s + .6); }); k.box(x - 2, y - 2, 8 * s + 4, 8 * s + 4, 6, null, P.ink, 4); };
  const T = 4.2;
  return { dur: T * 5, draw(t) {
    const n = Math.min(4, Math.floor(t / T)), u = t - n * T, r = runs[n]; c.clearRect(0, 0, W, H);
    k.text('Input x', 130, 34, 30, P.muted, 'center', 700); pic(r.x, 10, 56, 30);
    k.text(`z ÷ θ for ${M.K} features; only those over the line light up`, 330, 34, 30, P.muted, 'left', 700); const bx = 330, bw = 880, y0 = 296, a = ease(u / .8), cut = 46;
    r.z.forEach((v, j) => { const q = v / M.th[j], hit = q > 1, h = Math.min(5.2, Math.abs(q)) * cut * a, x = bx + j * bw / M.K; c.fillStyle = hit ? (u > .9 ? P.green : '#7fb8aa') : (u > .9 ? '#dfe8e5' : '#b7c9c3'); c.fillRect(x, q > 0 ? y0 - h : y0, bw / M.K - 2.5, q > 0 ? h : Math.min(h, 44)); });
    k.line([[bx, y0], [bx + bw, y0]], P.muted, 3); k.line([[bx, y0 - cut], [bx + bw, y0 - cut]], P.amber, 3, [9, 7]); k.text('θ', bx + bw + 14, y0 - cut + 10, 32, P.amber, 'left', 750);
    const m = Math.min(r.on.length, Math.max(0, Math.floor((u - 1.1) / (2.2 / r.on.length) + 1))), sh = 10; k.text(`${r.on.length} features lit`, 10, 396, 30, P.green, 'left', 700);
    r.on.forEach(([v, j], i) => { const x = 10 + i * 134; c.globalAlpha = i < m ? 1 : .18; pic(M.dec[j], x, 416, 13.6, true); k.text('×' + v.toFixed(2), x + 54, 556, 26, P.ink, 'center', 650); c.globalAlpha = 1; });
    k.text('Rebuilt x̂', 1475, 34, 30, P.muted, 'center', 700); pic(r.rec[m], 1355, 56, 30); k.text(`Error left ${(100 * r.err[m]).toFixed(0)}%`, 1475, 342, 30, P.rose, 'center', 700);
  } };
});

/* PaliGemma answers with location tokens: value / 1024 = position, in the order y_min x_min y_max x_max */
demo('loc', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), B = [[284, 217, 512, 412, P.green], [508, 492, 749, 680, '#b87900'], [284, 392, 540, 547, P.blue], [613, 238, 930, 435, P.rose]], S = 640, ox = 0, oy = 10;
  const mug = (b, tint) => { const [y1, x1, y2, x2] = b.map(v => v / 1024 * S), left = b[4] === P.green, w = x2 - x1, h = y2 - y1, hx = left ? x1 + w * .28 : x1 + w * .06, ww = b[4] === P.green || b[4] === '#b87900' ? w * .68 : w * .86; c.save(); c.translate(ox, oy); c.beginPath(); c.arc(left ? x1 + w * .26 : x1 + w * .76, y1 + h * .5, h * .2, 0, 7); c.strokeStyle = P.ink; c.lineWidth = 6; if (b[4] === P.green || b[4] === '#b87900') c.stroke(); k.box(hx, y1 + h * .08, ww, h * .86, [6, 6, 26, 26], tint, P.ink, 5); c.beginPath(); c.ellipse(hx + ww / 2, y1 + h * .1, ww / 2, h * .075, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.restore(); };
  return { dur: 7.4, draw(t) {
    c.clearRect(0, 0, W, H); k.box(ox + 2, oy, S - 4, S, 18, '#f3efe8', P.line); c.save(); c.beginPath(); c.roundRect(ox + 2, oy, S - 4, S, 18); c.clip();
    c.beginPath(); c.ellipse(560, 120, 190, 105, 0, 0, 7); c.fillStyle = '#d9b382'; c.fill(); [[450, 80], [520, 60], [600, 70], [490, 130], [566, 124], [636, 130]].forEach(([x, y]) => k.dot(x, y, 38, '#f0a13a', '#a85a00')); c.restore();
    [2, 0, 1, 3].forEach(i => mug(B[i], ['#dcefe8', '#f6e7bd', '#dbe8f8', '#f7dcdf'][i]));
    B.forEach((b, i) => { const u = t - .4 - i * 1.7; if (u < 0) return; const [y1, x1, y2, x2] = b.map(v => v / 1024 * S), e = ease((u - .8) / .7), yy = 60 + i * 150;
      k.box(700, yy - 38, W - 710, 126, 16, '#fff', b[4], 4); b.slice(0, 4).forEach((v, j) => { if (u < j * .15) return; k.text(`<loc${String(v).padStart(4, '0')}>`, 722 + j * 186, yy + 4, 29, b[4], 'left', 700, P.mono); if (u > .6) k.text(`${['y', 'x', 'y', 'x'][j]} = ${(v / 1024).toFixed(3)}`, 730 + j * 186, yy + 58, 27, P.muted); }); if (u > .6) k.text('cup', W - 34, yy + 4, 31, b[4], 'right', 750);
      if (e > 0) { c.globalAlpha = .16; c.fillStyle = b[4]; c.fillRect(ox + x1, oy + y1, (x2 - x1) * e, (y2 - y1) * e); c.globalAlpha = 1; c.strokeStyle = b[4]; c.lineWidth = 6; c.strokeRect(ox + x1, oy + y1, (x2 - x1) * e, (y2 - y1) * e); } });
  } };
});

/* IMO 2024 problem 4: A moves, every point is recomputed, the two angles are measured from the coordinates */
demo('imo', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), B = [0, 0], C = [4, 0], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const ang = (p, o, q) => { const a = [p[0] - o[0], p[1] - o[1]], b = [q[0] - o[0], q[1] - o[1]]; return Math.acos((a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b)) * 180 / Math.PI; };
  const sc = 124, S = p => [104 + p[0] * sc, 318 - p[1] * sc];
  return { dur: 8, draw(t) {
    const w = t / 8 * 2 * Math.PI, A = [1.12 + .3 * Math.sin(w), 1.95 + .32 * Math.sin(2 * w)], a = d(B, C), b = d(A, C), e = d(A, B), s = (a + b + e) / 2, I = [(a * A[0] + b * B[0] + e * C[0]) / (2 * s), (a * A[1]) / (2 * s)], r = I[1], X = [a * (s - b) / s, 0], Y = [a - a * (s - e) / s, 0], K = mid(A, C), L = mid(A, B);
    const oy = (A[0] ** 2 + A[1] ** 2 - 4 * A[0]) / (2 * A[1]), O = [2, oy], R = d(O, B), Q = [2, oy - R], X1 = [A[0] * (s - b) / s, A[1] * (s - b) / s], Y1 = [C[0] + (A[0] - C[0]) * (s - e) / s, A[1] * (s - e) / s];
    c.clearRect(0, 0, W, H); const circ = (o, q, col, lw) => { c.beginPath(); c.arc(...S(o), q * sc, 0, 7); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
    circ(O, R, '#a9bfb8', 4); circ(I, r, '#e0a93a', 4); k.line([S(A), S(B), S(C), S(A)], P.ink, 6); k.line([S(X), S(X1)], '#8fa8a1', 4); k.line([S(Y), S(Y1)], '#8fa8a1', 4); k.line([S(A), S(Q)], '#c3d3cd', 4);
    k.line([S(K), S(I), S(L)], P.blue, 6); k.line([S(X), S(Q), S(Y)], P.rose, 6);
    [[A, 'A', 0, -20], [B, 'B', -28, 12], [C, 'C', 28, 12], [I, 'I', 18, -14], [K, 'K', 26, -8], [L, 'L', -26, -6], [X, 'X', -20, 34], [Y, 'Y', 22, 34], [Q, 'P', 0, 42]].forEach(([p, n, dx, dy]) => { k.dot(...S(p), 8, P.ink); const [x, y] = S(p); k.text(n, x + dx, y + dy + 6, 30, P.ink, 'center', 700); });
    const u = ang(K, I, L), v = ang(Y, Q, X), y = 652; k.text(`∠KIL = ${u.toFixed(1)}°`, 290, y, 34, P.blue, 'right', 700); k.text('+', 312, y, 34, P.muted, 'center'); k.text(`∠YPX = ${v.toFixed(1)}°`, 336, y, 34, P.rose, 'left', 700); k.text(`= ${(u + v).toFixed(1)}°`, 610, y, 40, P.green, 'left', 780);
  } };
});
