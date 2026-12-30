/* Demos of this deck. Each one computes its picture from the time t (seconds), see anim.js. */

/* ---------- helpers ---------- */
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;
const sans = '"Inter","Noto Sans TC",sans-serif', mono = '"JetBrains Mono",monospace';
const box = (c, x, y, w, h, r, fill, stroke, lw = 3) => {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
};
const label = (c, s, x, y, { size = 26, color = '#142b28', align = 'center', weight = 600, font = sans } = {}) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
};
const arrow = (c, x1, y1, x2, y2, color, lw = 5) => {
  const a = Math.atan2(y2 - y1, x2 - x1); c.strokeStyle = c.fillStyle = color; c.lineWidth = lw;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - 14 * Math.cos(a), y2 - 14 * Math.sin(a)); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 22 * Math.cos(a - .42), y2 - 22 * Math.sin(a - .42)); c.lineTo(x2 - 22 * Math.cos(a + .42), y2 - 22 * Math.sin(a + .42)); c.fill();
};
const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b); return e.map(v => v / s); };
const fade = (c, a, f) => { if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a); f(); c.restore(); };

/* ---------- the three steps inside pipeline(). Example logits, real softmax ---------- */
demo('pipe', ({ ctx: c, W, H, P }) => {
  const words = ['I', 'love', 'this', 'course', '!'], z = [-2.1, -1.4, .2, 2.3, 3.4], p = softmax(z), names = ['Very Negative', 'Negative', 'Neutral', 'Positive', 'Very Positive'];
  const cols = [[0, 500, P.blue, P.blueBg, 'preprocess', 'text → token IDs'], [595, 500, P.amber, P.amberBg, 'model', 'token IDs → logits'], [1190, 500, P.green, P.greenBg, 'postprocess', 'logits → label and score']];
  return { dur: 6.5, draw(t) {
    c.clearRect(0, 0, W, H);
    cols.forEach(([x, w, ink, bg, a, b], k) => {
      box(c, x + 2, 2, w - 4, H - 4, 26, bg, ink); label(c, a, x + w / 2, 42, { size: 34, color: ink, weight: 750 }); label(c, b, x + w / 2, 84, { size: 25, color: P.muted, weight: 500 });
      if (k) fade(c, (t - 2.1 * k + .4) / .4, () => arrow(c, x - 86, 250, x - 10, 250, P.muted, 7));
    });
    label(c, '“I love this course!”', 250, 150, { size: 32 });
    words.forEach((s, i) => fade(c, (t - .5 - i * .2) / .3, () => { const x = 22 + i * 93; box(c, x, 205, 84, 58, 10, '#fff', P.blue); label(c, s, x + 42, 235, { size: s.length > 5 ? 21 : 25 }); box(c, x, 300, 84, 58, 10, P.blue); label(c, 'ID', x + 42, 330, { size: 24, color: '#fff', font: mono }); arrow(c, x + 42, 266, x + 42, 296, P.blue, 3); }));
    const on = ease((t - 2.1) / .5) * (1 - ease((t - 4) / .4));           // layers light up one after another
    for (let l = 0; l < 6; l++) { const hot = on && Math.abs((t - 2.2) * 4 - l) < .8; box(c, 640 + l * 34, 150, 24, 210, 8, hot ? P.amber : '#fff', P.amber); }
    fade(c, (t - 3.5) / .5, () => { label(c, 'logits', 970, 142, { size: 24, color: P.amber }); z.forEach((v, i) => { box(c, 896, 160 + i * 40, 148, 35, 8, '#fff', P.amber, 2); label(c, v.toFixed(1), 970, 178 + i * 40, { size: 24, font: mono }); }); });
    names.forEach((n, i) => {
      const y = 136 + i * 41, u = ease((t - 4.5) / 1); label(c, n, 1392, y, { align: 'right', size: 24, weight: i === 4 && t > 5.6 ? 750 : 500 });
      box(c, 1408, y - 14, 180, 28, 8, '#fff'); if (u) box(c, 1408, y - 14, Math.max(4, 180 * p[i] * u), 28, 8, i === 4 ? P.green : '#9cc9bb'); if (u) label(c, (p[i] * u).toFixed(2), 1672, y, { align: 'right', size: 23, font: mono, color: P.muted });
    });
    fade(c, (t - 5.6) / .5, () => label(c, `Very Positive, ${p[4].toFixed(2)}`, 1440, 346, { size: 28, font: mono, color: P.green }));
  } };
});

