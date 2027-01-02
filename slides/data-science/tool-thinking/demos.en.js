/* 這份投影片的計算動畫。每個 demo('名稱') 對應 index.html 裡的 <canvas data-demo="名稱">。 */
(() => {
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const text = (c, s, x, y, size, color, o = {}) => { c.font = `${o.w || 500} ${size}px ${o.mono ? '"JetBrains Mono","Noto Sans TC",monospace' : '"Inter","Noto Sans TC",sans-serif'}`; c.fillStyle = color; c.textAlign = o.a || 'left'; c.textBaseline = o.b || 'alphabetic'; c.fillText(s, x, y); };
const line = (c, pts, color, w = 3, close) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); c.strokeStyle = color; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
const poly = (c, pts, fill, stroke, w = 5) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
const disk = (c, x, y, r, fill, stroke, w = 4) => { c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } };
const box = (c, x, y, w, h, r, fill, stroke, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
/* 圖片載入後，用最後一次的時間重畫 */
const withPics = (srcs, make) => { const last = [], im = srcs.map(s => { const i = new Image(); i.src = s; i.onload = () => last.length && d.draw(...last); return i; }); const d = make(im), f = d.draw; d.draw = (...a) => { last.splice(0, 9, ...a); if (im.every(i => i.complete && i.naturalWidth)) f(...a); }; return d; };
const field = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), im = x.createImageData(w, h); f(im.data, w, h); x.putImageData(im, 0, 0); return cv; };
/* 小人：x, y 是腳底中心 */
const blob = (c, x, y, h, color, o = {}) => { const w = h * .46; c.save(); c.translate(x, y); if (o.rot) { c.translate(0, -h / 2); c.rotate(o.rot); c.translate(0, h / 2); } const lw = Math.max(2, h * .03);
  c.beginPath(); c.moveTo(-w / 2, -h * .08); c.lineTo(-w / 2, -h * .62); c.bezierCurveTo(-w / 2, -h * 1.05, w / 2, -h * 1.05, w / 2, -h * .62); c.lineTo(w / 2, -h * .08); c.quadraticCurveTo(w / 2, 0, w / 2 - h * .08, 0); c.lineTo(-w / 2 + h * .08, 0); c.quadraticCurveTo(-w / 2, 0, -w / 2, -h * .08); c.closePath(); c.fillStyle = color; c.fill(); c.strokeStyle = '#142b28'; c.lineWidth = lw; c.stroke();
  const s = o.look ?? .05; disk(c, w * (s - .17), -h * .62, h * .035, '#142b28'); disk(c, w * (s + .2), -h * .62, h * .035, '#142b28'); c.beginPath(); c.arc(w * (s + .015), -h * .53, h * .07, .3, Math.PI - .3); c.lineWidth = lw * .8; c.stroke(); c.restore(); };
/* 鴿子：x, y 是腳底中心，h 是身高 */
const pigeon = (c, x, y, h) => { c.save(); c.translate(x, y); c.scale(h / 210, h / 210); c.translate(-150, -240); c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = '#c9552f'; c.lineWidth = 9; for (const fx of [128, 162]) { c.beginPath(); c.moveTo(fx, 200); c.lineTo(fx, 236); c.moveTo(fx - 16, 238); c.lineTo(fx + 20, 238); c.stroke(); }
  c.strokeStyle = '#142b28'; c.lineWidth = 6; const P = d => new Path2D(d);
  let b = P('M22 196 L74 172 C62 120 118 86 168 96 C186 74 184 34 218 32 C246 30 262 50 258 76 C254 112 250 140 236 166 C218 206 164 216 126 206 L30 214 C16 214 12 202 22 196Z'); c.fillStyle = '#93a9ba'; c.fill(b); c.stroke(b);
  c.fillStyle = '#5fa58f'; c.fill(P('M182 88 C202 96 232 98 254 90 C252 104 250 116 246 128 C222 134 190 124 176 100Z'));
  let w = P('M88 150 C124 116 182 126 200 154 C182 188 126 194 66 190Z'); c.fillStyle = '#6d8598'; c.fill(w); c.stroke(w); c.lineWidth = 7; c.stroke(P('M112 160 L160 172 M96 174 L140 184'));
  c.lineWidth = 5; let k = P('M257 66 L290 82 L256 92Z'); c.fillStyle = '#e8a13c'; c.fill(k); c.stroke(k); disk(c, 230, 62, 11, '#fff', '#142b28', 4); disk(c, 232, 62, 5, '#142b28'); c.restore(); };

/* ---------- The enemy's gate is down：同一個房間，換一個方向 ---------- */
demo('gate', ({ ctx: c, W, H, P }) => ({ dur: 5.2, draw(t) {
  c.clearRect(0, 0, W, H); const turn = seg(t, 1.1, 2.4), rot = seg(t, 2.7, 4.2) * Math.PI / 2, R = 224, cx = W / 2, cy = H / 2;
  c.save(); c.translate(cx, cy); c.rotate(rot); box(c, -R, -R, 2 * R, 2 * R, 26, P.gray, P.ink, 6);
  c.save(); c.beginPath(); c.roundRect(-R, -R, 2 * R, 2 * R, 26); c.clip(); c.strokeStyle = P.line; c.lineWidth = 2; for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(i * 64, -R); c.lineTo(i * 64, R); c.moveTo(-R, i * 64); c.lineTo(R, i * 64); c.stroke(); } c.restore();
  box(c, R - 14, -70, 28, 140, 8, P.rose, P.ink, 6); box(c, -R - 14, -70, 28, 140, 8, P.green, P.ink, 6);
  for (const [x, y] of [[60, -40], [96, 110], [-40, -10]]) box(c, x - 26, y - 26, 52, 52, 8, '#c6dcf3', P.ink, 5);
  const go = seg(t, 3.0, 5.2) * 70; [[-168, -120], [-150, 62], [-104, 164]].forEach(([x, y], i) => { c.save(); c.translate(x + go * (i ? 1 : .7), y); c.rotate(-turn * Math.PI / 2); blob(c, 0, 42, 84, ['#bfe0d3', '#f3dba8', '#dccff2'][i]); c.restore(); }); c.restore();
  const g = [cx + Math.cos(rot) * (R + 40), cy + Math.sin(rot) * (R + 40)]; c.save(); c.translate(...g); c.rotate((1 - seg(t, 2.7, 4.2)) * Math.PI / 2); text(c, 'Enemy’s gate', 0, 0, 30, P.rose, { a: 'center', b: 'middle', w: 700 }); c.restore(); } }));

