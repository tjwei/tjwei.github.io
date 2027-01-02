/* Draws the Curta (Type II seen from above, its sliders laid flat, and the dials written out) and plays programs on it.
   <div class="machine" data-prog="mul 37 23"></div>      program: mul a b | short a b | div a b n | sqrt n k | pi | steps (JSON in data-steps)
     data-speed="2"   faster      data-dp="set res cnt"  places after the decimal point     data-hide="1" no buttons
   <div class="machine" data-lab></div>                   the 操作台: drag the sliders, press the crank */
(() => {
  const { Curta, digits } = CURTA, W = 1696, H = 660, K = 1.5;
  const INK = '#142b28', MUT = '#56716a', LINE = '#dbe8e2', GREEN = '#087d66', AMB = '#a85a00', ROSE = '#b3364a';
  const SANS = '"Inter","Noto Sans TC",sans-serif', MONO = '"JetBrains Mono",monospace';
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), D2R = Math.PI / 180;
  const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  const CX = 330, CY = 338, RO = 292, STEP = 15, A0 = 15;                       // top view
  const SX = 740, SW = 84, SY0 = 112, SDY = 13.6;                                  // sliders, column 11 at the left
  const DX = 1690, DW = 56;                                                        // written dials, units at the right

  /* p = progress of op, from state a to state b */
  function paint(ctx, a, b, op, p, o) {
    const text = (s, x, y, z, c = INK, w = 600, al = 'center', f = SANS) => { ctx.font = `${w} ${z}px ${f}`; ctx.fillStyle = c; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const rr = (x, y, w, h, r, c, s, lw = 2) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (c) { ctx.fillStyle = c; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = lw; ctx.stroke(); } };
    const turning = op === 'turn', minus = turning && o.minus, q = turning ? clamp((p - .12) / .76) : 0, lift = minus ? clamp(p / .1) * clamp((1 - p) / .1) : 0;
    ctx.clearRect(0, 0, W, H);

    /* rolling digits: value between two neighbours, the digits always move forward like the real wheels */
    const roll = (x, y, len, back, j) => { const A = digits(x, len).reverse(), B = digits(y, len).reverse(); if (p >= 1 || x === y) return B[j]; let d = ((B[j] - A[j]) % 10 + 10) % 10; if (back && d) d -= 10; if (op === 'clr') d = -A[j];
      const t = turning ? clamp((q - .8 * j / 23) / .2) : clamp(p * 1.3 - .3 * j / len); return A[j] + d * ease(t); };
    const back = b.cnt < a.cnt ? !(a.cnt - b.cnt > CURTA.p10(a.C - 1) * 8n) : b.cnt - a.cnt > CURTA.p10(a.C - 1) * 8n;
    const R = Array.from({ length: a.R }, (_, j) => roll(a.res, b.res, a.R, false, j)), C = Array.from({ length: a.C }, (_, j) => roll(a.cnt, b.cnt, a.C, back, j));
    const pos = a.pos + (b.pos - a.pos) * (op === 'pos' ? ease(p) : 1), sa = digits(a.set, a.S).reverse(), sb = digits(b.set, b.S).reverse(), set = sb.map((d, j) => sa[j] + (d - sa[j]) * (op === 'set' ? ease(p) : 1));
    const wheel = (v, x, y, w, h, z, c, f = MONO, wt = 700) => { const m = Math.floor(v + 1e-6), fr = v - m; ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); text(((m % 10) + 10) % 10, x, y + fr * h + 1, z, c, wt, 'center', f); if (fr > .01) text((((m + 1) % 10) + 10) % 10, x, y + (fr - 1) * h + 1, z, c, wt, 'center', f); ctx.restore(); };

    /* ---- seen from above ---- */
    const at = (deg, r) => [CX + r * Math.cos(deg * D2R), CY + r * Math.sin(deg * D2R)];
    ctx.fillStyle = '#e9efec'; ctx.beginPath(); ctx.ellipse(CX + 8, CY + 14, RO + 10, RO + 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#20292a'; ctx.beginPath(); ctx.arc(CX, CY, RO, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8d9a98'; ctx.lineWidth = 2.2; for (let k = 0; k < 120; k++) { const u = k * 3 - pos * STEP; ctx.beginPath(); ctx.moveTo(...at(u, RO - 3)); ctx.lineTo(...at(u, RO - 17)); ctx.stroke(); }
    ctx.fillStyle = '#11191a'; ctx.beginPath(); ctx.arc(CX, CY, 268, 0, 7); ctx.fill();
    const rA = j => A0 + (j - pos) * STEP, cA = j => A0 + (a.R - 1) * STEP + 22.5 + (j - pos) * STEP;
    ctx.strokeStyle = '#f2f5f3'; ctx.lineWidth = 54; ctx.beginPath(); ctx.arc(CX, CY, 238, (cA(0) - 9) * D2R, (cA(a.C - 1) + 9) * D2R); ctx.stroke();
    const win = (deg, v, dark, hot) => { ctx.save(); ctx.translate(...at(deg, 238)); ctx.rotate((deg - 90) * D2R); rr(-20, -24, 40, 48, 6, dark ? '#000' : '#111', hot ? '#39c79f' : dark ? '#4a5757' : '#111', hot ? 5 : 2); wheel(v, 0, 0, 36, 42, 36, '#fff'); ctx.restore(); };
    for (let j = 0; j < a.R; j++) win(rA(j), R[j], true, Math.round(pos) === j); for (let j = 0; j < a.C; j++) win(cA(j), C[j], false, Math.round(pos) === j);
    ctx.fillStyle = '#39c79f'; { const [x, y] = at(A0, RO + 26); ctx.save(); ctx.translate(x, y); ctx.rotate(A0 * D2R); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(8, -15); ctx.lineTo(8, 15); ctx.closePath(); ctx.fillStyle = GREEN; ctx.fill(); ctx.restore(); }
    /* clearing ring */
    { const sweep = op === 'clr' ? 360 * ease(p) : 0, u = A0 - 30 - pos * STEP + sweep; ctx.save(); ctx.translate(CX, CY); ctx.rotate(u * D2R); ctx.strokeStyle = '#2c3838'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(150, 0); ctx.lineTo(252, 0); ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#3c4a4a'; ctx.beginPath(); ctx.arc(286, 0, 34, 0, 7); ctx.stroke(); ctx.restore(); }
    const g = ctx.createRadialGradient(CX - 60, CY - 70, 20, CX, CY, 200); g.addColorStop(0, '#4b5959'); g.addColorStop(1, '#222c2c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, 198, 0, 7); ctx.fill(); ctx.strokeStyle = '#566'; ctx.lineWidth = 2; ctx.stroke();
    if (turning) { ctx.strokeStyle = minus ? '#e9909c' : '#7fd8bd'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(CX, CY, 176, (A0 - 11) * D2R, (A0 - 11 + 359 * ease(q)) * D2R); ctx.stroke(); }
    { const u = A0 - 11.25 + (turning ? 360 * ease(q) : 0); ctx.save(); ctx.translate(CX, CY); ctx.rotate(u * D2R); ctx.shadowColor = '#0008'; ctx.shadowBlur = 14 + 22 * lift; ctx.shadowOffsetY = 6 + 14 * lift; ctx.scale(1 + .07 * lift, 1 + .07 * lift); rr(-52, -44, 236, 88, 44, '#0c1213', lift > .2 ? '#e9909c' : '#5b6a6a', lift > .2 ? 6 : 3); ctx.shadowColor = 'transparent'; ctx.fillStyle = '#e6d9b8'; ctx.beginPath(); ctx.moveTo(-26, -14); ctx.lineTo(-26, 14); ctx.lineTo(8, 0); ctx.closePath(); ctx.fill(); const k = ctx.createRadialGradient(128, -14, 4, 138, 0, 48); k.addColorStop(0, '#8b9a9a'); k.addColorStop(1, '#1a2222'); ctx.fillStyle = k; ctx.beginPath(); ctx.arc(138, 0, 42, 0, 7); ctx.fill(); ctx.restore(); }

    /* ---- sliders, laid flat ---- */
    rr(SX - 30, 6, SW * 11 + 46, 284, 26, '#7d7c6c', '#5f5e50', 3); text('C U R T A', SX + SW * 5.4, 34, 26, '#f4f1e6', 600);
    for (let j = 0; j < a.S; j++) { const x = SX + (10 - j) * SW + SW / 2 - 8, d = set[j], y = SY0 + 14 + d * SDY; rr(x - 20, 56, 40, 42, 6, '#15191a'); wheel(d, x, 77, 36, 38, 33, '#fff'); rr(x - 9, SY0, 18, 150, 8, '#22231c'); rr(x - 24, y - 14, 48, 30, 8, (j + 1) % 3 ? '#14191a' : '#c4262e', '#00000055', 2); ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 2; for (const e of [-6, 1, 8]) { ctx.beginPath(); ctx.moveTo(x - 16, y + e); ctx.lineTo(x + 16, y + e); ctx.stroke(); } text(j + 1, x, 277, 17, '#f4f1e6', 600); }

    /* ---- the dials written out ---- */
    const col = j => DX - DW / 2 - j * DW, lead = (arr, j, dp = 0) => j > dp && arr.slice(j).every(v => Math.abs(v) < .01), dp = o.dp || [0, 0, 0];
    const label = (s, t, y, c) => { text(s, 690, y, 30, c, 750, 'left'); };
    label('Sliders', '', 340, '#5f5e50'); label('Result', '', 428, INK); label('Counter', '', 530, INK);
    for (let j = 0; j < a.S; j++) { const c = j + pos; if (c > a.R - .5) continue; ctx.globalAlpha = lead(set, j, 0) ? .22 : 1; wheel(set[j], col(c), 340, DW, 56, 44, minus ? ROSE : '#5f5e50'); ctx.globalAlpha = 1; }
    if (turning && p < .97) text(minus ? '−' : '+', col(a.R - 1) - 4, 340, 42, minus ? ROSE : GREEN, 800);
    for (let j = 0; j < a.R; j++) { rr(col(j) - DW / 2 + 2, 392, DW - 4, 72, 8, '#142b28'); ctx.globalAlpha = lead(R, j, dp[1]) ? .3 : 1; wheel(R[j], col(j), 428, DW - 6, 66, 48, '#fff'); ctx.globalAlpha = 1; }
    for (let j = 0; j < a.C; j++) { rr(col(j) - DW / 2 + 2, 494, DW - 4, 72, 8, '#fff', '#8fa39c', 2.5); ctx.globalAlpha = lead(C, j, dp[2]) ? .28 : 1; wheel(C[j], col(j), 530, DW - 6, 66, 48, INK); ctx.globalAlpha = 1; }
    const point = (n, y) => { if (!n) return; const x = col(n - 1) - DW / 2; ctx.fillStyle = AMB; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }; point(dp[1], 463); point(dp[2], 565);
    { const x = col(Math.round(pos)); ctx.strokeStyle = '#39c79f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x - DW / 2 + 2, 392, DW - 4, 72, 8); ctx.stroke(); ctx.beginPath(); ctx.roundRect(x - DW / 2 + 2, 494, DW - 4, 72, 8); ctx.stroke(); }
    text(o.note || '', 690, 622, 34, minus ? ROSE : GREEN, 700, 'left'); text(`${b.turns === 1 ? '1 turn' : b.turns + ' turns'}`, DX, 622, 38, INK, 750, 'right');
    if (b.rev) { text('Reversed: counts backward', col(a.C) - 8, 530, 26, ROSE, 700, 'right'); }
  }

  const make = d => { const [k, ...v] = (d.prog || '').split(/\s+/), N = v.map(x => x);
    return k === 'mul' ? CURTA.mul(+N[0], +N[1]) : k === 'short' ? CURTA.mul(+N[0], +N[1], true) : k === 'div' ? CURTA.div(+N[0], +N[1], +(N[2] || 7)) : k === 'sqrt' ? CURTA.sqrt(BigInt(N[0]), +N[1]) : k === 'pi' ? CURTA.pi() : JSON.parse(d.steps || '[]'); };
  const DUR = { set: .55, pos: .6, turn: .85, clr: .7, rev: .4 };
  const canvasOf = el => { const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; el.prepend(c); const x = c.getContext('2d'); x.scale(K, K); return [c, x]; };
  const buttons = (el, list) => { const d = document.createElement('div'); d.className = 'ctl'; const o = {}; for (const [k, t, f, c] of list) { const b = document.createElement('button'); b.textContent = t; if (c) b.className = c; b.onclick = e => { e.stopPropagation(); f(); b.blur(); }; d.append(b); o[k] = b; } el.append(d); return o; };

  function player(el) {
    const [cv, ctx] = canvasOf(el), d = el.dataset, sp = +d.speed || 1, dp = (d.dp || '0 0 0').split(/\s+/).map(Number), type = 2;
    const P = make(d), S = [new Curta(type)]; P.forEach(s => S.push(S[S.length - 1].copy().do(s))); let n = 0, t = 0, raf = 0, last = 0, one = false, doneAt = 0;
    const o = k => ({ dp, minus: P[k]?.[0] === 'turn' && P[k][1] < 0, note: P[k]?.[2] });
    const same = k => P[k][0] !== 'turn' && P[k][0] !== 'clr' && String(S[k].set) === String(S[k + 1].set) && S[k].pos === S[k + 1].pos && S[k].rev === S[k + 1].rev;
    const pic = () => n >= P.length ? paint(ctx, S[n], S[n], '', 1, { dp, note: d.end || '' }) : paint(ctx, S[n], S[n + 1], P[n][0], t, o(n));
    const ui = d.hide ? {} : buttons(el, [['again', 'Replay', () => { n = t = 0; one = false; run(); }], ['play', 'Pause', () => raf ? stop() : (n >= P.length && (n = t = 0), one = false, run())], ['step', 'Next turn', () => { if (n >= P.length) n = t = 0; one = true; run(); }]]);
    const lab = () => { if (ui.play) ui.play.textContent = raf ? 'Pause' : n >= P.length ? 'Play again' : 'Continue'; };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; lab(); };
    const tick = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (n < P.length) { const k = P[n][0]; t += same(n) ? 1 : dt * sp / DUR[k]; if (t >= 1) { n++; t = 0; if (one && (k === 'turn' || n >= P.length)) { pic(); return stop(); } } } pic(); if (n >= P.length) return stop(); raf = requestAnimationFrame(tick); };
    const run = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(tick); lab(); };
    const end = () => { stop(); n = P.length; t = 0; pic(); lab(); };
    el.machine = { S, P, end };
    return { on: () => { n = t = 0; one = false; calm.matches ? end() : run(); }, off: end };
  }

  function lab(el) {
    const [cv, ctx] = canvasOf(el); let s = new Curta(2), q = [], cur = null, last = 0, raf = 0, note = 'Drag the sliders, click the crank to turn';
    el.classList.add('touch');
    const pic = () => cur ? paint(ctx, cur.a, cur.b, cur.op[0], cur.t, { minus: cur.op[0] === 'turn' && cur.op[1] < 0, note }) : paint(ctx, s, s, '', 1, { note });
    const tick = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!cur && q.length) { const op = q.shift(); cur = { a: s, b: s.copy().do(op), op, t: 0 }; note = op[2] || note; } if (!cur) { raf = 0; return pic(); } cur.t += calm.matches ? 1 : dt * (1 + q.length * .5) / DUR[cur.op[0]]; if (cur.t >= 1) { s = cur.b; cur = null; } pic(); raf = requestAnimationFrame(tick); };
    const push = op => { if (q.length < 12) q.push(op); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const tail = () => q.reduce((c, op) => c.copy().do(op), cur ? cur.b : s);
    const W_ = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'], turn = v => push(['turn', v, v > 0 ? 'One turn added' : 'Crank up: one turn subtracted']), shift = v => { const p = Math.max(0, Math.min(7, tail().pos + v)); push(['pos', p, `Carriage at the ${W_[p]}`]); };
    const ui = buttons(el, [['plus', '+ Add', () => turn(1), 'pri'], ['minus', '− Subtract', () => turn(-1)], ['left', '◀ Shift', () => shift(1)], ['right', 'Shift ▶', () => shift(-1)], ['rev', 'Reverse', () => push(['rev', !tail().rev, 'Reversing lever: turns count backward'])], ['clr', 'Clear', () => push(['clr', 'both', 'Sweep the clearing ring: both dials to zero'])]]);
    const xy = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    let drag = -1; const col = x => { const j = 10 - Math.floor((x - SX + 8) / SW); return j >= 0 && j < 11 ? j : -1; };
    const setTo = y => { if (cur || q.length) return; const v = Math.round(clamp((y - SY0 - 14) / SDY, 0, 9)), D = digits(s.set, 11).reverse(); if (D[drag] === v) return; D[drag] = v; s = s.copy().do(['set', BigInt(D.reverse().join(''))]); note = `Sliders at ${s.set}`; pic(); };
    cv.onpointerdown = e => { const [x, y] = xy(e); if (y < 290 && x > SX - 20) { drag = col(x); if (drag >= 0) { cv.setPointerCapture(e.pointerId); setTo(y); } } else if (Math.hypot(x - CX, y - CY) < 205) turn(1); };
    cv.onpointermove = e => { const [x, y] = xy(e); cv.style.cursor = (y < 290 && x > SX - 20) ? 'ns-resize' : Math.hypot(x - CX, y - CY) < 205 ? 'pointer' : 'default'; if (drag >= 0) setTo(y); };
    cv.onpointerup = cv.onpointercancel = () => { drag = -1; };
    el.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
    const eg = el.querySelector('.eg'); if (eg) el.lastElementChild.append(eg); el.querySelectorAll('[data-try]').forEach(b => b.onclick = () => { q = []; const P = make({ prog: b.dataset.try }); P.forEach(push2); function push2(op) { q.push(op); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } b.blur(); });
    return { on: pic, off: pic };
  }

  const begin = () => document.querySelectorAll('.slide').forEach(s => {
    if (!s.querySelector('.machine')) return; let on = false, ms = [];
    const fit = () => { ms = [...s.querySelectorAll('.machine')].map(el => 'lab' in el.dataset ? lab(el) : player(el)); ms.forEach(m => m.off()); on = false; look(); };
    const look = () => { const now = s.classList.contains('on') && !s.classList.contains('all') && !document.body.classList.contains('over'); if (now === on) return; on = now; ms.forEach(m => on ? m.on() : m.off()); };
    new MutationObserver(look).observe(s, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(() => s.isContentEditable || s.querySelector('.machine>canvas') || fit()).observe(s, { childList: true });   // after editing in the browser
    fit();
  });
  const wait = () => document.documentElement.dataset.ready ? document.fonts.ready.then(begin) : setTimeout(wait, 30); wait();
  addEventListener('beforeprint', () => document.querySelectorAll('.machine').forEach(el => el.machine?.end()));
})();
