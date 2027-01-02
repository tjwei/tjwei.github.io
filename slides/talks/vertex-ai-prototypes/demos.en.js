/* Animations of this deck. Every number shown is computed here, with fixed random seeds. */
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r());
const kit = (c, P) => ({
  text(s, x, y, size = 28, color = P.ink, align = 'left', weight = 500, font = P.sans) { c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); },
  line(pts, color, w = 4, dash = []) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
  dot(x, y, r, color, ring) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); if (ring) { c.strokeStyle = ring; c.lineWidth = 3; c.stroke(); } },
  box(x, y, w, h, r, fill, stroke, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } },
  arrow(x1, y1, x2, y2, color, w = 5) { const a = Math.atan2(y2 - y1, x2 - x1), h = 15; this.line([[x1, y1], [x2, y2]], color, w); this.line([[x2 - h * Math.cos(a - .5), y2 - h * Math.sin(a - .5)], [x2, y2], [x2 - h * Math.cos(a + .5), y2 - h * Math.sin(a + .5)]], color, w); },
});

/* A notebook as a debugger: the slow cell runs once, the plot shows the bug, only the fixed cells run again */
demo('kernel', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(3), x = Array.from({ length: 40 }, (_, i) => 5 + 3 * Math.sin(i / 5) + .7 * gauss(r)); x[17] = 999; const max = Math.max(...x), ok = x.filter(v => v < 100), m2 = Math.max(...ok), y1 = x.map(v => v / max), y2 = ok.map(v => v / m2), L = 690;
  const cells = [['x = load_data()        # takes 60 s'], ['y = [v / max(x) for v in x]', 'x = [v for v in x if v < 100]', 'y = [v / max(x) for v in x]'], ['plot(y)']];
  return { dur: 9, draw(t) {
    c.clearRect(0, 0, W, H); const fix = t > 5, run = [t < 1.8 ? 0 : -1, t > 1.8 && t < 2.5 || t > 6 && t < 6.7 ? 1 : -1, t > 2.5 && t < 3.2 || t > 6.7 && t < 7.4 ? 2 : -1], num = [t > 1.8 ? 1 : 0, t > 6.7 ? 4 : t > 2.5 ? 2 : 0, t > 7.4 ? 5 : t > 3.2 ? 3 : 0]; let y = 10;
    cells.forEach((s, i) => { const lines = i === 1 ? fix ? s.slice(1) : [s[0]] : s, h = i === 1 ? 126 : 84, on = run.includes(i); k.text(on ? '[*]' : num[i] ? `[${num[i]}]` : '[ ]', 76, y + 52, 30, on ? P.amber : P.muted, 'right', 700, P.mono); k.box(92, y, L, h, 12, on ? P.amberBg : i === 1 && fix ? P.greenBg : P.gray, on ? '#e8b04a' : i === 1 && fix ? P.green : P.line, on || i === 1 && fix ? 4 : 3); lines.forEach((q, j) => k.text(q, 116, y + 52 + j * 42, 28, P.ink, 'left', 500, P.mono)); y += h + 20; });
    if (t > 3.2) { const z = t > 7.4 ? y2 : y1, e = ease((t - (t > 7.4 ? 7.4 : 3.2)) / .5); k.box(92, y, L, 176, 12, '#fff', P.line); z.forEach((v, i) => { const h = Math.max(3, v * 146 * e); k.box(112 + i * 16.4, y + 162 - h, 12, h, 2, t > 7.4 ? P.green : P.rose); }); }
    const X = 860; k.text('The kernel keeps every variable', X, 44, 34, P.blue, 'left', 720); const row = (yy, n, v, cl, on) => { if (!on) return; k.box(X, yy, W - X - 4, 76, 14, P.blueBg, '#c6dcf3'); k.text(n, X + 28, yy + 50, 32, P.blue, 'left', 750, P.mono); k.text(v, X + 110, yy + 50, 29, cl, 'left', 600); };
    row(74, 'x', t > 6.7 ? `${ok.length} values, max ${m2.toFixed(1)}` : `${x.length} values, max ${max}`, t > 6.7 ? P.green : P.rose, t > 1.8); row(166, 'y', t > 6.7 ? `between ${Math.min(...y2).toFixed(2)} and 1` : `almost all 0.01, a single 1`, t > 6.7 ? P.green : P.rose, t > 2.5);
    [[3.9, 'The plot looks odd: one value is 999', P.rose], [5.1, 'Change one cell, rerun only cells 2 and 3', P.amber], [7.8, 'No need to wait 60 s for the file again', P.green]].forEach(([s, q, cl], i) => { if (t < s) return; c.globalAlpha = ease((t - s) / .4); k.dot(X + 24, 322 + i * 72, 23, cl); k.text(i + 1, X + 24, 332 + i * 72, 28, '#fff', 'center', 750); k.text(q, X + 66, 333 + i * 72, 34, P.ink, 'left', 680); c.globalAlpha = 1; });
  } };
});

