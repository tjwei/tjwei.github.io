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
const fade = (c, a, f) => { if (a <= 0) return; c.save(); c.globalAlpha = Math.min(1, a); f(); c.restore(); };
/* repeatable random numbers */
const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- which positions may a token look at? encoder and causal mask, row by row ---------- */
demo('attn', ({ ctx: c, W, H, P }) => {
  const w = ['the', 'room', 'is', 'not', 'bad'], n = 5, s = 62, grid = (x0, causal, ink, bg, title, t) => {
    label(c, title, x0 + n * s / 2, 22, { size: 32, color: ink, weight: 750 });
    w.forEach((a, i) => { label(c, a, x0 - 14, 116 + i * s + s / 2, { align: 'right', size: 25 }); c.save(); c.translate(x0 + i * s + s / 2, 104); c.rotate(-.7); label(c, a, 0, 0, { align: 'left', size: 23, color: P.muted }); c.restore(); });
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { const see = !causal || k <= r, u = ease((t - .3 - r * .7 - k * .08) / .3); box(c, x0 + k * s + 3, 116 + r * s + 3, s - 6, s - 6, 9, see && u ? bg : '#fff', see ? (u ? ink : P.line) : P.line, 3); if (see) fade(c, u, () => box(c, x0 + k * s + 17, 116 + r * s + 17, s - 34, s - 34, 7, ink)); }
  };
  return { dur: 4.6, draw(t) {
    c.clearRect(0, 0, W, H); grid(100, false, P.green, P.greenBg, 'encoder', t); grid(590, true, P.blue, P.blueBg, 'causal LM', t);
    const r = Math.min(4, Math.floor(Math.max(0, t - .3) / .7)), y = 470;
    [[100, false, P.green], [590, true, P.blue]].forEach(([x0, causal, ink]) => { if (t < 4.2) { c.strokeStyle = P.amber; c.lineWidth = 5; c.strokeRect(x0 - 2, 116 + r * s, n * s + 4, s); } label(c, `“${w[r]}” sees ${causal ? r + 1 : n} of ${n}`, x0 + n * s / 2, y, { size: 30, color: ink, weight: 700 }); });
    label(c, 'row: the token that looks', 0, 540, { align: 'left', size: 25, color: P.muted, weight: 500 }); label(c, 'column: the token it looks at', 0, 576, { align: 'left', size: 25, color: P.muted, weight: 500 });
  } };
});

/* ---------- the same twelve reviews, padded to 256 and padded to the longest row of each batch ---------- */
demo('padding', ({ ctx: c, W, H, P }) => {
  const r = rand(11), g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
  const len = Array.from({ length: 12 }, () => Math.min(256, Math.max(8, Math.round(Math.exp(4.25 + .62 * g()))))), px = 640 / 256, rh = 34;
  const real = len.reduce((a, b) => a + b);
  const y = i => 56 + i * rh + Math.floor(i / 4) * 16;
  const side = (x0, title, ink, target, t) => {
    let sum = 0; label(c, title, x0, 20, { align: 'left', size: 31, weight: 750, color: ink });
    len.forEach((n, i) => { const T = target(i), u = ease((t - .2 - i * .06) / .5), v = ease((t - 1.6 - Math.floor(i / 4) * .5) / .7); sum += n + (T - n) * v; box(c, x0, y(i), n * px * u, rh - 7, 6, P.green); if (v) { box(c, x0 + n * px + 2, y(i), Math.max(0, (T - n) * px * v - 2), rh - 7, 6, '#f2c9cf'); } });
    const waste = 1 - real / sum;
    label(c, `${Math.round(sum).toLocaleString('en-US')} tokens`, x0, 524, { align: 'left', size: 42, color: ink, weight: 780 }); label(c, `${Math.round(waste * 100)}% padding`, x0 + 320, 526, { align: 'left', size: 30, color: P.muted });
  };
  const best = i => Math.max(...len.slice(Math.floor(i / 4) * 4, Math.floor(i / 4) * 4 + 4));
  return { dur: 4.2, draw(t) {
    c.clearRect(0, 0, W, H); side(150, 'everything to 256', P.rose, () => 256, t); side(990, 'to the longest row of the batch', P.green, best, t);
    [0, 1, 2].forEach(b => label(c, `batch ${b + 1}`, 0, y(b * 4 + 1) + rh - 4, { align: 'left', size: 26, color: P.muted }));
    box(c, 0, 500, 26, 26, 6, P.green); label(c, 'text', 38, 514, { align: 'left', size: 24 }); box(c, 0, 536, 26, 26, 6, '#f2c9cf'); label(c, 'PAD', 38, 550, { align: 'left', size: 24 });
  } };
});

