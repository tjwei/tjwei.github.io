/* Animations of this deck. Every number shown is computed here, with fixed random seeds. */
const rand = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const lap = r => { const u = r() - .5; return -Math.sign(u) * Math.log(1 - 2 * Math.abs(u)); };                       // Laplace noise, scale 1
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r());
const power = (b, e, n) => { let v = 1n; b = BigInt(b) % BigInt(n); n = BigInt(n); e = BigInt(e); while (e) { if (e & 1n) v = v * b % n; b = b * b % n; e >>= 1n; } return Number(v); };
const kit = (c, P) => ({
  text(s, x, y, size = 28, color = P.ink, align = 'left', weight = 500, font = P.sans) { c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); },
  line(pts, color, w = 4, dash = []) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.lineJoin = c.lineCap = 'round'; c.stroke(); c.setLineDash([]); },
  dot(x, y, r, color, ring) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); if (ring) { c.strokeStyle = ring; c.lineWidth = 3; c.stroke(); } },
  box(x, y, w, h, r, fill, stroke, lw = 3) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } },
  arrow(x1, y1, x2, y2, color, w = 5) { const a = Math.atan2(y2 - y1, x2 - x1), h = 15; this.line([[x1, y1], [x2, y2]], color, w); this.line([[x2 - h * Math.cos(a - .5), y2 - h * Math.sin(a - .5)], [x2, y2], [x2 - h * Math.cos(a + .5), y2 - h * Math.sin(a + .5)]], color, w); },
});

/* Linking two tables: a hospital record is re-identified when exactly one voter has the same zip code, birthday and sex */
demo('linkage', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P);
  const med = [['02138', '1945-07-31', 'M', 'heart test'], ['02139', '1962-03-14', 'F', 'fracture'], ['02138', '1945-07-31', 'F', 'asthma'], ['02141', '1978-11-02', 'M', 'allergy'], ['02139', '1962-08-09', 'F', 'prenatal'], ['02140', '1950-01-20', 'M', 'diabetes']];
  const vot = [['Person A', '02141', '1978-11-02', 'M'], ['Person B', '02139', '1971-05-05', 'F'], ['Person C', '02138', '1945-07-31', 'M'], ['Person D', '02140', '1950-01-20', 'M'], ['Person E', '02139', '1962-03-14', 'F'], ['Person F', '02138', '1988-12-25', 'F']];
  const hit = med.map(m => vot.map((v, j) => v[1] === m[0] && v[2] === m[1] && v[3] === m[2] ? j : -1).filter(j => j >= 0));
  const X1 = [20, 150, 340, 420], X2 = [980, 1130, 1260, 1450], y0 = 128, dy = 74;
  return { dur: 8, draw(t) {
    c.clearRect(0, 0, W, H); const cur = Math.floor((t - .8) / 1.05), f = (t - .8) / 1.05 - cur;
    k.text('De-identified medical records', 20, 40, 32, P.rose, 'left', 700); k.text('Public voter roll', 980, 40, 32, P.blue, 'left', 700);
    ['ZIP code', 'Birth date', 'Sex', 'Diagnosis'].forEach((s, i) => k.text(s, X1[i], 90, 26, P.muted, 'left', 650)); ['Name', 'ZIP code', 'Birth date', 'Sex'].forEach((s, i) => k.text(s, X2[i], 90, 26, P.muted, 'left', 650));
    med.forEach((m, i) => { const y = y0 + i * dy, done = i < cur || t >= 7.6, on = i === cur && t < 7.6, found = hit[i].length === 1;
      k.box(4, y - 6, 606, 60, 12, on ? P.amberBg : done && found ? P.roseBg : P.gray, on ? '#f3dba8' : done && found ? '#f2c9cf' : P.line);
      m.forEach((s, q) => k.text(s, X1[q], y + 34, 28, q === 3 ? P.rose : P.ink, 'left', q === 3 ? 700 : 500)); });
    vot.forEach((v, j) => { const y = y0 + j * dy, i = hit.findIndex(h => h.length === 1 && h[0] === j), done = i >= 0 && (i < cur || t >= 7.6);
      k.box(964, y - 6, 728, 60, 12, done ? P.blueBg : P.gray, done ? '#c6dcf3' : P.line); v.forEach((s, q) => k.text(s, X2[q], y + 34, 28, q ? P.ink : P.blue, 'left', q ? 500 : 700)); });
    med.forEach((m, i) => { if (hit[i].length !== 1) return; const e = t >= 7.6 ? 1 : i < cur ? 1 : i === cur ? ease(f * 1.6) : 0; if (!e) return; const a = [614, y0 + i * dy + 24], b = [960, y0 + hit[i][0] * dy + 24]; k.line([a, [mix(a[0], b[0], e), mix(a[1], b[1], e)]], P.rose, 5); });
    const n = med.filter((m, i) => hit[i].length === 1 && (i < cur || t >= 7.6)).length;
    k.text(`ZIP code + birth date + sex: ${med.length} records, ${n} people identified`, W / 2, H - 14, 34, P.ink, 'center', 720);
  } };
});

/* Mobility traces: how many people in a simulated town are singled out by k (place, hour) points of their own trace */
demo('traces', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(8), N = 600, G = 10, cell = () => Math.floor(Math.sqrt(r()) * G) * G + Math.floor(Math.sqrt(r()) * G);
  const near = p => { const x = Math.min(G - 1, Math.max(0, p % G + Math.floor(r() * 3) - 1)), y = Math.min(G - 1, Math.max(0, Math.floor(p / G) + Math.floor(r() * 3) - 1)); return y * G + x; };
  const ppl = Array.from({ length: N }, () => { const home = cell(), work = cell(); return Array.from({ length: 24 }, (_, h) => h < 7 || h > 20 ? home : h > 8 && h < 18 ? (r() < .75 ? work : near(work)) : r() < .5 ? near(home) : near(work)); });
  const pct = [1, 2, 3, 4, 5].map(m => { let u = 0; for (const p of ppl) { const hs = [...Array(24).keys()]; for (let i = 0; i < m; i++) { const j = i + Math.floor(r() * (24 - i)); [hs[i], hs[j]] = [hs[j], hs[i]]; } if (ppl.filter(q => hs.slice(0, m).every(h => q[h] === p[h])).length === 1) u++; } return u / N; });
  const me = ppl[41], hrs = [3, 11, 18, 8, 20], left = [1, 2, 3, 4, 5].map(m => ppl.map((q, i) => i).filter(i => hrs.slice(0, m).every(h => ppl[i][h] === me[h])));
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const m = Math.min(5, 1 + Math.floor(t / 1.3)), s = 50;
    k.text('One person’s trail', 0, 34, 30, P.green, 'left', 700);
    for (let i = 0; i < G * G; i++) { k.box(i % G * s + 2, 60 + Math.floor(i / G) * s + 2, s - 5, s - 5, 8, P.gray, P.line, 2); }
    const xy = p => [p % G * s + s / 2, 60 + Math.floor(p / G) * s + s / 2]; k.line(hrs.slice(0, m).sort((a, b) => a - b).map(h => xy(me[h])), '#bfe0d3', 6);
    hrs.slice(0, m).forEach((h, i) => { const [x, y] = xy(me[h]); k.dot(x, y, 21, i === m - 1 ? P.rose : P.green); k.text(h, x, y + 9, 24, '#fff', 'center', 700); });
    k.text(`Know ${m} points: ${left[m - 1].length} of ${N} people match`, 0, H - 14, 28, P.ink, 'left', 680);
    const x0 = 620, bw = 62, y1 = H - 100, h0 = 400; k.text('Share that can be singled out', x0, 34, 30, P.violet, 'left', 700); k.line([[x0, y1], [W - 6, y1]], P.muted, 3);
    pct.forEach((v, i) => { if (i >= m) return; const e = ease(i < m - 1 ? 1 : (t - i * 1.3) / .7), x = x0 + 14 + i * 84, h = h0 * v * e; k.box(x, y1 - h, bw, h, 8, i === m - 1 ? P.violet : '#b9a3e0'); k.text(Math.round(v * 100) + '%', x + bw / 2, y1 - h - 12, 26, P.violet, 'center', 720); k.text(i + 1, x + bw / 2, y1 + 34, 26, P.muted, 'center', 650); });
    k.text('number of known (place, time) points', x0 + 210, H - 14, 26, P.muted, 'center');
  } };
});

