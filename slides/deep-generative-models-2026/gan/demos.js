/* Animations of this deck. Each demo('name') belongs to a <canvas data-demo="name"> in index.html.
   runs.js holds recorded training runs of small GANs, mnist-g.js the weights of a small trained generator;
   everything else is computed here. */
(() => {
  /* ---------- small helpers ---------- */
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, range = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r()), pdf = (x, m, s) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s / Math.sqrt(TAU);
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), signed = (s, k) => { const b = new Int8Array(bytes(s).buffer); return i => b[i] / 127 * k; }, unit = (s, k = 1) => { const b = bytes(s); return i => b[i] / 255 * k; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, k) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k)))})`; };
  const kit = (c, P) => ({
    text(s, x, y, size = 28, color = P.ink, align = 'left', w = 500) { c.font = `${w} ${size}px ${P.sans}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); },
    /* math text: letters italic, digits and signs upright, _x and _{xy} as a subscript */
    math(s, x, y, size = 34, color = P.ink, align = 'left') {
      const run = [...s.matchAll(/_\{([^}]*)\}|_(.)|([A-Za-z]+)|([^A-Za-z_]+)/g)].map(m => m[1] !== undefined || m[2] !== undefined ? [m[1] ?? m[2], `400 ${size * .68}px KaTeX_Main,Georgia,serif`, size * .24] : m[3] ? [m[3], `italic 400 ${size}px KaTeX_Math,Georgia,serif`, 0] : [m[4], `400 ${size}px KaTeX_Main,Georgia,serif`, 0]);
      const w = run.map(([q, f]) => { c.font = f; return c.measureText(q).width; }), all = w.reduce((a, b) => a + b, 0); x -= align === 'center' ? all / 2 : align === 'right' ? all : 0;
      c.fillStyle = color; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; run.forEach(([q, f, d], i) => { c.font = f; c.fillText(q, x, y + d); x += w[i]; }); },
    line(pts, color, w = 4, dash = []) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
    area(pts, fill) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); },
    dot(x, y, r, fill, ring, w = 3) { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (ring) { c.strokeStyle = ring; c.lineWidth = w; c.stroke(); } },
    box(x, y, w, h, r, fill, stroke, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } },
    arrow(x0, y0, x1, y1, color, w = 5) { const a = Math.atan2(y1 - y0, x1 - x0), h = 10 + w * 1.6; this.line([[x0, y0], [x1, y1]], color, w); this.line([[x1 - h * Math.cos(a - .5), y1 - h * Math.sin(a - .5)], [x1, y1], [x1 - h * Math.cos(a + .5), y1 - h * Math.sin(a + .5)]], color, w); },
    /* k×k values in [0,1] painted as a smooth picture: 1 = green (real), 0 = rose (fake), .5 = white */
    field(get, k, x, y, w, h) {
      const o = this.off ||= document.createElement('canvas'); o.width = o.height = k; const q = o.getContext('2d'), im = q.createImageData(k, k), G = [150, 214, 196], R = [246, 178, 188];
      for (let i = 0; i < k * k; i++) { const v = get(i) * 2 - 1, e = v > 0 ? G : R, a = Math.abs(v); for (let j = 0; j < 3; j++) im.data[i * 4 + j] = mix(255, e[j], a); im.data[i * 4 + 3] = 255; }
      q.putImageData(im, 0, 0); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 18); c.clip(); c.translate(x, y + h); c.scale(1, -1); c.imageSmoothingEnabled = true; const s = 1 / k / 2, cw = w / (1 - 2 * s) , ch = h / (1 - 2 * s);
      c.drawImage(o, .5, .5, k - 1, k - 1, 0, 0, w, h); c.restore(); },
  });
  /* buttons of the slide, <button data-run="x">: a press runs f(value) and replays the demo */
  const buttons = (el, key, f) => { const bs = [...el.closest('.slide').querySelectorAll(`button[data-${key}]`)]; bs.forEach(b => b.addEventListener('click', () => { bs.forEach(q => q.classList.toggle('on', q === b)); f(b.dataset[key]); el.click(); })); };
  /* a real mouse press on the canvas in canvas coordinates; f returns true when it used the press (otherwise the demo replays) */
  const press = (el, W, f) => el.addEventListener('click', e => { if (!e.isTrusted) return; const r = el.getBoundingClientRect(), k = W / r.width; if (f((e.clientX - r.left) * k, (e.clientY - r.top) * k)) e.stopImmediatePropagation(); });
  const big = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const RUNS = window.RUNS || {};

  /* ---------- a small GAN trained on MNIST digits; its generator runs here ---------- */
  const digits = (() => {
    const M = window.MNISTG; if (!M) return null;
    const L = M.layers.map(l => ({ a: l.a, b: l.b, W: Float32Array.from(new Int8Array(bytes(l.W).buffer), v => v * l.s), B: Float32Array.from(l.B) }));
    const G = z => { let x = z; L.forEach((l, i) => { const y = new Float32Array(l.b); for (let p = 0; p < l.a; p++) { const v = x[p]; for (let q = 0; q < l.b; q++) y[q] += v * l.W[p * l.b + q]; } for (let q = 0; q < l.b; q++) { y[q] += l.B[q]; y[q] = i < L.length - 1 ? (y[q] > 0 ? y[q] : .2 * y[q]) : Math.tanh(y[q]); } x = y; }); return x; };
    const pic = z => { const o = document.createElement('canvas'), q = o.getContext('2d'), im = (o.width = o.height = 28, q.createImageData(28, 28)); G(z).forEach((v, i) => { const g = clamp((v + 1) / 2) * 255; im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = g; im.data[4 * i + 3] = 255; }); q.putImageData(im, 0, 0); return o; };
    return { ...M, pic };
  })();
  const add = (...t) => t[0][1].map((_, i) => t.reduce((s, [k, z]) => s + k * z[i], 0));

  demo('lean', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), M = digits, n = 9, S = 112, gx = (W - n * S) / (n - 1), top = 66, gy = (H - top - 5 * S) / 4, pics = M.rows.map(z => range(n, j => M.pic(add([1, z], [(j - 4) / 4 * M.leanBy, M.lean]))));
    return { dur: 5, draw(t) {
      c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = true; k.text('left', 0, 32, 30, P.muted, 'left', 650); k.text('right', W, 32, 30, P.muted, 'right', 650); k.arrow(90, 22, 90 + (W - 190) * ease((t - .4) / 4), 22, P.amber, 6);
      pics.forEach((r, i) => r.forEach((o, j) => { const a = ease((t - .5 - Math.abs(j - 4) * .8 - i * .08) / .5); if (j !== 4 && a <= 0) return; const from = 4 * (S + gx), to = j * (S + gx), x = mix(from + (to - from) * .75, to, a), y = top + i * (S + gy); c.globalAlpha = j === 4 ? 1 : a; c.drawImage(o, x, y, S, S); if (j === 4) k.box(x, y, S, S, 4, null, P.amber, 6); c.globalAlpha = 1; }));
    } };
  });
  demo('walk', ({ el, ctx: c, W, H, P }) => {
    const k = kit(c, P), M = digits, S = 520, Y = 70, X2 = W - 500, C = M.corners, n = 13, at = (u, v) => { const w = [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v], q = Math.hypot(...w); return add(...C.map((z, i) => [w[i] / q, z])); };
    const tiles = range(n * n, i => M.pic(at((i % n) / (n - 1), Math.floor(i / n) / (n - 1)))), way = [[.04, .04], [.9, .1], [.5, .5], [.06, .9], [.55, .72], [.95, .93]]; let own = null;
    press(el, W, (x, y) => { if (x > S || y < Y || y > Y + S) return false; own = [clamp(x / S), clamp((y - Y) / S)]; self.draw(self.dur); return true; });
    const self = { dur: 12, reset() { own = null; }, draw(t) {
      c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = true; const s = S / n; tiles.forEach((o, i) => c.drawImage(o, (i % n) * s, Y + Math.floor(i / n) * s, s + .5, s + .5));
      const u = clamp((t - .5) / 11) * (way.length - 1), a = Math.min(way.length - 2, Math.floor(u)), q = ease(u - a), p = own || [0, 1].map(d => mix(way[a][d], way[a + 1][d], q)), x = p[0] * S, y = Y + p[1] * S;
      k.text('a map of z', S / 2, 42, 32, P.ink, 'center', 650); k.math('G(z)', X2 + 250, 44, 44, P.ink, 'center'); c.drawImage(M.pic(at(p[0], p[1])), X2, Y, 500, 500); k.box(X2, Y, 500, 500, 6, null, P.amber, 6);
      k.dot(x, y, 17, '#ffb000', '#fff', 5); k.dot(x, y, 20, null, P.ink, 3);
    } }; return self;
  });
  demo('sums', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), M = digits, S = 112, B = 176, X = [100, 480, 860], y0 = 50, name = ['bold', 'thin', 'thin'], cl = [P.green, P.blue, P.amber], mean = M.sets.map(q => add(...q.map(z => [1 / q.length, z]))), z = add([1, mean[0]], [-1, mean[1]], [1, mean[2]]), r = rng(6);
    const small = M.sets.map(q => q.map(M.pic)), avg = mean.map(M.pic), near = range(9, i => M.pic(i === 4 ? z : z.map(v => v + .16 * gauss(r))));
    return { dur: 6, draw(t) {
      c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = true;
      X.forEach((x, i) => { const a = ease((t - .7 * i) / .5), b = ease((t - .7 * i - .5) / .5); c.globalAlpha = a; k.text(`${name[i]} ${M.names[i]}`, x + B / 2, 32, 34, cl[i], 'center', 700); small[i].forEach((o, j) => c.drawImage(o, x + (B - S) / 2 + (j - 1) * (S + 6) * .98, y0 + 10, S, S)); c.globalAlpha = b; k.line([[x + B / 2 - 172, y0 + 142], [x + B / 2 + 172, y0 + 142]], P.muted, 4); k.text('average the z', x + B / 2, y0 + 180, 26, P.muted, 'center'); c.drawImage(avg[i], x, y0 + 200, B, B); k.box(x, y0 + 200, B, B, 6, null, cl[i], 6); c.globalAlpha = 1; });
      const a = ease((t - 2.7) / .5); c.globalAlpha = a; k.text('−', (X[0] + B + X[1]) / 2, y0 + 312, 74, P.ink, 'center', 700); k.text('+', (X[1] + B + X[2]) / 2, y0 + 312, 74, P.ink, 'center', 700); k.text('=', X[2] + B + 72, y0 + 312, 74, P.ink, 'center', 700); c.globalAlpha = 1;
      near.forEach((o, i) => { const b = ease((t - (i === 4 ? 3.5 : 4.4)) / .6), g = 108, x = 1158 + (i % 3) * (g + 8), y = 116 + Math.floor(i / 3) * (g + 8); c.globalAlpha = b; c.drawImage(o, x, y, g, g); if (i === 4) k.box(x, y, g, g, 4, null, P.green, 7); }); c.globalAlpha = ease((t - 3.5) / .6); k.text(`bold ${M.names[2]}`, 1158 + 170, 96, 34, P.green, 'center', 700); c.globalAlpha = 1;
    } };
  });

  /* ---------- a tiny GAN on numbers: p_data, p_g, D(x), and the arrows z -> G(z) ---------- */
  demo('one', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), R = RUNS.one, F = R.step.length, pg = unit(R.pg, 2), D = unit(R.D), g = signed(R.g, 3), X0 = 60, X1 = W - 320, x = v => mix(X0, X1, (v + 3) / 6), yb = 400, top = 60, yP = v => yb - v * 400, yD = v => yb - v * (yb - top), zy = 590, xy = 455;
    const pd = v => .6 * pdf(v, -1.1, .39) + .4 * pdf(v, 1.25, .313);
    return { dur: 13, draw(t) {
      const u = clamp((t - .8) / 11) * (F - 1), a = Math.floor(u), b = Math.min(F - 1, a + 1), q = u - a, v = (f, n, i) => mix(f(a * n + i), f(b * n + i), q); c.clearRect(0, 0, W, H);
      const xs = range(121, i => -3 + i * .05);
      k.area([[x(-3), yb], ...xs.map((s, i) => [x(s), yP(v(pg, 121, i))]), [x(3), yb]], '#d5ece4'); k.line(xs.map((s, i) => [x(s), yP(v(pg, 121, i))]), P.green, 6);
      k.line(xs.map(s => [x(s), yP(pd(s))]), P.ink, 5, [2, 13]);
      k.line(xs.map((s, i) => [x(s), yD(v(D, 121, i))]), P.blue, 5, [16, 11]);
      k.line([[X0, yb], [X1, yb]], P.ink, 3); k.line([[X0, xy], [X1, xy]], P.ink, 4); k.line([[X0, zy], [X1, zy]], P.ink, 4); k.math('x', X0 - 34, xy + 10, 40); k.math('z', X0 - 34, zy + 10, 40);
      range(16, i => 2 + i * 4 - (i === 15 ? 2 : 0)).forEach(i => { const z = -1 + i / 30, X = x(clamp(v(g, 61, i), -3, 3)), Z = mix(X0 + 160, X1 - 160, (z + 1) / 2); k.line([[Z, zy], [X, xy + 4]], '#6c8f86', 3); k.dot(X, xy, 6, P.green); });
      const L = W - 270; [[P.ink, [2, 13], 'p_{data}', 'the data'], [P.green, [], 'p_{g}', 'generated'], [P.blue, [16, 11], 'D(x)', 'the judge, 0 to 1']].forEach(([col, d, m, w], i) => { const y = 90 + i * 98; k.line([[L, y], [L + 62, y]], col, 6, d); k.math(m, L + 84, y + 10, 38, col); k.text(w, L, y + 46, 25, P.muted); });
      k.text('training step', L, 500, 25, P.muted); k.text(big(Math.round(mix(R.step[a], R.step[b], q))), L, 552, 46, P.ink, 'left', 750);
    } };
  });

  /* ---------- a GAN in the plane: D's opinion as background, generated points moving ---------- */
  demo('plane', ({ el, ctx: c, W, H, P }) => {
    const k = kit(c, P), R = RUNS[el.dataset.run], F = R.step.length, p = signed(R.p, 1.6), D = unit(R.D), S = H, x = v => (v + 1.6) / 3.2 * S, y = v => S - (v + 1.6) / 3.2 * S, r = rng(4);
    const data = range(320, () => { const a = Math.floor(r() * 8) * TAU / 8; return [Math.cos(a) + .07 * gauss(r), Math.sin(a) + .07 * gauss(r)]; });
    return { dur: el.dataset.run === 'hop' ? 15 : 12, draw(t) {
      const u = clamp((t - .6) / (this.dur - 1.4)) ** (el.dataset.run === 'hop' ? .7 : 1) * (F - 1), a = Math.floor(u), b = Math.min(F - 1, a + 1), q = u - a; c.clearRect(0, 0, W, H);
      k.field(i => mix(D(a * 625 + i), D(b * 625 + i), q), 25, 0, 0, S, S); data.forEach(d => k.dot(x(d[0]), y(d[1]), 5, '#142b2866'));
      const cnt = range(8, () => 0); c.save(); c.beginPath(); c.rect(0, 0, S, S); c.clip(); for (let i = 0; i < 240; i++) { const px = mix(p(a * 480 + 2 * i), p(b * 480 + 2 * i), q), py = mix(p(a * 480 + 2 * i + 1), p(b * 480 + 2 * i + 1), q); k.dot(x(px), y(py), 7, P.violet, '#fff', 2); range(8, j => { if (Math.hypot(px - Math.cos(j * TAU / 8), py - Math.sin(j * TAU / 8)) < .25) cnt[j]++; }); } c.restore(); const hit = cnt.filter(v => v > 7).length;
      k.box(1.5, 1.5, S - 3, S - 3, 18, null, P.line); const L = S + 50;
      k.dot(L + 14, 46, 9, '#142b2888'); k.text('data', L + 40, 56, 30); k.dot(L + 14, 100, 11, P.violet); k.text('generated, G(z)', L + 40, 110, 30);
      const gr = c.createLinearGradient(L, 0, L + 330, 0); gr.addColorStop(0, '#f6b2bc'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, '#96d6c4'); c.fillStyle = gr; c.beginPath(); c.roundRect(L, 160, 330, 34, 10); c.fill(); k.box(L, 160, 330, 34, 10, null, P.line, 2);
      k.text('fake', L, 230, 27, P.rose, 'left', 650); k.math('D(x)', L + 165, 232, 32, P.muted, 'center'); k.text('real', L + 330, 230, 27, P.green, 'right', 650);
      k.text('training step', L, 330, 27, P.muted); k.text(big(Math.round(mix(R.step[a], R.step[b], q))), L, 384, 50, P.ink, 'left', 750);
      k.text('clusters reached', L, 462, 27, P.muted); k.text(`${hit} of 8`, L, 516, 50, hit > 6 ? P.green : P.rose, 'left', 750);
    } };
  });

  /* ---------- the best D for a fixed G, and the value it reaches ---------- */
  const jsd = d => { let s = 0; const h = .02; for (let x = -9; x <= 9; x += h) { const p = pdf(x, -d / 2, 1), q = pdf(x, d / 2, 1), m = (p + q) / 2; if (p > 1e-300) s += p * Math.log(p / m) * h / 2; if (q > 1e-300) s += q * Math.log(q / m) * h / 2; } return s; };
  demo('best', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), X0 = 60, X1 = W - 30, x = v => mix(X0, X1, (v + 5) / 10), yb = H - 60, yP = v => yb - v * 900, yD = v => yb - v * (yb - 50), xs = range(201, i => -5 + i * .05);
    return { dur: 7, draw(t) {
      const d = mix(4, 0, ease((t - .8) / 5.4)), p = v => pdf(v, -d / 2, 1), g = v => pdf(v, d / 2, 1); c.clearRect(0, 0, W, H);
      k.area([[x(-5), yb], ...xs.map(v => [x(v), yP(g(v))]), [x(5), yb]], '#d5ece4aa'); k.line(xs.map(v => [x(v), yP(g(v))]), P.green, 6); k.line(xs.map(v => [x(v), yP(p(v))]), P.ink, 5, [2, 13]);
      k.line([[X0, yD(.5)], [X1, yD(.5)]], P.line, 3); k.text('½', X0 - 34, yD(.5) + 9, 27, P.muted); k.text('1', X0 - 32, yD(1) + 9, 27, P.muted); k.text('0', X0 - 32, yb + 8, 27, P.muted);
      k.line(xs.map(v => [x(v), yD(p(v) / (p(v) + g(v)))]), P.blue, 6, [16, 11]); k.line([[X0, yb], [X1, yb]], P.ink, 3);
      k.math('p_{data}', x(-4.7), yP(.13), 38, P.ink); k.math('p_{g}', x(4.4), yP(.13), 38, P.green); k.math('D*(x)', x(-4.7), yD(1) + 52, 40, P.blue);
    } };
  });
  demo('value', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), X0 = 130, X1 = W - 50, dm = 7, x = v => mix(X0, X1, (v + dm) / (2 * dm)), lo = -Math.log(4), y = v => mix(H - 100, 50, (v - lo + .12) / (1.55 + .1)), C = range(141, i => { const d = -dm + i * .1; return [d, lo + 2 * jsd(Math.abs(d))]; });
    const at = d => lo + 2 * jsd(Math.abs(d));
    return { dur: 7, draw(t) {
      c.clearRect(0, 0, W, H); const d = -mix(6.4, 0, ease((t - .8) / 5.2)), v = at(d);
      k.line([[X0, y(0)], [X1, y(0)]], P.line, 3, [10, 10]); k.line([[X0, y(lo)], [X1, y(lo)]], P.line, 3, [10, 10]); k.text('0', X0 - 20, y(0) + 10, 30, P.muted, 'right'); k.text('−log 4', X0 - 14, y(lo) + 10, 30, P.muted, 'right');
      k.line(C.map(([a, b]) => [x(a), y(b)]), P.green, 7); k.line([[x(d), y(v)], [x(d), y(lo)]], P.amber, 4, [8, 8]); k.dot(x(d), y(v), 16, P.amber, '#fff', 5);
      k.line([[X0, H - 60], [X1, H - 60]], P.ink, 3); k.math('p_{g}', X0 + 6, H - 18, 34, P.green); k.text('too far left', X0 + 52, H - 18, 28, P.muted); k.text('= the data', x(0), H - 18, 28, P.muted, 'center'); k.text('too far right', X1, H - 18, 28, P.muted, 'right');
      if (Math.abs(d) > .5) { k.text('2 · JSD', x(d) - 18, (y(v) + y(lo)) / 2 + 10, 32, P.amber, 'right', 650); } k.math('C(G)', x(4.4), y(-.35), 40, P.green);
    } };
  });

  /* ---------- log(1 - D) against -log D, seen from the logit that G has to push up ---------- */
  demo('gloss', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), X0 = 90, X1 = W - 40, x = v => mix(X0, X1, (v + 6) / 12), y = v => mix(H - 90, 60, (v + .02) / 1.04), s = v => 1 / (1 + Math.exp(-v)), xs = range(121, i => -6 + i * .1);
    return { dur: 7.5, draw(t) {
      c.clearRect(0, 0, W, H); const v = mix(-5, 3, ease((t - 1) / 5.6)), a = s(v), b = 1 - s(v);
      [0, .5, 1].forEach(q => { k.line([[X0, y(q)], [X1, y(q)]], P.line, 3); k.text(String(q), X0 - 18, y(q) + 10, 28, P.muted, 'right'); });
      k.line(xs.map(v => [x(v), y(s(v))]), P.rose, 7); k.line(xs.map(v => [x(v), y(1 - s(v))]), P.green, 7);
      k.line([[x(v), y(0)], [x(v), y(1)]], P.ink, 3, [8, 10]); k.dot(x(v), y(a), 14, P.rose, '#fff', 4); k.dot(x(v), y(b), 14, P.green, '#fff', 4);
      k.line([[X0, y(0)], [X1, y(0)]], P.ink, 3); k.text('D is sure: fake', X0, H - 38, 28, P.rose); k.text('D is fooled', X1, H - 38, 28, P.green, 'right'); k.math(`D(G(z)) = ${s(v).toFixed(3)}`, x(clamp(v, -3.2, 3.2)), 34, 34, P.ink, 'center');
      k.text('minimize −log D', x(-5.8), y(.8), 30, P.green, 'left', 650); k.text('minimize log(1 − D)', x(-5.8), y(.3), 30, P.rose, 'left', 650);
    } };
  });

  /* ---------- fractional-strided convolution on a real digit: 7×7 in, 14×14 out, 5×5 bilinear kernel, stride 2 ---------- */
  const SEVEN = ['0000000', '0689960', '0420190', '0000450', '0001900', '0006500', '0009200'].map(r => [...r].map(v => v / 9));
  demo('tconv', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), K1 = [.25, .75, 1, .75, .25].map(v => v * .8), K = (i, j) => K1[i] * K1[j] / 1.6, a = 62, b = 38, X = 30, Y = 110, U = 640, V = 64, n = 14;
    const cell = (x, y, s, v, st) => { c.fillStyle = blend('#ffffff', '#1d5fae', clamp(v)); c.fillRect(x, y, s, s); c.strokeStyle = st || P.line; c.lineWidth = 2; c.strokeRect(x, y, s, s); };
    return { dur: 10, draw(t) {
      c.clearRect(0, 0, W, H); const u = clamp((t - .5) / 8.8) * 49, m = Math.floor(u), out = range(n * n, () => 0);
      const put = (q, w) => { const i = Math.floor(q / 7), j = q % 7; for (let e = 0; e < 5; e++) for (let f = 0; f < 5; f++) { const r = 2 * i + e - 1, s = 2 * j + f - 1; if (r >= 0 && r < n && s >= 0 && s < n) out[r * n + s] += w * SEVEN[i][j] * K(e, f) * 1.05; } };
      for (let q = 0; q < Math.min(m, 49); q++) put(q, 1); if (m < 49) put(m, ease(u - m));
      SEVEN.forEach((r, i) => r.forEach((v, j) => cell(X + j * a, Y + i * a, a, v))); out.forEach((v, i) => cell(U + i % n * b, V + Math.floor(i / n) * b, b, v));
      k.text('input 7 × 7', X + 3.5 * a, Y - 26, 30, P.ink, 'center', 650); k.text('output 14 × 14', U + 7 * b, V - 20, 30, P.ink, 'center', 650);
      if (m < 49) { const i = Math.floor(m / 7), j = m % 7, r0 = Math.max(0, 2 * i - 1), s0 = Math.max(0, 2 * j - 1), r1 = Math.min(n, 2 * i + 4), s1 = Math.min(n, 2 * j + 4);
        c.strokeStyle = P.amber; c.lineWidth = 6; c.strokeRect(X + j * a, Y + i * a, a, a); c.strokeRect(U + s0 * b, V + r0 * b, (s1 - s0) * b, (r1 - r0) * b); k.line([[X + j * a + a, Y + i * a], [U + s0 * b, V + r0 * b]], '#d98200', 3, [8, 8]); k.line([[X + j * a + a, Y + i * a + a], [U + s0 * b, V + r1 * b]], '#d98200', 3, [8, 8]); }
      else k.arrow(X + 7 * a + 40, Y + 3.5 * a, U - 34, Y + 3.5 * a, P.muted, 6);
    } };
  });

  /* ---------- 100 numbers of noise: the length of z, and two ways to walk from A to B ---------- */
  demo('sphere', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), r = rng(11), n = 100, len = v => Math.hypot(...v), v = () => range(n, () => gauss(r)), A = v(), B = v(), dot = A.reduce((s, q, i) => s + q * B[i], 0), om = Math.acos(dot / len(A) / len(B)), L = range(3000, () => len(v())), bins = range(60, () => 0); L.forEach(q => { const i = Math.floor(q / 14 * 60); if (i < 60) bins[i]++; });
    const lerp = u => len(A.map((q, i) => mix(q, B[i], u))), sl = u => len(A.map((q, i) => (Math.sin((1 - u) * om) * q + Math.sin(u * om) * B[i]) / Math.sin(om)));
    const X0 = 90, X1 = 700, Y0 = H - 100, x = q => mix(X0, X1, q / 14), mx = Math.max(...bins), U0 = 860, U1 = W - 40, ux = u => mix(U0, U1, u), y = q => mix(Y0, 80, q / 14);
    return { dur: 7, draw(t) {
      c.clearRect(0, 0, W, H); const g = ease(t / 1.6), u = ease((t - 2) / 4.4);
      k.text('How long is z? 3,000 samples in 100 dimensions', X0, 34, 28, P.ink, 'left', 650); bins.forEach((b, i) => { const h = b / mx * 330 * g; if (b) k.box(x(i * 14 / 60) + 1, Y0 - h, (X1 - X0) / 60 - 2, h, 3, P.green); });
      k.line([[X0, Y0], [X1, Y0]], P.ink, 3); [0, 5, 10].forEach(q => k.text(String(q), x(q), Y0 + 40, 27, P.muted, 'center')); k.text('length of z', X1, Y0 + 40, 27, P.muted, 'right'); k.text('nobody lives here', x(3.7), Y0 - 30, 28, P.rose, 'center', 650);
      k.text('Length on the way from A to B', U0, 34, 28, P.ink, 'left', 650); k.box(U0, y(11.5), U1 - U0, y(8.5) - y(11.5), 0, '#d5ece4'); k.text('where the samples are', U0 + 14, y(11.5) - 14, 26, P.green, 'left', 600);
      [0, 5, 10].forEach(q => k.text(String(q), U0 - 16, y(q) + 9, 27, P.muted, 'right')); k.line([[U0, Y0], [U1, Y0]], P.ink, 3); k.text('A', U0, Y0 + 40, 30, P.ink, 'center', 700); k.text('B', U1, Y0 + 40, 30, P.ink, 'center', 700);
      const T = range(61, i => i / 60).filter(q => q <= u + 1e-9); k.line(T.map(q => [ux(q), y(sl(q))]), P.green, 7); k.line(T.map(q => [ux(q), y(lerp(q))]), P.rose, 7); k.dot(ux(u), y(sl(u)), 12, P.green, '#fff', 4); k.dot(ux(u), y(lerp(u)), 12, P.rose, '#fff', 4);
      k.text('straight line', ux(.5), y(lerp(.5)) + 56, 28, P.rose, 'center', 650); k.text('great circle', ux(.72), y(10.2), 28, P.green, 'center', 650);
    } };
  });

  /* ---------- outputs of the GAN_Tutorial notebooks, epoch by epoch, always for the same z ---------- */
  demo('epochs', ({ el, ctx: c, W, H, P }) => {
    const k = kit(c, P), SET = { mnist: ['run-dcgan-mnist', 28, 16, 15, 8], fashion: ['run-dcgan-fashion', 28, 16, 15, 8], cifar10: ['run-dcgan-cifar10', 32, 16, 30, 8], cgan: ['run-cgan-mnist', 28, 20, 15, 10], acgan: ['run-acgan-mnist', 28, 20, 15, 10], accifar: ['run-acgan-cifar10', 32, 20, 16, 10] }, img = {};
    let on = el.dataset.set, last = null; const need = q => img[q] ||= (() => { const i = new Image(); i.onload = () => last !== null && self.draw(last); i.src = `img/${SET[q][0]}.webp`; return i; })(); need(on); buttons(el, 'set', v => { on = v; need(v); });
    const names = ['airplane', 'car', 'bird', 'cat', 'deer', 'dog', 'frog', 'horse', 'ship', 'truck'];
    const self = { dur: 11, draw(t) {
      last = t; c.clearRect(0, 0, W, H); const [, s, n, E, cols] = SET[on], im = img[on], e = Math.min(E - 1, Math.floor(clamp((t - .3) / 10) * E)), lab = cols === 10, S = Math.min((W - 10 * (cols - 1)) / cols, (H - (lab ? 116 : 70) - 10) / 2), gx = (W - S * cols) / (cols - 1), top = lab ? 50 : 4;
      if (lab) range(10, j => k.text(on === 'accifar' ? names[j] : String(j), j * (S + gx) + S / 2, 34, on === 'accifar' ? 25 : 32, P.amber, 'center', 700));
      c.imageSmoothingEnabled = false; if (im?.complete && im.naturalWidth) range(n, i => c.drawImage(im, i * s, e * s, s, s, (i % cols) * (S + gx), top + Math.floor(i / cols) * (S + 10), S, S));
      const y = top + 2 * S + 10 + 46; k.text(`epoch ${e + 1} of ${E}`, 0, y + 10, 30, P.ink, 'left', 700); range(E, i => k.box(230 + i * (W - 230) / E, y - 8, (W - 230) / E - 6, 16, 6, i <= e ? P.green : P.line));
    } }; return self;
  });

  /* ---------- conditional GAN in the plane: the same z, three labels ---------- */
  demo('cond', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), R = RUNS.cond, F = R.step.length, p = signed(R.p, 1.7), D = unit(R.D), S = 470, gx = (W - 3 * S) / 2, col = [P.violet, P.blue, P.amber], top = 62;
    return { dur: 11, draw(t) {
      const u = clamp((t - .5) / 9.8) * (F - 1), a = Math.floor(u), b = Math.min(F - 1, a + 1), q = u - a; c.clearRect(0, 0, W, H);
      range(3, m => { const X = m * (S + gx), x = v => X + (v + 1.7) / 3.4 * S, y = v => top + S - (v + 1.7) / 3.4 * S, K = 441; k.field(i => mix(D(a * 3 * K + m * K + i), D(b * 3 * K + m * K + i), q), 21, X, top, S, S); k.box(X, top, S, S, 18, null, P.line);
        for (let i = 0; i < 80; i++) { const at = (f, d) => p(f * 480 + m * 160 + 2 * i + d); k.dot(x(mix(at(a, 0), at(b, 0), q)), y(mix(at(a, 1), at(b, 1), q)), 8, col[m], '#fff', 2.5); } k.text(`label = ${m}`, X + S / 2, 40, 34, col[m], 'center', 750); });
      k.text(`training step ${big(Math.round(mix(R.step[a], R.step[b], q)))}`, W / 2, H - 16, 30, P.muted, 'center', 600);
    } };
  });

  /* ---------- InfoGAN in the plane: four codes, no labels, with and without the information term ---------- */
  demo('codes', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), S = 480, col = [P.violet, P.blue, P.amber, P.rose], top = 64, r = rng(3), C = [[-.85, .8], [.85, .8], [-.85, -.8], [.85, -.8]], data = range(200, i => [C[i % 4][0] + .16 * gauss(r), C[i % 4][1] + .16 * gauss(r)]);
    return { dur: 11, draw(t) {
      c.clearRect(0, 0, W, H); [['noinfo', 'without the information term', P.muted], ['info', 'with the information term', P.green]].forEach(([key, name, cl], m) => { const R = RUNS[key], F = R.step.length, p = R.get ||= signed(R.p, 1.6), u = clamp((t - .5) / 9.6) * (F - 1), a = Math.floor(u), b = Math.min(F - 1, a + 1), q = u - a, X = m ? W - S - 160 : 160, x = v => X + (v + 1.6) / 3.2 * S, y = v => top + S - (v + 1.6) / 3.2 * S;
        k.box(X, top, S, S, 18, '#fff', P.line); data.forEach(d => k.dot(x(d[0]), y(d[1]), 5, '#142b2840')); for (let j = 0; j < 4; j++) for (let i = 0; i < 60; i++) { const at = (f, d) => p(f * 480 + j * 120 + 2 * i + d); k.dot(x(mix(at(a, 0), at(b, 0), q)), y(mix(at(a, 1), at(b, 1), q)), 7.5, col[j], '#fff', 2.5); }
        k.text(name, X + S / 2, 40, 32, cl, 'center', 700); if (m === 0) k.text(`training step ${big(Math.round(mix(R.step[a], R.step[b], q)))}`, W / 2, H - 16, 30, P.muted, 'center', 600); });
      range(4, j => { k.dot(W / 2 - 58, 210 + j * 58, 12, col[j]); k.math(`c = ${j + 1}`, W / 2 - 30, 221 + j * 58, 36, col[j]); });
    } };
  });

  /* ---------- PatchGAN: which 70×70 window does each of the 30×30 answers look at? ---------- */
  demo('patch', ({ ctx: c, W, H, P }) => {
    const k = kit(c, P), S = 512, X = 0, Y = 50, U = W - S, n = 30, s = 2;   /* 256 px drawn at 2×; three stride-2 layers: neighbouring answers look at windows 8 px apart */
    const win = i => 8 * i + 12 - 35;
    const house = (x, y) => { c.save(); c.beginPath(); c.roundRect(x, y, S, S, 14); c.clip(); c.fillStyle = '#edf4fc'; c.fillRect(x, y, S, S); c.fillStyle = '#bfe0d3'; c.fillRect(x, y + 430, S, 90); k.box(x + 90, y + 150, 332, 300, 0, '#f6cf8e', P.ink, 6); k.area([[x + 60, y + 154], [x + 256, y + 34], [x + 452, y + 154]], '#cf7b88'); k.line([[x + 60, y + 154], [x + 256, y + 34], [x + 452, y + 154], [x + 60, y + 154]], P.ink, 6);
      [0, 1, 2].forEach(i => [0, 1].forEach(j => { if (i === 1 && j) return; k.box(x + 126 + i * 98, y + 186 + j * 128, 64, 78, 6, '#dcebfa', P.ink, 5); k.line([[x + 158 + i * 98, y + 186 + j * 128], [x + 158 + i * 98, y + 264 + j * 128]], P.ink, 4); })); k.box(x + 222, y + 330, 68, 120, 8, '#8c6a4a', P.ink, 5); k.dot(x + 274, y + 394, 5, '#ffd76a'); c.restore(); };
    return { dur: 9, draw(t) {
      c.clearRect(0, 0, W, H); house(X, Y); k.box(X, Y, S, S, 14, null, P.line); k.text('image, 256 × 256', X + S / 2, 30, 30, P.ink, 'center', 650); k.text('answers of D, 30 × 30', U + S / 2, 30, 30, P.ink, 'center', 650); const q = S / n;
      const path = [[4, 4], [24, 6], [14, 14], [5, 23], [21, 22]], u = clamp((t - .4) / 8) * (path.length - 1), a = Math.floor(u), b = Math.min(path.length - 1, a + 1), e = ease((u - a) * 1.35), i = Math.round(mix(path[a][0], path[b][0], e)), j = Math.round(mix(path[a][1], path[b][1], e));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = x === i && y === j ? P.amber : '#d5ece4'; c.fillRect(U + x * q + 1, Y + y * q + 1, q - 2, q - 2); } c.strokeStyle = P.amber; c.lineWidth = 5; c.strokeRect(U + i * q - 3, Y + j * q - 3, q + 6, q + 6);
      const x0 = X + win(i) * s, y0 = Y + win(j) * s, w = 70 * s; c.save(); c.beginPath(); c.rect(X, Y, S, S); c.clip(); c.fillStyle = '#ffd76a55'; c.fillRect(x0, y0, w, w); c.lineWidth = 7; c.strokeRect(x0, y0, w, w); c.restore();
      k.line([[x0 + w + 6, y0 + w / 2], [U + i * q - 10, Y + j * q + q / 2]], '#d98200', 4, [10, 10]);
    } };
  });

  /* ---------- CycleGAN in the plane: x -> G(x) -> F(G(x)), with and without the cycle loss ---------- */
  demo('cycle', ({ el, ctx: c, W, H, P }) => {
    const k = kit(c, P), S = 460, col = [P.green, P.blue, P.amber, P.rose, P.violet], top = 60, r = rng(8); let on = el.dataset.set || 'cyc'; buttons(el, 'set', v => { on = v; });
    const Cy = [[0, 1.15], [1.09, .36], [.68, -.93], [-.68, -.93], [-1.09, .36]], Cx = [[-1.05, .75], [-1.05, -.75], [0, 0], [1.05, .75], [1.05, -.75]], bg = C => range(150, i => [C[i % 5][0] + .11 * gauss(r), C[i % 5][1] + .11 * gauss(r)]), dx = bg(Cx), dy = bg(Cy), gx = (W - 3 * S) / 2;
    return { dur: 12, draw(t) {
      const R = RUNS[on], F = R.step.length, X = R.gx ||= signed(R.x, 1.6), Y = R.gy ||= signed(R.y, 1.6), Z = R.gr ||= signed(R.r, 1.6), u = clamp((t - .5) / 8) * (F - 1), a = Math.floor(u), b = Math.min(F - 1, a + 1), q = u - a, fin = ease((t - 9.2) / 1.2); c.clearRect(0, 0, W, H);
      const px = (m, v) => m * (S + gx) + (v + 1.6) / 3.2 * S, py = v => top + S - (v + 1.6) / 3.2 * S, at = (f, i, d) => mix(f(a * 160 + 2 * i + d), f(b * 160 + 2 * i + d), q);
      [['x', dx], ['G(x)', dy], ['F(G(x))', dx]].forEach(([n, d], m) => { k.box(m * (S + gx), top, S, S, 18, '#fff', P.line); d.forEach(e => k.dot(px(m, e[0]), py(e[1]), 5, '#142b2838')); k.math(n, m * (S + gx) + S / 2, 40, 42, P.ink, 'center'); });
      ['G', 'F'].forEach((n, m) => { const x = (m + 1) * S + m * gx; k.arrow(x + 14, top + S / 2, x + gx - 14, top + S / 2, P.muted, 6); k.math(n, x + gx / 2, top + S / 2 - 26, 44, P.ink, 'center'); });
      for (let i = 0; i < 80; i++) { const g = Math.floor(i / 16), x0 = X(2 * i), y0 = X(2 * i + 1), xr = at(Z, i, 0), yr = at(Z, i, 1); if (fin && i % 4 === 0) { c.globalAlpha = fin * .8; k.line([[px(2, x0), py(y0)], [px(2, xr), py(yr)]], col[g], 2.5); c.globalAlpha = 1; } k.dot(px(0, x0), py(y0), 8, col[g], '#fff', 2.5); k.dot(px(1, at(Y, i, 0)), py(at(Y, i, 1)), 8, col[g], '#fff', 2.5); k.dot(px(2, xr), py(yr), 8, col[g], '#fff', 2.5); }
      const e = mix(R.err[a], R.err[b], q); k.text(`training step ${big(Math.round(mix(R.step[a], R.step[b], q)))}`, 0, H - 14, 30, P.muted, 'left', 600); k.text(`average distance from x to F(G(x)): ${e.toFixed(2)}`, W, H - 14, 32, e < .3 ? P.green : P.rose, 'right', 700);
    } };
  });

  /* ---------- a drawn stand-in for a conditional generator: the condition is chosen, z decides the rest ---------- */
  demo('attrs', ({ el, ctx: c, W, H, P }) => {
    const k = kit(c, P), r = rng(21), HUE = { green: ['#bfe0d3', '#2f9d80'], violet: ['#dccff2', '#6a45b0'], amber: ['#ffe49a', '#d98200'] }, st = { hue: 'green', ear: 'pointed', gls: 'yes' }; let auto = true;
    const Z = range(6, () => ({ w: mix(.82, 1.16, r()), e: mix(.26, .42, r()), y: mix(-.2, .02, r()), m: mix(-.5, 1, r()), n: r(), f: r() }));
    ['hue', 'ear', 'gls'].forEach(q => buttons(el, q, v => { auto = false; st[q] = v; }));
    const one = (z, X, Y, R, s) => {
      const [body, dark] = HUE[s.hue], w = R * z.w, h = R * (1.9 - z.w); c.save(); c.translate(X, Y); c.lineJoin = c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = P.ink;
      [-1, 1].forEach(q => { c.save(); c.scale(q, 1); c.beginPath(); if (s.ear === 'round') c.arc(w * .68, -h * .8, R * .3, 0, 7); else if (s.ear === 'pointed') { c.moveTo(w * .22, -h * .86); c.lineTo(w * .82, -h * 1.42); c.lineTo(w * .9, -h * .4); } else c.ellipse(w * .42, -h * 1.2, R * .19, R * .56, .18, 0, 7); c.closePath(); c.fillStyle = body; c.fill(); c.stroke(); c.restore(); });
      c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, 7); c.fillStyle = body; c.fill(); c.stroke();
      if (z.f > .5) { c.fillStyle = dark; [-1, 1].forEach(q => range(3, i => { c.beginPath(); c.arc(q * (w * .62 + (i - 1) * 13), h * .3 + (i % 2) * 11, 4.5, 0, 7); c.fill(); })); }
      const ex = w * z.e, ey = h * z.y; c.fillStyle = P.ink; [-1, 1].forEach(q => { c.beginPath(); c.arc(q * ex, ey, R * .085, 0, 7); c.fill(); });
      if (s.gls === 'yes') { c.strokeStyle = dark; c.lineWidth = 7; const g = Math.min(R * .25, ex - 6); [-1, 1].forEach(q => { c.beginPath(); c.arc(q * ex, ey, g, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(-ex + g, ey); c.lineTo(ex - g, ey); c.stroke(); c.strokeStyle = P.ink; }
      c.lineWidth = 6; c.beginPath(); c.moveTo(-w * .26, h * (.42 - .06 * z.m)); c.quadraticCurveTo(0, h * (.42 + .24 * z.m), w * .26, h * (.42 - .06 * z.m)); c.stroke();
      c.beginPath(); c.moveTo(-R * .07, h * .13); c.lineTo(R * .07, h * .13); c.lineTo(0, h * .13 + R * .08); c.closePath(); c.fillStyle = dark; c.fill(); c.restore();
    };
    const plan = [{ hue: 'violet', ear: 'round', gls: 'no' }, { hue: 'amber', ear: 'long', gls: 'no' }, { hue: 'amber', ear: 'pointed', gls: 'no' }, null];
    return { dur: 5.6, draw(t) {
      c.clearRect(0, 0, W, H); const s = auto ? plan[Math.min(3, Math.floor(t / 1.4))] || st : st;
      if (auto) el.closest('.slide').querySelectorAll('.btns button').forEach(b => { const [q, v] = Object.entries(b.dataset)[0]; b.classList.toggle('on', s[q] === v); });
      Z.forEach((z, i) => { const X = W / 12 + i * W / 6; one(z, X, 300, 100, s); k.math(`z_${i + 1}`, X, H - 24, 38, P.muted, 'center'); });
      const tag = `${{ green: 'green', violet: 'violet', amber: 'yellow' }[s.hue]},  ${s.ear} ears,  ${s.gls === 'yes' ? 'glasses' : 'no glasses'}`; k.box(W / 2 - 300, 4, 600, 64, 32, P.amberBg, '#f3dba8'); k.text(tag, W / 2, 47, 32, P.amber, 'center', 700);
    } };
  });
})();
