/* The Pigeonhole Principle for IMO: animations that compute what they show. Fixed random seeds, so every replay is the same. */
(() => {
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), seg = (t, a, b) => ease((t - a) / (b - a)), mix = (a, b, u) => a + (b - a) * u;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* small tools: text, line, dot, pigeon, rook */
  const kit = (ctx, P) => {
    const k = {
      text(s, x, y, o = {}) { ctx.globalAlpha = o.a ?? 1; ctx.font = `${o.w ?? 650} ${o.size ?? 28}px ${P.sans}`; ctx.fillStyle = o.c ?? P.ink; ctx.textAlign = o.align ?? 'center'; ctx.textBaseline = 'middle';
        if (o.halo) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); } ctx.fillText(s, x, y); ctx.globalAlpha = 1; },
      line(pts, c, w = 4, dash = []) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash(dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.setLineDash([]); },
      dot(x, y, r, c, ring = '#fff') { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill(); if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 3; ctx.stroke(); } },
      box(x, y, w, h, r, fill, stroke, lw = 4) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } },
      pigeon(x, y, s, c = '#c6dcf3', wing = '#8fb8e6', fly = 0) { // feet at (x, y); fly is the wing phase, 0 when standing
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round';
        const body = () => { const p = new Path2D(); p.ellipse(-4, -50, 66, 42, -.24, 0, 7); const q = new Path2D('M-46 -62 L-124 -44 L-116 -14 L-40 -24Z M18 -70 L34 -128 L84 -118 L58 -40Z'), h = new Path2D(); h.arc(60, -124, 32, 0, 7); return [p, q, h]; };
        const sh = body(); ctx.strokeStyle = P.rose; ctx.lineWidth = 8; ctx.stroke(new Path2D('M-6 -14 V0 M22 -16 V0 M-18 0 H36'));
        ctx.strokeStyle = P.ink; ctx.lineWidth = 6; const beak = new Path2D('M88 -128 L122 -114 L88 -106Z'); ctx.fillStyle = '#f3c04b'; ctx.fill(beak); ctx.stroke(beak);
        ctx.lineWidth = 12; sh.forEach(p => ctx.stroke(p)); ctx.fillStyle = c; sh.forEach(p => ctx.fill(p));
        ctx.lineWidth = 6; ctx.fillStyle = wing; const w = new Path2D('M-44 -70 Q-10 -88 26 -62 Q10 -22 -52 -30 Q-74 -34 -86 -44 Q-60 -52 -44 -70Z');
        ctx.save(); if (fly) { ctx.translate(0, -62); ctx.scale(1, 1 + 1.4 * Math.abs(Math.sin(fly)) * -1.6); ctx.translate(0, 62); } ctx.fill(w); ctx.stroke(w); ctx.restore();
        ctx.beginPath(); ctx.arc(68, -130, 11, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.beginPath(); ctx.arc(71, -129, 6, 0, 7); ctx.fillStyle = P.ink; ctx.fill(); ctx.restore();
      },
      rook(x, y, s, fill, stroke) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const p = new Path2D('M-50 0 V-22 L-34 -40 V-92 L-46 -104 V-140 H-26 V-122 H-10 V-140 H10 V-122 H26 V-140 H46 V-104 L34 -92 V-40 L50 -22 V0Z'); ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.fill(p); ctx.stroke(p); ctx.restore(); }
    }; return k;
  };
  const birds = [['#c6dcf3', '#8fb8e6'], ['#fdf0f1', '#eab3bb'], ['#f4effc', '#cdb9ee'], ['#fff7e6', '#f0cf8a']];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  /* 10 pigeons fly into 9 holes */
  demo('pigeons', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), r = rng(5), n = 9, cw = 160, ch = 170, x0 = W - 3 * cw - 30, y0 = 30, holes = Array.from({ length: n }, () => 0), order = [4, 0, 8, 2, 6, 5, 1, 7, 3, 4], slot = order.map(h => holes[h]++);
    const start = order.map((_, i) => [-80 - 30 * (i % 3), 90 + 380 * r()]);
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); k.box(x0 - 18, y0 - 14, 3 * cw + 36, 3 * ch + 28, 22, P.amberBg, P.ink, 5);
      const land = order.map((_, i) => .1 + i * .6 + .85), cnt = Array(n).fill(0); order.forEach((h, i) => { if (t >= land[i]) cnt[h]++; });
      for (let h = 0; h < n; h++) { const x = x0 + (h % 3) * cw + 10, y = y0 + Math.floor(h / 3) * ch + 12, hot = cnt[h] > 1; ctx.beginPath(); ctx.moveTo(x, y + 146); ctx.lineTo(x, y + 60); ctx.ellipse(x + 70, y + 60, 70, 56, 0, Math.PI, 0); ctx.lineTo(x + 140, y + 146); ctx.closePath(); ctx.fillStyle = hot ? P.roseBg : '#fff'; ctx.fill(); ctx.strokeStyle = hot ? P.rose : P.amber; ctx.lineWidth = hot ? 8 : 5; ctx.stroke(); }
      order.forEach((h, i) => { const u = seg(t, land[i] - .85, land[i]); if (!u) return; const two = holes[h] > 1 && t >= land[9] - .1, bx = x0 + (h % 3) * cw + 80 + (two ? (slot[i] ? 34 : -22) : 0), by = y0 + Math.floor(h / 3) * ch + 154; k.pigeon(mix(start[i][0], bx, u), mix(start[i][1], by, u) - 70 * Math.sin(Math.PI * u), two ? .3 : .5, ...birds[i % 4], u < 1 ? t * 14 + i : 0); });
      const inn = cnt.reduce((a, b) => a + b, 0); k.text(inn, 150, 230, { size: 120, w: 780, c: P.blue }); k.text(inn === 1 ? 'pigeon' : 'pigeons', 150, 320, { size: 38, c: P.blue }); k.text('9 holes', 150, 385, { size: 38, c: P.amber });
    } };
  });

  /* an equilateral triangle dropped on a plane painted in two colours */
  demo('colour', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), f = (x, y) => Math.sin(x / 47 + 1.3 * Math.sin(y / 71)) + Math.cos(y / 53 - x / 131) > 0 ? 1 : 0, r = rng(12), L = 230, N = 5; let bg;
    const tri = Array.from({ length: N }, () => { const a = r() * 6.28, cx = 190 + r() * (W - 380), cy = 170 + r() * (H - 420); return [0, 1, 2].map(i => [cx + L / Math.sqrt(3) * Math.cos(a + i * 2.0944), cy + L / Math.sqrt(3) * Math.sin(a + i * 2.0944)]); });
    return { dur: N * 1.3, draw(t) {
      if (!bg) { bg = document.createElement('canvas'); bg.width = W; bg.height = H - 70; const c = bg.getContext('2d'), im = c.createImageData(W, H - 70); for (let y = 0; y < H - 70; y++) for (let x = 0; x < W; x++) { const i = 4 * (y * W + x), v = f(x, y) ? [246, 214, 218] : [205, 224, 246]; im.data.set([...v, 255], i); } c.putImageData(im, 0, 0); }
      ctx.clearRect(0, 0, W, H); ctx.drawImage(bg, 0, 0); const i = Math.min(N - 1, Math.floor(t / 1.3)), u = i ? ease((t - i * 1.3) / .5) : 1, T = tri[i].map((p, j) => [mix(tri[Math.max(0, i - 1)][j][0], p[0], u), mix(tri[Math.max(0, i - 1)][j][1], p[1], u)]);
      const c = T.map(p => f(...p)), pair = c[0] === c[1] ? [0, 1] : c[1] === c[2] ? [1, 2] : [0, 2]; k.line([...T, T[0]], P.ink, 5); if (u >= 1) k.line(pair.map(j => T[j]), P.green, 13);
      T.forEach((p, j) => k.dot(...p, 17, c[j] ? P.rose : P.blue, '#fff')); if (u >= 1) k.text(`Two ${c[pair[0]] ? 'red' : 'blue'} corners, one mile apart`, W / 2, H - 30, { size: 34, c: P.green });
    } };
  });

  /* five random points in a unit square, cut into four small squares */
  demo('square', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), r = rng(21), S = 560, x0 = (W - S) / 2, y0 = 10, N = 4, sets = Array.from({ length: N }, () => Array.from({ length: 5 }, () => [r(), r()]));
    const cell = p => (p[0] > .5 ? 1 : 0) + 2 * (p[1] > .5 ? 1 : 0);
    return { dur: N * 2, draw(t) {
      ctx.clearRect(0, 0, W, H); const i = Math.min(N - 1, Math.floor(t / 2)), s = t - 2 * i, pts = sets[i], by = {}; pts.forEach(p => (by[cell(p)] ||= []).push(p)); const c = Object.keys(by).find(q => by[q].length > 1), [a, b] = by[c], on = seg(s, 1, 1.3);
      if (on) { ctx.globalAlpha = on; ctx.fillStyle = P.greenBg; ctx.fillRect(x0 + (c % 2) * S / 2, y0 + (c > 1 ? S / 2 : 0), S / 2, S / 2); ctx.globalAlpha = 1; }
      ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.strokeRect(x0, y0, S, S); const d = seg(s, .5, .9); if (d) { k.line([[x0 + S / 2, y0], [x0 + S / 2, y0 + S * d]], P.amber, 4, [2, 12]); k.line([[x0, y0 + S / 2], [x0 + S * d, y0 + S / 2]], P.amber, 4, [2, 12]); }
      const px = p => [x0 + p[0] * S, y0 + p[1] * S]; if (on) k.line([px(a), px(b)], P.green, 7); pts.forEach((p, j) => { const q = seg(s, j * .08, j * .08 + .15); if (q) k.dot(...px(p), 15 * q, on && (p === a || p === b) ? P.green : P.blue); });
      if (on) k.text(`distance ${Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(3)}  ≤  0.707`, W / 2, H - 28, { size: 36, c: P.green, a: on });
    } };
  });

  /* IMO 1972: run through subsets until two sums agree, then cancel the common part */
  demo('subsets', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), nums = [13, 21, 34, 42, 55, 60, 71, 78, 86, 97], seen = new Map(); let A, B, m;
    for (m = 1; m < 1024; m++) { const s = nums.reduce((a, v, i) => a + (m >> i & 1 ? v : 0), 0), q = seen.get(s); if (q !== undefined) { A = q; B = m; if (A & B) break; } else seen.set(s, m); }
    const has = (S, i) => S >> i & 1, sum = S => nums.reduce((a, v, i) => a + (has(S, i) ? v : 0), 0), C = A & B, cw = W / 10;
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = seg(t, 0, 2.6), cur = Math.max(1, Math.round(B * u)), found = t > 2.7, cut = seg(t, 4.2, 4.9);
      const row = (S, y, c, bg, name) => { nums.forEach((v, i) => { const on = has(S, i), com = has(C, i) && found; const a = on ? (com ? 1 - .85 * cut : 1) : .16; ctx.globalAlpha = a; k.box(i * cw + 8, y, cw - 16, 74, 14, on ? bg : '#fff', c, 4); ctx.globalAlpha = 1; k.text(v, i * cw + cw / 2, y + 39, { size: 34, c: on ? c : P.muted, a }); if (on && com && cut) k.line([[i * cw + 18, y + 64], [i * cw + 18 + (cw - 36) * cut, y + 64 - 54 * cut]], P.rose, 5); }); };
      if (!found) { row(cur, 120, P.blue, P.blueBg); k.text(`subset ${cur} of 1023`, 8, 60, { align: 'left', size: 36, c: P.blue }); k.text(`sum ${sum(cur)}`, W - 8, 60, { align: 'right', size: 36, c: P.blue }); return; }
      row(A, 60, P.blue, P.blueBg); row(B, 220, P.amber, P.amberBg); const s0 = sum(A), s1 = sum(A & ~C), s = cut >= 1 ? s1 : s0;
      k.text(`A: sum ${s}`, 8, 30, { align: 'left', size: 34, c: P.blue }); k.text(`B: sum ${s}`, 8, 190, { align: 'left', size: 34, c: P.amber }); k.text(cut < 1 ? `Same sum found at subset ${B}` : 'Common members removed: disjoint, and the sums still agree', W / 2, 346, { size: 34, c: P.green });
    } };
  });

  /* 41 rooks: the same placement is used on both slides */
  const rr = rng(2830), cells = Array.from({ length: 100 }, (_, i) => i); for (let i = 99; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const rooks = cells.slice(0, 41).map(c => [Math.floor(c / 10), c % 10]), cntRow = Array.from({ length: 10 }, (_, r) => rooks.filter(q => q[0] === r).length), rowsTaken = []; { const left = [...Array(10).keys()]; for (let i = 0; i < 5; i++) { left.sort((a, b) => cntRow[b] - cntRow[a]); rowsTaken.push(left.shift()); } }
  const chosen = []; for (let i = 4; i >= 0; i--) { const r = rowsTaken[i]; chosen.push(rooks.find(q => q[0] === r && !chosen.some(z => z[1] === q[1]))); }
  const board = (ctx, k, P, S, fillRow) => { const s = S / 10; for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) { ctx.fillStyle = (r + c) % 2 ? '#e3efe9' : '#fff'; ctx.fillRect(4 + c * s, 4 + r * s, s, s); } fillRow?.(s); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; ctx.strokeRect(4, 4, S, S); };
  demo('rookrows', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), S = 660;
    return { dur: 7.4, draw(t) {
      ctx.clearRect(0, 0, W, H); const i = Math.min(5, Math.max(0, Math.floor((t - .6) / 1.3) + 1)), out = rowsTaken.slice(0, i); let left = 41;
      board(ctx, k, P, S, s => out.forEach((r, j) => { ctx.fillStyle = j === i - 1 ? P.amberBg : '#eef2f0'; ctx.fillRect(4, 4 + r * s, S, s); }));
      rooks.forEach(([r, c]) => { const j = out.indexOf(r), s = S / 10; ctx.globalAlpha = j >= 0 && j < i - 1 ? .35 : 1; k.rook(4 + (c + .5) * s, 4 + (r + .88) * s, .36, j === i - 1 && i ? '#f3c04b' : '#bfe0d3', P.ink); ctx.globalAlpha = 1; });
      const X = S + 50; k.text('rooks', X, 26, { align: 'left', size: 28, c: P.muted }); k.text('rows', X + 118, 26, { align: 'left', size: 28, c: P.muted }); k.text('so one row has', X + 222, 26, { align: 'left', size: 28, c: P.muted });
      for (let j = 0; j < Math.min(5, Math.max(1, i)); j++) { const min = 41 - 10 * j, y = 100 + j * 116, need = Math.ceil(min / (10 - j)); if (i === 0) break; k.text(`≥ ${min}`, X, y, { align: 'left', size: 40, c: j === i - 1 ? P.ink : P.muted }); k.text(10 - j, X + 128, y, { align: 'left', size: 40, c: j === i - 1 ? P.ink : P.muted }); k.text(`≥ ${need}`, X + 222, y, { align: 'left', size: 46, w: 780, c: P.green }); k.text(`here: ${cntRow[rowsTaken[j]]}`, X + 340, y, { align: 'left', size: 32, c: P.amber }); }
    } };
  });
  demo('rookpick', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), S = 660, s = S / 10;
    return { dur: 5.6, draw(t) {
      ctx.clearRect(0, 0, W, H); const i = Math.min(5, Math.floor(t / 1)); board(ctx, k, P, S, () => { rowsTaken.forEach(r => { ctx.fillStyle = P.amberBg; ctx.fillRect(4, 4 + r * s, S, s); }); chosen.slice(0, i).forEach(q => { ctx.fillStyle = 'rgba(8,125,102,.12)'; ctx.fillRect(4 + q[1] * s, 4, s, S); }); });
      rooks.forEach(q => { const j = chosen.indexOf(q), on = j >= 0 && j < i, inRow = rowsTaken.includes(q[0]); ctx.globalAlpha = on ? 1 : inRow ? .6 : .18; k.rook(4 + (q[1] + .5) * s, 4 + (q[0] + .88) * s, on ? .42 : .36, on ? P.green : '#bfe0d3', on ? P.green : P.ink); ctx.globalAlpha = 1; });
      const X = S + 50; chosen.slice(0, i).forEach((q, j) => { const y = 60 + j * 116; k.text(`row with ≥ ${j + 1}`, X, y, { align: 'left', size: 36, c: P.amber }); k.text(j ? `${j} column${j > 1 ? 's' : ''} blocked, 1 rook is free` : 'take its rook', X, y + 42, { align: 'left', size: 28, c: P.muted }); });
    } };
  });

  /* partial sums and their remainders mod n */
  demo('partial', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), a = [4, 9, 2, 9, 2, 11, 4], n = a.length, p = a.map((_, i) => a.slice(0, i + 1).reduce((x, y) => x + y, 0)), rem = p.map(v => v % n); let I = 0, J = 0; outer: for (J = 1; J < n; J++) for (I = 0; I < J; I++) if (rem[I] === rem[J]) break outer;
    const cw = 150, x0 = 210, hx = r => 60 + r * (W - 120) / (n - 1), dt = .75;
    return { dur: 7.2, draw(t) {
      ctx.clearRect(0, 0, W, H); const done = seg(t, 6, 6.5);
      k.text('aₖ', 120, 45, { size: 38, c: P.blue }); k.text('pₖ', 120, 145, { size: 38, c: P.green });
      a.forEach((v, i) => { const x = x0 + i * cw, hot = done && i > I && i <= J; k.box(x, 10, cw - 20, 70, 14, hot ? '#f3c04b' : P.blueBg, hot ? P.amber : P.blue, 4); k.text(v, x + (cw - 20) / 2, 47, { size: 38, c: hot ? P.ink : P.blue }); const u = seg(t, .2 + i * dt, .5 + i * dt); if (u) { ctx.globalAlpha = u; k.box(x, 110, cw - 20, 70, 14, P.greenBg, P.green, 4); k.text(p[i], x + (cw - 20) / 2, 147, { size: 38, c: P.green, a: u }); } });
      for (let r = 0; r < n; r++) { const hot = done && r === rem[I]; k.box(hx(r) - 60, 330, 120, 150, 18, hot ? P.roseBg : P.gray, hot ? P.rose : '#a9beb6', hot ? 6 : 4); k.text(r, hx(r), 516, { size: 36, c: hot ? P.rose : P.muted }); }
      rem.forEach((r, i) => { const u = seg(t, .4 + i * dt, .4 + i * dt + .6); if (!u) return; const same = rem.slice(0, i).filter(q => q === r).length, x = mix(x0 + i * cw + (cw - 20) / 2, hx(r) - 4, u), y = mix(200, 398 + same * 74, u); k.pigeon(x - 4, y, .36, ...birds[i % 4], u < 1 ? t * 14 : 0); if (u >= 1) k.text(p[i], hx(r) - 50, y - 48, { size: 26, c: P.ink, align: 'left' }); });
      k.text(`remainder mod ${n}`, W / 2, 566, { size: 30, c: P.muted }); if (done) k.text(`${p[J]} − ${p[I]} = ${a.slice(I + 1, J + 1).join(' + ')} = ${p[J] - p[I]} = ${n} · ${(p[J] - p[I]) / n}`, W / 2, 250, { size: 40, c: P.rose, a: done });
    } };
  });

  /* {1..10}: six chosen numbers fall into five chains 2^r q */
  demo('chains', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), n = 5, r = rng(4), odd = Array.from({ length: n }, (_, i) => 2 * i + 1), chain = odd.map(q => { const o = []; for (let v = q; v <= 2 * n; v *= 2) o.push(v); return o; }), N = 4;
    const picks = Array.from({ length: N }, () => { const a = Array.from({ length: 2 * n }, (_, i) => i + 1); for (let i = a.length - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n + 1).sort((x, y) => x - y); });
    return { dur: N * 1.9, draw(t) {
      ctx.clearRect(0, 0, W, H); const i = Math.min(N - 1, Math.floor(t / 1.9)), s = t - i * 1.9, m = Math.floor(seg(s, 0, .9) * (n + 1) + .001), pk = picks[i].slice(0, m), cw = W / n; let msg = '';
      chain.forEach((c, j) => { const on = c.filter(v => pk.includes(v)), hot = on.length > 1 && m > n; if (hot && !msg) msg = `${on[0]} divides ${on[1]}`; k.box(j * cw + 14, 10, cw - 28, 440, 26, hot ? P.greenBg : P.gray, hot ? P.green : '#a9beb6', hot ? 7 : 4); k.text(`q = ${odd[j]}`, j * cw + cw / 2, 486, { size: 32, c: hot ? P.green : P.muted });
        c.forEach((v, l) => { const y = 396 - l * 104; if (l) { k.line([[j * cw + cw / 2, y + 42], [j * cw + cw / 2, y + 62]], '#a9beb6', 4); k.text('×2', j * cw + cw / 2 + 62, y + 52, { size: 24, c: P.muted }); } const sel = pk.includes(v); k.dot(j * cw + cw / 2, y, 40, sel ? P.blue : '#fff', sel ? P.blue : '#a9beb6'); k.text(v, j * cw + cw / 2, y + 2, { size: 38, c: sel ? '#fff' : P.muted }); }); });
      k.text(m > n ? `{${picks[i].join(', ')}}: ${msg}` : `pick ${m} of 6`, W / 2, 548, { size: 40, c: m > n ? P.green : P.blue });
    } };
  });

  /* a parabola meets a horizontal line at most twice */
  demo('parabola', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), X = x => 90 + x * (W - 170) / 5, Y = y => H / 2 + 20 - y * 120, f = (x, v) => 1 + v * (x - 1) * (x - 3); // equals 1 at x = 1 and x = 3
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); k.line([[40, Y(0)], [W - 20, Y(0)]], '#a9beb6', 3); [1, -1].forEach(v => { k.line([[40, Y(v)], [W - 20, Y(v)]], v > 0 ? P.green : P.rose, 3, [3, 12]); k.text(v > 0 ? '+1' : '−1', 34, Y(v) - 28, { size: 30, c: v > 0 ? P.green : P.rose }); });
      const v = t < 5 ? 1.1 * Math.cos(t / 5 * Math.PI * 2.5) * (1 - t / 5) + 0 : 0, pts = []; for (let x = -.35; x <= 5.3; x += .03) { const y = f(x, v); if (Y(y) > 6 && Y(y) < H - 40) pts.push([X(x), Y(y)]); else if (pts.length && x > 3) break; else if (x < 1) pts.length = 0; } k.line(pts, P.blue, 7);
      for (let x = 0; x <= 5; x++) { const y = f(x, v), ok = Math.abs(Math.abs(y) - 1) < .02; k.text(x, X(x), Y(0) + 30, { size: 30, c: P.muted, halo: true }); if (Y(y) > 6 && Y(y) < H - 40) k.dot(X(x), Y(y), x === 5 && v === 0 ? 18 : 13, ok ? (x === 5 ? P.amber : P.green) : '#a9beb6'); }
      k.text(v === 0 ? 'three hits: f is constant, so f(5) = f(0)' : 'only two hits on the line f = 1', W / 2, H - 22, { size: 34, c: v === 0 ? P.green : P.blue });
    } };
  });

  /* Blichfeldt: cut S along the lattice, stack the pieces, pin, translate */
  const inS = (x, y) => { // an original bean shape, measured in lattice units
    const c = [[.62, .55, .42], [.95, .82, .40], [1.22, 1.2, .36], [1.52, 1.52, .34], [1.9, 1.62, .27]]; for (let i = 0; i < c.length - 1; i++) { const [x1, y1, r1] = c[i], [x2, y2, r2] = c[i + 1], L = (x2 - x1) ** 2 + (y2 - y1) ** 2, u = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / L)); if (Math.hypot(x - x1 - u * (x2 - x1), y - y1 - u * (y2 - y1)) < mix(r1, r2, u)) return true; } return false; };
  const Q = 100, cellsS = [], tint = [[198, 220, 243], [243, 219, 168], [191, 224, 211], [220, 207, 242], [242, 201, 207], [214, 226, 160]]; let area = 0, pin = null; const over = Array.from({ length: Q * Q }, () => []);
  for (let cy = 0; cy < 3; cy++) for (let cx = 0; cx < 3; cx++) { let any = 0; for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) if (inS(cx + (i + .5) / Q, cy + (j + .5) / Q)) { any++; over[j * Q + i].push([cx, cy]); } if (any) { cellsS.push([cx, cy, any]); area += any / Q / Q; } }
  { let best = -1; for (let j = 8; j < Q - 8; j++) for (let i = 8; i < Q - 8; i++) if (over[j * Q + i].length > 1) { let m = 0; while (m < 20 && [[m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => (over[(j + b) * Q + i + a] || []).length > 1)) m++; if (m > best) { best = m; pin = [(i + .5) / Q, (j + .5) / Q, over[j * Q + i]]; } } }
  const pieces = () => cellsS.map(([cx, cy], n) => { const c = document.createElement('canvas'); c.width = c.height = Q * 2; const g = c.getContext('2d'), im = g.createImageData(Q * 2, Q * 2); for (let j = 0; j < 2 * Q; j++) for (let i = 0; i < 2 * Q; i++) if (inS(cx + (i + .5) / 2 / Q, cy + (j + .5) / 2 / Q)) im.data.set([...tint[n % 6], 255], 4 * (j * 2 * Q + i)); g.putImageData(im, 0, 0); return c; });
  const grid = (ctx, P, x0, y0, u, nx, ny) => { ctx.fillStyle = P.ink; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { ctx.beginPath(); ctx.arc(x0 + x * u, y0 + y * u, 7, 0, 7); ctx.fill(); } ctx.strokeStyle = '#a9beb6'; ctx.lineWidth = 2; ctx.setLineDash([4, 8]); ctx.beginPath(); for (let y = 0; y <= ny; y++) { ctx.moveTo(x0, y0 + y * u); ctx.lineTo(x0 + nx * u, y0 + y * u); } for (let x = 0; x <= nx; x++) { ctx.moveTo(x0 + x * u, y0); ctx.lineTo(x0 + x * u, y0 + ny * u); } ctx.stroke(); ctx.setLineDash([]); };
  demo('stack', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), im = pieces(), u = 180, x0 = 30, y0 = 40, X = 840, S = 330;
    return { dur: 6.4, draw(t) {
      ctx.clearRect(0, 0, W, H); grid(ctx, P, x0, y0, u, 3, 2); ctx.strokeStyle = P.ink; ctx.lineWidth = 6; const sq = seg(t, 1, 1.5); ctx.globalAlpha = sq; ctx.strokeRect(X, 60, S, S); ctx.globalAlpha = 1;
      cellsS.forEach(([cx, cy], n) => { ctx.globalAlpha = .4; ctx.drawImage(im[n], x0 + cx * u, y0 + cy * u, u, u); const v = seg(t, 1.6 + n * .55, 2.4 + n * .55), s = mix(u, S, v); ctx.globalAlpha = v ? .72 : 1; ctx.drawImage(im[n], mix(x0 + cx * u, X, v), mix(y0 + cy * u, 60, v), s, s); ctx.globalAlpha = 1; });
      k.text(`area of S ≈ ${area.toFixed(2)}`, x0 + 1.5 * u, H - 36, { size: 36 }); k.text('one unit square: area 1', X + S / 2, H - 36, { size: 36, a: sq }); const p = seg(t, 5.2, 5.7);
      if (p) { const px = X + pin[0] * S, py = 60 + pin[1] * S; k.line([[px + 46 * (2 - p), py - 70 * (2 - p)], [px, py]], P.rose, 7); k.dot(px + 46 * (2 - p), py - 70 * (2 - p), 17, P.rose); k.dot(px, py, 9, P.ink, null); if (p >= 1) { k.text(`the pin hits ${pin[2].length} pieces`, X + S / 2, 28, { size: 32, c: P.rose }); pin[2].forEach(([cx, cy]) => k.dot(x0 + (cx + pin[0]) * u, y0 + (cy + pin[1]) * u, 12, P.rose)); } }
    } };
  });
  demo('shift', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), im = pieces(), u = 200, x0 = 40, y0 = 70, dx = pin[0] < .5 ? -pin[0] : 1 - pin[0], dy = pin[1] < .5 ? -pin[1] : 1 - pin[1];
    const cover = (a, b) => { const o = []; for (let y = 0; y <= 3; y++) for (let x = 0; x <= 3; x++) if (inS(x - a, y - b)) o.push([x, y]); return o; };
    return { dur: 4, draw(t) {
      ctx.clearRect(0, 0, W, H); const v = seg(t, 1, 3), a = dx * v, b = dy * v; cellsS.forEach(([cx, cy], n) => ctx.drawImage(im[n], x0 + (cx + a) * u, y0 + (cy + b) * u, u, u)); grid(ctx, P, x0, y0, u, 3, 2);
      const c = cover(a, b); c.forEach(([x, y]) => { ctx.strokeStyle = P.green; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x0 + x * u, y0 + y * u, 24, 0, 7); ctx.stroke(); }); pin[2].forEach(([cx, cy]) => k.dot(x0 + (cx + pin[0] + a) * u, y0 + (cy + pin[1] + b) * u, 11, P.rose));
      k.text(`S covers ${c.length} lattice point${c.length === 1 ? '' : 's'}`, x0 + 1.5 * u, H - 28, { size: 38, c: v >= 1 ? P.green : P.ink });
    } };
  });

  /* acquaintances at a party: degrees */
  demo('party', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), n = 6, r = rng(9), E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < .5) E.push([i, j]); const deg = Array.from({ length: n }, (_, i) => E.filter(e => e.includes(i)).length); let A = 0, B = 1; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (deg[i] === deg[j]) { A = i; B = j; i = n; break; }
    const pt = i => [W / 2 + 230 * Math.cos(i * Math.PI / 3 - Math.PI / 2), 270 + 208 * Math.sin(i * Math.PI / 3 - Math.PI / 2)], col = ['#bfe0d3', '#c6dcf3', '#f3dba8', '#dccff2', '#f2c9cf', '#dbe8e2'];
    return { dur: 5, draw(t) {
      ctx.clearRect(0, 0, W, H); E.forEach((e, i) => { const u = seg(t, .3 + i * 2.6 / E.length, .6 + i * 2.6 / E.length); if (!u) return; const a = pt(e[0]), b = pt(e[1]); k.line([a, [mix(a[0], b[0], u), mix(a[1], b[1], u)]], '#a9beb6', 6); });
      const hot = seg(t, 3.9, 4.4); for (let i = 0; i < n; i++) { const [x, y] = pt(i), h = hot && (i === A || i === B); k.dot(x, y, 50, col[i], h ? P.rose : P.ink); if (h) { ctx.strokeStyle = P.rose; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ctx.stroke(); } [-14, 14].forEach(d => k.dot(x + d, y - 10, 5, P.ink, null)); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y + 4, 16, .3, 2.84); ctx.stroke(); const u = seg(t, 3.1, 3.5), dx = x > W / 2 + 20 ? 84 : x < W / 2 - 20 ? -84 : 84; if (u) k.text(deg[i], x + dx, y, { size: 46, w: 780, c: h ? P.rose : P.blue, a: u }); }
      k.text('number = how many people they know', W / 2, H - 22, { size: 30, c: P.muted });
    } };
  });

  /* 3/14: remainders in long division */
  demo('division', ({ ctx, W, H, P }) => {
    const k = kit(ctx, P), a = 3, b = 14, rem = [a], dig = []; while (true) { const v = rem.at(-1) * 10; dig.push(Math.floor(v / b)); const r = v % b; if (rem.includes(r)) { rem.push(r); break; } rem.push(r); } const st = rem.indexOf(rem.at(-1)), R = 215, c = [W / 2, 262], pt = r => [c[0] + R * Math.sin(r * 2 * Math.PI / b), c[1] - R * Math.cos(r * 2 * Math.PI / b)], dt = .7;
    return { dur: dig.length * dt + .6, draw(t) {
      ctx.clearRect(0, 0, W, H); const m = Math.min(dig.length, Math.floor(t / dt)), done = m === dig.length;
      for (let i = 0; i < dig.length; i++) { const u = seg(t, i * dt, i * dt + .5); if (!u) break; const p = pt(rem[i]), q = pt(rem[i + 1]), L = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], s = [p[0] + e[0] * 32, p[1] + e[1] * 32], f = [mix(s[0], q[0] - e[0] * 36, u), mix(s[1], q[1] - e[1] * 36, u)], col = done && i >= st ? P.rose : P.blue; k.line([s, f], col, 5); k.line([[f[0] - e[0] * 14 - e[1] * 9, f[1] - e[1] * 14 + e[0] * 9], f, [f[0] - e[0] * 14 + e[1] * 9, f[1] - e[1] * 14 - e[0] * 9]], col, 5); }
      for (let r = 0; r < b; r++) { const vis = rem.slice(0, m + 1).includes(r), hot = done && r === rem[st]; k.dot(...pt(r), 28, hot ? P.rose : vis ? P.blueBg : '#fff', hot ? P.rose : vis ? P.blue : '#a9beb6'); k.text(r, ...pt(r), { size: 28, c: hot ? '#fff' : vis ? P.blue : P.muted }); }
      const pre = '0.' + dig.slice(0, Math.min(m, st)).join(''), rep = dig.slice(st, m).join(''); ctx.font = `650 46px ${P.sans}`; const full = `3/14 = 0.${dig.join('')}…`, x0 = W / 2 - ctx.measureText(full).width / 2, y = H - 40, s1 = `3/14 = ${pre}`; k.text(s1, x0, y, { align: 'left', size: 46 }); ctx.font = `650 46px ${P.sans}`; const w1 = ctx.measureText(s1).width; k.text(rep + (done ? '…' : ''), x0 + w1, y, { align: 'left', size: 46, c: P.rose }); if (done) { ctx.font = `650 46px ${P.sans}`; const w2 = ctx.measureText(rep).width; k.line([[x0 + w1 + 2, y - 30], [x0 + w1 + w2 - 2, y - 30]], P.rose, 5); }
    } };
  });
})();
