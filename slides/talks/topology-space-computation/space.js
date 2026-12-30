/* 3D helpers and the clay figures of 拓撲、空間與計算.
   Axes: x to the right, y away from the viewer, z up. Nothing here touches the page: demos.js does the drawing.
   The clay creature has two ring hands, A (left) and B (right). Every stage of the trick is a real curve in space;
   no tube ever passes through another one. */
const TAU = 2 * Math.PI, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)];
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(...a), unit: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};

/* camera: cam({cx, cy, s, pitch, yaw}) gives p => [screen x, screen y, nearness] */
const cam = ({ cx, cy, s, pitch = .4, yaw = 0 }) => {
  const cp = Math.cos(pitch), sp = Math.sin(pitch), cw = Math.cos(yaw), sw = Math.sin(yaw);
  return ([x, y, z]) => { const X = x * cw - y * sw, Y = x * sw + y * cw; return [cx + s * X, cy - s * (z * cp + Y * sp), z * sp - Y * cp]; };
};

/* ---------- the clay creature ---------- */
const BODY = { X: 2.35, Y: 1.45, H: 1.5 };
const topZ = (x, y) => BODY.H * (Math.sqrt(Math.max(.02, 1 - (x / BODY.X) ** 2 - (y / BODY.Y) ** 2)) - 1);   // height of the body's upper surface
const N = 72, R = .7, C = .48, TILT = .5, FOOT = 1.42, GAP = .42, TALL = 1.55;   // ring radius, half distance of the linked rings, their tilt; feet and height of the handles

/* a ring on an arm: up the arm, once round the ring, down the same arm. side −1 is A, +1 is B; A leans one way and B the other, so they are linked */
const ringArm = (side, from, cx, cz, tilt) => {
  const low = [cx, -side * tilt * R, cz - R], m = [mix(from[0], cx, .3), mix(from[1], low[1], .5), mix(from[2], low[2], .6)], arm = t => mix3(mix3(from, m, t), mix3(m, low, t), t);
  return range(N + 1, i => { const t = i / N; if (t < .14) return arm(t / .14); if (t > .86) return arm((1 - t) / .14); const a = TAU * (t - .14) / .72, z = -R * Math.cos(a); return [cx + side * R * Math.sin(a), side * tilt * z, cz + z]; });
};
/* a handle on the body: outer foot, over the top, then down the inner leg, which winds round the other inner leg by `twist` */
const handle = (side, twist, gap = GAP) => range(N + 1, i => {
  const t = i / N, a = side * FOOT, b = side * gap, mid = (a + b) / 2, w = Math.abs(a - b) / 2;
  if (t < .3) return [a, 0, mix(topZ(a, 0), TALL - w, t / .3)];
  if (t < .5) { const q = PI * (t - .3) / .2; return [mid + side * w * Math.cos(q), 0, TALL - w + w * Math.sin(q)]; }
  const q = (t - .5) / .5, f = twist * ease(q * 1.2), x = b * Math.cos(f), y = b * Math.sin(f);
  return [x, y, mix(TALL - w, topZ(x, y), q)];
});
const blendCurve = (P, Q, t) => P.map((p, i) => mix3(p, Q[i], t));
const ARM = .42;                      // length of the arm that is left when a ring stands on the body

/* stage 0…5:  0 ring hands linked · 1 arms almost gone · 2 each ring stands on two feet · 3 inner feet have walked once round each other · 4 rings again · 5 hands apart */
const hands = s => {
  const a = ease(s), b = ease(s - 1), c = ease(s - 2), d = ease(s - 3), e = ease(s - 4), out = {};
  for (const [name, side] of [['A', -1], ['B', 1]]) {
    if (s <= 2) { const x = side * mix(1.15, C, a); out[name] = blendCurve(ringArm(side, [x, 0, topZ(x, 0)], side * C, mix(2.75, topZ(C, 0) + ARM + R, a), TILT), handle(side, TAU), b); }
    else if (s <= 3) out[name] = handle(side, TAU * (1 - c));
    else out[name] = blendCurve(handle(side, 0), ringArm(side, [side * .92, 0, topZ(.92, 0)], side * mix(.92, 2.15, e), mix(topZ(.92, 0) + ARM + R, 2.35, e), 0), d);
  }
  return out;
};