/* ---------- zero-shot: the template is filled with every label. HTML, because of the Chinese text ---------- */
demo('zeroshot', ({ el, P }) => {
  const labels = ['politics', 'finance', 'sports', 'technology', 'entertainment'];
  el.innerHTML = `<div style="display:grid;grid-template-columns:600px 90px 1fr;align-items:center;height:100%;gap:20px">
    <div class="card green" style="padding:30px 34px"><h4>Premise: the headline</h4><p style="color:var(--ink);font-weight:650;font-size:36px">台積電今天宣布在高雄加蓋兩座 2 奈米晶圓廠</p><p class="muted" style="font-size:27px;margin-top:10px">TSMC announced today that it will build two more 2nm fabs in Kaohsiung</p></div>
    <svg viewBox="0 0 90 60"><path d="M4 30H66" stroke="${P.muted}" stroke-width="8"/><path d="M88 30L60 12V48Z" fill="${P.muted}"/></svg>
    <div>${labels.map(l => `<div class="zs" style="display:flex;align-items:center;gap:20px;height:78px;font-size:32px"><span style="flex:1;border:3px solid ${P.line};border-radius:14px;padding:8px 22px;color:var(--ink)">This is a news story about <b style="color:${P.blue};background:${P.blueBg};border-radius:8px;padding:2px 12px">${l}</b>.</span><span class="tag blue" style="font-size:25px">entailed? score</span></div>`).join('')}</div></div>`;
  const rows = [...el.querySelectorAll('.zs')];
  return { dur: 4.5, draw(t) {
    rows.forEach((r, i) => {
      const u = ease((t - .4 - i * .65) / .4), v = ease((t - .9 - i * .65) / .3); r.style.opacity = u; r.style.transform = `translateX(${(1 - u) * -40}px)`;
      r.lastElementChild.style.opacity = v;
    });
  } };
});

/* ---------- BIOES tags, the pipeline's own B/I grouping rule, and merge_entities of the notebook ---------- */
demo('bioes', ({ el, P }) => {
  const text = '黃仁勳昨天在台北國際電腦展', tags = 'B-PERSON I-PERSON E-PERSON B-DATE E-DATE O B-EVENT I-EVENT I-EVENT I-EVENT I-EVENT I-EVENT E-EVENT'.split(' ');
  const tone = { PERSON: ['green', P.green, P.greenBg], DATE: ['amber', P.amber, P.amberBg], EVENT: ['violet', P.violet, P.violetBg] };
  // group_entities(): only B- and I- are cut off, any other tag keeps its full name and counts as "inside"
  const parse = g => /^[BI]-/.test(g) ? [g[0], g.slice(2)] : ['I', g], groups = [];
  tags.forEach((g, i) => {
    if (g === 'O') return;
    const [bi, tag] = parse(g), last = groups.at(-1);
    if (last && last.end === i && last.tag === tag && bi !== 'B') last.end++;
    else groups.push({ tag, type: g.slice(2), start: i, end: i + 1 });
  });
  const merged = [];
  groups.forEach(e => { const m = merged.at(-1); if (m && m.type === e.type && m.end === e.start) m.end = e.end; else merged.push({ ...e }); });
  const w = 108, x0 = 270, sx = i => x0 + i * w;
  const bar = (e, y, cls) => `<div class="${cls}" style="position:absolute;left:${sx(e.start)}px;top:${y}px;width:${(e.end - e.start) * w - 10}px;height:86px;border-radius:14px;background:${tone[e.type][2]};border:4px solid ${tone[e.type][1]};display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.2;overflow:hidden"><b style="font-size:32px">${text.slice(e.start, e.end)}</b><span style="font-size:20px;font-weight:700;color:${tone[e.type][1]}">${e.type}</span></div>`;
  const head = (y, a, b) => `<div style="position:absolute;left:0;top:${y}px;width:250px;line-height:1.25"><b style="font-size:29px">${a}</b><br><span class="muted" style="font-size:23px">${b}</span></div>`;
  el.innerHTML = `<div style="position:relative;height:100%">${head(8, 'one tag per token', 'BIOES')}${head(206, 'pipeline', 'understands B and I')}${head(386, 'merge_entities', 'same type, touching')}
    ${[...text].map((ch, i) => { const g = tags[i], t = tone[g.slice(2)]; return `<div class="tok" style="position:absolute;left:${sx(i)}px;top:0;width:${w - 10}px;text-align:center;line-height:1.3"><div style="border:3px solid ${t ? t[1] : P.line};border-radius:12px;font-size:42px;font-weight:650;color:var(--ink);height:78px;display:grid;place-items:center;background:${t ? t[2] : '#fff'}">${ch}</div><b style="font-size:38px;color:${/^[ES]/.test(g) ? P.rose : t ? t[1] : P.muted}">${g[0]}</b></div>`; }).join('')}
    ${groups.map(e => bar(e, 196, 'grp')).join('')}${merged.map(e => bar(e, 376, 'mrg')).join('')}</div>`;
  const show = (sel, t0, dt, t) => el.querySelectorAll(sel).forEach((n, i) => { const u = ease((t - t0 - i * dt) / .4); n.style.opacity = u; n.style.transform = `translateY(${(1 - u) * -26}px)`; });
  return { dur: 6.5, draw(t) { show('.tok', .1, .08, t); show('.grp', 1.8, .3, t); show('.mrg', 4.4, .45, t); } };
});

