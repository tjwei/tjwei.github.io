/* Chinese or English for the entry page and the slide lists: index.html is Chinese, en.html beside it is English.
   index.html decides in this order: the language this tab is already reading, the last choice made with the language link,
   the visitor's browser settings. en.html never redirects, so a link to it always opens the English page.
   Load it in <head>, before anything is drawn. */
(() => {
  const here = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
  const get = s => { try { const v = window[s].getItem('lang'); return v === 'zh' || v === 'en' ? v : null; } catch { return null; } };
  const set = (s, v) => { try { window[s].setItem('lang', v); } catch { /* private window: nothing is remembered */ } };
  const browser = () => (navigator.languages?.length ? navigator.languages : [navigator.language || 'zh']).map(l => l.slice(0, 2).toLowerCase()).find(l => l === 'zh' || l === 'en') || 'en';
  const want = get('sessionStorage') || get('localStorage') || browser();
  if (here === 'zh' && want === 'en') return location.replace('en.html' + location.search + location.hash);
  set('sessionStorage', here);
  addEventListener('click', e => { const v = e.target.closest?.('a[data-lang]')?.dataset.lang; if (v) { set('localStorage', v); set('sessionStorage', v); } });
})();
