/* Computed animations for the Matplotlib deck: the plots of the slides, drawn step by step */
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
  const BLUE = '#1f77b4', num = (v, d) => (d === undefined ? String(v) : v.toFixed(d)).replace('-', '−');
  // an Axes in the default Matplotlib look; returns the data transforms and the clip
  const axes = (g, ctx, x, y, w, h, xl, yl, xt, yt, dx, dy, size = 24) => { const X = v => x + (v - xl[0]) / (xl[1] - xl[0]) * w, Y = v => y + h - (v - yl[0]) / (yl[1] - yl[0]) * h;
    xt.forEach(v => { g.line(X(v), y + h, X(v), y + h + 8, '#222', 2.5); g.text(num(v, dx), X(v), y + h + 14 + size, size, '#333'); }); yt.forEach(v => { g.line(x - 8, Y(v), x, Y(v), '#222', 2.5); g.text(num(v, dy), x - 15, Y(v) + size * .36, size, '#333', 'right'); }); g.box(x, y, w, h, null, '#222', 2.5, 0); return { X, Y }; };
  const range = (a, b, n) => [...Array(n)].map((_, i) => a + (b - a) * i / (n - 1)), Q = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1];

  /* ---------- plt.plot joins the points with straight lines: more and more points of sin ---------- */
  demo('sin', ({ ctx, W, H, P }) => { const g = pen(ctx, P), N = [5, 9, 17, 1000]; return { dur: 6.4, draw(t) {
    ctx.clearRect(0, 0, W, H); const { X, Y } = axes(g, ctx, 100, 14, W - 116, H - 74, [-.314, 6.597], [-1.1, 1.1], [0, 1, 2, 3, 4, 5, 6], [-1, -.5, 0, .5, 1], undefined, 1);
    const k = Math.min(3, Math.floor(t / 1.5)), n = N[k], u = t - 1.5 * k, x = range(0, 2 * Math.PI, n), p = x.map(v => [X(v), Y(Math.sin(v))]), show = k < 3 ? Math.ceil(clamp(u / .5) * n) : n, join = k < 3 ? part(u, .5, 1) : part(u, 0, 1.6);
    const q = join * (n - 1), i = Math.floor(q); if (join > 0) g.poly([...p.slice(0, i + 1), ...(i < n - 1 ? [[mix(p[i][0], p[i + 1][0], q - i), mix(p[i][1], p[i + 1][1], q - i)]] : [])], BLUE, 5);
    if (k < 3) p.slice(0, show).forEach(([a, b]) => g.dot(a, b, 8, '#fff', BLUE, 4)); g.text(`${n} points`, W - 40, 60, 32, P.ink, 'right', 700);
  } }; });

  /* ---------- plt.plot(cos(x), sin(x)) ---------- */
  const square = (g, ctx, W, H) => axes(g, ctx, 104, 12, W - 118, H - 72, [-1.1, 1.1], [-1.1, 1.1], W > 600 ? Q : Q.filter((_, i) => i % 2 === 0), Q, 2, 2, W > 600 ? 23 : 20);
  demo('circle', ({ ctx, W, H, P }) => { const g = pen(ctx, P); return { dur: 5.4, draw(t) {
    ctx.clearRect(0, 0, W, H); const { X, Y } = square(g, ctx, W, H), a = 2 * Math.PI * clamp((t - .4) / 4.6), end = t >= 5.2; g.poly(range(0, a, 1 + Math.ceil(a / .03)).map(v => [X(Math.cos(v)), Y(Math.sin(v))]), BLUE, 5);
    if (!end) { const c = X(Math.cos(a)), s = Y(Math.sin(a)); g.line(c, s, c, Y(0), P.amber, 4, [9, 9]); g.line(X(0), s, c, s, P.green, 4, [9, 9]); g.line(X(0), Y(0), c, s, '#b9c9c3', 3); g.dot(c, s, 12, '#ffd76a', P.ink, 4); const o = Math.sin(a) >= 0 ? 0 : .98; g.text(`x = ${a.toFixed(2)}`, X(0), Y(o - .32), 30, P.ink, 'center', 700); g.text(`cos(x) = ${num(Math.cos(a), 2)}`, X(0), Y(o - .48), 28, P.green, 'center', 600); g.text(`sin(x) = ${num(Math.sin(a), 2)}`, X(0), Y(o - .63), 28, P.amber, 'center', 600); }
  } }; });
  // a polyline that is drawn point after point
  const trace = (name, pts, dur, marks) => demo(name, ({ ctx, W, H, P }) => { const g = pen(ctx, P); return { dur: dur + .8, draw(t) {
    ctx.clearRect(0, 0, W, H); const { X, Y } = square(g, ctx, W, H), p = pts.map(([a, b]) => [X(a), Y(b)]), q = clamp((t - .4 - (marks ? .9 : 0)) / (dur - (marks ? .9 : 0))) * (p.length - 1), i = Math.floor(q), end = q >= p.length - 1;
    if (marks) p.slice(0, Math.ceil(clamp((t - .2) / .9) * p.length)).forEach(([a, b], k) => { if (!end) { g.dot(a, b, 9, '#fff', BLUE, 4); } });
    const c = end ? p[p.length - 1] : [mix(p[i][0], p[i + 1][0], q - i), mix(p[i][1], p[i + 1][1], q - i)]; if (q > 0) g.poly([...p.slice(0, i + 1), c], BLUE, W > 600 ? 5 : 4); if (!end && q > 0) g.dot(c[0], c[1], 9, '#ffd76a', P.ink, 4);
  } }; });
  trace('hexagon', range(0, 2 * Math.PI, 7).map(t => [Math.cos(t + .1 * Math.PI), Math.sin(t + .1 * Math.PI)]), 3.6, true);
  trace('star', range(Math.PI / 2, 2.5 * Math.PI, 11).map((t, i) => { const r = i % 2 ? .3 : 1; return [Math.cos(t) * r, Math.sin(t) * r]; }), 4, true);
  trace('rose', range(0, 4 * Math.PI, 1000).map(t => { const r = Math.cos(5 / 2 * t); return [Math.cos(t) * r, Math.sin(t) * r]; }), 6.5);

  /* ---------- a cubic Bézier curve by repeated interpolation (de Casteljau) ---------- */
  demo('bezier', ({ ctx, W, H, P }) => { const g = pen(ctx, P), V = [[0, 0], [.2, 1], [1, .8], [.8, 0]], up = (p, t) => p.slice(1).map((b, i) => [mix(p[i][0], b[0], t), mix(p[i][1], b[1], t)]), at = t => { let p = V; while (p.length > 1) p = up(p, t); return p[0]; }; return { dur: 5.6, draw(t) {
    ctx.clearRect(0, 0, W, H); const T = [0, .2, .4, .6, .8, 1], { X, Y } = axes(g, ctx, 62, 10, W - 74, H - 62, [-.13, 1.13], [-.13, 1.13], T, T, 1, 1, 22), s = clamp((t - .5) / 4.6), xy = p => p.map(([a, b]) => [X(a), Y(b)]), end = s >= 1;
    xy(V).forEach((p, i, a) => { if (i) g.line(...a[i - 1], ...p, '#222', 2.5, [8, 7]); }); xy(V).forEach(([a, b], i) => { g.line(a - 7, b - 7, a + 7, b + 7, '#222', 3); g.line(a - 7, b + 7, a + 7, b - 7, '#222', 3); const [dx, dy] = [[-22, 30], [12, -14], [6, -16], [14, 26]][i]; g.text('P' + i, a + dx, b + dy, 22, '#222', 'center', 600); });
    if (!end) { const a = up(V, s), b = up(a, s); g.poly(xy(a), P.green, 4); xy(a).forEach(p => g.dot(...p, 7, P.green)); g.poly(xy(b), P.amber, 4); xy(b).forEach(p => g.dot(...p, 7, P.amber)); }
    g.poly(xy(range(0, s, 60).map(at)), '#111', 5); if (!end) { const c = xy([at(s)])[0]; g.dot(...c, 10, '#ffd76a', P.ink, 4); }
  } }; });

  /* ---------- the four words of the slide, marked on the figure ---------- */
  demo('anatomy', ({ ctx, W, H, P }) => { const g = pen(ctx, P), x0 = .2005 * W, x1 = .913 * W, y0 = .129 * H, y1 = .842 * H, X = v => mix(x0, x1, v / 4), Y = v => mix(y1, y0, v / 4); return staged(1.3, (s, u) => {
    ctx.clearRect(0, 0, W, H); const k = s > 4 ? 0 : s, a = part(u, 0, .5), hole = (x, y, w, h, c) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,255,255,.66)'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(x, y, w, h); ctx.fill('evenodd'); ctx.restore(); g.alpha(a, () => g.box(x, y, w, h, null, c, 8, 6)); };
    if (k === 1) g.alpha(a, () => g.box(5, 5, W - 10, H - 10, 'rgba(8,125,102,.10)', P.green, 9, 8));
    if (k === 2) hole(x0, y0, x1 - x0, y1 - y0, P.blue);
    if (k === 3) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,255,255,.66)'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(.135 * W, y0 - 10, x0 - .135 * W + 8, y1 - y0 + 20); ctx.rect(x0 - 10 + 18, y1 - 8, x1 - x0 + 10, .062 * H); ctx.fill('evenodd'); ctx.restore(); g.alpha(a, () => { g.box(.135 * W, y0 - 10, x0 - .135 * W + 8, y1 - y0 + 20, null, P.amber, 7, 8); g.box(x0 + 8, y1 - 8, x1 - x0 + 10, .062 * H, null, P.amber, 7, 8); }); }
    if (k === 4) { const e = part(u, .1, 1.2), q = f => range(.5, .5 + 3 * e, 60).map(x => [X(x), Y(f(x))]); ctx.save(); ctx.globalAlpha = .45; g.poly(q(x => 3 + Math.cos(x)), P.violet, 20); g.poly(q(x => 1 + Math.cos(1 + x / .75) / 2), P.violet, 20); ctx.restore(); g.alpha(a, () => { g.box(.362 * W, .068 * H, .4 * W, .056 * H, null, P.violet, 6, 8); g.box(.61 * W, .138 * H, .292 * W, .094 * H, null, P.violet, 6, 8); }); }
  }); });

  /* ---------- one Axis, other Locators and Formatters ---------- */
  demo('ticks', ({ ctx, W, H, P }) => { const g = pen(ctx, P), pi = Math.PI, X = v => 70 + v / (2 * pi) * (W - 140), frac = k => k === 0 ? '0' : ['', 'π/4', 'π/2', '3π/4', 'π', '5π/4', '3π/2', '7π/4', '2π'][k];
    const S = [[[0, 1, 2, 3, 4, 5, 6], v => String(v)], [range(0, 6, 13), v => v.toFixed(1)], [range(0, 2 * pi, 9), v => v.toFixed(2)], [range(0, 2 * pi, 9), v => frac(Math.round(v / pi * 4))]], what = [['a tick at every whole number', P.muted], ['Locator: every 0.5', P.green], ['Locator: every π/4', P.green], ['Formatter: multiples of π', P.blue]];
    return { dur: 7.4, draw(t) { ctx.clearRect(0, 0, W, H); const k = Math.min(3, Math.floor(t / 1.8)), a = k ? part(t, 1.8 * k, 1.8 * k + .45) : 1; g.line(70, 70, W - 70, 70, P.ink, 5);
      const put = (i, al) => g.alpha(al, () => S[i][0].forEach(v => { g.line(X(v), 70, X(v), 86, P.ink, 5); g.text(S[i][1](v), X(v), 128, 32, P.ink, 'center', 600); })); if (k && a < 1) put(k - 1, 1 - a); put(k, a); g.text(what[k][0], W / 2, 34, 32, what[k][1], 'center', 700); } }; });

  /* ---------- clicks on the board: every click prints its data coordinates and plays a legal Othello move ---------- */
  demo('othello', ({ ctx, W, H, P }) => { const g = pen(ctx, P), r = rng(12), s = 700 / 8 - .4, X = v => 2 + v * s, Y = v => 2 + (8 - v) * s;
    let B = Array(64).fill(0); B[27] = B[36] = 2; B[28] = B[35] = 1; const flips = (b, i, me) => { if (b[i]) return []; const o = [], x = i % 8, y = i >> 3; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { if (!dx && !dy) continue; const l = []; let a = x + dx, c = y + dy; while (a >= 0 && c >= 0 && a < 8 && c < 8 && b[c * 8 + a] === 3 - me) { l.push(c * 8 + a); a += dx; c += dy; } if (l.length && a >= 0 && c >= 0 && a < 8 && c < 8 && b[c * 8 + a] === me) o.push(...l); } return o; };
    const M = []; let me = 1; for (let k = 0; k < 9; k++) { const L = B.map((_, i) => [i, flips(B, i, me)]).filter(m => m[1].length); if (!L.length) { me = 3 - me; continue; } const m = L[Math.floor(r() * L.length)], c = [m[0] % 8 + .5 + .5 * (r() - .5), 7.5 - (m[0] >> 3) + .5 * (r() - .5)]; M.push({ before: B.slice(), i: m[0], f: m[1], me, c }); B = B.slice(); B[m[0]] = me; m[1].forEach(j => { B[j] = me; }); me = 3 - me; }
    const stone = (i, c, k = 1) => { if (!c) return; ctx.beginPath(); ctx.ellipse(X(i % 8 + .5), Y(7.5 - (i >> 3)), s * .42 * Math.max(.06, k), s * .42, 0, 0, 7); ctx.fillStyle = c === 1 ? '#000' : '#fff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; ctx.stroke(); }, D = 1.25;
    return { dur: M.length * D + .6, draw(t) { ctx.clearRect(0, 0, W, H); const n = Math.min(M.length - 1, Math.floor(t / D)), m = M[n], u = t >= M.length * D ? 9 : t - n * D; ctx.fillStyle = '#0a9a2f'; ctx.fillRect(2, 2, 8 * s, 8 * s);
      for (let i = 0; i <= 8; i++) { g.line(X(i), Y(0), X(i), Y(8), '#000', 2.5); g.line(X(0), Y(i), X(8), Y(i), '#000', 2.5); }
      m.before.forEach((c, i) => { if (!m.f.includes(i)) stone(i, c); else { const q = part(u, .62, 1.05); stone(i, q < .5 ? c : m.me, Math.abs(1 - 2 * q)); } }); if (u > .55) stone(m.i, m.me);
      const pc = n ? M[n - 1].c : [4, 1], e = part(u, 0, .45), p = [X(mix(pc[0], m.c[0], e)), Y(mix(pc[1], m.c[1], e))]; if (u > .45 && u < .95) g.dot(p[0], p[1], 12 + 60 * (u - .45), null, '#ffd76a', 5);
      if (u < 9) g.poly([[p[0], p[1]], [p[0], p[1] + 40], [p[0] + 9, p[1] + 31], [p[0] + 17, p[1] + 48], [p[0] + 25, p[1] + 44], [p[0] + 17, p[1] + 28], [p[0] + 30, p[1] + 27]], P.ink, 3.5, '#fff', true);
      const c = u > .45 ? m.c : n ? pc : null; if (c) g.text(`${c[0].toFixed(3)} ${c[1].toFixed(3)}`, W / 2, H - 14, 34, P.ink, 'center', 600, P.mono);
    } }; });
})();
