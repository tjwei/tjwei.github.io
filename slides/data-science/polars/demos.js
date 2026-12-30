/* Demos of this deck, drawn on <canvas data-demo="...">. See anim.js for how demo() works. */

/* ---------- small drawing helpers ---------- */
const tools = (ctx, P) => {
  const box = (x, y, w, h, fill, stroke, r = 12, lw = 3, dash) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.setLineDash(dash ? [12, 9] : []); ctx.stroke(); ctx.setLineDash([]); } };
  const text = (s, x, y, { size = 26, color = P.ink, align = 'left', weight = 500, font = P.sans } = {}) => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
  const arrow = (x1, y1, x2, y2, color = P.muted, lw = 4) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 14; ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - h * Math.cos(a), y2 - h * Math.sin(a)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x2, y2); for (const s of [-.45, .45]) ctx.lineTo(x2 - h * 1.25 * Math.cos(a + s), y2 - h * 1.25 * Math.sin(a + s)); ctx.fill(); };
  // one table row: cells = [text, x offset, width, align, color?]
  const row = (x, y, w, h, cells, fill, stroke, size = 25) => { box(x, y, w, h, fill, stroke, 8, 2.5); cells.forEach(([s, dx, align = 'left', color = P.ink, weight = 600]) => text(s, x + dx, y + h / 2 + 1, { size, align, color, weight, font: P.mono })); };
  return { box, text, arrow, row };
};
const ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const mix = (a, b, u) => a + (b - a) * u;

/* the first ten plays of the log: song_id, device, seconds */
const LOG = [[9463, 'android', 214], [0, 'web', 78], [19948, 'ios', 125], [1, 'ios', 31], [14, 'ios', 72], [154, 'ios', 15], [5, 'ios', 20], [106, 'android', 287], [1, 'ios', 319], [3, 'android', 27]];
const DEVICES = ['android', 'ios', 'web'];
const tint = P => ({ android: [P.green, P.greenBg], ios: [P.blue, P.blueBg], web: [P.amber, P.amberBg] });

/* ---------- one expression in four contexts ---------- */
demo('contexts', ({ ctx, W, H, P }) => {
  const { text, row, arrow } = tools(ctx, P), hue = tint(P), rh = 44, gap = 5, y0 = 108, Y = i => y0 + i * (rh + gap);
  const skip = LOG.map(r => r[2] < 30), tf = i => [String(skip[i]), skip[i] ? P.rose : P.muted];
  const cols = [410, 660, 1060, 1380];   // where each panel starts
  return { dur: 7, draw(t) {
    ctx.clearRect(0, 0, W, H);
    text('plays', 0, 24, { size: 30, weight: 750 }); text('device', 16, 78, { size: 23, color: P.muted }); text('seconds', 304, 78, { size: 23, color: P.muted, align: 'right' });
    LOG.forEach((r, i) => row(0, Y(i), 320, rh, [[r[1], 16, 'left', hue[r[1]][0]], [r[2], 304, 'right']], '#fff', P.line));
    const panel = (k, title, sub, w, f) => { const u = ease((t - .5 - k * 1.5) / .6); if (!u) return; ctx.save(); ctx.globalAlpha = u; ctx.translate((1 - u) * -50, 0); text(title, cols[k], 24, { size: 28, weight: 750, font: P.mono, color: [P.violet, P.blue, P.rose, P.green][k] }); text(sub, cols[k], 78, { size: 23, color: P.muted }); f(cols[k], w, t - .5 - k * 1.5); ctx.restore(); };
    panel(0, 'select', 'one new column', 160, (x, w) => LOG.forEach((r, i) => row(x, Y(i), w, rh, [[tf(i)[0], w / 2, 'center', tf(i)[1]]], P.violetBg, P.violet)));
    panel(1, 'with_columns', 'old columns + new', 350, (x, w) => LOG.forEach((r, i) => { row(x, Y(i), 222, rh, [[r[1], 14, 'left', hue[r[1]][0]], [r[2], 208, 'right']], '#fff', P.line); row(x + 228, Y(i), 122, rh, [[tf(i)[0], 61, 'center', tf(i)[1]]], P.blueBg, P.blue); }));
    panel(2, 'filter', 'rows where it is true', 260, (x, w, s) => { let n = 0; LOG.forEach((r, i) => { if (skip[i]) row(x, mix(Y(i), Y(n++), ease((s - .5) / .7)), w, rh, [[r[1], 14, 'left', hue[r[1]][0]], [r[2], w - 14, 'right']], P.roseBg, P.rose); }); });
    panel(3, 'group_by.agg', 'the mean per device', 308, (x, w) => DEVICES.forEach((d, k) => { const g = LOG.map((r, i) => r[1] === d ? +skip[i] : null).filter(v => v !== null); row(x, Y(k), w, rh, [[d, 14, 'left', hue[d][0]], [(g.reduce((a, b) => a + b) / g.length).toFixed(3), w - 14, 'right']], hue[d][1], hue[d][0]); }));
    if (t > 5.4) { text('10 rows', cols[0] + 80, 616, { size: 26, align: 'center', color: P.violet, weight: 700 }); text('10 rows', cols[1] + 175, 616, { size: 26, align: 'center', color: P.blue, weight: 700 }); text('3 rows', cols[2] + 130, 616, { size: 26, align: 'center', color: P.rose, weight: 700 }); text('3 groups', cols[3] + 154, 616, { size: 26, align: 'center', color: P.green, weight: 700 }); }
  } };
});