/* A dashboard in motion: one slider, one histogram of 600 numbers */
demo('dash', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(5), d = Array.from({ length: 600 }, () => r() < .6 ? 3 + .8 * gauss(r) : 6.4 + .6 * gauss(r)).filter(v => v > 0 && v < 9);
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const s = t < 1 ? 4 : t < 3.4 ? mix(4, 60, ease((t - 1) / 2.4)) : t < 4 ? 60 : mix(60, 18, ease((t - 4) / 2)), n = Math.round(s), b = Array(n).fill(0); d.forEach(v => b[Math.min(n - 1, Math.floor(v / 9 * n))]++); const m = Math.max(...b);
    k.box(4, 4, W - 8, H - 8, 24, '#fff', P.ink, 5); k.box(4, 4, W - 8, 62, [24, 24, 0, 0], P.gray, P.ink, 5); [P.rose, '#e8b04a', P.green].forEach((q, i) => k.dot(42 + i * 34, 35, 10, q)); k.text('My dashboard', W / 2, 46, 28, P.muted, 'center', 650);
    k.text('bins', 50, 130, 32, P.ink, 'left', 700); const x0 = 140, x1 = W - 130, X = mix(x0, x1, (s - 4) / 56); k.line([[x0, 119], [x1, 119]], P.line, 12); k.line([[x0, 119], [X, 119]], P.green, 12); k.dot(X, 119, 19, P.green, '#fff'); k.text(n, W - 50, 131, 38, P.green, 'right', 780);
    const y0 = H - 50, w = (W - 100) / n; b.forEach((v, i) => k.box(50 + i * w + 1, y0 - v / m * (H - 250), Math.max(2, w - 3), v / m * (H - 250), 3, '#5fae9c')); k.line([[50, y0], [W - 50, y0]], P.muted, 3);
  } };
});

/* A streamed answer: each chunk is the whole text so far; the last one raises ResponseBlockedError */
demo('stream', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), full = ['1. **獵豹 (120 公里/小時)**：獵', '豹是世界上速度最快的動物，可以在短距離內達到 12', '0 公里/小時的速度。|2. **阿拉伯角馬 (112 公里/小時)**：阿拉伯角馬是世界上第二', '快的動物，可以在短距離內達到 112 公里/小時的速度。'], cols = [P.ink, P.blue, P.green, P.violet];
  const err = ['Exception in thread Thread-26 (vertex_chat_reply_with_img):', '  File "...\\vertexai\\generative_models\\_generative_models.py", line 924, in _send_message_streaming', '    raise ResponseBlockedError(', 'ResponseBlockedError: The response was blocked.'];
  return { dur: 9, draw(t) {
    c.clearRect(0, 0, W, H); k.box(0, 0, 900, 78, 30, P.roseBg); k.text('你好，請問世界上速度最快的動物有哪些', 36, 51, 34, P.ink, 'left', 600);
    const n = Math.min(4, Math.floor((t - .6) / 1.2) + 1); k.box(0, 104, W, 290, 30, P.violetBg); let x = 36, y = 164; c.font = `600 34px ${P.sans}`;
    full.slice(0, Math.max(0, n)).forEach((s, i) => [...s].forEach((ch, j) => { const seen = i < n - 1 ? 1 : (t - .6 - i * 1.2) * 60 > j ? 1 : 0; if (ch === '|') { x = 36; y += 74; return; } c.font = `600 34px ${P.sans}`; const w = c.measureText(ch).width; if (x + w > W - 40) { x = 36; y += 50; } if (seen) k.text(ch, x, y, 34, cols[i], 'left', 600); x += w; }));
    for (let i = 0; i < 6; i++) { const on = i < 4 ? t > .6 + i * 1.2 : t > 5.2 + (i - 4) * .35; k.box(W - 6 - (6 - i) * 76, 14, 62, 50, 12, on ? i < 4 ? cols[i] : P.muted : P.gray, P.line, 2); k.text(i + 1, W - 6 - (6 - i) * 76 + 31, 50, 28, on ? '#fff' : P.muted, 'center', 720); } k.text('chunks received', W - 480, 50, 28, P.muted, 'right', 600);
    if (t > 6.2) { c.globalAlpha = ease((t - 6.2) / .4); k.box(0, 420, W, 236, 20, P.roseBg, '#f2c9cf'); err.forEach((s, i) => { if (t > 6.4 + i * .3) k.text(s, 30, 474 + i * 52, i === 3 ? 34 : 27, i === 3 ? P.rose : P.ink, 'left', i === 3 ? 760 : 500, P.mono); }); c.globalAlpha = 1; }
  } };
});