/* ---------- 同樣的觀測，兩種心智模型（圓軌道近似） ---------- */
demo('planets', ({ ctx: c, W, H, P }) => { const A = [['Venus', .7233, .6152, P.violet], ['Mars', 1.5237, 1.8808, P.rose]], pos = (a, T, y) => { const w = 2 * Math.PI * y / T; return [a * Math.cos(w), -a * Math.sin(w)]; }, S = 118, L = [W * .25, H / 2 + 14], R = [W * .75, H / 2 + 14], N = 900, Y = 7.45;
  return { dur: 9, draw(t) { c.clearRect(0, 0, W, H); const y = Y * clamp(t / 9), n = Math.max(2, Math.round(N * y / Y)), e = pos(1, 1, y);
    text(c, 'Earth at the center', L[0], 26, 30, P.ink, { a: 'center', w: 700 }); text(c, 'Sun at the center', R[0], 26, 30, P.ink, { a: 'center', w: 700 });
    line(c, [[W / 2, 40], [W / 2, H - 6]], P.line, 3);
    for (const [name, a, T, col] of A) { const tr = []; for (let i = 0; i <= n; i++) { const q = y * i / n, p = pos(a, T, q), g = pos(1, 1, q); tr.push([L[0] + S * (p[0] - g[0]), L[1] + S * (p[1] - g[1])]); } c.globalAlpha = .75; line(c, tr, col, 3); c.globalAlpha = 1;
      const [x, z] = tr[n]; disk(c, x, z, 11, col, P.ink); disk(c, R[0], R[1], S * a, null, col, 3); const p = pos(a, T, y); disk(c, R[0] + S * p[0], R[1] + S * p[1], 11, col, P.ink); text(c, name, R[0] + S * p[0] + 18, R[1] + S * p[1] - 14, 24, col, { w: 700 }); text(c, name, x + 18, z - 14, 24, col, { w: 700 }); }
    disk(c, ...L, 14, P.blue, P.ink); text(c, 'Earth', L[0] + 18, L[1] + 34, 24, P.blue, { w: 700 }); disk(c, L[0] + S * -e[0], L[1] + S * -e[1], 16, '#ffd76a', P.ink); text(c, 'Sun', L[0] - S * e[0] + 20, L[1] - S * e[1] + 32, 24, P.amber, { w: 700 });
    disk(c, ...R, 20, '#ffd76a', P.ink); disk(c, R[0], R[1], S, null, P.blue, 3); disk(c, R[0] + S * e[0], R[1] + S * e[1], 12, P.blue, P.ink); text(c, 'Earth', R[0] + S * e[0] + 18, R[1] + S * e[1] + 30, 24, P.blue, { w: 700 });
    text(c, `Year ${y.toFixed(1)}`, W / 2 + 22, H - 14, 26, P.muted); } }; });

/* ---------- Impossible Dovetail Box：沿對角線滑開 ---------- */
demo('dovetail', ({ ctx: c, W, H, P }) => {
  const S = 250, z0 = .5, zt = .26, a = .13, b = .19;
  return { dur: 3.4, draw(t) { draw(.62 * seg(t, .5, 2.6)); },
    final() { draw(.62); } };
  function draw(d) { c.clearRect(0, 0, W, H); const ox = W / 2 - 90, oy = 210, q = (x, y, z) => [ox + (x - y) * S * .87, oy + (x + y) * S * .5 - (z - .5) * S * .95];
    const wood = '#f6dfb8', wd = '#e7c48d', wdd = '#d3a866', red = '#c94a5b', rd = '#a83447', rdd = '#8c2738', K = P.ink, dark = '#6f5230';
    poly(c, [q(0, 0, .5), q(1, 0, .5), q(1, 1, .5), q(0, 1, .5)], wood, K); poly(c, [q(.5 - a, 1, .5), q(.5 + a, 1, .5), q(1, .5 + a, .5), q(1, .5 - a, .5)], dark, K, 4); poly(c, [q(0, .5 - a, .5), q(0, .5 + a, .5), q(.5 + a, 0, .5), q(.5 - a, 0, .5)], dark, K, 4);
    poly(c, [q(0, 1, .5), q(1, 1, .5), q(1, 1, 0), q(0, 1, 0)], wd, K); poly(c, [q(1, 1, .5), q(1, 0, .5), q(1, 0, 0), q(1, 1, 0)], wdd, K);
    poly(c, [q(.5 - a, 1, .5), q(.5 + a, 1, .5), q(.5 + b, 1, zt), q(.5 - b, 1, zt)], d < .02 ? rd : dark, K, 4); poly(c, [q(1, .5 + a, .5), q(1, .5 - a, .5), q(1, .5 - b, zt), q(1, .5 + b, zt)], rdd, K, 4);
    const y = .5 - d, x = 1 + d; if (d > .01) { poly(c, [q(x, y + b, zt), q(x, y + a, .5), q(1, .5 + a, .5), q(1, .5 + b, zt)], rd, K, 4); poly(c, [q(x, y + a, .5), q(x, y - a, .5), q(x, y - b, zt), q(x, y + b, zt)], rdd, K, 4); }
    const u = (X, Y, Z) => q(X + d, Y - d, Z); poly(c, [u(0, 1, 1), u(1, 1, 1), u(1, 1, .5), u(0, 1, .5)], rd, K); poly(c, [u(1, 1, 1), u(1, 0, 1), u(1, 0, .5), u(1, 1, .5)], rdd, K); poly(c, [u(0, 0, 1), u(1, 0, 1), u(1, 1, 1), u(0, 1, 1)], red, K);
    if (d < .02) { c.save(); poly(c, [q(.5 - a, 1, .5), q(.5 + a, 1, .5), q(.5 + b, 1, zt), q(.5 - b, 1, zt)], rd); line(c, [q(.5 - a, 1, .5), q(.5 - b, 1, zt), q(.5 + b, 1, zt), q(.5 + a, 1, .5)], K, 4); poly(c, [q(1, .5 + a, .5), q(1, .5 - a, .5), q(1, .5 - b, zt), q(1, .5 + b, zt)], rdd); line(c, [q(1, .5 + a, .5), q(1, .5 + b, zt), q(1, .5 - b, zt), q(1, .5 - a, .5)], K, 4); c.restore(); }
    if (d > .55) { const m = u(1, .5, 1.0); line(c, [[m[0] - 60, m[1] - 92], [m[0] + 60, m[1] - 92]], P.green, 7); line(c, [[m[0] + 40, m[1] - 110], [m[0] + 60, m[1] - 92], [m[0] + 40, m[1] - 74]], P.green, 7); } } });

