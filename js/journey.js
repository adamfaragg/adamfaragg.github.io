/* The journey: the building in its town, then the ground under it, layer by layer, down to the whale. */
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), { clamp, mix, ss } = Building;
  $$('[data-name]').forEach(e => { e.textContent = SITE.name; });
  let flat = false;

  // ---- pages, by the name after # in the address; some names are places on the home page
  const VIEWS = { home: 'home', adlaa: 'project', about: 'about', ...Object.fromEntries(PROJECTS.map(p => [p.hash, p.page])) }, SPOTS = { work: 'work', play: 'play', sand: 'p-sand', section: 'p-cut', night: 'p-dusk', walk: 'p-step', end: 'end' }; let shown = 'home', homeY = 0, lastY = 0;
  const show = () => {
    const h = location.hash.slice(1); if (h === 'contact') { $('#contact').scrollIntoView(); return; }
    const id = SPOTS[h] ? 'home' : VIEWS[h] || 'home', moved = id !== shown; if (moved && shown === 'home') homeY = lastY;
    $$('[data-view]').forEach(v => { v.hidden = v.id !== id; });
    $$('.top nav a').forEach(a => { if (a.hash === '#' + h && id !== 'home') a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    shown = id; if (moved) { scrollTo(0, id === 'home' ? homeY : 0); const t = $('#' + id + ' h1[tabindex]'); if (t) t.focus({ preventScroll: true }); } else if (h === 'home') scrollTo(0, 0);
    if (id === 'home') measure(); else if (film && !film.paused) film.pause(); if (SPOTS[h]) $('#' + SPOTS[h]).scrollIntoView();
    bar(); wake();
    // the code on the ticket opens the map straight away
    if (h === 'map' && !atlas.open) { marks(); atlas.showModal(); }
  };
  const top = $('.top'), stage = $('#stage'), live = $('.live'), bar = () => { lastY = scrollY; top.classList.toggle('solid', shown !== 'home' || flat); };
  const ring = [{ hash: 'adlaa', page: 'project', title: 'ADLAA' }, ...PROJECTS], el = (t, o, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
  ring.forEach((p, i) => { const n = ring[(i + 1) % ring.length], a = $('#' + p.page + ' [data-next]'); a.href = '#' + n.hash; a.replaceChildren(el('span', { textContent: 'Next: ' }), n.title); });

  // ---- the light in Fayoum at this moment: the height of the real sun picks a moment of the day strip
  const fayoum = () => {
    const d = new Date(), J = d / 864e5 + 2440587.5 - 2451545, g = (357.529 + 0.98560028 * J) * Math.PI / 180, L = (280.459 + 0.98564736 * J + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * Math.PI / 180, e = 23.439 * Math.PI / 180, ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), de = Math.asin(Math.sin(e) * Math.sin(L)), ha = ((280.46062 + 360.98564737 * J + 30.84) * Math.PI / 180 - ra) % (2 * Math.PI), h = ((ha + 3 * Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI, la = 29.31 * Math.PI / 180, alt = Math.asin(Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(h));
    const most = Math.PI / 2 - la, x = clamp(Math.sin(alt) / Math.sin(most), -1, 1), off = Math.acos(x) * 12 / Math.PI, hour = 11.95 + (h < 0 ? -off : off), H_ = B.HOURS; let i = 0; while (i < H_.length - 2 && H_[i + 1] < hour) i++; const v = clamp(i + (hour - H_[i]) / (H_[i + 1] - H_[i]), 0, H_.length - 1); let t = ''; try { t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }).format(d); } catch (x) { }
    return { v, t };
  };
  const present = () => { if (!B || calm.matches || now > 0.02 || tool !== 'turn' || B.S.turn) return; B.R.sun.load(); const go = () => { if (now > 0.02 || tool !== 'turn' || B.S.turn || hold) return; if (B.R.sun.have < 5) { setTimeout(go, 300); return; } const f = fayoum(); goal.sun = f.v; if (f.t) { hint.querySelector('span').textContent = `Fayoum right now, ${f.t}. Hold and drag to look around`; } wake(); }; setTimeout(go, 900); };

  // ---- the way in: two doors, side by side
  const door = $('#door'); if (door) {
    const lock = on => root.classList.toggle('shut', on); lock(!door.hidden);
    const go = (side, then) => { door.classList.add(side); setTimeout(then, calm.matches ? 0 : 720); };
    $('#dive').onclick = e => { e.preventDefault(); go('dug', () => { door.hidden = true; lock(false); history.replaceState(null, '', '#dig'); scrollTo(0, 0); turnEl.focus({ preventScroll: true }); measure(); present(); }); };
    $('#toformal').onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); const u = $('#toformal').href; go('skipped', () => { location.href = u; }); };
    addEventListener('pageshow', e => { if (e.persisted) door.classList.remove('skipped', 'dug'); }); addEventListener('hashchange', () => { if (location.hash.length > 1 && !/^#to-/.test(location.hash)) { door.hidden = true; lock(false); } });
  }

  // ---- slider, large drawings, the list of layers
  $$('.slider').forEach(s => s.querySelector('input').addEventListener('input', e => s.style.setProperty('--x', e.target.value + '%')));
  const big = $('#big'), pan = $('#pan'), zoom = on => { pan.classList.toggle('near', on); $('#zoom').textContent = on ? 'Fit to screen' : 'Zoom in'; if (on) pan.scrollTo((pan.scrollWidth - pan.clientWidth) / 2, 0); };
  const enlarge = (src, t, near) => { $('#bigimg').src = src; $('#bigimg').alt = t; $('#bigname').textContent = t; pan.style.setProperty('--near', near ? near + 'px' : '160vw'); big.showModal(); zoom(false); }; $$('[data-big]').forEach(b => b.onclick = () => enlarge(b.dataset.big, b.dataset.label || b.querySelector('span').textContent, b.dataset.near));
  $('#shut').onclick = () => big.close(); $('#zoom').onclick = $('#bigimg').onclick = () => zoom(!pan.classList.contains('near'));
  const atlas = $('#atlas'); $('#unmap').onclick = () => atlas.close(); atlas.addEventListener('click', e => { if (e.target.closest('a')) atlas.close(); });

  // ---- the bones that have been freed; remembered on this device only
  const PART = { skull: 'skull', spine: 'spine', flipper: 'flippers', chest: 'rib cage', tail: 'tail' }, got = new Set(); try { (localStorage.getItem('bones') || '').split(' ').forEach(p => PART[p] && got.add(p)); } catch (e) { }
  const tray = () => $$('#tray g').forEach(g => g.classList.toggle('on', got.has(g.dataset.part))); tray(); let said = 0;
  const tell = t => { const n = $('#got'); n.textContent = t; n.classList.add('on'); clearTimeout(said); said = setTimeout(() => n.classList.remove('on'), 3600); };
  const free = p => { if (got.has(p)) return; got.add(p); tray(); try { localStorage.setItem('bones', [...got].join(' ')); } catch (e) { } if (globalThis.Sound) { Sound.stamp(); setTimeout(() => Sound.bones(got.size), 900); } tell(got.size === 5 ? 'All five bones. The whale is ready.' : `Your ticket has a new stamp: the ${PART[p]}, ${got.size} of 5`); };

  // ---- the ticket, the map and the sound
  const ticket = $('#ticket'), visitor = $('#visitor'), inks = new Set(); try { (localStorage.getItem('inks') || '').split(' ').forEach(v => /^[0-4]$/.test(v) && inks.add(+v)); } catch (e) { } let url = '', tall = false, turnNo = 0, done = false; try { done = !!localStorage.getItem('done'); } catch (e) { }
  const issue = async () => { const me = ++turnNo, c = await Ticket[tall ? 'tall' : 'draw'](got, visitor.value.trim(), inks.size === 5, done); return new Promise(ok => c.toBlob(b => { if (me === turnNo) { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); $('#ticketpic').src = url; $('#ticketpic').classList.toggle('tallpic', tall); } ok(me === turnNo); }, 'image/png')); };
  // the name, and nothing else, goes to the book once, when the visitor signs or keeps the ticket. The page stays as it is, whatever comes of it
  const book = SITE.book || {}, signBtn = $('#sign'); let typed = false, signed = ''; try { signed = localStorage.getItem('signed') || ''; } catch (e) { }
  const keepName = v => { signed = v; try { localStorage.setItem('signed', v); } catch (e) { } }, signWord = () => { const n = visitor.value.trim(); signBtn.textContent = n && n === signed ? 'Signed' : 'Sign the ticket'; signBtn.disabled = !n || n === signed; };
  const enterBook = () => { const n = visitor.value.trim(); if (!book.form || !n || n === signed) return; keepName(n); signWord(); try { fetch(book.form, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, body: new URLSearchParams({ [book.field]: n }) }).catch(() => { if (signed === n) keepName(''); signWord(); }); } catch (e) { keepName(''); } };
  if (book.form) signBtn.hidden = $('#signline').hidden = false; signBtn.onclick = enterBook; visitor.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); enterBook(); } });
  const touch = matchMedia('(pointer: coarse)'), head = $('#tickettitle'); let due = 0;
  const showTicket = () => { due = 0; head.textContent = done ? 'You found the whale' : 'Your ticket'; if (!visitor.value && globalThis.WELCOME) visitor.value = WELCOME; $('#ticketsay').textContent = 'The picture is made on your device. If a button does nothing, press and hold the picture to keep it.'; tall = false; signWord(); head.autofocus = true; ticket.showModal(); ticket.scrollTop = 0; issue(); if (!visitor.value && !touch.matches) visitor.focus({ preventScroll: true }); };
  // the ticket is handed over by itself, once for every time the journey is finished: a moment after the ending, and never over another open window or another page
  const hand = n => { if (due !== n) return; const r = $('#end').getBoundingClientRect(), h = innerHeight / 2; if (shown !== 'home' || r.top > h || r.bottom < h || document.querySelector('dialog[open]')) { setTimeout(hand, 500, n); return; } ticket.classList.add('given'); showTicket(); };
  const finished = () => { done = true; try { localStorage.setItem('done', '1'); } catch (e) { } due = ++turns; setTimeout(hand, 2600, due); }; let turns = 0;
  ticket.addEventListener('close', () => { if (!ticket.classList.contains('given')) return; ticket.classList.remove('given'); if (!$('#fin').hidden) $('#fin h2').focus({ preventScroll: true }); });
  $('#ticketbtn').onclick = showTicket; $('#unticket').onclick = () => ticket.close(); let typing = 0; visitor.addEventListener('input', () => { typed = true; signWord(); clearTimeout(typing); typing = setTimeout(issue, 250); });
  const save = async t => { tall = t; clearTimeout(typing); if (typed) enterBook(); if (!await issue()) return; const a = el('a', { href: url, download: t ? 'adam-farag-ticket-tall.png' : 'adam-farag-ticket.png' }); document.body.append(a); a.click(); a.remove(); }; $('#saveticket').onclick = () => save(false); $('#savetall').onclick = () => save(true); $('#again2').onclick = () => { try { localStorage.removeItem('bones'); localStorage.removeItem('done'); localStorage.removeItem('inks'); localStorage.removeItem('signed'); } catch (e) { } location.hash = '#dig'; location.reload(); };
  if (globalThis.Sound) Sound.bones(got.size); // both buttons turn the same sound on and off, and both always say how it stands
  const soundWords = v => { $('#soundbtn').textContent = v ? 'Sound is on' : 'Sound is off'; $('#songbtn').textContent = v ? 'The song is on' : 'Turn on the whale’s song'; for (const b of [$('#soundbtn'), $('#songbtn')]) b.setAttribute('aria-pressed', v); }; $('#soundbtn').onclick = $('#songbtn').onclick = () => soundWords(!!(globalThis.Sound && Sound.toggle())); soundWords(false);
  const marks = () => $$('#atlas [data-part]').forEach(a => a.classList.toggle('found', got.has(a.dataset.part))); $$('#atlas [data-part]').forEach(a => { const on_ = v => $$(`#atlas [data-part=${a.dataset.part}]`).forEach(b => b.classList.toggle('hover', v)); for (const [n, v] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) a.addEventListener(n, () => on_(!!v)); });
  $$('[data-open]').forEach(b => { b.onclick = () => { if (b.dataset.open === 'atlas') { marks(); atlas.showModal(); } else showTicket(); }; }); $('#map').onclick = () => { marks(); atlas.showModal(); };

  // ---- the building
  const NAMES = ['The building', 'First floor', 'Ground floor', 'Section S2', 'Section S1', 'North-west', 'South-west', 'South-east', 'North-east'], HOLD = 0.8, FIRST = 0.22, N = 8, UNITS = FIRST + N * (1 + HOLD) + 1;
  const toP = u => { if (u <= FIRST) return 0; u -= FIRST; const i = Math.floor(u / (1 + HOLD)); if (i >= N) return Math.min(9, N + (u - N * (1 + HOLD))); return i + Math.min(1, u - i * (1 + HOLD)); }, scrollOf = i => i === 0 ? 0 : (FIRST + (i - 1) * (1 + HOLD) + 1 + HOLD * 0.52) / UNITS;
  const cv = $('#model'), turnEl = $('#turn'), panels = $$('.panel'), sheets = $('.sheets'), dock = $('#dock'), knob = $('#knob'), range = $('#range'), said2 = $('#clock'), pins = $('#pins'), hint = $('#hint');
  let B = null, W = 0, H = 0, LH = 0, dpr = 1, want = 0, now = 0, busy = false, prev = 0, act = '', tool = 'turn', hold = null, nudged = false, Y = {}, goal = { sun: 14, apart: 0 }, spin = 0, still = 0;
  const reach = () => Y.stageH - LH;
  NAMES.forEach((n, i) => { const b = el('button', { type: 'button', title: n }, el('span', { textContent: n })); b.onclick = () => scrollTo({ top: Y.stage + scrollOf(i) * reach(), behavior: calm.matches ? 'auto' : 'smooth' }); sheets.append(b); });
  const LABEL = { sun: 'Time of day', apart: 'How far apart' };
  function pick(t) {
    if (t === 'rooms') { sheets.children[2].click(); return; } tool = t; $$('#dock [data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === t)); knob.hidden = t === 'turn'; live.dataset.tool = t; B.R[t === 'turn' ? 'turn' : t].load();
    if (t !== 'sun') goal.sun = B.SUN0; else if (goal.sun === B.SUN0) goal.sun = fayoum().v; if (t !== 'apart') goal.apart = 0; if (t !== 'turn') { spin = 0; hint.classList.add('off'); }
    if (t !== 'turn') { range.min = 0; range.max = t === 'sun' ? B.HOURS.length - 1 : B.APART - 1; range.step = 0.05; if (t === 'apart') goal.apart = B.APART - 1; range.value = goal[t]; range.setAttribute('aria-label', LABEL[t]); word(); } wake();
  }
  function word() { said2.textContent = tool === 'sun' ? B.clock(+range.value) : +range.value < 1 ? 'Together' : +range.value > B.APART * 0.92 ? 'Shell, ribs, floors, ground' : 'Lifting'; range.setAttribute('aria-valuetext', said2.textContent); range.style.setProperty('--v', (range.value - range.min) / (range.max - range.min)); }
  range.addEventListener('input', () => { goal[tool] = +range.value; word(); wake(); });
  dock.addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b && B) pick(b.dataset.tool); });

  function measure() {
    if (!B || shown !== 'home') return; const w = live.clientWidth, h = live.clientHeight; if (!w || !h) return; LH = h; const d = Math.min(devicePixelRatio || 1, w < 900 ? 2 : 1.5);
    const at = id => { let e = $(id), y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; };
    Y = { stage: at('#stage'), stageH: stage.offsetHeight, work: at('#work'), clay: at('#l-working'), rock: at('#l-eagle'), sea: at('#l-light'), hand: at('#l-hand'), deep: at('#deep'), end: at('#end'), endH: $('#end').offsetHeight };
    PLAY.concat(FALL).forEach(p => { p.y = at('#' + p.el.id); p.h = p.el.offsetHeight; });
    if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; B.resize(w, h, d); PLAY.forEach(p => { if (p.api) { p.api.resize(w, h, Math.min(d, 1.5)); p.still = false; } }); if (deep) deep.resize(w, h, deepPx(d)); if (look) look.resize(innerWidth, innerHeight, Math.min(d, 1.5)); if (range.value && tool !== 'turn') B.R[tool].load(); }
    wake();
  }

  function drawStage(S, dt) {
    want = toP(clamp((S - Y.stage) / reach(), 0, 1) * UNITS); now += (want - now) * (1 - Math.exp(-dt / 130)); if (Math.abs(want - now) < 0.0008) now = want;
    const s = B.S, k = 1 - Math.exp(-dt / 170), n = B.turns, near = Math.round(now), sweep = ss(0.12, 0.86, (clamp((S - Y.stage) / reach(), 0, 1) * UNITS - FIRST - (near - 1) * (1 + HOLD) - 1) / HOLD); s.wipe = near !== lastNear ? sweep : s.wipe + (sweep - s.wipe) * (1 - Math.exp(-dt / 90)); if (Math.abs(sweep - s.wipe) < 0.002) s.wipe = sweep; lastNear = near; moved = s.wipe !== sweep; if (now > 0.02) { goal.sun = B.SUN0; B.R.film.load(); if (tool !== 'turn') pick('turn'); }
    // let the building come back to its first view before it is cut
    if (!hold) { s.turn += spin * dt / 1000; spin *= Math.exp(-dt / 420); if (Math.abs(spin) < 0.6) spin = 0; }
    if (now > 0.005 || tool !== 'turn') { const t = ((s.turn % n) + n) % n, back = t > n / 2 ? t - n : t; s.turn = Math.abs(back) < 0.3 ? 0 : back * Math.exp(-dt / 140); spin = 0; }
    s.sun += (goal.sun - s.sun) * k; s.apart += (goal.apart - s.apart) * k; if (Math.abs(goal.apart - s.apart) < 0.01) s.apart = goal.apart; if (Math.abs(goal.sun - s.sun) < 0.01) s.sun = goal.sun;
    const key = [now, s.wipe, s.turn, s.sun, s.apart].map(v => v.toFixed(3)).join(); if (key !== lastKey || B.dirty) { lastKey = key; s.film = now; const r = B.draw(); live.classList.toggle('paper', r.studio > 0.5); live.classList.toggle('night', now < 0.1 && (s.sun < 1.6 || s.sun > 18.6)); top.classList.toggle('dark', r.studio > 0.5); }
    panels.forEach((q, i) => { const o = 1 - ss(0.06, 0.3, Math.abs(now - i)); q.style.opacity = o; q.style.visibility = o > 0.01 ? 'visible' : 'hidden'; });
    const cur = Math.min(8, Math.round(now)); if (cur !== lastCur) { lastCur = cur; [...sheets.children].forEach((b, i) => { if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }
    live.classList.toggle('open', now < 0.12); live.classList.toggle('away', now > 8.6); const pn = 1 - ss(0.05, 0.16, Math.abs(now - 2)); pins.style.opacity = pn; pins.style.visibility = pn > 0.05 ? 'visible' : 'hidden'; if (pn > 0.05) [...pins.children].forEach(b => { const [x, y] = B.onPlan(2, +b.dataset.s, +b.dataset.w); b.style.transform = `translate(${x}px,${y}px)`; });
  }
  let lastKey = '', lastCur = -1, lastNear = -1, moved = false;

  const tick = t => {
    busy = false; if (!B || shown !== 'home') { prev = 0; return; } const S = scrollY, dt = Math.min(60, prev ? t - prev : 16); prev = t; const out = S - Y.stage - reach();
    if (out < H) drawStage(S, dt); else top.classList.remove('dark');
    // the ground moves a little slower than the page, and the lamp follows the hand
    layers.forEach(l => { const y = l.el.offsetTop - S; if (y < H && y + l.el.offsetHeight > 0) l.bg.style.setProperty('--p', ((-(y + l.el.offsetHeight / 2 - H / 2)) * 0.05).toFixed(1) + 'px'); });
    act = ''; fall(S, dt); PLAY.forEach(p => {
      if (S > p.y - H * 1.6 && S < p.y + p.h && !p.asked) setUp(p); if (!p.api || S < p.y - H || S > p.y + p.h) return; if (!p.api.ready) { act = 'load'; return; } p.el.classList.add('live2');
      if (p.api.busy === false && !p.at && p.still) return; p.still = p.api.busy === false; p.api.update(dt / 1000, 1); p.api.render(); if (!p.still) act = p.n; const q = p.api.spot(); if (q) p.orb.style.transform = `translate(${q[0] * W}px,${q[1] * H}px)`;
      if (!p.api.won && Math.abs(S - p.y) < H * 0.3) { p.idle += dt; if (p.idle > 16000 && !p.told && !p.at) { p.told = true; tell('Stuck? Press Show me, or keep scrolling.'); } }
    });
    if (S > Y.sea && film && !film.dataset.on) { film.dataset.on = 1; film.preload = 'auto'; film.src = film.dataset[W / H < 0.95 ? 't' : 'w']; }
    marker(S); const moving = act || moved || Math.abs(want - now) > 0 || spin || hold || Math.abs(goal.sun - B.S.sun) > 0 || Math.abs(goal.apart - B.S.apart) > 0 || B.dirty || (now > 0 || tool !== 'turn') && B.S.turn !== 0; if (moving) wake(); else prev = 0;
  };
  function wake() { if (!busy && B) { busy = true; requestAnimationFrame(tick); } }
  const layers = $$('.layer').map(e => ({ el: e, bg: e.querySelector('.bg') })).filter(l => l.bg);

  // ---- the five walls. One picture on the graphics card serves them all; it moves to the wall the visitor is at
  const FALL = $$('.fall').map(el => ({ el, i: +el.dataset.world, y: 0, h: 0, host: el.querySelector('.rock'), over: el.querySelector('.over'), start: el.querySelector('.start'), ink: el.querySelector('.inkbtn'), shown: -1 }));
  // ---- the five hidden drawings: a quiet count on every wall, and one sheet when all are found
  const five = $('#five'); let owed = false;
  const count = () => FALL.forEach(f => { const n = inks.size, all = n === 5, t = all ? 'See all five drawings on one sheet' : `${n} of 5 hidden drawings found`; let c = f.count; if (!c || (c.tagName === 'BUTTON') !== all) { const b = el(all ? 'button' : 'p', { className: 'fives' }); if (all) { b.type = 'button'; b.onclick = () => sheet(false); } if (c) c.replaceWith(b); else f.el.querySelector('.pin').append(b); f.count = c = b; } c.hidden = !n; if (c.textContent !== t) c.textContent = t; });
  const sheet = fly => { owed = false; five.classList.remove('fly'); const s = $('#fiveseal'), x = s.getContext('2d'); if (x) { x.clearRect(0, 0, 276, 276); Ticket.seal(x, 138, 138, 128); } five.showModal(); five.scrollTop = 0; if (fly && !calm.matches) { void five.offsetWidth; five.classList.add('fly'); if (globalThis.Sound) setTimeout(() => Sound.stamp(), 2800); } };
  const reward = () => { if (!owed) return; if (document.querySelector('dialog[open]')) { setTimeout(reward, 400); return; } sheet(true); };
  const drawn = i => { if (inks.has(i)) return; inks.add(i); try { localStorage.setItem('inks', [...inks].join(' ')); } catch (e) { } if (globalThis.Sound) Sound.stamp(); tell(inks.size === 5 ? 'All five hidden drawings of ADLAA' : `A hidden drawing of ADLAA, ${inks.size} of 5`); count(); if (inks.size === 5) { owed = true; setTimeout(reward, 1500); } };
  $('#unfive').onclick = () => five.close(); $('#fivego').addEventListener('click', () => five.close()); $('#fiveticket').onclick = () => { five.close(); showTicket(); }; $$('#five .fd').forEach(b => { b.onclick = () => enlarge(b.dataset.src, b.dataset.name + ', ADLAA', '1600'); }); count();
  let deep = null, deepTried = false, deepCv = null; const deepPx = d => Math.min(d, W < 900 ? 1.5 : 1.25), stills = () => { deep = null; FALL.forEach(f => { f.host.replaceChildren(); f.host.style.backgroundImage = `url(${f.el.querySelector('.still').getAttribute('src')})`; f.ink.classList.add('lit'); }); wake(); };
  function digIn() {
    deepTried = true; try { deepCv = document.createElement('canvas'); deep = Deep.create(deepCv, { path: '', small: W < 900, calm: calm.matches, wake, lost: stills }); } catch (e) { console.warn(e); } if (!deep) { stills(); return; }
    deep.resize(W, H, deepPx(dpr)); inks.forEach(i => deep.charged(i));
    deep.onfound = i => { FALL[i].ink.classList.add('lit'); drawn(i); };
  }
  function fall(S, dt) {
    for (const f of FALL) {
      const near = S > f.y - H * 1.6 && S < f.y + f.h, seen = S > f.y - H && S < f.y + f.h; if (near && !deepTried) digIn(); const k = (S - f.y) / Math.max(1, f.h - H);
      if (deep && near && deep.world !== f.i && !FALL.some(q => q !== f && S > q.y - H && S < q.y + q.h)) { deep.go(f.i); f.host.append(deepCv); } if (!seen) continue;
      const t = deep ? ss(0.56, 0.74, k) : ss(0.3, 0.5, k); if (f.shown !== t) { f.shown = t; f.over.style.opacity = t; f.over.style.visibility = t > 0.02 ? 'visible' : 'hidden'; f.el.querySelector('.pin').style.setProperty('--shade', deep ? t : 1); } if (f.start) { const a = 1 - ss(0.10, 0.22, k); f.start.style.opacity = a; f.start.style.visibility = a > 0.02 ? 'visible' : 'hidden'; }
      if (!deep || deep.world !== f.i || !deep.ready) { act = deep ? 'load' : act; continue; } deep.bones(got); deep.update(dt / 1000, clamp(k, -0.2, 1)); deep.render(); if (!calm.matches) act = 'fall';
      const q = deep.ink(), on = k < 0.5 && deep.broke() < 0.35; f.ink.style.visibility = on ? 'visible' : 'hidden'; if (on) { f.ink.style.transform = `translate(${(q[0] * W).toFixed(1)}px,${(q[1] * H).toFixed(1)}px)`; f.ink.style.width = (q[2] * W).toFixed(0) + 'px'; f.ink.style.height = (q[3] * H).toFixed(0) + 'px'; } if (deep.charge[f.i] >= 1) f.ink.classList.add('lit');
    }
  }
  FALL.forEach(f => {
    const pin = f.el.querySelector('.pin'), at = e => { if (!deep || deep.world !== f.i) return; const b = pin.getBoundingClientRect(); deep.point((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); wake(); }; let down = null;
    pin.addEventListener('pointermove', at); pin.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; at(e); });
    // a knock on the wall breaks it, and so does walking on
    pin.addEventListener('click', e => { if (!deep || e.target.closest('a,button') || down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) return; if (deep.broke() < 0.05) { deep.strike(); if (globalThis.Sound) Sound.stamp(); wake(); } });
    f.ink.addEventListener('focus', () => { if (deep && f.ink.matches(':focus-visible')) { deep.look(true); wake(); } }); f.ink.addEventListener('blur', () => { if (deep) deep.look(false); });
    f.ink.onclick = () => { if (!deep || deep.charge[f.i] >= 1) { enlarge(f.ink.dataset.src, f.ink.dataset.name + ', ADLAA', '1600'); drawn(f.i); } };
  });

  // ---- hands on the building
  turnEl.addEventListener('pointerdown', e => { if (now > 0.12 || !B) return; if (tool !== 'turn') pick('turn'); goal.sun = B.SUN0; B.R.turn.load(); hold = [e.clientX, B.S.turn, performance.now(), e.clientX]; spin = 0; try { turnEl.setPointerCapture(e.pointerId); } catch (x) { } live.classList.add('held'); hint.classList.add('off'); wake(); });
  turnEl.addEventListener('pointermove', e => { if (!hold) return; const f = B.turns / (W * (W < 900 ? 1.5 : 1.15)); B.S.turn = hold[1] - (e.clientX - hold[0]) * f; const n = performance.now(); if (n - hold[2] > 24) { spin = -(e.clientX - hold[3]) * f / (n - hold[2]) * 1000; hold[2] = n; hold[3] = e.clientX; } wake(); });
  for (const n of ['pointerup', 'pointercancel']) turnEl.addEventListener(n, () => { if (hold && performance.now() - hold[2] > 90) spin = 0; hold = null; live.classList.remove('held'); wake(); });
  turnEl.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || !B || now > 0.12) return; e.preventDefault(); if (tool !== 'turn') pick('turn'); B.R.turn.load(); hint.classList.add('off'); B.S.turn += d * B.turns / 72; wake(); });

  // ---- step inside a room
  // the visitor route through the building: at = the place on the ground floor plan, north = where the middle of the picture looks (degrees on the plan)
  let look = null; const room = $('#room'), ROOMS = {
    plaza: { src: 'img/room-plaza.webp', yaw: 0, pitch: 5, at: [795, 850], north: -68.2, name: 'Arrival plaza', text: 'Today: the desert surface.' },
    lobby: { src: 'img/room-lobby.webp', yaw: 0, pitch: 4, at: [571, 745], north: 55.3, name: 'Lobby and café', text: 'Orientation.' },
    g1: { src: 'img/room-gallery.webp', yaw: 0, pitch: 6, at: [515, 628], north: -8, name: 'Gallery 1', text: 'About 40 million years ago: Whale Valley, with Basilosaurus and Dorudon.' },
    g2: { src: 'img/room-gallery2.webp', yaw: 0, pitch: 2, at: [572, 512], north: 6.8, name: 'Gallery 2', text: 'About 33 million years ago: early primates and elephants.' },
    g3: { src: 'img/room-gallery3.webp', yaw: 0, pitch: 4, at: [690, 466], north: -24.4, name: 'Gallery 3', text: 'Palaeo-art, bringing the bones to life.' },
    lab: { src: 'img/room-lab.webp', yaw: 0, pitch: -6, at: [711, 376], north: 0.1, name: 'Fossil prep lab', text: 'Live: watch the scientists at work.' },
    court: { src: 'img/room-court.webp', yaw: 0, pitch: 6, at: [1066, 600], north: -23.6, name: 'Fossil court', text: 'The dig, with a full-size whale cast.' },
    hall: { src: 'img/room-hall.webp', yaw: 0, pitch: -5, at: [1357, 724], north: -23.8, name: 'Event hall', text: 'Performance under the whale-back. 250 seats and 4 wheelchair spaces step down to a sunken stage.' } }, WALK = Object.keys(ROOMS);
  const script = src => new Promise((ok, no) => { if (globalThis.THREE) return ok(); const s = el('script', { src }); s.onload = ok; s.onerror = no; document.head.append(s); });
  let here = null; const compass = () => { if (look && here) { const r = look.place || ROOMS[here]; $('#youlook').setAttribute('transform', 'translate(' + ROOMS[here].at + ') rotate(' + (look.yaw + (look.walking ? look.base : r.north)) + ')'); } };
  function sign(id) { // the words, the plan and the two buttons follow the place you stand in
    const r = ROOMS[id], n = WALK.indexOf(id), next = WALK[n + 1]; here = id; $('#roomname').textContent = r.name; $('#roomtext').textContent = r.text; $('#roomcv').setAttribute('aria-label', r.name + ', seen from inside. Use the arrow keys to look around.'); $('#roomstep').textContent = 'Stop ' + (n + 1) + ' of 8'; $('#walkback').disabled = !n; $('#walkon').hidden = !next; $('#walkon').textContent = next ? 'Walk to ' + ROOMS[next].name : ''; $$('#roomplan [data-stop]').forEach(b => b.setAttribute('aria-current', b.dataset.stop === id ? 'step' : 'false')); $('#youlook').setAttribute('transform', 'translate(' + r.at + ') rotate(' + r.north + ')');
  }
  async function enter(id, walk) {
    const r = ROOMS[id], first = !room.open; if (first) { room.classList.remove('ready', 'plain'); room.showModal(); $('#roomcv').focus({ preventScroll: true }); } else if (!walk) room.classList.remove('ready'); sign(id);
    try { await script('lib/three.min.js'); if (!look) { look = Look.create(THREE, $('#roomcv'), { calm: calm.matches, moved: compass }); look.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 1.5)); } const done = ok => { room.classList.toggle('plain', !ok); room.classList.add('ready'); if (!ok) plainRoom(r); compass(); }; if (walk && !first) look.go(r, done); else look.open(r, done); } catch (e) { plainRoom(r); }
  }
  const step8 = d => { const n = WALK.indexOf(here) + d; if (WALK[n]) enter(WALK[n], true); };
  $('#walkon').onclick = () => step8(1); $('#walkback').onclick = () => step8(-1); $('#roomplan').addEventListener('click', e => { const b = e.target.closest('[data-stop]'); if (b && b.dataset.stop !== here) enter(b.dataset.stop, true); });
  const plainRoom = r => { room.classList.add('ready', 'plain'); $('#roomimg').src = r.src.replace('.webp', '-s.webp'); $('#roomimg').alt = r.name; };
  addEventListener('click', e => { const b = e.target.closest('[data-room]'); if (b) { e.preventDefault(); enter(b.dataset.room); } }); $('#leave').onclick = () => room.close(); room.addEventListener('close', () => { if (look) look.close(); });
  $('#roomcv').addEventListener('keydown', e => { const d = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, 0.10], ArrowDown: [0, -0.10] }[e.key]; if (d && look) { e.preventDefault(); look.turn(...d); } }); addEventListener('resize', () => { if (look) look.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 1.5)); });

  // ---- the five puzzles. Each one frees a bone; none of them has to be solved to go on
  const WINS = { sand: ['The skull', 'It has been here for 40 million years.', 'skull', () => Sand], cut: ['A room no plan shows', 'And in it, the whale’s spine.', 'spine', () => Cut], dusk: ['A flipper, in stars', 'It comes down to join the others.', 'flipper', () => Dusk], light: ['A whale', 'The light has freed its rib cage.', 'chest', () => Light], step: ['Water, behind the door', 'And the tail of the whale.', 'tail', () => Step] }, NEEDS3 = { sand: 1, light: 1 };
  const PLAY = $$('[data-puzzle]').map(el => { const n = el.dataset.puzzle, p = { el, n, api: null, asked: false, y: 0, h: 0, cv: el.querySelector('canvas'), orb: el.querySelector('.orb'), say: el.querySelector('.ask p'), name: el.querySelector('.ask h2'), btn: el.querySelector('.showme'), at: null, idle: 0, told: false }; p.first = p.say.textContent; return p; });
  async function setUp(p) {
    p.asked = true; try {
      if (NEEDS3[p.n]) await script('lib/three.min.js'); const small = W < 900; p.api = WINS[p.n][3]().create(globalThis.THREE, p.cv, { path: '', small, map: p.n === 'light' ? (small ? 768 : 1024) : (small ? 230 : 340), wake });
      p.api.onwin = () => solved(p, false); p.api.onsay = t => { p.say.textContent = t || p.first; }; p.api.resize(W, H, Math.min(dpr, 1.5)); if (got.has(WINS[p.n][2])) { p.api.finish(); solved(p, true); } wake();
    } catch (e) { console.warn(e); p.el.classList.add('plain'); }
  }
  const solved = (p, before) => { const w = WINS[p.n]; p.name.textContent = w[0]; p.say.textContent = w[1]; p.orb.hidden = true; p.btn.textContent = 'Keep digging'; p.btn.classList.add('hot'); p.el.classList.add('won'); p.el.classList.remove('brush'); if (!before && globalThis.Sound) Sound.solved(Math.min(5, got.size + (got.has(w[2]) ? 0 : 1))); if (!before) setTimeout(() => free(w[2]), 1400); };
  PLAY.forEach(p => {
    // brushing sideways with a finger starts the sand; from then on it can be brushed any way, until it is done or left alone
    let rest = 0; const brush = v => { if (p.n !== 'sand') return; clearTimeout(rest); p.el.classList.toggle('brush', v); if (v) rest = setTimeout(() => brush(false), 9000); };
    if (p.n === 'sand') { const go = el('button', { type: 'button', className: 'pill scrollon', textContent: 'Scroll on' }); go.onclick = () => { brush(false); p.el.nextElementSibling.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); }; p.el.querySelector('.pin').append(go); }
    const start = (x, y) => { if (!p.api) return false; p.idle = 0; if (p.api.down(x / W, (y - p.el.querySelector('.pin').getBoundingClientRect().top) / H)) { p.at = [x, y]; p.el.classList.add('held'); wake(); return true; } return false; };
    p.el.addEventListener('pointerdown', e => { if (!p.api || e.target.closest('.showme,.scrollon')) return; if (p.n === 'dusk' && p.api.stars && e.pointerType !== 'mouse') { const s = p.api.stars, y = e.clientY - p.el.querySelector('.pin').getBoundingClientRect().top; if (e.clientX > s[0] - 24 && e.clientX < s[0] + s[2] + 24 && y > s[1] - 24 && y < s[1] + s[3] + 24) { p.api.take(); wake(); return; } } if (e.pointerType !== 'mouse' && e.target !== p.orb && p.n !== 'sand') return; if (start(e.clientX, e.clientY)) { try { p.el.setPointerCapture(e.pointerId); } catch (x) { } if (e.pointerType === 'mouse') e.preventDefault(); } });
    p.el.addEventListener('pointermove', e => { if (!p.at) { if (p.api && p.api.hover && e.pointerType === 'mouse') { p.api.hover(e.clientX / W, (e.clientY - p.el.querySelector('.pin').getBoundingClientRect().top) / H); wake(); } return; } const top = p.el.querySelector('.pin').getBoundingClientRect().top; p.api.move((e.clientX - p.at[0]) / W, (e.clientY - p.at[1]) / H, e.clientX / W, (e.clientY - top) / H); p.at = [e.clientX, e.clientY]; if (e.pointerType !== 'mouse') brush(!p.api.won); wake(); });
    for (const n of ['pointerup', 'pointercancel']) p.el.addEventListener(n, () => { p.at = null; p.el.classList.remove('held'); if (p.api) p.api.up(); });
    p.orb.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key] || (e.key === ' ' && p.n === 'dusk' ? [1, 0] : null); if (d && p.api) { e.preventDefault(); p.idle = 0; p.api.nudge(...d); wake(); } });
    p.btn.onclick = () => { const next = p.el.nextElementSibling; if (!p.api || p.api.won) next.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); else p.api.show(); wake(); };
  });

  // ---- the ending is a film made from the same models
  const film = $('#film'), endPin = $('#end .pin'); let on = false;
  const begin = () => { on = true; due = 0; if (!film.src) film.src = film.dataset[innerWidth / innerHeight < 0.95 ? 't' : 'w']; if (film.ended || film.currentTime > film.duration - 0.2) film.currentTime = 0; $('#fin').hidden = true; $('#endask').classList.add('off'); endPin.classList.add('on'); $('#hold').hidden = $('#skip').hidden = false; if (globalThis.Sound) Sound.whale(); hud.classList.remove('on'); $('#end').scrollIntoView(); const p = film.play(); if (p && p.catch) p.catch(() => finish()); };
  const finish = () => { if (on) finished(); on = false; $('#hold').hidden = $('#skip').hidden = true; film.playbackRate = 1; if (film.duration && film.currentTime < film.duration - 0.1) film.currentTime = film.duration - 0.05; film.pause(); endPin.classList.add('on'); if (globalThis.Sound) setTimeout(() => Sound.whale(false), 12000); $('#endask').classList.add('off'); $('#fin').hidden = false; $('#fin h2').focus({ preventScroll: true }); };
  $('#wakeup').onclick = begin; $('#again').onclick = () => { film.currentTime = 0; begin(); }; $('#skip').onclick = finish; film.addEventListener('ended', finish); film.addEventListener('error', () => { if (on) finish(); });
  const fast = v => { if (on) film.playbackRate = v ? 2.4 : 1; }; endPin.addEventListener('pointerdown', e => { if (!e.target.closest('button')) fast(true); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) endPin.addEventListener(n, () => fast(false)); addEventListener('keydown', e => { if (e.key === ' ' && on) { e.preventDefault(); fast(true); } }); addEventListener('keyup', e => { if (e.key === ' ') fast(false); });

  // ---- where you are
  const LAYERS = [['The surface', 'ADLAA, 2026/2027'], ['Sandstone', 'ADLAA, 2026/2027'], ['Clay', 'Working drawings, 2026/2027'], ['Night rock', 'Eagle Air, August 2026'], ['Chalk', 'Light and shadow studies'], ['Slate', 'Hand drawings'], ['Sea floor', 'The whale']], hud = $('#hud'); let layer = -1;
  function marker(S) {
    const m = S + H * 0.55, i = [Y.work, Y.clay, Y.rock, Y.sea, Y.hand, Y.deep].filter(y => m > y).length; hud.classList.toggle('on', S > Y.stage + reach() + H * 0.7 && !on && $('#fin').hidden && S < Y.end + Y.endH - H * 0.4);
    if (i !== layer) { layer = i; $('#where').textContent = LAYERS[i][0]; $('#when').textContent = LAYERS[i][1]; root.dataset.layer = i; if (globalThis.Sound) Sound.layer(i); } $('#gauge').style.setProperty('--d', clamp((m - Y.work) / (Y.end - Y.work), 0, 1).toFixed(3));
  }

  addEventListener('scroll', () => { bar(); wake(); }, { passive: true }); addEventListener('hashchange', show);
  const start = () => {
    if (calm.matches) { flat = true; root.classList.add('flat'); bar(); const last = $('#end .still'), seen = () => { const r = last.getBoundingClientRect(); if (done || shown !== 'home' || !r.height || r.top + r.height / 2 > innerHeight || r.bottom < 0) return; removeEventListener('scroll', seen); finished(); }; if (!done) addEventListener('scroll', seen, { passive: true }); return; }
    B = Building.create(cv, { path: '', wake, onready() { live.classList.add('ready'); setTimeout(() => { if (now < 0.1 && !nudged) { nudged = true; B.R.film.load(); setTimeout(() => B.R.turn.load(), 1500); } }, 900); } }); measure(); live.dataset.tool = 'turn'; wake(); new ResizeObserver(() => measure()).observe($('#home')); new ResizeObserver(() => measure()).observe(live);
  };
  globalThis.JOURNEY = { get B() { return B; }, get now() { return now; }, get PLAY() { return PLAY; }, get look() { return look; }, scrollOf, get Y() { return Y; }, reach, pick };
  show(); start();
}
