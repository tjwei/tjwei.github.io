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

const layers = ['#c6dcf3', '#a9c9ec', '#8bb6e2', '#6fa3d8'];

/* ---------- a recipe becomes layers, and one image becomes three containers ---------- */
demo('image', ({ ctx, W, H, P }) => { const g = pen(ctx, P), y0 = 88, lh = 24, xs = [380, 296, 330, 250];
  const stack = (x, y, w, h, n, gap = 3) => { for (let i = 0; i < n; i++) g.box(x, y - (i + 1) * (h + gap), w, h, layers[i], null, 5); };
  return { dur: 7, draw(t) { g.clear(W, H);
    g.box(2, 32, 400, 266, P.amberBg, P.amber); g.text('Dockerfile', 202, 66, 36); g.text('the recipe, a text file', 202, 274, 25, P.muted, { w: 500 });
    g.box(640, 32, 400, 266, P.blueBg, P.blue); g.text('Image', 840, 66, 36); g.text('read-only template', 840, 274, 25, P.muted, { w: 500 });
    g.arrow(410, 165, 630, 165); g.text('docker build', 518, 140, 28, P.ink, { mono: true, w: 650 });
    for (let i = 0; i < 4; i++) { const u = seg(t, .5 + i * .7, 1.2 + i * .7), y = y0 + 22 + i * 38; g.box(42, y, 20, lh, layers[i], null, 5); g.box(74, y, xs[i] - 90, lh, u > 0 ? P.amber : '#e9cf9a', null, 5);
      if (u > 0) g.box(mix(42, 700, u), mix(y, 214 - i * 37, u), mix(20, 280, u), mix(lh, 32, u), layers[i], null, 6); }
    g.text('docker run', 1184, 28, 28, P.ink, { mono: true, w: 650 });
    [[52, 60, 1], [165, 165, 0], [278, 270, -1]].forEach(([y, e, b], k) => { const v = seg(t, 3.7 + k * .6, 4.4 + k * .6), x = 1334, s = [[1046, 165], [1186, y + (165 - y) * .35], [1322, y]];
      g.line([s[0], s[1], [1310, y]], v > 0 ? P.muted : P.line, 4); g.head(1322, y, 0, v > 0 ? P.muted : P.line);
      g.box(x, y - 48, 360, 96, v > .6 ? P.greenBg : P.gray, v > .6 ? P.green : P.line, 14, 3, v > .6 ? [] : [8, 8]);
      const m = along([[1046, 165], [1186, s[1][1]], [x + 58, y]], v); if (v > 0) stack(m[0] - 34, m[1] + (v < 1 ? 22 : 26), 68, 10, 4, 2); if (v >= 1) g.box(m[0] - 34, m[1] - 34, 68, 10, P.green, null, 5);
      g.fade(seg(t, 4.2 + k * .6, 4.6 + k * .6), () => g.text('Container', x + 220, y, 30)); }); } }; });

/* ---------- port mapping: one request and its reply ---------- */
demo('ports', ({ ctx, W, H, P }) => { const g = pen(ctx, P), go = [[250, 215], [520, 215], [860, 215], [1010, 300]], db = [[1160, 300], [1390, 300]];
  return { dur: 7.5, draw(t) { g.clear(W, H); const a = seg(t, .5, 2.7), b = seg(t, 3, 3.9), c = seg(t, 4.2, 5.1), d = seg(t, 5.4, 7.2), x = 250 + (860 - 250) * a;
    g.box(422, 2, 1272, 426, P.gray, P.line); g.text('Docker host', 450, 40, 30, P.muted, { align: 'left', w: 700 });
    g.box(800, 80, 860, 320, P.greenBg, P.green, 18, 3, [10, 8]); g.text('Docker network', 1630, 118, 28, P.green, { align: 'right', w: 700 });
    g.arrow(266, 215, 414, 215); g.arrow(624, 215, 800, 215); g.text('mapped', 712, 186, 26, P.muted);
    const hot = (u, v) => x > u && x < v && t < 3 || t > 5.4 && t < 7.2 && 860 - 610 * d > u && 860 - 610 * d < v;
    g.card(2, 150, 260, 130, 'Browser', 'localhost:8080', P.blueBg, P.blue); g.box(420, 165, 200, 100, P.amberBg, P.amber, 14, hot(420, 620) ? 7 : 3); g.text('8080', 520, 216, 36, P.ink, { mono: true, w: 700 });
    g.card(860, 150, 300, 190, 'web', 'container', P.white, t > 2.6 && t < 3.2 || t > 5 && t < 5.5 ? P.green : '#a9beb6', 34); g.card(1330, 150, 300, 190, 'db', 'container', P.white, t > 3.8 && t < 4.3 ? P.green : '#a9beb6', 34);
    g.box(806, 184, 108, 62, P.amberBg, P.amber, 14, hot(790, 870) ? 7 : 3); g.text('80', 860, 216, 30, P.ink, { mono: true, w: 700 }); g.arrow(1168, 285, 1322, 285, P.muted, 5, true);
    const ball = (X, Y, col) => g.dot(X, Y, 17, col, '#fff', 5);
    if (t > .5 && t < 3) ball(x, 215 + (x > 262 && x < 420 || x > 620 && x < 806 ? 0 : 38), P.rose); if (b > 0 && b < 1) ball(mix(1150, 1340, b), 285, P.rose); if (c > 0 && c < 1) ball(mix(1340, 1150, c), 285, P.green); if (d > 0 && d < 1) { const X = 860 - 610 * d; ball(X, 215 + (X > 262 && X < 420 || X > 620 && X < 806 ? 0 : 38), P.green); }
    if (d >= .99) { g.dot(236, 176, 20, P.green, '#fff'); g.line([[227, 177], [234, 184], [246, 168]], '#fff', 5); } } }; });

