/* Slide player for /slides/. No build step: edit the <section class="slide"> blocks in each index.html.
   The Chinese and the English version of a deck are two files in the same folder (index.html + zh.html or en.html).
   Keys: → ← Space PageUp PageDown Home End · O overview · F full screen · E edit in the browser · P print / PDF */
(() => {
  const pristine = document.documentElement.outerHTML;  // the file as written; "下載 HTML" starts from this
  const base = document.currentScript.src.replace(/deck\.js.*$/, '');
  const load = src => new Promise(ok => { const s = document.createElement('script'); s.src = base + src; s.onload = s.onerror = ok; document.head.append(s); });
  const css = href => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.append(l); };
  css('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;800&display=swap');

  const deck = document.querySelector('.deck');
  const slides = [...deck.querySelectorAll('.slide')];
  const title = document.querySelector('meta[name="deck"]')?.content || document.title;
  const home = document.querySelector('link[rel="up"]')?.getAttribute('href') || '/';
  const zh = /^zh/i.test(document.documentElement.lang), T = (a, b) => zh ? a : b;
  const twin = document.querySelector('link[rel="alternate"][hreflang]')?.getAttribute('href');   // the same deck in the other language
  const source = slides.map(s => s.innerHTML);          // what is written in the file, before math and code are drawn
  const file = /\.html$/.test(location.pathname) ? location.pathname.split('/').pop() : 'index.html';
  let i = 0, step = 0, edit = false, over = false, dirty = false;

  /* ---------- drawing math and code ---------- */
  const foot = (s, n) => { if (s.classList.contains('nofoot')) return; const f = document.createElement('div'); f.className = 'foot'; f.innerHTML = '<span></span><span></span>'; f.firstChild.textContent = s.matches('.cover') ? '' : title; f.lastChild.textContent = `${n + 1} / ${slides.length}`; s.append(f); };
  const draw = n => {
    const s = slides[n];
    if (window.renderMathInElement) renderMathInElement(s, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false });
    if (window.hljs) s.querySelectorAll('pre code[class*="language-"]').forEach(c => hljs.highlightElement(c));
    foot(s, n);
  };
  const need = /\\\(|\\\[/.test(source.join('')), code = /class="language-/.test(source.join(''));
  const start = async () => {
    if (need) { css(base + 'katex/katex.min.css'); await load('katex/katex.min.js'); await load('katex/auto-render.min.js'); }
    if (code) { await load('hljs/highlight.min.js'); window.hljs?.configure({ ignoreUnescapedHTML: true }); }
    slides.forEach((_, n) => draw(n)); show(); document.documentElement.dataset.ready = '1';
  };

  /* ---------- moving ---------- */
  const steps = s => { const all = [...s.querySelectorAll('[data-step]')]; const ks = [...new Set(all.map(e => +e.dataset.step || 0))].sort((a, b) => a - b); return { all, ks }; };
  const bar = document.createElement('nav'); bar.className = 'bar'; bar.setAttribute('aria-label', T('投影片控制', 'Slide controls'));
  bar.innerHTML = `<a href="${home}" title="${T('回目錄', 'Back to the course page')}">${T('目錄', 'Contents')}</a><button data-a="prev" aria-label="${T('上一頁', 'Previous')}">←</button><input aria-label="${T('頁碼', 'Slide number')}" inputmode="numeric"><span>/ ${slides.length}</span><button data-a="next" aria-label="${T('下一頁', 'Next')}">→</button><button data-a="over" title="O">${T('總覽', 'Overview')}</button><button data-a="edit" title="E">${T('編輯', 'Edit')}</button><button data-a="save" hidden>${T('下載 HTML', 'Download HTML')}</button><button data-a="full" title="F">${T('全螢幕', 'Full screen')}</button>${twin ? `<a data-a="twin" href="${twin}" lang="${T('en', 'zh-Hant-TW')}" title="${T('English version of this slide', '這一頁的中文版')}">${T('English', '中文')}</a>` : ''}`;
  const prog = document.createElement('div'); prog.className = 'progress';
  document.body.append(prog, bar);
  const box = bar.querySelector('input'), saveBtn = bar.querySelector('[data-a=save]'), editBtn = bar.querySelector('[data-a=edit]'), twinLink = bar.querySelector('[data-a=twin]');
  // /lang.js reads these: the language link is a choice to remember; reading a deck keeps this tab in the deck's language
  twinLink?.addEventListener('click', () => { try { localStorage.setItem('lang', T('en', 'zh')); } catch { /* private window */ } });
  if (twin) try { sessionStorage.setItem('lang', T('zh', 'en')); } catch { /* private window */ }

  function show() {
    slides.forEach((s, n) => s.classList.toggle('on', n === i));
    const { all, ks } = steps(slides[i]);
    all.forEach(e => e.classList.toggle('shown', ks.indexOf(+e.dataset.step || 0) < step));
    box.value = i + 1; prog.style.width = (i + 1) / slides.length * 100 + '%';
    if (twinLink) twinLink.href = twin + '#' + (i + 1);
    if (location.hash !== '#' + (i + 1)) history.replaceState(null, '', '#' + (i + 1));
  }
  const go = (n, end) => { if (edit) keep(); i = Math.max(0, Math.min(slides.length - 1, n)); step = end ? 99 : 0; if (edit) open(); show(); };
  const next = () => step < steps(slides[i]).ks.length && !edit ? (step++, show()) : i < slides.length - 1 && go(i + 1);
  const prev = () => { const k = steps(slides[i]).ks.length; step = Math.min(step, k); step > 0 && !edit ? (step--, show()) : i > 0 && go(i - 1, true); };

  /* ---------- editing: shows the text as written in the file, then draws it again ---------- */
  const keep = () => { const s = slides[i]; if (!s.isContentEditable) return; s.removeAttribute('contenteditable'); if (s.innerHTML !== source[i]) { source[i] = s.innerHTML; dirty = true; } draw(i); };
  const open = () => { const s = slides[i]; s.innerHTML = source[i]; s.contentEditable = 'true'; s.spellcheck = false; };
  let hint;
  const setEdit = on => {
    if (on && over) setOver(false);
    if (on) { edit = true; open(); } else { keep(); edit = false; }
    document.body.classList.toggle('edit', edit); editBtn.textContent = edit ? T('完成', 'Done') : T('編輯', 'Edit'); saveBtn.hidden = !edit && !dirty;
    hint?.remove(); if (edit) { hint = document.createElement('div'); hint.className = 'hint'; hint.textContent = T(`編輯中：直接點文字修改。改完按「下載 HTML」，再用下載的檔案取代原本的 ${file}。Esc 結束。`, `Editing: click any text to change it. Then press “Download HTML” and replace ${file} with the downloaded file. Esc to finish.`); document.body.append(hint); setTimeout(() => hint?.remove(), 7000); }
    show();
  };
  const save = () => {
    if (edit) keep();
    const doc = new DOMParser().parseFromString(pristine, 'text/html');
    doc.querySelectorAll('.deck .slide').forEach((s, n) => { s.innerHTML = source[n]; });
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['<!doctype html>\n' + doc.documentElement.outerHTML + '\n'], { type: 'text/html' })); a.download = file; a.click();
    dirty = false; if (edit) open();
  };

  /* ---------- overview ---------- */
  const setOver = on => {
    if (on === over) return; if (on && edit) setEdit(false); over = on;
    if (on) slides.forEach((s, n) => { const c = document.createElement('div'); c.className = 'cell' + (n === i ? ' cur' : ''); s.classList.add('all'); s.replaceWith(c); c.append(s); c.onclick = () => { setOver(false); go(n); }; });
    else slides.forEach(s => { s.classList.remove('all'); s.parentNode.replaceWith(s); });
    document.body.classList.toggle('over', on); size(); if (on) deck.children[i].scrollIntoView({ block: 'center' });
  };
  const size = () => { document.documentElement.style.setProperty('--scale', Math.min(innerWidth / 1920, innerHeight / 1080)); if (over) document.documentElement.style.setProperty('--cell', deck.firstElementChild.clientWidth / 1920); };
  const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();

  bar.onclick = e => ({ prev, next, over: () => setOver(!over), edit: () => setEdit(!edit), save, full })[e.target.dataset.a]?.();
  box.onchange = () => { over && setOver(false); go((parseInt(box.value) || 1) - 1); box.blur(); };
  addEventListener('keydown', e => {
    if (e.target === box) return;
    if (edit) { if (e.key === 'Escape') setEdit(false); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const f = { ArrowRight: next, ArrowDown: next, ' ': next, PageDown: next, ArrowLeft: prev, ArrowUp: prev, PageUp: prev, Home: () => go(0), End: () => go(slides.length - 1), o: () => setOver(!over), f: full, e: () => setEdit(true), p: () => print(), Escape: () => setOver(false) }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (f && !(e.key === ' ' && e.target.closest?.('button,a'))) { e.preventDefault(); f(); }
  });
  let x0 = null; addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  addEventListener('touchend', e => { if (x0 === null || edit || over) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) d < 0 ? next() : prev(); });
  let t; const wake = () => { bar.classList.remove('idle'); clearTimeout(t); t = setTimeout(() => bar.classList.add('idle'), 2200); };
  ['mousemove', 'touchstart', 'keydown'].forEach(k => addEventListener(k, wake, { passive: true })); wake();
  addEventListener('resize', size); addEventListener('hashchange', () => { const n = parseInt(location.hash.slice(1)); if (n && n - 1 !== i) go(n - 1); });
  addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
  i = Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1)) || 1) - 1)); size(); show(); start();
})();
