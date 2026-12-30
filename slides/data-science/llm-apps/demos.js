/* Demos of this deck. How a demo works: see the top of ../../assets/anim.js */
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const box = (c, x, y, w, h, fill, line, r = 12, lw = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
const say = (c, s, x, y, font, color, align = 'left') => { c.font = font; c.fillStyle = color; c.textAlign = align; c.fillText(s, x, y); };
const arrow = (c, x1, y1, x2, y2, color, w = 4) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 16; c.strokeStyle = c.fillStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - h * Math.cos(a), y2 - h * Math.sin(a)); c.stroke(); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - h * Math.cos(a - .45) * 1.1, y2 - h * Math.sin(a - .45) * 1.1); c.lineTo(x2 - h * Math.cos(a + .45) * 1.1, y2 - h * Math.sin(a + .45) * 1.1); c.fill(); };

/* Memory = the whole history, sent again on every turn. */
demo('memory', ({ ctx, W, H, P }) => {
  ctx.translate(8, 0);
  const S = [['system', 'You are a friendly … assistant.', P.violet, P.violetBg], ['user', 'What should I learn first?', P.blue, P.blueBg], ['assistant', 'reply 1', P.green, P.greenBg], ['user', 'How much math do I need?', P.blue, P.blueBg], ['assistant', 'reply 2', P.green, P.greenBg], ['user', 'What did you just suggest?', P.blue, P.blueBg]];
  const cw = 500, gap = 70, h = 72;
  return { dur: 8.5, draw(t) {
    ctx.clearRect(-8, 0, W, H);
    for (let k = 0; k < 3; k++) {
      const T0 = k * 2.8, n = 2 * k + 2, x = k * (cw + gap); if (t < T0 && k) break;
      say(ctx, `turn ${k + 1}`, x + 4, 32, `700 30px ${P.sans}`, P.ink);
      for (let i = 0; i < n; i++) {
        const old = i < n - 2 || k === 0 && i < 0, p = ease((t - T0 - (old ? .1 : .7) - i * .12) / .5); if (p <= 0) continue;
        const X = old || (k && i === n - 2) ? x - (cw + gap) * (1 - p) : x, y = 54 + i * (h + 12), [who, txt, c, bg] = S[i];
        ctx.globalAlpha = old ? .35 + .3 * p : p; box(ctx, X, y, cw, h, bg, c); say(ctx, who, X + 18, y + 28, `700 20px ${P.sans}`, c); say(ctx, txt, X + 18, y + 57, `500 27px ${P.sans}`, P.ink); ctx.globalAlpha = 1;
      }
      const q = ease((t - T0 - 1.7) / .5); ctx.globalAlpha = q; say(ctx, `${n} messages in the prompt`, x + 4, 54 + n * (h + 12) + 32, `700 26px ${P.sans}`, P.amber); ctx.globalAlpha = 1;
    }
    const p = ease((t - 7.7) / .6); if (p > 0) { ctx.globalAlpha = p; const x = 2 * (cw + gap); box(ctx, x - 7, 54 + 2 * (h + 12) - 7, cw + 14, h + 14, null, P.rose, 18, 6); ctx.globalAlpha = 1; }
  } };
});

/* Padding: new tokens always go on the right end of the row. */
demo('padding', ({ ctx, W, H, P }) => {
  const rows = [['What', 'is', '1', '+', '1', '?'], ['Please', 'recommend', 'a', 'science', 'fiction', 'novel', '.', '…', '…']], n = 9, X = 4, s = 128, h = 62;
  const block = (y, left, t) => {
    say(ctx, left ? 'padding_side = "left"' : 'padding on the right', X, y + 24, `700 28px ${left ? P.mono : P.sans}`, left ? P.green : P.rose);
    rows.forEach((r, i) => {
      const yy = y + 44 + i * (h + 12), pad = n - r.length;
      for (let j = 0; j < n; j++) { const k = left ? j - pad : j, w = r[k]; box(ctx, X + j * s, yy, s - 8, h, w ? P.blueBg : '#f1f4f3', w ? P.blue : '#c9d6d1', 10, 2.5); say(ctx, w || 'pad', X + j * s + s / 2 - 4, yy + 40, `600 ${w && w.length > 8 ? 20 : 24}px ${P.sans}`, w ? P.blue : '#9db0a9', 'center'); }
      for (let j = 0; j < 3; j++) { const p = ease((t - 1 - j * .9) / .5); if (p <= 0) continue; ctx.globalAlpha = p; box(ctx, X + (n + j) * s + 10, yy, s - 8, h, left ? P.greenBg : (i ? P.greenBg : P.roseBg), left || i ? P.green : P.rose, 10, 3); say(ctx, `new ${j + 1}`, X + (n + j) * s + s / 2 + 6, yy + 40, `700 24px ${P.sans}`, left || i ? P.green : P.rose, 'center'); ctx.globalAlpha = 1; }
    });
  };
  return { dur: 4.2, draw(t) { ctx.clearRect(0, 0, W, H); block(0, false, t); block(250, true, t);
    const p = ease((t - 3.5) / .5); ctx.globalAlpha = p; ctx.strokeStyle = P.rose; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(6 * s, 32); ctx.lineTo(6 * s, 20); ctx.lineTo(9 * s, 20); ctx.lineTo(9 * s, 32); ctx.stroke(); say(ctx, 'the answer starts after a gap', 9.15 * s, 28, `600 26px ${P.sans}`, P.rose); ctx.globalAlpha = 1; } };
});

