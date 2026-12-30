/* Computed animations of this deck. demo('name') draws <canvas data-demo="name"> in index.html. Click a picture to replay it. */

/* ---------- small drawing helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const seg = (t, a, b) => ease((t - a) / (b - a));          // 0 before a, 1 after b
const mix = (a, b, u) => a + (b - a) * u;
const along = (pts, u) => { let L = 0; const d = pts.slice(1).map((p, i) => { const q = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += q; return q; }); let s = clamp(u) * L; for (let i = 0; i < d.length; i++) { if (s <= d[i] || i === d.length - 1) return [mix(pts[i][0], pts[i + 1][0], s / d[i]), mix(pts[i][1], pts[i + 1][1], s / d[i])]; s -= d[i]; } };
const dice = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };   // same numbers on every replay
const pen = (c, P) => ({
  clear(W, H) { c.clearRect(0, 0, W, H); },
  box(x, y, w, h, fill, stroke, r = 14, lw = 3, dash = []) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.setLineDash(dash); c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); c.setLineDash([]); } },
  text(s, x, y, size = 28, color = P.ink, { align = 'center', w = 600, mono = false } = {}) { c.font = `${w} ${size}px ${mono ? P.mono : P.sans}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y); return c.measureText(s).width; },
  line(pts, color, lw = 4, dash = []) { c.beginPath(); pts.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.setLineDash(dash); c.strokeStyle = color; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
  dot(x, y, r, fill, ring, lw = 4) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (ring) { c.lineWidth = lw; c.strokeStyle = ring; c.stroke(); } },
  head(x, y, a, color, L = 18) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - L * Math.cos(a - .45), y - L * Math.sin(a - .45)); c.lineTo(x - L * Math.cos(a + .45), y - L * Math.sin(a + .45)); c.closePath(); c.fillStyle = color; c.fill(); },
  arrow(x0, y0, x1, y1, color = P.muted, lw = 5, both) { const a = Math.atan2(y1 - y0, x1 - x0), d = 13; this.line([[x0 + (both ? d * Math.cos(a) : 0), y0 + (both ? d * Math.sin(a) : 0)], [x1 - d * Math.cos(a), y1 - d * Math.sin(a)]], color, lw); this.head(x1, y1, a, color); if (both) this.head(x0, y0, a + Math.PI, color); },
  fade(u, f) { const g = c.globalAlpha; c.globalAlpha = g * clamp(u); if (u > 0) f(); c.globalAlpha = g; },
  card(x, y, w, h, title, sub, fill, stroke, size = 32) { this.box(x, y, w, h, fill, stroke); this.text(title, x + w / 2, y + h / 2 - (sub ? size * .42 : 0), size); if (sub) this.text(sub, x + w / 2, y + h / 2 + size * .72, 24, P.muted, { w: 500 }); },
  tag(s, x, y, fill, color = '#fff', size = 26, mono = true) { c.font = `700 ${size}px ${mono ? P.mono : P.sans}`; const w = c.measureText(s).width + size * 1.2; this.box(x - w / 2, y - size * .85, w, size * 1.7, fill, null, size * .5); this.text(s, x, y + 1, size, color, { w: 700, mono }); return w; },
  /* blob person: x, y is the middle of the feet */
  blob(x, y, h, color, mouth = 1) { const s = h / 220; c.save(); c.translate(x, y); c.scale(s, s); const p = new Path2D('M0 -220C56 -220 78 -176 78 -128V-22Q78 0 56 0H-56Q-78 0 -78 -22V-128C-78 -176 -56 -220 0 -220Z'); c.fillStyle = color; c.fill(p); c.strokeStyle = P.ink; c.lineWidth = Math.max(6, 3 / s); c.lineJoin = c.lineCap = 'round'; c.stroke(p); this.dot(-26, -138, 9, P.ink); this.dot(26, -138, 9, P.ink); c.beginPath(); c.moveTo(-15, -114); c.quadraticCurveTo(0, -114 + 18 * mouth, 15, -114); c.stroke(); c.restore(); },
});