/* ---------- warmup, then linear or cosine decay: the formulas of the library's schedulers ---------- */
demo('schedule', ({ el, ctx: c, W, H, P }) => {
  const cos = el.dataset.kind === 'cosine', N = cos ? 250 : 600, w = Math.ceil((cos ? .05 : .1) * N), peak = cos ? 2e-4 : 5e-5, ink = cos ? P.violet : P.green;
  const lr = s => s < w ? s / w : cos ? .5 * (1 + Math.cos(Math.PI * (s - w) / (N - w))) : (N - s) / (N - w);
  const X = s => 120 + (W - 160) * s / N, Y = v => H - 70 - (H - 150) * v;
  return { dur: 4, draw(t) {
    const end = N * Math.min(1, t / 3.6); c.clearRect(0, 0, W, H);
    box(c, X(0), Y(1.08), X(w) - X(0), Y(0) - Y(1.08), 0, P.amberBg); label(c, `warmup: ${w} steps`, X(w) + 12, Y(1.08) - 8, { align: 'left', size: 25, color: P.amber });
    c.strokeStyle = P.muted; c.lineWidth = 3; c.beginPath(); c.moveTo(X(0), Y(1.08)); c.lineTo(X(0), Y(0)); c.lineTo(X(N), Y(0)); c.stroke();
    label(c, peak.toExponential(0).replace('e-', 'e-0'), 108, Y(1), { align: 'right', size: 25, font: mono, color: ink }); label(c, '0', 108, Y(0), { align: 'right', size: 25, font: mono, color: P.muted });
    (cos ? [0, 125, 250] : [0, 300, 600]).forEach(s => label(c, `${s}`, X(s), Y(0) + 28, { size: 25, color: P.muted }));
    label(c, 'step', X(N * .25), Y(0) + 28, { size: 24, color: P.muted, weight: 500 });
    c.strokeStyle = ink; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); for (let s = 0; s <= end; s++) c.lineTo(X(s), Y(lr(s))); c.lineTo(X(end), Y(lr(end))); c.stroke();
    if (t < 3.7) { c.fillStyle = ink; c.beginPath(); c.arc(X(end), Y(lr(end)), 12, 0, 7); c.fill(); }
    label(c, 'learning rate', X(N), Y(1), { align: 'right', size: 28, color: ink, weight: 700 });
  } };
});