/* ---------- 鴿子為什麼這麼大：針孔相機 ---------- */
demo('pigeon', ({ ctx: c, W, H, P }) => { const vh = 400, f = 560, hor = 150, D = 10, hp = .33, hm = 1.7, cam = 1.6, wall = 1.3;
  return { dur: 7, draw(t) { const d = Math.exp(mix(Math.log(.8), Math.log(9), seg(t, .6, 3) - seg(t, 4, 6.4))); c.clearRect(0, 0, W, H);
    c.save(); c.beginPath(); c.roundRect(2, 2, W - 4, vh - 4, 18); c.clip(); c.fillStyle = P.blueBg; c.fillRect(0, 0, W, hor); c.fillStyle = '#e9ecea'; c.fillRect(0, hor, W, vh);
    for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#dfe7e4' : '#eef3f1'; c.fillRect(i * 150, 0, 110, hor + 22); }
    const yf = hor + f * cam / D; [[-2.6, 0], [1.3, 1], [2.3, 2], [4.6, 3], [6, 0]].forEach(([x, i]) => blob(c, W / 2 + f * x / D * 1.0, yf + 8, f * hm / D, ['#bfe0d3', '#f3dba8', '#c6dcf3', '#f2c9cf'][i]));
    const px = W * .36, feet = hor + f * (cam - wall) / d, ww = f * .5 / d; box(c, px - ww / 2, feet, ww, f * wall / d + 6, 4, '#cfc6b8', P.ink, 4); pigeon(c, px, feet + 3, f * hp / d * 1.05); c.restore(); box(c, 2, 2, W - 4, vh - 4, 18, null, P.ink, 5);
    text(c, 'Photo', W - 24, 40, 26, P.muted, { a: 'right', w: 700 });
    const y0 = vh + 92, x0 = 90, S = (W - 210) / D; line(c, [[x0, y0], [x0 + D * S, y0]], P.line, 4); poly(c, [[x0 + 8, y0], [x0 + D * S, y0 - 48], [x0 + D * S, y0 + 48]], '#edf4fc'); box(c, x0 - 62, y0 - 22, 48, 44, 8, P.ink); box(c, x0 - 16, y0 - 11, 20, 22, 4, P.ink);
    for (const k of [-32, 0, 32]) disk(c, x0 + D * S, y0 + k, 13, '#f3dba8', P.ink); disk(c, x0 + d * S, y0, 13, '#93a9ba', P.ink); text(c, 'pigeon', x0 + d * S, y0 - 24, 25, P.ink, { a: 'center', w: 700 }); text(c, 'person', x0 + D * S + 26, y0 + 8, 25, P.ink, { w: 700 }); text(c, 'camera', x0 - 38, y0 + 52, 25, P.ink, { a: 'center', w: 700 });
    text(c, `Pigeon at ${d.toFixed(1)} m: in the photo, ${((hp / d) / (hm / D)).toFixed(1)}× as tall as the person`, W / 2, H - 14, 30, P.green, { a: 'center', w: 700 }); } }; });

/* ---------- NumPy 切片：照著課堂的程式一行一行貼 ---------- */
demo('slice', ({ ctx: c, W, H, P }) => { const w = 800, h = 600, a = new Float32Array(w * h * 3), at = (y, x) => (y * w + x) * 3;
  for (let y = 200; y < 300; y++) for (let x = 400; x < 500; x++) a[at(y, x) + 1] = 1;
  for (let y = 300; y < 400; y++) for (let x = 400; x < 500; x++) if ((x - 450) ** 2 + (y - 350) ** 2 < 2500) a[at(y, x)] = 1;
  for (let y = 200; y < 300; y++) for (let x = 300; x < 400; x++) if (Math.abs(y - 250) < 10 || Math.abs(x - 350) < 10) a[at(y, x) + 2] = 1;
  for (let y = 300; y <= 400; y++) for (let x = 300; x < 400; x++) if (y >= 350 - .5 * (x - 300) && y <= 350 + (x - 300) && y <= 400 - 2 * (x - 350)) a.fill(1, at(y, x), at(y, x) + 3);
  const cp = (dy, dx, sy, sx, n, ch = [[0, 0], [1, 1], [2, 2]], m = n) => () => { const s = a.slice(); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [p, q] of ch) a[at(dy(i), dx(j)) + p] = s[at(sy(i, j), sx(i, j)) + q]; }, u = (o, k = 1) => i => o + k * i, U = (o, k = 1) => i => o + k * i, V = (o, k = 1) => (i, j) => o + k * j;
  const ops = [
    ['img[0:100, 0:100]   = img[300:400, 400:500]', cp(u(0), u(0), U(300), V(400), 100), [300, 400, 100], [0, 0, 100]],
    ['img[0:100, 100:200] = img[200:300, 300:400]', cp(u(0), u(100), U(200), V(300), 100), [200, 300, 100], [0, 100, 100]],
    ['img[0:100, 200:300] = img[250:350, 350:450]', cp(u(0), u(200), U(250), V(350), 100), [250, 350, 100], [0, 200, 100]],
    ['img[0:100, 300:400] = img[300:400, 400:300:-1]', cp(u(0), u(300), U(300), V(400, -1), 100), [300, 300, 100], [0, 300, 100]],
    ['img[0:100, 400:500] = img[400:300:-1, 300:400]', cp(u(0), u(400), U(400, -1), V(300), 100), [300, 300, 100], [0, 400, 100]],
    ['img[0:100, 500:600] = img[400:300:-1, 400:300:-1]', cp(u(0), u(500), U(400, -1), V(400, -1), 100), [300, 300, 100], [0, 500, 100]],
    ['img[0:100, 600:700] = img[200:400:2, 300:500:2]', cp(u(0), u(600), U(200, 2), V(300, 2), 100), [200, 300, 200], [0, 600, 100]],
    ['img[100:300:2, 0:200:2] = img[300:400, 300:400]', cp(u(100, 2), u(0, 2), U(300), V(300), 100), [300, 300, 100], [100, 0, 200]],
    ['img[101:300:2, 0:200:2] = img[200:300, 300:400]', cp(u(101, 2), u(0, 2), U(200), V(300), 100), [200, 300, 100], [100, 0, 200]],
    ['img[100:300:2, 1:200:2] = img[300:400, 400:500]', cp(u(100, 2), u(1, 2), U(300), V(400), 100), [300, 400, 100], [100, 0, 200]],
    ['img[101:300:2, 1:200:2] = img[200:300, 400:500]', cp(u(101, 2), u(1, 2), U(200), V(400), 100), [200, 400, 100], [100, 0, 200]],
    ['img[300:500, 0:200] = np.transpose(|    img[200:400, 300:500], axes=[1,0,2])', cp(u(300), u(0), (i, j) => 200 + j, (i, j) => 300 + i, 200), [200, 300, 200], [300, 0, 200]],
    ['img[100:300, 500:700] = \\|    img[300:500, 0:200][:, ::-1]', cp(u(100), u(500), U(300), V(199, -1), 200), [300, 0, 200], [100, 500, 200]],
    ['img[100:200, 200:300, 1]  = img[300:400, 400:500, 0]', cp(u(100), u(200), U(300), V(400), 100, [[1, 0]]), [300, 400, 100], [100, 200, 100]],
    ['img[100:200, 300:400, :2] = img[300:400, 300:400, :2]', cp(u(100), u(300), U(300), V(300), 100, [[0, 0], [1, 1]]), [300, 300, 100], [100, 300, 100]]];
  const snap = () => field(w / 2, h / 2, (o) => { for (let y = 0; y < h / 2; y++) for (let x = 0; x < w / 2; x++) for (let k = 0; k < 4; k++) o[(y * w / 2 + x) * 4 + k] = k == 3 ? 255 : 63.75 * (a[at(2 * y, 2 * x) + k] + a[at(2 * y + 1, 2 * x) + k] + a[at(2 * y, 2 * x + 1) + k] + a[at(2 * y + 1, 2 * x + 1) + k]); });
  const S = [snap()]; for (const o of ops) { o[1](); S.push(snap()); }
  const k = .95, X = 2, Y = 34, tx = 806, per = .8;
  return { dur: ops.length * per + .8, draw(t) { c.clearRect(0, 0, W, H); const i = Math.min(ops.length, Math.floor(t / per)), u = t / per - i, o = ops[i]; c.drawImage(S[Math.min(ops.length, i + (u > .55 ? 1 : 0))], X, Y, w * k, h * k); c.strokeStyle = '#ffffff55'; c.lineWidth = 1.5; for (let g = 100; g < 800; g += 100) line(c, [[X + g * k, Y], [X + g * k, Y + h * k]], '#ffffff66', 1.5); for (let g = 100; g < 600; g += 100) line(c, [[X, Y + g * k], [X + w * k, Y + g * k]], '#ffffff66', 1.5);
    if (o) { const [sy, sx, sn] = o[2], [dy, dx, dn] = o[3], m = seg(u, .1, .55); c.strokeStyle = '#6db7ff'; c.lineWidth = 7; c.strokeRect(X + sx * k, Y + sy * k, sn * k, sn * k); c.strokeStyle = '#ffc93c'; c.strokeRect(X + mix(sx, dx, m) * k, Y + mix(sy, dy, m) * k, mix(sn, dn, m) * k, mix(sn, dn, m) * k); }
    let y = 56; ops.forEach((q, j) => { const L = q[0].split('|'), on = j === i, past = j < i; if (on) box(c, tx - 14, y - 25, W - tx + 12, L.length * 35 + 2, 8, P.amberBg, '#f3dba8', 2); L.forEach(s => { text(c, s, tx, y, 24.5, on ? P.ink : past ? '#0b5f4e' : '#8aa39c', { mono: 1, w: on ? 700 : 400 }); y += 35; }); }); } }; });