/* ---------- the container goes, the data stays ---------- */
demo('volume', ({ ctx, W, H, P }) => { const g = pen(ctx, P), N = 6, cols = [P.green, P.blue, P.amber, P.violet, P.rose, P.green], A = [[450, 132], [530, 176], [600, 250]], C = [[1096, 250], [1166, 176], [1246, 132]];
  return { dur: 9, draw(t) { g.clear(W, H); const gone = seg(t, 5, 5.6) * (1 - seg(t, 6.9, 7.4)), back = t > 6.8;
    g.box(2, 200, 1692, 196, P.gray, P.line); g.text('Host', 30, 368, 30, P.muted, { align: 'left', w: 700 });
    const tub = (x, s) => { g.box(x, 2, 420, 128, P.greenBg, P.green); g.text(s, x + 116, 50, 32); g.text('/data', x + 116, 90, 25, P.muted, { w: 500 }); };
    const link = (p, on) => { g.line(p, on ? P.muted : P.line, 5); const e = p[p.length - 1], f = p[p.length - 2]; g.head(e[0], e[1], Math.atan2(e[1] - f[1], e[0] - f[0]), on ? P.muted : P.line); const s = p[0], q = p[1]; g.head(s[0], s[1], Math.atan2(s[1] - q[1], s[0] - q[0]), on ? P.muted : P.line); };
    const wr = [[450, 136], [500, 180], [560, 226]], rd = [[1136, 226], [1196, 180], [1246, 136]]; link(wr, gone < .5); link(rd, true);
    g.box(180, 2, 420, 128, P.white, P.line, 14, 3, [8, 8]); g.fade(1 - gone, () => { tub(180, 'Container 1'); }); if (gone > .9) g.text('docker rm', 390, 66, 30, P.rose, { mono: true, w: 700 });
    tub(1096, 'Container 2');
    g.box(518, 232, 660, 142, P.blueBg, P.blue); g.text('Volume', 548, 274, 34, P.ink, { align: 'left' }); g.text('managed by Docker', 548, 314, 24, P.muted, { align: 'left', w: 500 });
    for (let i = 0; i < N; i++) { const u = seg(t, .5 + i * .35, 1.2 + i * .35), x = 826 + i * 56, p = u < .5 ? [mix(420, 560, u * 2), mix(110, 232, u * 2)] : [mix(560, x, u * 2 - 1), mix(232, 303, u * 2 - 1)]; g.box(x - 20, 283, 40, 40, null, P.blue, 8, 2, [5, 5]); if (u > 0) g.box(p[0] - 20, p[1] - 20, 40, 40, cols[i], null, 8);
      const v = seg(t, 3 + i * .25, 3.8 + i * .25); if (v > 0) { const q = along([[x, 303], [1136, 226], [1246, 130], [1356 + i * 26, 66]], v), s = mix(40, 20, v); g.box(q[0] - s / 2, q[1] - s / 2, s, s, cols[i], null, 5); }
      const w = seg(t, 7.4 + i * .1, 8.2 + i * .1); if (w > 0) { const q = along([[x, 303], [560, 226], [450, 130], [440 + i * 26, 66]], w), s = mix(40, 20, w); g.box(q[0] - s / 2, q[1] - s / 2, s, s, cols[i], null, 5); } } } }; });

/* ---------- push once, pull anywhere ---------- */
demo('registry', ({ ctx, W, H, P }) => { const g = pen(ctx, P), img = (x, y, k = 1) => { g.box(x - 34 * k, y - 38 * k, 68 * k, 76 * k, '#fff', P.ink, 9, 4); for (let i = 0; i < 4; i++) g.box(x - 26 * k, y + (20 - i * 16) * k, 52 * k, 12 * k, layers[i], null, 4); };
  return { dur: 5.5, draw(t) { g.clear(W, H); const u = seg(t, .6, 2.4), v = seg(t, 3, 4.8);
    g.arrow(428, 150, 630, 150); g.arrow(1066, 150, 1268, 150); g.text('docker push', 529, 60, 26, P.ink, { mono: true, w: 650 }); g.text('docker pull', 1167, 60, 26, P.ink, { mono: true, w: 650 });
    g.card(2, 60, 420, 180, '', '', P.blueBg, P.blue); g.card(638, 30, 420, 240, '', '', P.amberBg, P.amber); g.card(1274, 60, 420, 180, '', '', P.greenBg, P.green);
    g.text('Your computer', 160, 134, 32); g.text('builds the image', 160, 174, 25, P.muted, { w: 500 });
    g.text('Docker Hub', 800, 110, 38); g.text('public images', 800, 154, 25, P.muted, { w: 500 }); g.text('private repositories', 800, 190, 25, P.muted, { w: 500 });
    g.text('Another computer', 1536, 134, 32); g.text('runs the image', 1536, 174, 25, P.muted, { w: 500 });
    img(364, 150); if (u > 0) img(mix(364, 1000, u), 150); if (v > 0) img(mix(1000, 1338, v), 150); } }; });
