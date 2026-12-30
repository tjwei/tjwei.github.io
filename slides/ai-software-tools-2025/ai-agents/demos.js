/* Demos of this deck. Each one computes its picture from the time t (seconds), see ../../assets/anim.js. */

/* ---------- helpers ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = u => (u = clamp(u)) * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;
const sans = '"Inter","Noto Sans TC",sans-serif', mono = '"JetBrains Mono","Noto Sans TC",monospace';
const box = (c, x, y, w, h, r, fill, stroke, lw = 3) => {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
};
const label = (c, s, x, y, { size = 26, color = '#142b28', align = 'center', weight = 600, font = sans } = {}) => {
  c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
};
const line = (c, pts, color, lw = 4, dash = []) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = color; c.lineWidth = lw; c.setLineDash(dash); c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); c.setLineDash([]); };
const dot = (c, x, y, r, fill, stroke, lw = 3) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
const arrow = (c, x0, y0, x1, y1, color, lw = 4) => {
  const a = Math.atan2(y1 - y0, x1 - x0), h = 9 + lw * 1.6; line(c, [[x0, y0], [x1 - h * .7 * Math.cos(a), y1 - h * .7 * Math.sin(a)]], color, lw);
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - h * Math.cos(a - .45), y1 - h * Math.sin(a - .45)); c.lineTo(x1 - h * Math.cos(a + .45), y1 - h * Math.sin(a + .45)); c.fillStyle = color; c.fill();
};
const fade = (c, a, f) => { if (a <= 0) return; c.save(); c.globalAlpha *= Math.min(1, a); f(); c.restore(); };
const mark = (c, x, y, color) => { dot(c, x, y, 17, color); line(c, [[x - 8, y], [x - 2, y + 7], [x + 9, y - 7]], '#fff', 5); };

/* ---------- fill in the middle: prefix and suffix go in, the missing piece comes out ---------- */
demo('ghost', ({ ctx: c, W, H, P }) => {
  const pre = ['def mean(xs):', '    total = 0', '    for x in xs:'], typed = '        ', mid = 'total += x', suf = ['    return total / len(xs)'], cw = 18.6, lh = 58, x0 = 90, y0 = 116;
  const code = (s, y, col, dx = 0) => label(c, s, x0 + dx * cw, y, { align: 'left', size: 31, weight: 500, font: mono, color: col });
  return { dur: 8, draw(t) {
    c.clearRect(0, 0, W, H); box(c, 20, 20, 800, 440, 22, '#fff', P.ink, 5); line(c, [[20, 66], [820, 66]], P.ink, 4); ['#e27d8c', '#ffd76a', '#8fc7b5'].forEach((q, i) => dot(c, 52 + i * 30, 43, 9, q)); label(c, 'mean.py', 420, 44, { size: 24, color: P.muted });
    const seen = ease((t - .8) / .6), out = clamp((t - 3.4) / 1.4), tab = t > 6.2;
    if (seen) { fade(c, seen * .9, () => { box(c, 60, y0 - 26, 730, 3 * lh + 38, 12, P.blueBg); box(c, 60, y0 + 4 * lh - 24, 730, lh - 4, 12, P.amberBg); }); }
    pre.forEach((s, i) => code(s, y0 + i * lh, P.ink)); suf.forEach((s, i) => code(s, y0 + (4 + i) * lh, P.ink));
    const n = Math.floor(mid.length * out); code(mid.slice(0, n), y0 + 3 * lh, tab ? P.green : '#9db0aa', 8); if (t < 7.6 && !(t % 1 > .55 && t < 3.4)) line(c, [[x0 + (8 + (tab ? n : 0)) * cw + 2, y0 + 3 * lh - 20], [x0 + (8 + (tab ? n : 0)) * cw + 2, y0 + 3 * lh + 20]], P.ink, 4);
    fade(c, ease((t - 5) / .4), () => { box(c, 560, y0 + 3 * lh - 25, 96, 50, 12, tab ? P.green : '#fff', P.green, 4); label(c, 'Tab', 608, y0 + 3 * lh + 1, { size: 27, color: tab ? '#fff' : P.green, weight: 750 }); });
    fade(c, seen, () => { box(c, 900, 40, 360, 92, 16, P.blueBg, P.blue); label(c, 'prefix', 1080, 74, { size: 31, color: P.blue, weight: 750 }); label(c, 'before the cursor', 1080, 108, { size: 24, color: P.muted, weight: 500 }); box(c, 900, 160, 360, 92, 16, P.amberBg, P.amber); label(c, 'suffix', 1080, 194, { size: 31, color: P.amber, weight: 750 }); label(c, 'after the cursor', 1080, 228, { size: 24, color: P.muted, weight: 500 }); });
    fade(c, ease((t - 1.9) / .5), () => { arrow(c, 1268, 86, 1376, 126, P.blue, 5); arrow(c, 1268, 206, 1376, 166, P.amber, 5); box(c, 1384, 60, 280, 172, 24, P.violetBg, P.violet, 5); label(c, 'Model', 1524, 132, { size: 40, color: P.violet, weight: 780 }); label(c, 'trained to fill gaps', 1524, 178, { size: 24, color: P.muted, weight: 500 }); });
    fade(c, ease((t - 3.2) / .5), () => { arrow(c, 1524, 240, 1524, 322, P.green, 5); box(c, 1080, 330, 584, 110, 18, P.greenBg, P.green, 4); label(c, 'middle', 1100, 385, { align: 'left', size: 30, color: P.green, weight: 750 }); label(c, mid.slice(0, n), 1240, 386, { align: 'left', size: 36, font: mono, weight: 700 }); });
    label(c, '<prefix> def mean(xs): … for x in xs:  <suffix> return total / len(xs)  <middle>', W / 2, 532, { size: 27, font: mono, weight: 500, color: seen > .5 ? P.ink : '#fff' }); label(c, 'the prompt the model really gets, in outline', W / 2, 576, { size: 24, color: seen > .5 ? P.muted : '#fff', weight: 500 });
  } };
});

