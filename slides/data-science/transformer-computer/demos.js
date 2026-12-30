/* Demos of "A Transformer That Is a Computer". The machines are real: a TinyCPU emulator and a Turing machine simulator,
   the same rules as cpu_step() and tm_step() in the notebooks. */
const mono = (P, s, w = 600) => `${w} ${s}px ${P.mono}`, sans = (P, s, w = 600) => `${w} ${s}px ${P.sans}`;
const relu = v => Math.max(0, v), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = v => (v = clamp(v), v * v * (3 - 2 * v));
const text = (c, s, x, y, col, font, al = 'left') => { c.font = font; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const box = (c, x, y, w, h, fill, line, r = 12, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
const arrow = (c, x1, y1, x2, y2, col, w = 4) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 10 + w * 1.6; c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * h, y2 - Math.sin(a) * h); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - h * Math.cos(a - .42), y2 - h * Math.sin(a - .42)); c.lineTo(x2 - h * Math.cos(a + .42), y2 - h * Math.sin(a + .42)); c.fill(); };

/* ---------- TinyCPU ---------- */
const MUL = ['MVI A,0', 'MVI B,7', 'MVI C,6', 'ADD B', 'DEC C', 'JNZ 3', 'ST [0],A', 'HALT'];
function cpuStep(rom, s) {                      // s = {pc, A, B, C, D, Z, CF, M}; only what a program can do, one instruction
  const [op, args = ''] = rom[s.pc].split(' '), [a, b] = args.replace(/[[\]]/g, '').split(','), n = { ...s, M: [...s.M], pc: (s.pc + 1) % 16 };
  const alu = (v, c) => { n.CF = c; return v & 255; };
  if (op === 'MVI') n[a] = +b; if (op === 'MOV') n[a] = s[b];
  if (op === 'ADD') { n.A = alu(s.A + s[a], +(s.A + s[a] > 255)); n.Z = +(n.A === 0); }
  if (op === 'SUB') { n.A = alu(s.A - s[a], +(s.A < s[a])); n.Z = +(n.A === 0); }
  if (op === 'INC' || op === 'DEC') { n[a] = (s[a] + (op === 'INC' ? 1 : 255)) & 255; n.Z = +(n[a] === 0); }
  if (op === 'ST') n.M[a % 8] = s[b]; if (op === 'LD') n[a] = s.M[b % 8];
  if (op === 'JP' || (op === 'JZ' && s.Z) || (op === 'JNZ' && !s.Z) || (op === 'JC' && s.CF)) n.pc = a % 16;
  if (op === 'HALT') n.pc = s.pc;
  return n;
}
const say = (ins, s, n) => { const [op, a] = ins.split(' ');
  return op === 'ADD' ? `A = ${s.A} + ${s[a]} = ${n.A}` : op === 'DEC' ? `C = ${s.C} - 1 = ${n.C}${n.Z ? ', so Z = 1' : ''}` : op === 'MVI' ? `${a.replace(',', ' = ')}` : op === 'JNZ' ? (s.Z ? 'Z is 1: go on' : 'Z is 0: jump back to 3') : op === 'ST' ? `M0 = ${s.A}` : 'stop: the state no longer changes'; };