/* Two neighbouring data sets, answers 0 and 1, with Laplace noise of scale 1/epsilon */
demo('laplace', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), f = (x, m, e) => e / 2 * Math.exp(-e * Math.abs(x - m)), X = x => W / 2 + (x - .5) * 165, y0 = H - 62;
  return { dur: 7, draw(t) {
    const e = t < 2 ? mix(3, .3, ease(t / 2)) : t < 4 ? .3 : mix(.3, 1, ease((t - 4) / 1.6)), S = 420 / Math.max(e / 2, .32), Y = v => y0 - v * S; c.clearRect(0, 0, W, H);
    [[0, P.blue, 'rgba(29,95,174,.13)', 'without you'], [1, P.amber, 'rgba(232,176,74,.22)', 'with you']].forEach(([m, col, fill, name], i) => {
      const p = []; for (let x = -4.6; x <= 5.6; x += .02) p.push([X(x), Y(f(x, m, e))]); c.beginPath(); c.moveTo(p[0][0], y0); p.forEach(q => c.lineTo(...q)); c.lineTo(p.at(-1)[0], y0); c.fillStyle = fill; c.fill(); k.line(p, col, 6);
      k.text(name, X(m) + (i ? 26 : -26), Y(f(m, m, e)) - 8, 34, col, i ? 'left' : 'right', 750); });
    k.line([[60, y0], [W - 60, y0]], P.muted, 3); k.text('the published answer, with noise added', W / 2, H - 14, 28, P.muted, 'center');
    k.text(`ε = ${e.toFixed(2)}`, 70, 60, 48, P.green, 'left', 780); k.text(`Probabilities differ by ≤ ${Math.exp(e).toFixed(2)}×`, 70, 108, 30, P.ink, 'left', 650);
    k.text(e > 1.6 ? 'You can tell who is in' : e < .6 ? 'You can hardly tell' : 'Not easy to tell', W - 70, 60, 36, e > 1.6 ? P.rose : P.green, 'right', 750);
  } };
});

/* Average height: subtracting two exact averages gives one person's height; noise stops that */
demo('height', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), h = [172, 165, 180, 158, 169, 176], r = rand(5), a6 = h.reduce((a, b) => a + b) / 6, a5 = h.slice(0, 5).reduce((a, b) => a + b) / 5;
  const est = Array.from({ length: 60 }, () => 6 * (a6 + 10 * lap(r)) - 5 * (a5 + 12 * lap(r)));      // heights limited to 140-200: sensitivity 60/n, epsilon = 1
  const man = (x, s, col, a) => { c.globalAlpha = a; const y = 330, hh = (s - 100) * 3; k.box(x - 44, y - hh, 88, hh, 44, col, P.ink, 5); k.dot(x - 14, y - hh + 48, 6, P.ink); k.dot(x + 14, y - hh + 48, 6, P.ink); c.globalAlpha = 1; };
  return { dur: 8, draw(t) {
    c.clearRect(0, 0, W, H); const out = t > 1.8 && t < 4.2; h.forEach((s, i) => { man(70 + i * 120, s, i === 5 ? '#e8b04a' : '#dccff2', i === 5 ? out ? .12 : 1 : 1); });
    k.line([[10, 333], [730, 333]], P.muted, 3); k.text('you', 670, 372, 30, P.amber, 'center', 750); k.text('five other people', 310, 372, 28, P.violet, 'center', 650);
    const x = 830, on = (s, f) => { c.globalAlpha = ease((t - s) / .4); f(); c.globalAlpha = 1; };
    on(.6, () => { k.text('Average of six', x, 60, 32, P.ink); k.text(a6.toFixed(1), W - 40, 60, 44, P.amber, 'right', 780); });
    on(2, () => { k.text('Average of five, after you leave', x, 130, 32, P.ink); k.text(a5.toFixed(1), W - 40, 130, 44, P.violet, 'right', 780); });
    on(3.2, () => { k.box(x - 26, 168, W - x + 6, 92, 16, P.roseBg, '#f2c9cf'); k.text(`6 × ${a6.toFixed(1)} − 5 × ${a5.toFixed(1)} =`, x, 228, 34, P.ink); k.text((6 * a6 - 5 * a5).toFixed(0) + '\xa0cm', W - 40, 230, 46, P.rose, 'right', 800); });
    on(4.8, () => { k.text('Add differential privacy noise (ε = 1) to both averages, then do the same subtraction 60 times:', 10, 446, 30, P.green, 'left', 700); });
    const X = v => W / 2 + (v - 176) / 700 * (W / 2 - 40); if (t > 4.8) { k.line([[20, 530], [W - 20, 530]], P.muted, 3); [-400, -200, 0, 176, 400, 600].forEach(v => { k.line([[X(v), 522], [X(v), 538]], P.muted, 3); k.text(v, X(v), 576, 26, v === 176 ? P.rose : P.muted, 'center', v === 176 ? 750 : 500); });
      est.slice(0, Math.round(60 * ease((t - 5.2) / 2.2))).forEach(v => { if (Math.abs(v - 176) < 690) { c.globalAlpha = .55; k.dot(X(v), 506, 11, P.green); c.globalAlpha = 1; } }); }
  } };
});

/* Reconstruction: random subset counts with bounded noise, solved by least squares, then rounded to bits */
demo('recon', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), n = 60, m = 240, noise = [0, 1, 2, 4, 8, 16, 30], r = rand(21);
  const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;[A[i], A[p]] = [A[p], A[i]];[b[i], b[p]] = [b[p], b[i]]; for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; if (!f) continue; for (let q = i; q < n; q++) A[j][q] -= f * A[i][q]; b[j] -= f * b[i]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; } return x; };
  const truth = Array.from({ length: n }, () => r() < .5 ? 1 : 0), run = E => { const Q = Array.from({ length: m }, () => Array.from({ length: n }, () => r() < .5 ? 1 : 0)), a = Q.map(q => q.reduce((s, v, i) => s + v * truth[i], 0) + (2 * r() - 1) * E);
    const A = truth.map((_, i) => truth.map((_, j) => Q.reduce((s, q) => s + q[i] * q[j], 0))), b = truth.map((_, i) => Q.reduce((s, q, l) => s + q[i] * a[l], 0)); return solve(A, b).map(v => v > .5 ? 1 : 0); };
  const res = noise.map(E => { const runs = Array.from({ length: 6 }, () => run(E)); return { E, g: runs[0], acc: runs.reduce((s, g) => s + g.filter((v, i) => v === truth[i]).length, 0) / 6 / n }; });
  return { dur: 7.5, draw(t) {
    c.clearRect(0, 0, W, H); const i = Math.min(res.length - 1, Math.floor(t / 1.05)), q = res[i], s = 52, ok = q.g.filter((v, j) => v === truth[j]).length;
    k.text(`Noise per query: up to ±${q.E}`, 0, 38, 34, P.green, 'left', 720);
    q.g.forEach((v, j) => { const x = j % 12 * s, y = 74 + Math.floor(j / 12) * (s + 24), good = v === truth[j]; k.box(x + 2, y, s - 6, s + 10, 9, good ? P.greenBg : P.roseBg, good ? '#bfe0d3' : P.rose, good ? 2 : 4); k.text(v, x + s / 2 - 1, y + 42, 30, good ? P.green : P.rose, 'center', 700); });
    k.text(`Recovering ${n} people’s secret bits: ${ok} correct`, 0, 506, 32, P.ink, 'left', 700); k.text(`Using only ${m} answers to “how many 1s in a random group?”`, 0, 552, 27, P.muted);
    const x0 = 840, x1 = W - 50, y0 = 470, X = j => x0 + (x1 - x0) * j / (res.length - 1), Y = v => y0 - (v - .4) / .6 * 370; k.text('Average recovery accuracy', x0 - 60, 38, 30, P.blue, 'left', 700);
    k.line([[x0 - 10, 84], [x0 - 10, y0], [x1 + 20, y0]], P.muted, 3); k.line([[x0 - 10, Y(.5)], [x1, Y(.5)]], P.rose, 3, [10, 10]); k.text('guessing, 50%', x0 + 10, Y(.5) - 14, 26, P.rose, 'left', 650);
    [.6, .8, 1].forEach(v => k.text(v * 100 + '%', x0 - 24, Y(v) + 10, 25, P.muted, 'right')); res.forEach((o, j) => k.text('±' + o.E, X(j), y0 + 38, 26, j === i ? P.blue : P.muted, 'center', j === i ? 750 : 500)); k.text('size of the noise', (x0 + x1) / 2, y0 + 82, 27, P.muted, 'center');
    k.line(res.slice(0, i + 1).map((o, j) => [X(j), Y(o.acc)]), P.blue, 6); res.slice(0, i + 1).forEach((o, j) => k.dot(X(j), Y(o.acc), 10, P.blue, '#fff')); k.text(`${Math.round(q.acc * 100)}%`, x1 + 20, 40, 40, P.blue, 'right', 780);
  } };
});