/* ---------- message queue pictures: nodes, edges, and messages that follow the edges ---------- */
const curve = ([x0, y0, cx, cy, x1, y1]) => x1 === undefined ? [[x0, y0], [cx, cy]] : Array.from({ length: 21 }, (_, i) => { const u = i / 20, v = 1 - u; return [v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1]; });
const LEG = .55, REST = .22;                                // seconds on an edge, seconds inside a node
function mq(name, { nodes, edges, labels = [], msgs, wide = false, gap = .75 }) {   // msgs: [text, [route, route, …]], a route is a list of edge names
  demo(name, ({ ctx, P, W, H }) => {
    const g = pen(ctx, P), look = { P: [P.blueBg, P.blue], Q: [P.amberBg, P.amber], X: [P.roseBg, P.rose], C: [P.greenBg, P.green] }, E = Object.fromEntries(Object.entries(edges).map(([k, [p, a, b]]) => [k, { p: curve(p), a, b }]));
    const runs = msgs.flatMap(([s, routes], i) => routes.map(r => ({ s, r, t0: .4 + i * gap, end: .4 + i * gap + r.length * (LEG + REST) }))), dur = Math.max(...runs.map(r => r.end)) + .3;
    const token = (s, x, y) => { g.tag(s, x, y, P.violet, '#fff', 20); };
    return { dur, draw(t) {
      g.clear(W, H); const hot = {};
      if (t < dur - .05) runs.forEach(r => r.r.forEach((e, k) => { const a = r.t0 + k * (LEG + REST); if (t > a - REST && t < a) hot[E[e].a] = 1; if (t > a + LEG && t < a + LEG + REST) hot[E[e].b] = 1; }));
      for (const k in E) { const p = E[k].p, n = p.length, [x, y] = p[n - 1], a = Math.atan2(y - p[n - 2][1], x - p[n - 2][0]); g.line([...p.slice(0, -1), [x - 8 * Math.cos(a), y - 8 * Math.sin(a)]], P.muted, 4); g.head(x, y, a, P.muted, 16); }
      labels.forEach(([s, x, y]) => { ctx.font = `500 24px ${P.sans}`; const w = ctx.measureText(s).width + 12; g.box(x - w / 2, y - 17, w, 34, '#fff'); g.text(s, x, y + 1, 24, P.muted, { w: 500 }); });
      for (const k in nodes) { const [kind, s, x, y, w, h, get] = nodes[k], [bg, c] = look[kind], lw = hot[k] ? 7 : 3;
        if (kind === 'P' || kind === 'C') g.dot(x, y, w, bg, c, lw); else if (kind === 'X') { ctx.beginPath(); [[-46, 0], [-23, -40], [23, -40], [46, 0], [23, 40], [-23, 40]].forEach(([a, b], i) => i ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b)); ctx.closePath(); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); } else g.box(x - w / 2, y - h / 2, w, h, bg, c, 12, lw);
        g.text(s, x, y + 1, s.length > 5 ? 24 : 28, kind === 'Q' ? P.ink : c, { w: 700 });
        if (kind === 'C' && get !== 0) { const mine = runs.filter(r => E[r.r.at(-1)].b === k), n = mine.length; mine.forEach((r, i) => { if (t < r.end - REST) return; const u = seg(t, r.end - REST, r.end); g.fade(u, () => wide ? g.text(r.s, x, y + w + 18 + i * 23, 21, P.violet, { mono: true, w: 700 }) : (g.dot(x + (i - (n - 1) / 2) * 27, y + w + 19, 12.5, P.violet), g.text(r.s, x + (i - (n - 1) / 2) * 27, y + w + 20, 18, '#fff', { w: 700 }))); }); } }
      if (t < dur - .05) runs.forEach(r => r.r.forEach((e, k) => { const a = r.t0 + k * (LEG + REST), u = (t - a) / LEG; if (u > 0 && u < 1) { const [x, y] = along(E[e].p, u); token(Array.isArray(r.s) ? r.s[k < 2 ? 0 : 1] : r.s, x, wide && !k ? y - 58 : y); } }));
    } };
  });
}
demo('tasks', ({ ctx, W, H, P }) => {   // four remote calls: futures come back at once, results when each task is done
  const g = pen(ctx, P), n = [0, 1, 2, 3], f = x => x * x, rnd = dice(5), work = n.map(() => 1.1 + 1.5 * rnd()), S = n.map(i => .5 + .3 * i), end = n.map(i => S[i] + .45 + work[i]), all = Math.max(...end) + .3, X = i => 14 + i * 186;
  return { dur: all + 1, draw(t) {
    g.clear(W, H); g.box(14, 4, 728, 70, P.gray, P.line); g.text('f.remote(i)', 378, 40, 32, P.ink, { mono: true, w: 700 });
    n.forEach(i => { const x = X(i), busy = t > S[i] + .45 && t < end[i], done = t >= end[i]; g.arrow(x + 85, 80, x + 85, 126, P.muted, 4);
      g.box(x, 134, 170, 132, done ? P.greenBg : busy ? P.blueBg : '#fff', done ? P.green : busy ? P.blue : '#a9beb6', 16, busy ? 6 : 3); g.text(`f(${i})`, x + 85, 180, 32, P.ink, { mono: true, w: 700 });
      g.box(x + 22, 222, 126, 16, '#e6eeeb', null, 8); const u = clamp((t - S[i] - .45) / work[i]); if (u > .06) g.box(x + 22, 222, 126 * u, 16, done ? P.green : P.blue, null, 8);
      const k = seg(t, S[i], S[i] + .4); if (k > 0 && k < 1) g.tag(i, x + 85, mix(74, 180, k), P.violet);
      const fu = seg(t, S[i] + .1, S[i] + .35); g.fade(fu, () => { g.arrow(x + 85, 272, x + 85, 318, done ? P.green : '#a9beb6', 4); g.box(x + 10, 326, 150, 76, done ? P.greenBg : '#fff', done ? P.green : P.amber, 12, 3, done ? [] : [9, 8]); done ? g.text(f(i), x + 85, 365, 38, P.green, { w: 700 }) : g.text('future', x + 85, 365, 28, P.amber); }); });
    const u = seg(t, all, all + .5); g.fade(.35 + .65 * u, () => { g.box(14, 430, 728, 76, u > .5 ? P.blueBg : '#fff', P.blue); }); g.text(u > .5 ? `ray.get(futures)  [${n.map(f).join(', ')}]` : 'ray.get(futures)', 378, 469, 30, P.blue, { mono: true, w: 700 });
  } };
});
mq('hello', { nodes: { P: ['P', 'P', 50, 165, 42], Q: ['Q', 'Queue', 250, 165, 160, 84], C: ['C', 'C', 450, 165, 42] }, edges: { in: [[94, 165, 164, 165], 'P', 'Q'], out: [[332, 165, 402, 165], 'Q', 'C'] }, msgs: [1, 2, 3].map(s => [s, [['in', 'out']]]), gap: 1.1 });
mq('work', { nodes: { P: ['P', 'P', 50, 165, 42], Q: ['Q', 'Queue', 250, 165, 160, 84], C1: ['C', 'C1', 450, 75, 42], C2: ['C', 'C2', 450, 255, 42] }, edges: { in: [[94, 165, 164, 165], 'P', 'Q'], C1: [[332, 150, 380, 80, 402, 76], 'Q', 'C1'], C2: [[332, 180, 380, 250, 402, 254], 'Q', 'C2'] },
  msgs: [1, 2, 3, 4, 5, 6].map((s, i) => [s, [['in', ['C1', 'C2'][i % 2]]]]), gap: .7 });                    // round robin