/* ---------- low-rank approximation of a 48 x 48 picture. SVD by power iteration ---------- */
demo('rank', ({ ctx: c, W, H, P }) => {
  const n = 48, M = [];                                                    // the target: a small robot face
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = (j - 23.5) / 24, y = (i - 23.5) / 24, d = Math.hypot(x, y); let v = 0;
    if (Math.abs(x) < .8 && y > -.55 && y < .8) v = .55; if (Math.abs(x) < .66 && y > -.4 && y < .66) v = -.35;
    if (Math.hypot(Math.abs(x) - .3, y + .06) < .14) v = 1; if (Math.abs(Math.hypot(x, y - .12) - .34) < .06 && y > .24) v = 1;
    if (Math.abs(x) < .05 && y > -.9 && y < -.55) v = .55; if (Math.hypot(x, y + .86) < .13) v = 1; if (Math.abs(x) > .8 && Math.abs(x) < .95 && y > -.1 && y < .35) v = .55;
    M.push(v);
  }
  const norm = v => Math.sqrt(v.reduce((s, q) => s + q * q, 0)), R = M.slice(), comp = [], ran = rand(3);
  for (let k = 0; k < 12; k++) {
    let v = Array.from({ length: n }, () => ran() - .5), u;
    for (let it = 0; it < 200; it++) { u = Array.from({ length: n }, (_, i) => { let s = 0; for (let j = 0; j < n; j++) s += R[i * n + j] * v[j]; return s; }); const a = norm(u); u = u.map(q => q / a); v = Array.from({ length: n }, (_, j) => { let s = 0; for (let i = 0; i < n; i++) s += R[i * n + j] * u[i]; return s; }); const b = norm(v); if (it < 199) v = v.map(q => q / b); }
    comp.push([u, v]); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) R[i * n + j] -= u[i] * v[j];
  }
  const steps = [1, 2, 4, 8], total = norm(M);
  const rgb = v => { const u = Math.max(-1, Math.min(1, v)), to = u > 0 ? [8, 125, 102] : [179, 54, 74]; return to.map(q => Math.round(mix(255, q, Math.abs(u)))); };
  const pic = f => { const k = document.createElement('canvas'); k.width = k.height = n; const g = k.getContext('2d'), I = g.createImageData(n, n); for (let i = 0; i < n * n; i++) I.data.set([...rgb(f(i)), 255], i * 4); g.putImageData(I, 0, 0); return k; };
  const strip = (r, B) => { const k = document.createElement('canvas'); k.width = B ? r : n; k.height = B ? n : r; const g = k.getContext('2d'); for (let q = 0; q < r; q++) for (let i = 0; i < n; i++) { const [u, v] = comp[q], s = Math.sqrt(norm(v)), z = B ? u[i] * s : v[i] / s; g.fillStyle = `rgb(${rgb(z * 1.6)})`; B ? g.fillRect(q, i, 1, 1) : g.fillRect(i, q, 1, 1); } return k; };
  const target = pic(i => M[i]), sets = steps.map(r => { const A = new Array(n * n).fill(0); for (let q = 0; q < r; q++) for (let i = 0; i < n * n; i++) A[i] += comp[q][0][Math.floor(i / n)] * comp[q][1][i % n]; return { r, im: pic(i => A[i]), B: strip(r, true), A: strip(r, false), err: norm(M.map((v, i) => v - A[i])) / total }; });
  const show = (im, x, y, w, h, ink = P.line) => { c.imageSmoothingEnabled = false; c.drawImage(im, x, y, w, h); c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(x, y, w, h); };
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); label(c, 'the change we want', 145, 20, { size: 28, weight: 700, color: P.blue }); show(target, 0, 150, 290, 290, P.blue); label(c, '48 × 48', 145, 476, { size: 27, color: P.muted }); label(c, '2,304 numbers', 145, 514, { size: 30, color: P.blue, weight: 700 });
    sets.forEach((s, k) => { const x = 370 + k * 336, T = .5 + k * 1.5, bw = 5 * s.r, full = 250;
      fade(c, (t - T) / .4, () => { label(c, `rank ${s.r}`, x + 165, 20, { size: 30, weight: 750, color: P.rose }); show(s.B, x, 150, bw, full, P.rose); show(s.A, x + 52, 142 - bw, full, bw, P.rose); label(c, 'B', x + bw / 2, 418, { size: 26, color: P.rose }); label(c, 'A', x + 52 + full + 18, 142 - bw / 2, { size: 26, color: P.rose }); });
      fade(c, (t - T - .6) / .5, () => { show(s.im, x + 52, 150, full, full); label(c, `${(s.r * 96).toLocaleString('en-US')} numbers`, x + 52 + full / 2, 476, { size: 30, color: P.rose, weight: 700 }); label(c, `${Math.round(s.err * 100)}% still missing`, x + 52 + full / 2, 514, { size: 26, color: P.muted, weight: 500 }); }); });
  } };
});