demo('tinycpu', ({ ctx: c, W, H, P }) => {
  const runs = [{ pc: 0, A: 0, B: 0, C: 0, D: 0, Z: 0, CF: 0, M: Array(8).fill(0) }];
  while (MUL[runs.at(-1).pc] !== 'HALT') runs.push(cpuStep(MUL, runs.at(-1)));
  const T = .75;
  return { dur: runs.length * T, draw(t) {
    const k = Math.min(runs.length - 1, Math.floor(t / T)), s = runs[k], ins = MUL[s.pc], n = cpuStep(MUL, s), prev = runs[Math.max(0, k - 1)], hot = (key, v, o) => k && v !== o;
    c.clearRect(0, 0, W, H);
    text(c, 'ROM: the program', 0, 22, P.green, sans(P, 28, 700));
    MUL.forEach((l, i) => { const y = 52 + i * 66, on = i === s.pc; box(c, 2, y, 430, 56, on ? P.green : P.gray, on ? P.green : P.line, 12); text(c, String(i), 34, y + 29, on ? '#fff' : P.muted, mono(P, 28), 'center'); text(c, l, 76, y + 29, on ? '#fff' : P.ink, mono(P, 32, 700)); });
    const pcY = 80 + s.pc * 66; box(c, 540, 52, 200, 104, P.greenBg, P.green, 16); text(c, 'PC', 640, 78, P.green, sans(P, 25, 700), 'center'); text(c, String(s.pc), 640, 124, P.green, mono(P, 48, 700), 'center');
    c.strokeStyle = P.green; c.lineWidth = 4; c.beginPath(); c.moveTo(538, 104); c.bezierCurveTo(480, 104, 510, pcY, 458, pcY); c.stroke(); c.fillStyle = P.green; c.beginPath(); c.moveTo(440, pcY); c.lineTo(460, pcY - 11); c.lineTo(460, pcY + 11); c.fill();
    text(c, 'registers', 800, 22, P.blue, sans(P, 28, 700));
    [...'ABCD'].forEach((r, i) => { const x = 800 + i * 218, h = hot(r, s[r], prev[r]); box(c, x, 52, 198, 150, h ? P.amberBg : P.blueBg, h ? P.amber : P.blue, 16); text(c, r, x + 99, 84, h ? P.amber : P.blue, sans(P, 28, 700), 'center'); text(c, String(s[r]), x + 99, 146, P.ink, mono(P, 62, 700), 'center'); });
    text(c, 'flags', 540, 214, P.violet, sans(P, 28, 700));
    [['Z', s.Z, prev.Z], ['CF', s.CF, prev.CF]].forEach(([f, v, o], i) => { const x = 540 + i * 104; box(c, x, 240, 96, 100, v ? P.violet : P.violetBg, P.violet, 14); text(c, f, x + 48, 264, v ? '#fff' : P.violet, sans(P, 24, 700), 'center'); text(c, String(v), x + 48, 308, v ? '#fff' : P.ink, mono(P, 40, 700), 'center'); });
    text(c, 'memory M0 to M7', 800, 244, P.ink, sans(P, 28, 700));
    s.M.forEach((v, i) => { const x = 800 + i * 108, h = hot('M', v, prev.M[i]) || v; box(c, x, 270, 100, 70, h ? P.amberBg : '#fff', h ? P.amber : P.line, 12); text(c, String(v), x + 50, 306, h ? P.amber : P.muted, mono(P, 34, 700), 'center'); });
    box(c, 540, 386, 1128, 194, P.gray, P.line, 18); text(c, `step ${k}`, 576, 426, P.muted, sans(P, 28, 600)); text(c, ins, 576, 484, P.green, mono(P, 46, 700)); text(c, say(ins, s, n), 576, 542, P.ink, sans(P, 36, 600));
  } };
});