/* ---------- a synthetic melody and its spectrogram: 16 kHz, 400-sample Hann windows, a real DFT per column ---------- */
demo('spectro', ({ ctx: c, W, H, P }) => {
  const sr = 16000, dur = 3, N = sr * dur, x = new Float32Array(N), notes = [440, 554, 659, 880, 659, 1109];
  let ph = 0;
  for (let i = 0; i < N; i++) {
    const s = i / sr, k = Math.min(5, Math.floor(s / .5)), u = s / .5 - k, env = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** .6 * (1 - .4 * u);
    ph += 2 * Math.PI * notes[k] * (1 + .012 * Math.sin(2 * Math.PI * 6 * s)) / sr;
    x[i] = env * (.6 * Math.sin(ph) + .28 * Math.sin(2 * ph) + .16 * Math.sin(3 * ph) + .08 * Math.sin(4 * ph));
  }
  const n = 400, cols = 300, bins = 100, S = [];                 // bins of 40 Hz, 0 to 4000 Hz
  const cos = Float32Array.from({ length: n }, (_, i) => Math.cos(2 * Math.PI * i / n)), sin = Float32Array.from({ length: n }, (_, i) => Math.sin(2 * Math.PI * i / n));
  for (let k = 0; k < cols; k++) {
    const a = Math.min(N - n, Math.floor(k * N / cols)), col = [];
    for (let b = 0; b < bins; b++) { let re = 0, im = 0; for (let i = 0; i < n; i++) { const v = x[a + i] * (.5 - .5 * cos[i]); re += v * cos[b * i % n]; im -= v * sin[b * i % n]; } col.push(Math.log10(re * re + im * im + 1e-3)); }
    S.push(col);
  }
  const hi = Math.max(...S.flat()), lo = hi - 4.2, img = document.createElement('canvas'); img.width = cols; img.height = bins;
  const g = img.getContext('2d'), ramp = [[246, 249, 248], [191, 224, 211], [8, 125, 102], [20, 43, 40]];
  S.forEach((col, k) => col.forEach((v, b) => { const u = Math.max(0, Math.min(.999, (v - lo) / (hi - lo))) * 3, i = Math.floor(u); g.fillStyle = `rgb(${ramp[i].map((q, j) => Math.round(mix(q, ramp[i + 1][j], u - i)))})`; g.fillRect(k, bins - 1 - b, 1, 1); }));
  const L = 250, PW = W - L - 10;
  return { dur: 5, draw(t) {
    const u = Math.min(1, t / 4.6); c.clearRect(0, 0, W, H);
    label(c, 'waveform', 0, 52, { align: 'left', size: 30, weight: 700 }); label(c, '16,000 numbers', 0, 90, { align: 'left', size: 24, color: P.muted, weight: 500 }); label(c, 'per second', 0, 120, { align: 'left', size: 24, color: P.muted, weight: 500 });
    label(c, 'spectrogram', 0, 252, { align: 'left', size: 30, weight: 700 }); label(c, 'which pitch,', 0, 290, { align: 'left', size: 24, color: P.muted, weight: 500 }); label(c, 'and when', 0, 320, { align: 'left', size: 24, color: P.muted, weight: 500 });
    box(c, L, 2, PW, 150, 14, P.gray, P.line, 2); c.beginPath(); c.strokeStyle = P.green; c.lineWidth = 1.6;
    for (let px = 0; px <= PW * u; px++) { const a = Math.floor(px / PW * (N - 1)), b = Math.min(N, a + 32); let mn = 1, mx = -1; for (let i = a; i < b; i++) { mn = Math.min(mn, x[i]); mx = Math.max(mx, x[i]); } c.moveTo(L + px, 77 - mx * 72); c.lineTo(L + px, 77 - mn * 72 + 1); } c.stroke();
    box(c, L, 170, PW, 262, 14, P.gray, P.line, 2); c.imageSmoothingEnabled = false;
    if (u > 0) { c.save(); c.beginPath(); c.roundRect(L, 170, PW, 262, 14); c.clip(); c.drawImage(img, 0, 0, cols * u, bins, L, 170, PW * u, 262); c.restore(); }
    if (u < 1) { c.strokeStyle = P.amber; c.lineWidth = 4; c.strokeRect(L + PW * u - 8, 2, 16, 430); }
    label(c, '4 kHz', L + 14, 190, { align: 'left', size: 22, color: P.muted }); label(c, '0', L + 14, 416, { align: 'left', size: 22, color: P.muted });
  } };
});

