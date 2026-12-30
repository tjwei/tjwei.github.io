/* Demos of this deck, drawn on <canvas data-demo="...">. See anim.js for how demo() works. */

/* ---------- small drawing helpers ---------- */
const tools = (ctx, P) => {
  const box = (x, y, w, h, fill, stroke, r = 14, lw = 3, dash) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.setLineDash(dash ? [12, 9] : []); ctx.stroke(); ctx.setLineDash([]); } };
  const text = (s, x, y, { size = 26, color = P.ink, align = 'left', weight = 500, font = P.sans } = {}) => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
  const arrow = (x1, y1, x2, y2, color = P.muted, lw = 4, dash) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 14; ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash ? [12, 9] : []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - h * Math.cos(a), y2 - h * Math.sin(a)); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x2, y2); for (const s of [-.45, .45]) ctx.lineTo(x2 - h * 1.25 * Math.cos(a + s), y2 - h * 1.25 * Math.sin(a + s)); ctx.fill(); };
  const words = (x, y, alpha = 1) => { ctx.globalAlpha = alpha; ['"polars"', '"uv"', '"ruff"'].forEach((w, i) => { box(x, y + i * 62, 190, 52, P.amberBg, P.amber, 10); text(w, x + 95, y + 27 + i * 62, { size: 27, font: P.mono, weight: 700, align: 'center', color: P.amber }); }); ctx.globalAlpha = 1; };
  return { box, text, arrow, words };
};
const ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

/* ---------- the Collatz walk from 27, on a log scale ---------- */
demo('collatz', ({ ctx, W, H, P }) => {
  const { text } = tools(ctx, P), walk = [27];
  for (let n = 27; n !== 1;) walk.push(n = n % 2 ? 3 * n + 1 : n / 2);
  const N = walk.length - 1, L = 110, R = 1290, top = 40, bot = 490;
  const X = i => L + (R - L) * i / N, Y = v => bot - (bot - top) * Math.log(v) / Math.log(12000), peak = walk.indexOf(Math.max(...walk));
  return { dur: 9, draw(t) {
    ctx.clearRect(0, 0, W, H); const k = Math.min(N, Math.floor(ease(t / 9) * (N + 1)));
    for (const v of [1, 10, 100, 1000, 10000]) { ctx.fillStyle = P.line; ctx.fillRect(L, Y(v) - 1, R - L, 2); text(v.toLocaleString('en'), L - 14, Y(v), { size: 24, align: 'right', color: P.muted }); }
    for (const s of [0, 20, 40, 60, 80, 100]) text(s, X(s), bot + 30, { size: 24, align: 'center', color: P.muted }); text('steps', (L + R) / 2, bot + 58, { size: 24, align: 'center', color: P.muted });
    ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.strokeStyle = P.green; ctx.beginPath(); for (let i = 0; i <= k; i++) ctx[i ? 'lineTo' : 'moveTo'](X(i), Y(walk[i])); ctx.stroke();
    for (let i = 0; i <= k; i++) { ctx.fillStyle = walk[i] % 2 ? P.amber : P.green; ctx.beginPath(); ctx.arc(X(i), Y(walk[i]), i === k ? 12 : 5, 0, 7); ctx.fill(); }
    if (k >= peak) text(`peak ${walk[peak].toLocaleString('en')}`, X(peak) + 18, Y(walk[peak]) - 14, { size: 27, weight: 700 });
    text('n', 1350, 70, { size: 34, font: P.mono, weight: 700 }); text(walk[k].toLocaleString('en'), 1350, 128, { size: 66, weight: 780, color: walk[k] % 2 ? P.amber : P.green });
    text(k === N ? 'done' : walk[k] % 2 ? 'odd: 3n + 1' : 'even: n / 2', 1350, 186, { size: 30, color: P.muted, weight: 600 });
    text('steps', 1350, 300, { size: 34, font: P.mono, weight: 700 }); text(k, 1350, 370, { size: 90, weight: 780 });
    ctx.fillStyle = P.amber; ctx.beginPath(); ctx.arc(1360, 456, 8, 0, 7); ctx.fill(); text('odd', 1380, 457, { size: 26 }); ctx.fillStyle = P.green; ctx.beginPath(); ctx.arc(1460, 456, 8, 0, 7); ctx.fill(); text('even', 1480, 457, { size: 26 });
  } };
});