/* ---------- three tricks made of ReLUs ---------- */
demo('gate', ({ ctx: c, W, H, P }) => {
  const X = v => 110 + v / 255 * (W - 170), Y = v => H - 80 - v / 255 * (H - 160);
  const axes = () => { c.clearRect(0, 0, W, H); c.strokeStyle = P.line; c.lineWidth = 3; c.beginPath(); c.moveTo(110, 60); c.lineTo(110, H - 80); c.lineTo(W - 40, H - 80); c.stroke(); [0, 128, 255].forEach(v => { text(c, String(v), X(v), H - 52, P.muted, sans(P, 24), 'center'); text(c, String(v), 94, Y(v), P.muted, sans(P, 24), 'right'); }); text(c, 'value v', W - 50, H - 20, P.muted, sans(P, 24), 'right'); text(c, 'output', 104, 30, P.muted, sans(P, 24), 'left'); };
  const line = (on, a = 1) => { c.globalAlpha = a; c.strokeStyle = on ? P.green : P.rose; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(255), Y(relu(255 - 255 * (on ? 0 : 1)))); c.stroke(); c.globalAlpha = 1; };
  return { dur: 7, draw(t) {
    axes(); const done = t >= 7, on = done || t % 3.5 < 1.75, v = done ? 200 : 130 + 110 * Math.sin(t * 1.8), out = relu(v - 255 * (on ? 0 : 1));
    line(true, on ? 1 : .2); line(false, on && !done ? .2 : 1); text(c, 'c = 1: v passes', X(118), Y(178), P.green, sans(P, 30, 700), 'right'); text(c, 'c = 0: always 0', X(80), Y(0) - 34, P.rose, sans(P, 30, 700), 'center');
    c.setLineDash([8, 8]); c.lineWidth = 3; c.strokeStyle = P.muted; c.beginPath(); c.moveTo(X(v), Y(0)); c.lineTo(X(v), Y(out)); c.lineTo(110, Y(out)); c.stroke(); c.setLineDash([]); c.fillStyle = on ? P.green : P.rose; c.beginPath(); c.arc(X(v), Y(out), 15, 0, 7); c.fill();
  } };
});
demo('hat', ({ ctx: c, W, H, P }) => {
  const k = 5, X = u => 70 + u / 10 * (W - 120), y0 = H * .68, s = 69, Y = v => y0 - v * s;
  const parts = [[u => relu(u - k + 1), P.blue, 'ReLU(u - 4)'], [u => -2 * relu(u - k), P.rose, '-2 ReLU(u - 5)'], [u => relu(u - k - 1), P.violet, '+ ReLU(u - 6)']];
  return { dur: 7, draw(t) {
    c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 0, W, H - 124); c.clip();
    c.strokeStyle = P.line; c.lineWidth = 3; c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(10), Y(0)); c.stroke();
    const n = parts.map((_, i) => ease((t - .3 - i * 1.6) / 1.2)); const draw = (f, col, w, a) => { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); for (let u = 0; u <= 10.001; u += .05) c.lineTo(X(u), Y(f(u))); c.stroke(); c.globalAlpha = 1; };
    parts.forEach(([f, col], i) => { if (n[i] > 0) draw(u => f(u) * n[i], col, 5, .55); });
    draw(u => parts.reduce((a, [f], i) => a + f(u) * n[i], 0), P.green, 9, 1);
    for (let u = 0; u <= 10; u++) { const v = parts.reduce((a, [f], i) => a + f(u) * n[i], 0); c.fillStyle = P.green; c.beginPath(); c.arc(X(u), Y(v), 11, 0, 7); c.fill(); }
    c.restore(); for (let u = 0; u <= 10; u++) text(c, String(u), X(u), H - 98, u === k ? P.green : P.muted, sans(P, u === k ? 32 : 26, u === k ? 750 : 500), 'center');
    let x = 20; parts.forEach(([, col, l], i) => { c.globalAlpha = .25 + .75 * n[i]; text(c, l, x, H - 34, col, mono(P, 28, 700)); c.font = mono(P, 28, 700); x += c.measureText(l).width + 26; c.globalAlpha = 1; });
    c.globalAlpha = .25 + .75 * n[2]; text(c, '= [u = 5]', x, H - 34, P.green, mono(P, 28, 700)); c.globalAlpha = 1;
    text(c, '1', X(k), Y(1) - 34, n[2] === 1 ? P.green : '#fff', sans(P, 34, 750), 'center');
  } };
});
demo('lut', ({ ctx: c, W, H, P }) => {
  const f = u => u % 4, N = 20, g = (W - 100) / N, X = u => 70 + (u + .5) * g, y0 = H - 70, s = (H - 150) / 3, col = [P.muted, P.blue, P.green, P.amber];
  return { dur: 6.5, draw(t) {
    c.clearRect(0, 0, W, H); const m = Math.min(N, t / .3); [0, 1, 2, 3].forEach(v => { c.strokeStyle = P.line; c.lineWidth = 2; c.beginPath(); c.moveTo(66, y0 - v * s); c.lineTo(W - 20, y0 - v * s); c.stroke(); text(c, String(v), 44, y0 - v * s, P.muted, sans(P, 26), 'center'); });
    for (let k = 0; k < Math.ceil(m); k++) { const a = Math.min(1, m - k), v = f(k) * a; if (!f(k)) continue; c.globalAlpha = .16; c.fillStyle = col[f(k)]; c.beginPath(); c.moveTo(X(k - 1), y0); c.lineTo(X(k), y0 - v * s); c.lineTo(X(k + 1), y0); c.fill(); c.globalAlpha = .8; c.strokeStyle = col[f(k)]; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; }
    c.strokeStyle = P.ink; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); for (let u = 0; u < Math.min(m, N - 1) + .001; u += .05) { let v = 0; for (let k = 0; k < N; k++) if (k < m) v += f(k) * (relu(u - k + 1) - 2 * relu(u - k) + relu(u - k - 1)); c.lineTo(X(u), y0 - v * s); } c.stroke();
    for (let u = 0; u < N; u++) { if (u < m) { c.fillStyle = col[f(u)]; c.beginPath(); c.arc(X(u), y0 - f(u) * s, 13, 0, 7); c.fill(); } text(c, String(u), X(u), H - 30, P.muted, sans(P, 26), 'center'); }
  } };
});

