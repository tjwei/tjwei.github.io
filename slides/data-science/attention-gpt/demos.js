/* Demos of this deck; numbers come from data.js. See anim.js for how a demo works. */
const show = c => c === ' ' ? '␣' : c === '\n' ? '↵' : c;
const softmax = a => { const m = Math.max(...a), e = a.map(v => Math.exp(v - m)), z = e.reduce((s, v) => s + v, 0); return e.map(v => v / z); };
const mix = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };

/* A real generation: the text grows, the bars show the six most likely next characters. */
demo('typing', ({ ctx, W, H, P }) => ({
  dur: TYPING.length * .3 + .4,
  draw(t) {
    const n = Math.min(TYPING.length - 1, Math.floor(t / .3)), text = 'ROMEO:\n' + TYPING.slice(0, n).map(s => s[0]).join('');
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = P.gray; ctx.strokeStyle = P.line; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(3, 3, 960, H - 6, 22); ctx.fill(); ctx.stroke();
    ctx.font = `40px ${P.mono}`; ctx.fillStyle = P.ink; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    const lines = []; text.split('\n').forEach(l => { let r = l; while (r.length > 36) { const k = r.lastIndexOf(' ', 36); lines.push(r.slice(0, k + 1)); r = r.slice(k + 1); } lines.push(r); });
    lines.forEach((l, i) => ctx.fillText(l, 46, 84 + i * 62));
    const last = lines[lines.length - 1]; ctx.fillStyle = P.green; ctx.fillRect(50 + last.length * 24, 48 + (lines.length - 1) * 62, 20, 46);
    const [c, , top] = TYPING[n]; ctx.font = `600 28px ${P.sans}`; ctx.fillStyle = P.muted; ctx.fillText('next character?', 1030, 48);
    top.forEach(([ch, p], i) => {
      const y = 78 + i * 72, hit = ch === c; ctx.fillStyle = hit ? P.green : '#b9d3ca'; ctx.beginPath(); ctx.roundRect(1100, y, Math.max(4, 420 * p), 46, 8); ctx.fill();
      ctx.font = `700 34px ${P.mono}`; ctx.fillStyle = hit ? P.green : P.ink; ctx.fillText(show(ch), 1040, y + 35);
      ctx.font = `26px ${P.sans}`; ctx.fillStyle = P.muted; ctx.fillText((p * 100).toFixed(p < .1 ? 1 : 0) + '%', 1112 + Math.max(4, 420 * p), y + 33);
    });
  } }));

/* The trained bigram table, one row (previous character) after another. */
demo('bigram', ({ ctx, W, H, P }) => {
  const keep = [...'\n ,.:;?!\'abcdefghijklmnopqrstuvwxyz'], id = keep.map(c => CHARS.indexOf(c)), n = keep.length, s = (H - 50) / n, X = 60, Y = 44;
  return { dur: 5, draw(t) {
    const k = Math.min(n, Math.floor(t / 4.6 * n) + 1); ctx.clearRect(0, 0, W, H); ctx.font = `600 20px ${P.mono}`; ctx.textAlign = 'center';
    keep.forEach((c, j) => { ctx.fillStyle = P.muted; ctx.fillText(show(c), X + j * s + s / 2, Y - 12); });
    for (let i = 0; i < k; i++) {
      ctx.fillStyle = i === k - 1 && k < n ? P.green : P.muted; ctx.fillText(show(keep[i]), X - 22, Y + i * s + s * .75);
      for (let j = 0; j < n; j++) { ctx.fillStyle = mix('#f3f8f6', '#065a49', Math.sqrt(BIGRAM[id[i]][id[j]] / 1000)); ctx.fillRect(X + j * s + 1, Y + i * s + 1, s - 2, s - 2); }
    }
    const q = keep.indexOf('q'), u = keep.indexOf('u');
    if (k > q) { ctx.strokeStyle = P.rose; ctx.lineWidth = 5; ctx.strokeRect(X + u * s - 2, Y + q * s - 2, s + 4, s + 4); }
  } };
});

/* Causal averaging: softmax of a row of zeros and minus infinities, row by row. */
demo('average', ({ ctx, W, H, P }) => ({
  dur: 6.5,
  draw(t) {
    const T = 5, s = 104, X = 130, Y = 74, r = Math.min(T - 1, Math.floor(t / 1.25)), done = t >= 6.4;
    ctx.clearRect(0, 0, W, H); ctx.textAlign = 'center';
    ctx.font = `600 26px ${P.sans}`; ctx.fillStyle = P.muted; ctx.fillText('looks at position', X + 2.5 * s, 26); ctx.save(); ctx.translate(34, Y + 2.5 * s); ctx.rotate(-Math.PI / 2); ctx.fillText('position', 0, 0); ctx.restore();
    for (let i = 0; i < T; i++) {
      ctx.font = `700 26px ${P.mono}`; ctx.fillStyle = P.muted; ctx.fillText(i, X + i * s + s / 2, Y - 14); ctx.fillStyle = i === r && !done ? P.green : P.muted; ctx.fillText(i, X - 30, Y + i * s + 62);
      for (let j = 0; j < T; j++) {
        const on = j <= i, seen = i <= r, w = on ? 1 / (i + 1) : 0;
        ctx.fillStyle = seen && on ? mix('#eaf6f1', '#087d66', w * .8) : '#f4f7f6'; ctx.beginPath(); ctx.roundRect(X + j * s + 4, Y + i * s + 4, s - 8, s - 8, 12); ctx.fill();
        if (i === r && !done) { ctx.strokeStyle = P.green; ctx.lineWidth = 4; ctx.stroke(); }
        ctx.fillStyle = seen ? (on ? (w > .7 ? '#fff' : P.ink) : '#a9b9b4') : '#a9b9b4'; ctx.font = `600 26px ${P.mono}`; ctx.fillText(seen ? w.toFixed(2) : on ? '0' : '−∞', X + (j + .5) * s, Y + i * s + 61);
      }
    }
  } }));

