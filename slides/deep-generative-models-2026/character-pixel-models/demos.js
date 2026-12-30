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
  const math = (c, s, sub, x, y, size, color) => { const w = mtext(c, s, x - size * .4, y, size, color); mtext(c, sub, x - size * .4 + w + 1, y + size * .24, size * .68, color); };

  /* ---------- counting what follows "chai": 78 times n, 35 times r ---------- */
  demo('chai', ({ ctx: c, W, H, P }) => {
    const r = rng(4), seq = [...Array(78).fill(0), ...Array(35).fill(1)]; for (let i = seq.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [seq[i], seq[j]] = [seq[j], seq[i]]; }
    const cell = (s, x, fill, st, k = 1) => { c.globalAlpha = k; box(c, x, 80, 96, 110, 14, fill, st); text(c, s, x + 48, 152, 52, P.ink, { a: 'center', w: 650, mono: 1 }); c.globalAlpha = 1; };
    return { dur: 5.2, draw(t) {
      c.clearRect(0, 0, W, H); const q = clamp((t - .5) / 4.2) * 113, n = Math.floor(q), f = q - n, cnt = [0, 0]; for (let i = 0; i < n; i++) cnt[seq[i]]++;
      text(c, 'history (4 characters)', 228, 50, 25, P.muted, { a: 'center' }); text(c, 'next', 508, 50, 25, P.muted, { a: 'center' });
      [...'chai'].forEach((s, i) => cell(s, 20 + 110 * i, P.blueBg, P.blue));
      const run = n < 113 && t > .5; cell(run ? 'nr'[seq[n]] : '?', 460, P.amberBg, P.amber); arrow(c, [576, 135], [700, 135], P.muted);
      [['n', P.green, 70], ['r', P.blue, 180]].forEach(([s, col, y], j) => { text(c, s, 745, y + 48, 46, P.ink, { a: 'center', w: 650, mono: 1 }); const w = cnt[j] * 9.6; if (w) box(c, 790, y, w, 70, 8, col); text(c, `${cnt[j]} times`, 790 + w + 24, y + 47, 30, P.ink, { w: 650 });
        if (run && seq[n] === j) { c.globalAlpha = .5 * (1 - f); box(c, 790 + w - 2, y, 14, 70, 6, P.amber); c.globalAlpha = 1; } });
    } };
  });

  /* ---------- generate_text, order 4: the first characters of the notebook's own sample ---------- */
  demo('typing', ({ ctx: c, W, H, P }) => {
    const start = 'ROMEO:', all = 'ROMEO:\nThe kill not my come.', K = all.length - start.length, D = 11.4;
    const cell = (s, x, y, w, h, fill, st, size) => { box(c, x, y, w, h, 12, fill, st); if (s === ' ') { const m = x + w / 2, b = y + h * .66; line(c, [[m - 13, b - 9], [m - 13, b], [m + 13, b], [m + 13, b - 9]], P.muted, 4); } else text(c, s === '\n' ? '\\n' : s, x + w / 2, y + h / 2 + size * .36, s === '\n' ? size * .8 : size, s === '\n' ? P.muted : P.ink, { a: 'center', w: 650, mono: 1 }); };
    return { dur: 12.6, draw(t) {
      c.clearRect(0, 0, W, H); const q = clamp((t - .8) / D) * K, k = Math.min(K - 1, Math.floor(q)), f = t >= D + .8 ? 1 : q - k, n = start.length + k, hist = all.slice(n - 4, n), next = all[n], here = ease((f - .12) / .3), down = ease((f - .5) / .35);
      text(c, 'history = text[-4:]', 676, 34, 27, P.muted, { a: 'center' }); text(c, 'random_sample', 1188, 34, 27, P.muted, { a: 'center' });
      [...hist].forEach((s, i) => cell(s, 460 + 110 * i, 56, 96, 104, P.blueBg, P.blue, 48)); arrow(c, [916, 108], [1108, 108], P.muted);
      box(c, 1140, 56, 96, 104, 12, '#fff', P.line); if (here) { c.globalAlpha = here; cell(next, 1140, 56, 96, 104, P.amberBg, P.amber, 48); c.globalAlpha = 1; }
      const w = 52, x0 = (W - all.length * (w + 2)) / 2; for (let i = 0; i < n + 1; i++) { if (i === n && !down) break; c.globalAlpha = i === n ? down : 1; const inH = i >= n - 4 && i < n; cell(all[i], x0 + i * (w + 2), 226, w, 72, i === n ? P.amberBg : inH ? P.blueBg : '#fff', i === n ? P.amber : inH ? P.blue : P.line, 32); } c.globalAlpha = 1;
      line(c, [[x0, 316], [x0 + start.length * (w + 2) - 2, 316]], P.green, 6);
    } };
  });

  /* ---------- random_sample on Counter({'n': 78, 'r': 35}) ---------- */
  demo('draw', ({ ctx: c, W, H, P }) => {
    const r = rng(21), N = 14, is = [...Array(N)].map(() => 1 + Math.floor(r() * 113)), X = 60, u = (W - 120) / 113, at = i => X + (i - .5) * u, stack = is.map((v, k) => is.slice(0, k).filter(o => Math.abs(o - v) < 3).length);
    return { dur: 10.6, draw(t) {
      c.clearRect(0, 0, W, H); box(c, X, 176, 78 * u, 70, 0, P.green); box(c, X + 78 * u, 176, 35 * u, 70, 0, P.blue);
      text(c, 'n: 78', X + 39 * u, 223, 36, '#fff', { a: 'center', w: 700, mono: 1 }); text(c, 'r: 35', X + 95.5 * u, 223, 36, '#fff', { a: 'center', w: 700, mono: 1 });
      [[1, 1], [78, 78], [113, 113]].forEach(([i, s]) => text(c, s, at(i), 284, 28, P.muted, { a: 'center', w: 600 }));
      const q = clamp((t - .4) / 9.6) * N, k = Math.floor(q), cnt = [0, 0];
      is.forEach((v, j) => { if (j > k || q === 0) return; const f = j < k ? 1 : ease((q - k) / .6); if (f === 1) cnt[v > 78 ? 1 : 0]++; c.globalAlpha = Math.min(1, f * 3); disk(c, at(v), mix(20, 160 - 24 * stack[j], f), 11, '#ffd76a', INK, 3); c.globalAlpha = 1; });
      const m = Math.min(N - 1, k); if (q > 0) text(c, `i = ${is[m]}  →  '${is[m] > 78 ? 'r' : 'n'}'`, X, 44, 34, P.ink, { w: 650, mono: 1 });
      text(c, `n × ${cnt[0]}   r × ${cnt[1]}`, W - 60, 44, 34, P.ink, { a: 'right', w: 650, mono: 1 });
    } };
  });

  /* ---------- raster order: the 7 × 7 grid of the paper ---------- */
  const N = 7, S = 88, Z = 7, cellAt = i => [Z + (i % N) * S, Z + Math.floor(i / N) * S];
  const grid = (c, P, paint) => { for (let i = 0; i < 49; i++) { const [x, y] = cellAt(i), [f, s] = paint(i); box(c, x, y, S, S, 0, f, s); } };
  const EMPTY = ['#fff', '#a9beb6'];
  demo('raster', ({ ctx: c, W, H, P }) => ({ dur: 6, draw(t) {
    const at = Math.min(24, Math.floor(clamp((t - .4) / 5) * 25)), u = clamp((t - .4) / 5) * 25 - at; c.clearRect(0, 0, W, H);
    grid(c, P, i => i < at ? [P.blue, P.blue] : EMPTY); const [x, y] = cellAt(at);
    if (at < 24) for (let i = 0; i < at; i++) { c.globalAlpha = .35 * (1 - clamp(u)); const [a, b] = cellAt(i); box(c, a, b, S, S, 0, '#9fc1e6'); } c.globalAlpha = 1;
    box(c, x, y, S, S, 0, P.rose, P.rose);
    math(c, 'x', '1', 51, 64, 42, '#fff'); math(c, 'x', 'n', 579, 64, 42, at >= 6 ? '#fff' : P.ink); math(c, 'x', 'i', x + 44, y + 57, 42, at ? '#fff' : P.rose); math(c, 'x', 'n²', 579, 592, 42, P.ink);
  } }));
  demo('multiscale', ({ ctx: c, W, H, P }) => { const small = [...Array(49).keys()].filter(i => (i % 7) % 2 === 0 && Math.floor(i / 7) % 2 === 0);
    return { dur: 7, draw(t) {
      const m = clamp((t - .3) / 2.2) * 16, q = clamp((t - 3) / 3.6) * 25, at = Math.min(24, Math.floor(q)), on = i => small.indexOf(i) >= 0 && small.indexOf(i) < m; c.clearRect(0, 0, W, H);
      grid(c, P, i => on(i) ? ['#9fc1e6', P.blue] : t > 3 && i < at ? [P.blue, P.blue] : EMPTY);
      if (t <= 3 && m < 16) { const [x, y] = cellAt(small[Math.floor(m)]); box(c, x, y, S, S, 0, P.rose, P.rose); }
      if (t > 3) { const [x, y] = cellAt(at); box(c, x, y, S, S, 0, P.rose, P.rose); if (at) math(c, 'x', 'i', x + 44, y + 57, 42, '#fff'); }
      math(c, 'x', '1', 51, 64, 42, P.ink); math(c, 'x', 'n', 579, 64, 42, P.ink); math(c, 'x', 'n²', 579, 592, 42, P.ink);
    } }; });

  /* ---------- skew, compute column by column, shift back ---------- */
  demo('skew', ({ ctx: c, W, H, P }) => {
    const shade = ['#c3d9f1', '#9fc1e6', '#74a3d8', '#4a84c6', '#2f6cb4', '#1d5fae', '#b3364a'], s = 94, X0 = 40, X1 = 900, Y = 20, G = '#a9beb6';
    const inC = (i, j) => i < 4 && j < 4, col = (i, j) => inC(i, j) ? shade[i + j] : '#fff';
    const corner = (x, y, k, a) => { c.globalAlpha = a; const px = x + s / 2, py = y + s / 2; line(c, [[px - 51, py], [px, py], [px - k * 51, py - 51]], '#fff', 7); disk(c, px, py, 9, '#fff'); c.globalAlpha = 1; };
    return { dur: 9.5, draw(t) {
      c.clearRect(0, 0, W, H); const go = seg(t, .4, 1.6), sk = i => seg(t, 1.7 + i * .12, 2.7 + i * .12), wave = (t - 3.7) / .5, back = seg(t, 7.4, 8.6), show = seg(t, 1.3, 1.9);
      const lit = (i, j) => inC(i, j) ? clamp(wave - i - j) : 0;
      if (show) { c.globalAlpha = show; for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) box(c, X1 + j * s, Y + i * s, s, s, 0, '#fff', G, 2); c.globalAlpha = 1; }
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {   // left: input map, which gets its values back at the end
        box(c, X0 + j * s, Y + i * s, s, s, 0, '#fff', G, 2); if (back) { c.globalAlpha = back; box(c, X0 + j * s, Y + i * s, s, s, 0, col(i, j), G, 2); c.globalAlpha = 1; } else if (inC(i, j)) box(c, X0 + j * s, Y + i * s, s, s, 0, '#e6eef8', G, 2); }
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = mix(X0, X1, go) + (j + i * sk(i)) * s, y = Y + i * s; if (go > 0 && (inC(i, j) || sk(i) < 1)) { box(c, x, y, s, s, 0, inC(i, j) ? '#e6eef8' : '#fff', G, 2); const a = lit(i, j); if (a > 0) { c.globalAlpha = a; box(c, x, y, s, s, 0, col(i, j), G, 2); c.globalAlpha = 1; } } }
      const k = Math.floor(wave); if (wave > 0 && wave < 7) { c.globalAlpha = .9; line(c, [[X1 + k * s, Y - 6], [X1 + (k + 1) * s, Y - 6]], P.amber, 9); line(c, [[X1 + k * s, Y + 5 * s + 6], [X1 + (k + 1) * s, Y + 5 * s + 6]], P.amber, 9); c.globalAlpha = 1; }
      for (const [i, j] of [[1, 1], [1, 2], [2, 1], [2, 2]]) { corner(X1 + (i + j) * s, Y + i * s, 1, clamp(wave - i - j)); if (back) corner(X0 + j * s, Y + i * s, 0, back); }
      const a = seg(t, 1.2, 1.8), b = seg(t, 7.2, 7.8), arc = u => [mix(570, 830, u), 270 - 4 * 41 * u * (1 - u)], pts = []; for (let u = .06; u <= .941; u += .02) pts.push(arc(u));
      if (a) { c.globalAlpha = a; line(c, pts, P.muted, 6); arrow(c, arc(.9), arc(1), P.muted, 6, 20); text(c, 'skew', 700, 190, 30, P.ink, { a: 'center', w: 650 }); }
      if (b) { c.globalAlpha = b; arrow(c, arc(.1), arc(0), P.muted, 6, 20); text(c, 'shift back', 700, 320, 30, P.ink, { a: 'center', w: 650 }); } c.globalAlpha = 1;
    } };
  });

  /* ---------- masks: the kernel entries after the current pixel are switched to 0 ---------- */
  demo('mask', ({ el, ctx: c, W, H, P }) => { const B = el.dataset.kind === 'B';
    return { dur: 3.6, draw(t) { c.clearRect(0, 0, W, H); for (let i = 0; i < 25; i++) { const x = 5 + i % 5 * 64, y = 5 + Math.floor(i / 5) * 64, zero = i > 12 || i === 12 && !B, k = zero ? seg(t, .5 + (24 - i) * .17, .9 + (24 - i) * .17) : 0, mid = i === 12;
      box(c, x, y, 64, 64, 0, mid ? (B ? P.green : P.rose) : k > .5 ? '#fff' : P.blueBg, mid ? (B ? P.green : P.rose) : k > .5 ? '#a9beb6' : P.blue); c.save(); c.translate(x + 32, y + 33); c.scale(1, Math.max(.06, Math.abs(1 - 2 * k))); text(c, k > .5 ? '0' : '1', 0, 0, 30, mid ? '#fff' : P.ink, { a: 'center', b: 'middle', w: 650 }); c.restore(); } } }; });

  /* ---------- three architectures: the same pixel, three contexts ---------- */
  demo('three', ({ ctx: c, W, H, P }) => {
    const R = 18, GR = P.muted, L = '#9fc1e6';
    const at = (ox, top, i, j) => [ox + 69 * j - 34.5 * i, (top ? 34 : 368.5) + 55.5 * i], link = (a, b, col, w, dash) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; arrow(c, [a[0] + u[0] * 21, a[1] + u[1] * 21], [b[0] - u[0] * 20, b[1] - u[1] * 20], col, w, 11, dash); };
    const node = (p, f, s) => disk(c, p[0], p[1], R, f, s, 3), ok = (i, j) => i >= 0 && i < 4 && j >= 0 && j < 5;
    const kinds = [['PixelCNN', 250, 185.5], ['Row LSTM', 820, 755.5], ['Diagonal BiLSTM', 1390, 1325.5]];
    /* states that the state at (pi, pj) uses, found by following the links upwards */
    const ctxOf = (k, pi, pj) => { const st = new Map(), es = []; if (k === 1) { let row = [pj]; for (let i = pi - 1; i >= 0; i--) { const up = new Set(); for (const j of row) for (const d of [-1, 0, 1]) if (ok(i, j + d)) { up.add(j + d); es.push([i, j + d, i + 1, j]); } row = [...up]; row.forEach(j => st.set(i * 5 + j, P.blue)); } }
      if (k === 2) { const e = new Set(), add = (i, j, a, b, col) => { if (!ok(i, j)) return; const q = [i, j, a, b].join(); if (!e.has(q)) { e.add(q); es.push([i, j, a, b]); } if (!st.has(i * 5 + j)) { st.set(i * 5 + j, col); walk(i, j, col); } }, walk = (i, j, col) => { add(i, j + (col === L ? 1 : -1), i, j, col); add(i - 1, j, i, j, col); };
        walk(pi, pj, P.blue); for (let i = pi - 1; i >= 0; i--) for (let j = 4; j > pj; j--) { st.set(i * 5 + j, L); es.push([i, j, i, j - 1]); if (i + 1 < pi) es.push([i, j, i + 1, j]); } }
      return [st, es]; };
    const path = [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [2, 0], [2, 1], [2, 2]];
    return { dur: 7, draw(t) {
      const n = Math.min(7, Math.floor(clamp((t - .2) / 6) * 8)), [pi, pj] = path[n]; c.clearRect(0, 0, W, H);
      kinds.forEach(([name, tx, ox], k) => {
        const [st, es] = ctxOf(k, pi, pj), red = (i, j) => i === pi && j === pj, inp = [];
        if (k === 0) for (const [i, j] of [[pi - 1, pj - 1], [pi - 1, pj], [pi - 1, pj + 1], [pi, pj - 1]]) if (ok(i, j)) inp.push([i, j]); if (k === 1 && ok(pi, pj - 1)) inp.push([pi, pj - 1]);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const s = st.get(i * 5 + j); node(at(ox, 1, i, j), red(i, j) ? P.rose : s || '#fff', red(i, j) ? P.rose : s ? P.blue : '#a9beb6'); const b = inp.some(q => q[0] === i && q[1] === j); node(at(ox, 0, i, j), red(i, j) ? P.rose : b ? P.blue : '#fff', red(i, j) ? P.rose : b ? P.blue : '#a9beb6'); }
        es.forEach(([i, j, a, b]) => link(at(ox, 1, i, j), at(ox, 1, a, b), GR, 3.5)); inp.forEach(([i, j]) => link(at(ox, 0, i, j), at(ox, 1, pi, pj), GR, 3.5)); link(at(ox, 0, pi, pj), at(ox, 1, pi, pj), GR, 3.5, [11, 9]);
        text(c, name, tx, 612, 36, P.ink, { a: 'center', w: 650 });
      }); } };
  });

  /* ---------- a robot samples a 16 × 16 picture, one pixel at a time ----------
     The pictures it knows: five small drawings at every position that fits, all equally likely.
     p(x_i | x_<i) is exact: among the pictures that agree with the pixels so far, the share with this color. */
  demo('painter', ({ ctx: c, W, H, P }) => {
    const col = { '.': '#fff', k: INK, o: '#f0b95a', r: '#b3364a', p: '#f2c9cf', g: '#2f9d80', b: '#74a3d8', w: '#fff7e6', y: '#ffd76a', n: '#a8743a' }, M = 16;
    const art = [
      ['kk......kk', 'kok....kok', 'kookkkkook', 'kooooooook', 'kokooookok', 'kooorroook', 'kpoooooopk', '.kooooook.', '..kkkkkk..'],
      ['.rr...rr.', 'rprr.rrrr', 'rrrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'],
      ['...rrrr...', '..rrwrrr..', '.rwrrrrwr.', '.rrrrwrrr.', '..wwwwww..', '..wkwwkw..', '..wwwwww..', '...wwww...'],
      ['...bbbb...b', '..bbbbbb.bb', '.bkbbbbbbbb', '.bbbbbbbbbb', '..bbbbbb.bb', '...bbbb...b'],
      ['....g....', '...ggg...', '..ggggg..', '...ggg...', '..ggggg..', '.ggggggg.', 'ggggggggg', '....n....', '....n....']];
    const all = []; art.forEach(a => { const h = a.length, w = Math.max(...a.map(r => r.length)); for (let y = 1; y + h < M; y++) for (let x = 1; x + w < M; x++) { const g = Array(M * M).fill('.'); a.forEach((r, i) => [...r].forEach((v, j) => { g[(y + i) * M + x + j] = v; })); all.push(g); } });
    const r = rng(11), img = [], prob = []; let live = all; for (let i = 0; i < M * M; i++) { const v = live[Math.floor(r() * live.length)][i], next = live.filter(g => g[i] === v); prob.push(next.length / live.length); img.push(v); live = next; }
    const X = 268, Y = 96, s = 21, D = 8.6;
    return { dur: 10, draw(t) {
      c.clearRect(0, 0, W, H); const q = clamp((t - .4) / D) * 256, n = Math.min(256, Math.floor(q)), done = seg(t, D + .4, D + 1);
      line(c, [[330, 440], [286, 612]], INK, 12); line(c, [[546, 440], [590, 612]], INK, 12); line(c, [[438, 60], [438, 100]], INK, 12); box(c, X - 24, 436, 384, 26, 10, '#e3b983', INK, 6);
      box(c, X - 10, Y - 10, 16 * s + 20, 16 * s + 20, 12, '#fff', INK, 6);
      for (let i = 0; i < 256; i++) { const x = X + i % 16 * s, y = Y + Math.floor(i / 16) * s; if (i < n) { c.fillStyle = col[img[i]]; c.fillRect(x, y, s + .4, s + .4); } else { c.strokeStyle = P.line; c.lineWidth = 1.5; c.strokeRect(x + 1, y + 1, s - 2, s - 2); } }
      /* robot */
      line(c, [[104, 520], [104, 600]], INK, 9); line(c, [[164, 520], [164, 600]], INK, 9); line(c, [[86, 604], [112, 604]], INK, 15); line(c, [[156, 604], [184, 604]], INK, 15);
      line(c, [[74, 420], [40, 462], [58, 496]], INK, 9); disk(c, 58, 500, 14, '#bfe0d3', INK, 6);
      box(c, 72, 392, 124, 136, 28, '#bfe0d3', INK, 7); box(c, 98, 426, 72, 56, 10, '#fff', INK, 5); [['#b3364a', 114], ['#ffd76a', 134], ['#2f9d80', 154]].forEach(([k, x]) => disk(c, x, 454, 7, k));
      const i = Math.min(n, 255), px = X + (i % 16 + .5) * s, py = Y + (Math.floor(i / 16) + .5) * s, look = clamp((py - 250) / 200, -1, 1);
      line(c, [[134, 290], [134, 262]], INK, 6); disk(c, 134, 254, 11, '#ffd76a', INK, 5); box(c, 58, 288, 152, 106, 34, '#fff', INK, 7); disk(c, 112, 338 + 7 * look * (1 - done), 9, INK); disk(c, 170, 338 + 7 * look * (1 - done), 9, INK); c.beginPath(); c.arc(141, 354, 16, .3, Math.PI - .3); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      /* arm with a brush whose tip is on the current pixel; at the end it swings down */
      const tip = [mix(px, 236, done), mix(py, 540, done)], hand = [mix(px - 46, 228, done), mix(py + 56, 480, done)], el = [mix((196 + hand[0]) / 2, 224, done), Math.max(hand[1] + 24, 440) + 18]; line(c, [[196, 424], el, hand], INK, 9); line(c, [hand, [mix(tip[0], hand[0], .16), mix(tip[1], hand[1], .16)]], '#a8743a', 9); disk(c, tip[0], tip[1], 9, n < 256 ? col[img[i]] : '#74a3d8', INK, 4); disk(c, hand[0], hand[1], 14, '#bfe0d3', INK, 6);
      /* thought: probability of the colour it just chose */
      if (done < 1) { c.globalAlpha = 1 - done; box(c, 14, 96, 206, 108, 40, P.greenBg, '#bfe0d3', 4); disk(c, 118, 222, 9, P.greenBg, '#bfe0d3', 4); text(c, 'this color', 117, 136, 25, P.muted, { a: 'center' }); const k = Math.max(0, n - 1); let lo = k; for (let j = Math.max(0, n - 5); j < n; j++) if (prob[j] < prob[lo]) lo = j; text(c, `p = ${prob[lo].toFixed(2)}`, 117, 182, 38, prob[lo] < .9 ? P.rose : P.green, { a: 'center', w: 750 }); c.globalAlpha = 1; }
    } };
  });
})();
