/* The demos of this deck. Everything on screen is computed here. */

/* ---------- small drawing helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, u) => a + (b - a) * u;
function pen(ctx, P) {
  return {
    box(x, y, w, h, fill, stroke, r = 12, lw = 3) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } },
    text(s, x, y, { size = 28, color = P.ink, align = 'center', weight = 600, mono = false, alpha = 1 } = {}) { ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${weight} ${size}px ${mono ? P.mono : P.sans}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore(); },
    line(pts, color, lw = 4, dash = []) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]); },
    dot(x, y, r, color, ring) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); if (ring) { ctx.lineWidth = 4; ctx.strokeStyle = ring; ctx.stroke(); } },
    arrow(x0, y0, x1, y1, color, lw = 5) { const a = Math.atan2(y1 - y0, x1 - x0), L = 18; this.line([[x0, y0], [x1 - L * .8 * Math.cos(a), y1 - L * .8 * Math.sin(a)]], color, lw); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - L * Math.cos(a - .45), y1 - L * Math.sin(a - .45)); ctx.lineTo(x1 - L * Math.cos(a + .45), y1 - L * Math.sin(a + .45)); ctx.fillStyle = color; ctx.fill(); },
    /* draw f() with opacity a */
    fade(a, f) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); },
  };
}

/* ---------- Fibonacci numbers as squares, each one as wide as the two before it ---------- */
demo('fib', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), n = 8, f = [0, 1]; while (f.length <= n) f.push(f.at(-1) + f.at(-2));
  const cols = [[P.greenBg, P.green], [P.blueBg, P.blue], [P.amberBg, P.amber], [P.violetBg, P.violet]], sq = [];
  let x0 = 0, y0 = 0, x1 = 0, y1 = 0;                                       // the rectangle covered so far
  for (let k = 1; k <= n; k++) {
    const s = f[k]; let x, y, side = (k - 1) % 4;                           // right, up, left, down
    if (k === 1) { x = 0; y = 0; } else if (side === 1) { x = x1; y = y1 - s; } else if (side === 2) { x = x1 - s; y = y0 - s; } else if (side === 3) { x = x0 - s; y = y0; } else { x = x0; y = y1; }
    sq.push({ x, y, s, side }); if (k === 1) { x1 = y1 = s; } else { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + s); y1 = Math.max(y1, y + s); }
  }
  const u = Math.min((W - 20) / (x1 - x0), (H - 20) / (y1 - y0)), ox = (W - u * (x1 - x0)) / 2 - x0 * u, oy = (H - u * (y1 - y0)) / 2 - y0 * u;
  return { dur: 5.4, draw(t) {
    ctx.clearRect(0, 0, W, H);
    sq.forEach(({ x, y, s, side }, k) => {
      const a = ease((t - k * .5) / .45); if (a <= 0) return; const [bg, c] = cols[k % 4], X = ox + x * u, Y = oy + y * u, S = s * u;
      g.fade(a, () => { g.box(X + 2, Y + 2, S - 4, S - 4, bg, c, 4, 3); if (S > 24) g.text(s, X + S / 2, Y + S / 2 + 2, { size: Math.min(110, Math.max(24, S * .4)), color: c, weight: 750 }); });
      // a quarter circle through the square, drawn along the spiral
      const b = clamp((t - k * .5 - .1) / .45); if (b <= 0) return;
      const [cx, cy, a0] = [[X + S, Y, Math.PI], [X, Y, Math.PI / 2], [X, Y + S, 0], [X + S, Y + S, -Math.PI / 2]][side];
      ctx.beginPath(); ctx.arc(cx, cy, S, a0, a0 - Math.PI / 2 * b, true); ctx.strokeStyle = P.rose; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    });
  } };
});