/* One run of the tool loop. Tool results are what the notebook's get_weather returns. */
demo('agent', ({ ctx, W, H, P }) => {
  const L = [['user', 130, P.muted], ['your code', 580, P.blue], ['model', 1110, P.green], ['tools', 1510, P.amber]], x = i => L[i][1];
  const M = [[0, 1, 'What’s the weather like in', 'Taipei and Kaohsiung right now?', P.muted], [1, 2, 'question + tool descriptions', '', P.blue], [2, 1, '<tool_call> get_weather(Taipei)', '<tool_call> get_weather(Kaohsiung)', P.green], [1, 3, 'get_weather("Taipei"), then get_weather("Kaohsiung")', '', P.blue], [3, 1, '"Cloudy, 24°C"  and  "Sunny, 30°C"', '', P.amber], [1, 2, 'everything so far + two tool results', '', P.blue], [2, 1, 'plain text, no tool call: stop', '', P.green], [1, 0, 'the answer', '', P.blue]];
  const Y = []; let y = 128; M.forEach(m => { if (m[3]) y += 30; Y.push(y); y += 64; });
  return { dur: 10.4, draw(t) {
    ctx.clearRect(0, 0, W, H);
    L.forEach(([n, X, c], i) => { ctx.strokeStyle = '#cfdcd7'; ctx.lineWidth = 3; ctx.setLineDash([8, 9]); ctx.beginPath(); ctx.moveTo(X, 62); ctx.lineTo(X, H - 6); ctx.stroke(); ctx.setLineDash([]); box(ctx, X - 100, 4, 200, 58, i === 2 ? P.greenBg : i === 1 ? P.blueBg : i === 3 ? P.amberBg : P.gray, c, 16); say(ctx, n, X, 43, `700 28px ${P.sans}`, c, 'center'); });
    M.forEach(([a, b, s1, s2, c], k) => {
      const p = ease((t - k * 1.25) / .8); if (p <= 0) return; const s = Math.sign(x(b) - x(a)), X1 = x(a) + 8 * s, X2 = x(b) - 8 * s;
      arrow(ctx, X1, Y[k], X1 + Math.max(20, Math.abs(X2 - X1) * p) * s, Y[k], c, 5); ctx.globalAlpha = p; const mono = k === 2 || k === 3 || k === 4, f = `600 ${mono ? 22 : 25}px ${mono ? P.mono : P.sans}`, mx = (X1 + X2) / 2;
      [s2 && s1, s2 || s1].forEach((s, j) => { if (!s) return; ctx.font = f; const w = ctx.measureText(s).width; ctx.fillStyle = '#fff'; ctx.fillRect(mx - w / 2 - 6, Y[k] - 12 - (1 - j) * 30 - 24, w + 12, 32); say(ctx, s, mx, Y[k] - 12 - (1 - j) * 30, f, c, 'center'); }); ctx.globalAlpha = 1;
    });
  } };
});