/* Randomized response: 1000 simulated people, 30% would truthfully say yes */
demo('rr', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(77), N = 1000, p = .3, A = Array.from({ length: N }, () => { const real = r() < p, honest = r() < .5; return { honest, yes: honest ? real : r() < .5 }; }), est = []; let y = 0; A.forEach((a, i) => { y += a.yes; est.push(2 * y / (i + 1) - .5); });
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const n = Math.max(1, Math.round(N * ease(t / 6.6))), s = 19; k.text(`${n} answers so far`, 0, 36, 32, P.ink, 'left', 700);
    A.slice(0, n).forEach((a, i) => k.dot(12 + i % 40 * s, 74 + Math.floor(i / 40) * s, 7.4, a.yes ? P.green : '#d5e2dd')); const yes = A.slice(0, n).filter(a => a.yes).length;
    k.dot(14, 588, 11, P.green); k.text(`“Yes”: ${yes} (${(yes / n * 100).toFixed(1)}%)`, 36, 598, 30, P.green, 'left', 700); k.dot(464, 588, 11, '#d5e2dd'); k.text(`“No”: ${n - yes}`, 486, 598, 30, P.muted, 'left', 600);
    const x0 = 920, x1 = W - 40, y0 = 470, X = i => x0 + (x1 - x0) * i / N, Y = v => y0 - Math.min(1, Math.max(0, v)) / .7 * 380; k.text('True share, recovered from the answers: 2λ − 1/2', x0 - 50, 36, 30, P.blue, 'left', 700);
    k.line([[x0, 84], [x0, y0], [x1, y0]], P.muted, 3); [0, .2, .4, .6].forEach(v => k.text(v * 100 + '%', x0 - 12, Y(v) + 9, 25, P.muted, 'right')); [0, 500, 1000].forEach(v => k.text(v, X(v), y0 + 38, 25, P.muted, 'center')); k.text('number of answers', (x0 + x1) / 2, y0 + 78, 26, P.muted, 'center');
    k.line([[x0, Y(p)], [x1, Y(p)]], P.rose, 4, [12, 10]); k.text('true share 30%', x1, Y(p) + 40, 27, P.rose, 'right', 700); c.save(); c.beginPath(); c.rect(x0, 80, x1 - x0, y0 - 80); c.clip(); k.line(est.slice(4, n).map((v, i) => [X(i + 5), Y(v)]), P.blue, 5); c.restore();
    k.text(`estimate ${(est[n - 1] * 100).toFixed(1)}%`, x1, 598, 40, P.blue, 'right', 780);
  } };
});

/* One step of DP-SGD in two dimensions: per-example gradients, clipping to length C, noisy average */
demo('dpsgd', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(4), C = 1, S = 105, g = Array.from({ length: 9 }, (_, i) => i ? [.8 + .55 * gauss(r), .45 + .5 * gauss(r)] : [-1.15, 1.75]), cl = g.map(v => { const l = Math.hypot(...v), f = Math.min(1, C / l); return [v[0] * f, v[1] * f]; }), avg = a => [0, 1].map(i => a.reduce((s, v) => s + v[i], 0) / a.length), m = avg(cl), nz = [1.1 * gauss(r) / 9, 1.1 * gauss(r) / 9];
  return { dur: 6.5, draw(t) {
    c.clearRect(0, 0, W, H); const cx = [270, 848, 1426], cy = 330, ar = (o, v, col, w) => k.arrow(o, cy, o + v[0] * S, cy - v[1] * S, col, w);
    ['1\u2003One gradient per example', '2\u2003Clip to length C at most', '3\u2003Average, then add noise'].forEach((s, i) => { c.globalAlpha = ease((t - i * 1.9 + .3) / .5); k.text(s, cx[i], 40, 32, [P.blue, P.amber, P.green][i], 'center', 720); k.box(cx[i] - 256, 66, 512, 480, 20, null, P.line); c.globalAlpha = 1; });
    g.forEach((v, i) => { const e = ease((t - .2 - i * .1) / .5); if (e > 0) ar(cx[0], v.map(q => q * e), i ? P.blue : P.rose, i ? 5 : 7); });
    const e = ease((t - 2.2) / 1.1); if (t > 1.8) { c.beginPath(); c.arc(cx[1], cy, C * S, 0, 7); c.fillStyle = P.amberBg; c.fill(); c.strokeStyle = '#e8b04a'; c.lineWidth = 4; c.stroke(); g.forEach((v, i) => ar(cx[1], [mix(v[0], cl[i][0], e), mix(v[1], cl[i][1], e)], i ? P.blue : P.rose, i ? 5 : 7)); k.text('C', cx[1] + C * S * .75 + 14, cy + C * S * .75 + 20, 32, P.amber, 'left', 750); }
    if (t > 3.9) { const q = ease((t - 3.9) / .6); ar(cx[2], m.map(v => v * q * 2), P.muted, 6); if (t > 4.7) { for (let i = 0; i < 160; i++) { const s = rand(300 + i), x = m[0] + 1.1 * gauss(s) / 9, y = m[1] + 1.1 * gauss(s) / 9; k.dot(cx[2] + x * 2 * S, cy - y * 2 * S, 4, 'rgba(8,125,102,.28)'); } ar(cx[2], [2 * (m[0] + nz[0] * ease((t - 4.7) / .8)), 2 * (m[1] + nz[1] * ease((t - 4.7) / .8))], P.green, 8); } }
    k.text('Red: one very unusual example', cx[0], 588, 27, P.rose, 'center', 650); if (t > 2.6) k.text('However unusual, its pull is at most C', cx[1], 588, 27, P.amber, 'center', 650); if (t > 4.7) k.text('You can’t see who is in there', cx[2], 588, 27, P.green, 'center', 650);
  } };
});

