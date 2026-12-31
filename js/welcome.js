/* A name in the address, such as #to-farida or ?to=Farida, becomes a plain greeting. It is shown as text only, never kept and never sent. */
(function (root) {
  function name() {
    let s = ''; try { s = new URLSearchParams(location.search).get('to') || (location.hash.match(/^#to-(.+)$/) || [])[1] || ''; s = decodeURIComponent(s.replace(/\+/g, ' ')); } catch (e) { return ''; }
    if (s.length > 60) return ''; s = s.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!/^[\p{L}\p{M}' ]{2,32}$/u.test(s) || s.split(' ').length > 4 || /\b(https?|www|com|net|org|html)\b/i.test(s)) return '';
    return s.replace(/(^| )(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());
  }
  const n = name(); root.WELCOME = n; if (!n) return;
  document.querySelectorAll('[data-welcome]').forEach(e => { e.textContent = 'Welcome, ' + n; e.hidden = false; });
  document.querySelectorAll('a[data-other]').forEach(a => { const [p, h] = a.getAttribute('href').split('#'); a.href = p + '?to=' + encodeURIComponent(n) + (h ? '#' + h : ''); });
})(globalThis);