/* ---------- a small ray caster: the same scene as a picture and as distances ---------- */
demo('depth', ({ ctx: c, W, H, P }) => {
  const w = 300, h = 200, balls = [[-1.5, .8, 4.2, .8, [29, 95, 174]], [.35, .55, 3, .55, [216, 130, 0]], [1.9, 1.15, 6.2, 1.15, [106, 69, 176]], [-.3, 1.5, 9.5, 1.5, [179, 54, 74]]], sun = [-.5, .75, -.45], ls = Math.hypot(...sun), S = sun.map(v => v / ls);
  const hit = (o, d) => { let best = 1e9, who = null; for (const b of balls) { const q = [o[0] - b[0], o[1] - b[1], o[2] - b[2]], B = q[0] * d[0] + q[1] * d[1] + q[2] * d[2], D = B * B - (q[0] ** 2 + q[1] ** 2 + q[2] ** 2 - b[3] ** 2); if (D > 0) { const s = -B - Math.sqrt(D); if (s > 1e-3 && s < best) { best = s; who = b; } } } if (d[1] < -1e-4) { const s = -o[1] / d[1]; if (s > 1e-3 && s < best) { best = s; who = 'floor'; } } return [best, who]; };
  const pic = document.createElement('canvas'), dep = document.createElement('canvas'); [pic, dep].forEach(k => { k.width = w * 2; k.height = h * 2; });
  const A = pic.getContext('2d').createImageData(w * 2, h * 2), B = dep.getContext('2d').createImageData(w * 2, h * 2), eye = [0, 1.35, -1];
  for (let j = 0; j < h * 2; j++) for (let i = 0; i < w * 2; i++) {
    let d = [(i - w) / h * .75, -(j - h) / h * .5 - .06, 1]; const l = Math.hypot(...d); d = d.map(v => v / l);
    const [s, who] = hit(eye, d), k = 4 * (j * w * 2 + i); let col = [226, 240, 248], near = 0;
    if (who && s < 40) {
      const p = eye.map((v, q) => v + s * d[q]), n = who === 'floor' ? [0, 1, 0] : p.map((v, q) => (v - who[q]) / who[3]), lit = Math.max(0, n[0] * S[0] + n[1] * S[1] + n[2] * S[2]), dark = hit(p.map((v, q) => v + n[q] * 1e-3), S)[1] ? .35 : 1;
      const base = who === 'floor' ? ((Math.floor(p[0]) + Math.floor(p[2])) & 1 ? [234, 246, 241] : [159, 205, 188]) : who[4], haze = Math.min(1, s / 40) ** 1.3;
      col = base.map((v, q) => mix(v * (.42 + .62 * lit * dark), [226, 240, 248][q], haze)); near = Math.min(1, 2.6 / s);
    }
    A.data.set([...col, 255], k); const g = [20, 43, 40].map((v, q) => mix(v, [243, 250, 214][q], near ** .85)); B.data.set([...g, 255], k);
  }
  pic.getContext('2d').putImageData(A, 0, 0); dep.getContext('2d').putImageData(B, 0, 0);
  return { dur: 5, draw(t) {
    const x = W * (t < 1 ? 1 : t < 3.6 ? 1 - ease((t - 1) / 2.6) : .5 * ease((t - 3.9) / 1)); c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 18); c.clip();
    c.drawImage(dep, 0, 0, W, H); if (x > 0) c.drawImage(pic, 0, 0, w * 2 * x / W, h * 2, 0, 0, x, H); c.fillStyle = '#fff'; c.fillRect(x - 4, 0, 8, H); c.restore();
    fade(c, (t - 4.6) / .4, () => { box(c, 18, 18, 150, 50, 12, '#fff'); label(c, 'picture', 93, 44, { size: 26 }); box(c, W - 148, 18, 130, 50, 12, '#fff'); label(c, 'depth', W - 83, 44, { size: 26 }); });
  } };
});

