/* Working drawings: the ground floor plan stands up and becomes the building, as the page scrolls. */
(function () {
  const box = document.getElementById('raise'); if (!box || typeof Reel === 'undefined' || typeof IntersectionObserver === 'undefined') return;
  const N = 60, pin = box.querySelector('.risepin'), cv = box.querySelector('canvas'), x = cv.getContext('2d'), says = [...box.querySelectorAll('[data-from]')], calm = matchMedia('(prefers-reduced-motion: reduce)'); if (!x) return;
  let shape = '', reel = null, on = false, busy = false, now = 0, plan = null, last = '', W = 0, H = 0; const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // the sheet as the first picture sees it from straight above: its size in metres, and how many metres fit the height of the picture
  const SHEET = [48.06, 33.49];
  function size() {
    const r = pin.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.75); if (!r.width) return false; W = r.width; H = r.height; const w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; last = ''; }
    const s = W / H < 0.95 ? 't' : 'w'; if (s !== shape) { shape = s; reel = Reel('reels/build-' + s + '.csv', N, { keep: 10 }); reel.ontick = wake; reel.load(); last = ''; if (!plan) { plan = new Image(); plan.onload = wake; plan.src = 'img/wd-big-plan.webp'; } }
    return true;
  }
  function tick() {
    busy = false; if (!on || !size()) return; const r = box.getBoundingClientRect(), k = clamp(-r.top / Math.max(1, r.height - H), 0, 1), want = clamp((k - 0.06) / 0.84, 0, 1) * (N - 1); now += (want - now) * (calm.matches ? 1 : 0.2); if (Math.abs(want - now) < 0.02) now = want;
    const i = Math.round(now), im = reel.best(i), key = i + ':' + reel.near(i) + ':' + !!im + ':' + !!(plan && plan.complete) + ':' + Math.round(clamp(1 - now / 3, 0, 1) * 20);
    if (key !== last) {
      const w = cv.width, h = cv.height, rat = shape === 'w' ? 1280 / 720 : 640 / 1136, s = Math.min(w / rat, h) * (W / H > 2.1 ? 1.06 : 1), dw = s * rat, X = (w - dw) / 2, Y = (h - s) / 2; x.fillStyle = '#cfcdca'; x.fillRect(0, 0, w, h);
      const f = Math.max(w / rat, h), fw = f * rat; if (im) x.drawImage(im, (w - fw) / 2, (h - f) / 2, fw, f);
      const a = clamp(1 - now / 3, 0, 1); if (a > 0 && plan && plan.complete && plan.naturalWidth) { const m = f / ((shape === 'w' ? Math.max(SHEET[1], SHEET[0] / rat) : Math.max(SHEET[0], SHEET[1] / rat)) * 1.02), pw = SHEET[0] * m, ph = SHEET[1] * m; x.save(); x.globalAlpha = a; x.translate(w / 2, h / 2); if (shape === 't') x.rotate(Math.PI / 2); x.globalCompositeOperation = 'multiply'; x.drawImage(plan, -pw / 2, -ph / 2, pw, ph); x.restore(); }
      if (im || (plan && plan.complete)) { box.classList.add('awake'); last = key; }
    }
    says.forEach((p, n) => p.classList.toggle('on', k >= +p.dataset.from && !(says[n + 1] && k >= +says[n + 1].dataset.from)));
    if (now !== want) wake();
  }
  const wake = () => { if (!busy && on) { busy = true; requestAnimationFrame(tick); } };
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) wake(); }, { rootMargin: '400px' }).observe(box); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake);
  globalThis.RAISE = { tick: () => { on = true; tick(); }, get now() { return now; } };
})();
