/* Animations of this deck. Every number on the canvas comes from the constants at the top of its demo. */
(() => {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const box = (c, x, y, w, h, r, fill, stroke, lw = 5) => {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  };
  const text = (c, s, x, y, size, color, o = {}) => {
    c.font = `${o.w || 500} ${size}px ${o.font || '"Inter","Noto Sans TC",sans-serif'}`;
    c.textAlign = o.a || 'left'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y);
  };
  const dot = (c, x, y, r, fill, stroke, lw = 5) => {
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  };
  const line = (c, pts, color, lw) => {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
    c.strokeStyle = color; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke();
  };
  const INK = '#142b28', GOLD = '#e8b04a';

  /* A plain blob person in a 200 × 200 box; rock = after the edit. */
  const person = (c, x, y, s, rock) => {
    c.save(); c.beginPath(); c.rect(x, y, 200 * s, 200 * s); c.clip(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#edf4fc'; c.fillRect(0, 0, 200, 200);
    c.fillStyle = '#c6dcf3'; for (let i = 0; i < 5; i++) c.fillRect(6 + i * 44, 0, 14, 200);         // curtain
    const O = () => { c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
    if (rock) for (const [a, b, r] of [[58, 70, 28], [48, 100, 26], [56, 128, 22], [142, 70, 28], [152, 100, 26], [144, 128, 22], [76, 44, 28], [124, 44, 28], [100, 34, 30]]) dot(c, a, b, r, INK);
    c.beginPath(); c.moveTo(34, 206); c.quadraticCurveTo(36, 150, 82, 146); c.lineTo(118, 146); c.quadraticCurveTo(164, 150, 166, 206); c.closePath();
    c.fillStyle = rock ? '#33413e' : '#087d66'; c.fill(); O();
    if (rock) {
      c.beginPath(); c.moveTo(84, 148); c.lineTo(100, 200); c.lineTo(116, 148); c.closePath(); c.fillStyle = '#b3364a'; c.fill(); O();
      for (const [a, b] of [[60, 164], [54, 182], [140, 164], [146, 182], [72, 180], [128, 180]]) dot(c, a, b, 4, GOLD);
    }
    c.beginPath(); c.roundRect(88, 122, 24, 30, 8); c.fillStyle = '#f3dba8'; c.fill(); O();
    c.beginPath(); c.ellipse(100, 92, 36, 42, 0, 0, 7); c.fillStyle = '#fff7e6'; c.fill(); O();
    if (rock) {
      for (const [a, b, r] of [[78, 56, 16], [100, 50, 17], [122, 56, 16]]) dot(c, a, b, r, INK);
      c.beginPath(); c.roundRect(68, 80, 28, 20, 8); c.roundRect(104, 80, 28, 20, 8); c.fillStyle = INK; c.fill(); line(c, [[94, 86], [106, 86]], INK, 5);
      line(c, [[76, 86], [84, 86]], '#8aa39c', 4); line(c, [[112, 86], [120, 86]], '#8aa39c', 4);
      line(c, [[88, 114], [112, 114]], INK, 5);
    } else {
      c.beginPath(); c.moveTo(66, 78); c.quadraticCurveTo(68, 44, 104, 46); c.quadraticCurveTo(136, 50, 134, 80); c.quadraticCurveTo(116, 62, 66, 78); c.fillStyle = INK; c.fill(); O();
      dot(c, 86, 92, 4.5, INK); dot(c, 114, 92, 4.5, INK);
      c.beginPath(); c.arc(100, 104, 12, .3, 2.84); O();
    }
    c.restore();
  };

  /* ---------- the workflow as a loop ---------- */
  demo('loop', ({ ctx: c, W, H, P }) => {
    const cx = W / 2, cy = 330, rx = 600, ry = 220;
    const S = [
      ['Save', 'Google Drive', 'Models, settings, code', P.amber, P.amberBg],
      ['Run', 'Google Colab', 'GPU, TPU by the hour', P.green, P.greenBg],
      ['Get', 'Open models, tools', 'Hugging Face, GitHub', P.blue, P.blueBg],
      ['Link', 'ComfyUI + Gemini', 'One node after another', P.violet, P.violetBg],
      ['Code', 'Python', 'Make it code, then tune', P.rose, P.roseBg],
    ].map((s, i) => { const a = -Math.PI / 2 + (i - .5) * 2 * Math.PI / 5 - .02; return { s, a, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }; });
    return { dur: 7, draw(t) {
      c.clearRect(0, 0, W, H);
      const u = t / 7 * 5, a0 = S[0].a, a = a0 + Math.min(u, 5) * 2 * Math.PI / 5;
      c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.strokeStyle = P.line; c.lineWidth = 14; c.stroke();
      c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, a0, Math.max(a, a0 + .001)); c.strokeStyle = P.green; c.lineWidth = 14; c.lineCap = 'round'; c.stroke();
      for (const e of [.5, 1.5, 2.5, 3.5, 4.5]) if (u > e) {                                  // arrow heads
        const b = a0 + e * 2 * Math.PI / 5, x = cx + rx * Math.cos(b), y = cy + ry * Math.sin(b), d = Math.atan2(ry * Math.cos(b), -rx * Math.sin(b));
        line(c, [[x - 26 * Math.cos(d - .6), y - 26 * Math.sin(d - .6)], [x, y], [x - 26 * Math.cos(d + .6), y - 26 * Math.sin(d + .6)]], P.green, 12);
      }
      text(c, 'Your own fine-tuning workflow', cx, cy - 26, 48, P.ink, { a: 'center', w: 750 });
      text(c, 'Shut down anytime, pick up next time', cx, cy + 34, 32, P.muted, { a: 'center' });
      S.forEach((q, i) => {
        const on = u >= i - .02, k = ease((u - i) * 4 + .3), [ch, name, sub, col, bg] = q.s;
        box(c, q.x - 208, q.y - 62, 416, 124, 24, on ? bg : '#fff', on ? col : P.line, 5);
        dot(c, q.x - 156, q.y, 34 + 4 * Math.sin(Math.PI * clamp(k)), on ? col : P.line); text(c, ch, q.x - 156, q.y + 2, 24, '#fff', { a: 'center', w: 750 });
        text(c, name, q.x - 108, q.y - 20, name.length > 13 ? 30 : 32, P.ink, { w: 700 }); text(c, sub, q.x - 108, q.y + 26, 26, P.muted);
      });
      if (u < 5) dot(c, cx + rx * Math.cos(a), cy + ry * Math.sin(a), 18, GOLD, P.ink);
    } };
  });

  /* ---------- how long 600 compute units last ---------- */
  demo('burn', ({ ctx: c, W, H, P }) => {
    const U = 600, R = [['T4', 1.41, P.green], ['L4', 1.71, P.green], ['TPU v5e-1', 3.28, P.blue], ['TPU v6e-1', 3.37, P.blue], ['A100', 7.52, P.rose]];
    const max = U / R[0][1], x0 = 250, w = 1080, dur = 7;
    return { dur, draw(t) {
      const h = max * t / dur;
      c.clearRect(0, 0, W, H);
      R.forEach(([n, r, col], i) => {
        const y = 30 + i * 108, end = U / r, now = Math.min(h, end), left = Math.max(0, U - r * h), done = h >= end - 1e-9;
        text(c, n, x0 - 24, y + 34, 34, P.ink, { a: 'right', w: 700 });
        box(c, x0, y, w, 68, 12, P.gray);
        box(c, x0, y, Math.max(4, w * now / max), 68, 12, col);
        if (!done) { const x = x0 + w * now / max; dot(c, x, y + 34, 22, GOLD, P.ink); }
        text(c, done ? `${end.toFixed(0)} hours` : `${left.toFixed(0)} units left`, x0 + w + 28, y + 34, 36, done ? col : P.muted, { w: 700 });
      });
      text(c, `Running for ${h.toFixed(0)} hours`, x0, H - 34, 34, P.muted, { w: 600 });
    } };
  });

  /* ---------- before / after ---------- */
  demo('wipe', ({ ctx: c, W, H, P }) => ({ dur: 5, draw(t) {
    const s = 3, x = (W - 600) / 2, y = 6, keys = [[0, 1], [1, 1], [2.6, 0], [3.4, 0], [5, .5]];
    let k = keys.findIndex(q => q[0] >= t); k = Math.max(1, k < 0 ? 4 : k);
    const [a, b] = [keys[k - 1], keys[k]], f = a[1] + (b[1] - a[1]) * ease((t - a[0]) / (b[0] - a[0])), px = x + 600 * f;
    c.clearRect(0, 0, W, H);
    person(c, x, y, s, true);
    c.save(); c.beginPath(); c.rect(x, y, 600 * f, 600); c.clip(); person(c, x, y, s, false); c.restore();
    box(c, x, y, 600, 600, 16, null, P.ink, 6);
    line(c, [[px, y], [px, y + 600]], '#fff', 12); line(c, [[px, y], [px, y + 600]], P.ink, 5);
    dot(c, px, y + 490, 30, GOLD, P.ink, 6); line(c, [[px - 8, y + 480], [px - 18, y + 490], [px - 8, y + 500]], P.ink, 5); line(c, [[px + 8, y + 480], [px + 18, y + 490], [px + 8, y + 500]], P.ink, 5);
    text(c, 'Original', x - 26, y + 300, 38, P.green, { a: 'right', w: 700 }); text(c, 'Edited', x + 626, y + 300, 38, P.violet, { w: 700 });
  } }));

  /* ---------- a ComfyUI graph running node by node ---------- */
  demo('graph', ({ ctx: c, W, H, P }) => {
    // id: [title, note, x, y, w, h, inputs, seconds on stage, colour]
    const N = {
      unet: ['Load Diffusion Model', 'Qwen-Image-Edit', 10, 20, 340, 104, [], 1, 'blue'],
      clip: ['Load CLIP', 'Text encoder', 10, 164, 340, 104, [], .7, 'blue'],
      vae: ['Load VAE', '', 10, 308, 340, 76, [], .4, 'blue'],
      img: ['Load Image', '', 10, 424, 340, 216, [], .4, 'amber'],
      lora: ['LoRA', 'Lightning: fewer steps', 440, 20, 330, 104, ['unet'], .5, 'blue'],
      enc: ['Text Encode', 'Reads prompt + image', 440, 184, 330, 104, ['clip', 'vae', 'img'], .7, 'green'],
      lat: ['VAE Encode', 'Image to latent', 440, 348, 330, 104, ['vae', 'img'], .5, 'rose'],
      ks: ['KSampler', 'Denoises step by step', 860, 90, 350, 210, ['lora', 'enc', 'lat'], 1.8, 'violet'],
      dec: ['VAE Decode', 'Latent back to image', 860, 500, 350, 104, ['vae', 'ks'], .5, 'rose'],
      out: ['Save Image', '', 1310, 150, 370, 440, ['dec'], .6, 'amber'],
    };
    const T = {}; let clock = .3;                                       // a node starts once all of its inputs are done
    for (const id in N) { T[id] = [clock, clock + N[id][7]]; clock = T[id][1] + .12; }
    const y1 = n => n[3] + 32;
    return { dur: clock + .3, draw(t) {
      c.clearRect(0, 0, W, H);
      for (const id in N) N[id][6].forEach((from, i) => {
        const a = N[from], b = N[id], ax = a[2] + a[4], ay = y1(a), bx = b[2], by = b[3] + (b[6].length > 1 ? 24 + i * (b[5] > 150 ? 50 : 28) : 32), m = Math.max(46, (bx - ax) / 2), down = from === 'ks', under = from === 'vae' && id === 'dec';
        const f = clamp((t - T[id][0] + .12) / .3);
        const path = () => { c.beginPath(); if (down) { c.moveTo(a[2] + a[4] / 2, a[3] + a[5]); c.lineTo(b[2] + b[4] / 2, b[3]); return; }
          c.moveTo(ax, ay); under ? c.bezierCurveTo(ax + 40, 640, bx - 200, 580, bx, by) : c.bezierCurveTo(ax + m, ay, bx - m, by, bx, by); };
        path(); c.strokeStyle = P.line; c.lineWidth = 7; c.stroke();
        if (f > 0) { path(); c.setLineDash([f * 1500, 3000]); c.strokeStyle = P[a[8]]; c.lineWidth = 7; c.stroke(); c.setLineDash([]); }
      });
      for (const id in N) {
        const [ti, no, x, y, w, h, , , k] = N[id], [s, e] = T[id], run = t >= s && t < e, done = t >= e, col = P[k];
        box(c, x, y, w, h, 16, done || run ? P[k + 'Bg'] : '#fff', done || run ? col : '#b9cbc5', run ? 9 : 5);
        text(c, ti, x + 22, y + 34, 27, P.ink, { w: 700 });
        if (no) text(c, no, x + 22, y + 74, 25, P.muted);
        if (id === 'ks') {
          const p = clamp((t - s) / (e - s)), q = 24;                  // latent turning from noise into a picture
          box(c, x + 22, y + 106, w - 44, 22, 11, '#fff', '#dccff2', 3); if (p > 0) box(c, x + 22, y + 106, Math.max(22, (w - 44) * p), 22, 11, col);
          for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { const r = (Math.sin(i * 12.9 + j * 78.2 + 3) * 43758.5) % 1, v = Math.abs(r) * (1 - p) + p * (.25 + .5 * (Math.abs(i - 5.5) < 3)); c.fillStyle = `rgba(106,69,176,${.12 + .8 * v})`; c.fillRect(x + 26 + i * 25, y + 144 + j * 26, q - 2, q - 2); }
        }
        if (id === 'img') person(c, x + 98, y + 60, .72, false);
        if (id === 'out') { c.fillStyle = '#fff'; c.fillRect(x + 25, y + 70, 320, 320); if (done) person(c, x + 25, y + 70, 1.6, true); box(c, x + 25, y + 70, 320, 320, 8, null, done ? P.ink : P.line, 4); }
      }
    } };
  });

  /* ---------- three ways to the first picture ---------- */
  demo('race', ({ ctx: c, W, H, P }) => {
    const R = [
      ['Read straight from Drive', [['Load model and draw', 900, P.rose]]],
      ['Copy from Drive to the local disk first', [['Copy', 550, P.amber], ['Draw', 50, P.green]]],
      ['Download from Hugging Face', [['Download', 95, P.blue], ['Draw', 50, P.green]]],
    ];
    const x0 = 20, w = 1400, max = 900, dur = 9, X = s => x0 + w * s / max;
    const snail = (x, y) => { c.save(); c.translate(x, y);
      c.beginPath(); c.moveTo(-60, 30); c.lineTo(44, 30); c.quadraticCurveTo(66, 26, 58, -4); c.quadraticCurveTo(44, -18, 34, 2); c.quadraticCurveTo(30, 12, 10, 12); c.lineTo(-40, 14); c.closePath(); c.fillStyle = '#f3dba8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
      dot(c, -14, -4, 30, '#f2c9cf', INK); c.beginPath(); for (let a = 0; a < 11; a += .2) c.lineTo(-14 + (3 + a * 1.8) * Math.cos(a), -4 + (3 + a * 1.8) * Math.sin(a)); c.lineWidth = 4; c.strokeStyle = P.rose; c.stroke();
      line(c, [[44, -10], [40, -32]], INK, 4); line(c, [[54, -10], [60, -30]], INK, 4); dot(c, 40, -34, 5, INK); dot(c, 60, -32, 5, INK); c.restore(); };
    const cart = (x, y) => { c.save(); c.translate(x, y); box(c, -58, -30, 78, 44, 6, '#fff7e6', INK); line(c, [[-58, -12], [20, -12]], P.amber, 5); box(c, 20, -18, 38, 32, 8, P.amber, INK); box(c, 32, -11, 18, 13, 3, '#fff'); dot(c, -36, 20, 12, '#fff', INK); dot(c, 34, 20, 12, '#fff', INK); c.restore(); };
    const rocket = (x, y) => { c.save(); c.translate(x, y);
      c.beginPath(); c.moveTo(-44, -10); c.lineTo(-70, 0); c.lineTo(-44, 10); c.closePath(); c.fillStyle = GOLD; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-14, 16 * s); c.lineTo(-44, 34 * s); c.lineTo(-40, 10 * s); c.closePath(); c.fillStyle = P.rose; c.fill(); c.stroke(); }
      c.beginPath(); c.moveTo(-44, -18); c.lineTo(14, -18); c.quadraticCurveTo(48, -14, 60, 0); c.quadraticCurveTo(48, 14, 14, 18); c.lineTo(-44, 18); c.closePath(); c.fillStyle = '#c6dcf3'; c.fill(); c.stroke(); dot(c, 14, 0, 9, '#fff', INK, 4); c.restore(); };
    const who = [snail, cart, rocket];
    return { dur, draw(t) {
      const s = max * t / dur;
      c.clearRect(0, 0, W, H);
      for (let v = 0; v <= 900; v += 150) { line(c, [[X(v), 8], [X(v), H - 62]], P.line, 3); text(c, v + '\x20s', X(v), H - 34, 26, P.muted, { a: v ? 'center' : 'left' }); }
      R.forEach(([name, parts], i) => {
        const y = 14 + i * 186, all = parts.reduce((q, p) => q + p[1], 0); let from = 0;
        c.fillStyle = '#fff'; c.fillRect(x0 - 4, y, 460, 48); text(c, name, x0, y + 26, 34, P.ink, { w: 700 });
        for (const [lab, d, col] of parts) {
          const to = Math.min(from + d, Math.max(from, s)); if (to > from) box(c, X(from), y + 62, X(to) - X(from), 72, 8, col);
          if (s >= from + d && w * d / max > 240) text(c, `${lab} ${d} s`, X(from + d / 2), y + 98, 32, '#fff', { a: 'center', w: 700 });
          from += d;
        }
        if (s >= all) {
          text(c, `${all} s`, X(all) + 22, y + 98, 46, P.ink, { w: 780 });
          const tx = X(all) + 22 + c.measureText(`${all} s`).width + 20;
          if (parts.length > 1) text(c, '=\x20' + parts.map(p => `${p[0]} ${p[1]}`).join('\x20+\x20'), tx, y + 98, 32, P.muted);
        } else who[i](X(s) + 40, y + 96);
      });
    } };
  });

  /* ---------- where the model sits in the first, restarted and following runs ---------- */
  demo('again', ({ ctx: c, W, H, P }) => {
    const n = 12, C = [['Google Drive', 'Cloud', P.amber, P.amberBg], ['Colab local disk', 'Keeps files once read', P.blue, P.blueBg], ['Memory and GPU', 'Models in ComfyUI', P.green, P.greenBg]];
    const runs = [['First time', 900, P.rose, 0, 4.4], ['Restart ComfyUI, run again', 150, P.amber, 5, 7], ['On to the next picture', 4.5, P.green, 7.6, 8.2]];
    const cw = 330, gx = 410, bx = i => 10 + i * gx, slot = (col, j) => [bx(col) + 45 + j % 4 * 62, 150 + (j / 4 | 0) * 78];
    const chip = ([x, y], a = 1) => { c.globalAlpha = a; box(c, x, y, 52, 60, 8, P.violet, INK, 4); c.globalAlpha = 1; };
    const mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    return { dur: 8.8, draw(t) {
      c.clearRect(0, 0, W, H);
      C.forEach(([a, b, col, bg], i) => { box(c, bx(i), 10, cw, 400, 22, bg, col); text(c, a, bx(i) + cw / 2, 56, 34, P.ink, { a: 'center', w: 700 }); text(c, b, bx(i) + cw / 2, 102, 26, P.muted, { a: 'center' }); });
      for (const i of [0, 1]) { const e = bx(i + 1) - 12; line(c, [[bx(i) + cw + 14, 210], [e, 210]], P.muted, 8); line(c, [[e - 14, 196], [e, 210], [e - 14, 224]], P.muted, 8); }
      for (let j = 0; j < n; j++) {
        chip(slot(0, j));
        const f = clamp((t - runs[0][3] - j * .24) / .8), g = clamp((t - runs[0][3] - .8 - j * .24) / .8), r = clamp((t - runs[1][3] - .3 - j * .09) / .6);
        if (f > 0) chip(mix(slot(0, j), slot(1, j), ease(f)));
        if (t < 4.7) { if (g > 0) chip(mix(slot(1, j), slot(2, j), ease(g))); }
        else if (t < 5) chip(slot(2, j), 1 - (t - 4.7) / .3);           // restart: memory is emptied
        else if (r > 0) chip(mix(slot(1, j), slot(2, j), ease(r)));
      }
      const x0 = 1250;
      runs.forEach(([name, sec, col, a, b], i) => {
        const y = 14 + i * 140, p = clamp((t - a) / (b - a)); if (t < a) return;
        text(c, name, x0, y + 24, 30, P.ink, { w: 700 });
        text(c, `${sec < 10 ? (sec * p).toFixed(1) : Math.round(sec * p)} s`, x0, y + 82, 60, col, { w: 780 });
      });
      line(c, [[x0 - 28, 14], [x0 - 28, 406]], P.line, 4);
    } };
  });
})();