/* ---------- fetch: softmax(beta * q.k) over 17 tokens, only the token with address = PC matches ---------- */
demo('fetch', ({ ctx: c, W, H, P }) => {
  const pc = 3, prog = [...MUL, ...Array(8).fill('HALT')], g = (W - 190) / 17, B = [0, 1, 2, 4, 6, 10, 1000], T = 1.1;
  return { dur: B.length * T + .4, draw(t) {
    const i = Math.min(B.length - 1, Math.floor(t / T)), prev = B[Math.max(0, i - 1)], f = i ? ease((t - i * T) / .5) : 1, wt = b => { const e = Math.exp(Math.min(b, 700)); return [e / (e + 16), 1 / (e + 16)]; }, a = wt(prev), b = wt(B[i]), hit = a[0] + (b[0] - a[0]) * f, miss = a[1] + (b[1] - a[1]) * f;
    c.clearRect(0, 0, W, H); const x0 = 180, top = 70, base = 330;
    text(c, 'weight', 150, base - 20, P.muted, sans(P, 26), 'right'); text(c, 'key', 150, 388, P.blue, sans(P, 26, 700), 'right'); text(c, 'value', 150, 466, P.amber, sans(P, 26, 700), 'right');
    for (let j = 0; j < 17; j++) { const x = x0 + j * g, on = j === pc, v = on ? hit : miss, h = Math.max(2, v * (base - top));
      c.fillStyle = on ? P.green : '#b9d3ca'; c.beginPath(); c.roundRect(x + 8, base - h, g - 16, h, [8, 8, 0, 0]); c.fill(); text(c, v < .0005 && B[i] > 9 ? '0' : v.toFixed(2), x + g / 2, base - h - 20, on ? P.green : P.muted, sans(P, 24, on ? 750 : 500), 'center');
      if (j < 16) { box(c, x + 5, 360, g - 10, 56, on ? P.blue : P.blueBg, P.blue, 10, 2); text(c, String(j), x + g / 2, 389, on ? '#fff' : P.blue, mono(P, 28, 700), 'center'); box(c, x + 5, 438, g - 10, 56, on ? P.amberBg : '#fff', on ? P.amber : P.line, 10, on ? 4 : 2); text(c, prog[j].split(' ')[0], x + g / 2, 467, on ? P.amber : P.muted, mono(P, 24, 700), 'center'); }
      else text(c, 'state', x + g / 2, 389, P.muted, sans(P, 22), 'center'); }
    box(c, x0, 538, 470, 76, P.greenBg, P.green, 14); text(c, 'query: PC = 3', x0 + 235, 577, P.green, mono(P, 34, 700), 'center'); arrow(c, x0 + (pc + .5) * g, 534, x0 + (pc + .5) * g, 502, P.green, 5);
    text(c, 'scale \u03b2 = ' + B[i], W - 20, 577, P.ink, sans(P, 48, 750), 'right');
  } };
});

/* ---------- p to the power k ---------- */
demo('pk', ({ ctx: c, W, H, P }) => {
  const K = 3000, x0 = 110, y0 = H - 80, X = k => x0 + k / K * (W - x0 - 190), Y = v => y0 - v * (H - 130), L = [[1, P.green, 'designed: 1'], [.9999, P.blue, 'p = 0.9999'], [.999, P.amber, 'p = 0.999'], [.99, P.rose, 'p = 0.99']];
  return { dur: 5, draw(t) {
    c.clearRect(0, 0, W, H); [0, .25, .5, .75, 1].forEach(v => { c.strokeStyle = P.line; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, Y(v)); c.lineTo(X(K), Y(v)); c.stroke(); text(c, v * 100 + '%', x0 - 14, Y(v), P.muted, sans(P, 24), 'right'); }); [0, 1000, 2000, 3000].forEach(k => text(c, k.toLocaleString('en'), X(k), y0 + 28, P.muted, sans(P, 24), 'center')); text(c, 'steps k', X(K / 2), H - 16, P.muted, sans(P, 24), 'center');
    const m = K * ease(t / 5); L.forEach(([p, col, l]) => { c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); for (let k = 0; k <= m; k += 5) c.lineTo(X(k), Y(p ** k)); c.stroke(); if (t >= 5 && p !== .999 && p !== .99) text(c, l, X(K) + 12, Y(p ** K), col, sans(P, 26, 700)); });
    if (t >= 5) { text(c, 'p = 0.999', X(K) + 12, Y(.05) - 12, P.amber, sans(P, 26, 700)); text(c, 'p = 0.99', X(330), Y(.10), P.rose, sans(P, 26, 700)); }
  } };
});