/* ---------- the same with a watch on arm B ---------- */
const lift = (p, h) => [p[0], p[1], topZ(p[0], p[1]) + h];
const WN = 260, WRIST = .16;
const strap = range(WN, i => { const a = TAU * i / WN; return [mix(0, FOOT + .42, .5) + (FOOT + .42) / 2 * Math.cos(a), .5 * Math.sin(a)]; });  // round both feet of B
/* the inner feet turn by `angle`; the clay near them is dragged along, further out nothing moves */
const drag = ([x, y], angle) => { const r = Math.hypot(x, y), g = angle * ease((1.0 - r) / .36), c = Math.cos(g), s = Math.sin(g); return [x * c - y * s, x * s + y * c]; };
const feet = [[-FOOT, 0], [-GAP, 0], [GAP, 0], [FOOT, 0]];
let tightened = null;
/* pull the strap tight on the body, like an elastic band; the four feet hold it */
const tighten = () => {
  if (tightened) return tightened;
  let w = range(WN * 3, i => { const j = i / 3, k = Math.floor(j), a = strap[k], b = strap[(k + 1) % WN], f = j - k; return drag([mix(a[0], b[0], f), mix(a[1], b[1], f)], -TAU); });
  const out = [w], keepOff = .3;
  for (let n = 1; n <= 4000; n++) {
    const L = w.length, v = w.map((p, i) => { const a = w[(i + L - 1) % L], b = w[(i + 1) % L]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; });
    for (const p of v) for (const f of feet) { const dx = p[0] - f[0], dy = p[1] - f[1], r = Math.hypot(dx, dy); if (r < keepOff) { p[0] = f[0] + dx / r * keepOff; p[1] = f[1] + dy / r * keepOff; } }
    w = v; if (n % 80 === 0) out.push(w);
  }
  return tightened = out;
};
/* stage 0…3 as hands(), then 3…4 the strap tightens, 4…5 it slides up the handles, 5…6 rings again, 6…7 hands apart */
const watch = s => {
  const round = (m, rx, ry) => range(WN, i => { const q = TAU * i / WN; return [m[0] + rx * Math.cos(q), m[1] + ry * Math.sin(q)]; });
  if (s <= 1) { const h = hands(s), a = ease(s), m = h.B[Math.round(N * .06)]; h.W = round(m, .33, .33).map(p => [p[0], p[1], mix(m[2], topZ(...p) + WRIST, a)]); return h; }
  if (s <= 2) { const h = hands(s), b = ease((s - 1) * 1.7), r = round([C, 0], .33, .33); h.W = strap.map((p, i) => lift([mix(r[i][0], p[0], b), mix(r[i][1], p[1], b)], WRIST)); return h; }
  if (s <= 3) { const h = hands(s), c = ease(s - 2); h.W = strap.map(p => lift(drag(p, -TAU * c), WRIST)); return h; }
  const T = tighten(), h = s <= 5 ? hands(3) : hands(s - 2), f = Math.min(T.length - 1, Math.floor(ease(s - 3) * (T.length - 1))), up = ease(s - 4), e = ease(s - 6);
  const pinch = ease(s - 5), knots = [[0, 0], [.3, .05], [.5, .42], [FOOT, 1.5], [2, 2.12]];                       // where the strap goes when each pair of feet comes together
  const place = x => { const a = Math.abs(x), i = Math.max(1, knots.findIndex(k => k[0] >= a)), [p, q] = [knots[i - 1], knots[i]], y = mix(a, mix(p[1], q[1], (a - p[0]) / (q[0] - p[0])), pinch); return Math.sign(x) * (y + e * 1.23 * clamp(y / .22)); };
  h.W = T[f].map(p => [place(p[0]), p[1], mix(topZ(...p) + WRIST, .8, up) + e * (2.35 - topZ(.92, 0) - ARM - R)]);
  return h;
};

/* ---------- one loop through both handles: free one of them ----------
   stage 0…1 B's inner foot walks over to A · 1…2 climbs over handle A · 2…3 the loop hugs A's inner leg
   3…4 B leans forward · 4…5 its foot walks back in front · 5…6 B stands up again · 6…7 the loop hangs on A alone */