mq('fanout', { nodes: { P: ['P', 'P', 44, 165, 38], X: ['X', 'X', 160, 165], Q1: ['Q', 'Q1', 316, 75, 104, 70], Q2: ['Q', 'Q2', 316, 255, 104, 70], C1: ['C', 'C1', 460, 75, 36], C2: ['C', 'C2', 460, 255, 36] },
  edges: { in: [[84, 165, 108, 165], 'P', 'X'], a: [[192, 134, 220, 80, 258, 76], 'X', 'Q1'], b: [[192, 196, 220, 250, 258, 254], 'X', 'Q2'], c: [[370, 75, 418, 75], 'Q1', 'C1'], d: [[370, 255, 418, 255], 'Q2', 'C2'] }, msgs: [1, 2, 3].map(s => [s, [['in', 'a', 'c'], ['in', 'b', 'd']]]), gap: 1.2 });   // the exchange copies to every queue
const BIND = [['a', 'Q1'], ['a', 'Q2'], ['b', 'Q2'], ['c', 'Q2']];
mq('routing', { nodes: { P: ['P', 'P', 44, 190, 38], X: ['X', 'X', 160, 190], Q1: ['Q', 'Q1', 345, 60, 90, 70], Q2: ['Q', 'Q2', 345, 250, 90, 90], C1: ['C', 'C1', 460, 60, 34], C2: ['C', 'C2', 460, 250, 34] },
  edges: { in: [[84, 190, 108, 190], 'P', 'X'], e0: [[180, 148, 210, 62, 294, 60], 'X', 'Q1'], e1: [[202, 176, 250, 170, 296, 218], 'X', 'Q2'], e2: [[206, 196, 250, 200, 294, 246], 'X', 'Q2'], e3: [[186, 230, 220, 310, 296, 278], 'X', 'Q2'], Q1: [[392, 60, 422, 60], 'Q1', 'C1'], Q2: [[392, 250, 422, 250], 'Q2', 'C2'] },
  labels: [['a', 222, 86], ['a', 250, 180], ['b', 246, 212], ['c', 232, 284]], msgs: ['a', 'b', 'c'].map(k => [k, BIND.map(([b, q], i) => b === k ? ['in', 'e' + i, q] : 0).filter(Boolean)]), gap: 1.2 });