/* ---------- group_by: split, then one summary row per group ---------- */
demo('groups', ({ ctx, W, H, P }) => {
  const { text, row, arrow } = tools(ctx, P), hue = tint(P), rh = 46, gap = 6;
  const start = i => 62 + i * (rh + gap), order = DEVICES.flatMap(d => LOG.map((r, i) => i).filter(i => LOG[i][1] === d));
  const slot = []; let y = 20; DEVICES.forEach(d => { order.filter(i => LOG[i][1] === d).forEach(i => { slot[i] = y; y += rh + 4; }); y += 32; });
  const mid = d => { const s = LOG.map((r, i) => i).filter(i => LOG[i][1] === d).map(i => slot[i]); return (s[0] + s.at(-1) + rh) / 2; };
  return { dur: 6.5, draw(t) {
    ctx.clearRect(0, 0, W, H); text('plays', 0, 26, { size: 30, weight: 750 });
    LOG.forEach((r, i) => { row(0, start(i), 340, rh, [[r[1], 18, 'left', hue[r[1]][0]], [r[2], 322, 'right']], hue[r[1]][1], hue[r[1]][0]); });
    LOG.forEach((r, i) => { const u = ease((t - .6 - order.indexOf(i) * .22) / .8); if (u > 0) row(mix(0, 560, u), mix(start(i), slot[i], u), 340, rh, [[r[1], 18, 'left', hue[r[1]][0]], [r[2], 322, 'right']], hue[r[1]][1], hue[r[1]][0]); });
    if (t > 3.6) { text('len', 1430, 26, { size: 27, align: 'right', color: P.muted, font: P.mono }); text('mean', 1672, 26, { size: 27, align: 'right', color: P.muted, font: P.mono }); }
    DEVICES.forEach((d, k) => { const u = ease((t - 3.8 - k * .7) / .6); if (!u) return; const g = LOG.filter(r => r[1] === d).map(r => r[2]), m = mid(d) + (k === 0 ? 20 : 0); ctx.globalAlpha = u; arrow(920, mid(d), 1090, m, hue[d][0], 5);
      row(1105, m - 36, 585, 72, [[d, 24, 'left', hue[d][0], 750], [g.length, 325, 'right'], [(g.reduce((a, b) => a + b) / g.length).toFixed(1), 565, 'right', P.ink, 750]], hue[d][1], hue[d][0], 32); ctx.globalAlpha = 1; });
    text('split', 450, 600, { size: 30, align: 'center', weight: 700, color: P.muted }); if (t > 3.6) text('summarize', 1010, 600, { size: 30, align: 'center', weight: 700, color: P.muted });
  } };
});