const pathAt = (P, t) => { const x = clamp(t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)); return P[i + 1].map((v, k) => mix(P[i][k], v, x - i)); };
const freeB = s => {
  const g = k => ease(s - k), A = handle(-1, 0), b2 = [FOOT + .25, 0], r = .3;
  let foot, lean = 0, u = [0, 0, 1], out = 0;
  const over = A.slice().reverse().filter(p => p[2] > topZ(p[0], 0) + .02);                        // A from its inner foot to its outer foot
  const mid = [(-FOOT - GAP) / 2, 0, TALL - .55];
  const way = [[-FOOT - .52, 0], [-FOOT - .1, -.75], [-.75, -1.05], [.1, -1.0], [GAP + .1, -.5], [GAP + .08, 0]];
  const spline = range(41, i => { const x = i / 40 * 5, k = Math.min(4, Math.floor(x)), q = x - k, G = j => way[clamp(j, 0, 5)]; return [0, 1].map(m => .5 * (2 * G(k)[m] + (G(k + 1)[m] - G(k - 1)[m]) * q + (2 * G(k - 1)[m] - 5 * G(k)[m] + 4 * G(k + 1)[m] - G(k + 2)[m]) * q * q + (3 * G(k)[m] - G(k - 1)[m] - 3 * G(k + 1)[m] + G(k + 2)[m]) * q ** 3)).concat(0); });
  const climb = q => { const p = pathAt(over, q), n = V.unit(V.sub(p, [mid[0], 0, Math.min(p[2], mid[2])])); return [V.add(p, V.mul(n, r)), V.unit([n[0] * .85, 0, Math.max(.75, n[2])])]; };
  const base = (x, y) => [x, y, topZ(x, y)], [first, u0] = climb(0), [last, u1] = climb(1);
  if (s <= 1) { foot = base(mix(GAP, first[0], g(0)), 0); u = mix3([0, 0, 1], u0, g(0)); }
  else if (s <= 2) [foot, u] = climb(g(1));
  else if (s <= 3) { foot = base(mix(last[0], way[0][0], g(2)), 0); u = u1; }
  else { foot = base(...pathAt(spline, g(4))); u = mix3(u1, [0, 0, 1], g(4)); lean = 1.0 * g(3) * (1 - g(5)); }
  const end = base(...b2), chord = V.unit([end[0] - foot[0], end[1] - foot[1], 0]), front = [chord[1], -chord[0], 0], tip = v => V.add([v[0], v[1], v[2] * Math.cos(lean)], V.mul(front, v[2] * Math.sin(lean)));
  const far = Math.hypot(end[0] - foot[0], end[1] - foot[1], end[2] - foot[2]), h2 = mix(1.9, 4.1, clamp((far - 1) / 2)) - .5 * Math.max(0, foot[2]), P1 = V.add(foot, V.mul(tip(u), h2)), P2 = V.add(end, V.mul(tip([0, 0, 1]), h2 + .3 * Math.max(0, foot[2])));
  const B = range(N + 1, i => { const t = i / N, q = 1 - t; return V.add(V.add(V.mul(foot, q ** 3), V.mul(P1, 3 * q * q * t)), V.add(V.mul(P2, 3 * q * t * t), V.mul(end, t ** 3))); });
  /* the loop: an oval at an angle, through the hole of A at the left; its right side passes through B's hole and later hugs A */
  const hug = g(2), off = g(6);
  const xl = mix(mix(-.98, -.98, hug), -.98, off), xr = mix(mix(.98, .06, hug), .06, off), fy = mix(-.72, -.36, hug), by = mix(1.5, 1.5, hug);
  const Cc = range(120, i => {
    const q = TAU * i / 120, sn = Math.sin(q), wide = mix(1, 1.55, clamp(sn)), x = (xl + xr) / 2 + (xr - xl) / 2 * Math.cos(q) * wide - off * .7 * clamp(sn), y = sn < 0 ? -fy * sn : by * sn;
    return [x, y, .42 + (y > 0 ? .62 * y : 0)];
  });
  return { A, B, C: Cc, stage: s };
};