/* ---------- 愛心 ---------- */
demo('heart', ({ ctx: c, W, H, P }) => { const w = 400, h = 300, F = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = (2 * x - 400) / 200, Y = -(2 * y - 300) / 200; F[y * w + x] = (X * X + Y * Y - 1) ** 3 - X * X * Y * Y * Y; }
  const pic = th => field(w, h, o => { for (let i = 0; i < w * h; i++) { const on = F[i] < th; o[4 * i] = on ? 255 : 0; o[4 * i + 1] = o[4 * i + 2] = 0; o[4 * i + 3] = 255; } });
  return { dur: 3.6, draw(t) { const th = -1.05 * Math.pow(1 - seg(t, .3, 3.3), 2.2); c.clearRect(0, 0, W, H); const L = 64, k = (W - L - 30) / 400, hh = 300 * k; c.imageSmoothingEnabled = true; c.save(); c.translate(0, 14); c.drawImage(pic(th), L, 6, 400 * k, hh);
    for (let g = 0; g <= 800; g += 200) { line(c, [[L + g * k / 2, 6], [L + g * k / 2, 6 + hh]], '#ffffff55', 1.5); text(c, g, L + g * k / 2, hh + 38, 22, P.muted, { a: 'center' }); } for (let g = 0; g <= 600; g += 200) { line(c, [[L, 6 + g * k / 2], [L + 400 * k, 6 + g * k / 2]], '#ffffff55', 1.5); text(c, g, L - 10, 14 + g * k / 2, 22, P.muted, { a: 'right' }); }
    text(c, `(X²+Y²-1)³ - X²Y³ < ${th > -.005 ? '0' : th.toFixed(2)}`, L + 200 * k, hh + 84, 28, P.rose, { a: 'center', mono: 1, w: 700 }); c.restore(); } }; });

/* ---------- 用不等式畫臉 ---------- */
const face = (stage, smile = .0035, open = 0) => field(300, 350, (o, w, h) => { const ex = 200, ey = 340, sk = [255, 231, 214]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = 2 * i, y = 2 * j, m = Math.min(x, 600 - x), put = v => col = v; let col = [150, 158, 156];
  const jaw = y < 330 ? 1 - ((y - 330) / 290) ** 2 : 1 - ((y - 330) / 270) ** 2 * .72 - ((y - 330) / 270) ** 6 * .28; if (jaw > 0 && Math.abs(x - 300) < 225 * Math.sqrt(jaw)) put(sk);
  if (stage > 1 && (m - 150) ** 2 + 2.2 * (y - 430) ** 2 < 34 ** 2) put([250, 200, 190]);
  if (stage > 0 && (m - ex) ** 2 + .6 * (y - ey) ** 2 < 40 ** 2) put([255, 255, 255]);
  const iris = (m - ex - 5) ** 2 + .5 * (y - ey - 5) ** 2, pupil = .8 * (y - ey + 10) ** 2 + (m - ex - 5) ** 2;
  if (stage > 1 && iris < 30 ** 2) put([0, 0, 0]); if (stage > 1 && iris < 24 ** 2) put([38, 64, 115]); if (stage > 2 && pupil < 20 ** 2) put([0, 0, 0]);
  if (stage > 3 && 1.4 * (y - ey - 27) ** 2 + (m - ex - 5) ** 2 < 12 ** 2) put([166, 191, 230]); if (stage > 3 && (1.4 * (y - ey + 25) ** 2 + (x - ex + 10) ** 2 < 100 || 1.4 * (y - ey + 25) ** 2 + (x - 400 + 10) ** 2 < 100)) put([255, 255, 255]);
  if (stage > 4) { const b = y - 262 - .004 * (m - 190) ** 2; if (Math.abs(b) < 4 && Math.abs(m - 190) < 48) put([92, 70, 62]); const dx = x - 300, r = 46, u = 478 - smile * dx * dx, l = u + open * (1 - dx * dx / r / r); if (Math.abs(dx) < r && y > u - 2.5 && y < l + 2.5) put(open > 6 && y > u + 1 && y < l - 1 ? [186, 74, 80] : [92, 54, 54]); }
  const q = (j * w + i) * 4; o[q] = col[0]; o[q + 1] = col[1]; o[q + 2] = col[2]; o[q + 3] = 255; } });
demo('face', ({ ctx: c, W, H, P }) => { const S = [0, 1, 2, 3, 4].map(s => face(s)); return { dur: 7, draw(t) { c.clearRect(0, 0, W, H); const s = Math.floor(t / .8); let f = S[Math.min(s, 4)]; if (s >= 5) { const u = t - 4; f = face(5, .0035 * Math.cos(u * 2.1), 24 * (1 - Math.cos(u * 4.19)) * (u < 3 ? 1 : 0)); } c.drawImage(f, 0, 0, W, H); } }; });
demo('faces', ({ ctx: c, W, H }) => { const n = [6, 4], cw = W / n[0], ch = H / n[1], F = []; for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) F.push(face(5, .0055 - .0037 * r, 11 * q)); return { dur: 3, draw(t) { c.clearRect(0, 0, W, H); F.forEach((f, i) => { const a = clamp(t * 11 - i); if (!a) return; c.globalAlpha = a; c.drawImage(f, 9, 15, 282, 290, (i % 6) * cw + 3, Math.floor(i / 6) * ch + 3, cw - 6, ch - 6); c.globalAlpha = 1; }); } }; });

