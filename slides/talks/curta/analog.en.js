/* The appendix: instruments that measure instead of count.
   <div class="plani" data-shape="taiwan|circle|leaf" data-sweep>   a polar planimeter that really rolls: drag the tracer, or let it run
   <div class="rule2">                                              a slide rule: drag the slide and the hairline
   and demos for anim.js: disk, integraph, tide, loop, hatchet */
(() => {
  const P = { ink: '#142b28', body: '#2b423e', muted: '#56716a', line: '#dbe8e2', green: '#087d66', greenBg: '#eaf6f1', blue: '#1d5fae', blueBg: '#edf4fc', amber: '#a85a00', amberBg: '#fff7e6', rose: '#b3364a', roseBg: '#fdf0f1' };
  const SANS = '"Inter","Noto Sans TC",sans-serif', calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, TAU = 2 * Math.PI;
  const kit = ctx => ({
    t: (s, x, y, z, c = P.ink, w = 600, al = 'center') => { ctx.font = `${w} ${z}px ${SANS}`; ctx.fillStyle = c; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); },
    r: (x, y, w, h, r, f, s, l = 3) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = l; ctx.stroke(); } },
    c: (x, y, r, f, s, l = 3) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = l; ctx.stroke(); } },
    l: (x, y, u, v, s, l = 4, d = []) => { ctx.beginPath(); ctx.setLineDash(d); ctx.moveTo(x, y); ctx.lineTo(u, v); ctx.strokeStyle = s; ctx.lineWidth = l; ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]); },
    p: (pts, s, l = 4, f, close) => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); if (close) ctx.closePath(); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = l; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); } },
  });
  const area = Q => Math.abs(Q.reduce((s, p, i) => { const q = Q[(i + 1) % Q.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const even = (Q, step) => { const o = []; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / step)); for (let k = 0; k < n; k++) o.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); }); return o; };

  /* ---------- shapes: closed paths in pixels, and what one square pixel is worth ---------- */
  const CX = 730, CY = 338;
  const TW = [[121.54, 25.29], [121.75, 25.16], [121.93, 25.12], [122, 25.01], [121.9, 24.97], [121.82, 24.84], [121.87, 24.59], [121.78, 24.42], [121.65, 24.22], [121.63, 24], [121.54, 23.79], [121.5, 23.48], [121.4, 23.13], [121.2, 22.82], [121.02, 22.64], [120.91, 22.36], [120.87, 22.05], [120.85, 21.9], [120.73, 21.94], [120.69, 22.08], [120.63, 22.3], [120.47, 22.44], [120.28, 22.58], [120.2, 22.78], [120.05, 23], [120.07, 23.2], [120.14, 23.5], [120.18, 23.75], [120.4, 24.05], [120.52, 24.27], [120.7, 24.6], [120.9, 24.85], [121.03, 25.05], [121.25, 25.12], [121.42, 25.17]];
  const SHAPE = {
    taiwan() { const k = 1.5, c = Math.cos(23.6 * Math.PI / 180) * 111.19, Q = TW.map(([x, y]) => [CX + (x - 121.02) * c * k, CY - (y - 23.6) * 111.19 * k]); return { Q, unit: 35808 / area(Q), name: 'km²', digits: 0, title: 'Main island of Taiwan (simplified)' }; },
    circle() { const Q = Array.from({ length: 160 }, (_, i) => [CX + 200 * Math.cos(i / 160 * TAU), CY + 200 * Math.sin(i / 160 * TAU)]); return { Q, unit: (5 / 200) ** 2, name: 'cm²', digits: 1, title: 'Circle, radius 5 cm: π × 25 = 78.5' }; },
    leaf() { const Q = Array.from({ length: 200 }, (_, i) => { const a = i / 200 * TAU, r = 150 * (1 + .34 * Math.cos(2 * a + .5) + .13 * Math.cos(3 * a) + .05 * Math.cos(11 * a)); return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }); return { Q, unit: (5 / 200) ** 2, name: 'cm²', digits: 1, title: 'A leaf, no formula' }; },
  };

  /* ---------- the polar planimeter ---------- */
  const W = 1080, H = 690, A = 440, B = 440, C = 74, O = [172, 612], G = 5, GW = Math.ceil(W / G), GH = Math.ceil(H / G);
  const elbow = T => { const dx = T[0] - O[0], dy = T[1] - O[1], d = Math.hypot(dx, dy), m = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - m * m)); return [O[0] + dx / d * m + dy / d * h, O[1] + dy / d * m - dx / d * h]; };
  const reach = T => { const dx = T[0] - O[0], dy = T[1] - O[1], d = Math.hypot(dx, dy), k = clamp(d, 120, A + B - 6) / (d || 1); return [clamp(O[0] + dx * k, 20, W - 20), clamp(O[1] + dy * k, 20, H - 20)]; };
  function plani(el) {
    const cv = document.createElement('canvas'); cv.width = W * 1.5; cv.height = H * 1.5; el.prepend(cv); const ctx = cv.getContext('2d'); ctx.scale(1.5, 1.5); const K = kit(ctx), sweep = 'sweep' in el.dataset;
    const small = document.createElement('canvas'); small.width = GW; small.height = GH; const sx = small.getContext('2d'), img = sx.createImageData(GW, GH), cnt = new Int8Array(GW * GH);
    let S, path, T, roll, i, trail, raf = 0, hand = false;
    const load = n => { S = SHAPE[n](); path = even(S.Q, 3.2); if (area(path) && path.reduce((s, p, k) => { const q = path[(k + 1) % path.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) path.reverse(); zero(); };
    const zero = () => { stop(); T = path[0].slice(); roll = 0; i = 0; trail = [T]; cnt.fill(0); hand = false; draw(); };
    const move = N => { /* one small step of the tracer: the arm turns, the wheel rolls by its sideways part only */
      const E0 = elbow(T), E1 = elbow(N), u0 = [(T[0] - E0[0]) / B, (T[1] - E0[1]) / B], u1 = [(N[0] - E1[0]) / B, (N[1] - E1[1]) / B];
      const w0 = [E0[0] - C * u0[0], E0[1] - C * u0[1]], w1 = [E1[0] - C * u1[0], E1[1] - C * u1[1]], m = [(u0[0] + u1[0]) / 2, (u0[1] + u1[1]) / 2], ml = Math.hypot(m[0], m[1]);
      roll += ((w1[1] - w0[1]) * m[0] - (w1[0] - w0[0]) * m[1]) / ml;
      if (sweep) for (let y = 0, k = 0; y < GH; y++) { const py = y * G + G / 2; for (let x = 0; x < GW; x++, k++) { const px = x * G + G / 2, a = u0[0] * (py - E0[1]) - u0[1] * (px - E0[0]), b = u1[0] * (py - E1[1]) - u1[1] * (px - E1[0]); if ((a > 0) === (b > 0)) continue; const f = a / (a - b), ex = E0[0] + (E1[0] - E0[0]) * f, ey = E0[1] + (E1[1] - E0[1]) * f, d = (px - ex) * (u0[0] + (u1[0] - u0[0]) * f) + (py - ey) * (u0[1] + (u1[1] - u0[1]) * f); if (d >= 0 && d < B) cnt[k] += a > 0 ? 1 : -1; } }
      T = N; trail.push(N); };
    const go = N => { const n = Math.max(1, Math.ceil(Math.hypot(N[0] - T[0], N[1] - T[1]) / 4)), s = T; for (let k = 1; k <= n; k++) move([s[0] + (N[0] - s[0]) * k / n, s[1] + (N[1] - s[1]) * k / n]); };
    const num = v => v.toLocaleString('en-US', { minimumFractionDigits: S.digits, maximumFractionDigits: S.digits });
    function draw() {
      ctx.clearRect(0, 0, W, H); K.r(4, 4, W - 8, H - 8, 22, '#fbfcfb', P.line, 3);
      K.p(S.Q, '#8fb5a8', 3.5, sweep ? '#ffffff' : P.greenBg, true);
      if (sweep) { for (let k = 0; k < cnt.length; k++) { const c = cnt[k], q = k * 4; img.data[q] = c > 0 ? 8 : 179; img.data[q + 1] = c > 0 ? 125 : 54; img.data[q + 2] = c > 0 ? 102 : 74; img.data[q + 3] = c ? Math.min(190, 84 * Math.abs(c)) : 0; } sx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(small, 0, 0, GW * G, GH * G); K.p(S.Q, '#5f8b7d', 3.5, null, true); }
      K.p(trail, P.amber, 6);
      const E = elbow(T), u = [(T[0] - E[0]) / B, (T[1] - E[1]) / B], n = [-u[1], u[0]], w = [E[0] - C * u[0], E[1] - C * u[1]];
      K.l(...O, ...E, '#8d9a98', 15); K.l(...O, ...E, '#c5cfcc', 7); K.l(E[0] - (C + 34) * u[0], E[1] - (C + 34) * u[1], ...T, '#5f6e6b', 15); K.l(E[0] - (C + 34) * u[0], E[1] - (C + 34) * u[1], ...T, '#aebbb7', 6);
      K.c(...O, 34, '#3c4a4a', P.ink, 5); K.c(...O, 7, '#dfe9e5'); K.c(...E, 13, '#fff', P.ink, 5);
      ctx.save(); ctx.translate(...w); ctx.rotate(Math.atan2(u[1], u[0])); ctx.beginPath(); ctx.roundRect(-13, -42, 26, 84, 8); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = P.blue; ctx.lineWidth = 6; ctx.stroke(); ctx.clip(); for (let k = -6; k <= 6; k++) { const y = ((k * 14 + roll * 1) % 84 + 126) % 84 - 42; K.l(-11, y, k ? 1 : 11, y, k ? P.blue : P.rose, k ? 3 : 5); } ctx.restore();
      K.c(...path[0], 9, '#fff', P.amber, 4); K.c(...T, 17, '#fff', P.amber, 7); K.c(...T, 5, P.amber);
      K.t('fixed point', O[0] + 48, O[1] + 34, 27, P.muted, 600, 'left'); K.t('wheel', w[0] + n[0] * 74, w[1] + n[1] * 74 + (n[1] < 0 ? 0 : 0), 27, P.blue, 700);
      if (!hand && i === 0) K.t('drag this point', T[0] + 30, T[1] - 30, 27, P.amber, 700, 'left');
      const v = B * roll * S.unit, out = el.querySelector('.out'); if (out) out.innerHTML = `<span>${S.title}</span><b>${num(Math.abs(v) < S.unit ? 0 : v)}</b><span>${S.name}</span>`; }
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const run = () => { zero(); let last = performance.now(); const per = path.length / (sweep ? 15 : 11); let acc = 0; const tick = now => { acc += Math.min(.05, (now - last) / 1000) * per; last = now; while (acc >= 1 && i < path.length) { i++; move(path[i % path.length]); acc--; } draw(); raf = i < path.length ? requestAnimationFrame(tick) : 0; }; raf = requestAnimationFrame(tick); };
    const end = () => { zero(); while (i < path.length) { i++; move(path[i % path.length]); } draw(); };
    if (!sweep) { const xy = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; }; let drag = false; el.classList.add('touch'); cv.style.cursor = 'grab';
      cv.onpointerdown = e => { const p = xy(e); if (Math.hypot(p[0] - T[0], p[1] - T[1]) < 60) { stop(); if (!hand && i) zero(); hand = drag = true; cv.setPointerCapture(e.pointerId); } };
      cv.onpointermove = e => { if (drag) { go(reach(xy(e))); draw(); } }; cv.onpointerup = cv.onpointercancel = () => { drag = false; }; el.addEventListener('touchstart', e => e.stopPropagation(), { passive: true }); }
    el.querySelectorAll('[data-shape-to]').forEach(b => b.onclick = e => { e.stopPropagation(); el.querySelectorAll('[data-shape-to]').forEach(o => o.classList.toggle('pri', o === b)); load(b.dataset.shapeTo); run(); b.blur(); });
    const A_ = { run, zero }; el.querySelectorAll('[data-do]').forEach(b => b.onclick = e => { e.stopPropagation(); A_[b.dataset.do](); b.blur(); });
    load(el.dataset.shape || 'taiwan'); el.plani = { end, read: () => B * roll * S.unit, go, zero };
    return { on: () => calm.matches ? end() : run(), off: end };
  }

  /* ---------- the slide rule ---------- */
  function rule(el) {
    const W = 1696, H = 400, X0 = 118, L = 1490, cv = document.createElement('canvas'); cv.width = W * 1.5; cv.height = H * 1.5; el.prepend(cv); const ctx = cv.getContext('2d'); ctx.scale(1.5, 1.5); const K = kit(ctx); let a = 2, b = 3, raf = 0;
    const lg = Math.log10, x = v => X0 + L * lg(v);
    const scale = (ox, y, up, col) => { const d = up ? -1 : 1, tick = (v, h, w) => K.l(ox + L * lg(v), y, ox + L * lg(v), y + d * h, col, w);
      for (let n = 1; n < 10; n++) { tick(n, 44, 3.5); K.t(n, ox + L * lg(n), y + d * 66, 34, col, 700); const sub = n < 2 ? 50 : n < 4 ? 20 : 10; for (let k = 1; k < sub; k++) { const v = n + k / sub, half = k * 2 === sub, tenth = k % (sub / 10) === 0; tick(v, half ? 36 : tenth ? 27 : 15, half ? 2.6 : 1.6); if (n === 1 && tenth) K.t(k / 5, ox + L * lg(v), y + d * 50, 20, col, 600); } } tick(10, 44, 3.5); K.t('1', ox + L, y + d * 66, 34, col, 700); };
    const draw = () => { ctx.clearRect(0, 0, W, H); const ox = L * lg(a);
      K.r(20, 190, W - 40, 130, 14, '#fdfcf7', '#b9c8c1', 4); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); K.r(38 + ox, 70, L + 124, 120, 10, '#eef7f3', '#9fd3bf', 4); scale(X0 + ox, 188, true, P.green); ctx.restore(); scale(X0, 192, false, P.ink);
      K.t('C', 62 + ox, 130, 34, P.green, 800); K.t('D', 50, 254, 34, P.ink, 800);
      const hx = x(a * b); K.l(x(a), 60, x(a), 336, P.amber, 4, [3, 9]); K.r(hx - 58, 50, 116, 290, 12, '#1d5fae14', '#8db0da', 3); K.l(hx, 50, hx, 340, P.rose, 4);
      K.l(X0, 366, x(a) - 6, 366, P.amber, 7); K.l(x(a) + 6, 366, hx, 366, P.green, 7); if (x(a) - X0 > 110) K.t(`log ${a.toFixed(2)}`, (X0 + x(a)) / 2, 388, 24, P.amber, 700); if (hx - x(a) > 110) K.t(`log ${b.toFixed(2)}`, (x(a) + hx) / 2, 388, 24, P.green, 700);
      K.t(`log ${a.toFixed(2)}`, x(a), 30, 1, '#fff0'); const o = el.querySelector('.out'); if (o) o.innerHTML = `<b class="amber">${a.toFixed(2)}</b><span>×</span><b class="green">${b.toFixed(2)}</b><span>=</span><b>${(a * b).toPrecision(3)}</b>`; };
    const to = (A, B, ms = 1500) => { cancelAnimationFrame(raf); if (calm.matches) { a = A; b = B; return draw(); } const a0 = a, b0 = b, t0 = performance.now(), tick = now => { const t = clamp((now - t0) / ms), q = ease(clamp(t * 1.8)), r = ease(clamp(t * 1.8 - .8)); a = a0 * (A / a0) ** q; b = b0 * (B / b0) ** r; if (a * b > 10) b = 10 / a; draw(); if (t < 1) raf = requestAnimationFrame(tick); else { a = A; b = B; draw(); } }; raf = requestAnimationFrame(tick); };
    const xy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }; let drag = null; el.classList.add('touch');
    cv.onpointerdown = e => { cancelAnimationFrame(raf); const [px, py] = xy(e); drag = Math.abs(px - x(a * b)) < 62 ? ['b', px, b] : py < 200 ? ['a', px, a] : null; if (drag) cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { const [px, py] = xy(e); cv.style.cursor = Math.abs(px - x(a * b)) < 62 || py < 200 ? 'grab' : 'default'; if (!drag) return; const f = 10 ** ((px - drag[1]) / L); if (drag[0] === 'a') { a = clamp(drag[2] * f, 1, 10 / b); } else b = clamp(drag[2] * f, 1, 10 / a); draw(); };
    cv.onpointerup = cv.onpointercancel = () => { drag = null; }; el.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
    el.querySelectorAll('[data-mul]').forEach(q => q.onclick = e => { e.stopPropagation(); to(...q.dataset.mul.split(' ').map(Number)); q.blur(); }); draw();
    return { on: () => { a = 1; b = 1; to(2, 3, 2600); }, off: () => { cancelAnimationFrame(raf); a = 2; b = 3; draw(); } };
  }

  /* ---------- drawings that run by themselves ---------- */
  const f = x => .56 + .34 * Math.sin(x * 1.15 - .5) + .12 * Math.sin(x * 2.9), N = 600, XM = 6, F = [0]; for (let i = 1; i <= N; i++) F.push(F[i - 1] + (f((i - 1) / N * XM) + f(i / N * XM)) / 2 * XM / N); const Fx = x => { const i = clamp(x / XM) * N, j = Math.floor(i); return j >= N ? F[N] : F[j] + (F[j + 1] - F[j]) * (i - j); };

  /* ball and disc: the small wheel sits f(x) from the centre, so each bit of turning adds f(x)·dx */
  demo('disk', ({ ctx, W, H }) => { const K = kit(ctx), X = 265, Y = 300, R = 215, gx = 590, gw = 440, gy = 330, gh = 230;
    return { dur: 11, loop: 2, draw(t) { ctx.clearRect(0, 0, W, H); const x = clamp((t - .5) / 9.5) * XM, r = f(x) * 190, th = x * 1.9;
      K.c(X + 7, Y + 11, R, '#e9efec'); K.c(X, Y, R, '#f3ead2', '#a8864a', 5); for (let k = 0; k < 24; k++) { const a = th + k * TAU / 24; K.l(X + (R - (k % 6 ? 14 : 34)) * Math.cos(a), Y + (R - (k % 6 ? 14 : 34)) * Math.sin(a), X + (R - 5) * Math.cos(a), Y + (R - 5) * Math.sin(a), '#c4a468', k % 6 ? 3 : 6); } K.c(X, Y, 11, '#a8864a');
      ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.setLineDash([6, 12]); ctx.strokeStyle = P.amber; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); K.l(X, Y, X + r, Y, P.amber, 7);
      const roll = Fx(x) * 90; K.l(X + 20, Y - 62, X + R + 40, Y - 62, '#fff0'); K.l(X - 30, Y, X + R + 46, Y, '#7c918a', 5); K.l(X, Y, X + r, Y, P.amber, 8); ctx.save(); ctx.beginPath(); ctx.roundRect(X + r - 14, Y - 42, 28, 84, 9); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = P.green; ctx.lineWidth = 6; ctx.stroke(); ctx.clip(); for (let k = 0; k < 7; k++) { const y = Y - 42 + ((k * 12 + roll) % 84 + 84) % 84; K.l(X + r - 10, y, X + r + 10, y, P.green, 3); } ctx.restore();
      K.t('distance from the center = f(x)', X, Y + R + 48, 31, P.amber, 750); K.t('angle of the disk = x', X, 36, 31, '#8a6a2e', 750);
      const px = v => gx + v / XM * gw, py = v => gy - v * gh, pts = []; for (let i = 0; i <= 120; i++) pts.push([px(i / 120 * XM), py(f(i / 120 * XM))]); const q = pts.filter(p => p[0] <= px(x)); if (q.length > 1) K.p([[gx, gy], ...q, [px(x), py(f(x))], [px(x), gy]], null, 0, '#cfeadf', true); K.p(pts, P.amber, 6); K.l(gx, gy, gx + gw, gy, P.ink, 4); K.l(px(x), gy, px(x), py(f(x)), P.amber, 7); K.t('f(x)', gx + gw - 30, py(f(XM)) - 40, 32, P.amber, 750);
      K.r(gx, 410, gw, 130, 18, P.greenBg, '#9fd3bf', 4); K.t('wheel rolled', gx + 30, 475, 32, P.green, 700, 'left'); K.t(Fx(x).toFixed(2), gx + gw - 34, 477, 66, P.green, 800, 'right');
    } }; });

  /* integraph: the knife-edged wheel is steered so that its slope is always the height of the curve below */
  demo('integraph', ({ ctx, W, H }) => { const K = kit(ctx), gx = 70, gw = W - 150, yb = H - 60, sb = 180, yt = 330, st = 78;
    return { dur: 10, loop: 2, draw(t) { ctx.clearRect(0, 0, W, H); const x = clamp((t - .4) / 9) * XM, px = v => gx + v / XM * gw, fb = v => yb - f(v) * sb, ft = v => yt - Fx(v) * st, a = [], b = []; for (let i = 0; i <= 160; i++) { const v = i / 160 * XM; a.push([px(v), fb(v)]); if (v <= x) b.push([px(v), ft(v)]); } b.push([px(x), ft(x)]);
      const u = a.filter(p => p[0] <= px(x)); K.p([[gx, yb], ...u, [px(x), fb(x)], [px(x), yb]], null, 0, '#fdeccb', true); K.p(a, P.amber, 6); K.l(gx, yb, gx + gw, yb, P.ink, 4); K.l(gx, yt, gx + gw, yt, '#b9ccc4', 3, [4, 10]); K.p(b, P.green, 7);
      const X = px(x), k = f(x) * st / (gw / XM), an = Math.atan(-k); K.l(X, 20, X, yb + 6, '#8d9a98', 10); K.l(X - 95 * Math.cos(an), ft(x) - 95 * Math.sin(an), X + 95 * Math.cos(an), ft(x) + 95 * Math.sin(an), P.blue, 5); ctx.save(); ctx.translate(X, ft(x)); ctx.rotate(an); ctx.beginPath(); ctx.ellipse(0, 0, 30, 9, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = P.green; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
      K.c(X, fb(x), 15, '#fff', P.amber, 7); K.t('You trace this one: f(x)', gx, yb + 38, 31, P.amber, 750, 'left'); K.t('It draws this one: ∫ f(x) dx', gx, 40, 31, P.green, 750, 'left'); K.t(`height ${f(x).toFixed(2)} → slope ${f(x).toFixed(2)}`, W - 40, yb + 38, 29, P.blue, 700, 'right');
    } }; });

  /* tide predictor: cranks turn at the speeds of the sun and moon terms, one cord adds them */
  const TC = [['M₂', 12.4206, 1, 'Moon, half-day'], ['S₂', 12, .46, 'Sun, half-day'], ['K₁', 23.9345, .34, 'Moon + Sun, day'], ['O₁', 25.8193, .28, 'Moon, day']], tide = h => TC.reduce((s, c) => s + c[2] * Math.cos(TAU * h / c[1]), 0);
  demo('tide', ({ ctx, W, H }) => { const K = kit(ctx), DAYS = 15;
    return { dur: 16, loop: 2, draw(t) { ctx.clearRect(0, 0, W, H); const h = t / 16 * DAYS * 24, y0 = 196, LO = 338, xs = TC.map((_, i) => 120 + i * 200), s = tide(h);
      const cord = [[xs[0] - 34, 405]]; TC.forEach((c, i) => { const y = y0 + 52 * c[2] * Math.sin(TAU * h / c[1] + Math.PI / 2) * -1; cord.push([xs[i] - 34, y]); for (let a = 180; a <= 360; a += 15) cord.push([xs[i] + 34 * Math.cos(a * Math.PI / 180), y + 34 * Math.sin(a * Math.PI / 180)]); if (i < 3) for (let a = 180; a >= 0; a -= 15) cord.push([xs[i] + 100 + 34 * Math.cos(a * Math.PI / 180), LO + 34 * Math.sin(a * Math.PI / 180)]); });
      const penY = 527 - s * 52, pX = 920; for (let a = 180; a >= 0; a -= 15) cord.push([820 + 34 * Math.cos(a * Math.PI / 180), LO + 34 * Math.sin(a * Math.PI / 180)]); for (let a = 180; a <= 360; a += 15) cord.push([pX + 34 * Math.cos(a * Math.PI / 180), y0 + 34 * Math.sin(a * Math.PI / 180)]); cord.push([pX + 34, penY]);
      TC.forEach((c, i) => { const a = TAU * h / c[1]; K.c(xs[i], y0 - 0, 56, P.amberBg, '#d9b36a', 4); K.l(xs[i], y0, xs[i] + 52 * c[2] * Math.sin(a), y0 - 52 * c[2] * Math.cos(a), P.amber, 9); K.c(xs[i], y0, 7, P.amber); K.t(c[0], xs[i], 28, 36, P.amber, 800); K.t(c[3], xs[i], 64, 23, P.muted, 600); });
      for (const x of [220, 420, 620, 820]) { K.c(x, LO, 32, '#fff', '#8db0da', 3); K.c(x, LO, 5, P.blue); } TC.forEach((c, i) => { const y = y0 - 52 * c[2] * Math.cos(TAU * h / c[1]); K.c(xs[i], y, 32, '#ffffffb0', '#8db0da', 3); });
      K.c(pX, y0, 32, '#fff', '#8db0da', 3); K.c(pX, y0, 5, P.blue); 
      K.r(20, 405, W - 40, 245, 16, '#fbfcfb', P.line, 3); K.l(40, 527, W - 40, 527, '#dbe8e2', 3); const pts = [], sc = 900 / (DAYS * 24), R0 = pX + 34; for (let u = 0; u <= h; u += .5) pts.push([R0 - (h - u) * sc, 527 - tide(u) * 52]); pts.push([R0, penY]); ctx.save(); ctx.beginPath(); ctx.rect(24, 405, W - 48, 245); ctx.clip(); K.p(pts, P.green, 4); ctx.restore(); K.p(cord, P.blue, 5); K.c(R0, penY, 11, P.rose);
      K.t(`Day ${Math.min(DAYS, Math.floor(h / 24) + 1)}`, 44, 434, 28, P.muted, 650, 'left');
    } }; });

  /* y'' = −y: two integrators, and the result is fed back to the start */
  demo('loop', ({ ctx, W, H }) => { const K = kit(ctx);
    const disc = (x, y, pos, th, col) => { K.c(x, y, 92, '#f3ead2', '#a8864a', 4); for (let k = 0; k < 12; k++) { const a = th + k * TAU / 12; K.l(x + 78 * Math.cos(a), y + 78 * Math.sin(a), x + 88 * Math.cos(a), y + 88 * Math.sin(a), '#c4a468', 4); } K.l(x - 110, y, x + 110, y, '#7c918a', 4); K.l(x, y, x + pos * 74, y, col, 8); K.r(x + pos * 74 - 10, y - 30, 20, 60, 6, '#fff', col, 5); };
    const arrow = (p, c) => { K.p(p, c, 7); const [q, r] = p.slice(-2), a = Math.atan2(r[1] - q[1], r[0] - q[0]); K.p([[r[0] - 20 * Math.cos(a - .5), r[1] - 20 * Math.sin(a - .5)], r, [r[0] - 20 * Math.cos(a + .5), r[1] - 20 * Math.sin(a + .5)]], c, 7); };
    return { dur: 13, loop: 2, draw(t) { ctx.clearRect(0, 0, W, H); const x = clamp((t - .4) / 12) * 4 * Math.PI, y = Math.sin(x), v = Math.cos(x), yy = 150;
      disc(260, yy, -y, x, P.rose); disc(640, yy, v, x, P.blue); K.t('integrator 1', 260, yy + 126, 28, P.muted, 650); K.t('integrator 2', 640, yy + 126, 28, P.muted, 650);
      arrow([[380, yy], [520, yy]], P.blue); K.t('y′', 450, yy - 34, 38, P.blue, 750); arrow([[760, yy], [960, yy]], P.green); K.t('y', 860, yy - 34, 38, P.green, 750);
      arrow([[860, yy], [860, 340], [70, 340], [70, yy], [136, yy]], P.rose); K.r(380, 308, 170, 64, 14, P.roseBg, P.rose, 4); K.t('flip sign', 465, 341, 32, P.rose, 750); K.t('y″ = −y', 150, 376, 32, P.rose, 750);
      const gx = 980, gw = W - gx - 30; K.r(gx, 20, gw, 330, 16, '#fbfcfb', P.line, 3); K.l(gx + 20, 185, gx + gw - 20, 185, '#b9ccc4', 3); const p = []; for (let u = 0; u <= x; u += .05) p.push([gx + 30 + u / (4 * Math.PI) * (gw - 60), 185 - 120 * Math.sin(u)]); p.push([gx + 30 + x / (4 * Math.PI) * (gw - 60), 185 - 120 * y]); K.p(p, P.green, 6); K.c(...p[p.length - 1], 11, P.rose); K.t('the answer it draws', gx + gw - 24, 50, 28, P.muted, 650, 'right');
    } }; });

  /* hatchet planimeter: tracer goes out from the middle, round, and back; the blade can only follow lengthways */
  demo('hatchet', ({ ctx, W, H }) => { const K = kit(ctx), LEN = 560, cx = 800, cy = 300, Q = Array.from({ length: 220 }, (_, i) => { const a = i / 220 * TAU, r = 118 * (1 + .2 * Math.cos(2 * a + .6) + .12 * Math.cos(3 * a)); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    let gxx = 0, gyy = 0, ar = 0; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], c = p[0] * q[1] - q[0] * p[1]; ar += c / 2; gxx += (p[0] + q[0]) * c / 6; gyy += (p[1] + q[1]) * c / 6; }); const M = [gxx / ar, gyy / ar], path = [], line = (a, b) => { for (let k = 0; k <= 60; k++) path.push([a[0] + (b[0] - a[0]) * k / 60, a[1] + (b[1] - a[1]) * k / 60]); }; line(M, Q[0]); even(Q, 1.6).forEach(p => path.push(p)); line(Q[0], M);
    const Cs = [[M[0] - LEN, M[1]]]; for (let i = 1; i < path.length; i++) { let c = Cs[i - 1]; const a = path[i - 1], b = path[i]; for (let k = 1; k <= 4; k++) { const T = [a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4], d = Math.hypot(T[0] - c[0], T[1] - c[1]), m = (d - LEN) / d; c = [c[0] + (T[0] - c[0]) * m, c[1] + (T[1] - c[1]) * m]; } Cs.push(c); }
    const sg = Math.hypot(Cs[Cs.length - 1][0] - Cs[0][0], Cs[Cs.length - 1][1] - Cs[0][1]), u = 1 / 560 * 25; /* rod = 25 cm */ window.hatchetTest = [LEN * sg * u * u, ar * u * u, sg * u];
    return { dur: 12, loop: 2.5, draw(t) { ctx.clearRect(0, 0, W, H); const i = Math.round(clamp((t - .5) / 10) * (path.length - 1)), T = path[i], c = Cs[i], done = i >= path.length - 1; K.p(Q, '#8fb5a8', 4, P.greenBg, true); K.p(path.slice(0, i + 1), P.amber, 5); K.p(Cs.slice(0, i + 1), P.blue, 5);
      K.l(...c, ...T, '#5f6e6b', 15); K.l(...c, ...T, '#aebbb7', 6); const a = Math.atan2(T[1] - c[1], T[0] - c[0]); ctx.save(); ctx.translate(...c); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(26, -20); ctx.lineTo(26, 20); ctx.quadraticCurveTo(-34, 30, -40, 0); ctx.quadraticCurveTo(-34, -30, 26, -20); ctx.fillStyle = '#dfe6ee'; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); K.c(...T, 14, '#fff', P.amber, 6);
      if (done) { const e = Cs[Cs.length - 1], s = Cs[0]; K.c(...s, 9, P.rose); K.c(...e, 9, P.rose); K.l(s[0] - 70, s[1], e[0] - 70, e[1], P.rose, 7); K.t(`moved ${(sg * u).toFixed(2)} cm`, s[0] - 50, Math.max(s[1], e[1]) + 72, 31, P.rose, 750, 'left'); }
      K.t('blade', c[0] + 34, c[1] - 62, 29, P.blue, 700); K.t('rod 25 cm', (c[0] + T[0]) / 2 - 30, (c[1] + T[1]) / 2 - 40, 29, P.muted, 650);
      if (done) { K.t(`25 × ${(sg * u).toFixed(2)} = ${(LEN * sg * u * u).toFixed(1)}`, 40, 46, 40, P.green, 800, 'left'); K.t(`true area: ${(ar * u * u).toFixed(1)} cm²`, 40, 96, 30, P.muted, 650, 'left'); }
    } }; });

  const begin = () => document.querySelectorAll('.slide').forEach(s => {
    if (!s.querySelector('.plani,.rule2')) return; let on = false, ms = [];
    const look = () => { const now = s.classList.contains('on') && !s.classList.contains('all') && !document.body.classList.contains('over'); if (now === on) return; on = now; ms.forEach(m => on ? m.on() : m.off()); };
    const fit = () => { ms = [...s.querySelectorAll('.plani')].map(plani).concat([...s.querySelectorAll('.rule2')].map(rule)); ms.forEach(m => m.off()); on = false; look(); };
    new MutationObserver(look).observe(s, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(() => s.isContentEditable || s.querySelector('.plani canvas,.rule2 canvas') || fit()).observe(s, { childList: true }); fit();
  });
  const wait = () => document.documentElement.dataset.ready ? document.fonts.ready.then(begin) : setTimeout(wait, 30); wait();
})();