/* ---------- plays per hour, from the 5 million rows of the log ---------- */
demo('hours', ({ ctx, W, H, P }) => {
  const { text } = tools(ctx, P), n = [276384, 248940, 221974, 195368, 168444, 140393, 113260, 87077, 59170, 59318, 86747, 113383, 140508, 167793, 194451, 221176, 249407, 275378, 302552, 330185, 357936, 357477, 330293, 302386];
  const L = 130, bot = 490, step = (W - L) / 24, Y = v => bot - v / 380000 * 440;
  return { dur: 3.4, draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (const v of [0, 100000, 200000, 300000]) { ctx.fillStyle = P.line; ctx.fillRect(L, Y(v) - 1, W - L, 2); text(v.toLocaleString('en'), L - 14, Y(v), { size: 24, align: 'right', color: P.muted }); }
    n.forEach((v, h) => { const u = ease((t - h * .09) / .9), top = v >= 357000, low = v < 60000; ctx.fillStyle = top ? P.amber : low ? P.blue : P.green; ctx.beginPath(); ctx.roundRect(L + h * step + 6, mix(bot, Y(v), u), step - 12, (bot - Y(v)) * u, [7, 7, 0, 0]); ctx.fill(); text(h, L + h * step + step / 2, bot + 26, { size: 25, align: 'center', color: top ? P.amber : low ? P.blue : P.muted, weight: top || low ? 750 : 500 }); });
    text('hour of day', (L + W) / 2, bot + 58, { size: 24, align: 'center', color: P.muted });
    if (t > 2.9) { text('busiest: 20:00 to 22:00', L + 21 * step, 22, { size: 29, align: 'center', weight: 700, color: P.amber }); text('quietest: 8:00 to 10:00', L + 9 * step, Y(59318) - 128, { size: 29, align: 'center', weight: 700, color: P.blue }); }
  } };
});

/* ---------- join: every play finds its song ---------- */
demo('join', ({ ctx, W, H, P }) => {
  const { text, row } = tools(ctx, P), songs = [[0, 'rock', 276], [1, 'jazz', 319], [14, 'rock', 193], [9463, 'classical', 214], [19948, 'jazz', 125]];
  const plays = LOG.slice(0, 5).concat([LOG[8]]), rh = 60, y0 = 92, Y = i => y0 + i * 76, YS = i => y0 + 30 + i * 80, T = 1.1;
  return { dur: plays.length * T + .6, draw(t) {
    ctx.clearRect(0, 0, W, H); const k = Math.min(plays.length, Math.floor(t / T)), u = t / T - k;
    text('plays', 0, 24, { size: 30, weight: 750, color: P.green }); text('songs', 520, 24, { size: 30, weight: 750, color: P.blue }); text('joined', 1040, 24, { size: 30, weight: 750, color: P.amber });
    const heads = (y, l) => l.forEach(([s, x, a]) => text(s, x, y, { size: 22, color: P.muted, align: a })); heads(68, [['song_id', 145, 'right'], ['seconds', 304, 'right'], ['song_id', 665, 'right'], ['genre', 700], ['song_id', 1185, 'right'], ['seconds', 1345, 'right'], ['genre', 1385], ['length', 1672, 'right']]);
    const hit = r => songs.findIndex(s => s[0] === r[0]);
    songs.forEach((s, i) => { const on = k < plays.length && hit(plays[k]) === i && u > .35; row(520, YS(i), 420, rh, [[s[0], 145, 'right', P.blue, 750], [s[1], 180], [s[2], 402, 'right', P.muted]], on ? P.blueBg : '#fff', on ? P.blue : P.line, 28); });
    plays.forEach((r, i) => { const now = i === k; row(0, Y(i), 322, rh, [[r[0], 145, 'right', P.green, 750], [r[2], 304, 'right']], now ? P.greenBg : '#fff', now ? P.green : P.line, 28);
      const s = songs[hit(r)], sy = YS(hit(r)) + rh / 2;
      if (i <= k) { const e = i < k ? 1 : ease(u / .4); ctx.strokeStyle = now ? P.green : P.line; ctx.lineWidth = now ? 5 : 3; ctx.beginPath(); ctx.moveTo(328, Y(i) + rh / 2); ctx.lineTo(mix(328, 514, e), mix(Y(i) + rh / 2, sy, e)); ctx.stroke(); }
      if (i < k || (now && u > .55)) { ctx.globalAlpha = i < k ? 1 : ease((u - .55) / .4); row(1040, Y(i), 650, rh, [[r[0], 145, 'right', P.amber, 750], [r[2], 305, 'right'], [s[1], 345], [s[2], 632, 'right', P.muted]], P.amberBg, P.amber, 28); ctx.globalAlpha = 1; } });
  } };
});