/* ---------- 魔法陣 ---------- */
demo('magic', ({ ctx: c, W, H, P }) => { const S = H / 2 - 14, k = S / 1.36, circ = r => Array.from({ length: 121 }, (_, i) => [r * Math.cos(i / 60 * Math.PI), r * Math.sin(i / 60 * Math.PI)]), star = (n, s, r, o = -Math.PI / 2) => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos(o + i * s * 2 * Math.PI / n), r * Math.sin(o + i * s * 2 * Math.PI / n)]);
  const L = [circ(1.32), circ(1), circ(.72), star(5, 2, .72), star(4, 1, 1), star(4, 1, 1, -Math.PI / 4)], W8 = 'THINKING'; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4; L.push(circ(.14).map(([x, y]) => [x + 1.16 * Math.cos(a), y + 1.16 * Math.sin(a)])); }
  const all = (c, cx, cy, u, col, lw) => { const tot = L.length; L.forEach((p, i) => { const q = clamp(u * (tot * .55 + 1) - i * .55); if (q <= 0) return; const m = Math.max(2, Math.ceil(q * p.length)); line(c, p.slice(0, m).map(([x, y]) => [cx + x * k, cy + y * k]), col, lw); }); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4; if (u > (i + 7) / 15) text(c, W8[i], cx + 1.16 * k * Math.cos(a), cy + 1.16 * k * Math.sin(a) + 2, k * .16, col, { a: 'center', b: 'middle', w: 700 }); } };
  return { dur: 6, draw(t) { c.clearRect(0, 0, W, H); const u = clamp(t / 3.4), g = seg(t, 3.5, 5.8), A = [W * .25, H / 2], B = [W * .75, H / 2]; all(c, ...A, u, P.rose, 4); if (g > 0) { c.globalAlpha = g; box(c, W / 2 + 14, 2, W / 2 - 16, H - 4, 18, '#0c1220'); c.save(); c.shadowColor = '#7ff0e4'; c.shadowBlur = 46 * g; all(c, ...B, 1, '#8ff3e8', 9); c.shadowBlur = 20; all(c, ...B, 1, '#dffffb', 5); c.restore(); all(c, ...B, 1, '#ffffff', 2.5); c.globalAlpha = 1; } } }; });

/* ---------- 點陣圖就是訓練資料 ---------- */
const SN = `.................................
.................................
......................kk...kk....
.....................kwwk.kwwk...
.........kkkkkkk.....kwkk.kwkk...
.......kkaaaaaaakk....kk...kk....
......kaaaccccaaabk...kpk..kpk...
.....kaaccaaaaaaabbk...kpk.kpk...
....kaacaaaakkkaaabbk..kpk.kpk...
....kacaaakkbbbkaaabk..kpkkppk...
...kaacaakbbaaabkaabbk.kppppppk..
...kacaaakbaaakabkaabk.kpppkppkk.
...kaaaaakbakkaabkaabkkppppppppk.
...kaaaaakbbkkbbbkabbkppppprrppk.
...kaaaaaakbbbbbkaabbkpppppprppk.
...kbaaaaaakkkkkaaabbkpppkkkppk..
....kbaaaaaaaaaaaabbkppppppppk...
....kbbaaaaaaaaaabbbkpppppppk....
.....kbbbaaaaaabbbbkpppppppk.....
...kkkkbbbbbbbbbbbkppppppppk.....
.kkpppkkkbbbbbbkkkppppppppqk.....
kppppppppkkkkkkppppppppppqqk.....
kqqqqqqqqqqqqqqqqqqqqqqqqqk......
.kkkkkkkkkkkkkkkkkkkkkkkkk.......
.................................`.split('\n'), SC = { '.': 'rgb(207,224,232)', k: 'rgb(27,32,51)', w: '#fff', a: 'rgb(232,138,42)', b: 'rgb(196,96,24)', c: 'rgb(255,190,92)', p: 'rgb(150,205,120)', q: 'rgb(96,160,84)', r: 'rgb(226,84,96)' };
demo('depix', ({ ctx: c, W, H, P }) => withPics(['img/snail-svm.webp'], ([im]) => ({ dur: 6.4, draw(t, step) { const s = Math.min(W / 33, H / 25), x0 = (W - 33 * s) / 2, sh = seg(t, 1, 2.3), sw = seg(t, 3, 5.8), X = x0 + sw * 33 * s; c.clearRect(0, 0, W, H); c.fillStyle = P.gray; c.fillRect(x0, 0, 33 * s, 25 * s);
  SN.forEach((r, j) => [...r].forEach((q, i) => { const cx = x0 + (i + .5) * s, cy = (j + .5) * s; if (cx < X - s) return; c.fillStyle = SC[q]; if (sh <= 0) c.fillRect(cx - s / 2 - .4, cy - s / 2 - .4, s + .8, s + .8); else { const r = mix(s / 2 + .4, s * .27, sh); c.beginPath(); c.roundRect(cx - r, cy - r, 2 * r, 2 * r, r * sh); c.fill(); if (sh > .9) { c.strokeStyle = '#56716a'; c.lineWidth = 1.2; c.stroke(); } } }));
  if (sw > 0) { c.imageSmoothingEnabled = true; c.drawImage(im, 0, 0, im.width * sw, im.height, x0, 0, 33 * s * sw, 25 * s); if (sw < 1) line(c, [[X, 0], [X, H]], P.rose, 5); } } })));

/* ---------- SVM 的 gamma、神經網路的訓練（畫面由 scikit-learn 算好，見 img/） ---------- */
const chart = (c, P, x, y, w, h, rec, i, o) => { const lx = v => x + w * (Math.log(v) - Math.log(rec[0][0])) / (Math.log(rec.at(-1)[0]) - Math.log(rec[0][0])), ly = v => y + h * (1 - (v - o.lo) / (1 - o.lo)); for (let g = 0; g < 3; g++) { const v = mix(o.lo, 1, g / 2); line(c, [[x, ly(v)], [x + w, ly(v)]], P.line, 2); text(c, Math.round(v * 100) + '%', x - 14, ly(v) + 9, 24, P.muted, { a: 'right' }); } o.ticks.forEach(v => { line(c, [[lx(v), y + h], [lx(v), y + h + 8]], P.muted, 2); text(c, v, lx(v), y + h + 38, 24, P.muted, { a: 'center' }); }); line(c, rec.map(r => [lx(r[0]), ly(r[1])]), o.faint, 4); disk(c, lx(rec[i][0]), ly(rec[i][1]), 13, o.col, P.ink); text(c, o.xl, x + w / 2, y + h + 78, 26, P.muted, { a: 'center' }); text(c, 'Training points it gets right', x, y - 26, 26, P.muted); };
const SVF = [[0.0003, 0.6912], [0.001, 0.745], [0.002, 0.8095], [0.004, 0.8424], [0.008, 0.8761], [0.015, 0.9178], [0.03, 0.9726], [0.06, 0.9939], [0.12, 1.0], [0.2, 1.0], [0.35, 1.0], [0.7, 1.0], [1.5, 1.0], [4, 1.0], [12, 1.0]], NNF = [[1, 0.3879], [5, 0.6218], [10, 0.6938], [20, 0.7217], [30, 0.8048], [45, 0.847], [65, 0.8708], [90, 0.8948], [130, 0.9304], [180, 0.9462], [250, 0.9658], [350, 0.9811], [500, 0.9918], [900, 1.0]];
demo('svm', ({ ctx: c, W, H, P }) => withPics(['img/snail-svf.webp'], ([im]) => ({ dur: 8, draw(t) { const n = SVF.length, seq = [...Array(n).keys(), 13, 12, 11, 10], i = seq[Math.min(seq.length - 1, Math.floor(t / 8 * seq.length))], fh = im.height / n, w = 858, h = 650; c.clearRect(0, 0, W, H); c.drawImage(im, 0, i * fh + .5, im.width, fh - 1, 0, 0, w, h); chart(c, P, 1010, 270, W - 1040, 250, SVF, i, { lo: .5, ticks: [.001, .01, .1, 1, 10], xl: 'gamma', col: P.rose, faint: P.muted }); text(c, `gamma = ${SVF[i][0]}`, 940, 70, 46, P.ink, { w: 700 }); text(c, i < 7 ? 'Too smooth, the details still merge' : i > 11 ? 'Each point minds only its neighbors' : 'The outline is just right', 940, 130, 34, i < 7 || i > 11 ? P.amber : P.green, { w: 700 }); } })));
demo('nn', ({ ctx: c, W, H, P }) => withPics(['img/snail-nnf.webp'], ([im]) => ({ dur: 8, draw(t) { const n = NNF.length, i = Math.min(n - 1, Math.floor(t / 7.4 * n)), fh = im.height / n, w = 858, h = 650; c.clearRect(0, 0, W, H); c.drawImage(im, 0, i * fh + .5, im.width, fh - 1, 0, 0, w, h); chart(c, P, 1010, 270, W - 1040, 250, NNF, i, { lo: 0, ticks: [1, 10, 100, 900], xl: 'Training iterations', col: P.violet, faint: P.muted }); text(c, `Iteration ${NNF[i][0]}`, 940, 70, 46, P.ink, { w: 700 }); text(c, `${(NNF[i][1] * 100).toFixed(1)}% of the training points right`, 940, 130, 34, P.violet, { w: 700 }); } })));