/* ---------- Turing machines ---------- */
const TAPE = 32;
function tmStep(tab, [q, p, tape]) { const [w, m, n] = tab[q + tape[p]] || [tape[p], 'S', 'H'], t = [...tape]; t[p] = w; return [n, clamp(p + { L: -1, S: 0, R: 1 }[m], 0, TAPE - 1), t]; }
const machine = spec => Object.fromEntries(Object.entries(spec).map(([k, v]) => [k, [...v]]));
const INC = machine({ A1: '0LA', A0: '1SH', A_: '1SH' });
const BB4 = machine({ A_: '1RB', A1: '1LB', B_: '1LA', B1: '_LC', C_: '1RH', C1: '1LD', D_: '1RD', D1: '_RA' });
const COUNTER = machine({ A1: '0LA', A0: '1RB', A_: '1RB', B0: '0RB', B1: '1RB', B_: '_LA' });
const runTM = (tab, s, max) => { const r = [s]; while (r.length <= max && r.at(-1)[0] !== 'H') r.push(tmStep(tab, r.at(-1))); return r; };
const blank = (s = '', at = 0) => { const t = Array(TAPE).fill('_'); [...s].forEach((c, i) => t[at + i] = c); return t; };
const head = (c, x, y, q, P, col = P.green, s = 1) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 20 * s, y + 26 * s); c.lineTo(x + 20 * s, y + 26 * s); c.fill(); box(c, x - 44 * s, y + 24 * s, 88 * s, 74 * s, col, null, 18 * s); text(c, q, x, y + 63 * s, '#fff', sans(P, 42 * s, 750), 'center'); };

demo('inc', ({ ctx: c, W, H, P }) => {
  const r = runTM(INC, ['A', 13, blank('1011', 10)], 20), a = 8, n = 8, g = Math.min(150, (W - 20) / n), x0 = (W - n * g) / 2, T = 1.6, rule = { 1: 'read 1: write 0, move left, stay in A', 0: 'read 0: write 1, halt', _: 'read blank: write 1, halt' };
  return { dur: (r.length - 1) * T + .6, draw(t) {
    const k = Math.min(r.length - 1, Math.floor(t / T)), f = k < r.length - 1 ? ease((t - k * T - .8) / .6) : 0, [q, p, tape] = r[k], nx = r[Math.min(k + 1, r.length - 1)], cells = f > 0 ? nx[2] : tape, hx = p + (nx[1] - p) * f;
    c.clearRect(0, 0, W, H); for (let i = 0; i < n; i++) { const v = cells[a + i], x = x0 + i * g, ch = f > 0 && nx[2][a + i] !== tape[a + i]; box(c, x + 3, 20, g - 6, g - 6, ch ? P.amberBg : v === '_' ? P.gray : P.blueBg, ch ? P.amber : v === '_' ? P.line : P.blue, 12); text(c, v, x + g / 2, 20 + g / 2, v === '_' ? '#b4c4bf' : P.ink, mono(P, 62, 700), 'center'); }
    head(c, x0 + (hx - a + .5) * g, 30 + g, q, P, q === 'H' ? P.rose : P.green);
    text(c, q === 'H' ? 'halted: 1011 + 1 = 1100' : rule[tape[p]], W / 2, g + 178, q === 'H' ? P.rose : P.ink, sans(P, 38, 650), 'center');
  } };
});