/* A schematic map of the six course facts; distance stands for difference in meaning. */
demo('embed', ({ ctx, W, H, P }) => {
  const D = [['three homeworks, 20% each', 270, 170], ['late: 10% per day', 470, 270], ['projects in groups of 2 to 3', 220, 370], ['TA office hours, Room 305', 640, 420], ['free T4 GPU on Colab', 160, 520], ['lectures in Room 201', 700, 540]], q = [500, 130], start = [860, 30];
  return { dur: 5, draw(t) {
    ctx.clearRect(0, 0, W, H); box(ctx, 2, 2, W - 4, H - 4, '#fbfdfc', P.line, 20);
    const p = ease((t - 1.2) / 1.1), x = start[0] + (q[0] - start[0]) * p, y = start[1] + (q[1] - start[1]) * p, near = D.map((d, i) => [Math.hypot(d[1] - q[0], d[2] - q[1]), i]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(v => v[1]);
    D.forEach(([s, X, Y], i) => { const a = ease((t - i * .12) / .4), hit = near.indexOf(i), l = hit >= 0 ? ease((t - 2.5 - hit * .6) / .6) : 0; ctx.globalAlpha = a;
      if (l > 0) { ctx.strokeStyle = P.green; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + (X - q[0]) * l, q[1] + (Y - q[1]) * l); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(X, Y, 14, 0, 7); ctx.fillStyle = l > .9 ? P.green : P.blue; ctx.fill(); say(ctx, s, i ? X : X - 50, i ? Y + 44 : Y - 30, `600 25px ${P.sans}`, l > .9 ? P.green : P.body, 'center'); ctx.globalAlpha = 1; });
    if (p > 0) { ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fillStyle = P.amber; ctx.fill(); say(ctx, 'hand in homework late?', x + 30, y - 14, `700 27px ${P.sans}`, P.amber); }
  } };
});

/* 4 bits = 16 levels. Real pseudo-random normal weights, 200 blocks of 64, each divided by its largest value. */
demo('nf4', ({ ctx, W, H, P }) => {
  const NF4 = [-1, -.6962, -.5251, -.3949, -.2844, -.1848, -.091, 0, .0796, .1609, .2461, .3379, .4407, .5626, .723, 1], UNI = NF4.map((_, i) => -1 + 2 * i / 15), r = rng(7), all = [], big = [];
  for (let b = 0; b < 200; b++) { const w = Array.from({ length: 64 }, () => gauss(r)), m = Math.max(...w.map(Math.abs)); w.forEach(v => { all.push(v / m); big.push(m); }); }
  const snap = (v, L) => L.reduce((a, l) => Math.abs(l - v) < Math.abs(a - v) ? l : a), rms = L => Math.sqrt(all.reduce((s, v, i) => s + ((snap(v, L) - v) * big[i]) ** 2, 0) / all.length), E = [rms(UNI), rms(NF4)];
  const bins = Array(60).fill(0); all.forEach(v => bins[Math.min(59, Math.floor((v + 1) * 30))]++); const top = Math.max(...bins), X = v => 640 + v * 600, one = all.slice(0, 64);
  const row = (y, L, name, c, bg, e, t) => {
    bins.forEach((b, i) => { const h = 150 * b / top; ctx.fillStyle = bg; ctx.fillRect(X(-1 + i / 30) + 1, y - h, 18, h); });
    ctx.strokeStyle = P.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(-1), y); ctx.lineTo(X(1), y); ctx.stroke(); L.forEach(l => { ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X(l), y - 158); ctx.lineTo(X(l), y + 8); ctx.stroke(); });
    const p = ease((t - 1.5) / 1.6); one.forEach((v, i) => { const g = snap(v, L); ctx.beginPath(); ctx.arc(X(v + (g - v) * p), y + 34 + (i % 4) * 9, 6.5, 0, 7); ctx.fillStyle = c; ctx.globalAlpha = .55; ctx.fill(); ctx.globalAlpha = 1; });
    say(ctx, name, 1290, y - 112, `700 32px ${P.sans}`, c); const a = ease((t - 3.2) / .5); ctx.globalAlpha = a; say(ctx, `error ${(e * 100).toFixed(1)}%`, 1290, y - 62, `800 42px ${P.sans}`, c); say(ctx, 'of a typical weight', 1290, y - 26, `500 25px ${P.sans}`, P.muted); ctx.globalAlpha = 1;
  };
  return { dur: 4, draw(t) { ctx.clearRect(0, 0, W, H); row(180, UNI, '16 even steps', P.amber, '#f7ecd2', E[0], t); row(455, NF4, 'NF4', P.green, '#d6ebe3', E[1], t); say(ctx, '−1', X(-1), 556, `600 24px ${P.sans}`, P.muted, 'center'); say(ctx, '0', X(0), 556, `600 24px ${P.sans}`, P.muted, 'center'); say(ctx, '1', X(1), 556, `600 24px ${P.sans}`, P.muted, 'center'); } };
});