/* ---------- over(): the group's total goes back to every row ---------- */
demo('over', ({ ctx, W, H, P }) => {
  const { text, row, arrow } = tools(ctx, P), hue = tint(P), rh = 44, Y = i => 92 + i * 51;
  const total = Object.fromEntries(DEVICES.map(d => [d, LOG.filter(r => r[1] === d).reduce((a, r) => a + r[2], 0)])), gy = { android: 150, ios: 300, web: 450 };
  return { dur: 7, draw(t) {
    ctx.clearRect(0, 0, W, H);
    text('plays: 10 rows', 0, 24, { size: 30, weight: 750 }); text('device', 16, 70, { size: 22, color: P.muted }); text('seconds', 304, 70, { size: 22, color: P.muted, align: 'right' });
    LOG.forEach((r, i) => row(0, Y(i), 320, rh, [[r[1], 16, 'left', hue[r[1]][0]], [r[2], 304, 'right']], hue[r[1]][1], hue[r[1]][0]));
    const a = ease((t - .6) / 1.2), b = ease((t - 2.8) / 1.2);
    LOG.forEach((r, i) => { ctx.globalAlpha = .55; ctx.strokeStyle = hue[r[1]][0]; ctx.lineWidth = 3; if (a) { ctx.beginPath(); ctx.moveTo(326, Y(i) + rh / 2); ctx.lineTo(mix(326, 574, a), mix(Y(i) + rh / 2, gy[r[1]] + 36, a)); ctx.stroke(); } if (b) { ctx.beginPath(); ctx.moveTo(866, gy[r[1]] + 36); ctx.lineTo(mix(866, 1104, b), mix(gy[r[1]] + 36, Y(i) + rh / 2, b)); ctx.stroke(); } ctx.globalAlpha = 1; });
    if (t > 1.6) { ctx.globalAlpha = ease((t - 1.6) / .5); text('group_by: 3 rows', 580, 24, { size: 30, weight: 750 }); text('sum of seconds per device', 580, 70, { size: 22, color: P.muted }); DEVICES.forEach(d => row(580, gy[d], 280, 72, [[d, 18, 'left', hue[d][0], 750], [total[d], 262, 'right', P.ink, 750]], hue[d][1], hue[d][0], 30)); ctx.globalAlpha = 1; }
    if (b === 1) { text('over: still 10 rows', 1110, 24, { size: 30, weight: 750 }); text('seconds', 1330, 70, { size: 22, color: P.muted, align: 'right' }); text('sum.over', 1510, 70, { size: 22, color: P.muted, font: P.mono, align: 'right' }); text('share', 1674, 70, { size: 22, color: P.muted, align: 'right' }); }
    LOG.forEach((r, i) => { const u = ease((t - 4 - i * .12) / .4); if (!u) return; ctx.globalAlpha = u; row(1110, Y(i), 580, rh, [[r[1], 16, 'left', hue[r[1]][0]], [r[2], 220, 'right'], [total[r[1]], 400, 'right', hue[r[1]][0], 750], [(r[2] / total[r[1]]).toFixed(3), 564, 'right', P.ink, 750]], hue[r[1]][1], hue[r[1]][0]); ctx.globalAlpha = 1; });
  } };
});