/* Federated averaging: five phones fit a line on their own data, only the two parameters travel */
demo('fedavg', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(15), col = [P.blue, P.amber, P.rose, P.violet, P.green], A = .62, B = .2, ph = [0, 1, 2, 3, 4].map(i => Array.from({ length: 7 + i }, () => { const x = i * .16 + r() * .36; return [x, A * x + B + .05 * gauss(r)]; })), all = ph.flat();
  const hist = [{ g: [-.55, .92], l: null }]; for (let q = 0; q < 8; q++) { const g0 = hist.at(-1).g, l = ph.map(d => { let [a, b] = g0; for (let s = 0; s < 25; s++) { let ga = 0, gb = 0; d.forEach(([x, y]) => { const e = a * x + b - y; ga += e * x; gb += e; }); a -= .55 * ga / d.length; b -= .55 * gb / d.length; } return [a, b]; }); hist.push({ l, g: [0, 1].map(i => l.reduce((s, v, j) => s + v[i] * ph[j].length, 0) / all.length) }); }
  const mse = ([a, b]) => all.reduce((s, [x, y]) => s + (a * x + b - y) ** 2, 0) / all.length;
  const plot = (x, y, w, h, d, lines) => { k.box(x, y, w, h, 14, '#fff', P.line); const X = v => x + 14 + v * (w - 28), Y = v => y + h - 12 - v * (h - 24); c.save(); c.beginPath(); c.rect(x + 3, y + 3, w - 6, h - 6); c.clip(); lines.forEach(([p, cl, lw]) => k.line([[X(0), Y(p[1])], [X(1), Y(p[0] + p[1])]], cl, lw)); d.forEach(([p, cl]) => p.forEach(q => k.dot(X(q[0]), Y(q[1]), w > 300 ? 6 : 6, cl))); c.restore(); };
  return { dur: 9.6, draw(t) {
    c.clearRect(0, 0, W, H); const q = Math.min(7, Math.floor(t / 1.2)), f = t >= 9.6 ? 1 : (t - q * 1.2) / 1.2, a = hist[q], b = hist[q + 1], g = f > .8 ? b.g : a.g, sx = 648, sw = 400, up = f > .5;
    ph.forEach((d, i) => { const x = 20 + i * 340 + 40, top = [sx + sw / 2, 262], e = up ? ease((f - .5) / .3) : ease(f / .3), px = x + 108; k.line([[px, 372], [top[0] + (i - 2) * 70, 262]], P.line, 4); if (f < .8 && t < 9.6) { const u = up ? e : 1 - e; k.dot(mix(px, top[0] + (i - 2) * 70, u), mix(372, 262, u), 13, up ? col[i] : P.ink); }
      k.box(x - 14, 372, 244, 222, 30, P.gray, P.ink, 5); const m = ease((f - .3) / .2); plot(x, 396, 216, 164, [[d, col[i]]], [[a.g.map((v, j) => mix(v, b.l[i][j], m)), col[i], 5]]); k.dot(x + 108, 577, 7, P.ink); });
    k.text('Server: gets only two parameters, then averages', sx + sw / 2, 34, 30, P.ink, 'center', 700); plot(sx, 52, sw, 208, [], [...(up ? b.l.map((l, i) => [l, col[i] + '55', 4]) : []), [g, P.ink, 8]]);
    k.text(`Round ${f > .8 ? q + 1 : q}`, 30, 100, 44, P.green, 'left', 780); k.text(`Error on all the data ${mse(g).toFixed(4)}`, 30, 150, 30, P.muted, 'left', 600);
    k.text(['Send the model down', 'Each trains on its own data', 'Send back only parameters', 'Average into a new model'][f < .3 ? 0 : f < .5 ? 1 : f < .8 ? 2 : 3], W - 30, 100, 36, P.blue, 'right', 720); k.text('The data never leave the phones', W - 30, 150, 30, P.muted, 'right', 600);
  } };
});

/* Diffie-Hellman numbers: x → 2^x mod 2027 jumps around, so reading x back from the result means searching */
demo('dh', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), p = 2027, g = 2, a = 1213, b = 745, A = power(g, a, p), B = power(g, b, p), K = power(B, a, p), v = [1]; for (let i = 1; i < p - 1; i++) v.push(v.at(-1) * g % p);
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const x0 = 70, x1 = 1010, y0 = 520, y1 = 60, X = i => x0 + (x1 - x0) * i / p, Y = q => y0 - (y0 - y1) * q / p, n = Math.round((p - 1) * ease(t / 3.2)); k.text('2ˣ mod 2027', x0, 38, 30, P.green, 'left', 720); k.line([[x0, y1], [x0, y0], [x1, y0]], P.muted, 3);
    for (let i = 0; i < n; i++) k.dot(X(i), Y(v[i]), 3, 'rgba(8,125,102,.45)'); k.text('x', x1, y0 + 40, 30, P.muted, 'right', 700);
    [[a, A, P.rose, 'a'], [b, B, P.blue, 'b']].forEach(([i, q, cl, s], j) => { if (t < 3.4 + j * .5) return; k.line([[X(i), y0], [X(i), Y(q)], [x0, Y(q)]], cl, 3, [9, 8]); k.dot(X(i), Y(q), 11, cl, '#fff'); k.text(`${s} = ${i}`, X(i), y0 + 38, 28, cl, 'center', 720); });
    const L = 1090, row = (y, s, d, cl, big) => { c.globalAlpha = ease((t - d) / .4); k.text(s, L, y, big || 32, cl, 'left', big ? 780 : 600); c.globalAlpha = 1; };
    row(80, 'Public: p = 2027, g = 2', .3, P.muted); row(152, `Alice sends 2^${a} → ${A}`, 3.4, P.rose); row(206, `Bob sends 2^${b} → ${B}`, 3.9, P.blue);
    row(292, `Alice: ${B}^${a} mod p = ${power(B, a, p)}`, 4.7, P.rose); row(346, `Bob: ${A}^${b} mod p = ${power(A, b, p)}`, 5.1, P.blue); if (t > 5.6) { k.box(L - 20, 386, W - L + 10, 92, 18, P.greenBg, '#bfe0d3'); } row(448, `Shared secret\u2003${K}`, 5.6, P.green, 44);
    row(534, `An eavesdropper sees only ${A} and ${B}`, 6.1, P.ink, 30);
  } };
});

/* Additive sharing of 1234 modulo 10000, repeated: every share on its own is uniform */
demo('additive', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), M = 10000, S = 1234, r = rand(31), N = 6000, T = [[7391, 5204, 8639]]; while (T.length < N) { const a = Math.floor(r() * M), b = Math.floor(r() * M); T.push([a, b, ((S - a - b) % M + M) % M]); }
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const n = t < 1 ? 1 : Math.max(1, Math.round(N * ((t - 1) / 6) ** 2.2)), s = T[n - 1], cl = [P.blue, P.amber, P.violet], cnt = [0, 1, 2].map(() => Array(20).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) cnt[j][Math.floor(T[i][j] / 500)]++;
    const f = v => String(v).padStart(4, '0'); k.text(`${f(s[0])} + ${f(s[1])} + ${f(s[2])} = ${s[0] + s[1] + s[2]} ≡ 1234 (mod 10000)`, W / 2, 52, 44, P.ink, 'center', 740, P.mono); k.text(`Sharing the same secret, round ${n}`, W / 2, 104, 30, P.muted, 'center', 600);
    cnt.forEach((q, j) => { const x0 = 30 + j * 566, w = 504, y0 = 450; q.forEach((v, i) => { const h = Math.min(250, v / (n / 20) * 150 * Math.min(1, n / 60)); k.box(x0 + i * w / 20 + 1, y0 - h, w / 20 - 3, h, 4, cl[j]); }); k.line([[x0, y0], [x0 + w, y0]], P.muted, 3); k.text(`What person ${j + 1} holds`, x0 + w / 2, y0 + 78, 29, cl[j], 'center', 700); k.text('0', x0, y0 + 36, 25, P.muted); k.text('9999', x0 + w, y0 + 36, 25, P.muted, 'right'); });
  } };
});