/* Dash: choosing a country calls update_graph once, which draws a new line. Population in millions, from gapminder_unfiltered.csv */
demo('dashcb', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), D = { Canada: [[1950,14.01],[1951,14.33],[1952,14.79],[1953,15.18],[1954,15.64],[1955,16.05],[1956,16.45],[1957,17.01],[1958,17.46],[1959,17.87],[1960,18.27],[1961,18.63],[1962,18.99],[1963,19.34],[1964,19.71],[1965,20.07],[1966,20.45],[1967,20.82],[1968,21.14],[1969,21.45],[1970,21.75],[1971,22.03],[1972,22.28],[1973,22.56],[1974,22.87],[1975,23.21],[1976,23.52],[1977,23.8],[1978,24.04],[1979,24.28],[1980,24.59],[1981,24.9],[1982,25.2],[1983,25.46],[1984,25.7],[1985,25.94],[1986,26.2],[1987,26.55],[1988,26.89],[1989,27.38],[1990,27.79],[1991,28.12],[1992,28.52],[1993,28.92],[1994,29.26],[1995,29.62],[1996,29.98],[1997,30.31],[1998,30.63],[1999,30.96],[2000,31.28],[2001,31.59],[2002,31.9],[2003,32.21],[2004,32.51],[2005,32.81],[2007,33.39]],
    Taiwan: [[1950,7.98],[1951,8.25],[1952,8.55],[1953,8.85],[1954,9.16],[1955,9.49],[1956,9.83],[1957,10.16],[1958,10.5],[1959,10.85],[1960,11.21],[1961,11.56],[1962,11.92],[1963,12.28],[1964,12.63],[1965,12.98],[1966,13.32],[1967,13.65],[1968,13.96],[1969,14.28],[1970,14.6],[1971,14.92],[1972,15.23],[1973,15.53],[1974,15.82],[1975,16.12],[1976,16.45],[1977,16.79],[1978,17.11],[1979,17.45],[1980,17.85],[1981,18.18],[1982,18.5],[1983,18.8],[1984,19.08],[1985,19.34],[1986,19.56],[1987,19.76],[1988,19.98],[1989,20.21],[1990,20.28],[1991,20.49],[1992,20.69],[1993,20.88],[1994,21.09],[1995,21.28],[1996,21.45],[1997,21.63],[1998,21.82],[1999,21.99],[2000,22.15],[2001,22.3],[2002,22.45],[2003,22.6],[2004,22.75],[2005,22.89],[2006,23.04],[2007,23.17]],
    Australia: [[1950,8.27],[1951,8.51],[1952,8.69],[1953,8.86],[1954,9.06],[1955,9.28],[1956,9.5],[1957,9.71],[1958,9.92],[1959,10.13],[1960,10.36],[1961,10.6],[1962,10.79],[1963,11.0],[1964,11.22],[1965,11.44],[1966,11.66],[1967,11.87],[1968,12.1],[1969,12.38],[1970,12.66],[1971,12.94],[1972,13.18],[1973,13.38],[1974,13.6],[1975,13.77],[1976,13.92],[1977,14.07],[1978,14.25],[1979,14.42],[1980,14.62],[1981,14.92],[1982,15.18],[1983,15.39],[1984,15.58],[1985,15.79],[1986,16.02],[1987,16.26],[1988,16.52],[1989,16.78],[1990,17.02],[1991,17.26],[1992,17.48],[1993,17.69],[1994,17.89],[1995,18.12],[1996,18.35],[1997,18.57],[1998,18.77],[1999,18.97],[2000,19.16],[2001,19.36],[2002,19.55],[2003,19.73],[2004,19.91],[2007,20.43]] }, order = ['Canada', 'Taiwan', 'Australia', 'Canada'];
  return { dur: 10, draw(t) {
    c.clearRect(0, 0, W, H); const i = Math.min(3, Math.floor(t / 2.5)), f = t >= 10 ? 1 : t / 2.5 - i, name = order[i], d = D[name], e = ease((f - .3) / .4), old = f < .3 && i ? order[i - 1] : null, show = old ? D[old] : d;
    k.box(4, 4, W - 8, H - 8, 20, '#fff', P.ink, 5); k.text('Title of Dash App', W / 2, 62, 40, P.ink, 'center', 760); const on = f > .05 && f < .3; k.box(40, 88, W - 80, 58, 8, on ? P.amberBg : '#fff', on ? '#e8b04a' : P.line, on ? 5 : 3); k.text(f < .1 && old ? old : name, 62, 127, 30, P.ink, 'left', 620); k.line([[W - 86, 112], [W - 74, 124], [W - 62, 112]], P.muted, 4);
    const lo = show.reduce((m, q) => Math.min(m, q[1]), 1e9), hi = show.reduce((m, q) => Math.max(m, q[1]), 0), p = (hi - lo) * .06, x0 = 130, x1 = W - 50, y0 = H - 90, y1 = 180, X = v => x0 + (x1 - x0) * (v - 1950) / 57, Y = v => y0 - (y0 - y1) * (v - lo + p) / (hi - lo + 2 * p);
    const st = hi - lo > 14 ? 5 : hi - lo > 10 ? 4 : 2; for (let v = Math.ceil((lo - p) / st) * st; v <= hi + p; v += st) { k.line([[x0, Y(v)], [x1, Y(v)]], P.line, 2); k.text(v + 'M', x0 - 14, Y(v) + 9, 26, P.muted, 'right'); } [1950, 1960, 1970, 1980, 1990, 2000].forEach(v => { k.line([[X(v), y1], [X(v), y0]], P.line, 2); k.text(v, X(v), y0 + 36, 26, P.muted, 'center'); }); k.text('year', (x0 + x1) / 2, H - 20, 26, P.muted, 'center', 600); k.text('pop', x0 - 14, y1 - 6, 26, P.muted, 'right', 600);
    const n = old ? 1 : i || t > 0 ? Math.max(.02, f < .3 ? i ? 0 : 1 : i ? e : 1) : 1; k.line(show.slice(0, Math.max(2, Math.round(show.length * n))).map(q => [X(q[0]), Y(q[1])]), P.blue, 6);
    if (i && f > .1 && f < .75) { c.globalAlpha = Math.min(1, (f - .1) / .08, (.75 - f) / .08); k.box(W / 2 - 250, 196, 500, 60, 30, P.violetBg, '#dccff2'); k.text(`update_graph('${name}')`, W / 2, 236, 30, P.violet, 'center', 700, P.mono); c.globalAlpha = 1; }
  } };
});

