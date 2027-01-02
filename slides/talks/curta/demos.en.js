/* The mechanisms. demo() and its rules are described in slides/assets/anim.js. */
(() => {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, D = Math.PI / 180;
  const kit = (ctx, P) => ({
    t: (s, x, y, z, c = P.ink, w = 600, al = 'center') => { ctx.font = `${w} ${z}px ${P.sans}`; ctx.fillStyle = c; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); },
    r: (x, y, w, h, r, f, s, l = 3) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = l; ctx.stroke(); } },
    c: (x, y, r, f, s, l = 3) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = l; ctx.stroke(); } },
    l: (x, y, u, v, s, l = 4) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(u, v); ctx.strokeStyle = s; ctx.lineWidth = l; ctx.lineCap = 'round'; ctx.stroke(); },
    /* a gear with n teeth, turned by a (radians) */
    g: (x, y, r, n, a, f, s, h = 12) => { ctx.beginPath(); for (let k = 0; k < n; k++) { const u = a + k * 2 * Math.PI / n, w = Math.PI / n; for (const [e, q] of [[-.62, r - h], [-.34, r], [.34, r], [.62, r - h]]) ctx.lineTo(x + q * Math.cos(u + e * w), y + q * Math.sin(u + e * w)); } ctx.closePath(); ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = s; ctx.lineWidth = 3; ctx.stroke(); },
  });
  const wheel = (ctx, k, v, x, y, w, h, z, bg, fg, ln) => { k.r(x - w / 2, y - h / 2, w, h, 12, bg, ln, 4); ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y - h / 2 + 4, w, h - 8); ctx.clip(); const m = Math.floor(v + 1e-6), f = v - m; k.t(m % 10, x, y + f * h + 3, z, fg, 750); if (f > .01) k.t((m + 1) % 10, x, y + (f - 1) * h + 3, z, fg, 750); ctx.restore(); };

  /* 999,999 + 1: all at once, or one after the other */
  demo('ripple', ({ ctx, W, H, P }) => { const k = kit(ctx, P), X = j => 1230 - j * 118;
    return { dur: 7, draw(t) { ctx.clearRect(0, 0, W, H);
      k.t('Push them all at once', 60, 86, 40, P.rose, 750, 'left'); k.t('Six wheels move together,', 60, 140, 27, P.muted, 500, 'left'); k.t('all the force on the first one', 60, 176, 27, P.muted, 500, 'left');
      const a = clamp((t - .6) / 3.4), wob = a > 0 && a < 1 ? Math.sin(t * 50) * 2.5 : 0; for (let j = 0; j < 6; j++) wheel(ctx, k, 9 + ease(a), X(j) + 60 + wob, 110, 104, 140, 84, P.roseBg, P.rose, '#e5a9b2'); wheel(ctx, k, ease(a), X(6) + 60 + wob, 110, 104, 140, 84, P.roseBg, P.rose, '#e5a9b2');
      const f = a > 0 ? 1 : .15; k.r(1390, 48, 250, 28, 14, '#f5e3e6'); k.r(1390, 48, 250 * f, 28, 14, P.rose); k.t('force needed', 1515, 112, 26, P.rose, 650); k.t('×6', 1515, 156, 40, P.rose, 800);
      k.t('Store, then release', 60, 350, 40, P.green, 750, 'left'); k.t('Like dominoes: one falls,', 60, 404, 27, P.muted, 500, 'left'); k.t('then the next', 60, 440, 27, P.muted, 500, 'left');
      for (let j = 0; j < 7; j++) { const b = clamp((t - .6 - j * .72) / .6); wheel(ctx, k, j < 6 ? 9 + ease(b) : ease(b), X(j) + 60, 390, 104, 140, 84, P.greenBg, P.green, '#9fd3bf'); }
      k.r(1390, 328, 250, 28, 14, '#dcefe7'); k.r(1390, 328, 250 * .17, 28, 14, P.green); k.t('force needed', 1515, 392, 26, P.green, 650); k.t('×1, six times', 1515, 436, 34, P.green, 800);
    } }; });

  /* Pascal's sautoir: the wheel lifts a weight, 9 to 0 lets it fall, the fall pushes the next wheel */
  demo('sautoir', ({ ctx, W, H, P }) => { const k = kit(ctx, P); const A = [640, 330], B = [235, 330], R = 165;
    const dial = (x, y, v, c, bg) => { k.c(x, y, R, bg, c, 6); for (let d = 0; d < 10; d++) { const u = (d - v) * 36 - 90; k.t(d, x + 128 * Math.cos(u * D), y + 128 * Math.sin(u * D), 36, Math.abs(((v - d) % 10 + 15) % 10 - 5) < .3 ? c : '#9db0a9', 750); } k.c(x, y, 24, '#fff', c, 5); k.r(x - 34, y - R - 78, 68, 70, 10, P.ink); k.t(Math.floor(v + .02) % 10, x, y - R - 41, 48, '#fff', 750); };
    return { dur: 8, loop: 1.6, draw(t) { ctx.clearRect(0, 0, W, H); const v = Math.min(10, t / 6.4 * 10), fall = clamp((t - 6.4) / .22), lift = v >= 10 ? 1 - fall : v / 10, kick = clamp((t - 6.5) / .25);
      dial(...B, 4 + ease(kick), P.blue, P.blueBg); dial(...A, v, P.green, P.greenBg);
      const px = 440, py = 560, ang = -8 - 50 * lift, tx = px + 205 * Math.cos((180 - ang * -1) * D), L = 190; ctx.save(); ctx.translate(px, py); ctx.rotate((180 + 8 + 46 * lift) * D); k.l(0, 0, L, 0, P.amber, 18); k.r(L - 30, -44, 74, 88, 14, P.amber); ctx.restore(); k.c(px, py, 15, '#fff', P.amber, 6);
      if (v < 10) { const u = (v * 36 + 95) * D; k.c(A[0] + 80 * Math.cos(u), A[1] + 80 * Math.sin(u), 13, P.green); }
      k.t('ones', A[0], 628, 30, P.green, 750); k.t('tens', B[0] - 120, 628, 30, P.blue, 750);
      k.t(v < 10 ? 'From 0 to 9 it slowly lifts the weight' : '9 to 0: the weight falls and kicks the tens', W / 2 + 25, 24, 33, v < 10 ? P.amber : P.blue, 750);
    } }; });

  /* stepped drum: nine ridges, lengths 1 to 9. The small gear sits where d of them reach it. */
  demo('drum', ({ ctx, W, H, P }) => { const k = kit(ctx, P), CY = 400, R = 150, X0 = 90, U = 62, Ds = [3, 7];
    return { dur: 11, loop: 1.5, draw(t) { ctx.clearRect(0, 0, W, H); const half = 5.5, n = t < half ? 0 : 1, d = Ds[n], s = t - n * half, slide = n ? ease(clamp(s / .8)) : 1, dd = n ? Ds[0] + (d - Ds[0]) * slide : d, rot = ease(clamp((s - 1) / 3.8)) * 360, gx = X0 + (10 - dd) * U - U / 2;
      const hit = Array.from({ length: 9 }, (_, i) => i + 1).filter(j => j >= 10 - d && rot > 40 + j * 26 + 4).length;
      k.r(X0 - 20, CY - R, 9 * U + 50, 2 * R, 22, '#eef4f1', '#b9ccc4', 4); 
      for (let j = 1; j <= 9; j++) { const u = (-90 + 40 + j * 26 - rot) * D, c = Math.cos(u), vis = Math.sin(u + Math.PI / 2); if (-c < -.999 && 0) continue; const y = CY + R * Math.sin(u), front = Math.cos(u) > -.05; if (!front) continue; const h = Math.max(4, 17 * Math.cos(u) + 5), on = j >= 10 - d; k.r(X0 + 9 * U - j * U + 0, y - h / 2, j * U, h, 5, on ? P.green : '#9db5ac'); }
      const th = 9 * U; k.l(X0 - 60, CY, X0 - 20, CY, '#7c918a', 20); k.l(X0 + th + 30, CY, X0 + th + 80, CY, '#7c918a', 20);
      const gx2 = X0 + 9 * U - (10 - dd) * U + U / 2; k.l(X0 - 60, CY - R - 62, X0 + th + 250, CY - R - 62, '#7c918a', 12); k.r(gx2 - 17, CY - R - 118, 34, 112, 8, P.amber, '#7a4300', 3); for (let e = 0; e < 5; e++) { const y = CY - R - 62 + 48 * Math.sin(e * 1.257 + (hit + .0) * .63); k.l(gx2 - 15, y, gx2 + 15, y, '#ffe2a8', 4); }
      wheel(ctx, k, hit, X0 + th + 250, CY - R - 62, 96, 116, 76, '#fff', P.ink, P.ink); k.t('number wheel', X0 + th + 250, CY - R + 26, 27, P.muted, 600);
      k.t(`Small gear set to ${d}`, X0 - 20, 40, 36, P.amber, 750, 'left'); k.t(`One turn of the drum, teeth met: ${hit}`, X0 - 20, 92, 36, P.green, 750, 'left'); k.t('nine teeth, lengths 1 to 9', X0 + 9 * U / 2, CY + R + 42, 29, P.muted, 600);
    } }; });

  /* pinwheel: a lever pushes d pins out of the rim */
  demo('pin', ({ ctx, W, H, P }) => { const k = kit(ctx, P), X = 330, Y = 330, R = 190, Ds = [5, 8];
    return { dur: 10, loop: 1.5, draw(t) { ctx.clearRect(0, 0, W, H); const n = t < 5 ? 0 : 1, d = Ds[n], s = t - n * 5, out = n ? Ds[0] + (d - Ds[0]) * ease(clamp(s / .9)) : d * ease(clamp(s / .9)), rot = ease(clamp((s - 1.2) / 3.2)) * 360;
      let hit = 0; for (let j = 0; j < 9; j++) { const a = -150 + j * 17 + rot, e = clamp(out - j), r1 = R + 44 * e; k.l(X + (R - 30) * Math.cos(a * D), Y + (R - 30) * Math.sin(a * D), X + r1 * Math.cos(a * D), Y + r1 * Math.sin(a * D), e > .5 ? P.green : '#9db5ac', 17); if (j < d && -150 + j * 17 + rot > 30 + 360 * 0 && rot > 0 && a > 34) hit++; }
      k.c(X, Y, R, '#eef4f1e8', '#8fa79e', 6); k.c(X, Y, 118, '#fff', '#8fa79e', 5); { const a = (-168 + 17 * out + rot) * D; k.l(X + 60 * Math.cos(a), Y + 60 * Math.sin(a), X + 178 * Math.cos(a), Y + 178 * Math.sin(a), P.amber, 20); k.c(X + 178 * Math.cos(a), Y + 178 * Math.sin(a), 17, P.amber); } k.c(X, Y, 30, P.ink);
      const gx = X + 270 * Math.cos(34 * D), gy = Y + 270 * Math.sin(34 * D); k.g(gx, gy, 62, 10, .3 + hit * .63, P.blueBg, P.blue, 17); k.c(gx, gy, 12, P.blue);
      wheel(ctx, k, hit, 800, gy, 110, 130, 86, '#fff', P.ink, P.ink); k.l(gx + 66, gy, 742, gy, P.blue, 8);
      k.t(`Lever at ${d}: ${d} pins stick out`, 560, 74, 36, P.amber, 750, 'left'); k.t(`Steps in one turn: ${hit}`, 560, 130, 36, P.green, 750, 'left');
    } }; });

  /* the Curta's drum, rolled out: adding rows and complement rows take turns; lifting the crank 3 mm changes the row */
  demo('comp', ({ ctx, W, H, P }) => { const k = kit(ctx, P), order = ["10'", 1, "9'", 2, "8'", 3, "7'", 4, "6'", 5, "5'", 6, "4'", 7, "3'", 8, "2'", 9, "1'"], Ds = [7, 4, 2], Y = r => 62 + r * 29, X0 = 560;
    return { dur: 18, loop: 2, final() { this.draw(5.6); }, draw(t) { ctx.clearRect(0, 0, W, H); const n = Math.min(2, Math.floor(t / 6)), d = Ds[n], s = t - n * 6, up = s < 3 ? 0 : ease(clamp((s - 3) / .6)), sweep = s < 3 ? ease(clamp((s - .7) / 1.8)) : ease(clamp((s - 3.8) / 1.5)), sh = 3 * 29 * up;
      const gearRow = 2 * d - 1, act = up > .5 ? gearRow + 3 : gearRow;
      order.forEach((o, r) => { const comp = typeof o === 'string', m = parseInt(o), y = Y(r), hot = r === act && sweep > 0; if (hot) k.r(X0 - 14, y - 14, 760, 28, 8, comp ? '#f9dfe3' : '#d3eee3'); for (let j = 0; j < m; j++) { const x = X0 + 10 + j * 72; const passed = hot && sweep * 740 > j * 72 + 30; k.r(x, y - 10, 46, 20, 5, comp ? (passed ? P.rose : hot || sweep === 0 ? '#e0a3ad' : '#efd0d5') : (passed ? P.green : hot || sweep === 0 ? '#8ccbb4' : '#cbe5dc')); } });
      /* the gear: it stays at its height while the drum moves, so here it is drawn against the rows */
      const gy = Y(gearRow + 3 * up); k.r(470, gy - 15, 62, 30, 7, P.amber, '#7a4300', 3); k.t('gear', 400, gy, 29, P.amber, 750);
      k.t(`Set to ${d}`, 60, 92, 62, P.ink, 780, 'left'); k.t(up > .5 ? 'Crank up 3 mm' : 'Crank down', 60, 176, 38, up > .5 ? P.rose : P.green, 750, 'left'); k.t(up > .5 ? `9 − ${d} = ${9 - d} teeth` : `meets ${d} teeth`, 60, 236, 38, up > .5 ? P.rose : P.green, 750, 'left'); k.t(up > .5 ? 'Subtract' : 'Add', 60, 306, 46, up > .5 ? P.rose : P.green, 800, 'left');
      k.t('Rows for adding', 1380, Y(1) , 30, P.green, 700, 'left'); k.t('1 to 9 teeth', 1380, Y(1) + 42, 27, P.muted, 500, 'left'); k.t('Complement rows', 1380, Y(6), 30, P.rose, 700, 'left'); k.t('9 to 1 teeth, reversed', 1380, Y(6) + 42, 27, P.muted, 500, 'left'); k.t('Top row, 10 teeth', 1380, Y(11), 30, P.rose, 700, 'left'); k.t('only for the ones', 1380, Y(11) + 42, 27, P.muted, 500, 'left');
      k.r(60, 360, 250, 200, 20, '#f6f9f8', P.line, 3); k.r(125, 420 - 26 * up, 120, 110, 12, '#dfe9e5', '#8fa79e', 4); k.l(185, 420 - 26 * up, 185, 392 - 26 * up, '#7c918a', 14); k.l(185, 390 - 26 * up, 262, 390 - 26 * up, '#7c918a', 14); k.c(262, 380 - 26 * up, 13, P.ink); k.t('the drum follows the crank', 185, 590, 26, P.muted, 600);
    } }; });

  /* from above: 11 result shafts round the drum (Type I); first the setting, a moment later the carry tooth */
  demo('bell', ({ ctx, W, H, P }) => { const k = kit(ctx, P), X = 400, Y = 330, R = 235, LAG = 62, N = 11;
    return { dur: 9, loop: 1.6, draw(t) { ctx.clearRect(0, 0, W, H); ctx.save(); ctx.translate(120, 0); const phi = -30 + clamp((t - .7) / 7.4) * 395, v = Array(N).fill(0).map((_, j) => j < 8 ? 9 : 0), flag = Array(N + 1).fill(false); const ang = j => 20 * j + 30;
      for (let j = 0; j < N; j++) { const add = clamp((phi - 20 * j) / 10), car = clamp((phi - LAG - 20 * j) / 10); if (j === 0) { v[0] = 9 + add; if (add >= 1) flag[1] = car < 0 ? 0 : true; } else if (flag[j] && car > 0) { const was = v[j]; v[j] = was + car; if (was === 9 && car >= 1) flag[j + 1] = true; } }
      k.c(X, Y, 150, '#eef4f1', '#8fa79e', 5); const a1 = (phi + 30) * D, a2 = (phi - LAG + 30) * D;
      ctx.beginPath(); ctx.moveTo(X, Y); ctx.arc(X, Y, 166, a1 - .5, a1); ctx.closePath(); ctx.fillStyle = '#8ccbb4'; ctx.fill(); k.l(X, Y, X + 184 * Math.cos(a2), Y + 184 * Math.sin(a2), P.amber, 15); k.c(X, Y, 34, P.ink);
      for (let j = 0; j < 17; j++) { const u = (j < 11 ? ang(j) : 30 + 200 + 30 + (j - 11) * 20) * D, x = X + R * Math.cos(u), y = Y + R * Math.sin(u); if (j < N) { const hot = flag[j] && Math.floor(v[j] + .01) === (j < 8 ? 9 : 0); k.c(x, y, 38, hot ? '#ffe9bd' : '#fff', hot ? P.amber : P.green, hot ? 7 : 4); k.t(Math.floor(v[j] + .01) % 10, x, y + 2, 40, P.ink, 750); } else k.c(x, y, 30, '#f6f9f8', '#b9ccc4', 3); }
      k.t('99,999,999 + 1', 780, 90, 50, P.ink, 780, 'left'); const num = v.map(x => Math.floor(x + .01) % 10).reverse().join('').replace(/^0+(?=\d)/, ''); k.t(num.replace(/\B(?=(\d{3})+$)/g, ','), 780, 166, 60, P.green, 780, 'left');
      k.r(780, 250, 44, 44, 10, '#8ccbb4'); k.t('Drum teeth first: add the set number', 846, 273, 31, P.body, 600, 'left'); k.r(780, 326, 44, 44, 10, P.amber); k.t('Then the carry tooth: one more step', 846, 349, 31, P.body, 600, 'left'); k.r(780, 402, 44, 44, 22, '#ffe9bd', P.amber, 6); k.t('Digit before went 9 to 0: carry is set', 846, 425, 31, P.body, 600, 'left'); k.t('Eleven result digits around the drum, ones first', 780, 520, 29, P.muted, 500, 'left'); k.t('The other six shafts count the turns', 780, 566, 29, P.muted, 500, 'left'); ctx.restore();
    } }; });
})();