/* Threshold 3: two points leave every secret possible, a third point fixes the parabola */
demo('shamir', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), x0 = 120, X = x => x0 + x * 215, Y = y => H - 80 - y * 82, Q = [[1.2, 2.3], [2.6, 4.4]], T = [3.8, 0];
  const para = s => { const [[a, b], [d, e]] = Q, u = (b - s) / a, w = (e - s) / d, q = (w - u) / (d - a), p = u - q * a; return x => s + p * x + q * x * x; }; T[1] = para(1)(T[0]); const ql = (pts, x) => pts.reduce((s, [a, b], i) => s + b * pts.reduce((m, [d], j) => i === j ? m : m * (x - d) / (a - d), 1), 0), sec = ql([...Q, T], 0);
  const curve = (f, cl, w) => { const p = []; for (let x = 0; x <= 4.7; x += .05) p.push([X(x), Y(f(x))]); k.line(p, cl, w); };
  return { dur: 8, draw(t) {
    c.clearRect(0, 0, W, H); const third = t > 5; k.line([[x0, 20], [x0, H - 80], [X(4.9), H - 80]], P.muted, 3); c.save(); c.beginPath(); c.rect(x0 - 40, 0, X(4.75), H - 78); c.clip();
    if (t > .8) for (let i = 0; i < 24; i++) { const s = .1 + i * .28; if (t > .8 + i * .12) curve(para(s), third ? 'rgba(125,147,141,.16)' : 'rgba(29,95,174,.20)', 3); }
    if (!third && t > .8) { const s = 3.3 + 2.9 * Math.sin((t - .8) * 1.4); curve(para(s), P.blue, 7); k.dot(x0, Y(s), 14, P.blue, '#fff'); } if (third) { curve(x => ql([...Q, T], x), P.green, 8); } c.restore();
    Q.forEach((q, i) => { k.dot(X(q[0]), Y(q[1]), 16, P.amber, '#fff'); k.text(`Share ${i + 1}`, X(q[0]) + 26, Y(q[1]) + 42, 28, P.amber, 'left', 720); }); if (third) { k.dot(X(T[0]), Y(T[1]), 16 * ease((t - 5) / .3), P.rose, '#fff'); k.text('Share 3', X(T[0]) + 26, Y(T[1]) + 4, 28, P.rose, 'left', 720); k.dot(x0, Y(sec), 18, P.green, '#fff'); k.text('Secret', x0 - 24, Y(sec) + 10, 28, P.green, 'right', 780); }
    k.text(third ? 'Three points: only one parabola left' : t > .8 ? 'Two points: every secret on the y-axis is possible' : 'Two shares in hand', X(2.4), H - 22, 34, third ? P.green : P.blue, 'center', 740);
  } };
});

/* Blakley: three planes in space, each one a share; drawn as their intersection with a cube */
demo('blakley', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), S = [.18, -.12, .1], Ns = [[.25, .2, 1], [1, -.35, .15], [-.2, 1, .3]], cols = [['rgba(29,95,174,.26)', P.blue], ['rgba(232,176,74,.34)', P.amber], ['rgba(106,69,176,.24)', P.violet]], dot3 = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const V = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]), Ed = []; V.forEach((a, i) => V.forEach((b, j) => { if (i < j && a.filter((v, q) => v !== b[q]).length === 1) Ed.push([a, b]); }));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], poly = Ns.map(n => { const d = dot3(n, S), p = Ed.map(([a, b]) => { const u = dot3(n, a) - d, v = dot3(n, b) - d; return u * v < 0 ? a.map((q, i) => q + (b[i] - q) * u / (u - v)) : null; }).filter(Boolean), m = [0, 1, 2].map(i => p.reduce((s, q) => s + q[i], 0) / p.length), e = p[0].map((v, i) => v - m[i]), f = cross(n, e); return p.sort((a, b) => { const g = q => { const w = q.map((v, i) => v - m[i]); return Math.atan2(dot3(w, f) / Math.hypot(...n), dot3(w, e)); }; return g(a) - g(b); }); });
  const seg = (() => { const d = cross(Ns[0], Ns[1]), lim = Math.min(...d.map((v, i) => (1 - S[i] * Math.sign(v)) / Math.abs(v || 1e-9))), lo = Math.min(...d.map((v, i) => (1 + S[i] * Math.sign(v)) / Math.abs(v || 1e-9))); return [S.map((v, i) => v - d[i] * lo), S.map((v, i) => v + d[i] * lim)]; })();
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const th = -.95 + .9 * ease(t / 6.5), ph = .42, sc = 205, pr = ([x, y, z]) => { const u = x * Math.cos(th) - y * Math.sin(th), w = x * Math.sin(th) + y * Math.cos(th), f = 5.4 / (5.4 + w * Math.cos(ph) - z * Math.sin(ph)); return [W / 2 + u * sc * f, H / 2 - 24 - (z * Math.cos(ph) + w * Math.sin(ph)) * sc * f]; };
    Ed.forEach(([a, b]) => k.line([pr(a), pr(b)], P.line, 3)); const n = t < 1.6 ? 1 : t < 3.4 ? 2 : 3;
    poly.slice(0, n).forEach((p, i) => { c.globalAlpha = ease((t - [0, 1.6, 3.4][i]) / .5); c.beginPath(); p.map(pr).forEach((q, j) => j ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = cols[i][0]; c.fill(); c.strokeStyle = cols[i][1]; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1; });
    if (n > 1) k.line(seg.map(pr), P.rose, n === 2 ? 8 : 4); if (n > 2) k.dot(...pr(S), 17 * ease((t - 3.8) / .4), P.rose, '#fff'); k.text(['One plane: the secret could be anywhere on it', 'Two planes: a whole line is still possible', 'Three planes: they meet at one point, the secret'][n - 1], W / 2, H - 16, 32, [P.blue, P.amber, P.rose][n - 1], 'center', 740);
  } };
});

/* Yao's 1982 protocol with a toy RSA key: Alice has i = 7, Bob has j = 5 (million) */
demo('yao', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), n = 60491, e = 7, d = 17143, i = 7, j = 5, x = 41822, p = 239, C = power(x, e, n), m = C - j + 1, y = Array.from({ length: 10 }, (_, u) => power(m + u, d, n)), z = y.map(v => v % p), w = z.map((v, u) => (v + (u + 1 > i ? 1 : 0)) % p);
  const X0 = 300, dx = 138, rows = [[196, 'yᵤ = D(m + u − 1)', y, 1.4, P.ink], [306, `zᵤ = yᵤ mod ${p}`, z, 3.2, P.blue], [416, '+1 where u > i', w, 4.6, P.amber]];
  return { dur: 8, draw(t) {
    c.clearRect(0, 0, W, H); const on = (s, f) => { c.globalAlpha = ease((t - s) / .4); if (t > s) f(); c.globalAlpha = 1; };
    k.text(`Bob picks x = ${x}, encrypts it to ${C}, sends m = ${C} − ${j} + 1 = ${m}`, 0, 40, 32, P.blue, 'left', 680); on(.8, () => { k.text('u', 262, 122, 30, P.muted, 'right', 700); for (let u = 1; u <= 10; u++) k.text(u, X0 + (u - 1) * dx + 60, 122, 32, u === i ? P.rose : u === j ? P.blue : P.muted, 'center', 750); });
    on(1.2, () => { k.text('Alice decrypts', 0, 122, 30, P.rose, 'left', 700); });
    rows.forEach(([yy, s, v, d0, cl], q) => { on(d0, () => k.text(s, 262, yy + 14, 28, cl, 'right', 650)); v.forEach((a, u) => on(d0 + u * .09, () => { const up = q === 2 && u + 1 > i; k.box(X0 + u * dx, yy - 32, 120, 66, 12, up ? P.amberBg : P.gray, up ? '#e8b04a' : P.line); k.text(a, X0 + u * dx + 60, yy + 13, 31, up ? P.amber : P.ink, 'center', 650, P.mono); })); });
    on(5.6, () => { k.box(X0 + (j - 1) * dx - 7, 377, 134, 80, 16, null, P.blue, 7); k.text(`Bob checks only box j = ${j}: ${w[j - 1]}`, 0, 520, 32, P.blue, 'left', 700); k.text(`x mod ${p} = ${x % p}`, 560, 520, 32, P.blue, 'left', 700); });
    on(6.6, () => { k.box(0, 548, W, 74, 16, P.greenBg, '#bfe0d3'); k.text(`${w[j - 1] === x % p ? 'Equal' : 'Not equal'}, so i ${w[j - 1] === x % p ? '≥' : '<'} j: Alice is at least as rich as Bob`, W / 2, 597, 36, P.green, 'center', 760); });
  } };
});

