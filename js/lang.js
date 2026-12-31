/* English and Arabic. The page is written in English; the Arabic lines are in ar.js and are put in place when asked for.
   Words that the page changes later (names of places, hints) are translated as they appear. */
(function () {
  const root = document.documentElement, here = document.currentScript ? document.currentScript.src : '', base = here.replace(/lang\.js.*$/, ''), ATTR = ['alt', 'aria-label', 'aria-valuetext', 'title', 'placeholder'];
  let map = null, on = false, eye = null; const was = new WeakMap(), wasAttr = new WeakMap(), norm = s => s.replace(/\s+/g, ' ').trim();
  const PATTERNS = [
    [/^([\d,.]+) m²$/, m => m[1] + ' م²'], [/^Welcome, (.+)$/, m => 'أهلًا، ' + m[1]], [/^1 million years ago$/, () => 'قبل مليون سنة'], [/^(\d+) million years ago$/, m => 'قبل ' + m[1] + ' مليون سنة'],
    [/^(\d+ million years ago|Today|Not long ago|1 million years ago)\. (.+)$/, m => tr(m[1]) + '. ' + tr(m[2])], [/^Stop (\d) of 8$/, m => 'المحطة ' + m[1] + ' من 8'], [/^Stop (\d), (.+)$/, m => 'المحطة ' + m[1] + '، ' + tr(m[2])], [/^Walk to (.+)$/, m => 'امشِ إلى ' + tr(m[1])],
    [/^Fayoum right now, (\d\d:\d\d)\. Hold and drag to look around$/, m => 'الفيوم الآن، ' + m[1] + '. اضغط واسحب لتنظر حولك'], [/^Your ticket has a new stamp: the (.+), (\d) of 5$/, m => 'على تذكرتك ختم جديد: ' + tr(m[1]) + '، ' + m[2] + ' من 5'], [/^(\d) of 5 hidden drawings found$/, m => 'عُثر على ' + m[1] + ' من 5 رسومات مخفية'],
    [/^Open larger: (.+)$/, m => 'تكبير: ' + tr(m[1])], [/^(.+), seen from inside\. Use the arrow keys to look around\.$/, m => tr(m[1]) + '، من الداخل. استخدم الأسهم لتنظر حولك.'], [/^(.+)[.:]$/, m => (map.has(m[1]) ? map.get(m[1]) + '.' : m[0])]
  ];
  const clean = s => s.replace(/[\u200e\u200f]/g, '');
  function tr(s) { const k = norm(s); if (map.has(k)) return map.get(k); for (const [r, f] of PATTERNS) { const m = r.exec(k); if (m) return f(m); } return s; }
  const skip = n => { const p = n.parentNode; return !p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || (p.closest && p.closest('[data-keep],[lang=ar]:not(html),[lang=en]')); };
  function text(n) { if (skip(n)) return; const old = was.get(n); if (old && old[1] === n.data) return; const s = n.data; if (!/[A-Za-z]/.test(s)) return; const t = tr(s); if (t === s) return; const a = /^\s/.test(s) ? ' ' : '', b = /\s$/.test(s) ? ' ' : '', v = a + t + b; was.set(n, [s, v]); n.data = v; }
  function attrs(e) { for (const a of ATTR) { if (!e.hasAttribute(a)) continue; const s = e.getAttribute(a), o = wasAttr.get(e) || {}; if (o[a] && o[a][1] === s) continue; const t = tr(s); if (t === s) continue; o[a] = [s, t]; wasAttr.set(e, o); e.setAttribute(a, t); } }
  function all(top, f, g) { const w = document.createTreeWalker(top, 5); let n = top; do { if (n.nodeType === 3) f(n); else if (n.nodeType === 1) g(n); } while ((n = w.nextNode())); }
  const back = n => { const o = was.get(n); if (o) { if (o[1] === n.data) n.data = o[0]; was.delete(n); } }, backAttr = e => { const o = wasAttr.get(e); if (o) { for (const a in o) if (e.getAttribute(a) === o[a][1]) e.setAttribute(a, o[a][0]); wasAttr.delete(e); } };
  const buttons = () => document.querySelectorAll('[data-lang]');
  function keep(v) { try { localStorage.setItem('lang', v); } catch (e) { } }
  function load() { return map ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + 'ar.js'; s.onerror = no; s.onload = () => { map = new Map(ARABIC.split('\n').filter(l => l.includes(' => ')).map(l => { const i = l.indexOf(' => '); return [norm(l.slice(0, i)), l.slice(i + 4).trim()]; })); ok(); }; document.head.append(s); }); }
  async function arabic(save) {
    try { await load(); } catch (e) { return; } if (on) return; on = true; root.lang = 'ar'; root.dir = 'rtl'; all(document.body, text, attrs); buttons().forEach(b => { b.textContent = 'English'; b.lang = 'en'; });
    eye = new MutationObserver(list => { for (const m of list) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attrs(m.target); else m.addedNodes.forEach(n => all(n, text, attrs)); } }); eye.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }); if (save) keep('ar'); others(); dispatchEvent(new Event('resize'));
  }
  function english(save) { if (!on) return; on = false; eye.disconnect(); root.lang = 'en'; root.removeAttribute('dir'); all(document.body, back, backAttr); buttons().forEach(b => { b.textContent = 'العربية'; b.lang = 'ar'; }); if (save) keep('en'); others(); dispatchEvent(new Event('resize')); }
  // the link to the other version of the site keeps the language
  function others() { document.querySelectorAll('a[data-other]').forEach(a => { const [p, h] = a.getAttribute('href').split('#'), [q, s] = p.split('?'), u = new URLSearchParams(s || ''); if (on) u.set('lang', 'ar'); else u.delete('lang'); const t = u.toString(); a.setAttribute('href', q + (t ? '?' + t : '') + (h ? '#' + h : '')); }); }
  addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) { e.preventDefault(); if (on) english(true); else arabic(true); } });
  let want = ''; try { want = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang') || ''; } catch (e) { } if (want === 'ar') arabic(false);
  globalThis.LANG = { arabic, english, get on() { return on; }, tr: s => (map ? tr(s) : s) };
})();
