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

/* ---------- 一行一行走過管線：每一步都真的照指令算 ---------- */
demo('pipe', ({ ctx, W, H, P }) => { const g = pen(ctx, P), w = 236, step = 292, y0 = 78, lh = 28;
  const file = ['red 3', '# note', 'blue 1', 'red 5', 'green 2', 'blue 4'].map((s, id) => ({ s, id }));
  const grep = file.filter(l => !l.s.startsWith('#')), cut = grep.map(l => ({ ...l, s: l.s.split(' ')[0] })), sort = [...cut].sort((a, b) => a.s < b.s ? -1 : a.s > b.s ? 1 : a.id - b.id);
  const uniq = sort.filter((l, i) => !i || l.s !== sort[i - 1].s), cols = [file, grep, cut, sort, uniq, uniq], names = ['file', 'grep', 'cut', 'sort', 'uniq', 'result'];
  const col = s => s[0] === '#' ? P.muted : s.startsWith('red') ? P.rose : s.startsWith('blue') ? P.blue : P.green;
  return { dur: 9.6, draw(t) { g.clear(W, H);
    names.forEach((n, i) => { const x = i * step; g.box(x + 2, 2, w - 4, H - 4, i % 5 ? P.greenBg : P.gray, i % 5 ? P.green : P.line); g.text(n, x + w / 2, 34, 34, P.ink, { mono: i % 5 > 0, w: 650 }); if (i) g.arrow(x - 48, 34, x - 8, 34, P.muted, 4); });
    cols.forEach((c, k) => { const s = k ? .3 + (k - 1) * 1.8 : -9;                          // 第 k 欄的行從第 k-1 欄飛過來
      c.forEach((l, i) => { const u = seg(t, s + i * .16, s + .7 + i * .16); if (u <= 0) return; const j = k ? cols[k - 1].findIndex(q => q.id === l.id) : i, x0 = (k ? k - 1 : 0) * step + 44, x1 = k * step + 44; g.text(l.s, mix(x0, x1, u), mix(y0 + j * lh, y0 + i * lh, u), 25, col(l.s), { align: 'left', mono: true, w: 700 }); }); }); } }; });

/* ---------- 同一個工作，在前景、暫停、背景之間移動 ---------- */
demo('jobs', ({ ctx, W, H, P }) => { const g = pen(ctx, P), S = [[240, 'Foreground', 'holds the terminal', P.greenBg, P.green], [848, 'Stopped', 'paused where it was', P.amberBg, P.amber], [1456, 'Background', 'jobs lists it', P.blueBg, P.blue]];
  const move = [[1.8, 2.5], [4, 4.7], [6.6, 7.6]], run = t => (Math.min(t, 1.8) + Math.max(0, Math.min(t, 6.6) - 4.7) + Math.max(0, t - 7.6)) / 5.7;   // 暫停時進度不動
  return { dur: 9.6, draw(t) { g.clear(W, H); const at = t < 2.15 ? 0 : t < 4.35 ? 1 : t < 7.1 ? 2 : 0, lab = [[544, 146, 'Ctrl-Z', 0], [1152, 146, 'bg', 1], [848, 290, 'fg', 2]];
    const on = i => t > move[i][0] - .5 && t < move[i][1];
    g.arrow(428, 165, 660, 165, on(0) ? P.rose : P.muted, on(0) ? 7 : 4); g.arrow(1036, 165, 1268, 165, on(1) ? P.rose : P.muted, on(1) ? 7 : 4);
    const c3 = on(2) ? P.rose : P.muted; g.line([[1456, 245], [1456, 280], [1450, 296], [1434, 306], [262, 306], [246, 296], [240, 280], [240, 256]], c3, on(2) ? 7 : 4); g.head(240, 245, -Math.PI / 2, c3);
    lab.forEach(([x, y, s, i]) => g.text(s, x, y - 14, 30, on(i) ? P.rose : P.ink, { mono: true, w: 700 }));
    S.forEach(([x, a, b, bg, c], i) => { g.box(x - 180, 88, 360, 154, bg, c, 14, i === at ? 7 : 3); g.text(a, x, 126, 38); g.text(b, x, 164, 26, P.muted, { w: 500 }); });
    let x = S[at][0], y = 208, k = clamp(run(Math.min(t, 9.3))); if (t > move[0][0] && t < move[0][1]) x = mix(240, 848, seg(t, ...move[0])); else if (t > move[1][0] && t < move[1][1]) x = mix(848, 1456, seg(t, ...move[1])); else if (t > move[2][0] && t < move[2][1]) [x, y] = along([[1456, 208], [1456, 306], [240, 306], [240, 208]], seg(t, ...move[2]));
    g.box(x - 130, y - 13, 260, 26, '#fff', P.ink, 13, 3); if (k > .03) g.box(x - 127, y - 10, 254 * k, 20, at === 1 ? '#d98200' : at ? P.blue : P.green, null, 10); } }; });

