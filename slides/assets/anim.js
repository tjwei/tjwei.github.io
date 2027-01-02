/* Animations for the decks under /slides/. Load after deck.js, then load the deck's own demos.js.
   <canvas data-demo="name" width="1000" height="600"></canvas>   (any element works, canvas gets a 2D context)
   demo('name', ({el, ctx, W, H, P}) => ({ dur: 6, draw(t, step) { ... } }))
     dur    seconds; draw(t) paints the picture at time t, 0 ≤ t ≤ dur
     loop   seconds to rest on the last frame before starting again (leave out: play once)
     reset  called before each run (for simulations that keep state)
     final  paints the finished picture; default draw(dur)
     step   how many data-step groups of the slide are showing
   A demo plays while its slide is on screen; click it to replay. Print, overview, leaving the slide and
   "reduce motion" all show the finished picture, so nothing is lost on paper. */
(() => {
  const demos = {}, live = new Map(), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const P = { ink: '#142b28', body: '#2b423e', muted: '#56716a', line: '#dbe8e2', green: '#087d66', greenBg: '#eaf6f1', blue: '#1d5fae', blueBg: '#edf4fc', amber: '#a85a00', amberBg: '#fff7e6', rose: '#b3364a', roseBg: '#fdf0f1', violet: '#6a45b0', violetBg: '#f4effc', gray: '#f6f9f8', white: '#fff', sans: '"Inter","Noto Sans TC",sans-serif', mono: '"JetBrains Mono",monospace' };
  window.demo = (name, make) => { demos[name] = make; };
  const steps = s => new Set([...s.querySelectorAll('[data-step].shown')].map(e => e.dataset.step)).size;
  const allSteps = s => new Set([...s.querySelectorAll('[data-step]')].map(e => e.dataset.step)).size;

  const get = el => {
    if (live.has(el)) return live.get(el);
    const make = demos[el.dataset.demo]; if (!make) return null;
    let ctx = null, W = 0, H = 0;
    if (el.tagName === 'CANVAS') {
      W = el.width; H = el.height; const k = 1.5;
      el.width = W * k; el.height = H * k; el.style.aspectRatio = `${W} / ${H}`; if (!el.style.width) el.style.width = `min(100%, ${W}px)`;
      ctx = el.getContext('2d'); ctx.scale(k, k);
    }
    const d = make({ el, ctx, W, H, P }), slide = el.closest('.slide');
    const o = { d, raf: 0,
      stop() { cancelAnimationFrame(o.raf); o.raf = 0; },
      end() { o.stop(); d.final ? d.final() : d.draw(d.dur, allSteps(slide)); },
      play() {
        o.stop(); if (calm.matches || document.body.classList.contains('over')) return o.end();
        d.reset?.(); let t0 = performance.now();
        const tick = now => {
          const t = (now - t0) / 1000; d.draw(Math.min(Math.max(t, 0), d.dur), steps(slide));
          if (t >= d.dur) { if (d.loop === undefined) { o.raf = 0; return; } if (t >= d.dur + d.loop) { d.reset?.(); t0 = now; } }
          o.raf = requestAnimationFrame(tick);
        };
        o.raf = requestAnimationFrame(tick);
      } };
    el.addEventListener('click', e => { e.stopPropagation(); if (slide.classList.contains('on')) o.play(); });
    el.style.cursor = 'pointer'; el.title ||= /^zh/i.test(document.documentElement.lang) ? '點一下重播' : 'click to replay';
    live.set(el, o); return o;
  };
  const each = (root, f) => root.querySelectorAll('[data-demo]').forEach(el => { const o = get(el); if (o) f(o); });
  const editing = s => s.isContentEditable;   // while editing, the slide must stay exactly as written in the file
  const go = () => {
    each(document, o => o.end());
    document.querySelectorAll('.slide').forEach(s => {
      let on = false;
      const look = () => { const now = s.classList.contains('on') && !s.classList.contains('all'); if (now === on) return; on = now; if (editing(s)) return; each(s, o => on ? o.play() : o.end()); };
      new MutationObserver(look).observe(s, { attributes: true, attributeFilter: ['class'] });
      new MutationObserver(() => editing(s) || each(s, o => o.raf || o.end())).observe(s, { childList: true });   // after editing in the browser
      look();
    });
  };
  addEventListener('beforeprint', () => each(document, o => o.end()));
  const wait = () => document.documentElement.dataset.ready ? document.fonts.ready.then(go) : setTimeout(wait, 30); wait();
})();