/* A garbled AND gate: random labels, each output label encrypted with two input labels, rows shuffled */
demo('garble', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(2024), hx = (v, n = 4) => v.toString(16).toUpperCase().padStart(n, '0'), lab = () => Math.floor(r() * 65536), L = { a: [lab(), lab()], b: [lab(), lab()], o: [lab(), lab()] };
  const h = (x, y) => { let v = 2166136261; for (const q of [x >> 8, x & 255, y >> 8, y & 255, 7, 77]) { v ^= q; v = Math.imul(v, 16777619); v ^= v >>> 13; } return v >>> 8; }, rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([x, y]) => ({ x, y, E: h(L.a[x], L.b[y]) ^ (L.o[x & y] << 8) })), ord = [2, 0, 3, 1], xa = 1, yb = 1, key = h(L.a[xa], L.b[yb]), dy = 78, top = 158;
  return { dur: 9, draw(t) {
    c.clearRect(0, 0, W, H); const lb = ease((t - 1.2) / .6), en = ease((t - 2.8) / .6), sh = ease((t - 4.3) / .9), tr = Math.floor((t - 5.6) / .7);
    [['a', 60], ['b', 240], ['a ∧ b', 430]].forEach(([s, x]) => k.text(s, x + 60, 100, 32, P.muted, 'center', 720)); k.text('Alice prepares (garbled circuit)', 0, 40, 32, P.green, 'left', 720);
    rows.forEach((q, i) => { const y = top + i * dy; k.box(0, y - 38, 600, 66, 12, P.gray, P.line); [[q.x, L.a[q.x], 120, P.rose], [q.y, L.b[q.y], 300, P.blue], [q.x & q.y, L.o[q.x & q.y], 490, P.green]].forEach(([v, l, x, cl]) => { c.globalAlpha = 1 - lb; k.text(v, x, y + 8, 36, P.ink, 'center', 700); c.globalAlpha = lb; k.text(hx(l), x, y + 8, 34, v ? cl : P.muted, 'center', 700, P.mono); c.globalAlpha = 1; }); });
    if (lb > 0) { c.globalAlpha = lb; k.text('0 and 1 become random labels', 300, 514, 28, P.muted, 'center', 600); c.globalAlpha = 1; }
    if (en > 0) { c.globalAlpha = en; k.text('encrypt with both labels, shuffle', 830, 514, 28, P.muted, 'center', 600); rows.forEach((q, i) => { const j = ord.indexOf(i), y = top + mix(i, j, sh) * dy, x = 690 + 60 * Math.sin(Math.PI * sh) * (i % 2 ? 1 : -1), hit = t > 5.6 && tr >= j, ok = ((q.E ^ key) & 255) === 0; k.arrow(612, top + i * dy - 5, 656, top + i * dy - 5, P.line, 4); k.box(x, y - 38, 280, 66, 12, hit ? ok ? P.greenBg : P.roseBg : '#fff', hit ? ok ? P.green : '#f2c9cf' : P.ink, hit && ok ? 5 : 3); k.text(hx(q.E, 6), x + 140, y + 8, 34, P.ink, 'center', 700, P.mono); }); c.globalAlpha = 1; }
    if (t > 5.2) { const x = 1090; k.text('Bob computes', x, 40, 32, P.blue, 'left', 720); k.text(`Has only two labels: ${hx(L.a[xa])}, ${hx(L.b[yb])}`, x, 100, 29, P.ink, 'left', 600); ord.forEach((i, j) => { if (tr < j) return; const v = rows[i].E ^ key, ok = (v & 255) === 0; k.text(hx(v, 6), x + 80, top + j * dy + 8, 34, ok ? P.green : P.muted, 'left', 700, P.mono); k.text(ok ? '← ends in 00: unlocked' : 'garbage', x + 230, top + j * dy + 8, 29, ok ? P.green : P.rose, 'left', 700); }); }
    if (t > 8.4) { k.box(1070, 474, W - 1074, 70, 14, P.greenBg, '#bfe0d3'); const ok = rows.find(q => ((q.E ^ key) & 255) === 0), o = (ok.E ^ key) >> 8; k.text(`Output label ${hx(o)} means ${L.o.indexOf(o)}`, 1096, 520, 32, P.green, 'left', 750); }
  } };
});

/* RAPPOR with the parameters of the paper's figure: 256 bits, 4 hash functions, f = 0.5, p = 0.5, q = 0.75 */
demo('rappor', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(68), n = 256, hash = i => { let v = 2166136261 ^ (i * 7919); for (const q of 'The number 68') { v ^= q.charCodeAt(0); v = Math.imul(v, 16777619); } return (v >>> 7) % n; };
  const B = Array(n).fill(0); [1, 2, 3, 4].forEach(i => B[hash(i)] = 1); const F = B.map(b => { const u = r(); return u < .25 ? 1 : u < .5 ? 0 : b; }), S = F.map(b => r() < (b ? .75 : .5) ? 1 : 0), on = a => a.reduce((x, y) => x + y), x0 = 430, w = 1240 / n;
  const row = (y, a, e, cl) => { k.box(x0, y, 1240, 76, 6, P.gray, P.line, 2); for (let i = 0; i < n * e; i++) if (a[i]) { c.fillStyle = cl; c.fillRect(x0 + i * w, y + 2, Math.max(3, w - .8), 72); } };
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); const lab = (y, a, b, cl, s) => { c.globalAlpha = ease((t - s) / .4); k.text(a, 0, y + 34, 32, cl, 'left', 740); k.text(b, 0, y + 72, 26, P.muted, 'left', 560); c.globalAlpha = 1; };
    lab(10, 'The true answer', 'stays in your own hands', P.ink, 0); k.text('“The number 68”', x0, 58, 40, P.violet, 'left', 760);
    lab(140, 'Bloom filter (B)', `${on(B)} bits are 1`, P.violet, .6); if (t > .6) row(140, B, ease((t - .6) / 1), P.violet);
    lab(290, 'One coin flip (B′)', `${on(F)} bits are 1`, P.blue, 2.2); if (t > 2.2) row(290, F, ease((t - 2.2) / 1.3), P.blue);
    lab(440, 'Flip again, then send', `${on(S)} bits are 1`, P.green, 4.2); if (t > 4.2) row(440, S, ease((t - 4.2) / 1.3), P.green);
    if (t > .6) B.forEach((b, i) => { if (b) k.line([[x0 + (i + .5) * w, 222], [x0 + (i + .5) * w, t > 4.2 ? 540 : t > 2.2 ? 390 : 236]], P.violet, 2, [5, 8]); });
    if (t > 5.8) { c.globalAlpha = ease((t - 5.8) / .5); k.text('The four real bits are mixed in: you can’t spot them in a single report', x0 + 620, 584, 32, P.ink, 'center', 700); c.globalAlpha = 1; }
  } };
});