const topic = (pat, key) => { const m = (p, k) => !p.length ? !k.length : p[0] === '#' ? m(p.slice(1), k) || (k.length > 0 && m(p, k.slice(1))) : k.length > 0 && (p[0] === '*' || p[0] === k[0]) && m(p.slice(1), k.slice(1)); return m(pat.split('.'), key.split('.')); };   // * one word, # zero or more words
const TOPIC = [['*.a.*', 'Q1'], ['*.*.b', 'Q2'], ['c.#', 'Q2']];
mq('topics', { wide: true, nodes: { P: ['P', 'P', 44, 175, 38], X: ['X', 'X', 160, 175], Q1: ['Q', 'Q1', 355, 75, 90, 70], Q2: ['Q', 'Q2', 355, 255, 90, 80], C1: ['C', 'C1', 460, 75, 34], C2: ['C', 'C2', 460, 255, 34] },
  edges: { in: [[84, 175, 108, 175], 'P', 'X'], e0: [[190, 138, 220, 78, 304, 75], 'X', 'Q1'], e1: [[206, 184, 260, 190, 304, 238], 'X', 'Q2'], e2: [[188, 214, 220, 290, 304, 274], 'X', 'Q2'], Q1: [[402, 75, 422, 75], 'Q1', 'C1'], Q2: [[402, 255, 422, 255], 'Q2', 'C2'] },
  labels: [['*.a.*', 238, 90], ['*.*.b', 252, 194], ['c.#', 234, 270]], msgs: ['x.a.y', 'x.a.b', 'c.x'].map(k => { const seen = {}; return [k, TOPIC.map(([p, q], i) => topic(p, k) && !seen[q] ? (seen[q] = 1, ['in', 'e' + i, q]) : 0).filter(Boolean)]; }), gap: 1.3 });
const fib = n => n < 2 ? n : fib(n - 1) + fib(n - 2);
mq('rpc', { nodes: { P: ['P', 'Client', 64, 175, 54], Q: ['Q', 'RPC', 225, 75, 110, 66], C: ['C', 'Server', 410, 75, 54, 0, 0], R: ['Q', 'Reply', 360, 275, 120, 66] }, edges: { a: [[88, 124, 110, 78, 164, 75], 'P', 'Q'], b: [[282, 75, 350, 75], 'Q', 'C'], c: [[410, 131, 408, 200, 384, 236], 'C', 'R'], d: [[298, 276, 130, 280, 86, 232], 'R', 'P'] },
  labels: [['request', 70, 60], ['reply', 186, 318]], msgs: [[['fib(4)', String(fib(4))], [['a', 'b', 'c', 'd']]]] });
