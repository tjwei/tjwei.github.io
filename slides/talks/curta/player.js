/* Slide player of this deck: slides/assets/deck.js plus a second way to use the same slides.
   演講 (talk): the slide fills the window, → goes through data-step and then to the next slide.
   字幕 (read): the slide stands above a caption box, → goes line by line.
   Captions live in each slide as <aside class="say"><p data-at="2">…</p></aside>; data-at shows the steps up to that number with the line.
   <aside class="more"> is the 細節 panel: same key and button in both ways.
   Keys: → ← Space PageUp PageDown Home End · C captions · D details · O overview · F full screen · E edit · P print
   Address: #12 opens slide 12 for the talk, #r12 with captions.
   One file for both languages: index.html (Chinese) and en.html (English); <html lang> chooses the words, T('中文', 'English'). */
(() => {
  const pristine = document.documentElement.outerHTML;
  const assets = document.querySelector('link[href*="deck.css"]').href.replace(/deck\.css.*$/, '');
  const load = src => new Promise(ok => { const s = document.createElement('script'); s.src = assets + src; s.onload = s.onerror = ok; document.head.append(s); });
  const css = href => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.append(l); };
  css('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;800&display=swap');

  const root = document.documentElement, deck = document.querySelector('.deck'), slides = [...deck.querySelectorAll('.slide')];
  const title = document.querySelector('meta[name="deck"]')?.content || document.title, home = document.querySelector('link[rel="up"]')?.getAttribute('href') || '/';
  const source = slides.map(s => s.innerHTML), framed = window.top !== window.self;
  const zh = /^zh/i.test(root.lang), T = (a, b) => zh ? a : b;
  const twin = framed ? '' : document.querySelector('link[rel="alternate"][hreflang]')?.getAttribute('href');   // the same deck in the other language
  const file = /\.html$/.test(location.pathname) ? location.pathname.split('/').pop() : 'index.html';
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  let i = 0, step = 0, line = 0, read = false, auto = false, edit = false, over = false, dirty = false;

  /* ---------- drawing ---------- */
  const foot = (s, n) => { if (s.classList.contains('nofoot')) return; const f = document.createElement('div'); f.className = 'foot'; f.innerHTML = '<span></span><span></span>'; f.firstChild.textContent = s.matches('.cover') ? '' : title; f.lastChild.textContent = `${n + 1} / ${slides.length}`; s.append(f); };
  const math = el => window.renderMathInElement && renderMathInElement(el, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false });
  const draw = n => { math(slides[n]); foot(slides[n], n); };
  const start = async () => {
    if (/\\\(|\\\[/.test(source.join(''))) { css(assets + 'katex/katex.min.css'); await load('katex/katex.min.js'); await load('katex/auto-render.min.js'); }
    slides.forEach((_, n) => draw(n)); show(); root.dataset.ready = '1';
  };

  /* ---------- state of a slide ---------- */
  const steps = s => { const all = [...s.querySelectorAll('[data-step]')], ks = [...new Set(all.map(e => +e.dataset.step || 0))].sort((a, b) => a - b); return { all, ks }; };
  const lines = s => [...s.querySelectorAll('.say>p')];
  const more = s => s.querySelector('.more');
  // the step that belongs to a caption line: the highest data-at so far; the last line shows everything
  const stepOf = (s, l) => { const L = lines(s), n = steps(s).ks.length; return l >= L.length - 1 ? n : Math.min(n, Math.max(0, ...L.slice(0, l + 1).map(p => +p.dataset.at || 0))); };
  const lineOf = (s, k) => { const L = lines(s); let r = 0; for (let j = 0; j < L.length - 1; j++) if (stepOf(s, j) <= k) r = j; return k >= steps(s).ks.length && k > 0 ? Math.max(r, L.findIndex((_, j) => stepOf(s, j) === k)) : Math.max(0, L.findIndex((_, j) => stepOf(s, j) === k)); };

  /* ---------- controls ---------- */
  const bar = document.createElement('nav'); bar.className = 'bar'; bar.setAttribute('aria-label', T('投影片控制', 'Slide controls'));
  const other = twin ? `<a data-a="twin" href="${twin}" lang="${T('en', 'zh-Hant-TW')}" title="${T('English version of this slide', '這一頁的中文版')}">${T('English', '中文')}</a>` : '';
  bar.innerHTML = `${framed ? '' : `<a href="${home}" title="${T('回目錄', 'Back to the list of talks')}">${T('目錄', 'Contents')}</a>`}<span class="seg" role="group" aria-label="${T('版本', 'Mode')}"><button data-a="talk" title="C">${T('演講', 'Talk')}</button><button data-a="read" title="C">${T('字幕', 'Captions')}</button></span><button data-a="prev" aria-label="${T('上一步', 'Back')}">←</button><input aria-label="${T('頁碼', 'Slide number')}" inputmode="numeric"><span>/ ${slides.length}</span><button data-a="next" aria-label="${T('下一步', 'Forward')}">→</button><button data-a="more" title="D">${T('細節', 'Details')}</button><button data-a="over" title="O">${T('總覽', 'Overview')}</button>${framed ? '' : `<button data-a="edit" title="E">${T('編輯', 'Edit')}</button><button data-a="save" hidden>${T('下載 HTML', 'Download HTML')}</button>`}<button data-a="full" title="F">${T('全螢幕', 'Full screen')}</button>${other}`;
  const prog = document.createElement('div'); prog.className = 'progress';
  const cap = document.createElement('section'); cap.className = 'cap'; cap.setAttribute('aria-label', T('字幕', 'Captions'));
  cap.innerHTML = `<div class="capin"><p class="captext" aria-live="polite"></p><div class="capbar"><span class="seg" role="group" aria-label="${T('版本', 'Mode')}"><button data-a="talk">${T('演講', 'Talk')}</button><button data-a="read">${T('字幕', 'Captions')}</button></span><button data-a="prev" aria-label="${T('上一句', 'Previous line')}">←</button><span class="dots"></span><button data-a="next" aria-label="${T('下一句', 'Next line')}" class="go">${T('下一句 →', 'Next line →')}</button><button data-a="auto">${T('自動播放', 'Auto-play')}</button><button data-a="more">${T('細節', 'Details')}</button><button data-a="over">${T('總覽', 'Overview')}</button>${other}<span class="pg"></span></div></div>`;
  const panel = document.createElement('div'); panel.className = 'details'; panel.hidden = true; panel.innerHTML = `<div class="detbox" role="dialog" aria-modal="true" aria-label="${T('細節', 'Details')}" tabindex="-1"><button data-a="more" class="close">${T('關閉', 'Close')}</button><div class="detin"></div></div>`;
  document.body.append(prog, bar, cap, panel);
  const $ = (q, r = document) => r.querySelector(q), box = $('input', bar), all = a => document.querySelectorAll(`[data-a=${a}]`);
  // /lang.js reads these: the language link is a choice to remember; reading a deck keeps this tab in the deck's language
  all('twin').forEach(a => a.addEventListener('click', () => store.set('lang', T('en', 'zh'))));
  if (twin) try { sessionStorage.setItem('lang', T('zh', 'en')); } catch { /* private window */ }

  function show() {
    const s = slides[i], { all: es, ks } = steps(s), L = lines(s);
    if (read) { line = Math.max(0, Math.min(line, L.length - 1)); step = stepOf(s, line); }
    slides.forEach((e, n) => e.classList.toggle('on', n === i));
    es.forEach(e => e.classList.toggle('shown', ks.indexOf(+e.dataset.step || 0) < step));
    document.body.classList.toggle('read', read && !over); document.body.classList.toggle('has-more', !!more(s));
    box.value = i + 1; prog.style.width = (i + (read ? (line + 1) / Math.max(1, L.length) : 1)) / slides.length * 100 + '%';
    if (read) { const t = $('.captext', cap); t.innerHTML = L[line]?.innerHTML || ''; t.style.animation = 'none'; t.offsetWidth; t.style.animation = '';
      $('.dots', cap).textContent = `${line + 1} / ${Math.max(1, L.length)}`; $('.pg', cap).textContent = T(`第 ${i + 1} 頁，共 ${slides.length} 頁`, `Slide ${i + 1} of ${slides.length}`); $('.go', cap).textContent = line >= L.length - 1 ? T('下一頁 →', 'Next slide →') : T('下一句 →', 'Next line →'); }
    all('talk').forEach(b => b.setAttribute('aria-pressed', !read)); all('read').forEach(b => b.setAttribute('aria-pressed', read)); all('more').forEach(b => b.disabled = !more(s)); all('auto').forEach(b => b.setAttribute('aria-pressed', auto));
    const h = '#' + (read ? 'r' : '') + (i + 1); if (location.hash !== h) history.replaceState(null, '', h);
    all('twin').forEach(a => a.href = twin + h);
    size(); plan();
  }
  const go = (n, end) => { if (edit) keep(); i = Math.max(0, Math.min(slides.length - 1, n)); step = end ? 99 : 0; line = end ? 99 : 0; if (edit) open(); show(); };
  const next = () => {
    if (!panel.hidden) return details(false);
    if (read) return line < lines(slides[i]).length - 1 ? (line++, show()) : i < slides.length - 1 ? go(i + 1) : setAuto(false);
    step < steps(slides[i]).ks.length && !edit ? (step++, show()) : i < slides.length - 1 && go(i + 1);
  };
  const prev = () => {
    if (!panel.hidden) return details(false);
    if (read) return line > 0 ? (line--, show()) : i > 0 && go(i - 1, true);
    const k = steps(slides[i]).ks.length; step = Math.min(step, k); step > 0 && !edit ? (step--, show()) : i > 0 && go(i - 1, true);
  };
  const setRead = on => { if (on === read) return; if (edit) setEdit(false); if (on) { step = Math.min(step, steps(slides[i]).ks.length); line = lineOf(slides[i], step); } read = on; if (!on) setAuto(false); store.set('curta-read', on ? '1' : '0'); show(); };

  /* ---------- auto play of the captions ---------- */
  let timer; const setAuto = on => { auto = on; all('auto').forEach(b => b.setAttribute('aria-pressed', on)); plan(); };
  function plan() { clearTimeout(timer); if (!auto || !read || over || !panel.hidden) return; const p = lines(slides[i])[line]; const t = 1200 + (p?.textContent.length || 0) * T(165, 1000 / 15); timer = setTimeout(next, Math.max(t, 1000 * (+p?.dataset.hold || 0))); }

  /* ---------- details ---------- */
  let back; function details(on) { const m = more(slides[i]); if (on && !m) return; if (on) { back = document.activeElement; $('.detin', panel).replaceChildren(...[...m.childNodes].map(n => n.cloneNode(true))); panel.hidden = false; $('.detbox', panel).scrollTop = 0; $('.detbox', panel).focus(); } else { panel.hidden = true; back?.focus?.(); } plan(); }
  panel.onclick = e => { if (e.target === panel) details(false); };

  /* ---------- editing ---------- */
  const keep = () => { const s = slides[i]; if (!s.isContentEditable) return; s.removeAttribute('contenteditable'); if (s.innerHTML !== source[i]) { source[i] = s.innerHTML; dirty = true; } draw(i); };
  const open = () => { const s = slides[i]; s.innerHTML = source[i]; s.contentEditable = 'true'; s.spellcheck = false; };
  let hint;
  function setEdit(on) {
    if (framed) return; if (on && over) setOver(false); if (on) { read = false; edit = true; open(); } else { keep(); edit = false; }
    document.body.classList.toggle('edit', edit); all('edit').forEach(b => b.textContent = edit ? T('完成', 'Done') : T('編輯', 'Edit')); all('save').forEach(b => b.hidden = !edit && !dirty);
    hint?.remove(); if (edit) { hint = document.createElement('div'); hint.className = 'hint'; hint.textContent = T(`編輯中：直接點文字修改，下方是這一頁的字幕和細節。改完按「下載 HTML」，再用下載的檔案取代原本的 ${file}。Esc 結束。`, `Editing: click any text to change it. The captions and details of this slide are below. Then press “Download HTML” and replace ${file} with the downloaded file. Esc to finish.`); document.body.append(hint); setTimeout(() => hint?.remove(), 7000); }
    show();
  }
  const save = () => {
    if (edit) keep(); const doc = new DOMParser().parseFromString(pristine, 'text/html'); doc.querySelectorAll('.deck .slide').forEach((s, n) => { s.innerHTML = source[n]; });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['<!doctype html>\n' + doc.documentElement.outerHTML + '\n'], { type: 'text/html' })); a.download = file; a.click(); dirty = false; if (edit) open();
  };

  /* ---------- overview and size ---------- */
  function setOver(on) {
    if (on === over) return; if (on && edit) setEdit(false); over = on; setAuto(false);
    if (on) slides.forEach((s, n) => { const c = document.createElement('div'); c.className = 'cell' + (n === i ? ' cur' : ''); s.classList.add('all'); s.replaceWith(c); c.append(s); c.onclick = () => { setOver(false); go(n); }; });
    else slides.forEach(s => { s.classList.remove('all'); s.parentNode.replaceWith(s); });
    document.body.classList.toggle('over', on); show(); if (on) deck.children[i].scrollIntoView({ block: 'center' });
  }
  function size() {
    let w = innerWidth, h = innerHeight;
    if (read && !over) { const tall = h > w * 1.05, k = tall ? w / 1920 : Math.min(w / 1920, (h - T(Math.max(150, Math.min(220, h * .21)), Math.max(165, Math.min(250, h * .235)))) / 1080); const top = Math.round(1080 * k); root.style.setProperty('--stage', top + 'px'); root.style.setProperty('--scale', k); }
    else { root.style.setProperty('--stage', '100%'); root.style.setProperty('--scale', Math.min(w / 1920, h / 1080)); }
    if (over) root.style.setProperty('--cell', deck.firstElementChild.clientWidth / 1920);
  }
  const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch?.(() => {});

  const act = { prev, next, talk: () => setRead(false), read: () => setRead(true), auto: () => setAuto(!auto), more: () => details(panel.hidden), over: () => setOver(!over), edit: () => setEdit(!edit), save, full };
  addEventListener('click', e => { const a = e.target.closest?.('[data-a]')?.dataset.a; if (a && act[a]) { e.preventDefault(); act[a](); } });
  $('.captext', cap).onclick = e => { if (!e.target.closest('a')) next(); };
  box.onchange = () => { over && setOver(false); go((parseInt(box.value) || 1) - 1); box.blur(); };
  addEventListener('keydown', e => {
    if (e.target === box || e.target.matches?.('input,select,textarea')) return;
    if (edit) { if (e.key === 'Escape') setEdit(false); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const f = { ArrowRight: next, ArrowDown: next, ' ': next, PageDown: next, ArrowLeft: prev, ArrowUp: prev, PageUp: prev, Home: () => go(0), End: () => go(slides.length - 1), c: () => setRead(!read), d: () => details(panel.hidden), o: () => setOver(!over), f: full, e: () => setEdit(true), p: () => print(), Escape: () => !panel.hidden ? details(false) : setOver(false) }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!panel.hidden && /^Arrow(Up|Down)$|^Page| /.test(e.key)) return;
    if (f && !(e.key === ' ' && e.target.closest?.('button,a'))) { e.preventDefault(); f(); }
  });
  let x0 = null; addEventListener('touchstart', e => { x0 = e.touches.length === 1 && !e.target.closest?.('.touch,.details') ? e.touches[0].clientX : null; }, { passive: true });
  addEventListener('touchend', e => { if (x0 === null || edit || over) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) d < 0 ? next() : prev(); });
  let t; const wake = () => { bar.classList.remove('idle'); clearTimeout(t); t = setTimeout(() => bar.classList.add('idle'), 2200); }; ['mousemove', 'touchstart', 'keydown'].forEach(k => addEventListener(k, wake, { passive: true })); wake();
  addEventListener('resize', size);
  const fromHash = () => { const m = /^#(r?)(\d+)$/.exec(location.hash); return m && { read: !!m[1], n: Math.max(0, Math.min(slides.length - 1, m[2] - 1)) }; };
  addEventListener('hashchange', () => { const h = fromHash(); if (h && (h.n !== i || h.read !== read)) { read = h.read; go(h.n); } });
  addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
  const h = fromHash(); i = h ? h.n : 0; read = h ? h.read : store.get('curta-read') === '1'; show(); start();
})();