/* ---------- 用手轉方塊 ---------- */
demo('leap', ({ ctx: c, W, H, P }) => ({ dur: 7, draw(t) { c.clearRect(0, 0, W, H); const u = clamp(t / 7), hx = Math.sin(u * 2 * Math.PI * 1.25 + 0), ang = .6 + 1.5 * hx, tilt = .42, X = W * .42, Y = H * .56, S = 118, ca = Math.cos(ang), sa = Math.sin(ang), ct = Math.cos(tilt), st = Math.sin(tilt);
  poly(c, [[W * .12, H * .78], [W * .88, H * .78], [W * .99, H - 8], [W * .01, H - 8]], '#e4ebe8', P.ink, 5); c.save(); c.globalAlpha = .18; c.beginPath(); c.ellipse(X, H * .86, 170, 30, 0, 0, 7); c.fillStyle = P.ink; c.fill(); c.restore();
  const pr = ([x, y, z]) => { const a = x * ca + z * sa, b = -x * sa + z * ca; return [X + S * a, Y - S * (y * ct - b * st), y * st + b * ct]; }, C = ['#d8405a', '#2e9e6e', '#2d6fd0'];
  const F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]]];
  F.forEach(([a, b, n], f) => { const z = pr(n)[2]; if (z <= .02) return; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const p = (s, v) => pr([0, 1, 2].map(k => a[k] * (s * 2 / 3 - 1) + b[k] * (v * 2 / 3 - 1) + n[k])); poly(c, [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], C[(i + j + f) % 3], P.ink, 5); } });
  const x = X + 246 + hx * 66, y = H * .36; c.save(); c.translate(x, y); c.rotate(-.35 + hx * .15); c.lineJoin = c.lineCap = 'round'; for (const [w, col] of [[42, P.ink], [31, '#f6d3b4']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); [[-150, -40], [-162, -6], [-150, 28], [-120, 58]].forEach(([a, b]) => { c.moveTo(-40, b * .55); c.lineTo(a, b); }); c.moveTo(-10, -30); c.lineTo(-52, -92); c.stroke(); } c.beginPath(); c.ellipse(-20, 8, 66, 58, 0, 0, 7); c.fillStyle = '#f6d3b4'; c.fill(); c.strokeStyle = P.ink; c.lineWidth = 6; c.beginPath(); c.ellipse(-20, 8, 66, 58, 0, -1.6, 2.2); c.stroke(); box(c, 34, -36, 170, 88, 20, '#2b423e', P.ink, 6); c.restore();
  line(c, [[X + 110, 60], [X + 110 + hx * 150, 60]], P.green, 9); disk(c, X + 110 + hx * 150, 60, 14, P.green, P.ink); text(c, `Hand position ${(hx * 100).toFixed(0).padStart(4)}   Cube angle ${(ang * 57.3).toFixed(0)}°`, 26, 44, 28, P.muted); } }));

/* ---------- Bitboard：車的走法 ---------- */
demo('bitboard', ({ ctx: c, W, H, P }) => { const s = 64, ox = 46, oy = 46, pcs = [['車', 4, 6, 1], ['馬', 1, 6, 1], ['兵', 4, 3, 1], ['炮', 7, 7, 1], ['帥', 4, 9, 1], ['卒', 7, 6, 0], ['將', 4, 0, 0], ['象', 2, 0, 0], ['士', 3, 0, 0], ['砲', 1, 2, 0], ['馬', 6, 2, 0]], occ = new Map(pcs.map(p => [p[2] * 9 + p[1], p])), M = [];
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) for (let k = 1; ; k++) { const x = 4 + dx * k, y = 6 + dy * k; if (x < 0 || x > 8 || y < 0 || y > 9) break; const o = occ.get(y * 9 + x); if (o?.[3]) break; M.push([x, y, k, !!o]); if (o) break; }
  const bits = M.reduce((a, [x, y]) => a | 1n << BigInt(y * 9 + x), 0n), bx = 800, bs = 52;
  return { dur: 4, draw(t) { c.clearRect(0, 0, W, H); box(c, 4, 4, 8 * s + 84, 9 * s + 84, 16, '#fbf3e2', P.ink, 5); for (let y = 0; y < 10; y++) line(c, [[ox, oy + y * s], [ox + 8 * s, oy + y * s]], '#8a7350', 2.5); for (let x = 0; x < 9; x++) { if (x == 0 || x == 8) line(c, [[ox + x * s, oy], [ox + x * s, oy + 9 * s]], '#8a7350', 2.5); else { line(c, [[ox + x * s, oy], [ox + x * s, oy + 4 * s]], '#8a7350', 2.5); line(c, [[ox + x * s, oy + 5 * s], [ox + x * s, oy + 9 * s]], '#8a7350', 2.5); } } for (const y of [0, 7]) { line(c, [[ox + 3 * s, oy + y * s], [ox + 5 * s, oy + (y + 2) * s]], '#8a7350', 2.5); line(c, [[ox + 5 * s, oy + y * s], [ox + 3 * s, oy + (y + 2) * s]], '#8a7350', 2.5); }
    const n = M.filter(m => t > .5 + m[2] * .5); n.forEach(([x, y, , cap]) => cap ? 0 : disk(c, ox + x * s, oy + y * s, 12, '#8fd0b9', P.green, 3)); pcs.forEach(([g, x, y, r]) => { disk(c, ox + x * s, oy + y * s, 28, '#fffaf0', r ? P.rose : P.ink, 4); text(c, g, ox + x * s, oy + y * s + 2, 34, r ? P.rose : P.ink, { a: 'center', b: 'middle', w: 700 }); }); disk(c, ox + 4 * s, oy + 6 * s, 34, null, P.amber, 6); n.forEach(([x, y, , cap]) => cap && disk(c, ox + x * s, oy + y * s, 34, null, P.green, 6));
    text(c, 'Where the 車 (rook) can go', bx, 34, 30, P.ink, { w: 700 }); const on = new Set(n.map(m => m[1] * 9 + m[0])); for (let i = 0; i < 90; i++) { const x = bx + (i % 9) * bs, y = 58 + Math.floor(i / 9) * bs, q = on.has(i); box(c, x, y, bs - 6, bs - 6, 8, q ? P.green : '#f1f6f4'); text(c, q ? 1 : 0, x + bs / 2 - 3, y + bs / 2 - 2, 26, q ? '#fff' : '#9db3ac', { a: 'center', b: 'middle', mono: 1, w: 700 }); }
    text(c, `90 bits, ${n.length} of them are 1`, bx, 58 + 10 * bs + 40, 28, P.green, { w: 700 }); } }; });