/* ---------- a node flow with a branch: two items run through it ---------- */
demo('flow', ({ ctx: c, W, H, P }) => {
  const N = { form: [20, 190, 290, 110, ["On 'Create User'", 'form submission'], P.amber, '#fff7e6'], agent: [420, 180, 360, 130, ['AI Agent', 'Tools Agent'], P.violet, '#f4effc'], check: [910, 190, 240, 110, ['Is manager?'], P.blue, '#edf4fc'], add: [1370, 60, 290, 110, ['Add to channel', 'invite'], P.green, '#eaf6f1'], upd: [1370, 330, 290, 110, ['Update profile', 'set status'], P.green, '#eaf6f1'] };
  const T = [[260, 520, 'Chat model', 'think'], [480, 520, 'Memory', 'read'], [700, 520, 'Entra ID', 'get user'], [920, 520, 'Jira', 'create user']];
  const items = [{ n: 'Mina', role: 'manager', col: '#e4572e', yes: true }, { n: 'Theo', role: 'engineer', col: '#1d5fae', yes: false }], D = 6.6;
  const bez = (a, b, u) => { const [x0, y0] = a, [x1, y1] = b, m = (x0 + x1) / 2, v = 1 - u; return [v ** 3 * x0 + 3 * v * v * u * m + 3 * v * u * u * m + u ** 3 * x1, v ** 3 * y0 + 3 * v * v * u * y0 + 3 * v * u * u * y1 + u ** 3 * y1]; };
  const R = k => [N[k][0] + N[k][2], N[k][1] + N[k][3] / 2], L = k => [N[k][0], N[k][1] + N[k][3] / 2], from = yes => [R('check')[0], R('check')[1] + (yes ? -26 : 26)];
  const wire = (a, b, col, lw = 5) => { const p = []; for (let i = 0; i <= 30; i++) p.push(bez(a, b, i / 30)); line(c, p, col, lw); };
  return { dur: 2 * D + .4, draw(t) {
    c.clearRect(0, 0, W, H); const k = Math.min(1, Math.floor(t / D)), it = items[k], s = t - k * D, over = t >= 2 * D, act = (a, b) => !over && s >= a && s < b;
    const gone = (i, a) => over || k > i || (k === i && s > a);
    wire(R('form'), L('agent'), '#b9cbc4'); wire(R('agent'), L('check'), '#b9cbc4'); wire(from(true), L('add'), gone(0, 5) ? items[0].col : '#b9cbc4'); wire(from(false), L('upd'), gone(1, 5) ? items[1].col : '#b9cbc4');
    label(c, 'true', 1200, 150, { size: 26, color: P.muted }); label(c, 'false', 1200, 346, { size: 26, color: P.muted });
    T.forEach(([x, y, a, b], i) => { const on = act(1.1 + i * .7, 1.8 + i * .7); line(c, [[600, 310], [600, 390], [x, 430], [x, y - 64]], on ? P.violet : '#b9cbc4', on ? 6 : 3, on ? [] : [9, 9]); dot(c, x, y, 62, on ? '#dccff2' : '#fff', on ? P.violet : '#8fa69e', on ? 6 : 4); label(c, b, x, y + 2, { size: 21, color: on ? P.violet : P.muted }); label(c, a, x, y + 90, { size: 27, weight: 700 }); });
    const lit = { form: act(0, .5), agent: act(1, 3.9), check: act(4.2, 4.8), add: act(5.4, D) && it.yes, upd: act(5.4, D) && !it.yes };
    for (const q in N) { const [x, y, w, h, txt, ink, bg] = N[q]; box(c, x, y, w, h, 18, lit[q] ? bg : '#fff', lit[q] ? ink : '#8fa69e', lit[q] ? 7 : 4); txt.forEach((a, i) => label(c, a, x + w / 2, y + h / 2 + (txt.length > 1 ? i * 36 - 17 : 0), { size: i && q !== 'form' ? 24 : 29, weight: i && q !== 'form' ? 500 : 700, color: i && q !== 'form' ? P.muted : P.ink })); }
    const pos = s < .5 ? [165, 160] : s < 1 ? bez(R('form'), L('agent'), ease((s - .5) / .5)) : s < 3.9 ? [600, 150] : s < 4.2 ? bez(R('agent'), L('check'), ease((s - 3.9) / .3)) : s < 4.8 ? [1030, 160] : s < 5.4 ? bez(from(it.yes), L(it.yes ? 'add' : 'upd'), ease((s - 4.8) / .6)) : [1515, it.yes ? 30 : 300];
    const chip = (p, q) => { box(c, p[0] - 105, p[1] - 25, 210, 50, 25, q.col); label(c, `${q.n}, ${q.role}`, p[0], p[1] + 1, { size: 23, color: '#fff', weight: 700 }); };
    if (over || k) chip([1515, 30], items[0]); if (over) chip([1515, 300], items[1]); else chip(pos, it);
    label(c, over ? 'one drawing, two paths' : `item ${k + 1} of 2`, 1515, 520, { size: 27, color: P.muted });
  } };
});