/* Zero-knowledge proof for a sudoku: every round new names for the digits, everything covered, the verifier opens one of the 28 places */
demo('sudoku', ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), r = rand(33), Q = [...'340700098020009300700200100000003960000401000078600000002007009004900070910008025'].map(Number), F = [...'345716298126589347789234156251873964693451782478692513562147839834925671917368425'].map(Number), s = 68, X = 10, Y = 14, T = 2.4;
  const place = [...Array.from({ length: 9 }, (_, i) => [`row ${i + 1}`, Array.from({ length: 9 }, (_, j) => 9 * i + j)]), ...Array.from({ length: 9 }, (_, i) => [`column ${i + 1}`, Array.from({ length: 9 }, (_, j) => 9 * j + i)]), ...Array.from({ length: 9 }, (_, i) => [`box ${i + 1}`, Array.from({ length: 9 }, (_, j) => 9 * (3 * Math.floor(i / 3) + Math.floor(j / 3)) + 3 * (i % 3) + j % 3)]), ['the cells given in the puzzle', Q.map((v, i) => v ? i : -1).filter(i => i >= 0)]];
  const rounds = [4, 25, 27, 11, 20].map(p => { const m = [1, 2, 3, 4, 5, 6, 7, 8, 9]; for (let i = 8; i > 0; i--) { const j = Math.floor(r() * (i + 1));[m[i], m[j]] = [m[j], m[i]]; } return { m, name: place[p][0], cell: place[p][1], given: p === 27 }; });
  return { dur: rounds.length * T, draw(t) {
    c.clearRect(0, 0, W, H); const n = Math.min(rounds.length - 1, Math.floor(t / T)), f = t >= rounds.length * T ? 1 : t / T - n, { m, name, cell, given } = rounds[n], pick = f > .34, e = ease((f - .5) / .14), z = F.map(v => m[v - 1]);
    for (let i = 0; i < 81; i++) { const x = X + i % 9 * s, y = Y + Math.floor(i / 9) * s, on = pick && cell.includes(i), o = on ? e : 0, cov = ease((f - i / 81 * .2) / .06), sc = o > 0 && o < 1 ? Math.abs(Math.cos(Math.PI * o)) : 1, w = (s - 10) * Math.max(.04, sc), open = o > .5;
      c.globalAlpha = cov; k.box(x + s / 2 - w / 2, y + 5, w, s - 10, 9, open ? P.greenBg : on ? '#e8b04a' : Q[i] ? '#5fae9c' : '#2f6f62', open ? P.green : null, 4); if (open) k.text(z[i], x + s / 2, y + 47, 36, P.ink, 'center', 760); c.globalAlpha = 1; }
    for (let i = 0; i <= 9; i++) { const w = i % 3 ? 2 : 6; k.line([[X + i * s, Y], [X + i * s, Y + 9 * s]], w > 2 ? P.ink : '#9db0a9', w); k.line([[X, Y + i * s], [X + 9 * s, Y + i * s]], w > 2 ? P.ink : '#9db0a9', w); }
    const x = 730; k.text(`Round ${n + 1}`, x, 66, 52, P.green, 'left', 790); const row = (y, d, b, s, cl) => { c.globalAlpha = ease((f - d) / .08); k.text(b, x, y, 34, cl, 'left', 750); k.text(s, x + 170, y, 34, P.ink, 'left', 600); c.globalAlpha = 1; };
    row(150, 0, 'Prover', 'renames 1 to 9 and covers everything', P.rose); row(214, .3, 'Verifier', `opens ${name}`, P.blue);
    if (f > .62) { c.globalAlpha = ease((f - .62) / .08); if (given) { const g = [...new Set(cell.map(i => Q[i]))].sort(), ok = g.every(v => new Set(cell.filter(i => Q[i] === v).map(i => z[i])).size === 1) && new Set(g.map(v => z[cell.find(i => Q[i] === v)])).size === g.length; k.text('puzzle', x, 330, 32, P.muted, 'left', 650); k.text('opened', x, 410, 32, P.muted, 'left', 650); g.forEach((v, i) => { k.text(v, x + 150 + i * 80, 330, 40, P.muted, 'center', 700); k.box(x + 120 + i * 80, 368, 60, 60, 9, P.greenBg, P.green); k.text(z[cell.find(q => Q[q] === v)], x + 150 + i * 80, 412, 38, P.ink, 'center', 760); }); k.text(ok ? '✓ Each number has one fixed name, no repeats' : '✗ No match', x, 500, 38, P.green, 'left', 760); }
      else { const got = cell.map(i => z[i]), ok = new Set(got).size === 9; got.forEach((v, i) => { k.box(x + i * 80, 304, 66, 66, 10, P.greenBg, P.green); k.text(v, x + i * 80 + 33, 351, 40, P.ink, 'center', 760); }); k.text(ok ? '✓ Nine different numbers' : '✗ A repeat', x, 446, 38, P.green, 'left', 760); } c.globalAlpha = 1; }
    k.text(`Bluffer’s chance: ${n + 1} rounds ≤ ${((27 / 28) ** (n + 1) * 100).toFixed(0)}%, 150 rounds ≤ ${((27 / 28) ** 150 * 100).toFixed(1)}%`, x, 612, 32, P.rose, 'left', 680);
  } };
});

/* ---------- playing cards ----------
   Every bit is two cards: spade heart = 0, heart spade = 1. Standing upright, the left card is in the top row, the right card in the bottom row.
   A run holds the cards {s: suit, k: colour, at: [column, row]} and what the rows do: swap (r = 1) or not (r = 0), open column A, turn the rows once more or not.
   Each replay takes the next case of inputs and swap. The small picture on the right shows what lies under the cards. */