/* ---------- reading a Chinese numeral: a small parser, shown step by step. HTML, because of the Chinese text ---------- */
demo('numeral', ({ el, P }) => {
  const s = '一千零一十萬零一百', D = '零一二三四五六七八九', U = { 十: 10, 百: 100, 千: 1000 }, fmt = v => v.toLocaleString('en-US');
  let digit = 0, section = 0, total = 0; const log = [[0, 0, 0, 'Read from left to right.']];
  for (const ch of s) {
    let note;
    if (D.includes(ch)) { digit = D.indexOf(ch); note = ch === '零' ? '零 marks a gap. It adds nothing.' : `${ch} is the digit ${digit}. Wait for its unit.`; }
    else if (U[ch]) { const d = digit || 1; section += d * U[ch]; note = `${ch}: add ${d} × ${fmt(U[ch])} to the section.`; digit = 0; }
    else { total += (section + digit) * 10000; note = `萬: the section ${fmt(section + digit)} counts ten thousand times. Start a new section.`; section = digit = 0; }
    log.push([digit, section, total, note]);
  }
  const all = total + section + digit; log.push([digit, section, total, `End of the text: ${fmt(total)} + ${fmt(section + digit)} = ${fmt(all)}`]);
  const reg = (n, c, w) => `<div class="card ${c}" style="flex:${w};padding:20px 32px"><h4>${n}</h4><div class="num ${c === 'green' ? '' : c}" style="font-size:72px" data-r></div></div>`;
  el.innerHTML = `<div style="display:flex;flex-direction:column;gap:30px;height:100%;justify-content:center"><div style="display:flex;gap:14px;justify-content:center">${[...s].map(ch => `<div class="ch" style="width:132px;height:140px;border-radius:18px;border:4px solid ${P.line};display:grid;place-items:center;font-size:84px;font-weight:650;color:var(--ink)">${ch}</div>`).join('')}</div>
    <p class="center" style="font-size:38px;min-height:58px" data-note></p><div style="display:flex;gap:28px">${reg('digit', 'blue', 1)}${reg('section, up to 9,999', 'amber', 1.5)}${reg('total', 'green', 2)}</div></div>`;
  const chs = [...el.querySelectorAll('.ch')], regs = [...el.querySelectorAll('[data-r]')], note = el.querySelector('[data-note]'), each = 1.35;
  return { dur: log.length * each, draw(t) {
    const k = Math.min(log.length - 1, Math.floor(t / each)), [d, sec, tot, n] = log[k], last = k === log.length - 1;
    chs.forEach((e, i) => { const now = i === k - 1, unit = !D.includes(s[i]); e.style.background = now ? P.amberBg : i < k - 1 || last ? (s[i] === '萬' ? P.greenBg : unit ? P.amberBg : P.blueBg) : '#fff'; e.style.borderColor = now ? P.amber : i < k - 1 || last ? (s[i] === '萬' ? P.green : unit ? '#e3b567' : '#9fc1e6') : P.line; e.style.transform = now ? 'translateY(-10px)' : ''; });
    regs[0].textContent = d; regs[1].textContent = fmt(sec); regs[2].textContent = fmt(last ? all : tot); note.textContent = n;
  } };
});

/* ---------- prompt and completion of one training example, with the labels under the text ---------- */
demo('mask', ({ el, P }) => {
  const nl = '↵', prompt = ['<|im_start|>', 'user', nl, 'Convert the following Chinese numeral … : 三千零五十二', '<|im_end|>', nl, '<|im_start|>', 'assistant', nl], answer = ['<think>', nl + nl, '</think>', nl + nl, '3052', '<|im_end|>', nl];
  const piece = (s, a) => `<span class="pc" style="display:inline-flex;flex-direction:column;align-items:center;gap:6px;margin:0 5px 12px 0;font-variant-ligatures:none"><span style="border:3px solid ${a ? P.green : P.line};background:${a ? P.greenBg : P.gray};border-radius:10px;padding:5px 12px;font-size:25px;color:var(--ink);font-family:var(--mono)">${s.replace(/</g, '&lt;')}</span><b class="lb mono" style="font-size:27px;color:${a ? P.green : P.rose}">${a ? s.replace(/</g, '&lt;') : '-100'}</b></span>`;
  el.innerHTML = `<div style="height:100%;display:flex;flex-direction:column;justify-content:center;gap:14px"><div class="card" style="padding:22px 28px 4px"><h4 class="muted" style="margin-bottom:12px">Prompt: read, not graded</h4>${prompt.map(s => piece(s, 0)).join('')}</div><div class="card green" style="padding:22px 28px 4px"><h4 style="margin-bottom:12px">Completion: every piece counts in the loss</h4>${answer.map(s => piece(s, 1)).join('')}</div></div>`;
  const pcs = [...el.querySelectorAll('.pc')], lbs = [...el.querySelectorAll('.lb')];
  return { dur: 5, draw(t) { pcs.forEach((e, i) => { e.style.opacity = ease((t - .1 - i * .1) / .25); }); lbs.forEach((e, i) => { const u = ease((t - 2.2 - i * .15) / .3); e.style.opacity = u; e.style.transform = `translateY(${(1 - u) * -16}px)`; }); } };
});
