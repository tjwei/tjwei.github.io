/* Animations of 拓撲、空間與計算. Everything that moves is computed here; the geometry comes from space.js.
   Drawings that appear both on slides and in animations (#turtle, #elephant, #land …) live once, in index.html. */
const INK = '#142b28', SOFT = '#dbe8e2', SKIN = '#f3dba8';
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const blend = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join(',')})`; };
const kit = c => ({
  text(s, x, y, size = 28, color = INK, align = 'left', weight = 500) { c.font = `${weight} ${size}px "Inter","Noto Sans TC",sans-serif`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); },
  line(pts, color = INK, w = 5, dash = [], close = false) { if (pts.length < 2) return; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
  area(pts, fill, stroke, w = 1.2) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } },
  dot(x, y, r, color, ring, lw = 4) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); if (ring) { c.strokeStyle = ring; c.lineWidth = lw; c.stroke(); } },
  oval(x, y, rx, ry, color, ring, lw = 5) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); if (color) { c.fillStyle = color; c.fill(); } if (ring) { c.strokeStyle = ring; c.lineWidth = lw; c.stroke(); } },
  box(x, y, w, h, r, fill, stroke, lw = 5) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } },
  arrow(x0, y0, x1, y1, color = INK, w = 6) { const a = Math.atan2(y1 - y0, x1 - x0), s = w * 2.8; this.line([[x0, y0], [x1 - s * Math.cos(a), y1 - s * Math.sin(a)]], color, w); this.area([[x1, y1], [x1 - s * 1.5 * Math.cos(a - .42), y1 - s * 1.5 * Math.sin(a - .42)], [x1 - s * 1.5 * Math.cos(a + .42), y1 - s * 1.5 * Math.sin(a + .42)]], color); },
});
/* draw one of the <symbol> pictures of index.html on a canvas: feet at (x, y), turned by rot */
const sprite = (c, id, x, y, s, { flip = false, rot = 0 } = {}) => {
  const g = document.getElementById(id); c.save(); c.translate(x, y); c.rotate(rot); c.scale(flip ? -s : s, s); c.lineJoin = c.lineCap = 'round';
  for (const e of g.querySelectorAll('path,circle,ellipse')) {
    const v = n => +e.getAttribute(n), get = n => e.getAttribute(n) ?? g.getAttribute(n); let p;
    if (e.tagName === 'path') p = new Path2D(e.getAttribute('d')); else { p = new Path2D(); e.tagName === 'circle' ? p.arc(v('cx'), v('cy'), v('r'), 0, 7) : p.ellipse(v('cx'), v('cy'), v('rx'), v('ry'), 0, 0, 7); }
    const f = get('fill'), k = get('stroke'); if (f && f !== 'none') { c.fillStyle = f; c.fill(p); } if (k && k !== 'none') { c.strokeStyle = k; c.lineWidth = +get('stroke-width'); c.stroke(p); }
  }
  c.restore();
};
const LIGHT = V.unit([-.45, -.7, .75]);
const shade = (n, base, dark) => blend(dark, base, clamp(.35 + .65 * Math.abs(V.dot(n, LIGHT))));
/* a patch of surface: P(u, v) for u, v in 0…1, as faces with a depth, ready to be sorted and painted */
const patch = (P, proj, nu, nv, base, dark, edge) => {
  const g = range(nu + 1, i => range(nv + 1, j => P(i / nu, j / nv))), out = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]], n = V.unit(V.cross(V.sub(q[2], q[0]), V.sub(q[3], q[1]))), s = q.map(proj); out.push({ d: (s[0][2] + s[1][2] + s[2][2] + s[3][2]) / 4, s, f: shade(n, base, dark), e: edge }); }
  return out;
};
const paint = (k, list) => { list.sort((a, b) => a.d - b.d); for (const o of list) o.go ? o.go() : k.area(o.s, o.f, o.e || o.f, o.e ? 1.6 : 1.2); };

/* ---------- 想像 : one surface dreams of being another ---------- */
demo('dream', ({ ctx: c, W, H }) => {
  const k = kit(c), shapes = [
    (u, v) => { const a = TAU * u, b = PI * (v - .5) * .999; return [1.15 * Math.cos(a) * Math.cos(b), 1.15 * Math.sin(a) * Math.cos(b), 1.15 * Math.sin(b)]; },
    (u, v) => { const a = TAU * u, b = TAU * v - PI; return [(1 + .46 * Math.cos(b)) * Math.cos(a), (1 + .46 * Math.cos(b)) * Math.sin(a), .46 * Math.sin(b)]; },
    (u, v) => { const x = 2.4 * (u - .5), y = 2.4 * (v - .5); return [x, y, .5 * (x * x - y * y)]; }];
  const cloud = () => { c.beginPath(); for (const [x, y, r] of [[250, 240, 130], [400, 165, 150], [590, 160, 145], [745, 250, 130], [640, 360, 140], [430, 375, 145], [280, 340, 120], [500, 260, 200]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } };
  return { dur: 13.5, loop: 1.5, draw(t) {
    c.clearRect(0, 0, W, H); cloud(); c.strokeStyle = INK; c.lineWidth = 14; c.stroke(); cloud(); c.fillStyle = '#f4effc'; c.fill();
    k.dot(230, 500, 34, '#f4effc', INK, 7); k.dot(160, 560, 20, '#f4effc', INK, 7); k.dot(112, 606, 11, '#f4effc', INK, 7);
    const x = t / 4.5, i = Math.floor(x) % 3, f = ease((x % 1 - .55) / .45), A = shapes[i], B = shapes[(i + 1) % 3];
    paint(k, patch((u, v) => mix3(A(u, v), B(u, v), f), cam({ cx: 500, cy: 268, s: 142, pitch: .5, yaw: .5 + t * .35 }), 34, 22, '#dccff2', '#8f74c8', '#6a45b0'));
  } };
});

/* ---------- 一路往下都是烏龜 : every turtle stands on a bigger one ---------- */
demo('turtles', ({ ctx: c, W, H }) => {
  const K = 1.42, y0 = 26, step = 186 * K / (K - 1), x0 = W / 2;
  return { dur: 16, loop: 2, draw(t) {
    c.clearRect(0, 0, W, H); const cam = mix(-.1, 7, ease(t / 16 * .5 + (t / 16) ** 1 * .5)), S = n => .86 * K ** (n - cam), last = Math.ceil(cam) + 4;
    for (let n = last; n >= 0; n--) sprite(c, 'turtle', x0 + (n % 2 ? 1 : -1) * 10 * S(n), y0 + step * S(n), S(n), { flip: n % 2 === 1 });
    const e = S(0), top = y0 + step * e - 186 * e; sprite(c, 'land', x0 - 20 * e, top - 252 * e, e * .92); sprite(c, 'elephant', x0, top, e);
  } };
});

/* ---------- 外面的外面 ---------- */
demo('outside', ({ ctx: c, W, H }) => {
  const k = kit(c), K = 1.75, tint = ['#eaf6f1', '#edf4fc', '#fff7e6', '#fdf0f1', '#f4effc'], edge = ['#087d66', '#1d5fae', '#a85a00', '#b3364a', '#6a45b0'];
  return { dur: 18, loop: 1.5, draw(t) {
    c.clearRect(0, 0, W, H); const z = 11 * ease(t / 18 * .4 + t / 18 * .6), S = n => 250 * K ** (n - z);
    const at = n => [W / 2 + 26 * Math.sin(n * 2.1) * K ** (n - z), H / 2 + 40 + 20 * Math.cos(n * 1.7) * K ** (n - z)];
    for (let n = 15; n >= 0; n--) { const r = S(n), [x, y] = at(n); if (r < 3 || r > 3000) continue; k.dot(x, y, r, tint[n % 5], edge[n % 5], clamp(r * .03, 2, 9)); if (n && r > 40 && r < 900) k.text('外面', x, y - r * .74, r * .17, edge[n % 5], 'center', 750); }
    const s = S(0) / 300, [x, y] = at(0); if (s > .01) sprite(c, 'land', x, y + 40 * s, s);
  } };
});

/* ---------- 有限但無邊界 : a walk round a ball ---------- */
demo('walker', ({ ctx: c, W, H }) => {
  const k = kit(c), R = 268, cx = W / 2, cy = H / 2 + 26, tilt = .75, P = a => [Math.cos(a), Math.sin(a) * Math.cos(tilt), Math.sin(a) * Math.sin(tilt)], a0 = 1.05;   // screen right, screen up, towards us
  const at = a => { const p = P(a); return [cx + R * p[0], cy - R * p[1], p[2]]; }, view = ([x, y, z]) => { const q = .45; return [cx + R * x, cy - R * (z * Math.cos(q) + y * Math.sin(q)), z * Math.sin(q) - y * Math.cos(q)]; };
  const arcs = []; for (let i = 0; i < 12; i++) arcs.push(range(41, j => { const b = PI * (j / 40 - .5), a = TAU * i / 12; return [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]; })); for (let i = 1; i < 6; i++) arcs.push(range(61, j => { const b = PI * (i / 6 - .5), a = TAU * j / 60; return [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]; }));
  return { dur: 13, loop: 2, draw(t) {
    c.clearRect(0, 0, W, H); const laps = 2 * clamp(t / 12.6), a = a0 - TAU * laps, trail = range(Math.ceil(Math.min(laps, 1) * 120) + 1, i => a0 - TAU * Math.min(i / 120, laps));
    const walker = () => { const p = P(a), len = Math.hypot(p[0], p[1]); sprite(c, 'turtle', cx + R * p[0] * 1.0, cy - R * p[1] * 1.0, .42 * mix(.86, 1.12, (p[2] + 1) / 2), { rot: Math.atan2(p[0] / len, p[1] / len) }); };
    const flag = () => { const [x, y] = at(a0), p = P(a0); k.line([[x, y], [x + 84 * p[0], y - 84 * p[1]]], INK, 6); const q = [x + 84 * p[0], y - 84 * p[1]]; k.area([q, [q[0] - 62, q[1] + 4], [q[0] + 14 - 0 * p[0], q[1] + 40]], '#e2657a', INK, 5); };
    if (P(a)[2] < 0) walker(); flag();
    const g = c.createRadialGradient(cx - 90, cy - 100, 30, cx, cy, R); g.addColorStop(0, '#f4fbf8'); g.addColorStop(1, '#c9e6db'); k.dot(cx, cy, R, g, INK, 7);
    for (const l of arcs) { let seg = []; for (const p of l.map(view)) { if (p[2] > 0) seg.push(p); else { k.line(seg, '#8fc6b4', 2.5); seg = []; } } k.line(seg, '#8fc6b4', 2.5); }
    for (const q of trail) { const p = at(q); if (p[2] > 0) k.dot(p[0], p[1], 5.5, '#a85a00'); }
    if (P(a)[2] >= 0) walker();
    k.text(`走了 ${laps.toFixed(1)} 圈，碰到的邊邊：0 個`, cx, H - 14, 34, INK, 'center', 700);
  } };
});

/* ---------- 遊戲世界 : a square whose opposite sides are glued ---------- */
const TOR = { r: .44, R: 1.05 };
const rolled = (u, v, a, b) => {                              // a rolls the square into a pipe, b bends the pipe into a ring
  const { r, R } = TOR, A = TAU * a * (v - .5), y = a > 1e-3 ? r / a * Math.sin(A) : TAU * r * (v - .5), z = a > 1e-3 ? r / a * (1 - Math.cos(A)) - r * a : 0;
  if (b < 1e-3) return [TAU * R * (u - .5) * .62, y, z]; const L = mix(.62, 1, b), B = TAU * b * (u - .5), q = R * L / b; return [(q - y) * Math.sin(B), q - (q - y) * Math.cos(B) - R * b, z];
};
demo('game', ({ ctx: c, W, H }) => {
  const k = kit(c), S = 520, X = 40, Y = 60, start = [.4, .1], lap = [3, 2], proj = cam({ cx: 1130, cy: 330, s: 215, pitch: .82, yaw: .25 });
  const pos = f => [start[0] + lap[0] * f, start[1] + lap[1] * f], w = x => x - Math.floor(x);
  const ship = (x, y, s, ang) => { c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); k.area([[-34, 0], [-52, -12], [-46, 0], [-52, 12]], '#f0a53a', INK, 4); k.area([[-30, -10], [-44, -28], [-10, -16]], '#1d5fae', INK, 4); k.area([[-30, 10], [-44, 28], [-10, 16]], '#1d5fae', INK, 4); c.beginPath(); c.moveTo(42, 0); c.quadraticCurveTo(14, -24, -34, -15); c.lineTo(-34, 15); c.quadraticCurveTo(14, 24, 42, 0); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); k.dot(6, 0, 7, '#c6dcf3', INK, 3); c.restore(); };
  const r = rand(5), stars = range(34, () => [r(), r(), 2 + 3 * r()]);
  return { dur: 16, loop: 2, draw(t) {
    c.clearRect(0, 0, W, H); const a = ease((t - .6) / 1.6), b = ease((t - 2.2) / 2), f = clamp((t - 4.4) / 11.2), ang = Math.atan2(-lap[1], lap[0]);
    k.box(X, Y, S, S, 6, '#f4f8fd'); c.save(); c.beginPath(); c.rect(X, Y, S, S); c.clip(); for (const [x, y, q] of stars) k.dot(X + x * S, Y + y * S, q, '#a9c8e8');
    for (let i = 0; i < 240 * f; i++) { const p = pos(i / 240); k.dot(X + w(p[0]) * S, Y + S - w(p[1]) * S, 4.5, '#e2657a'); }
    const p = pos(f); for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) ship(X + (w(p[0]) + i) * S, Y + S - (w(p[1]) + j) * S, 1, ang); c.restore();
    for (const x of [X, X + S]) { k.line([[x, Y], [x, Y + S]], '#087d66', 9); k.area([[x, Y + S / 2 - 24], [x - 18, Y + S / 2 + 12], [x + 18, Y + S / 2 + 12]], '#087d66'); }
    for (const y of [Y, Y + S]) { k.line([[X, y], [X + S, y]], '#a85a00', 9); k.area([[X + S / 2 + 24, y], [X + S / 2 - 12, y - 18], [X + S / 2 - 12, y + 18]], '#a85a00'); }
    const list = patch((u, v) => rolled(u, v, a, b), proj, 44, 22, '#edf4fc', '#a9c8e8', '#c6dcf3');
    const thick = (pts, col, wd) => { for (let i = 0; i + 1 < pts.length; i++) { const q = [proj(pts[i]), proj(pts[i + 1])]; list.push({ d: (q[0][2] + q[1][2]) / 2 + .07, go: () => k.line(q, col, wd) }); } };
    for (const u of [0, 1]) thick(range(31, i => rolled(u, i / 30, a, b)), '#087d66', 8); for (const v of [0, 1]) thick(range(61, i => rolled(i / 60, v, a, b)), '#a85a00', 8);
    const out = (u, v, e) => { const q = rolled(w(u), w(v), a, b), e1 = V.sub(rolled(w(u) + .004, w(v), a, b), q), e2 = V.sub(rolled(w(u), w(v) + .004, a, b), q), n = V.unit(V.cross(e1, e2)); return V.add(q, V.mul(n, -e)); };
    for (let i = 0; i < 300 * f; i++) { const p = pos(i / 300), q = proj(out(p[0], p[1], .02)); list.push({ d: q[2] + .03, go: () => k.dot(q[0], q[1], 4.5, '#e2657a') }); }
    const q0 = proj(out(p[0], p[1], .06)), q1 = proj(out(p[0] + lap[0] * .003, p[1] + lap[1] * .003, .06)); list.push({ d: q0[2] + .12, go: () => ship(q0[0], q0[1], .8, Math.atan2(q1[1] - q0[1], q1[0] - q0[0])) });
    paint(k, list); k.arrow(610, 320, 700, 320, '#56716a', 8);
  } };
});

/* ---------- 三角形的內角和 : ball, saddle, plane ---------- */
const slerp = (a, b, t) => { const w = Math.acos(clamp(V.dot(a, b), -1, 1)); return V.add(V.mul(a, Math.sin((1 - t) * w) / Math.sin(w)), V.mul(b, Math.sin(t * w) / Math.sin(w))); };
const angleAt = (p, q, r) => Math.acos(clamp(V.dot(V.unit(V.sub(q, p)), V.unit(V.sub(r, p))), -1, 1)) * 180 / PI;
/* the shortest path on z = F(x, y): start with a straight guess and let it pull itself tight */
const shortest = (F, a, b, n = 24) => { const p = range(n + 1, i => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]), at = q => [q[0], q[1], F(...q)], E = i => { let e = 0; for (const j of [i, i + 1]) { const d = V.sub(at(p[j]), at(p[j - 1])); e += V.dot(d, d); } return e; };
  for (let m = 0; m < 500; m++) for (let i = 1; i < n; i++) for (const x of [0, 1]) { const h = 1e-3, v = p[i][x]; p[i][x] = v + h; const u = E(i); p[i][x] = v - h; const d = E(i); p[i][x] = v; const o = E(i), g = (u - d) / (2 * h), s = (u + d - 2 * o) / (h * h); p[i][x] = v - g / s; } return p.map(at); };
demo('triangles', ({ ctx: c, W, H }) => {
  const k = kit(c), sat = (x, y) => .42 * (y * y - x * x), ll = (a, b) => [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)], n = 40;
  const sides = f => T => T.map((p, i) => f(p, T[(i + 1) % 3])), sum = L => L.reduce((s, l, i) => { const m = L[(i + 2) % 3]; return s + angleAt(l[0], l[1], m[m.length - 2]); }, 0);
  const things = [
    { x: 260, name: 'Ω₀ > 1', col: '#1d5fae', proj: cam({ cx: 260, cy: 250, s: 200, pitch: .35, yaw: 0 }), tri: sides((a, b) => range(n + 1, i => slerp(a, b, i / n)))([ll(-1.5, 1.25), ll(-2.45, -.35), ll(-.65, -.35)]), face: pr => patch((u, v) => ll(TAU * u, PI * (v - .5)), pr, 36, 18, '#edf4fc', '#7fa9d6', '#a9c8e8') },
    { x: 780, name: 'Ω₀ < 1', col: '#6a45b0', proj: cam({ cx: 780, cy: 255, s: 158, pitch: .62, yaw: .5 }), tri: sides((a, b) => shortest(sat, a, b))([[-.85, -.75], [.9, -.6], [.1, 1.0]]), face: pr => patch((u, v) => { const x = 2.4 * (u - .5), y = 2.4 * (v - .5); return [x, y, sat(x, y)]; }, pr, 22, 22, '#f4effc', '#a98fd8', '#cdb9ec') },
    { x: 1300, name: 'Ω₀ = 1', col: '#087d66', proj: cam({ cx: 1300, cy: 255, s: 158, pitch: .62, yaw: .5 }), tri: sides((a, b) => range(n + 1, i => mix3(a, b, i / n)))([[-.85, -.75, 0], [.9, -.6, 0], [.1, 1.0, 0]]), face: pr => patch((u, v) => [2.4 * (u - .5), 2.4 * (v - .5), 0], pr, 22, 22, '#eaf6f1', '#8fc6b4', '#bfe0d3') }];
  things.forEach(o => { o.sum = sum(o.tri); });
  return { dur: 5.5, draw(t) { c.clearRect(0, 0, W, H);
    things.forEach((o, i) => { paint(k, o.face(o.proj).filter(q => i || q.d > -.05)); const f = clamp((t - .4 - i * 1.5) / 1.4), m = f * 3;
      o.tri.forEach((l, j) => { const e = clamp(m - j), pts = l.slice(0, Math.ceil(e * (l.length - 1)) + 1).map(o.proj); if (e > 0) k.line(pts, '#d43d57', 9); }); o.tri.forEach((l, j) => { if (m >= j && f > 0) { const p = o.proj(l[0]); k.dot(p[0], p[1], 10, '#fff', '#d43d57', 6); } });
      k.text(o.name, o.x, 505, 34, o.col, 'center', 700); const g = clamp((t - 1.8 - i * 1.5) / .3); if (g > 0) { c.globalAlpha = g; k.text(`三個角加起來 ${Math.round(o.sum)}°`, o.x, 562, 40, INK, 'center', 750); c.globalAlpha = 1; } });
  } };
});

/* ---------- 住在球面上的螞蟻 : three right angles ---------- */
demo('ant', ({ ctx: c, W, H }) => {
  const k = kit(c), R = 300, proj = cam({ cx: W / 2, cy: H / 2 + 6, s: R, pitch: .55, yaw: PI / 4 + PI }), o = [0, 0, 1], a = [1, 0, 0], b = [0, 1, 0], path = [[o, a], [a, b], [b, o]], q = .13;
  const cornerMark = (p, u, v) => k.line([slerp(p, u, q), V.unit(V.add(slerp(p, u, q), V.sub(slerp(p, v, q), p))), slerp(p, v, q)].map(proj), INK, 6);
  const ant = (p, u) => { const [x, y] = proj(p), [x1, y1] = proj(V.unit(V.add(p, V.mul(u, .05)))), g = Math.atan2(y1 - y, x1 - x); c.save(); c.translate(x, y); c.rotate(g); for (const i of [-16, 0, 16]) for (const s of [-1, 1]) k.line([[i * .5, 0], [i, s * 22], [i + 6, s * 32]], INK, 5); k.oval(-26, 0, 20, 15, INK); k.oval(0, 0, 11, 9, INK); k.oval(22, 0, 14, 12, INK); k.line([[30, -6], [44, -18]], INK, 4); k.line([[30, 6], [44, 18]], INK, 4); k.dot(26, -5, 3, '#fff'); k.dot(26, 5, 3, '#fff'); c.restore(); };
  return { dur: 10, draw(t) {
    c.clearRect(0, 0, W, H); paint(k, patch((u, v) => { const x = TAU * u, y = PI * (v - .5); return [Math.cos(x) * Math.cos(y), Math.sin(x) * Math.cos(y), Math.sin(y)]; }, proj, 36, 18, '#f6fbf9', '#a9d3c4', '#cfe6dd').filter(f => f.d > -.05)); k.dot(W / 2, H / 2 + 6, R, '#0000', INK, 6);
    const f = clamp((t - .5) / 8.4) * 3; path.forEach(([p, r], i) => { const e = clamp(f - i); if (e > 0) k.line(range(Math.ceil(e * 40) + 1, j => proj(slerp(p, r, Math.min(e, j / 40)))), '#d43d57', 10); });
    if (f > 1) cornerMark(a, o, b); if (f > 2) cornerMark(b, a, o); if (f >= 2.99) cornerMark(o, a, b);
    const i = Math.min(2, Math.floor(f)), e = clamp(f - i, 0, .999), p = slerp(...path[i], e), p2 = slerp(...path[i], e + .001); if (f < 3) ant(p, V.unit(V.sub(p2, p))); else ant(o, V.unit([-1, .0, 0]));
    const deg = 90 * (f >= 2.99 ? 3 : Math.floor(f)); k.text(`內角：${deg ? range(deg / 90, () => '90°').join(' + ') : '…'}${deg === 270 ? ' = 270°' : ''}`, W / 2, H - 8, 40, INK, 'center', 750);
  } };
});

/* ---------- 披薩 : a flat slice can bend one way only ---------- */
demo('pizza', ({ ctx: c, W, H }) => {
  const k = kit(c), L = 2.7, w = .95, r = rand(11), tops = [[.55, -.42, .2], [.62, .38, .21], [1.15, 0, .2], [1.72, -.12, .15], [1.02, -.5, .1], [1.5, .3, .13], [2.1, .05, .09]];
  const bend = (x, y, kx, ky) => kx > 1e-3 ? [Math.sin(kx * x) / kx, y, -(1 - Math.cos(kx * x)) / kx] : ky > 1e-3 ? [x, Math.sin(ky * y) / ky, (1 - Math.cos(ky * y)) / ky] : [x, y, 0];
  const slice = (cx, kx, ky) => {
    const proj = cam({ cx, cy: 190, s: 178, pitch: .5, yaw: -.36 }), P = (x, y) => bend(x, y, kx, ky), list = patch((u, v) => { const x = L * u; return P(x, w * (1 - u) * (2 * v - 1)); }, proj, 26, 14, '#ffe9a8', '#e0a63a');
    for (const [x, y, q] of tops) list.push({ d: proj(P(x, y))[2] + .3, go: () => { const s = range(22, i => proj(P(x + q * Math.cos(TAU * i / 22), y + q * Math.sin(TAU * i / 22)))); k.area(s, '#e2657a', '#b3364a', 4); } });
    paint(k, list); const rim = range(27, i => proj(P(L * i / 26, w * (1 - i / 26)))), rim2 = range(27, i => proj(P(L * i / 26, -w * (1 - i / 26)))); k.line(rim, INK, 5); k.line(rim2, INK, 5);
    const crust = range(21, i => proj(P(0, w * (i / 10 - 1)))); k.line(crust, INK, 56); k.line(crust, '#e8b04a', 45); k.line(crust.map(p => [p[0] - 6, p[1] - 9]), '#f7d98c', 10);
    k.line(range(27, i => proj(P(L * i / 26, 0))), '#1d5fae', 7, [2, 16]);
  };
  return { dur: 5.5, draw(t) { c.clearRect(0, 0, W, H); const d = ease((t - .6) / 1.4), wob = d >= 1 ? .06 * Math.sin((t - 2) * 7) * Math.exp(-(t - 2) * 1.6) : 0, fold = ease((t - 2.6) / 1.4);
    slice(250, .66 * d + wob, 0); slice(1010, 0, 1.55 * fold);
    k.text('平平地拿：尖端垂下去', 420, H - 14, 36, '#b3364a', 'center', 700); k.text('捏成 U 形：尖端挺住了', 1190, H - 16, 36, '#087d66', 'center', 700);
  } };
});

/* ---------- 馬克杯變甜甜圈 ---------- */
demo('mug', ({ ctx: c, W, H }) => {
  const k = kit(c), cache = new Map(), solid = s => { const key = Math.round(s * 90); if (!cache.has(key)) { const m = skin(mug(key / 90)); m.holes = holes(m); cache.set(key, m); } return cache.get(key); };
  return { dur: 11, loop: 1, draw(t) { c.clearRect(0, 0, W, H);
    const s = t < 5 ? ease((t - .8) / 3.8) : t < 6.2 ? 1 : 1 - ease((t - 6.2) / 3.8), m = solid(s), pr = cam({ cx: W / 2, cy: H / 2 - 24, s: 225, pitch: .5, yaw: -.35 + .5 * s }), p = m.pts.map(pr), list = [];
    for (const f of m.faces) { const a = m.pts[f[0]], b = m.pts[f[1]], d = m.pts[f[2]], e = m.pts[f[3]], n = V.unit(V.cross(V.sub(d, a), V.sub(e, b))), q = f.map(i => p[i]), turn = (q[2][0] - q[0][0]) * (q[3][1] - q[1][1]) - (q[2][1] - q[0][1]) * (q[3][0] - q[1][0]); if (turn > 0) continue; list.push({ d: (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4, s: q, f: blend('#1f7d69', '#d8f3ea', clamp(.5 + .5 * V.dot(n, LIGHT))) }); }
    k.oval(W / 2, H - 92, 250, 26, '#eef4f1'); paint(k, list);
    k.text(`洞：${m.holes} 個`, W / 2, H - 10, 44, INK, 'center', 750);
  } };
});

/* ---------- 變 vs 不變 : a rope with fixed ends ---------- */
demo('rope', ({ ctx: c, W, H }) => {
  const k = kit(c), A = [110, 170], B = [790, 330], bez = (p, q) => range(61, i => { const t = i / 60, s = 1 - t; return [0, 1].map(m => s ** 3 * A[m] + 3 * s * s * t * p[m] + 3 * s * t * t * q[m] + t ** 3 * B[m]); });
  const P = [[[430, 140], [760, 130]], [[380, 420], [560, -40]], [[60, 640], [260, 660]]], old = bez(...P[0]), aim = bez(...P[2]), len = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0), l0 = len(old);
  return { dur: 8, loop: 1.5, draw(t) { c.clearRect(0, 0, W, H); c.save(); c.translate(200, 0); const g = t < 4 ? ease((t - .5) / 3) * 2 : 2 - ease((t - 4.6) / 3) * 2, i = g < 1 ? 0 : 1, f = g - i, now = bez(mix3([...P[i][0], 0], [...P[i + 1][0], 0], f), mix3([...P[i][1], 0], [...P[i + 1][1], 0], f));
    k.line(old, '#a9bdb6', 5, [4, 14]); k.line(aim, '#a9bdb6', 5, [4, 14]); k.line(now, INK, 22); k.line(now, '#e8b04a', 12); for (const p of [A, B]) k.dot(p[0], p[1], 22, '#b3364a', INK, 6);
    k.text(`長度 ${(len(now) / l0).toFixed(2)} 倍`, 560, 520, 38, '#a85a00', 'left', 700); k.text('兩端沒動，繩子沒斷', 560, 576, 38, '#087d66', 'left', 700); c.restore(); } };
});

/* ---------- 莫比烏斯帶 : a flag-carrying ant goes round ---------- */
demo('mobius', ({ ctx: c, W, H }) => {
  const k = kit(c), band = (twist, cx) => {
    const pr = cam({ cx, cy: 270, s: 190, pitch: .55, yaw: .3 }), n = (a, h) => twist ? h : 0;
    const P = (a, v) => { const h = twist ? a / 2 : 0, q = 1.25 + v * Math.sin(h); return [q * Math.cos(a), q * Math.sin(a), v * Math.cos(h)]; }, N = a => { const h = twist ? a / 2 : 0; return [Math.cos(h) * Math.cos(a), Math.cos(h) * Math.sin(a), -Math.sin(h)]; };
    const A0 = -1.45;                                    // the flag starts at the front, pointing up along the band
    const side = a => { const e = 1e-3, p = P(a, 0), q = P(a, e); return V.unit(V.sub(q, p)); };
    return (laps, list) => {
      const f = patch((u, v) => P(A0 + TAU * u, (v - .5) * .84), pr, 64, 6, twist ? '#ece4fa' : '#e3eefb', twist ? '#a98fd8' : '#7fa9d6', twist ? '#c3acea' : '#a9c8e8'); list.push(...f);
      for (const v of [-.42, .42]) for (let i = 0; i < 64; i++) { const q = [P(A0 + TAU * i / 64, v), P(A0 + TAU * (i + 1) / 64, v)].map(pr); list.push({ d: (q[0][2] + q[1][2]) / 2 + .02, go: () => k.line(q, INK, 6) }); }
      for (let i = 0; i < 90 * Math.min(1, laps); i++) { const q = pr(P(A0 + TAU * i / 90, 0)); list.push({ d: q[2] + .05, go: () => k.dot(q[0], q[1], 4, '#a85a00') }); }
      const walker = (a, ghost) => { const p = P(a, 0), s = side(a), out = V.mul(N(a), (V.dot(N(a), [0, -1, .6]) > 0 ? 1 : -1) * .05), b = V.add(p, out), tp = V.add(b, V.mul(s, .72)), [x, y, d] = pr(b), [X, Y] = pr(tp), g = Math.atan2(Y - y, X - x);
        list.push({ d: d + .35, go: () => { c.globalAlpha = ghost ? .35 : 1; k.line([[x, y], [X, Y]], INK, 7); const q = [X - 48 * Math.cos(g), Y - 48 * Math.sin(g)], w = [X - 24 * Math.cos(g) + 58 * Math.sin(g), Y - 24 * Math.sin(g) - 58 * Math.cos(g)]; k.area([[X, Y], w, q], '#e2657a', INK, 5); k.dot(x, y, 17, ghost ? '#fff' : '#e8b04a', INK, 6); c.globalAlpha = 1; } }); };
      walker(A0, true); if (twist && laps > 1.04) walker(A0 + TAU, true); walker(A0 + TAU * laps, false);
    };
  };
  const plain = band(false, 390), moeb = band(true, 1130);
  return { dur: 11, draw(t) { c.clearRect(0, 0, W, H); const l1 = ease((t - .6) / 4.6), l2 = ease((t - 5.8) / 4.6), laps = l1 + (t > 5.8 ? l2 : 0);
    for (const b of [plain, moeb]) { const list = []; b(laps, list); paint(k, list); }
    const say = laps < .02 ? ['出發', '出發'] : laps < .98 ? ['還在走……', '還在走……'] : laps < 1.02 ? ['走完 1 圈：旗子跟出發時一樣', '走完 1 圈：旗子上下顛倒了！'] : laps < 1.98 ? ['第 2 圈……', '第 2 圈……'] : ['走 1 圈就回到原樣', '1 圈：上下顛倒，2 圈才回到原樣'];
    k.text(say[0], 390, 560, 36, '#1d5fae', 'center', 700); k.text(say[1], 1130, 560, 36, '#6a45b0', 'center', 700); } };
});

/* ---------- 橡皮圈縮得掉嗎 : ball and doughnut ---------- */
demo('loops', ({ ctx: c, W, H }) => {
  const k = kit(c), r = .46, Rr = 1.02, ps = cam({ cx: 390, cy: 265, s: 235, pitch: .3 }), pt = cam({ cx: 1130, cy: 265, s: 215, pitch: .85, yaw: .2 }), ax = V.unit([.25, -.75, .5]), e1 = V.unit(V.cross(ax, [0, 0, 1])), e2 = V.cross(ax, e1);
  const ball = patch((u, v) => { const a = TAU * u, b = PI * (v - .5); return [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]; }, ps, 36, 18, '#eaf6f1', '#8fc6b4', '#bfe0d3').filter(f => f.d > -.05), T = (a, b, q = r) => [(Rr + q * Math.cos(b)) * Math.cos(a), (Rr + q * Math.cos(b)) * Math.sin(a), q * Math.sin(b)], ring = patch((u, v) => T(TAU * u, TAU * v), pt, 48, 24, '#edf4fc', '#7fa9d6', '#a9c8e8');
  return { dur: 8, draw(t) { c.clearRect(0, 0, W, H); const s = ease((t - .8) / 4.4), w = mix(1.25, .03, s); paint(k, ball.slice()); k.dot(390, 265, 235, '#0000', INK, 6);
    const l = range(81, i => { const a = TAU * i / 80; return V.add(V.mul(ax, Math.cos(w)), V.mul(V.add(V.mul(e1, Math.cos(a)), V.mul(e2, Math.sin(a))), Math.sin(w))); }).map(ps); for (let i = 0; i < 80; i++) if (l[i][2] > -.02) k.line([l[i], l[i + 1]], '#d43d57', 11);
    const a0 = -1.25 + .45 * Math.sin(clamp(t / 7.4) * TAU * 1.5), wave = .34 * (1 - ease((t - 5.2) / 1.6)), list = ring.slice(), q = range(81, i => { const b = TAU * i / 80; return pt(T(a0 + wave * Math.sin(2 * b + t), b, r + .025)); }); for (let i = 0; i < 80; i++) list.push({ d: (q[i][2] + q[i + 1][2]) / 2 + .02, go: () => k.line([q[i], q[i + 1]], '#d43d57', 11) }); paint(k, list);
    k.text(`橡皮圈長度 ${(TAU * Math.sin(w)).toFixed(1)}：${s > .99 ? '縮成一個點' : '縮、縮、縮…'}`, 390, 566, 36, '#087d66', 'center', 700);
    let len = 0; for (let i = 0; i < 80; i++) { const b = TAU * i / 80, b2 = TAU * (i + 1) / 80; len += V.len(V.sub(T(a0 + wave * Math.sin(2 * b + t), b), T(a0 + wave * Math.sin(2 * b2 + t), b2))); }
    k.text(`橡皮圈長度 ${len.toFixed(1)}：${t > 6.7 ? '套在管子上，縮不掉' : '縮、縮、縮…'}`, 1130, 566, 36, '#1d5fae', 'center', 700); } };
});

/* ---------- 黏土小怪 and the ring trick ---------- */
const ROSE = ['#ef8fa0', '#f9cbd3'], BLUE = ['#74a9e0', '#c6dcf3'], GOLD = ['#f0b341', '#ffe3a3'], DARK = ['#2f4d47', '#7d9a92'];
/* tubes: [{ pts, r, col }]; short pieces are painted from far to near, so the overlaps are the true ones */
const clay = (c, pr, S, tubes, { face = true, happy = 0, body = '#fff1cc', deep = '#f3dba8', extra } = {}) => {
  const k = kit(c), o = pr([0, 0, -BODY.H]), pitch = Math.asin(clamp(pr([0, 0, 1])[2] - pr([0, 0, 0])[2], -1, 1)), ry = Math.hypot(BODY.H * Math.cos(pitch), BODY.Y * Math.sin(pitch)), lw = Math.max(3, S * .05);
  for (const s of [-1, 1]) k.oval(o[0] + s * .85 * S, o[1] + ry * .93 * S, .5 * S, .25 * S, deep, INK, lw);
  k.oval(o[0], o[1], BODY.X * S, ry * S, body, INK, lw);
  if (face) { const y = o[1] + .38 * ry * S; for (const s of [-1, 1]) { k.dot(o[0] + s * .62 * S, y, .11 * S, INK); k.oval(o[0] + s * 1.05 * S, y + .26 * S, .17 * S, .1 * S, '#f9cbd3'); } c.beginPath(); happy ? c.arc(o[0], y + .1 * S, .34 * S, .15 * PI, .85 * PI) : c.arc(o[0], y + .32 * S, .2 * S, 1.15 * PI, 1.85 * PI); c.strokeStyle = INK; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }
  const bits = [];
  for (const { pts, r, col, closed } of tubes) { const p = pts.map(pr), n = p.length, m = closed ? n : n - 1; if (!closed) for (const e of [p[0], p[n - 1]]) k.oval(e[0], e[1], r * 1.5 * S, r * .85 * S, col[0], INK, lw * .8);
    const w = 2 * r * S, piece = (a, b, wide, color, off) => () => { c.beginPath(); c.moveTo(a[0] + off, a[1] + off); c.lineTo(b[0] + off, b[1] + off); c.lineWidth = wide; c.strokeStyle = color; c.lineCap = 'round'; c.stroke(); };
    /* the edge lies a little behind the colour and the highlight a little in front, so a tube only gets an edge against things that are really further away */
    for (let i = 0; i < m; i++) { const a = p[i], b = p[(i + 1) % n], d = (a[2] + b[2]) / 2; bits.push({ d: d - Math.max(1.8 * r, .13), go: piece(a, b, w + 2 * lw, INK, 0) }, { d, go: piece(a, b, w, col[0], 0) }); if (w > 9) bits.push({ d: d + .9 * r, go: piece(a, b, w * .26, col[1], -w * .17) }); } }
  if (extra) bits.push(extra);
  bits.sort((a, b) => a.d - b.d).forEach(q => q.go());
};
const arms = h => [{ pts: h.A, r: .14, col: ROSE }, { pts: h.B, r: .14, col: BLUE }];
const stageOf = (t, plan) => { let s = 0; for (const [a, b, u, v] of plan) if (t >= a) s = mix(u, v, clamp((t - a) / (b - a))); return s; };
/* the stages at the left, the current one in full colour */
const stages = (k, say, i) => say.forEach((w, j) => { const on = j === i, y = 376 + (j - (say.length - 1) / 2) * 84; k.dot(44, y - 13, 24, on ? '#087d66' : j < i ? '#eaf6f1' : '#fff', on || j < i ? '#087d66' : '#c6d3ce', 4); k.text(String(j + 1), 44, y - 3, 27, on ? '#fff' : j < i ? '#087d66' : '#87a199', 'center', 750); k.text(w, 86, y, 37, on || j < i ? INK : '#87a199', 'left', on ? 800 : 500); });
demo('linked', ({ ctx: c, W, H }) => { const k = kit(c); return { dur: .01, draw() { c.clearRect(0, 0, W, H);
  clay(c, cam({ cx: 350, cy: 345, s: 92, pitch: .42 }), 92, arms(hands(0))); clay(c, cam({ cx: 1180, cy: 345, s: 92, pitch: .42 }), 92, arms(hands(5)), { happy: 1 });
  k.arrow(690, 330, 830, 330, '#56716a', 12); k.text('？', 760, 290, 74, '#a85a00', 'center', 800); } }; });
demo('unlink', ({ ctx: c, W, H }) => { const k = kit(c), S = 112, pr = cam({ cx: 1060, cy: 385, s: S, pitch: .5 }), plan = [[.8, 2.4, 0, 1], [2.6, 4.4, 1, 2], [4.9, 8.9, 2, 3], [9.2, 10.4, 3, 4], [10.4, 12, 4, 5]], say = ['兩隻手勾在一起', '手臂縮進身體', '圈圈打開，變成兩隻腳', '裡面兩隻腳互相繞一圈', '腳再合起來', '分開了！'];
  return { dur: 12.6, draw(t) { c.clearRect(0, 0, W, H); const s = stageOf(t, plan); clay(c, pr, S, arms(hands(s)), { happy: s > 4.6 }); stages(k, say, t < .8 ? 0 : Math.min(5, s >= 4.98 ? 5 : Math.floor(s) + 1)); } }; });
demo('steps', ({ ctx: c, W, H }) => { const k = kit(c), at = [0, .7, 1.35, 2, 2.42, 3, 4, 5]; return { dur: 5, draw(t) { c.clearRect(0, 0, W, H); at.forEach((s, i) => { const a = clamp((t - i * .55) / .4); if (!a) return; c.globalAlpha = a; const x = 200 + 390 * (i % 4), y = 172 + 345 * Math.floor(i / 4); clay(c, cam({ cx: x, cy: y, s: 50, pitch: .5 }), 50, arms(hands(s)), { happy: i === 7 }); if (i < 7) k.text('≈', x + (i === 3 ? 172 : 195), y + 46, 54, '#56716a', 'center', 700); k.dot(x - 160, y - 140, 24, '#eaf6f1', '#087d66', 4); k.text(String(i + 1), x - 160, y - 130, 28, '#087d66', 'center', 750); c.globalAlpha = 1; }); } }; });
demo('watch', ({ ctx: c, W, H }) => { const k = kit(c), S = 112, pr = cam({ cx: 1060, cy: 385, s: S, pitch: .5 }), plan = [[.8, 2.4, 0, 1], [2.6, 4.4, 1, 2], [4.9, 8.9, 2, 3], [9.1, 11, 3, 4], [11.2, 12.4, 4, 5], [12.4, 13.6, 5, 6], [13.6, 15, 6, 7]], say = ['一隻手戴著手錶', '手臂縮進身體', '圈圈打開，變成兩隻腳', '兩隻腳繞一圈，錶帶也被拖著走', '把錶帶拉緊', '錶帶往上提', '腳再合起來', '手分開了，手錶卻勾住兩隻手！'];
  return { dur: 15.6, draw(t) { c.clearRect(0, 0, W, H); const s = stageOf(t, plan), h = watch(s), p = pr(h.W[Math.floor(h.W.length * .78)]), dial = { d: p[2] + .1, go: () => { k.box(p[0] - 17, p[1] - 16, 34, 32, 8, '#fff', INK, 5); k.line([[p[0], p[1] - 7], [p[0], p[1]], [p[0] + 6, p[1] + 3]], INK, 3.5); } }; clay(c, pr, S, [...arms(h), { pts: h.W, r: .05, col: GOLD, closed: true }], { happy: s > 6.6, extra: dial });
    stages(k, say, t < .8 ? 0 : s >= 6.98 ? 7 : Math.min(6, Math.floor(s) + 1)); } }; });
demo('twoholes', ({ ctx: c, W, H }) => { const k = kit(c), S = 124, pr = cam({ cx: 1060, cy: 385, s: S, pitch: .5 }), plan = [[.8, 1.8, 0, 1], [1.9, 5, 1, 2], [5, 6, 2, 3], [6, 7, 3, 4], [7, 9.6, 4, 5], [9.6, 10.8, 5, 6], [10.8, 11.6, 6, 7]], say = ['一個大圈，穿過兩個洞', '藍色的腳走到紅色旁邊', '沿著紅色爬過去', '踩回身體上', '整條往前倒', '從前面繞回來', '站好', '大圈只剩下穿過一個洞'];
  return { dur: 12.2, draw(t) { c.clearRect(0, 0, W, H); const s = stageOf(t, plan), h = freeB(s); clay(c, pr, S, [...arms(h), { pts: h.C, r: .06, col: DARK, closed: true }], { happy: s > 5.5 }); stages(k, say, t < .8 ? 0 : s >= 6.98 ? 7 : Math.min(6, Math.floor(s) + 1)); } }; });

/* ---------- 電腦模擬 : sun and planets, step by step (leapfrog) ---------- */
demo('orbit', ({ ctx: c, W, H }) => {
  const k = kit(c), GM = 1, start = () => [[.42, .0, '#e2657a', 9], [.72, .12, '#1d5fae', 13], [1.08, .2, '#087d66', 11], [1.5, .32, '#6a45b0', 16]].map(([r, e, col, q], i) => { const a = i * 1.9, v = Math.sqrt(GM * (1 - e) / (r * (1 + e))), R = r * (1 + e) / 1.1; return { p: [R * Math.cos(a), R * Math.sin(a)], v: [-Math.sin(a) * Math.sqrt(GM / R) * (1 - e * .4), Math.cos(a) * Math.sqrt(GM / R) * (1 - e * .4)], col, q, tail: [] }; });
  let P, n; const reset = () => { P = start(); n = 0; }, dt = .004;
  const pull = p => { const r = Math.hypot(...p); return [-GM * p[0] / r ** 3, -GM * p[1] / r ** 3]; };
  const run = to => { if (!P || to < n) reset(); while (n < to) { for (const o of P) { let a = pull(o.p); o.v = [o.v[0] + a[0] * dt / 2, o.v[1] + a[1] * dt / 2]; o.p = [o.p[0] + o.v[0] * dt, o.p[1] + o.v[1] * dt]; a = pull(o.p); o.v = [o.v[0] + a[0] * dt / 2, o.v[1] + a[1] * dt / 2]; if (n % 10 === 0) { o.tail.push([...o.p]); if (o.tail.length > 330) o.tail.shift(); } } n++; } };
  const gear = (x, y, r, teeth, a, col) => { const p = []; for (let i = 0; i < teeth; i++) for (const [q, m] of [[-.29, .88], [-.17, 1.12], [.17, 1.12], [.29, .88]]) { const b = a + TAU * (i + q) / teeth; p.push([x + r * m * Math.cos(b), y + r * m * Math.sin(b)]); } k.area(p, col, INK, 6); k.dot(x, y, r * .3, '#fff', INK, 6); };
  return { dur: 24, loop: 1, reset, draw(t) { c.clearRect(0, 0, W, H); run(Math.round(t * 130)); const a = t * .55;
    gear(170, 230, 104, 16, a, '#ffe3a3'); gear(170 + 172 * Math.cos(.95), 230 + 172 * Math.sin(.95), 65, 10, -a * 1.6 + .95 * 2.6 + PI + PI / 10, '#c6dcf3');
    k.box(420, 20, 660, 470, 30, '#eef4f1', INK, 8); k.box(452, 52, 596, 406, 14, '#152b3a', INK, 5); k.area([[690, 490], [810, 490], [840, 560], [660, 560]], '#dbe8e2', INK, 6); k.line([[600, 562], [900, 562]], INK, 12);
    c.save(); c.beginPath(); c.roundRect(454, 54, 592, 402, 12); c.clip(); const X = 750, Y = 250, S = 122; for (const o of P) { for (let i = 1; i < o.tail.length; i++) { c.globalAlpha = i / o.tail.length * .8; k.line([o.tail[i - 1], o.tail[i]].map(p => [X + S * p[0], Y + S * .92 * p[1]]), o.col, 4); } c.globalAlpha = 1; k.dot(X + S * o.p[0], Y + S * .92 * o.p[1], o.q, o.col, '#fff', 3); } k.dot(X, Y, 25, '#ffd166', '#fff', 3); c.restore();
    k.text(`第 ${n} 步`, 1020, 440, 28, '#fff', 'right', 600); } };
});

/* ---------- Conway's Game of Life with Gosper's glider gun ---------- */
const GUN = ['24', '22 24', '12 13 20 21 34 35', '11 15 20 21 34 35', '0 1 10 16 20 21', '0 1 10 14 16 17 22 24', '10 16 24', '11 15', '12 13'].flatMap((r, y) => r.split(' ').map(x => [+x + 3, y + 3]));
demo('life', ({ ctx: c, W, H }) => {
  const k = kit(c), S = 15, nx = Math.floor(W / S), ny = Math.floor(H / S), gx = nx + 24, gy = ny + 24; let g, n;
  const reset = () => { g = new Uint8Array(gx * gy); for (const [x, y] of GUN) g[x + gx * y] = 1; n = 0; };
  const next = () => { const o = new Uint8Array(gx * gy); for (let y = 1; y < gy - 1; y++) for (let x = 1; x < gx - 1; x++) { const i = x + gx * y, s = g[i - 1] + g[i + 1] + g[i - gx - 1] + g[i - gx] + g[i - gx + 1] + g[i + gx - 1] + g[i + gx] + g[i + gx + 1]; o[i] = s === 3 || s === 2 && g[i] ? 1 : 0; } g = o; n++; };
  return { dur: 60, loop: 1, reset, final() { reset(); this.draw(26); }, draw(t) { if (!g) reset(); const to = Math.floor(t * 10); if (to < n) reset(); while (n < to) next();
    c.fillStyle = '#f6f9f8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e3ece8'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= nx; x++) { c.moveTo(x * S, 0); c.lineTo(x * S, H); } for (let y = 0; y <= ny; y++) { c.moveTo(0, y * S); c.lineTo(W, y * S); } c.stroke();
    let live = 0; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (g[x + gx * y]) { live++; c.fillStyle = y > 12 || x > 40 ? '#b3364a' : '#087d66'; c.beginPath(); c.roundRect(x * S + 1, y * S + 1, S - 2, S - 2, 4); c.fill(); }
    k.text(`第 ${n} 代`, W - 24, 48, 34, INK, 'right', 700); } };
});

/* ---------- pictures as numbers: grey values 0…1 ---------- */
const picture = (w, h, paintIt) => { const e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); paintIt(c); const d = c.getImageData(0, 0, w, h).data, o = new Float32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = (.3 * d[4 * i] + .59 * d[4 * i + 1] + .11 * d[4 * i + 2]) / 255; return o; };
const show = (w, h, f, gain = 1, mid = 0) => { const e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d'), m = c.createImageData(w, h); for (let i = 0; i < f.length; i++) { const v = 255 * clamp(f[i] * gain + mid); m.data.set([v, v, v, 255], 4 * i); } c.putImageData(m, 0, 0); return e; };
const blur = (f, w, h, s) => { if (s < .3) return f.slice(); const r = Math.ceil(3 * s), g = range(2 * r + 1, i => Math.exp(-((i - r) ** 2) / (2 * s * s))), G = g.reduce((a, b) => a + b); const pass = (f, w, h, dx, dy) => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -r; i <= r; i++) v += g[i + r] * f[clamp(x + i * dx, 0, w - 1) + w * clamp(y + i * dy, 0, h - 1)]; o[x + w * y] = v / G; } return o; }; return pass(pass(f, w, h, 1, 0), w, h, 0, 1); };

/* ---------- JPEG : 8 × 8 blocks, each a sum of cosine waves ---------- */
const COS = range(8, u => range(8, x => (u ? .5 : Math.SQRT1_2 / 2) * Math.cos((2 * x + 1) * u * PI / 16)));
const JW = 176, JH = 144; let jpegPic = null;
const jpeg = () => {
  if (jpegPic) return jpegPic;
  const f = picture(JW, JH, c => { const g = c.createLinearGradient(0, 0, 0, JH); g.addColorStop(0, '#d9e4ea'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(0, 0, JW, JH); c.fillStyle = '#a9b8b0'; c.beginPath(); c.moveTo(0, 104); c.quadraticCurveTo(60, 84, 110, 104); c.quadraticCurveTo(150, 90, JW, 102); c.lineTo(JW, JH); c.lineTo(0, JH); c.fill(); c.fillStyle = '#fdf6e0'; c.beginPath(); c.arc(148, 26, 13, 0, 7); c.fill(); sprite(c, 'elephant', 82, 124, .4); });
  const coef = new Float32Array(JW * JH); for (let by = 0; by < JH; by += 8) for (let bx = 0; bx < JW; bx += 8) for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) { let s = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) s += (f[bx + x + JW * (by + y)] - .5) * COS[u][x] * COS[v][y]; coef[bx + u + JW * (by + v)] = s; }
  const back = keep => { const o = new Float32Array(JW * JH); for (let by = 0; by < JH; by += 8) for (let bx = 0; bx < JW; bx += 8) for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) if (keep(u, v)) { const s = coef[bx + u + JW * (by + v)]; if (s) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) o[bx + x + JW * (by + y)] += s * COS[u][x] * COS[v][y]; } return o; };
  const zig = range(64, i => [i % 8, i >> 3]).sort(([a, b], [p, q]) => a + b - p - q || ((a + b) % 2 ? b - q : a - p));
  return jpegPic = { f, back, zig, full: show(JW, JH, f), bands: range(15, k => { const b = back((u, v) => u + v === k); return show(JW, JH, b, k ? 5 : 1, .5); }) };
};
demo('bands', ({ ctx: c, W, H }) => {
  const k = kit(c), CUT = 6, spot = i => [150 + 178 * (i % 8), i < 8 ? 40 : 212], w = 160, h = w * JH / JW; let kept = null;
  return { dur: 11, draw(t) { c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; const J = jpeg(); kept ??= show(JW, JH, J.back((u, v) => u + v <= CUT), 1, .5); const n = range(64, i => (i % 8) + (i >> 3)).filter(x => x <= CUT).length;
    const pic = (im, x, y, w, a = 1) => { c.globalAlpha = a; c.drawImage(im, x, y, w, w * JH / JW); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x, y, w, w * JH / JW); c.globalAlpha = 1; };
    const big = [120, 390], bw = 300;
    J.bands.forEach((im, i) => { const f = ease((t - 1 - i * .16) / .8); if (!f) return; const [x, y] = spot(i); pic(im, mix(big[0], x, f), mix(big[1], y, f), mix(bw, w, f));
      const cut = i > CUT ? clamp((t - 5.2 - (14 - i) * .14) / .3) : 0; if (cut) { c.globalAlpha = .55 * cut; c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.globalAlpha = 1; k.line([[x + 30, y + 22], [x + 30 + 100 * cut, y + 22 + 88 * cut]], '#d43d57', 14); k.line([[x + 130, y + 22], [x + 130 - 100 * cut, y + 22 + 88 * cut]], '#d43d57', 14); } });
    pic(J.full, big[0], big[1], bw); k.text('原來的圖', big[0] + bw / 2, big[1] + 284, 30, INK, 'center', 700);
    const g = ease((t - 8) / 1); if (g > 0) { c.globalAlpha = g; k.arrow(480, 512, 1010, 512, '#087d66', 10); k.text('把粗的加回去，細的丟掉', 745, 480, 32, '#087d66', 'center', 700); k.text(`64 種波只留 ${n} 種`, 745, 566, 32, INK, 'center', 700); pic(kept, 1060, big[1], bw, g); c.globalAlpha = g; k.text('看起來還是一頭大象', 1060 + bw / 2, big[1] + 284, 30, INK, 'center', 700); c.globalAlpha = 1; }
  } };
});
demo('waves', ({ ctx: c, W, H }) => {
  const k = kit(c), S = 66, X = 40, Y = 40, tiles = range(64, i => show(8, 8, Float32Array.from({ length: 64 }, (_, p) => COS[i % 8][p % 8] * COS[i >> 3][p >> 3]), 1.9, .5)), memo = new Map();
  return { dur: 13, draw(t) { c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; const J = jpeg(), n = Math.round(1 + 63 * clamp((t - .5) / 11.5) ** 1.8), on = new Set(J.zig.slice(0, n).map(([u, v]) => u + 8 * v));
    if (!memo.has(n)) memo.set(n, show(JW, JH, J.back((u, v) => on.has(u + 8 * v)), 1, .5));
    for (let i = 0; i < 64; i++) { const x = X + S * (i % 8), y = Y + S * (i >> 3); c.globalAlpha = on.has(i) ? 1 : .16; c.drawImage(tiles[i], x + 3, y + 3, S - 6, S - 6); c.globalAlpha = 1; } const [u, v] = J.zig[n - 1]; c.strokeStyle = '#d43d57'; c.lineWidth = 7; c.strokeRect(X + S * u + 1, Y + S * v + 1, S - 2, S - 2);
    k.arrow(610, 304, 730, 304, '#56716a', 10); c.drawImage(memo.get(n), 780, 34, 652, 652 * JH / JW); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(780, 34, 652, 652 * JH / JW);
    k.text('64 種餘弦波', X + S * 4, 616, 32, INK, 'center', 700); k.text(`每一小格用 ${n} 種波疊起來`, 1106, 616, 32, '#b3364a', 'center', 700); } };
});

/* ---------- hybrid image : the coarse part of one picture plus the fine part of another ---------- */
const HS = 360, LOW = 11, HIGH = 6; let animals = null, words = null;
const mixUp = (far, near, w, h, low, high, gain) => { const a = blur(far, w, h, low), n = blur(near, w, h, high), hi = near.map((v, i) => v - n[i]), sum = a.map((v, i) => clamp(.22 + .62 * v + gain * hi[i])); return { w, h, far: show(w, h, far), near: show(w, h, near), a: show(w, h, a), hi: show(w, h, hi, .8, .5), sum, views: range(13, i => show(w, h, blur(sum, w, h, i * 1.5))) }; };
const zoo = () => animals ??= mixUp(
  picture(HS, HS, c => { c.save(); c.translate(180, 292); c.scale(.92, 1.18); sprite(c, 'turtle', -8, 0, .86); c.restore(); c.globalCompositeOperation = 'multiply'; }).map(v => v > .93 ? 1 : .55 * v),
  picture(HS, HS, c => sprite(c, 'elephant', 164, 290, .76)), HS, HS, LOW, HIGH, .95);
const viewed = (c, m, s, x, y, w) => { const f = clamp(s / 1.5, 0, 12), i = Math.min(11, Math.floor(f)), h = w * m.h / m.w; c.imageSmoothingEnabled = true; c.drawImage(m.views[i], x, y, w, h); c.globalAlpha = f - i; c.drawImage(m.views[i + 1], x, y, w, h); c.globalAlpha = 1; };
demo('recipe', ({ ctx: c, W, H }) => {
  const k = kit(c), w = 280, box = (im, x, y, a = 1) => { c.globalAlpha = a; c.drawImage(im, x, y, w, w); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x, y, w, w); c.globalAlpha = 1; };
  return { dur: 5, draw(t) { c.clearRect(0, 0, W, H); const m = zoo(), f = ease((t - .8) / 1.2), g = ease((t - 2.2) / 1.2), z = ease((t - 3.6) / 1);
    box(m.far, 30, 10); box(m.near, 30, 330); if (f) { c.globalAlpha = f; k.arrow(335, 150, 545, 150, '#1d5fae', 9); k.text('磨掉細節', 440, 120, 30, '#1d5fae', 'center', 700); box(m.a, 570, 10, f); } if (g) { c.globalAlpha = g; k.arrow(335, 470, 545, 470, '#b3364a', 9); k.text('只留細節', 440, 440, 30, '#b3364a', 'center', 700); box(m.hi, 570, 330, g); }
    if (z) { c.globalAlpha = z; k.line([[880, 150], [930, 150], [930, 470], [880, 470]], '#56716a', 8); k.arrow(930, 310, 1030, 310, '#56716a', 9); k.text('相加', 975, 285, 30, INK, 'center', 700); c.globalAlpha = z; c.drawImage(m.views[0], 1060, 90, 440, 440); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(1060, 90, 440, 440); c.globalAlpha = 1; } } };
});
/* the slider under the picture (class "far") sets how far away you stand; it stops the automatic walk */
const farther = (name, get, ratio) => demo(name, ({ el, ctx: c, W, H }) => {
  const k = kit(c), h = H - 90, w = h / ratio, sizes = ratio < 1 ? [.18, .08] : [.36, .18, .09]; let hand = null;
  const at = s => { const m = get(); c.clearRect(0, 0, W, H); if (!m) return; viewed(c, m, s, 10, 10, w); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(10, 10, w, h);
    k.text(s < 3 ? '站近看' : s < 10 ? '往後退…' : '站遠看', 10 + w / 2, H - 22, 38, INK, 'center', 750);
    const gap = ratio < 1 ? 70 : 110; let x = 10 + w + gap; c.imageSmoothingQuality = 'high'; for (const q of sizes) { const a = w * q * 1.5, b = a * ratio; c.drawImage(m.views[Math.round(clamp(.42 / q / (ratio < 1 ? 2 : 1) - .6, 0, 12))], x, 10 + h - b, a, b); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, 10 + h - b, a, b); x += a + 46; } k.text('同一張圖，越來越小', 10 + w + gap, H - 22, 32, '#56716a', 'left', 600); };
  document.addEventListener('input', e => { if (e.target.matches('input.far') && el.isConnected && e.target.closest('.slide') === el.closest('.slide')) { hand = +e.target.value; at(hand); } });
  const redraw = () => at(hand ?? 0); if (!get()) document.addEventListener('words-ready', redraw);
  return { dur: 9, reset() { hand = null; }, final: () => at(0), draw(t) { if (hand !== null) return at(hand); const s = t < 4.5 ? 16 * ease((t - 1) / 3.2) : 16 * (1 - ease((t - 5.6) / 3)); const i = el.closest('.slide').querySelector('input.far'); if (i) i.value = s; at(s); } };
});
farther('hybrid', zoo, 1);
farther('words', () => words, .56);
const makeWords = () => { const w = 480, h = 269, put = s => picture(w, h, c => { c.fillStyle = '#000'; c.font = '800 232px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, h / 2 + 8); }); words = mixUp(put('醫科').map(v => .1 + .9 * v), put('醬料'), w, h, 9, 6, .55); document.dispatchEvent(new Event('words-ready')); };
document.fonts.load('800 232px "Noto Sans TC"', '醬料醫科').then(makeWords, makeWords);

/* ---------- 換一種筆觸 : the same scene painted along a swirling field ---------- */
demo('brush', ({ ctx: c, W, H }) => {
  const k = kit(c), w = 420, h = 280, make = f => { const e = document.createElement('canvas'); e.width = w; e.height = h; f(e.getContext('2d', { willReadFrequently: true })); return e; };
  const scene = make(c => { const g = c.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, '#8fb4d8'); g.addColorStop(1, '#e8f0f4'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; for (const [x, y, r] of [[70, 50, 22], [100, 44, 28], [132, 54, 20], [300, 36, 18], [326, 32, 24], [350, 42, 16]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#5f8f6d'; c.beginPath(); c.moveTo(0, 150); c.quadraticCurveTo(90, 108, 190, 146); c.quadraticCurveTo(320, 104, w, 148); c.lineTo(w, 176); c.lineTo(0, 176); c.fill(); c.fillStyle = '#6f9cc4'; c.fillRect(0, 172, w, h); const house = (y, s, a) => { c.save(); c.translate(0, y); c.scale(1, s); c.globalAlpha = a; c.fillStyle = '#f0d9a8'; c.fillRect(176, -58, 110, 58); c.fillRect(196, -100, 34, 50); c.fillStyle = '#a8483c'; c.beginPath(); c.moveTo(166, -56); c.lineTo(231, -86); c.lineTo(296, -56); c.fill(); c.beginPath(); c.moveTo(188, -98); c.lineTo(213, -128); c.lineTo(238, -98); c.fill(); c.fillStyle = '#4a5c74'; for (const x of [190, 216, 242, 266]) c.fillRect(x, -40, 11, 17); c.restore(); }; house(172, 1, 1); house(172, -.8, .45); });
  const eyes = [[95, 60, 1], [230, 34, -1], [350, 70, 1], [150, 235, -1], [310, 225, 1]], flow = (x, y) => { let u = .9, v = .15 * Math.sin(x / 40); for (const [a, b, s] of eyes) { const dx = x - a, dy = y - b, g = 5 * Math.exp(-(dx * dx + dy * dy) / 2200); u += -s * dy * g / 34; v += s * dx * g / 34; } return Math.atan2(v, u); };
  const px = scene.getContext('2d').getImageData(0, 0, w, h).data, N2 = 9000, big = 2.2; let sheet, n, r;
  const night = (R, G, B, q) => { const l = (.3 * R + .59 * G + .11 * B) / 255, warm = clamp((R - B) / 90), cool = [mix(22, 150, l) + 40 * q, mix(44, 190, l) + 30 * q, mix(110, 235, l) + 20 * q], gold = [mix(120, 255, l), mix(80, 214, l), mix(30, 96, l)]; return `rgb(${cool.map((v, i) => Math.round(clamp(mix(v, gold[i], warm), 0, 255))).join(',')})`; };
  const reset = () => { sheet = document.createElement('canvas'); sheet.width = w * big; sheet.height = h * big; const g = sheet.getContext('2d'); g.fillStyle = '#dfe9f1'; g.fillRect(0, 0, w * big, h * big); n = 0; r = rand(8); };
  const stroke = (g, x, y, len, wd, col, m = big) => { g.beginPath(); g.moveTo(x * m, y * m); for (let i = 0; i < 5; i++) { const a = flow(x, y); x += len / 5 * Math.cos(a); y += len / 5 * Math.sin(a); g.lineTo(x * m, y * m); } g.strokeStyle = col; g.lineWidth = wd * m; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const swatch = make(g => { const q = rand(3); g.fillStyle = '#2b4f86'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const x = q() * w - 8, y = q() * h, near = Math.min(...eyes.map(([a, b]) => Math.hypot(x - a, y - b))); stroke(g, x, y, 24, 3.4, near < 15 + 10 * q() ? '#ffd766' : ['#1f3f77', '#3a6db0', '#7fb0dc', '#bcd8ee', '#28518f'][Math.floor(q() * 5)], 1); } });
  return { dur: 9, reset, draw(t) { if (!sheet) reset(); const to = Math.round(N2 * ease((t - .6) / 7.6)); if (to < n) reset(); const g = sheet.getContext('2d'); while (n < to) { const x = r() * w - 6, y = r() * h, i = 4 * (clamp(Math.round(x), 0, w - 1) + w * clamp(Math.round(y), 0, h - 1)), f = n / N2; stroke(g, x, y, mix(26, 9, f), mix(5.5, 2.2, f), night(px[i], px[i + 1], px[i + 2], r() - .5)); n++; }
    c.clearRect(0, 0, W, H); const fr = (x, y, a, b) => { c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(x, y, a, b); }; c.drawImage(scene, 20, 10, 390, 260); fr(20, 10, 390, 260); c.drawImage(swatch, 20, 340, 390, 260); fr(20, 340, 390, 260); k.text('內容', 215, 312, 32, INK, 'center', 700); k.text('筆觸', 215, 642, 32, INK, 'center', 700); k.text('＋', 460, 325, 60, '#56716a', 'center', 700); k.arrow(510, 305, 600, 305, '#56716a', 10); c.drawImage(sheet, 640, 10, 850, 850 * h / w); fr(640, 10, 850, 850 * h / w); } };
});
