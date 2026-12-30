/* Computed animations for the Einstein Notation deck: the indices walk through the arrays */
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
  const CELL = { g: ['#cdeadf', '#065a4a'], b: ['#cfe2f8', '#164a89'], v: ['#e0d4f5', '#523488'], am: ['#ffe6b0', '#7a4200'], r: ['#f7d3d9', '#8c2438'] }, KEYS = ['g', 'b', 'v', 'am', 'r'];

  /* ---------- C_ik = Σ_j A_ij B_jk, three nested loops ---------- */
  demo('matmul', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), A = [[1, 2, 0], [3, 1, 2], [0, 2, 1]], B = [[2, 1, 0], [1, 0, 3], [0, 2, 1]], N = 3, s = 74, gap = 8, w = N * s + (N - 1) * gap, at = { A: [34, 330], B: [420, 26], C: [420, 330] };
    const cell = (M, i, j, v, on) => { const x = at[M][0] + j * (s + gap), y = at[M][1] + i * (s + gap), c = on ? CELL[on] : [P.gray, P.ink]; g.box(x, y, s, s, c[0], null, 0, 10); if (v !== null) g.text(v, x + s / 2, y + s / 2 + 12, 34, c[1], 'center', on ? 700 : 500, P.mono); };
    const frame = M => { const [x, y] = at[M]; ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.lineCap = 'round'; [[x - 16, 1], [x + w + 16, -1]].forEach(([a, d]) => { ctx.beginPath(); ctx.moveTo(a + d * 10, y - 12); ctx.quadraticCurveTo(a, y - 12, a, y); ctx.lineTo(a, y + w); ctx.quadraticCurveTo(a, y + w + 12, a + d * 10, y + w + 12); ctx.stroke(); }); };
    // time table: the first entry slowly, the others faster
    const T = []; let t0 = .6; for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) { const d = i + k === 0 ? .8 : i === 0 ? .4 : .22; for (let j = 0; j < N; j++) { T.push([t0, i, k, j]); t0 += d; } t0 += d * .6; }
    return { dur: t0 + .3, draw(t) {
      ctx.clearRect(0, 0, W, H); let n = -1; while (n < T.length - 1 && t >= T[n + 1][0]) n++; const end = t >= t0, [, i, k, j] = T[Math.max(n, 0)], on = n >= 0 && !end;
      for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { cell('A', a, b, A[a][b], on && a === i ? (b === j ? 'am' : 'b') : null); cell('B', a, b, B[a][b], on && b === k ? (a === j ? 'am' : 'v') : null); const m = a * N + b, cur = i * N + k; let v = null; if (end || (n >= 0 && m < cur)) v = B.reduce((q, r, z) => q + A[a][z] * r[b], 0); else if (on && m === cur) v = B.reduce((q, r, z) => q + (z <= j ? A[a][z] * r[b] : 0), 0); cell('C', a, b, v, end ? 'g' : v !== null ? 'g' : null); }
      ['A', 'B', 'C'].forEach(frame); g.text('A', at.A[0] + w / 2, at.A[1] - 26, 32, P.blue, 'center', 700); g.text('B', at.B[0] - 48, at.B[1] + w / 2 + 10, 32, P.violet, 'center', 700); g.text('C', at.C[0] + w + 46, at.C[1] + w / 2 + 10, 32, P.green, 'center', 700);
      if (on) { const p = [...Array(j + 1)].map((_, z) => `${A[i][z]}×${B[z][k]}`).join(' + '); g.text(`i = ${i + 1}   k = ${k + 1}`, 34, 60, 32, P.ink, 'left', 650, P.mono); g.text(`j = ${j + 1}`, 34, 108, 32, P.amber, 'left', 700, P.mono); g.text(p, 34, 160, 28, P.muted, 'left', 500, P.mono); g.line(at.A[0] + i * 0 + j * (s + gap) + s / 2, at.A[1] + i * (s + gap), at.A[0] + j * (s + gap) + s / 2, at.A[1] + i * (s + gap), P.amber, 1); }
      else if (end) { g.text('i, k: kept', 34, 60, 32, P.ink, 'left', 650); g.text('j: summed', 34, 108, 32, P.amber, 'left', 700); }
    } };
  });

  const cells = el => [...el.querySelectorAll('td')], paint = (td, k, hot) => { td.className = k || ''; td.classList.toggle('hot', !!hot); };
  /* ---------- 'ii': one index for the row and the column ---------- */
  demo('trace', ({ el, ctx, W, H, P }) => { const g = pen(ctx, P), td = cells(el.closest('figure')); return { dur: 4.6, draw(t) {
    const n = Math.floor((t - .3) / .8), end = n > 4; for (let i = 0; i < 5; i++) paint(td[6 * i], i <= n ? 'g' : '', i === n); let s = 0; for (let i = 0; i <= Math.min(n, 4); i++) s += 6 * i;
    ctx.clearRect(0, 0, W, H); if (n >= 0 && !end) g.text(`i = ${n}`, 20, 38, 32, P.amber, 'left', 700, P.mono); g.text(`sum = ${s}`, end ? W / 2 : W - 20, 38, 32, P.green, end ? 'center' : 'right', 700, P.mono);
  } }; });
  /* ---------- 'ii->i': the same walk, but every value is kept ---------- */
  demo('diag', ({ el, ctx, W, H, P }) => { const g = pen(ctx, P), td = cells(el.closest('figure')); return { dur: 4.6, draw(t) {
    const n = Math.floor((t - .3) / .8); ctx.clearRect(0, 0, W, H); g.line(6, 4, 6, H - 4, P.ink, 5); g.line(W - 6, 4, W - 6, H - 4, P.ink, 5);
    for (let i = 0; i < 5; i++) { const on = i <= n; paint(td[6 * i], on ? KEYS[i] : '', i === n); const x = 20 + i * 86; g.box(x, 6, 78, H - 12, on ? CELL[KEYS[i]][0] : P.gray, null, 0, 10); if (on) g.text(6 * i, x + 39, 50, 32, CELL[KEYS[i]][1], 'center', 700, P.mono); }
  } }; });
  /* ---------- 'ij->i': j runs along each row and is summed ---------- */
  demo('rows', ({ el }) => { const [a, b] = [...el.querySelectorAll('table')].map(cells); return { dur: 6.4, draw(t) {
    const n = Math.floor((t - .3) / .23); a.forEach((c, m) => paint(c, m <= n ? KEYS[Math.floor(m / 5)] : '', m === n)); b.forEach((c, i) => { let s = 0; for (let j = 0; j < 5; j++) if (5 * i + j <= n) s += 5 * i + j; const on = n >= 5 * i; paint(c, on ? KEYS[i] : '', false); c.textContent = on ? s : '\u00a0'; });
  } }; });
  /* ---------- 'ij->ji': element (i, j) goes to (j, i) ---------- */
  demo('transpose', ({ el }) => { const [a, b] = [...el.querySelectorAll('table')].map(cells); return { dur: 4.6, draw(t) {
    const n = Math.floor((t - .3) / .65); for (let m = 0; m < 6; m++) { const i = Math.floor(m / 3), j = m % 3, k = i ? 'b' : 'g', q = b[2 * j + i]; paint(a[m], m <= n ? k : '', m === n); paint(q, m <= n ? k : '', m === n); q.textContent = m <= n ? m : '\u00a0'; }
  } }; });
})();