/* ---------- query plan, before and after optimization (row counts from the real log) ---------- */
demo('pushdown', ({ ctx, W, H, P }) => {
  const { box, text, arrow } = tools(ctx, P), M = v => (v / 1e6).toFixed(2) + ' M';
  const node = (x, y, w, s, c, bg) => { box(x, y, w, 66, bg, c); text(s, x + w / 2, y + 34, { size: 27, align: 'center', weight: 700, font: P.mono, color: c }); };
  // the scanned table as columns; unread columns stay white, dropped rows pale
  const scan = (x, y, names, used, keep) => names.forEach((n, i) => { const on = used.includes(n), w = 92; box(x + i * w, y, w - 6, 92, on ? P.greenBg : '#fff', on ? P.green : P.line, 6, 2.5); if (on) { ctx.fillStyle = P.green; ctx.globalAlpha = .55; ctx.fillRect(x + i * w + 5, y + 5, w - 16, 82 * keep); ctx.globalAlpha = 1; } text(n, x + i * w + 43, y + 112, { size: 20, align: 'center', color: on ? P.green : P.muted, weight: on ? 700 : 500 }); });
  const cols = ['user_id', 'song_id', 'ts', 'device', 'seconds'];
  const plan = (x, title, color, opt) => {
    text(title, x, 24, { size: 32, weight: 750, color });
    const cx = x + 230; node(cx - 140, 62, 280, 'group_by, sort', P.blue, P.blueBg);
    if (opt) { scan(x, 390, cols, ['song_id', 'device', 'seconds'], .15); node(cx - 140, 218, 280, 'join', P.violet, P.violetBg); arrow(cx, 382, cx, 290, P.green, 5); text(M(749834) + ' rows', cx + 24, 336, { size: 26, weight: 700, color: P.green }); arrow(cx, 212, cx, 134, P.green, 5); text(M(749834) + ' rows', cx + 24, 174, { size: 26, weight: 700, color: P.green });
      box(x, 540, 454, 62, P.amberBg, P.amber); text('device == "web" in the scan', cx - 3, 572, { size: 25, align: 'center', weight: 700, color: P.amber }); }
    else { scan(x, 390, cols, cols, 1); node(cx - 140, 166, 280, 'filter: web', P.amber, P.amberBg); node(cx - 140, 282, 280, 'join', P.violet, P.violetBg); arrow(cx, 382, cx, 352, P.rose, 5); arrow(cx, 278, cx, 236, P.rose, 5); arrow(cx, 162, cx, 132, P.green, 5); text('5.00 M rows', cx + 160, 256, { size: 26, weight: 700, color: P.rose }); text('5.00 M rows', cx + 160, 366, { size: 26, weight: 700, color: P.rose }); text(M(749834) + ' rows', cx + 160, 148, { size: 26, weight: 700, color: P.green }); text('reads every row, 5 of 5 columns', cx - 3, 572, { size: 26, align: 'center', weight: 650, color: P.rose }); }
    // the small table on the other side of the join
    const jy = opt ? 251 : 315; box(cx + 262, opt ? 390 : 390, 190, 92, P.blueBg, P.blue, 10); text('songs', cx + 357, 422, { size: 27, align: 'center', weight: 700, font: P.mono, color: P.blue }); text(opt ? '2 of 4 columns' : '4 of 4 columns', cx + 357, 456, { size: 22, align: 'center', color: P.blue });
    ctx.strokeStyle = P.blue; ctx.lineWidth = 4; ctx.beginPath(); if (opt) { ctx.moveTo(cx + 357, 384); ctx.lineTo(cx + 357, jy); } else { ctx.moveTo(cx + 420, 384); ctx.lineTo(cx + 420, jy); } ctx.lineTo(cx + 160, jy); ctx.stroke(); arrow(cx + 176, jy, cx + 146, jy, P.blue, 4);
  };
  return { dur: 4, draw(t) {
    ctx.clearRect(0, 0, W, H); plan(0, 'As you wrote it', P.muted, false);
    const u = ease((t - 1.6) / .8); if (!u) return; ctx.save(); ctx.globalAlpha = u; ctx.beginPath(); ctx.rect(860, 0, W, H); ctx.clip(); ctx.translate((1 - u) * 60, 0); plan(960, 'After optimization', P.green, true); ctx.restore(); if (u) arrow(778, 40, 910, 40, P.green, 7);
  } };
});