/* ---------- ownership: a call moves the vector, and dropping the owner frees it ---------- */
demo('move', ({ ctx, W, H, P }) => {
  const { box, text, arrow, words } = tools(ctx, P);
  return { dur: 7.5, draw(t) {
    ctx.clearRect(0, 0, W, H);
    const go = ease((t - 1.4) / 1.4), drop = ease((t - 4) / 1), after = t > 5.4;
    box(2, 2, 598, 516, '#fff', P.green, 24, 4); text('main', 34, 46, { size: 34, font: P.mono, weight: 700, color: P.green });
    ctx.globalAlpha = 1 - .6 * drop; box(830, 2, 600, 398, '#fff', P.blue, 24, 4, drop > .5); text('total_length', 864, 46, { size: 34, font: P.mono, weight: 700, color: P.blue }); ctx.globalAlpha = 1;
    text('words', 110, 150, { size: 32, font: P.mono, weight: 700, color: go > 0 ? P.muted : P.ink }); text('words', 940, 150, { size: 32, font: P.mono, weight: 700, color: P.muted });
    box(300, 96, 226, 206, null, P.line, 16, 3, true); if (drop < 1) box(1130, 96, 226, 206, null, P.line, 16, 3, true);
    const x = 318 + (1148 - 318) * go; if (drop < 1) words(x, 106 + 90 * drop - 40 * Math.sin(Math.PI * go), 1 - drop);
    if (go === 0) arrow(222, 150, 292, 150, P.green); if (go === 1 && drop === 0) arrow(1050, 150, 1122, 150, P.blue);
    if (go > .6) text('moved', 413, 200, { size: 32, align: 'center', weight: 700, color: P.rose });
    if (go > .3) { arrow(612, 350, 818, 350, P.muted); text('the vector', 715, 316, { size: 26, align: 'center', color: P.muted }); }
    if (drop > .6) { text('memory freed', 1243, 200, { size: 32, align: 'center', weight: 700, color: P.muted }); }
    if (drop > .5) { arrow(818, 440, 612, 440, P.blue); text('only n = 12 comes back', 838, 440, { size: 28, color: P.blue, weight: 650 }); }
    if (after) { text('println!("{n} {:?}", words)', 34, 440, { size: 27, font: P.mono }); ctx.strokeStyle = P.rose; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 20; i++) ctx[i ? 'lineTo' : 'moveTo'](374 + i * 4.4, 466 + (i % 2 ? 7 : 0)); ctx.stroke(); }
    text('owner:', 1470, 180, { size: 28, color: P.muted }); text(t < 2.8 ? 'main' : drop < .5 ? 'total_length' : 'nobody', 1470, 222, { size: 29, weight: 700, font: P.mono, color: t < 2.8 ? P.green : drop < .5 ? P.blue : P.rose });
  } };
});

/* ---------- borrowing: the function looks through a reference ---------- */
demo('borrow', ({ ctx, W, H, P }) => {
  const { box, text, arrow, words } = tools(ctx, P), lens = [6, 2, 4];
  return { dur: 5.5, draw(t) {
    ctx.clearRect(0, 0, W, H); const on = t > .8, k = Math.max(0, Math.min(3, Math.floor((t - 1.2) / .8))), done = t > 4.4;
    box(2, 2, 348, 458, '#fff', P.green, 24, 4); text('main', 30, 44, { size: 32, font: P.mono, weight: 700, color: P.green }); text('words', 175, 104, { size: 30, font: P.mono, weight: 700, align: 'center' });
    words(80, 140); text('still the owner', 175, 390, { size: 28, align: 'center', weight: 650, color: P.green });
    ctx.globalAlpha = on ? 1 : .3; box(480, 2, 318, 458, '#fff', P.blue, 24, 4); text('total_length', 506, 44, { size: 30, font: P.mono, weight: 700, color: P.blue }); text('&words', 640, 104, { size: 30, font: P.mono, weight: 700, align: 'center', color: P.blue });
    ctx.globalAlpha = 1;
    if (on && !done) { const y = 166 + Math.min(2, k) * 62; arrow(474, y, 282, y, P.blue, 5, true); }
    lens.slice(0, k).forEach((n, i) => text(`+ ${n}`, 640, 167 + i * 62, { size: 34, align: 'center', font: P.mono, weight: 700 }));
    if (k === 3) text('= 12', 640, 372, { size: 44, align: 'center', font: P.mono, weight: 780, color: P.blue });
    text(done ? 'Reference returned. words is still here.' : on ? 'Reading through a reference' : 'main owns the vector', W / 2, 516, { size: 30, align: 'center', weight: 650, color: done ? P.green : P.muted });
  } };
});

