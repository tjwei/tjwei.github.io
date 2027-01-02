/* 無窮遞降法與韋達跳躍：會計算的動畫。畫面上的數字都由公式算出來。 */
(() => {
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), seg = (t, a, b) => ease((t - a) / (b - a)), mix = (a, b, u) => a + (b - a) * u;
  const FROG = '#9ad4bf', FROG2 = '#79c2a8';
  /* 小工具：文字、線、圓點、箭頭、青蛙 */
  const kit = (ctx, P) => {
    const k = {
      text(s, x, y, o = {}) { ctx.globalAlpha = o.a ?? 1; ctx.font = `${o.w ?? 650} ${o.size ?? 28}px ${P.sans}`; ctx.fillStyle = o.c ?? P.ink; ctx.textAlign = o.align ?? 'center'; ctx.textBaseline = 'middle';
        if (o.halo) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); } ctx.fillText(s, x, y); ctx.globalAlpha = 1; },
      line(pts, c, w = 4, dash = []) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash(dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.setLineDash([]); },
      dot(x, y, r, c, ring = '#fff') { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill(); if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 3; ctx.stroke(); } },
      part(a, b, u, c, w, dash) { if (u > 0) k.line([a, [mix(a[0], b[0], u), mix(a[1], b[1], u)]], c, w, dash); },
      poly(pts, fill, stroke, w = 4) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); } },
      frog(x, y, s) { // 腳底在 (x, y)
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.strokeStyle = P.ink; ctx.lineCap = 'round';
        const el = (cx, cy, rx, ry, f, st = true) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fillStyle = f; ctx.fill(); if (st) ctx.stroke(); };
        el(-50, -30, 32, 32, FROG2); el(50, -30, 32, 32, FROG2); el(0, -44, 54, 46, FROG); el(0, -34, 34, 30, P.greenBg, false);
        el(-36, -142, 24, 24, FROG); el(36, -142, 24, 24, FROG); el(0, -104, 70, 46, FROG); el(-36, -138, 18, 16, FROG, false); el(36, -138, 18, 16, FROG, false);
        el(-36, -144, 13, 13, '#fff', false); el(36, -144, 13, 13, '#fff', false); el(-33, -142, 7, 7, P.ink, false); el(39, -142, 7, 7, P.ink, false);
        ctx.beginPath(); ctx.moveTo(-26, -96); ctx.quadraticCurveTo(0, -74, 26, -96); ctx.stroke(); ctx.restore();
      }
    }; return k;
  };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  /* 1.1 從第 100 階往下跳，每次都跳到更小的正整數 */
  demo('stairs', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), seq = [100, 71, 52, 33, 14, 5, 2, 1], hop = .62, X = v => 70 + (100 - v) * 7.3, Y = v => 150 + (100 - v) * 3.6;
    return { dur: seq.length * hop + .2, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const pts = [[X(100) - 45, 560]]; pts.push([X(100) - 45, Y(100)]); for (let v = 100; v >= 1; v--) { pts.push([X(v), Y(v)]); if (v > 1) pts.push([X(v), Y(v - 1)]); } pts.push([X(1) + 60, Y(1)], [X(1) + 60, 560]);
      k.poly(pts, P.greenBg, P.green, 4);
      const i = Math.min(Math.floor(t / hop), seq.length - 1), u = i < seq.length - 1 ? ease((t - i * hop) / (hop * .8)) : 0, a = seq[i], b = seq[Math.min(i + 1, seq.length - 1)];
      seq.slice(0, i + 1).forEach((v, j) => { k.dot(X(v) - 4, Y(v), 8, P.amber); if (v >= 14 && j < i) k.text(v, X(v) + 12, Y(v) - 30, { c: P.amber, size: 30, align: 'left' }); });
      const x = mix(X(a), X(b), u) - 4, y = mix(Y(a), Y(b), u) - Math.sin(Math.PI * u) * 80; k.frog(x, y, .62);
      if (u < .5) k.text(a, x, y - 130, { c: P.rose, size: 40, w: 750 });
      k.text(seq.slice(0, i + 1).join(' > '), 40, 530, { align: 'left', size: 34, c: P.ink });
      if (i === seq.length - 1) k.text('hits the floor', X(1) + 46, 530, { size: 28, c: P.rose, align: 'right' });
    } };
  });

  /* 1.5 輾轉相減：長方形不斷切掉正方形 */
  demo('euclid', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), cut = (w, h, n) => { const out = []; let x = 0, y = 0; while (n-- && w > 1e-6 && h > 1e-6) { const s = Math.min(w, h); out.push([x, y, s]); if (w >= h) { x += s; w -= s; } else { y += s; h -= s; } } return out; };
    const A = { w: 16, h: 10, sq: cut(16, 10, 20), x: 20 }, C = { w: Math.SQRT2, h: 1, sq: cut(Math.SQRT2, 1, 11), x: 500 }, L = 410, dt = .42;
    const cols = [P.greenBg, P.blueBg, P.amberBg, P.violetBg, P.roseBg], ink = [P.green, P.blue, P.amber, P.violet, P.rose];
    return { dur: 5.6, draw(t) {
      ctx.clearRect(0, 0, W, H);
      [A, C].forEach((r, c) => { const s = L / r.w, y0 = 70; ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.strokeRect(r.x, y0, L, r.h * s); let lev = -1, last = 0;
        r.sq.forEach(([x, y, q], i) => { if (Math.abs(q - last) > 1e-6) lev++; last = q; const u = seg(t, .3 + i * dt, .3 + i * dt + .35); if (!u) return; ctx.globalAlpha = u; ctx.fillStyle = cols[lev % 5]; ctx.strokeStyle = ink[lev % 5]; ctx.lineWidth = q * s < 30 ? 2 : 4; ctx.beginPath(); ctx.rect(r.x + x * s, y0 + y * s, q * s, q * s); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
          if (q * s > 44) k.text(c ? (i ? '' : '1') : q, r.x + (x + q / 2) * s, y0 + (y + q / 2) * s, { size: Math.min(44, q * s * .5), c: ink[lev % 5], a: u }); });
        k.text(c ? '√2 : 1' : '16 : 10', r.x + L / 2, 36, { size: 34 }); });
      const e1 = seg(t, .3 + 5 * dt, .8 + 5 * dt), e2 = seg(t, .3 + 11 * dt, .8 + 11 * dt);
      k.text(`Ends: common measure ${gcd(16, 10)}`, A.x + L / 2, 400, { c: P.green, size: 30, a: e1 }); k.text('Never ends: incommensurable', C.x + L / 2, 400, { c: P.rose, size: 30, a: e2 });
    } };
  });

  /* 1.7 a² = 2b²：兩邊一起減半，形式不變 */
  demo('halve', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), S = 300, b = S / Math.SQRT2, y0 = 380, N = 4, sub = '₁₂₃₄';
    return { dur: 5.4, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const boxes = [[30, S, P.amber, P.amberBg], [408, b, P.blue, P.blueBg], [672, b, P.blue, P.blueBg]];
      boxes.forEach(([x, s, c, f], j) => { for (let n = 0; n <= N; n++) { const u = n ? seg(t, n, n + .7) : 1; if (n && !u) break; const q = s * (n ? mix(2, 1, u) : 1) / 2 ** n; ctx.fillStyle = n % 2 ? '#fff' : f; ctx.strokeStyle = c; ctx.lineWidth = n ? 4 : 6; ctx.beginPath(); ctx.rect(x, y0 - q, q, q); ctx.fill(); ctx.stroke(); }
        k.text(j ? 'b²' : 'a²', x + s * .75, y0 - s * .75, { c, size: 44 }); });
      k.text('=', 369, y0 - b / 2, { size: 60 }); k.text('+', 646, y0 - b / 2, { size: 40, halo: true });
      const n = Math.min(N, Math.max(0, Math.floor(t + .001 - .3)));
      const chain = l => l + [...sub].slice(0, n).map((d, i) => ` = ${2 ** (i + 1)}${l}${d}`).join('');
      k.text(chain('a') + (n ? ' = …' : ''), 30, 436, { align: 'left', c: P.amber, size: 34 }); k.text(chain('b') + (n ? ' = …' : ''), 30, 490, { align: 'left', c: P.blue, size: 34 });
      k.text(n ? `a${sub[n - 1]}² = 2b${sub[n - 1]}², still the same equation` : 'a² = 2b²', 30, 552, { align: 'left', size: 34 });
    } };
  });

  /* 1.11 正五邊形裡的小五邊形 */
  demo('pentagon', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), F = (1 + Math.sqrt(5)) / 2, cx = W / 2, cy = 350, R = 320;
    const V = (r, up) => [0, 1, 2, 3, 4].map(i => { const a = i * 2 * Math.PI / 5 + (up ? 0 : Math.PI); return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; });
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H);
      for (let n = 0; n < 3; n++) { const v = V(R / F ** (2 * n), n % 2 === 0), t0 = n * 1.9, a = seg(t, t0, t0 + .4); if (!a) break; ctx.globalAlpha = a; k.poly(v, n % 2 ? P.blueBg : P.greenBg, n % 2 ? P.blue : P.green, 6 - n); ctx.globalAlpha = 1;
        for (let i = 0; i < 5; i++) k.part(v[i], v[(i + 2) % 5], seg(t, t0 + .4 + i * .18, t0 + .9 + i * .18), n % 2 ? P.rose : P.amber, n ? 2.5 : 4); }
      const v = V(R, true), p = v[4], q = v[1], d = q[0] - p[0], s = d / F, a = d - s, u = seg(t, 5, 5.6);
      if (u) { ctx.globalAlpha = u; k.line([p, [p[0] + a, p[1]]], P.rose, 11); k.line([[p[0] + a, p[1]], [p[0] + s, p[1]]], P.blue, 11); k.line([[p[0] + s, p[1]], q], P.rose, 11);
        k.text("d′", p[0] + a / 2 - 8, p[1] - 32, { c: P.rose, size: 36, halo: true }); k.text("s′", cx, p[1] - 32, { c: P.blue, size: 36, halo: true }); k.text("d′", q[0] - a / 2 + 8, p[1] - 32, { c: P.rose, size: 36, halo: true }); }
      k.text('s', (v[1][0] + v[2][0]) / 2 + 30, (v[1][1] + v[2][1]) / 2 + 12, { c: P.green, size: 40 }); if (t > 1.4) k.text('d', mix(v[1][0], v[3][0], .80) + 12, mix(v[1][1], v[3][1], .80) + 26, { c: P.amber, size: 40 });
    } };
  });

  /* 1.12 掃過 3×3 格點的所有 (點, 線)，找出距離最小的一對 */
  demo('gallai', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), pts = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) pts.push([x, y]);
    const lines = new Map(); for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) { let a = pts[j][1] - pts[i][1], b = pts[i][0] - pts[j][0], g = gcd(Math.abs(a), Math.abs(b)); a /= g; b /= g; if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; } const c = a * pts[i][0] + b * pts[i][1]; lines.set([a, b, c].join(), [a, b, c]); }
    const dist = (p, [a, b, c]) => Math.abs(a * p[0] + b * p[1] - c) / Math.hypot(a, b), pairs = []; for (const l of lines.values()) for (const p of pts) { const d = dist(p, l); if (d > 1e-9) pairs.push([p, l, d]); }
    pairs.sort((x, y) => y[2] - x[2]); const pick = Array.from({ length: 16 }, (_, i) => pairs[Math.round(i * (pairs.length - 1) / 15)]);
    const S = 190, px = p => [110 + p[0] * S, 90 + p[1] * S];
    return { dur: 6.5, draw(t) {
      ctx.clearRect(0, 0, W, H); const i = Math.min(15, Math.floor(t / .36)), [p, l, d] = pick[i], end = seg(t, 5.8, 6.3), on = pts.filter(q => dist(q, l) < 1e-9);
      const [a, b, c] = l, n2 = a * a + b * b, o = [a * c / n2, b * c / n2], dir = [-b / Math.sqrt(n2), a / Math.sqrt(n2)], f = [p[0] - a * (a * p[0] + b * p[1] - c) / n2, p[1] - b * (a * p[0] + b * p[1] - c) / n2];
      ctx.save(); ctx.beginPath(); ctx.rect(20, 0, W - 40, 560); ctx.clip(); k.line([px([o[0] - 4 * dir[0], o[1] - 4 * dir[1]]), px([o[0] + 4 * dir[0], o[1] + 4 * dir[1]])], end ? P.green : P.blue, end ? 8 : 5); ctx.restore();
      k.line([px(p), px(f)], P.rose, 6, [4, 11]);
      pts.forEach(q => { const [x, y] = px(q); k.dot(x, y, 17, q === p ? P.rose : on.includes(q) ? (end ? P.green : P.blue) : '#a9beb6'); });
      k.text(`distance ${d.toFixed(3)}`, W / 2, 590, { size: 36, c: P.rose });
      k.text(`Only ${on.length} points on the closest line`, W / 2, 646, { size: 34, c: P.green, a: end });
    } };
  });

  /* 1.12 Kelly 的證明：更小的距離 */
  demo('kelly', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), P0 = [310, 80], Hh = [310, 430], A = [450, 430], B = [760, 430], C = [130, 430];
    const L = [B[0] - P0[0], B[1] - P0[1]], u = ((A[0] - P0[0]) * L[0] + (A[1] - P0[1]) * L[1]) / (L[0] ** 2 + L[1] ** 2), F = [P0[0] + u * L[0], P0[1] + u * L[1]], len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) / 100;
    return { dur: 5, draw(t) {
      ctx.clearRect(0, 0, W, H); k.part([50, 430], [850, 430], seg(t, 0, .7), P.blue, 6);
      k.part(P0, Hh, seg(t, .8, 1.5), P.rose, 6, [4, 11]); if (t > 1.5) { k.line([[310, 406], [334, 406], [334, 430]], P.rose, 3); k.text(`d(P₀, L₀) = ${len(P0, Hh).toFixed(2)}`, 292, 260, { c: P.rose, size: 32, align: 'right' }); }
      k.part(P0, [P0[0] + L[0] * 1.15, P0[1] + L[1] * 1.15], seg(t, 1.9, 2.7), P.amber, 6);
      k.part(A, F, seg(t, 3, 3.6), P.green, 8); if (t > 3.6) k.text(`d(A, P₀B) = ${len(A, F).toFixed(2)}`, 600, 210, { c: P.green, size: 32, align: 'left' });
      k.dot(...P0, 15, P.rose); k.text('P₀', P0[0] - 40, P0[1], { c: P.rose, size: 36 }); [[C, 'C'], [A, 'A'], [B, 'B']].forEach(([p, s]) => { k.dot(...p, 15, P.blue); k.text(s, p[0], 474, { c: P.blue, size: 36 }); }); k.text('H', 310, 474, { c: P.rose, size: 32 }); k.text('L₀', 70, 394, { c: P.blue, size: 34 });
    } };
  });

  /* 2.2 拋物線的兩個根：x² − 32x + 60 = 0 */
  demo('roots', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), b = 32, c = 60, r1 = 30, r2 = b - r1, X = x => 60 + (x + 2) * (W - 120) / 36, Y = y => 220 - y * 1.25;
    return { dur: 3.6, draw(t) {
      ctx.clearRect(0, 0, W, H); k.line([[20, Y(0)], [W - 20, Y(0)]], P.ink, 4); const n = Math.round(200 * seg(t, 0, 1)); const pts = []; for (let i = 0; i <= n; i++) { const x = -1.2 + 34.4 * i / 200; pts.push([X(x), Y(x * x - b * x + c)]); } if (pts.length > 1) k.line(pts, P.blue, 6);
      k.line([[X(b / 2), 90], [X(b / 2), Y(-196) + 26]], P.muted, 3, [4, 12]); k.text(`axis x = ${b / 2}`, X(b / 2) + 18, Y(-75), { size: 30, c: P.muted, align: 'left' });
      const u = seg(t, 1.5, 2.8), x = mix(r1, r2, u); k.line(Array.from({ length: 60 }, (_, i) => { const v = i / 59 * u; return [X(mix(r1, r2, v)), Y(0) - 14 - Math.sin(Math.PI * v) * 80]; }), P.amber, 4, [2, 12]);
      k.dot(X(r1), Y(0), 14, P.blue); k.text(`x₁ = ${r1}`, X(28.2), Y(0) + 40, { c: P.blue, size: 32, align: 'right' });
      if (u > .98) { k.dot(X(r2), Y(0), 14, P.green); k.text(`x₂ = ${b} − ${r1} = ${r2}`, X(4.2), Y(0) + 40, { c: P.green, size: 32, align: 'left' }); }
      k.frog(X(x), Y(0) - 12 - Math.sin(Math.PI * u) * 80, .56);
    } };
  });

  /* 4.2 a² + b² + 1 = 3ab：一路翻轉到 (1, 1) */
  demo('descent', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), sol = [[34, 13]]; while (sol.at(-1)[1] > 1 || sol.at(-1)[0] > 1) { const [a, b] = sol.at(-1); sol.push([b, (b * b + 1) / a]); }
    const w = W / sol.length, s = 9.5, y0 = 400;
    return { dur: sol.length * 1.05, draw(t) {
      ctx.clearRect(0, 0, W, H); k.line([[10, y0], [W - 10, y0]], P.ink, 4);
      sol.forEach(([a, b], i) => { const u = seg(t, i * 1.05, i * 1.05 + .5); if (!u) return; const x = i * w + w / 2; const bar = (v, dx, c, f) => { ctx.fillStyle = f; ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.rect(x + dx, y0 - v * s * u, 54, v * s * u); ctx.fill(); ctx.stroke(); k.text(v, x + dx + 27, y0 - v * s * u - 26, { c, size: 34, a: u }); };
        bar(a, -62, P.green, P.greenBg); bar(b, 8, P.blue, P.blueBg); k.text(`(${a}, ${b})`, x, y0 + 38, { size: 34, a: u });
        if (i) { const [A, B] = sol[i - 1]; k.text(`${B}²+1`, x - w / 2, y0 + 88, { size: 27, c: P.muted, a: u }); k.line([[x - w / 2 - 38, y0 + 108], [x - w / 2 + 38, y0 + 108]], `rgba(86,113,106,${u})`, 3); k.text(A, x - w / 2, y0 + 130, { size: 27, c: P.muted, a: u }); k.text(`= ${b}`, x - w / 2 + 48, y0 + 108, { size: 30, c: P.rose, a: u, align: 'left' }); } });
    } };
  });

  /* 5.2 x² − 4xy + y² = 4 上的跳躍 */
  demo('hyperbola', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), K = 4, s = 26.5, X = x => 118 + x * s, Y = y => H - 90 - y * s, other = (x, y) => K * y - x; // 固定 y，另一個 x
    const p0 = [30, 8], p1 = [other(30, 8), 8], p2 = [p1[0], other(p1[1], p1[0])], path = [p0, p1, p2];
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#c9dbd4'; for (let x = -4; X(x) < W; x++) for (let y = -3; Y(y) > 0; y++) { ctx.beginPath(); ctx.arc(X(x), Y(y), 2.2, 0, 7); ctx.fill(); }
      k.line([[0, Y(0)], [W, Y(0)]], P.muted, 3); k.line([[X(0), 0], [X(0), H]], P.muted, 3); k.text('x', W - 16, Y(0) + 26, { c: P.muted, size: 28 }); k.text('y', X(0) - 22, 18, { c: P.muted, size: 28 });
      const u0 = seg(t, 0, 1.2); [[1, P.blue], [-1, P.violet]].forEach(([sg, c]) => { const pts = []; for (let i = 0; i <= 240 * u0; i++) { const y = -4 + 24 * i / 240, x = 2 * y + sg * Math.sqrt(3 * y * y + K); pts.push([X(x), Y(y)]); } if (pts.length > 1) k.line(pts, c, 6); });
      const a = seg(t, 1.8, 3.1), b = seg(t, 3.8, 4.8); k.part([X(p0[0]), Y(p0[1])], [X(p1[0]), Y(p1[1])], a, P.amber, 5, [3, 12]); k.part([X(p1[0]), Y(p1[1])], [X(p2[0]), Y(p2[1])], b, P.amber, 5, [3, 12]);
      const lab = (p, dx, dy, al, on) => { if (!on) return; k.dot(X(p[0]), Y(p[1]), 13, P.rose); k.text(`(${p[0]}, ${p[1]})`, X(p[0]) + dx, Y(p[1]) + dy, { c: P.rose, size: 34, align: al, halo: true }); };
      lab(p0, 6, 42, 'center', u0 >= 1); lab(p1, -20, -30, 'right', a >= 1); lab(p2, 26, 38, 'left', b >= 1);
      if (u0 >= 1) { const x = b ? p1[0] : mix(p0[0], p1[0], a), y = b ? mix(p1[1], p2[1], b) : p0[1]; k.frog(X(x) + (b ? 34 * b : 0), Y(y) - 14 - Math.sin(Math.PI * a) * 110 * (a < 1), .5); }
      if (a > .3) k.text(`y = ${p0[1]}: x′ = 4·${p0[1]} − ${p0[0]} = ${p1[0]}`, X(7), Y(p0[1]) + 40, { size: 30, c: P.amber, align: 'left', halo: true, a: seg(t, 2.4, 2.9) });
      if (b > .2) k.text(`x = ${p1[0]}: y′ = 4·${p1[0]} − ${p1[1]} = ${p2[1]}`, X(12), Y(1.2) + 84, { size: 30, c: P.amber, align: 'left', halo: true, a: seg(t, 4.2, 4.7) });
    } };
  });

  /* 5.2.1 Pell 方程 x² − 2y² = 1 */
  demo('pell', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), D = 2, sol = [[1, 0]]; for (let i = 0; i < 4; i++) { const [x, y] = sol.at(-1); sol.push([3 * x + 2 * D * y, 2 * x + 3 * y]); }
    const span = [4.4, 4.4, 24, 135, 135];
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const st = Math.min(3, t / 1.5), i = Math.min(3, Math.floor(st)), u = i > 2 ? 1 : ease((st - i) * 1.4), R = Math.exp(mix(Math.log(span[i]), Math.log(span[i + 1]), u)), s = (W - 100) / R, X = x => 50 + x * s, Y = y => H - 50 - y * s;
      k.line([[0, Y(0)], [W, Y(0)]], P.muted, 3); k.line([[X(0), 0], [X(0), H]], P.muted, 3); k.line([[X(0), Y(0)], [X(R * 1.1), Y(R * 1.1 / Math.SQRT2)]], '#c9dbd4', 4, [3, 12]);
      const pts = []; for (let j = 0; j <= 300; j++) { const x = 1 + (R * 1.1 - 1) * (j / 300) ** 2; pts.push([X(x), Y(Math.sqrt((x * x - 1) / D))]); } k.line(pts, P.blue, 6);
      sol.forEach(([x, y], n) => { if (x > R * 1.02 || n > i + 0 + (u > .6 ? 1 : 0)) return; k.dot(X(x), Y(y), 13, P.rose); if (x > R * .1) k.text(`(${x}, ${y})`, X(x) + 20, Y(y) + 34, { c: P.rose, size: 36, align: 'left', halo: true }); });
      k.text(`x² − ${D}y² = 1`, W - 30, H - 100, { size: 36, c: P.blue, align: 'right' }); k.text(`x-axis from 0 to ${R.toFixed(0)}`, W - 30, H - 22, { size: 26, c: P.muted, align: 'right' });
    } };
  });

  /* 5.2.2 過 P(−1, 0) 的直線掃出單位圓上的有理點 */
  demo('project', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), c = [W / 2 - 30, 300], R = 240, ms = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]], q = ([p, r]) => [(r * r - p * p) / (r * r + p * p), 2 * p * r / (r * r + p * p)], pt = v => [c[0] + v[0] * R, c[1] - v[1] * R];
    const red = ([p, r]) => { const a = r * r - p * p, b = 2 * p * r, d = r * r + p * p, g = gcd(gcd(a, b), d); return [a / g, b / g, d / g]; }, Pp = pt([-1, 0]);
    return { dur: ms.length * .95, draw(t) {
      ctx.clearRect(0, 0, W, H); k.line([[30, c[1]], [W - 10, c[1]]], '#c9dbd4', 3); k.line([[c[0], 30], [c[0], 570]], '#c9dbd4', 3); ctx.beginPath(); ctx.arc(...c, R, 0, 7); ctx.strokeStyle = P.blue; ctx.lineWidth = 6; ctx.stroke();
      const i = Math.min(ms.length - 1, Math.floor(t / .95)), u = i ? ease((t - i * .95) / .5) : 1, m0 = i ? ms[i - 1][0] / ms[i - 1][1] : .5, m = mix(m0, ms[i][0] / ms[i][1], u), Q = [(1 - m * m) / (1 + m * m), 2 * m / (1 + m * m)], e = 1.28;
      k.line([Pp, [Pp[0] + (pt(Q)[0] - Pp[0]) * e, Pp[1] + (pt(Q)[1] - Pp[1]) * e]], P.amber, 5); ms.slice(0, i + (u >= 1 ? 1 : 0)).forEach(v => k.dot(...pt(q(v)), 11, P.green)); k.dot(...pt(Q), 13, P.rose); k.dot(...Pp, 14, P.ink); k.text('P', Pp[0] - 34, Pp[1] - 26, { size: 38 });
      const [a, b, d] = red(ms[i]); if (u >= 1) { k.text(`m = ${ms[i].join('/')}: (${a}/${d}, ${b}/${d})`, W / 2, 606, { size: 34, c: P.rose }); k.text(`${a}² + ${b}² = ${d}²`, W / 2, 656, { size: 38, c: P.green }); }
    } };
  });

  /* 5.4 馬可夫樹：每個節點都由翻轉算出 */
  demo('markov', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), nodes = [], srt = v => v.slice().sort((a, b) => a - b), ys = {};
    const add = (v, d, y, h, par) => { const n = { v, d, y, par }; nodes.push(n); if (d >= 5) return n; const [a, b, c] = v; let kids = [srt([a, c, 3 * a * c - b]), srt([b, c, 3 * b * c - a])]; if (a === b) kids = [d === 0 ? [1, 1, 2] : srt([b, c, 3 * b * c - a])]; kids.forEach((q, i) => add(q, d + 1, kids.length < 2 ? y : y + (i ? h : -h), kids.length < 2 ? h : h / 2, n)); return n; };
    add([1, 1, 1], 0, H / 2, H / 4, null);
    const X = [85, 285, 500, 745, 1015, 1330], fib = v => v[0] === 1;
    return { dur: 5.6, draw(t) {
      ctx.clearRect(0, 0, W, H);
      const hw = n => { ctx.font = `650 30px ${P.sans}`; return ctx.measureText(`(${n.v.join(', ')})`).width / 2 + 18; };
      nodes.forEach(n => { if (n.par) { const q = n.par, a = [X[q.d] + hw(q), q.y], b = [X[n.d] - hw(n), n.y]; k.part(a, b, seg(t, n.d - .6, n.d), fib(n.v) ? P.green : '#a9beb6', fib(n.v) ? 6 : 4); } });
      nodes.forEach(n => { const u = seg(t, n.d - .1, n.d + .3); if (!u) return; const w = hw(n), f = fib(n.v); ctx.globalAlpha = u; ctx.beginPath(); ctx.roundRect(X[n.d] - w, n.y - 28, 2 * w, 56, 16); ctx.fillStyle = f ? P.greenBg : P.gray; ctx.fill(); ctx.strokeStyle = f ? P.green : '#a9beb6'; ctx.lineWidth = 3; ctx.stroke(); k.text(`(${n.v.join(', ')})`, X[n.d], n.y + 1, { size: 30, c: f ? P.green : P.ink, a: u }); });
    } };
  });
})();