/* ---------- 猜數字：奇偶相間、回找種子 ---------- */
const lcg = s => (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
const secret = s => { const d = []; while (d.length < 4) { s = lcg(s); const v = s % 10; if (!d.includes(v)) d.push(v); } return [d, s]; };
const parityStat = n => { let s = 20111225, k = [0, 0, 0]; for (let i = 0; i < n; i++) { let d; [d, s] = secret(s); for (let j = 0; j < 3; j++) k[j] += (d[j] + d[j + 1]) & 1; } return k.map(v => v / n); };
demo('parity', ({ ctx: c, W, H, P }) => { let s = 20111225; const R = []; for (let i = 0; i < 24; i++) { let d; [d, s] = secret(s); R.push(d); } const st = parityStat(100000);
  return { dur: 5.6, draw(t) { c.clearRect(0, 0, W, H); R.forEach((d, i) => { const a = clamp(t * 7 - i); if (!a) return; const q = Math.floor(i / 6), x = q * 200, y = (i % 6) * 64; c.globalAlpha = a; d.forEach((v, j) => { const o = v & 1; box(c, x + j * 43, y, 39, 52, 9, o ? P.amberBg : P.blueBg, o ? '#d98200' : P.blue, 3); text(c, v, x + j * 43 + 19.5, y + 28, 30, o ? P.amber : P.blue, { a: 'center', b: 'middle', mono: 1, w: 700 }); }); c.globalAlpha = 1; });
    const g = seg(t, 3.8, 5.4); ['Digits 1, 2', 'Digits 2, 3', 'Digits 3, 4'].forEach((l, i) => { const y = 424 + i * 58; text(c, l, 0, y + 30, 27, P.ink, { w: 600 }); box(c, 150, y, 480, 40, 8, P.gray, P.line, 2); if (g) box(c, 150, y, 480 * st[i] * g, 40, 8, i ? '#8fd0b9' : P.green); text(c, `${(st[i] * 100 * g).toFixed(0)}% alternate`, 646, y + 30, 26, P.ink); }); } }; });
demo('seed', ({ ctx: c, W, H, P }) => { const N = 86400, T = 53711; let st = Uint32Array.from({ length: N }, (_, i) => i), live = new Uint8Array(N).fill(1), s = T; const stages = [{ n: N, alive: live.slice(), d: null }]; while (stages.at(-1).n > 1 && stages.length < 6) { let d; [d, s] = secret(s); let n = 0; for (let i = 0; i < N; i++) if (live[i]) { const [e, q] = secret(st[i]); st[i] = q; live[i] = e.every((v, j) => v === d[j]); n += live[i]; } stages.push({ n, alive: live.slice(), d }); }
  const cw = 3, ch = 2.5, pics = stages.map(g => field(360, 240, o => { for (let i = 0; i < N; i++) { const a = g.alive[i]; o[4 * i] = a ? 8 : 236; o[4 * i + 1] = a ? 125 : 243; o[4 * i + 2] = a ? 102 : 240; o[4 * i + 3] = 255; } })), last = stages.at(-1).alive.indexOf(1), hms = [last / 3600, last / 60 % 60, last % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
  return { dur: 2 + stages.length * 1.4, draw(t) { c.clearRect(0, 0, W, H); const k = Math.min(stages.length - 1, Math.floor(t / 1.5)), g = stages[k]; c.imageSmoothingEnabled = false; c.drawImage(pics[k], 0, 0, 1080, 600); c.imageSmoothingEnabled = true; if (g.n < 200) for (let i = 0; i < N; i++) if (g.alive[i]) disk(c, (i % 360 + .5) * cw, (Math.floor(i / 360) + .5) * ch, g.n < 5 ? 13 : 7, P.green, P.ink, 3);
    const x = 1130; text(c, 'Each cell is a possible seed', x, 34, 28, P.muted); stages.forEach((q, j) => { if (j > k) return; const y = 104 + j * 112; if (q.d) q.d.forEach((v, m) => { const o = v & 1; box(c, x + m * 46, y - 36, 42, 52, 9, o ? P.amberBg : P.blueBg, o ? '#d98200' : P.blue, 3); text(c, v, x + m * 46 + 21, y - 8, 30, o ? P.amber : P.blue, { a: 'center', b: 'middle', mono: 1, w: 700 }); }); else text(c, 'No digits yet', x, y, 28, P.ink); text(c, `${q.n.toLocaleString('en-US')} ${q.n === 1 ? 'seed' : 'seeds'}`, x + 220, y - 6, 34, j === k ? P.green : P.muted, { w: 700 }); text(c, `${Math.log2(q.n).toFixed(1)} bits to go`, x + 220, y + 32, 25, P.muted); });
    if (k === stages.length - 1) text(c, `seed = ${last} (${hms})`, x, 566, 34, P.rose, { w: 700 }); } }; });

/* ---------- 修復錄影 ---------- */
demo('repair', ({ ctx: c, W, H, P }) => withPics(['img/rec-dark.webp', 'img/rec-fixed.webp'], ([a, b]) => ({ dur: 4.2, draw(t) { const x = W * mix(mix(0, 1, seg(t, .5, 2.4)), .5, seg(t, 2.9, 4)); c.clearRect(0, 0, W, H); c.drawImage(a, 0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 0, x, H); c.clip(); c.drawImage(b, 0, 0, W, H); c.restore(); line(c, [[x, 0], [x, H]], '#fff', 8); line(c, [[x, 0], [x, H]], P.green, 4); } })));

/* ---------- 只要夠深入：Mandelbrot ---------- */
demo('mandel', ({ ctx: c, W, H, P }) => { const X = -.743643887037151, Y = .13182590420533, pal = [[255, 255, 255], [198, 220, 243], [29, 95, 174], [106, 69, 176], [179, 54, 74], [243, 180, 90], [234, 246, 241], [8, 125, 102]]; const pic = (sc, w, h, N) => field(w, h, o => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = X + (i - w / 2) / w * sc, b = Y + (j - h / 2) / w * sc; let x = 0, y = 0, n = 0, x2 = 0, y2 = 0; while (x2 + y2 < 64 && n < N) { y = 2 * x * y + b; x = x2 - y2 + a; x2 = x * x; y2 = y * y; n++; } let q = [20, 43, 40]; if (n < N) { const v = Math.log2(1 + n + 1 - Math.log2(Math.log2(x2 + y2) / 2)) * 1.55 % pal.length, k = Math.floor(v), f = v - k, u = pal[k], z = pal[(k + 1) % pal.length]; q = u.map((e, m) => e + (z[m] - e) * f); } const p = (j * w + i) * 4; o[p] = q[0]; o[p + 1] = q[1]; o[p + 2] = q[2]; o[p + 3] = 255; } });
  let end; const lab = sc => text(c, `Zoom ${Math.round(3.2 / sc).toLocaleString('en-US')}×`, 24, H - 26, 32, '#fff', { w: 700 }), bar = () => box(c, 10, H - 68, 330, 58, 14, '#142b28dd'); const fin = () => { end ||= pic(3.2 / 4000, W, H, 700); c.drawImage(end, 0, 0, W, H); bar(); lab(3.2 / 4000); };
  return { dur: 9, final: fin, draw(t) { if (t >= 9) return fin(); const sc = 3.2 * Math.pow(1 / 4000, ease(t / 9)); c.imageSmoothingEnabled = true; c.drawImage(pic(sc, W / 4 | 0, H / 4 | 0, 90 + 40 * t), 0, 0, W, H); bar(); lab(sc); } }; });

