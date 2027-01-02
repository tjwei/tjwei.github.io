/* 數奧題型分析：會計算的動畫。畫面上的數字都由題目的定義算出來。 */
(() => {
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), seg = (t, a, b) => ease((t - a) / (b - a)), mix = (a, b, u) => a + (b - a) * u;
  const kit = (ctx, P) => {
    const k = {
      text(s, x, y, o = {}) { ctx.globalAlpha = o.a ?? 1; ctx.font = `${o.w ?? 650} ${o.size ?? 28}px ${P.sans}`; ctx.fillStyle = o.c ?? P.ink; ctx.textAlign = o.align ?? 'center'; ctx.textBaseline = 'middle';
        if (o.halo) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); } ctx.fillText(s, x, y); ctx.globalAlpha = 1; },
      line(pts, c, w = 4, dash = []) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash(dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.setLineDash([]); },
      dot(x, y, r, c, ring = '#fff') { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill(); if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 3; ctx.stroke(); } },
      box(x, y, w, h, r, fill, stroke, lw = 4) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
    }; return k;
  };
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

  /* IMO 2024 P1：S(n) = ⌊δ⌋ + ⌊2δ⌋ + … + ⌊nδ⌋，找到第一個不被 n 整除的 n */
  demo('floor', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), rows = [[3, 10], [-3, 10]].map(([p, q]) => { const f = [], s = []; for (let n = 1; ; n++) { f.push(Math.floor(n * p / q)); s.push(f.reduce((a, b) => a + b, 0)); if (s.at(-1) % n) break; } return { d: p / q, f, s }; });
    const cw = 120, x0 = 250, steps = rows.reduce((a, r) => a + r.f.length, 0);
    return { dur: steps * .6 + .8, draw(t) {
      ctx.clearRect(0, 0, W, H); let c = 0;
      rows.forEach((r, i) => { const y = i * 300; k.text(`δ = ${String(r.d).replace('-', '−')}`, 20, y + 30, { align: 'left', size: 38, c: i ? P.rose : P.blue }); ['n', '⌊nδ⌋', 'S(n)'].forEach((s, j) => k.text(s, 200, y + 96 + j * 62, { align: 'right', size: 32, c: P.muted }));
        r.f.forEach((v, j) => { const u = seg(t, c * .6, c * .6 + .4); c++; if (!u) return; const x = x0 + j * cw, bad = r.s[j] % (j + 1) !== 0; k.box(x - 8, y + 64, cw - 14, 192, 16, bad ? P.roseBg : P.greenBg, bad ? P.rose : P.green, 4); [j + 1, v, r.s[j]].forEach((s, m) => k.text(String(s).replace('-', '−'), x + cw / 2 - 15, y + 96 + m * 62, { size: 38, c: m === 2 ? (bad ? P.rose : P.green) : P.ink, a: u })); });
        if (t >= c * .6 - .1) k.text(`${r.f.length} ∤ ${String(r.s.at(-1)).replace('-', '−')}`, x0 + r.f.length * cw + 16, y + 220, { align: 'left', size: 32, c: P.rose }); });
    } };
  });

  /* EGMO 2024 P6：P(x) = x(x−4)(x−5) 在 0 到 6 只取三個值 */
  demo('curve', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), f = x => x * (x - 4) * (x - 5), X = x => 90 + x * (W - 160) / 6.2, Y = y => H - 120 - (y + 1) * 30, vals = [...new Set([0, 1, 2, 3, 4, 5, 6].map(f))].sort((a, b) => a - b), col = { [vals[0]]: P.blue, [vals[1]]: P.amber, [vals[2]]: P.green };
    return { dur: 4.6, draw(t) {
      ctx.clearRect(0, 0, W, H); vals.forEach(v => { k.line([[50, Y(v)], [W - 20, Y(v)]], col[v], 3, [3, 12]); k.text(v, 24, Y(v), { size: 30, c: col[v] }); });
      const u = seg(t, 0, 2.2) * 6.25 - .02, pts = []; for (let x = -.02; x <= u; x += .02) pts.push([X(x), Y(f(x))]); if (pts.length > 1) k.line(pts, P.ink, 6);
      for (let x = 0; x <= 6; x++) { k.text(x, X(x), H - 60, { size: 30, c: P.muted }); if (u >= x) k.dot(X(x), Y(f(x)), 15, col[f(x)]); }
      const s = seg(t, 3, 3.6); k.text(`P(0), …, P(6) take only ${vals.length} distinct values`, W / 2, H - 16, { size: 34, c: P.green, a: s });
    } };
  });

  /* IMO 2024 P2：gcd(aⁿ+b, bⁿ+a) 的前幾項 */
  demo('gcds', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), pairs = [[1, 1], [2, 2], [2, 1], [3, 1], [2, 3]], N = 10, g = pairs.map(([a, b]) => Array.from({ length: N }, (_, i) => Number(gcd(BigInt(a) ** BigInt(i + 1) + BigInt(b), BigInt(b) ** BigInt(i + 1) + BigInt(a))))), cw = (W - 170) / N, rh = 96;
    return { dur: 4.6, draw(t) {
      ctx.clearRect(0, 0, W, H); k.text('(a, b)', 70, 26, { size: 30, c: P.muted }); for (let i = 0; i < N; i++) k.text(i ? i + 1 : 'n = 1', 170 + i * cw + cw / 2, 26, { size: 28, c: P.muted });
      const m = seg(t, 0, 3.8) * N; pairs.forEach((p, r) => { const y = 60 + r * rh, same = g[r].every(v => v === g[r][0]); k.text(`(${p.join(', ')})`, 70, y + 38, { size: 38, c: same && t > 3.9 ? P.green : P.ink }); g[r].forEach((v, i) => { const u = ease(m - i); if (!u) return; const ch = i && v !== g[r][i - 1], done = t > 3.9 && same; ctx.globalAlpha = u; k.box(170 + i * cw + 4, y, cw - 8, 76, 12, done ? P.greenBg : ch ? P.amberBg : P.gray, done ? P.green : ch ? P.amber : '#c9dbd4', 3); k.text(v, 170 + i * cw + cw / 2, y + 40, { size: String(v).length > 3 ? 30 : 36, c: done ? P.green : P.ink, a: u }); }); });
    } };
  });

  /* EGMO 2024 P3：1 到 100 的奇特數 */
  demo('peculiar', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), N = 100, pec = n => { for (let d = 1; d <= n; d++) if (n % d === 0 && n * (n + 1) % (d * (d + 1))) return false; return true; }, prime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }, S = 66;
    return { dur: 4.4, draw(t) {
      ctx.clearRect(0, 0, W, H); const m = Math.floor(seg(t, 0, 4) * N + .001); for (let n = 1; n <= N; n++) { const x = ((n - 1) % 10) * S + 4, y = Math.floor((n - 1) / 10) * S + 4, seen = n <= m, p = seen && pec(n), pr = prime(n) || n === 1; k.box(x + 2, y + 2, S - 6, S - 6, 10, p ? (pr ? P.greenBg : P.amber) : '#fff', p ? (pr ? P.green : P.amber) : '#dbe8e2', 3); k.text(n, x + S / 2 - 1, y + S / 2 + 1, { size: 27, c: p ? (pr ? P.green : '#fff') : seen ? '#a9beb6' : P.muted }); }
    } };
  });

  /* IMO 2024 P3：a(n) = a(n−1) 在前面出現的次數 */
  demo('count', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), a = [3, 1, 2]; while (a.length < 41) a.push(a.filter(v => v === a.at(-1)).length); const X = n => 60 + (n - 1) * (W - 90) / 40, Y = v => H - 100 - v * 34;
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); for (let v = 2; v <= 10; v += 2) { k.line([[44, Y(v)], [W - 10, Y(v)]], '#e4eeea', 2); k.text(v, 20, Y(v), { size: 24, c: P.muted }); } k.line([[44, Y(0)], [W - 10, Y(0)]], P.ink, 3); for (let n = 5; n <= 40; n += 5) k.text(n, X(n), Y(0) + 26, { size: 24, c: P.muted });
      const m = seg(t, 0, 4.6) * a.length, ln = (par, c) => { const pts = a.map((v, i) => [X(i + 1), Y(v)]).filter((_, i) => i % 2 === par && i < m); if (pts.length > 1) k.line(pts, c, 3); }; ln(0, '#a9c7e8'); ln(1, '#8ccab8'); a.forEach((v, i) => { if (i < m) k.dot(X(i + 1), Y(v), 9, i < 3 ? P.muted : i % 2 ? P.green : P.blue); });
      const e = seg(t, 4.9, 5.4); k.text(`a₂, a₄, a₆, …: ${a.filter((_, i) => i % 2).slice(3, 12).join(', ')}, …`, 60, H - 24, { align: 'left', size: 30, c: P.green, a: e }); k.text('odd terms', X(38), Y(a[38]) - 56, { size: 28, c: P.blue, a: e }); k.text('even terms, period 3', X(33), Y(4.4), { size: 28, c: P.green, a: e, halo: true });
    } };
  });

  /* IMO 2024 P5：小棋盤上的蝸牛 */
  const snail = (R, C, mon, tries, name) => demo(name, ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), s = Math.min((H - 20) / R, 84), x0 = 10, y0 = 10, cx = c => x0 + (c - .5) * s, cy = r => y0 + (r - .5) * s, step = .17, starts = []; let T0 = .4; tries.forEach(p => { starts.push(T0); T0 += (p.length - 1) * step + .7; }); const col = [P.amber, P.blue, P.green];
    return { dur: T0 + .2, draw(t) {
      ctx.clearRect(0, 0, W, H); for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) { ctx.fillStyle = r === 1 || r === R ? P.greenBg : (r + c) % 2 ? '#f3f7f5' : '#fff'; ctx.fillRect(x0 + (c - 1) * s, y0 + (r - 1) * s, s, s); } ctx.strokeStyle = '#c9dbd4'; ctx.lineWidth = 2; for (let r = 0; r <= R; r++) k.line([[x0, y0 + r * s], [x0 + C * s, y0 + r * s]], '#c9dbd4', 2); for (let c = 0; c <= C; c++) k.line([[x0 + c * s, y0], [x0 + c * s, y0 + R * s]], '#c9dbd4', 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.strokeRect(x0, y0, C * s, R * s);
      const found = new Set(); tries.forEach((p, i) => { const e = p.at(-1); if (mon.some(m => m[0] === e[0] && m[1] === e[1]) && t >= starts[i] + (p.length - 1) * step) found.add(e.join()); });
      mon.forEach(([r, c]) => { const f = found.has([r, c].join()), x = cx(c), y = cy(r), q = s * .3; ctx.globalAlpha = f ? 1 : .22; ctx.fillStyle = f ? P.rose : P.violet; [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(x + d * q * .25, y - q * .7); ctx.lineTo(x + d * q * .85, y - q * 1.25); ctx.lineTo(x + d * q * .9, y - q * .35); ctx.fill(); }); ctx.beginPath(); ctx.ellipse(x, y + 3, q * 1.08, q * .92, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - q * .1, q * .4, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(x + 1, y - q * .06, q * .18, 0, 7); ctx.fillStyle = P.ink; ctx.fill(); ctx.beginPath(); ctx.moveTo(x - q * .4, y + q * .55); ctx.quadraticCurveTo(x, y + q * .8, x + q * .4, y + q * .55); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.globalAlpha = 1; });
      let cur = null; tries.forEach((p, i) => { const u = Math.min(p.length - 1, Math.max(0, (t - starts[i]) / step)); if (t < starts[i]) return; const o = (i - 1) * 7, pts = p.slice(0, Math.floor(u) + 1).map(([r, c]) => [cx(c) + o, cy(r) + o]), a = p[Math.floor(u)], b = p[Math.min(p.length - 1, Math.floor(u) + 1)], v = u - Math.floor(u); cur = [mix(cx(a[1]), cx(b[1]), v) + o, mix(cy(a[0]), cy(b[0]), v) + o]; pts.push(cur); ctx.globalAlpha = i === tries.length - 1 || t < (starts[i + 1] ?? 1e9) ? 1 : .55; k.line(pts, col[i], 8); ctx.globalAlpha = 1; const e = i * 78 + 46; k.box(x0 + C * s + 30, e - 30, 210, 60, 14, '#fff', col[i], 4); k.text(`Try ${i + 1}`, x0 + C * s + 96, e + 1, { size: 30, c: col[i] }); if (u >= p.length - 1) { const ok = p.at(-1)[0] === R; ok ? k.line([[x0 + C * s + 172, e], [x0 + C * s + 184, e + 13], [x0 + C * s + 208, e - 13]], P.green, 7) : (k.line([[x0 + C * s + 178, e - 12], [x0 + C * s + 202, e + 12]], P.rose, 7), k.line([[x0 + C * s + 202, e - 12], [x0 + C * s + 178, e + 12]], P.rose, 7)); } });
      if (cur) { const [x, y] = cur; ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.fillStyle = '#f3dba8'; ctx.beginPath(); ctx.ellipse(x + 4, y + 14, 26, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); k.line([[x + 26, y + 10], [x + 30, y - 10]], P.ink, 4); k.dot(x + 30, y - 12, 4, P.ink, null); k.dot(x - 2, y - 2, 18, '#bfe0d3', P.ink); k.dot(x - 2, y - 2, 6, P.green, null); }
    } };
  });
  const row = (r, a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => [r, a + Math.sign(b - a) * i]), down = (c, a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, c]);
  snail(8, 7, [[2, 4], [3, 3], [4, 6], [5, 1], [6, 7], [7, 2]], [[[1, 1], ...row(2, 1, 4)], [[1, 3], [2, 3], [3, 3]], [[1, 5], [2, 5], [3, 5], ...down(4, 3, 8)]], 'snailmid');
  snail(8, 7, [[2, 7], [3, 2], [4, 4], [5, 1], [6, 6], [7, 3]], [[[1, 1], ...row(2, 1, 7)], [[1, 6], [2, 6], [2, 5], [3, 5], [3, 4], [4, 4]], [[1, 6], [2, 6], [2, 5], [3, 5], [4, 5], [4, 6], ...down(7, 4, 8)]], 'snailedge');
})();