/* ---------- streaming engine: batches in, running totals out (schematic) ---------- */
demo('stream', ({ ctx, W, H, P }) => {
  const { box, text } = tools(ctx, P), N = 8, T = .85, genres = ['classical', 'electronic', 'hip-hop', 'jazz', 'pop', 'rock'], weight = [178787, 788207, 946710, 559935, 1370786, 1155575];
  return { dur: N * T + .6, loop: 3, draw(t) {
    ctx.clearRect(0, 0, W, H); const k = Math.min(N, Math.floor(t / T)), u = t / T - k;
    text('file on disk', 180, 30, { size: 28, align: 'center', weight: 700, color: P.muted }); box(2, 62, 356, 420, P.gray, P.line, 18);
    for (let i = 0; i < N; i++) { const gone = i < k; box(30, 80 + i * 49, 300, 40, gone ? '#fff' : P.blueBg, gone ? P.line : P.blue, 8, 2.5, gone); if (!gone) text(`batch ${i + 1}`, 180, 101 + i * 49, { size: 23, align: 'center', color: P.blue, weight: 650 }); else text('done', 180, 101 + i * 49, { size: 21, align: 'center', color: P.muted }); }
    text('memory', 840, 30, { size: 28, align: 'center', weight: 700, color: P.violet }); box(600, 160, 480, 220, P.violetBg, P.violet, 22, 4);
    text('filter, join, add up', 840, 345, { size: 27, align: 'center', weight: 650, color: P.violet });
    if (k < N) { const e = ease(u / .45), out = ease((u - .7) / .3), x = mix(30, 690, e); ctx.globalAlpha = 1 - out; box(x, mix(80 + k * 49, 230, e), 300, 40, P.blue, null, 8); text(`batch ${k + 1}`, x + 150, mix(101 + k * 49, 251, e), { size: 23, align: 'center', color: '#fff', weight: 700 }); ctx.globalAlpha = 1; }
    else text('one batch at a time', 840, 240, { size: 30, align: 'center', weight: 700, color: P.violet });
    text('running totals per genre', 1440, 30, { size: 28, align: 'center', weight: 700, color: P.green });
    const done = k + (k < N ? ease((u - .7) / .3) : 0);
    genres.forEach((g, i) => { const y = 78 + i * 68; text(g, 1330, y + 24, { size: 26, align: 'right', weight: 600 }); box(1350, y, 330, 48, P.gray, null, 8); ctx.fillStyle = P.green; ctx.beginPath(); ctx.roundRect(1350, y, Math.max(1, 330 * weight[i] / 1370786 * done / N), 48, 8); ctx.fill(); });
    ctx.strokeStyle = P.muted; ctx.lineWidth = 4; for (const [a, b] of [[380, 590], [1090, 1180]]) { ctx.beginPath(); ctx.moveTo(a, 270); ctx.lineTo(b - 12, 270); ctx.stroke(); ctx.fillStyle = P.muted; ctx.beginPath(); ctx.moveTo(b, 270); ctx.lineTo(b - 18, 261); ctx.lineTo(b - 18, 279); ctx.fill(); }
  } };
});

/* ---------- sessions: the loop walks through one user's evening (user 1068, Nov 5) ---------- */
demo('sessions', ({ ctx, W, H, P }) => {
  const { box, text } = tools(ctx, P), m = [1110.3, 1124.6, 1135.2, 1179, 1210.8, 1271, 1281.5, 1282.2, 1282.7, 1296, 1306.4, 1313.6, 1401.2, 1435], gap = 30;
  const X = v => 20 + (v - 1100) / 345 * (W - 330), hues = [P.green, P.blue, P.amber, P.violet, P.rose, P.green], T = .5;
  const id = []; m.forEach((v, i) => id.push(i && v - m[i - 1] <= gap ? id[i - 1] : (id[i - 1] ?? -1) + 1));
  return { dur: m.length * T + .3, draw(t) {
    ctx.clearRect(0, 0, W, H); const k = Math.min(m.length, Math.floor(t / T) + 1);
    text('One evening of user 1068, a new session after a pause longer than 30 minutes', 0, 22, { size: 27, weight: 650 });
    ctx.fillStyle = P.line; ctx.fillRect(10, 128, W - 320, 5); for (let h = 19; h <= 23; h++) { ctx.fillRect(X(h * 60) - 2, 118, 4, 26); text(`${h}:00`, X(h * 60), 226, { size: 24, align: 'center', color: P.muted }); }
    for (let i = 0; i < k; i++) { const last = i + 1 < k && id[i + 1] === id[i]; if (last) { ctx.fillStyle = hues[id[i]]; ctx.globalAlpha = .3; ctx.fillRect(X(m[i]), 108, X(m[i + 1]) - X(m[i]), 44); ctx.globalAlpha = 1; } else if (i + 1 < k) text(`${Math.round(m[i + 1] - m[i])} min`, (X(m[i]) + X(m[i + 1])) / 2, 98, { size: 23, align: 'center', color: P.muted }); }
    for (let i = 0; i < m.length; i++) { ctx.fillStyle = i < k ? hues[id[i]] : P.line; ctx.beginPath(); ctx.arc(X(m[i]), 130, i === k - 1 && k < m.length ? 18 : 13, 0, 7); ctx.fill(); if (i < k && id[i] !== id[i - 1]) text(id[i] + 1, X(m[i]), 180, { size: 30, align: 'center', weight: 780, color: hues[id[i]] }); }
    box(W - 262, 40, 260, 180, P.gray, P.line, 18); text('n', W - 220, 86, { size: 32, font: P.mono, weight: 700 }); text(id[k - 1] + 1, W - 130, 112, { size: 88, align: 'center', weight: 780 }); text('sessions', W - 132, 186, { size: 26, align: 'center', color: P.muted });
  } };
});