/* ---------- the agent loop. The calculator really calculates ---------- */
demo('loop', ({ ctx: c, W, H, P }) => {
  const F = 72, C = (F - 32) * 5 / 9, S = [['think', 'I need the current weather.'], ['act', 'get_weather("New York")'], ['look', `${F}°F, partly cloudy`], ['think', 'They want Celsius. Better not guess.'], ['act', `calculator("(${F} - 32) * 5 / 9")`], ['look', C.toFixed(4)], ['think', 'That is all I need.'], ['done', `About ${Math.round(C)} °C and partly cloudy.`]];
  const kind = { think: [P.violet, P.violetBg, 'Think', -90], act: [P.blue, P.blueBg, 'Call a tool', 30], look: [P.green, P.greenBg, 'Look', 150], done: [P.amber, P.amberBg, 'Answer', 0] }, cx = 330, cy = 350, r = 190, each = 1.25, at = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  return { dur: .8 + S.length * each + .4, draw(t) {
    const f = (t - .8) / each, i = Math.floor(f), end = i >= S.length; c.clearRect(0, 0, W, H);
    [[-58, 0], [62, 120], [182, 240]].forEach(([a, b], q) => { const pts = []; for (let v = 0; v <= 1; v += .05) pts.push(at(a + (b - a) * v)); line(c, pts, '#b9cbc4', 8); const e = at(b), z = at(b - 5); arrow(c, z[0], z[1], e[0], e[1], '#8fa69e', 8); });
    ['think', 'act', 'look'].forEach(k => { const [ink, bg, name, a] = kind[k], [x, y] = at(a), on = !end && i >= 0 && S[i][0] === k; box(c, x - 118, y - 50, 236, 100, 50, on ? ink : bg, ink, on ? 7 : 4); label(c, name, x, y + 1, { size: 34, weight: 750, color: on ? '#fff' : ink }); });
    if (i > 0 && !end && S[i][0] !== 'done') { const a1 = kind[S[i][0]][3], a0 = a1 - 120, u = ease((f - i) / .35); if (u < 1) { const p = at(a0 + 120 * u); dot(c, p[0], p[1], 17, '#e3a13a', P.ink, 4); } }
    label(c, 'loop', cx, cy - 6, { size: 34, color: P.muted }); label(c, end ? '2 tool calls' : i >= 0 ? `call ${S.slice(0, i + 1).filter(q => q[0] === 'act').length}` : '', cx, cy + 36, { size: 26, color: P.muted, weight: 500 });
    box(c, 690, 8, 986, 72, 36, '#142b28'); label(c, 'What is the temperature in New York, in °C?', 1183, 45, { size: 32, color: '#fff', weight: 700 });
    S.forEach(([k, s], j) => { const [ink, bg, name] = kind[k], y = 104 + j * 71; fade(c, ease((f - j) / .3), () => { box(c, 690, y, 986, 61, 14, bg, k === 'done' ? ink : null, 4); label(c, name, 716, y + 31, { align: 'left', size: 26, color: ink, weight: 750 }); label(c, s, 910, y + 32, { align: 'left', size: k === 'act' || k === 'look' ? 28 : 30, weight: k === 'done' ? 750 : 500, font: k === 'act' || k === 'look' ? mono : sans }); }); });
  } };
});