/* ---------- byte pair encoding on five words: count pairs, merge the winner ---------- */
demo('bpe', ({ ctx: c, W, H, P }) => {
  const states = [{ words: 'banana bandana band and bananas'.split(' ').map(w => [...w]) }];
  for (;;) {
    const { words } = states.at(-1), count = new Map();
    words.forEach(w => w.slice(1).forEach((b, i) => { const k = w[i] + ' ' + b; count.set(k, (count.get(k) || 0) + 1); }));
    const top = [...count].sort((a, b) => b[1] - a[1]); if (!top.length || top[0][1] < 2) break;      // ties: the pair seen first wins
    const [a, b] = top[0][0].split(' '); Object.assign(states.at(-1), { top: top.slice(0, 4), pair: [a, b] });
    states.push({ words: words.map(w => { const r = []; for (let i = 0; i < w.length; i++) if (w[i] === a && w[i + 1] === b) { r.push(a + b); i++; } else r.push(w[i]); return r; }) });
  }
  const K = states.length - 1, each = 2.2, cw = 58, first = [...new Set('bananabandanabandandbananas')].sort();
  const count = s => s.words.reduce((n, w) => n + w.length, 0);
  return { dur: K * each + 1, draw(t) {
    const k = Math.min(K, Math.floor(t / each)), u = k < K ? t / each - k : 1, s = states[k], show = k < K && u > .15, glue = k < K ? ease((u - .72) / .25) : 0;
    c.clearRect(0, 0, W, H);
    label(c, 'the text, as symbols', 0, 20, { align: 'left', size: 28, weight: 700 });
    s.words.forEach((w, r) => {
      let x = 0; const y = 56 + r * 92;
      w.forEach((sym, i) => {
        const hot = show && ((sym === s.pair[0] && w[i + 1] === s.pair[1] && !(sym === s.pair[1] && w[i - 1] === sym)) ? 1 : (sym === s.pair[1] && w[i - 1] === s.pair[0]) ? 2 : 0), wd = sym.length * 26 + 34;
        const dx = hot === 1 ? 5 * glue : hot === 2 ? -5 * glue : 0;
        box(c, x + dx, y, wd, 72, 12, hot ? P.amberBg : sym.length > 1 ? P.greenBg : '#fff', hot ? P.amber : sym.length > 1 ? P.green : P.line); label(c, sym, x + dx + wd / 2, y + 37, { size: 38, font: mono, weight: 650 }); x += wd + 10;
      });
    });
    label(c, `${count(s)} symbols`, 0, 548, { align: 'left', size: 34, color: P.green, weight: 750 }); label(c, `(started with ${count(states[0])})`, 230, 549, { align: 'left', size: 26, color: P.muted, weight: 500 });
    const X = 720; label(c, 'most frequent pairs', X, 20, { align: 'left', size: 28, weight: 700 });
    if (s.top) s.top.forEach(([p, n], i) => fade(c, (u - .05 - i * .04) / .1, () => { const y = 62 + i * 76, best = i === 0; box(c, X, y, 300, 62, 12, best ? P.amberBg : '#fff', best ? P.amber : P.line); label(c, p.replace(' ', ' + '), X + 22, y + 32, { align: 'left', size: 30, font: mono }); label(c, `× ${n}`, X + 278, y + 32, { align: 'right', size: 30, color: best ? P.amber : P.muted, weight: 700 }); }));
    else { label(c, 'every pair is left only once:', X, 90, { align: 'left', size: 27, color: P.muted, weight: 500 }); label(c, 'stop', X, 128, { align: 'left', size: 27, color: P.muted, weight: 500 }); }
    label(c, 'vocabulary', 1180, 20, { align: 'left', size: 28, weight: 700 });
    first.forEach((ch, i) => { box(c, 1180 + i * 78, 56, 66, 62, 12, '#fff', P.line); label(c, ch, 1213 + i * 78, 88, { size: 32, font: mono }); });
    for (let m = 0; m < k + (glue > .5 ? 1 : 0); m++) { const y = 138 + m * 84; label(c, `${m + 1}`, 1192, y + 34, { size: 26, color: P.muted }); const nm = states[m].pair.join(''); box(c, 1224, y, nm.length * 26 + 40, 66, 12, P.greenBg, P.green); label(c, nm, 1224 + nm.length * 13 + 20, y + 34, { size: 34, font: mono, weight: 650 }); label(c, `= ${states[m].pair.join(' + ')}`, 1224 + nm.length * 26 + 60, y + 34, { align: 'left', size: 26, color: P.muted, font: mono, weight: 500 }); }
  } };
});