/* ---------- 兩個高斯分布的距離 ---------- */
demo('frechet', ({ ctx: c, W, H, P }) => { const cov = (a, b, th) => { const C = Math.cos(th), S = Math.sin(th); return [a * a * C * C + b * b * S * S, (a * a - b * b) * C * S, a * a * S * S + b * b * C * C]; }, SX = cov(1.5, .7, .5), mX = [0, 0];
  const at = u => { const e = ease(u), m = [mix(4.4, .9, e), mix(-1, -.4, e)], S = cov(1.5, mix(.45, .75, e), mix(-.8, .75, e)); const dm = m[0] ** 2 + m[1] ** 2, tr = SX[0] * S[0] + 2 * SX[1] * S[1] + SX[2] * S[2], dt = (SX[0] * SX[2] - SX[1] ** 2) * (S[0] * S[2] - S[1] ** 2); return { m, S, dm, dc: SX[0] + SX[2] + S[0] + S[2] - 2 * Math.sqrt(tr + 2 * Math.sqrt(dt)) }; };
  const el = (m, S, col, name, k, ox, oy) => { const t = (S[0] + S[2]) / 2, d = Math.hypot((S[0] - S[2]) / 2, S[1]), th = .5 * Math.atan2(2 * S[1], S[0] - S[2]); c.save(); c.translate(ox + m[0] * k, oy - m[1] * k); c.rotate(-th); for (const r of [2, 1.3, .65]) { c.beginPath(); c.ellipse(0, 0, r * k * Math.sqrt(t + d), r * k * Math.sqrt(Math.max(t - d, 0)), 0, 0, 7); c.globalAlpha = .22; c.fillStyle = col; c.fill(); } c.globalAlpha = 1; c.beginPath(); c.ellipse(0, 0, 2 * k * Math.sqrt(t + d), 2 * k * Math.sqrt(Math.max(t - d, 0)), 0, 0, 7); c.strokeStyle = col; c.lineWidth = 4; c.stroke(); disk(c, 0, 0, 7, col); c.restore(); text(c, name, ox + m[0] * k, oy - m[1] * k - 22, 36, col, { a: 'center', w: 700 }); };
  return { dur: 6, draw(t) { c.clearRect(0, 0, W, H); const g = at(t / 6), k = 80, ox = 340, oy = 225; line(c, [[ox, oy], [ox + g.m[0] * k, oy - g.m[1] * k]], P.ink, 4); el(mX, SX, P.blue, 'X', k, ox, oy); el(g.m, g.S, P.amber, 'Y', k, ox, oy);
    const bx = 1010, u = 22, bar = (y, l, v, col) => { text(c, l, bx, y, 28, col, { w: 700 }); box(c, bx, y + 14, Math.max(4, v * u), 38, 6, col); text(c, v.toFixed(2), bx + Math.max(4, v * u) + 14, y + 44, 28, P.ink, { w: 700 }); }; bar(60, 'Mean difference', g.dm, P.green); bar(180, 'Shape difference', g.dc, P.violet); bar(300, 'd² (the two added up)', g.dm + g.dc, P.rose); text(c, `Y moved to (${g.m[0].toFixed(1)}, ${g.m[1].toFixed(1)})`, bx, 440, 26, P.muted); } }; });

/* ---------- 先跑便宜的實驗，不確定性就變小 ---------- */
demo('ab', ({ ctx: c, W, H, P }) => { const r = rng(7), pA = .62, pB = .72, N = 200, a = [0], b = [0]; for (let i = 0; i < N; i++) { a.push(a[i] + (r() < pA)); b.push(b[i] + (r() < pB)); }
  const G = 401, dens = (k, n) => { const l = [], o = []; let m = -1e9; for (let i = 0; i < G; i++) { const x = clamp(i / (G - 1), 1e-6, 1 - 1e-6), v = k * Math.log(x) + (n - k) * Math.log(1 - x); l.push(v); m = Math.max(m, v); } let s = 0; for (const v of l) { const e = Math.exp(v - m); o.push(e); s += e; } return o.map(v => v / s); };
  return { dur: 7, draw(t) { c.clearRect(0, 0, W, H); const n = Math.round(Math.pow(N + 1, seg(t, .4, 6.6)) - 1), A = dens(a[n], n), B = dens(b[n], n); let cum = 0, win = 0; for (let i = 0; i < G; i++) { win += B[i] * (cum + A[i] / 2); cum += A[i]; } const L = 40, w = W - 80, h = H - 190, top = 110, mx = Math.max(...A, ...B, .012);
    [[A, P.blue], [B, P.amber]].forEach(([D, col]) => { const p = D.map((v, i) => [L + w * i / (G - 1), top + h * (1 - v / mx)]); c.globalAlpha = .18; poly(c, [[L, top + h], ...p, [L + w, top + h]], col); c.globalAlpha = 1; line(c, p, col, 5); }); line(c, [[L, top + h], [L + w, top + h]], P.ink, 4); for (let v = 0; v <= 10; v += 2) text(c, `${v * 10}%`, L + w * v / 10, top + h + 38, 25, P.muted, { a: 'center' }); text(c, 'What the true accuracy could be', L + w / 2, top + h + 74, 26, P.muted, { a: 'center' });
    text(c, `A: ${a[n]}/${n}`, L, 36, 32, P.blue, { w: 700 }); text(c, `B: ${b[n]}/${n}`, L + 270, 36, 32, P.amber, { w: 700 }); text(c, `Chance that B beats A: ${(win * 100).toFixed(0)}%`, W - 40, 36, 36, P.green, { a: 'right', w: 700 }); } }; });
})();