/* ---------- induction: the first domino falls, and each one hits the next ---------- */
demo('dominoes', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), n = 12, gap = 122, w = 34, h = 210, x0 = 100, base = 300, gapT = .34, start = 1.3;
  const names = k => k < 6 ? String(k) : ['…', 'k', 'k+1', '…', '…', '…'][k - 6];
  // each domino would fall flat, but it leans on the next one: its top corner cannot pass that one's left face
  const angles = t => {
    const a = Array(n + 1).fill(0);
    for (let k = n - 1; k >= 0; k--) {
      const u = clamp((t - start - k * gapT) / .85), free = Math.PI / 2 * u * u, b = a[k + 1];
      a[k] = k === n - 1 ? free : Math.min(free, b + Math.asin((gap * Math.cos(b) - w) / h));
    }
    return a;
  };
  return { dur: 7.4, draw(t) {
    ctx.clearRect(0, 0, W, H);
    g.line([[20, base], [W - 20, base]], P.ink, 5);
    const fall = angles(t);
    for (let k = n - 1; k >= 0; k--) {
      const a = fall[k], X = x0 + k * gap, down = a > .3, c = k === 0 ? [P.roseBg, P.rose] : down ? [P.greenBg, P.green] : [P.blueBg, P.blue];
      ctx.save(); ctx.translate(X + w / 2, base - 3); ctx.rotate(a); g.box(-w, -h, w, h, c[0], c[1], 7, 4); ctx.restore();
      g.text(names(k), X, base + 40, { size: 32, color: c[1], weight: 750 });
    }
    // the finger
    const p = t < start ? ease(t / start) : 1, back = ease((t - start - .3) / .6), fx = lerp(-60, x0 - w / 2 - 6, p) - back * 160, fy = base - h + 26;
    g.box(fx - 74, fy - 15, 74, 30, '#f7d9c4', P.ink, 15, 4);
    g.text('zero', x0 - 30, base + 88, { size: 34, color: P.rose, mono: true, weight: 700, align: 'left' });
    // the step from k to k+1
    const s = ease((t - start - 7.4 * gapT) / .5), A = x0 + 7 * gap, B = x0 + 8 * gap;
    g.fade(s, () => { g.line([[A, base + 70], [A, base + 88], [B, base + 88], [B, base + 82]], P.amber, 5); g.arrow(B, base + 88, B, base + 64, P.amber, 5); g.text('succ k ih', (A + B) / 2, base + 124, { size: 34, color: P.amber, mono: true, weight: 700 }); });
  } };
});

/* ---------- two staircases 1 + 2 + … + n make an n by n+1 rectangle ---------- */
demo('stairs', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), n = 6, u = 60, y0 = 496, L = 210, R = 1040;
  const cell = (x, y, bg, c) => g.box(x + 2, y + 2, u - 4, u - 4, bg, c, 8, 3);
  return { dur: 6.6, draw(t) {
    ctx.clearRect(0, 0, W, H);
    // columns of height 1..n, one after the other
    for (let c = 0; c < n; c++) { const a = ease((t - c * .3) / .35); for (let r = 0; r <= c; r++) g.fade(a, () => cell(L + c * u, y0 - (r + 1) * u, P.greenBg, P.green)); if (a > 0) g.fade(a, () => g.text(c + 1, L + c * u + u / 2, y0 + 30, { size: 30, color: P.green, weight: 700 })); }
    // the second copy turns by 180 degrees and slides in
    const m = ease((t - 3) / 1.8), born = ease((t - 2.2) / .5), ang = Math.PI * m;
    const cx = L + n * u / 2, cy = y0 - n * u / 2, sx = lerp(R + n * u / 2, cx, m), sy = lerp(cy, cy - u, m);
    g.fade(born, () => { ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang); for (let c = 0; c < n; c++) for (let r = 0; r <= c; r++) cell(-n * u / 2 + c * u, n * u / 2 - (r + 1) * u, P.amberBg, P.amber); ctx.restore(); });
    g.fade((t - 5) / .5, () => {
      const top = y0 - (n + 1) * u, right = L + n * u;
      g.line([[right + 26, top + 4], [right + 26, y0 - 4]], P.ink, 4); g.text('n + 1', right + 46, (top + y0) / 2, { size: 38, align: 'left', weight: 750 });
      g.line([[L + 4, top - 18], [right - 4, top - 18]], P.ink, 4); g.text('n', (L + right) / 2, top - 46, { size: 38, weight: 750 });
      g.text('two staircases', R - 100, 180, { size: 40, align: 'left', weight: 750 });
      g.text(`2 × (1 + 2 + … + ${n}) = ${2 * n * (n + 1) / 2} squares`, R - 100, 250, { size: 36, align: 'left', color: P.green, weight: 650 });
      g.text('one rectangle', R - 100, 350, { size: 40, align: 'left', weight: 750 });
      g.text(`${n} × ${n + 1} = ${n * (n + 1)} squares`, R - 100, 420, { size: 36, align: 'left', color: P.amber, weight: 650 });
    });
  } };
});