/* ---------- greedy decoding with a bigram model counted from four sentences ---------- */
demo('greedy', ({ ctx: c, W, H, P }) => {
  const text = 'the cat sat on the mat . the cat sat on the sofa . the dog saw the cat . the cat ran .'.split(' '), next = {};
  text.slice(1).forEach((w, i) => { const r = next[text[i]] ??= {}; r[w] = (r[w] || 0) + 1; });
  const out = ['the'], steps = 13, dist = [];
  for (let i = 0; i < steps; i++) { const r = Object.entries(next[out.at(-1)]).sort((a, b) => b[1] - a[1]), n = r.reduce((s, q) => s + q[1], 0); dist.push(r.map(([w, k]) => [w, k / n])); out.push(r[0][0]); }
  const each = .95, cw = 118, col = { the: [P.muted, '#fff'], cat: [P.amber, P.amberBg], sat: [P.blue, P.blueBg], on: [P.violet, P.violetBg] };
  return { dur: steps * each + .8, draw(t) {
    const k = Math.min(steps - 1, Math.floor(t / each)), u = t >= steps * each ? 1 : t / each - k, picked = u > .62, d = dist[k]; c.clearRect(0, 0, W, H);
    label(c, 'text so far', 0, 20, { align: 'left', size: 28, weight: 700 });
    out.slice(0, k + 1 + (picked ? 1 : 0)).forEach((w, i) => { const x = i * (cw + 3), [ink, bg] = col[w] || [P.green, P.greenBg], last = i === k && !picked; box(c, x + 2, 52, cw - 6, 74, 12, bg, last ? P.green : ink, last ? 6 : 3); label(c, w, x + cw / 2 - 1, 90, { size: 32, weight: 650 }); });
    const cx = Math.min(k, steps) * (cw + 3) + cw / 2;
    c.strokeStyle = P.line; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, 132); c.lineTo(cx, 170); c.lineTo(520, 170); c.lineTo(520, 200); c.stroke();
    label(c, `after “${out[k]}”, how often comes`, 0, 232, { align: 'left', size: 30 });
    d.forEach(([w, p], i) => { const y = 270 + i * 70, v = ease((u - .05) / .35); label(c, w, 130, y + 28, { align: 'right', size: 32, weight: i ? 500 : 750 }); box(c, 150, y, 720, 56, 12, P.gray); box(c, 150, y, Math.max(6, 720 * p * v), 56, 12, i ? '#b9d3ca' : P.green); label(c, p.toFixed(2), 890, y + 29, { align: 'left', size: 30, font: mono, color: i ? P.muted : P.green }); if (!i && picked) label(c, 'argmax', 1010, y + 29, { align: 'left', size: 28, color: P.green, weight: 700 }); });
    fade(c, (t - 8.2 * each) / .5, () => { box(c, 1200, 236, 480, 236, 24, P.roseBg, P.rose); label(c, 'a loop', 1440, 286, { size: 38, color: P.rose, weight: 750 }); ['the', 'cat', 'sat', 'on'].forEach((w, i) => { const a = -Math.PI / 2 + i * Math.PI / 2, x = 1440 + 150 * Math.cos(a), y = 390 + 46 * Math.sin(a); label(c, w, x, y, { size: 30, weight: 650 }); const b = a + .55, e = a + Math.PI / 2 - .55; c.strokeStyle = P.rose; c.lineWidth = 4; c.beginPath(); c.ellipse(1440, 390, 150, 46, 0, b, e); c.stroke(); const q = [1440 + 150 * Math.cos(e), 390 + 46 * Math.sin(e)], r = [1440 + 150 * Math.cos(e - .12), 390 + 46 * Math.sin(e - .12)], g = Math.atan2(q[1] - r[1], q[0] - r[0]); c.fillStyle = P.rose; c.beginPath(); c.moveTo(q[0] + 12 * Math.cos(g), q[1] + 12 * Math.sin(g)); c.lineTo(q[0] + 11 * Math.cos(g + 2.2), q[1] + 11 * Math.sin(g + 2.2)); c.lineTo(q[0] + 11 * Math.cos(g - 2.2), q[1] + 11 * Math.sin(g - 2.2)); c.fill(); }); });
  } };
});