/* Five image vectors and five text vectors, random at first, trained here with SigLIP's sigmoid loss. */
demo('siglip', ({ ctx, W, H, P }) => {
  const n = 5, d = 8, r = rng(4), norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), mk = () => Array.from({ length: n }, () => norm(Array.from({ length: d }, () => gauss(r))));
  let U = mk(), V = mk(); const F = [], s = 10, b = -5;
  for (let k = 0; k <= 160; k++) {
    F.push(U.map(u => V.map(v => dot(u, v)))); const gu = U.map(() => Array(d).fill(0)), gv = V.map(() => Array(d).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const z = i === j ? 1 : -1, c = -z * s / (1 + Math.exp(z * (s * F[k][i][j] + b))); for (let q = 0; q < d; q++) { gu[i][q] += c * V[j][q]; gv[j][q] += c * U[i][q]; } }
    U = U.map((u, i) => norm(u.map((x, q) => x - .006 * gu[i][q]))); V = V.map((v, j) => norm(v.map((x, q) => x - .006 * gv[j][q])));
  }
  const names = ['black cat', 'dog, grass', 'red boat', 'coffee', 'old map'], c = 104, X = 210, Y = 96;
  return { dur: 5, draw(t) {
    const k = Math.min(160, Math.floor(ease((t - .6) / 4) * 160)), M = F[k]; ctx.clearRect(0, 0, W, H); say(ctx, 'texts', X + 2.5 * c, 28, `700 26px ${P.sans}`, P.blue, 'center');
    names.forEach((s, i) => { say(ctx, 'image ' + (i + 1), X - 18, Y + i * c + 62, `600 26px ${P.sans}`, P.green, 'right'); say(ctx, 'text ' + (i + 1), X + i * c + 49, Y - 18, `600 24px ${P.sans}`, P.blue, 'center'); });
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = M[i][j], a = Math.min(1, Math.abs(v)); box(ctx, X + j * c + 3, Y + i * c + 3, c - 6, c - 6, v > 0 ? `rgba(8,125,102,${.08 + .85 * a})` : `rgba(179,54,74,${.05 + .5 * a})`, i === j ? P.green : null, 12, 4); say(ctx, v.toFixed(2).replace('-', '−'), X + j * c + 52, Y + i * c + 61, `600 25px ${P.mono}`, v > .6 ? '#fff' : P.ink, 'center'); }
    say(ctx, k < 160 ? `training step ${k}` : 'after 160 steps', X + 2.5 * c, Y + n * c + 40, `700 27px ${P.sans}`, P.ink, 'center');
  } };
});

/* The receipt becomes 16 x 12 visual tokens of 32 x 32 pixels, then joins the text tokens. */
const receipt = new Image(); receipt.src = 'img/receipt.png';
demo('patches', ({ el, ctx, W, H, P }) => {
  const cols = 16, rows = 12, s = 38, X = 3, Y = 40, tx = 800, tw = 34, per = 24, ty = 60; let last = null;
  const draw = t => {
    last = t; ctx.clearRect(0, 0, W, H); if (!receipt.complete || !receipt.naturalWidth) return; const sw = 520 / cols, sh = 400 / rows, fly = k => ease((t - 1.6 - k * .014) / .7);
    say(ctx, '512 × 384 pixels', X, 26, `600 26px ${P.sans}`, P.muted); box(ctx, X, Y, cols * s, rows * s, '#fff', P.line, 0, 3);
    for (let k = 0; k < cols * rows; k++) { const c = k % cols, r = k / cols | 0; ctx.globalAlpha = 1 - .55 * fly(k); ctx.drawImage(receipt, c * sw, r * sh, sw, sh, X + c * s, Y + r * s, s, s); } ctx.globalAlpha = 1;
    const g = ease(t / .9); ctx.strokeStyle = P.green; ctx.lineWidth = 1.5; ctx.beginPath(); for (let c = 0; c <= cols * g; c++) { ctx.moveTo(X + c * s, Y); ctx.lineTo(X + c * s, Y + rows * s); } for (let r = 0; r <= rows * g; r++) { ctx.moveTo(X, Y + r * s); ctx.lineTo(X + cols * s, Y + r * s); } ctx.stroke();
    say(ctx, '192 visual tokens', tx, 26, `700 26px ${P.sans}`, P.green);
    for (let k = 0; k < cols * rows; k++) { const p = fly(k); if (p <= 0) continue; const c = k % cols, r = k / cols | 0, x = X + c * s + (tx + (k % per) * tw - X - c * s) * p, y = Y + r * s + (ty - 20 + (k / per | 0) * tw - Y - r * s) * p, z = s + (tw - 5 - s) * p; ctx.drawImage(receipt, c * sw, r * sh, sw, sh, x, y, z, z); ctx.strokeStyle = P.green; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, z, z); }
    const q = ease((t - 5.2) / .5); ctx.globalAlpha = q; say(ctx, '+ text tokens', tx, 366, `700 26px ${P.sans}`, P.blue); let x = tx; ['What', 'is', 'the', 'total', '?'].forEach(w => { ctx.font = `600 26px ${P.sans}`; const l = ctx.measureText(w).width + 30; box(ctx, x, 380, l, 50, P.blueBg, P.blue, 10); say(ctx, w, x + l / 2, 414, `600 26px ${P.sans}`, P.blue, 'center'); x += l + 8; });
    arrow(ctx, x + 14, 405, x + 90, 405, P.muted, 5); box(ctx, x + 104, 366, 170, 78, P.violetBg, P.violet, 16, 4); say(ctx, 'LLM', x + 189, 417, `800 34px ${P.sans}`, P.violet, 'center'); ctx.globalAlpha = 1;
  };
  receipt.addEventListener('load', () => last !== null && draw(last)); return { dur: 6, draw };
});