/* Server-sent events: ten simulated jobs, the server pushes each step to the page */
demo('sse', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(34), T = 9, col = [P.green, P.rose, P.blue, '#e8b04a'], ev = []; for (let i = 0; i < 10; i++) { let t = i === 7 || i === 8 ? 2.4 + r() : .4 + r() * .6, v = 0; while (v < 100) { v = Math.min(100, v + 3 + r() * 11); ev.push([t, i, v]); t += .22 + r() * .5 * (1 + i % 3 * .3); } } const end = Math.max(...ev.map(e => e[0])), sc = (T - .4) / end; ev.forEach(e => { e[0] *= sc; }); ev.sort((a, b) => a[0] - b[0]);
  return { dur: T, draw(t) {
    c.clearRect(0, 0, W, H); const v = Array(10).fill(0); let last = null, n = 0; ev.forEach(e => { if (e[0] <= t) { v[e[1]] = e[2]; last = e; n++; } }); const X = 560, w = W - X - 8;
    k.box(10, 170, 330, 270, 24, P.blueBg, '#c6dcf3', 4); k.text('Server', 175, 236, 38, P.blue, 'center', 760); k.text('10 jobs', 175, 290, 30, P.ink, 'center', 620); k.text(`${n} updates sent`, 175, 344, 30, P.ink, 'center', 620); k.text(`task ${last ? last[1] : 0}: ${last ? last[2].toFixed(1) : '0.0'}%`, 175, 402, 28, P.muted, 'center', 600);
    v.forEach((q, i) => { const y = 8 + i * 63; k.text(`task ${i}`, X - 20, y + 36, 28, P.ink, 'right', 600); k.box(X, y + 6, w, 42, 9, '#e6eeeb'); if (q) { k.box(X, y + 6, Math.max(18, w * q / 100), 42, 9, col[i % 4]); if (q > 9) k.text(q.toFixed(1) + '%', X + w * q / 200, y + 37, 26, i % 4 === 3 ? P.ink : '#fff', 'center', 720); } });
    if (last && t - last[0] < .3 && t < T) { const e = (t - last[0]) / .3; k.dot(mix(344, X - 130, e), mix(305, 35 + last[1] * 63, e), 11, col[last[1] % 4]); }
  } };
});