/* ---------- KV cache: which tokens does the model process at each step? ---------- */
demo('kv', ({ ctx: c, W, H, P }) => {
  const n0 = 6, steps = 9, s = 48, g = 5, each = .9, side = (x0, cached, ink, bg, title, t) => {
    let work = 0; label(c, title, x0, 20, { align: 'left', size: 32, color: ink, weight: 750 });
    for (let k = 0; k < steps; k++) {
      const u = ease((t - .3 - k * each) / .6), y = 58 + k * (s - 3); if (u <= 0) break;
      const len = n0 + k, from = cached && k ? len - 1 : 0;
      for (let i = 0; i < len; i++) {
        const x = x0 + i * (s + g - 5), done = i < from; fade(c, u, () => box(c, x, y, s - 10, s - 12, 7, done ? '#fff' : i >= n0 && !done ? ink : bg, done ? P.line : ink, 2.5));
      }
      work += (len - from) * u;
      label(c, `step ${k + 1}`, x0 + 14 * s + 30, y + 18, { align: 'left', size: 23, color: P.muted, weight: 500 });
    }
    label(c, `${Math.round(work)}`, x0, H - 40, { align: 'left', size: 66, color: ink, weight: 780 }); label(c, 'tokens processed', x0 + (work >= 99.5 ? 142 : work >= 9.5 ? 100 : 62), H - 32, { align: 'left', size: 28, color: P.muted, weight: 500 });
  };
  return { dur: steps * each + .8, draw(t) { c.clearRect(0, 0, W, H); side(0, false, P.rose, P.roseBg, 'no cache: read everything again', t); side(890, true, P.green, P.greenBg, 'with a cache: read only what is new', t); } };
});