/* ---------- distance and linking number, used to check the figures ---------- */
const segDist = (p, q, a, b) => {
  const u = V.sub(q, p), v = V.sub(b, a), w = V.sub(p, a), A = V.dot(u, u), B = V.dot(u, v), C2 = V.dot(v, v), D = V.dot(u, w), E = V.dot(v, w), den = A * C2 - B * B;
  let s = den > 1e-9 ? clamp((B * E - C2 * D) / den) : 0, t = C2 > 1e-9 ? clamp((B * s + E) / C2) : 0; s = A > 1e-9 ? clamp((B * t - D) / A) : 0;
  return V.len(V.sub(V.add(p, V.mul(u, s)), V.add(a, V.mul(v, t))));
};
const curveDist = (P, Q) => { let m = 9; for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j + 1 < Q.length; j++) { const d = segDist(P[i], P[i + 1], Q[j], Q[j + 1]); if (d < m) m = d; } return m; };
const linking = (P, Q) => { let w = 0; const n = P.length, k = Q.length;
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const p = P[i], p2 = P[(i + 1) % n], q = Q[j], q2 = Q[(j + 1) % k], r = V.sub(V.mul(V.add(p, p2), .5), V.mul(V.add(q, q2), .5)); w += V.dot(r, V.cross(V.sub(p2, p), V.sub(q2, q))) / V.len(r) ** 3; } return w / (4 * PI); };

/* ---------- mug to doughnut ----------
   A solid given by a function: negative inside, positive outside. s = 0 is the mug, s = 1 the doughnut.
   First the hollow of the mug fills up from below, then the solid body shrinks into the ring of its own handle. */
const soft = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k / 4; };
const can = (x, y, z, r, h, round) => { const a = Math.hypot(x, y) - r + round, b = Math.abs(z) - h + round; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - round; };
const mug = s => {
  const p = ease(s / .42), q = ease((s - .42) / .58), xb = mix(-.35, -.82, q), rb = mix(.8, .3, q), hb = mix(.95, .27, q), xr = mix(.5, 0, q), rr = mix(.55, .82, q), tube = mix(.14, .35, q), floor = mix(-.72, 1.1, p);
  return (x, y, z) => {
    const body = can(x - xb, y, z, rb, hb, Math.min(.12, rb * .5, hb * .5)), d = Math.hypot(x - xr, z) - rr, grip = Math.hypot(d, y) - tube;
    let f = soft(body, grip, .12);
    if (p < 1) { const hole = can(x - xb, y, z - floor - 1, .62, 1, .1); f = -soft(-f, hole, .06); }
    return f;
  };
};
/* turn such a solid into small four-sided faces (surface nets), and count its holes: 頂點 − 邊 + 面 = 2 − 2 × 洞 */
const GRID = { x0: -1.35, y0: -1.05, z0: -1.25, nx: 41, ny: 32, nz: 38, h: .066 };
const skin = f => {
  const { x0, y0, z0, nx, ny, nz, h } = GRID, val = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[at(i, j, k)] = f(x0 + i * h, y0 + j * h, z0 + k * h);
  const id = new Int32Array(nx * ny * nz).fill(-1), pts = [], faces = [], O = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const m = at(i, j, k), r = nx, s = nx * ny, first = val[m] < 0;
    if (val[m + 1] < 0 === first && val[m + r] < 0 === first && val[m + r + 1] < 0 === first && val[m + s] < 0 === first && val[m + s + 1] < 0 === first && val[m + s + r] < 0 === first && val[m + s + r + 1] < 0 === first) continue;   // not on the surface
    const v = O.map(o => val[at(i + o[0], j + o[1], k + o[2])]); let n = 0, p = [0, 0, 0];
    for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); for (let m = 0; m < 3; m++) p[m] += mix(O[a][m], O[b][m], t); n++; }
    if (n) { id[at(i, j, k)] = pts.length; pts.push([x0 + (i + p[0] / n) * h, y0 + (j + p[1] / n) * h, z0 + (k + p[2] / n) * h]); }
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = val[at(i, j, k)] < 0;
    if (a !== val[at(i + 1, j, k)] < 0) { const q = [id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)]]; faces.push(a ? q : q.reverse()); }
    if (a !== val[at(i, j + 1, k)] < 0) { const q = [id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)]]; faces.push(a ? q : q.reverse()); }
    if (a !== val[at(i, j, k + 1)] < 0) { const q = [id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)]]; faces.push(a ? q : q.reverse()); }
  }
  return { pts, faces };
};
const holes = ({ pts, faces }) => { const e = new Set(); for (const q of faces) for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; e.add(a < b ? a * 1e6 + b : b * 1e6 + a); } return (2 - (pts.length - e.size + faces.length)) / 2; };