/* Two heads of the small GPT reading "ROMEO: What light is this?". One query after another. */
const attend = (head, last) => ({ ctx, W, H, P }) => {
  const s = [...ATT.text], n = s.length, w = (W - 20) / n;
  return { dur: (last - 6) * .42 + 1.2, draw(t) {
    const q = Math.min(last, 7 + Math.floor(t / .42)), row = ATT[head][q], y = H - 62; ctx.clearRect(0, 0, W, H); ctx.textAlign = 'center'; ctx.lineCap = 'round';
    row.forEach((v, j) => { if (j > q || v < 2) return; const a = 10 + (j + .5) * w, b = 10 + (q + .5) * w, h = Math.min(y - 40, 34 + Math.abs(b - a) * .5);
      ctx.strokeStyle = P.green; ctx.globalAlpha = .18 + v / 130; ctx.lineWidth = 2 + v / 7; ctx.beginPath();
      if (j === q) { ctx.arc(a, y - 46, 12, 0, 7); } else { ctx.moveTo(b, y - 34); ctx.bezierCurveTo(b, y - 34 - h * 1.25, a, y - 34 - h * 1.25, a, y - 34); } ctx.stroke(); ctx.globalAlpha = 1; });
    s.forEach((c, j) => { const v = j <= q ? row[j] / 100 : 0; ctx.fillStyle = j <= q ? mix('#f3f8f6', '#7cc7b1', Math.min(1, v * 1.6)) : '#fff'; ctx.beginPath(); ctx.roundRect(10 + j * w + 2, y - 28, w - 4, 62, 8); ctx.fill();
      if (j === q) { ctx.strokeStyle = P.rose; ctx.lineWidth = 4; ctx.stroke(); }
      ctx.font = `600 32px ${P.mono}`; ctx.fillStyle = j <= q ? P.ink : '#b4c4bf'; ctx.fillText(show(c), 10 + (j + .5) * w, y + 14); });
  } };
};
demo('head-a', attend('a', 22)); demo('head-b', attend('b', 25));   // last position to visit

/* Softmax of the same logits while the temperature moves from 0.3 to 1.5; at the end three temperatures side by side. */
demo('temperature', ({ ctx, W, H, P }) => {
  const pick = LOGITS.slice(0, 6), probs = T => { const p = softmax(LOGITS_ALL.map(v => v / T)); return pick.map(([c]) => p[CHARS.indexOf(c)]); };
  const base = H - 70, top = 60, g = (W - 90) / 6, bar = (x, w, p, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, base - (base - top) * p, w, Math.max(2, (base - top) * p), [8, 8, 0, 0]); ctx.fill(); };
  const axis = () => { ctx.clearRect(0, 0, W, H); ctx.font = `24px ${P.sans}`; ctx.textAlign = 'right'; ctx.lineWidth = 2; [0, .25, .5, .75, 1].forEach(v => { const y = base - (base - top) * v; ctx.strokeStyle = P.line; ctx.beginPath(); ctx.moveTo(80, y); ctx.lineTo(W, y); ctx.stroke(); ctx.fillStyle = P.muted; ctx.fillText(v * 100 + '%', 68, y + 8); });
    ctx.textAlign = 'center'; pick.forEach(([c], i) => { ctx.font = `700 34px ${P.mono}`; ctx.fillStyle = P.ink; ctx.fillText('h' + c, 90 + (i + .5) * g, H - 24); }); };
  return { dur: 8, draw(t) {
    if (t >= 8) return this.three();
    const T = t < 4 ? 1 - .7 * Math.sin(t / 4 * Math.PI) : 1 + .5 * Math.sin((t - 4) / 4 * Math.PI); axis();
    probs(T).forEach((p, i) => { bar(90 + i * g + g * .2, g * .6, p, P.green); ctx.font = `600 26px ${P.sans}`; ctx.fillStyle = P.muted; ctx.fillText((p * 100).toFixed(0) + '%', 90 + (i + .5) * g, base - (base - top) * p - 12); });
    ctx.font = `750 44px ${P.sans}`; ctx.fillStyle = P.green; ctx.textAlign = 'right'; ctx.fillText('temperature ' + T.toFixed(2), W - 10, 46);
  }, three() {
    axis(); [[.3, P.blue], [1, P.green], [1.5, '#e09a2b']].forEach(([T, col], k) => { probs(T).forEach((p, i) => bar(90 + i * g + g * (.14 + k * .25), g * .22, p, col));
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(W - 250, 72 + k * 48, 30, 30, 6); ctx.fill(); ctx.font = `650 30px ${P.sans}`; ctx.fillStyle = P.ink; ctx.textAlign = 'left'; ctx.fillText('T = ' + T.toFixed(1), W - 206, 98 + k * 48); });
  } };
});