demo('celery', ({ ctx, W, H, P }) => {   // four add() tasks, one queue, two workers: a free worker takes the oldest task
  const g = pen(ctx, P), T = [[4, 4], [2, 2], [8, 8], [4, 8]], rnd = dice(2), work = T.map(() => 1 + .9 * rnd()), free = [0, 0], J = T.map(([a, b], i) => { const send = .4 + .5 * i, inq = send + .6, w = free[0] <= free[1] ? 0 : 1, go = Math.max(inq + .3, free[w]), s = go + .55, e = s + work[i]; free[w] = e; return { a, b, send, inq, w, go, s, e, back: e + .55 }; }), dur = Math.max(...J.map(j => j.back)) + .5, WY = [75, 215];
  const chip = (j, x, y) => g.tag(`${j.a}+${j.b}`, x, y, P.amber, '#fff', 24);
  return { dur, draw(t) {
    g.clear(W, H); g.card(0, 70, 340, 150, 'Your program', 'add.delay(4, 4)', P.blueBg, P.blue); g.card(480, 70, 300, 150, 'Broker', 'keeps the queue', P.amberBg, P.amber); g.card(1360, 70, 336, 150, 'Backend', 'keeps the results', P.violetBg, P.violet);
    const E = { in: [[344, 145], [472, 145]], w: [curve([784, 130, 850, 80, 912, 76]), curve([784, 160, 850, 212, 912, 215])], b: [curve([1224, 76, 1290, 82, 1352, 128]), curve([1224, 215, 1290, 210, 1352, 164])] };
    [E.in, ...E.w, ...E.b].forEach(p => { const n = p.length, [x, y] = p[n - 1], a = Math.atan2(y - p[n - 2][1], x - p[n - 2][0]); g.line([...p.slice(0, -1), [x - 10 * Math.cos(a), y - 10 * Math.sin(a)]], P.muted, 5); g.head(x, y, a, P.muted, 18); });
    WY.forEach((y, w) => { const j = J.find(j => j.w === w && t >= j.s && t < j.e); g.box(920, y - 55, 300, 110, P.greenBg, P.green, 14, j ? 7 : 3); g.text('Worker', 1070, y - (j ? 18 : 0), 32); if (j) { g.text(`${j.a} + ${j.b}`, 990, y + 26, 26, P.amber, { mono: true, w: 700 }); g.box(1050, y + 18, 140, 16, '#fff', null, 8); g.box(1050, y + 18, Math.max(16, 140 * (t - j.s) / (j.e - j.s)), 16, P.green, null, 8); } });
    const wait = J.filter(j => t >= j.inq && t < j.go); wait.forEach((j, k) => chip(j, 730 - k * 96, 256));
    J.forEach((j, i) => { let u = (t - j.send) / .6; if (u > 0 && u < 1) chip(j, ...along(E.in, u)); u = (t - j.go) / .55; if (u > 0 && u < 1) chip(j, ...along(E.w[j.w], u)); u = (t - j.e) / .55; if (u > 0 && u < 1) g.tag(j.a + j.b, ...along(E.b[j.w], u), P.violet, '#fff', 26);
      if (t >= j.back) g.fade(seg(t, j.back, j.back + .3), () => g.tag(j.a + j.b, 1416 + i * 76, 256, P.violet, '#fff', 26)); });
  } };
});
demo('dag', ({ ctx, W, H, P }) => {   // one run of the DAG: a task starts when the task before it has succeeded
  const g = pen(ctx, P), T = [['print_date', 180, 300, .6, 2, 1], ['sleep', 960, 210, 2.5, 5.1, 1], ['templated', 960, 420, 2.5, 3.9, 0]];
  return { dur: 5.6, draw(t) {
    g.clear(W, H); g.box(2, 2, 1692, 612, '#fff', '#a9beb6', 18); g.text('DAG: tutorial', 30, 38, 30, P.ink, { align: 'left', w: 700 }); g.text('Run: 2023-09-19, 16:28:42 UTC', 1666, 38, 26, P.muted, { align: 'right', w: 500 }); g.line([[2, 72], [1694, 72]], '#cfe0d9', 3);
    ['Grid', 'Graph', 'Calendar', 'Task Duration', 'Task Tries', 'Gantt', 'Code'].forEach((s, i) => { g.box(30 + i * 236, 92, 220, 56, i === 1 ? P.greenBg : '#fff', i === 1 ? P.green : '#a9beb6', 28); g.text(s, 140 + i * 236, 121, 24); });
    [[614, 360, 780, 350, 952, 290], [614, 390, 780, 400, 952, 486]].forEach(p => { const c = curve(p), u = seg(t, 2, 2.5), [x, y] = c[20], a = Math.atan2(y - c[19][1], x - c[19][0]); g.line(c.slice(0, -1), '#a9beb6', 5); if (u > 0) g.line(c.slice(0, Math.max(2, Math.round(20 * u))), P.green, 5); g.head(x, y, a, u >= 1 ? P.green : '#a9beb6', 22); });
    T.forEach(([s, x, y, a, b, ok]) => { const run = t >= a && t < b, done = t >= b, c = done ? ok ? P.green : P.rose : run ? P.blue : '#a9beb6'; g.box(x, y, 430, 150, done ? ok ? P.greenBg : P.roseBg : run ? P.blueBg : '#fff', c, 16, run ? 7 : 4);
      g.text(s, x + 28, y + 40, 32, P.ink, { align: 'left', mono: true, w: 700 }); if (done) g.text(ok ? '✓ success' : '✕ failed', x + 28, y + 82, 26, c, { align: 'left', w: 700 }); if (run) { g.text('running', x + 28, y + 82, 26, c, { align: 'left', w: 700 }); g.box(x + 150, y + 74, 240, 16, '#fff', null, 8); g.box(x + 150, y + 74, Math.max(16, 240 * (t - a) / (b - a)), 16, c, null, 8); } g.text('BashOperator', x + 28, y + 118, 24, P.muted, { align: 'left', w: 500 }); });
  } };
});
demo('chunks', ({ ctx, W, H, P }) => {   // four threads work through the chunks; the time of a chunk grows with its size
  const g = pen(ctx, P), X = [[0, 160], [170, 50], [230, 60], [300, 90], [400, 90]], Y = [[10, 76], [96, 100], [206, 70], [286, 96]], free = [.8, .8, .8, .8], C = Y.flatMap(([y, h]) => X.map(([x, w]) => { const k = free.indexOf(Math.min(...free)), s = free[k], e = s + .25 + w * h / 16000; free[k] = e; return { x, y, w, h, s, e }; })), end = Math.max(...free), big = C[9];
  return { dur: end + .9, draw(t) {
    g.clear(W, H); C.forEach(c => { const busy = t > c.s && t < c.e, done = t >= c.e, y = c.y + 0; g.box(c.x + 2, y, c.w - 3, c.h, done ? P.amberBg : '#fff', done ? P.amber : busy ? P.green : '#a9beb6', 8, busy ? 5 : 3, done || busy ? [] : [7, 7]); if (busy) g.box(c.x + 2, y + c.h * (1 - (t - c.s) / (c.e - c.s)), c.w - 3, c.h * (t - c.s) / (c.e - c.s), '#cfe9df', null, 8); });
    g.fade(seg(t, end, end + .5), () => { g.box(big.x + 2, big.y, big.w - 3, big.h, '#cfe9df', P.green, 8, 4); for (const x of [18, 36, 54, 72]) g.line([[big.x + x, big.y + 2], [big.x + x, big.y + 98]], P.green, 1.5); for (const y of [20, 40, 60, 80]) g.line([[big.x + 3, big.y + y], [big.x + 87, big.y + y]], P.green, 1.5); });
    g.line([[504, 96], [518, 96], [518, 196], [504, 196]], P.muted, 4); g.text('NumPy', 532, 129, 28, P.green, { align: 'left', w: 700 }); g.text('array', 532, 163, 28, P.green, { align: 'left', w: 700 }); g.line([[640, 10], [656, 10], [656, 382], [640, 382]], P.muted, 4); g.text('Dask', 670, 181, 28, P.amber, { align: 'left', w: 700 }); g.text('array', 670, 215, 28, P.amber, { align: 'left', w: 700 });
    g.box(2, 408, 488, 16, '#e6eeeb', null, 8); const u = clamp((t - .8) / (end - .8)); if (u > .03) g.box(2, 408, 488 * u, 16, P.green, null, 8); g.text('.compute()', 532, 416, 26, t > .6 ? P.green : P.muted, { align: 'left', mono: true, w: 700 });
  } };
});