/* ---------- the borrow rule: many readers or one writer ---------- */
demo('readers', ({ ctx, W, H, P }) => {
  const { box, text, arrow } = tools(ctx, P);
  const panels = [
    { title: 'Many readers', ok: true, who: ['&h', '&h', '&h'], write: [0, 0, 0] },
    { title: 'One writer', ok: true, who: ['&mut h'], write: [1] },
    { title: 'Two writers', ok: false, who: ['&mut h', '&mut h'], write: [1, 1] }];
  const w = 520, gap = 65;
  return { dur: 6, draw(t) {
    ctx.clearRect(0, 0, W, H);
    panels.forEach((p, i) => {
      const x = i * (w + gap) + (i - 1) * -2, s = t - i * 1.7, col = p.ok ? P.green : P.rose; ctx.globalAlpha = ease(s / .5);
      box(x, 2, w, 556, '#fff', col, 26, 4); text(p.title, x + w / 2, 50, { size: 36, align: 'center', weight: 750, color: col });
      [1, 1, 0, 2].forEach((v, j) => { box(x + 80 + j * 92, 100, 84, 84, P.amberBg, P.amber, 10); text(v, x + 122 + j * 92, 143, { size: 36, align: 'center', weight: 700, font: P.mono, color: P.amber }); }); text('h', x + 48, 143, { size: 34, font: P.mono, weight: 700, align: 'center' });
      const n = p.who.length; p.who.forEach((label, j) => {
        const cx = x + w * (j + 1) / (n + 1), on = s > .5 + j * .25; if (!on) return; const c = p.write[j] ? P.violet : P.blue;
        p.write[j] ? arrow(cx, 300, cx, 196, c, 5) : arrow(cx, 196, cx, 300, c, 5);
        const bw = p.write[j] ? 148 : 104; box(cx - bw / 2, 310, bw, 72, p.write[j] ? P.violetBg : P.blueBg, c, 16); text(label, cx, 347, { size: 29, align: 'center', font: P.mono, weight: 700, color: c });
      });
      if (s > 1.2) { text(p.ok ? 'compiles' : 'does not compile', x + w / 2, 500, { size: 36, align: 'center', weight: 750, color: col });
        ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); const cx = x + w / 2; if (p.ok) { ctx.moveTo(cx - 24, 432); ctx.lineTo(cx - 6, 452); ctx.lineTo(cx + 26, 412); } else { ctx.moveTo(cx - 20, 414); ctx.lineTo(cx + 20, 452); ctx.moveTo(cx + 20, 414); ctx.lineTo(cx - 20, 452); } ctx.stroke(); ctx.lineCap = 'butt'; }
      ctx.globalAlpha = 1;
    });
  } };
});

/* ---------- lib.rs -> wheel -> import ---------- */
demo('pipeline', ({ ctx, W, H, P }) => {
  const { box, text, arrow } = tools(ctx, P);
  const files = [['src/lib.rs', P.amber, P.amberBg], ['Cargo.toml', P.amber, P.amberBg], ['pyproject.toml', P.blue, P.blueBg]];
  const stops = [[410, 'maturin build', '--release', P.violet, P.violetBg, 300], [835, 'fastcollatz-*.whl', 'a normal wheel', P.green, P.greenBg, 330], [1290, 'import fastcollatz', 'like any package', P.blue, P.blueBg, 398]];
  return { dur: 5.6, draw(t) {
    ctx.clearRect(0, 0, W, H);
    files.forEach(([f, c, bg], i) => { const u = ease((t - 1 - i * .15) / .9); box(2, 40 + i * 130, 288, 90, bg, c); text(f, 145, 86 + i * 130, { size: 29, align: 'center', font: P.mono, weight: 700, color: c });
      if (u > 0) { const y = 85 + i * 130; ctx.globalAlpha = 1; arrow(298, y, 298 + 104 * u, y + (215 - y) * .55 * u, c); } });
    stops.forEach(([x, a, b, c, bg, w], i) => { const s = t - [1.6, 3, 4.4][i], u = ease(s / .5); if (u <= 0) return; ctx.globalAlpha = u; box(x, 130, w, 170, bg, c, 22, 4); text(a, x + w / 2, 196, { size: i ? 29 : 31, align: 'center', font: P.mono, weight: 700, color: c }); text(b, x + w / 2, 246, { size: 28, align: 'center', color: P.body, font: i ? P.sans : P.mono });
      if (i) { const px = stops[i - 1][0] + stops[i - 1][5]; arrow(px + 8, 215, x - 8, 215, P.muted, 5); if (i === 2) text('pip install', (px + x) / 2, 340, { size: 29, align: 'center', font: P.mono, weight: 700 }); } ctx.globalAlpha = 1; });
    if (t > 2.1) { const go = Math.min(1, (t - 2.1) / .9) * 3; ctx.lineWidth = 5; for (const [cx, cy, r, d] of [[525, 370, 34, 1], [583, 392, 26, -1]]) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(go * d); ctx.fillStyle = ctx.strokeStyle = P.violet; for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -r - 8, 10, 12); } ctx.beginPath(); ctx.arc(0, 0, r - 4, 0, 7); ctx.fillStyle = P.violetBg; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.stroke(); ctx.restore(); } }
  } };
});
