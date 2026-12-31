/* The formal version: a drawing arrives over its picture as you scroll, and a circle looks under the shell. */
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const big = $('#big'), pan = $('#pan'), zoom = on => { pan.classList.toggle('near', on); $('#zoom').textContent = on ? 'Fit to screen' : 'Zoom in'; if (on) pan.scrollTo((pan.scrollWidth - pan.clientWidth) / 2, 0); };
  $$('[data-big]').forEach(b => b.addEventListener('click', () => { const t = b.querySelector('span') || b.parentNode.querySelector('figcaption span'), n = b.closest('.about') ? 'Resume' : t.textContent; $('#bigimg').src = b.dataset.big; $('#bigimg').alt = n; $('#bigname').textContent = n; big.showModal(); zoom(false); }));
  $('#shut').onclick = () => big.close(); $('#zoom').onclick = $('#bigimg').onclick = () => zoom(!pan.classList.contains('near'));
  // how far each opening picture has been scrolled, from 0 to 1
  const acts = $$('.act').map(e => ({ e, pin: e.querySelector('.pin'), k: -1, clock: e.querySelector('.clock') })), bar = $('.bar'); let busy = false;
  const draw = () => {
    busy = false; bar.classList.toggle('on', scrollY > innerHeight * .5); if (calm.matches) return;
    for (const a of acts) { const r = a.e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const t = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1), k = Math.round(clamp((t - .06) / .74, 0, 1) * 500) / 500; if (k === a.k) continue; a.k = k; a.pin.style.setProperty('--k', k); if (a.clock) { const m = 540 + Math.round(k * 32) * 15; a.clock.textContent = `${Math.floor(m / 60) > 12 ? Math.floor(m / 60) - 12 : Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; } }
  }, wake = () => { if (!busy) { busy = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); draw();
  const links = $$('.bar nav a'), seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => { if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }), { rootMargin: '-30% 0px -65% 0px' }); $$('main>[id]').forEach(s => seen.observe(s));
  // the circle that looks under the shell: it follows the pointer, a finger or the arrow keys
  const lens = $('.lens'); let x = 42, y = 52, tx = 42, ty = 52, run = 0; const put = () => { run = 0; x += (tx - x) * (calm.matches ? 1 : .24); y += (ty - y) * (calm.matches ? 1 : .24); lens.style.setProperty('--x', x.toFixed(2) + '%'); lens.style.setProperty('--y', y.toFixed(2) + '%'); if (Math.abs(tx - x) + Math.abs(ty - y) > .05) go(); }, go = () => { if (!run) run = requestAnimationFrame(put); };
  const to = e => { const r = lens.getBoundingClientRect(); tx = clamp((e.clientX - r.left) / r.width * 100, 0, 100); ty = clamp((e.clientY - r.top) / r.height * 100, 0, 100); lens.setAttribute('aria-valuenow', Math.round(tx)); go(); };
  lens.addEventListener('pointermove', to); lens.addEventListener('pointerdown', to); lens.addEventListener('keydown', e => { const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (!d) return; e.preventDefault(); tx = clamp(tx + d[0], 0, 100); ty = clamp(ty + d[1], 0, 100); lens.setAttribute('aria-valuenow', Math.round(tx)); go(); });
  $('#bare').onclick = e => { const v = $('#xray').classList.toggle('bare'); e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.textContent = v ? 'Put the shell back' : 'Show the whole structure'; };
  // one minute with Adam: it only starts when asked, and has no sound
  const film = $('#minute'), start = $('#playminute'); start.onclick = () => { if (!film.src) film.src = film.dataset.src; film.controls = true; start.hidden = true; const p = film.play(); if (p) p.catch(() => { }); film.focus(); };
  film.addEventListener('ended', () => { film.controls = false; film.removeAttribute('src'); film.load(); start.hidden = false; start.querySelector('span').textContent = 'Watch it again'; });
}