/* one step of the increment machine as three attention look-ups */
demo('tmstep', ({ ctx: c, W, H, P }) => {
  const tape = blank('1011', 10), p = 13, a = 7, n = 10, gw = 92, tx = i => W - n * gw - 10 + (i - a + .5) * gw, ty = 500, hx = 780, hy = 250;
  const S = ['A', 'B', 'C', 'D', 'E', 'H'], sy = ['_', '0', '1'], cell = (k, m) => [40 + m * 150, 66 + k * 78];
  return { dur: 9, draw(t) {
    const b = t < 3 ? 1 : t < 6 ? 2 : 3, f = ease((t % 3) / 1.3), done = t >= 9, up = done || (b === 3 && t % 3 > 1.6);
    c.clearRect(0, 0, W, H); text(c, 'table tokens: (state, symbol)', 40, 28, P.violet, sans(P, 28, 700));
    S.forEach((q, i) => sy.forEach((s, j) => { const [x, y] = cell(i, j), on = (b >= 2 || done) && q === 'A' && s === '1', known = q === 'A'; box(c, x, y, 140, 66, on ? P.violet : known ? P.violetBg : P.gray, on || known ? P.violet : P.line, 10, 3); text(c, `${q} ${s}`, x + 70, y + (known ? 20 : 33), on ? '#fff' : known ? P.violet : '#9db0aa', mono(P, 24, 700), 'center'); if (known) text(c, { 1: '0 L A', 0: '1 S H', _: '1 S H' }[s], x + 70, y + 47, on ? '#fff' : P.ink, mono(P, 24, 700), 'center'); }));
    text(c, 'tape tokens', W - 10, ty - 66, P.blue, sans(P, 28, 700), 'right');
    for (let i = a; i < a + n; i++) { const wr = up && i === p, v = wr ? '0' : tape[i], on = i === p; box(c, tx(i) - gw / 2 + 3, ty, gw - 6, gw - 6, wr ? P.amberBg : v === '_' ? P.gray : P.blueBg, wr ? P.amber : on ? P.blue : v === '_' ? P.line : '#a9c7ea', 12, on ? 5 : 2); text(c, v, tx(i), ty + 44, v === '_' ? '#b4c4bf' : P.ink, mono(P, 44, 700), 'center'); }
    box(c, hx, hy - 150, 780, 260, P.greenBg, P.green, 20, 4); text(c, 'head token', hx + 30, hy - 116, P.green, sans(P, 28, 700));
    [['state', up ? 'A' : 'A', 1], ['position', up ? '12' : '13', 1], ['read', '1', b > 1 || f >= 1], ['write, move, next', '0 L A', b > 2 || (b === 2 && f >= 1)]].forEach(([l, v, on], i) => { const x = hx + 30 + [0, 150, 330, 480][i], w = [130, 160, 130, 250][i], hot = i === 1 && up; box(c, x, hy - 80, w, 150, on ? hot ? P.amberBg : '#fff' : '#ffffff80', on ? hot ? P.amber : P.green : P.line, 14, 3); text(c, l, x + w / 2, hy - 48, P.muted, sans(P, 24, 600), 'center'); if (on || done) text(c, v, x + w / 2, hy + 18, hot ? P.amber : P.ink, mono(P, 46, 700), 'center'); });
    if (b === 1 && !done) arrow(c, tx(p), ty - 6, tx(p) + (hx + 425 - tx(p)) * f, ty - 6 + (hy + 84 - ty) * f, P.blue, 6);
    if (b === 2) { const [x, y] = cell(0, 2); arrow(c, x + 146, y + 33, x + 146 + (hx - 8 - x - 146) * f, y + 33 + (hy - 20 - y - 33) * f, P.violet, 6); }
    if (b === 3 && !done) for (let i = a; i < a + n; i++) { const x = hx + 390; c.globalAlpha = i === p ? 1 : .35; arrow(c, x, hy + 114, x + (tx(i) - x) * f, hy + 114 + (ty - 6 - hy - 114) * f, i === p ? P.amber : P.green, i === p ? 6 : 3); c.globalAlpha = 1; }
    [['1', 'read', P.blue], ['2', 'look up', P.violet], ['3', 'broadcast, update', P.amber]].reduce((x, [k, l, col], i) => { const on = done || b >= i + 1; c.globalAlpha = on ? 1 : .3; c.fillStyle = col; c.beginPath(); c.arc(x + 22, H - 34, 22, 0, 7); c.fill(); text(c, k, x + 22, H - 33, '#fff', sans(P, 28, 750), 'center'); text(c, l, x + 56, H - 33, col, sans(P, 32, 700)); c.font = sans(P, 32, 700); const w = c.measureText(l).width; c.globalAlpha = 1; return x + 56 + w + 50; }, hx);
  } };
});