const HEART = new Path2D('M0 30C-46 -6 -30 -36 -12 -32Q-2 -30 0 -18Q2 -30 12 -32C30 -36 46 -6 0 30z'), SPADE = new Path2D('M0 -36C-8 -18 -34 -6 -34 12A16 16 0 0 0 -6 20Q-6 30 -15 36H15Q6 30 6 20A16 16 0 0 0 34 12C34 -6 8 -18 0 -36z');
const bit = b => b ? ['H', 'S'] : ['S', 'H'], val = p => p[0] === 'H' ? 1 : 0;
const cardDemo = (name, cases, setup) => demo(name, ({ ctx: c, W, H, P }) => {
  const k = kit(c, P), cw = 116, ch = 150, gapY = 200, y0 = 226, skin = { A: ['#c6dcf3', P.blue], B: ['#bfe0d3', P.green], 0: ['#f2c9cf', P.rose], U: ['#eef2f0', '#9db0a9'] }; let run, turn = -1;
  const suit = (s, x, y, z) => { c.save(); c.translate(x, y); c.scale(z, z); c.fillStyle = s === 'H' ? P.rose : P.ink; c.fill(s === 'H' ? HEART : SPADE); c.restore(); };
  const card = (s, x, y, up, w, sk) => { c.save(); c.translate(x, y); c.scale(Math.max(.03, w), 1); k.box(-cw / 2, -ch / 2, cw, ch, 16, up ? '#fff' : skin[sk][0], P.ink, 5); if (up) suit(s, 0, 0, 1.4); else [[[-38, -14], [-8, -54]], [[-38, 34], [24, -54]], [[-24, 54], [38, -32]], [[8, 54], [38, 16]]].forEach(l => k.line(l, skin[sk][1], 7)); c.restore(); };
  const n = 7, t1 = 2.6, tr = 6.6, build = i => { run = setup(...cases[i]); const r = run.r, last = run.cards.filter(q => q.k === 'A').map(q => ({ s: q.s, row: q.at[1] ^ r })), top = last.find(q => q.row === 0).s; run.fix = run.upright && top === 'H'; run.top = top; const f = run.cards.map(q => ({ ...q, row: q.at[1] ^ r ^ (run.fix ? 1 : 0) })); run.take = run.pick(f, top); run.out = run.read(f, run.take); };
  build(0); const colX = q => run.x[q], yy = r => y0 + r * gapY, done = 9.6;
  return { dur: 12, reset() { turn = (turn + 1) % cases.length; build(turn); }, draw(t) {
    c.clearRect(0, 0, W, H); const a = ease((t - 1.2) / .9), cap = t < 1.2 ? run.cap[0] : t < t1 ? run.cap[1] : t < tr ? 'Swap the rows many times, until nobody knows if they’re swapped' : t < 8.2 ? `Turn over A’s two cards: ${run.top === 'S' ? '♠ on top, ♥ below' : '♥ on top, ♠ below'}` : run.end(run.top, run.fix);
    k.text(run.title, 0, 38, 34, P.green, 'left', 750); k.text(cap, 660, 104, 36, P.ink, 'center', 700);
    // how far the rows have changed places: m half turns, then one more if the spade has to go back on top
    const m = n - 1 + run.r, u = Math.min(m, Math.max(0, (t - t1) / (tr - .5 - t1) * m)), h = Math.floor(u), fr = ease(u - h), fx = run.fix ? ease((t - 8.2) / .9) : 0, pos = row => { const flip = h % 2, g = row ^ flip, from = g, to = u >= m ? g : g ^ 1, y = mix(yy(from), yy(to), u >= m ? 0 : fr), sd = (from ? -1 : 1), b = u >= m ? 0 : Math.sin(Math.PI * fr) * 46 * sd; const y2 = 2 * y0 + gapY - y; return [mix(y, y2, fx), b + (fx > 0 && fx < 1 ? Math.sin(Math.PI * fx) * 46 * (y > y0 + 10 ? -1 : 1) : 0)]; };
    if (a >= 1) [0, 1].forEach(r => { const [y, b] = pos(r), l = colX(0) - 84, w = colX(run.x.length - 1) + 84 - l; k.box(l + b, y - 91, w, 182, 34, null, '#8d2638', 6); });
    const take = t > done ? run.take : []; if (take.length) { const p = take.map(i => { const q = run.cards[i], [y, b] = pos(q.at[1]); return [colX(q.at[0]) + b, y]; }), xs = p.map(q => q[0]), ys = p.map(q => q[1]); c.globalAlpha = ease((t - done) / .4); k.box(Math.min(...xs) - 70, Math.min(...ys) - 85, Math.max(...xs) - Math.min(...xs) + 140, Math.max(...ys) - Math.min(...ys) + 170, 24, '#ffe9b0', '#e8b04a', 5); c.globalAlpha = 1; }
    run.cards.forEach((q, i) => { const [y, b] = pos(q.at[1]), x = colX(q.at[0]) + b, X = mix(q.from[0], x, a), Y = mix(q.from[1], y, a), o = q.k === 'A' ? ease((t - tr) / .6) : 0, dim = t > done && !run.take.includes(i) && q.k !== 'A'; c.globalAlpha = dim ? mix(1, .3, ease((t - done) / .5)) : 1; card(q.s, X, Y, o > .5, o > 0 && o < 1 ? Math.abs(Math.cos(Math.PI * o)) : 1, run.hide && t > t1 + .3 && q.k !== 'A' ? 'U' : q.k); c.globalAlpha = 1; });
    if (a < .2) run.lab0.forEach(([s, x, y, cl]) => k.text(s, x, y, 46, P[cl], 'center', 780)); else if (run.lab) run.lab.forEach(([s, cl], i) => k.text(t > done ? i ? run.lab2 : '0' : s, colX(i), y0 + gapY + 144, 44, t > done ? i ? P.amber : P.muted : P[cl], 'center', 780));
    // what is really there
    const px = 1230, sc = .5; k.box(px - 30, 150, W - px + 26, 380, 24, P.gray, P.line); k.text('Peek under the cards', px + 200, 198, 28, P.muted, 'center', 680); if (a >= 1) run.cards.forEach(q => { const [y, b] = pos(q.at[1]), j = q.at[0], w = run.x.length, x = px + 200 + (j - (w - 1) / 2) * 92 + b * .4, Y = 298 + (y - y0) / gapY * 132; k.box(x - 34, Y - 46, 68, 92, 10, '#fff', skin[q.k][1], 4); suit(q.s, x, Y, .8); }); else k.text('?', px + 200, 384, 90, P.line, 'center', 800);
    if (t > done + .5) { c.globalAlpha = ease((t - done - .5) / .4); k.box(60, H - 76, 1130, 70, 16, P.greenBg, '#bfe0d3'); k.text(run.note(run.out), 625, H - 29, 34, P.green, 'center', 750); c.globalAlpha = 1; }
  } };
});
cardDemo('cand', [[1, 1, 1], [1, 0, 1], [0, 1, 0], [0, 0, 1]], (a, b, r) => {
  const A = bit(a), B = bit(b), O = bit(0), y = 300, X = [150, 280, 520, 650, 890, 1020], row = [...A.map((s, i) => ({ s, k: 'A', at: [0, i], from: [X[i], y] })), ...B.map((s, i) => ({ s, k: 'B', at: [1 + i, 0], from: [X[2 + i], y] })), ...O.map((s, i) => ({ s, k: '0', at: [1 + i, 1], from: [X[4 + i], y] }))];
  return { title: `A = ${a}, B = ${b}`, r, cards: row, x: [430, 660, 800], hide: true, lab0: [['A', 215, 450, 'blue'], ['B', 585, 450, 'green'], ['0', 955, 450, 'rose']], cap: ['Three pairs of cards: A, B, and 0', 'Top: A’s left card and B. Bottom: A’s right card and 0'], end: () => 'Which row is the heart in?', pick: f => { const hr = f.find(q => q.k === 'A' && q.s === 'H').row; return f.map((q, i) => q.k !== 'A' && q.row === hr ? i : -1).filter(i => i >= 0); }, read: (f, t) => val(t.map(i => f[i].s)), note: v => `The two cards next to the heart are A ∧ B = ${v}, still face down` };
});
const upright = (cols, r, x, o) => ({ r, x, upright: true, cards: cols.flatMap(([k, b], j) => bit(b).map((s, i) => ({ s, k, at: [j, i], from: [x[j], 226 + i * 200] }))), pick: f => f.map((q, i) => q.k !== 'A' ? i : -1).filter(i => i >= 0), read: f => cols.slice(1).map((_, j) => val(f.filter(q => q.at[0] === j + 1).sort((a, b) => a.row - b.row).map(q => q.s))), end: (top, fix) => fix ? 'Swap the rows once more, so that ♠ is back on top' : '♠ is already on top, nothing to do', lab0: [], ...o });
cardDemo('cxor', [[1, 0, 0], [1, 1, 1], [0, 1, 1], [0, 0, 0]], (a, b, r) => upright([['A', a], ['B', b]], r, [520, 760], { title: `A = ${a}, B = ${b}`, cap: ['Stand A and B upright: left card on top, right card below', 'Circle the top row and the bottom row'], lab: [['A', 'blue'], ['B', 'green']], lab2: 'A + B', note: v => `The two cards beside it are A + B = ${v[0]}, still face down` }));
cardDemo('ccopy', [[1, 0], [1, 1], [0, 1]], (a, r) => upright([['A', a], ['0', 0], ['0', 0], ['0', 0]], r, [320, 540, 760, 980], { title: `A = ${a}`, cap: ['Put three 0s next to A, all upright', 'Circle the top row and the bottom row'], lab: [['A', 'blue'], ['0', 'rose'], ['0', 'rose'], ['0', 'rose']], lab2: 'A', note: v => `${v.length} more copies of A = ${[...new Set(v)].join(', ')}, and nobody ever saw A` }));