/* ---------- temperature on example logits ---------- */
demo('temperature', ({ ctx: c, W, H, P }) => {
  const words = ['Yushan', 'called', 'the', 'located', 'over', 'cheese'], z = [4.2, 3.2, 2.9, 2.1, 1.3, -.4];
  const T = t => t < 1 ? 1 : t < 3 ? mix(1, .2, ease((t - 1) / 2)) : t < 3.8 ? .2 : t < 6.6 ? mix(.2, 2.5, ease((t - 3.8) / 2.8)) : t < 7.4 ? 2.5 : mix(2.5, 1, ease((t - 7.4) / 1.2));
  const plot = (tt, x0, w, h, y0, big) => { const p = softmax(z.map(v => v / tt)); p.forEach((v, i) => { const bw = w / 6, x = x0 + i * bw; box(c, x + 8, y0 - h * v, bw - 16, Math.max(2, h * v), big ? 12 : 5, big ? P.green : '#9cc9bb'); if (big) { label(c, words[i], x + bw / 2, y0 + 30, { size: 30 }); label(c, v < .005 ? v.toFixed(3) : v.toFixed(2), x + bw / 2, y0 - h * Math.max(v, softmax(z.map(q => q / 2.5))[i]) - 24, { size: 27, font: mono, color: P.muted }); } }); };
  return { dur: 8.8, draw(t) {
    const v = T(t); c.clearRect(0, 0, W, H);
    label(c, `T = ${v.toFixed(2)}`, W / 2, 34, { size: 46, color: P.blue, weight: 780 }); label(c, 'six candidates, example logits', W, 190, { align: 'right', size: 24, color: P.muted, weight: 500 });
    const k = u => 180 + (W - 360) * (Math.log(u) - Math.log(.2)) / (Math.log(2.5) - Math.log(.2)); box(c, 180, 78, W - 360, 10, 5, P.blueBg, P.blue, 2); [.2, .5, 1, 2.5].forEach(u => label(c, `${u}`, k(u), 112, { size: 23, color: P.muted })); c.beginPath(); c.arc(k(v), 83, 17, 0, 7); c.fillStyle = P.blue; c.fill();
    c.strokeStyle = P.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 562); c.lineTo(W, 562); c.stroke(); plot(v, 0, W, 330, 560, true);
    [[.2, 3, P.blue, 'T = 0.2'], [2.5, 6.6, P.amber, 'T = 2.5']].forEach(([tt, from, ink, name], j) => fade(c, (t - from) / .4, () => {       // marks left behind at both ends
      softmax(z.map(q => q / tt)).forEach((q, i) => { c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.moveTo(i * W / 6 + 2, 560 - 330 * q); c.lineTo((i + 1) * W / 6 - 2, 560 - 330 * q); c.stroke(); });
      c.beginPath(); c.moveTo(W - 330 + j * 170, 236); c.lineTo(W - 290 + j * 170, 236); c.stroke(); label(c, name, W - 280 + j * 170, 237, { align: 'left', size: 24, color: ink });
    }));
  }, final() { this.draw(8.8); } };
});

/* ---------- nucleus sampling: sorted probabilities, running sum, cut at p ---------- */
demo('topp', ({ ctx: c, W, H, P }) => {
  const sets = [['“The capital of France is ...”', ['Paris', 'a', 'the', 'located', 'Lyon', 'one', 'not', 'very'], [6.5, 3.4, 3, 2.4, 1.6, 1.4, 1, .6]], ['“My favorite food is ...”', ['pizza', 'sushi', 'rice', 'pasta', 'soup', 'fish', 'cake', 'tofu'], [2.6, 2.4, 2.2, 1.9, 1.6, 1.3, .9, .5]]], cut = .8;
  return { dur: 6.5, draw(t) {
    c.clearRect(0, 0, W, H);
    sets.forEach(([title, words, z], s) => {
      const p = softmax(z), x0 = s * 880, w = 800, bw = w / 8, y0 = 468, h = 330, tt = t - s * 2.8; let cum = 0;
      label(c, title, x0, 22, { align: 'left', size: 32, weight: 700 });
      const yp = y0 - h * cut; c.setLineDash([12, 10]); c.strokeStyle = P.amber; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, yp); c.lineTo(x0 + w, yp); c.stroke(); c.setLineDash([]);
      let kept = 0;
      p.forEach((v, i) => {
        const keep = cum < cut, u = ease((tt - .2 - i * .28) / .35); if (keep) kept++;
        const x = x0 + i * bw, dim = !keep && tt > 2.4;
        if (u > 0) { box(c, x + 6, y0 - h * (cum + v) , bw - 12, h * (cum + v), 8, dim ? P.gray : keep ? '#d5eae2' : '#f3dfe2'); box(c, x + 6, y0 - h * (cum + v), bw - 12, Math.max(3, h * v * u), 8, dim ? '#dbe8e2' : keep ? P.green : P.rose); }
        label(c, words[i], x + bw / 2, y0 + 26, { size: 27, color: dim ? '#9bb0a9' : P.ink, weight: keep ? 700 : 500 }); label(c, v.toFixed(2), x + bw / 2, y0 + 62, { size: 23, font: mono, color: P.muted, weight: 500 }); cum += v;
      });
      box(c, x0 + w - 122, yp - 21, 122, 42, 8, '#fff', P.amber, 2); label(c, 'p = 0.8', x0 + w - 61, yp + 1, { size: 26, color: P.amber, weight: 700 });
      c.strokeStyle = P.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0 + 2); c.lineTo(x0 + w, y0 + 2); c.stroke();
      fade(c, (tt - 2.5) / .4, () => label(c, kept === 1 ? '1 token kept' : `${kept} tokens kept`, x0, 72, { align: 'left', size: 30, color: P.green, weight: 750 }));
    });
  } };
});