/* space-time picture: one column per step, one row per tape cell, the head colored by its state */
const COL = P => ({ A: P.rose, B: '#e09a2b', C: P.blue, D: P.violet, H: P.ink });
demo('bb4', ({ ctx: c, W, H, P }) => {
  const r = runTM(BB4, ['A', 16, blank()], 200), lo = 4, hi = 23, y0 = 92, gy = (H - y0 - 40) / (hi - lo), gx = (W - 50) / r.length, col = COL(P);
  return { dur: 11, draw(t) {
    const m = Math.min(r.length, 1 + Math.floor(t / 10.6 * r.length)), [q, , tape] = r[m - 1]; c.clearRect(0, 0, W, H); c.fillStyle = P.gray; c.fillRect(50, y0, r.length * gx, (hi - lo) * gy);
    for (let k = 0; k < m; k++) { const [s, p, tp] = r[k]; for (let i = lo; i < hi; i++) { const h = i === p; if (tp[i] !== '1' && !h) continue; c.fillStyle = h ? col[s] : '#a8d3c5'; c.fillRect(50 + k * gx + .5, y0 + (i - lo) * gy + .5, gx - 1, gy - 1); } }
    text(c, `step ${m - 1}`, 50, 34, P.ink, sans(P, 42, 750)); text(c, `${tape.filter(v => v === '1').length} ones on the tape`, 270, 36, P.green, sans(P, 34, 700)); if (q === 'H') text(c, 'halted', 680, 36, P.rose, sans(P, 34, 750));
    let x = W - 672; [...'ABCD'].forEach(s => { box(c, x, 18, 34, 34, col[s], null, 6); text(c, 'head in ' + s, x + 44, 36, P.muted, sans(P, 25, 600)); x += 164; });
    text(c, 'time, one column per step \u2192', 50, H - 14, P.muted, sans(P, 25, 500)); c.save(); c.translate(24, y0 + (hi - lo) * gy / 2); c.rotate(-Math.PI / 2); text(c, 'tape', 0, 0, P.muted, sans(P, 25, 500), 'center'); c.restore();
  } };
});
demo('counter', ({ ctx: c, W, H, P }) => {
  const N = 400, r = runTM(COUNTER, ['A', 20, blank('0', 20)], N), lo = 13, hi = 22, g = 120, x0 = (W - (hi - lo) * g) / 2 - 190, y0 = 320, gy = (H - y0 - 40) / (hi - lo), gx = (W - 10) / (N + 1), col = COL(P);
  return { dur: 14, draw(t) {
    const m = Math.min(r.length, 1 + Math.floor((t / 13.8) ** 1.8 * r.length)), [q, p, tape] = r[m - 1]; c.clearRect(0, 0, W, H); let done = 0;
    for (let k = 1; k < m; k++) if (r[k][0] === 'A' && r[k][1] === 20) done = parseInt(r[k][2].join('').replace(/_/g, ''), 2);
    for (let i = lo; i < hi; i++) { const v = tape[i], x = x0 + (i - lo) * g; box(c, x + 3, 6, g - 6, g - 6, v === '_' ? P.gray : v === '1' ? P.greenBg : P.blueBg, v === '_' ? P.line : v === '1' ? P.green : P.blue, 12); text(c, v, x + g / 2, 8 + g / 2, v === '_' ? '#b4c4bf' : P.ink, mono(P, 54, 700), 'center'); }
    head(c, x0 + (p - lo + .5) * g, 12 + g, q, P, col[q]); text(c, 'counted to', W - 290, 40, P.muted, sans(P, 30, 600)); text(c, String(done), W - 290, 118, P.green, sans(P, 96, 780)); text(c, `step ${m - 1}, and no end`, W - 290, 190, P.muted, sans(P, 28, 600));
    c.fillStyle = P.gray; c.fillRect(0, y0, (N + 1) * gx, (hi - lo) * gy);
    for (let k = 0; k < m; k++) for (let i = lo; i < hi; i++) { const [s, pp, tp] = r[k], h = i === pp; if (tp[i] === '_' && !h) continue; c.fillStyle = h ? col[s] : tp[i] === '1' ? '#6fbfa8' : '#d7e8f8'; c.fillRect(k * gx, y0 + (i - lo) * gy, gx + .3, gy - 1); }
    text(c, 'the first 400 steps \u2192', 0, H - 14, P.muted, sans(P, 25, 500));
  } };
});