/* ---------- one tools/call, there and back. The JSON is the example of the MCP specification, version 2025-06-18 ---------- */
demo('mcp', ({ el, ctx: c, W, H, P }) => {
  const http = el.dataset.kind === 'http';
  const req = [...(http ? ['POST /mcp HTTP/1.1', 'Accept: application/json, text/event-stream', 'MCP-Protocol-Version: 2025-06-18', ''] : []), '{', '  "jsonrpc": "2.0",', '  "id": 2,', '  "method": "tools/call",', '  "params": {', '    "name": "get_weather",', '    "arguments": { "location": "New York" }', '  }', '}'];
  const res = [...(http ? ['HTTP/1.1 200 OK', 'Content-Type: application/json', ''] : []), '{ "jsonrpc": "2.0",', '  "id": 2,', '  "result": {', '    "content": [ { "type": "text",', '      "text": "Current weather in New York:', '        \\nTemperature: 72°F', '        \\nConditions: Partly cloudy" } ],', '    "isError": false', '} }'];
  const lh = http ? 28.5 : 31, py = http ? 246 : 302, ph = H - py - 6;
  const panel = (x, w, rows, ink, bg, a, title) => { box(c, x, py, w, ph, 18, bg, ink, 4); label(c, title, x + 24, py + 30, { align: 'left', size: 26, color: ink, weight: 750 }); rows.forEach((s, i) => fade(c, a * rows.length - i, () => label(c, s, x + 24, py + 66 + i * lh, { align: 'left', size: 23, weight: /"id"/.test(s) ? 700 : 500, font: mono, color: http && i < (rows === req ? 3 : 2) ? P.amber : /"id"|"method"|"result"/.test(s) ? ink : P.ink }))); };
  const pill = (x, y, s, ink) => { box(c, x - 120, y - 24, 240, 48, 24, ink); label(c, s, x, y + 1, { size: 24, color: '#fff', font: mono, weight: 700 }); };
  return { dur: 8, draw(t) {
    c.clearRect(0, 0, W, H); const a = clamp((t - .4) / 1.6), go = clamp((t - 2.2) / 1.2), run = clamp((t - 3.6) / 1), b = clamp((t - 4.6) / 1.4), back = clamp((t - 6.2) / 1.2), y1 = http ? 88 : 106, y2 = http ? 172 : 206;
    box(c, 20, 30, 380, http ? 200 : 236, 24, P.blueBg, P.blue, 5); label(c, 'MCP client', 210, 92, { size: 34, color: P.blue, weight: 750 }); label(c, 'inside the host', 210, 134, { size: 26, color: P.muted, weight: 500 });
    box(c, 1296, 30, 380, http ? 200 : 236, 24, P.greenBg, P.green, 5); label(c, 'MCP server', 1486, 84, { size: 34, color: P.green, weight: 750 }); label(c, http ? 'https://example.com/mcp' : 'python weather.py', 1486, 122, { size: 24, font: mono, color: P.muted, weight: 500 });
    const busy = t > 3.6 && t < 4.6, done = t >= 4.6; box(c, 1326, http ? 154 : 164, 320, 58, 14, busy ? '#ffd76a' : '#fff', busy ? P.amber : '#b9cbc4', 4); label(c, 'get_weather()', 1470, http ? 184 : 194, { size: 25, font: mono, weight: 700 }); if (done) mark(c, 1616, http ? 183 : 193, P.green);
    [[y1, http ? 'POST' : 'stdin', P.blue, 1], [y2, http ? 'response' : 'stdout', P.green, -1]].forEach(([y, s, ink, d]) => { box(c, 420, y - 32, 856, 64, 32, '#f6f9f8', '#b9cbc4', 4); label(c, s, d > 0 ? 452 : 1244, y, { align: d > 0 ? 'left' : 'right', size: 25, color: ink, weight: 700, font: http ? sans : mono }); const xa = d > 0 ? 560 : 1120, xb = d > 0 ? 1240 : 456; arrow(c, xa, y, xb, y, '#dbe8e2', 6); });
    if (a >= 1 && go < 1) pill(mix(560, 1150, ease(go)), y1, 'tools/call', P.blue); if (b >= 1 && back < 1) pill(mix(1130, 550, ease(back)), y2, 'result', P.green);
    if (t >= 7.4) { pill(848, y1, 'tools/call', P.blue); pill(848, y2, 'result', P.green); }
    panel(20, 800, req, P.blue, '#fff', a, http ? 'request: header, then the same JSON' : 'client → server, sent as one line'); if (t > 3.5) panel(876, 800, res, P.green, '#fff', b, http ? 'response' : 'server → client, matched by its id');
  } };
});