/* ---------- 3 - 5 on the natural numbers: a frog that cannot jump below 0 ---------- */
demo('subtract', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), X = v => 560 + v * 190, base = 300, at = [3, 2, 1, 0, 0, 0];
  const frog = (x, y, squash) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + squash * .15, 1 - squash * .2);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(s * 44, -12, 22, 13, 0, 0, 7); ctx.fillStyle = '#9fd3bd'; ctx.fill(); ctx.stroke(); });
    ctx.beginPath(); ctx.ellipse(0, -40, 52, 40, 0, 0, 7); ctx.fillStyle = '#bfe0d3'; ctx.fill(); ctx.stroke();
    [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(s * 24, -78, 17, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); g.dot(s * 24 - 3, -78, 7, P.ink); });
    ctx.beginPath(); ctx.arc(0, -44, 20, .25, Math.PI - .25); ctx.stroke(); ctx.restore();
  };
  return { dur: 7.2, draw(t) {
    ctx.clearRect(0, 0, W, H);
    g.arrow(X(0), base, X(5.7), base, P.ink, 6); g.line([[X(0), base - 90], [X(0), base + 6]], P.rose, 12);
    [-2, -1].forEach(v => { g.line([[X(v), base - 8], [X(v), base + 8]], '#b9c8c3', 4); g.text('−' + -v, X(v), base + 48, { size: 36, color: '#8ba19a', weight: 600 }); });
    g.line([[X(-2.5), base], [X(0) - 8, base]], '#b9c8c3', 4, [10, 12]);
    g.text('not in Nat', X(-1.5), base + 98, { size: 28, color: P.muted, weight: 600 });
    for (let v = 0; v <= 5; v++) { g.line([[X(v), base - 12], [X(v), base + 12]], P.ink, 5); g.text(v, X(v), base + 48, { size: 38, weight: 750 }); }
    const k = Math.min(4, Math.floor(Math.max(0, t - .8))), u = t < .8 ? 0 : clamp((t - .8 - k) / .7), jumps = t < .8 ? 0 : Math.min(5, k + (u >= 1 ? 1 : 0));
    const a = at[k], b = at[k + 1], blocked = a === b, y = base - 8 - Math.sin(Math.PI * u) * (blocked ? 46 : 100), x = blocked ? X(0) + 0 : lerp(X(a), X(b), ease(u));
    frog(x + (blocked ? 0 : 0), y, u === 0 || u >= 1 ? 0 : Math.max(0, .35 - Math.sin(Math.PI * u)));
    for (let i = 0; i < 5; i++) { const on = i < jumps, stuck = i > 2; g.box(X(3) + 20 + i * 92, 20, 78, 62, on ? (stuck ? P.roseBg : P.greenBg) : '#fff', on ? (stuck ? P.rose : P.green) : P.line, 12); g.text('−1', X(3) + 59 + i * 92, 52, { size: 32, color: on ? (stuck ? P.rose : P.green) : '#a9bab5', weight: 750 }); }
    g.fade((t - 6) / .6, () => { g.text('3 - 5 = 0', 40, 50, { size: 52, align: 'left', mono: true, weight: 750, color: P.rose }); g.text('in Nat', 372, 52, { size: 34, align: 'left', color: P.muted }); });
  } };
});

/* ---------- 1, 3, 5, … wrap around a corner and keep making squares ---------- */
demo('squares', ({ ctx, W, H, P }) => {
  const g = pen(ctx, P), n = 7, u = 80, x0 = 70, y0 = 590, cols = [[P.greenBg, P.green], [P.blueBg, P.blue], [P.amberBg, P.amber], [P.violetBg, P.violet]];
  return { dur: 7.4, draw(t) {
    ctx.clearRect(0, 0, W, H); let done = 0;
    for (let k = 0; k < n; k++) {
      const [bg, c] = cols[k % 4], cells = []; for (let r = 0; r <= k; r++) cells.push([k, r]); for (let q = k - 1; q >= 0; q--) cells.push([q, k]);
      cells.forEach(([q, r], i) => { const a = ease((t - k * 1 - i * .05) / .25); g.fade(a, () => g.box(x0 + q * u + 3, y0 - (r + 1) * u + 3, u - 6, u - 6, bg, c, 10, 3)); });
      if (t > k * 1 + .1) done = k + 1;
      g.fade((t - k * 1 - .1) / .3, () => g.text(2 * k + 1, x0 + k * u + u / 2, y0 - k * u - u / 2 + 2, { size: 36, color: c, weight: 750 }));
    }
    const odd = Array.from({ length: done }, (_, k) => 2 * k + 1);
    g.text((odd.join(' + ') || '0') + (done > 1 ? ` = ${done * done}` : ''), W / 2, 640, { size: 36, weight: 700 });
    if (done > 1) g.text(`${done} × ${done}`, W / 2, 684, { size: 30, color: P.muted, weight: 600 });
  } };
});