/* ---------- jq：從巢狀的一大包，挑出需要的欄位 ---------- */
demo('jq', ({ ctx, W, H, P }) => { const g = pen(ctx, P), rows = [0, 1, 2, 3];
  return { dur: 6.4, draw(t) { g.clear(W, H);
    g.box(2, 2, 560, 296, P.blueBg, P.blue); g.text('Weather API', 32, 38, 34, P.ink, { align: 'left', w: 700 }); g.text('one big lump of JSON', 540, 40, 26, P.muted, { align: 'right', w: 500 });
    g.box(728, 60, 300, 180, P.greenBg, P.green); g.text('jq', 878, 128, 50, P.ink, { mono: true, w: 700 }); g.text('query, filter', 878, 184, 28, P.muted, { w: 500 });
    g.box(1194, 2, 500, 296, P.amberBg, P.amber); g.text('Fields you need', 1224, 38, 34, P.ink, { align: 'left', w: 700 }); g.text('one per line', 1670, 40, 26, P.muted, { align: 'right', w: 500 });
    g.arrow(574, 150, 718, 150); g.arrow(1040, 150, 1184, 150);
    rows.forEach(i => { const x = 32 + (i % 2) * 262, y = 72 + (i >> 1) * 110, d = .5 + i * 1.1, fly = seg(t, d, d + 1.6);
      g.text('{', x - 6, y + 48, 84, '#8bb0dc', { align: 'left', mono: true, w: 400 }); g.text('}', x + 226, y + 48, 84, '#8bb0dc', { align: 'right', mono: true, w: 400 });
      [[0, 0, P.rose, 74], [84, 0, '#b9cce2', 58], [0, 34, '#b9cce2', 40], [50, 34, '#b9cce2', 92], [0, 68, P.green, 60], [70, 68, '#b9cce2', 72]].forEach(([dx, dy, c, w]) => { const key = c !== '#b9cce2', x0 = x + 44 + dx, y0 = y + 4 + dy; g.box(x0, y0, w, 22, key && fly > 0 ? '#dfe9f5' : c, null, 6);
        if (key && fly > 0) { const a = c === P.rose, p = along([[x0, y0], [840, 139], [900, 139], [a ? 1230 : 1400, 82 + i * 52]], fly), s = seg(fly, .7, 1); g.box(p[0], p[1], mix(w, a ? 140 : 110, s), mix(22, 30, s), c, null, 7); } }); }); } }; });

/* ---------- SSH 通道：請求穿過去，回應走原路回來 ---------- */
demo('tunnel', ({ ctx, W, H, P }) => { const g = pen(ctx, P), node = (x, y, w, h, s, f, c, z = 34) => { g.box(x, y, w, h, f, c); g.text(s, x + w / 2, y + h / 2, z); };
  const trip = (t, a, y) => { const u = seg(t, a, a + 1.5), v = seg(t, a + 1.7, a + 3.2), p = [[400, 150], [720, 150], [1110, 150], [1350, y]]; if (t < a || t > a + 3.2) return; const q = v > 0 ? along(p, 1 - v) : along(p, u); g.dot(q[0], q[1], 17, v > 0 ? P.green : P.rose, '#fff', 5); };
  return { dur: 7.4, draw(t) { g.clear(W, H);
    g.box(410, 108, 320, 84, '#cfe9de', P.green, 0, 4); g.line([[424, 122], [716, 122]], '#fff', 7); g.text('SSH tunnel', 570, 152, 30, P.green, { w: 700 });
    g.arrow(1132, 128, 1344, 70); g.arrow(1132, 172, 1344, 230);
    node(2, 65, 412, 170, 'Your computer', P.blueBg, P.blue, 36); node(716, 65, 412, 170, 'Host you can SSH to', P.greenBg, P.green, 36); node(1352, 10, 342, 112, 'Internal website', P.amberBg, P.amber); node(1352, 176, 342, 112, 'Internal host', P.amberBg, P.amber);
    trip(t, .4, 66); trip(t, 3.9, 232); } }; });
