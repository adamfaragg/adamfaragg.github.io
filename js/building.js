/* ADLAA on the home page. Every picture here is rendered from the 3D model; this file only decides which one to show.
   Scrolling cuts the building open, stop by stop. At the first stop it can be turned, lit through a day and pulled apart. */
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, D = Math.PI / 180;
  // the clock of the day strip, for a day in March when day and night are equally long
  const HOURS = [5.7, 5.95, 6.15, 6.4, 6.8, 7.4, 8.2, 9.2, 10.4, 11.95, 13.4, 14.6, 15.6, 16.4, 17, 17.35, 17.6, 17.8, 17.95, 18.1, 18.25, 18.45, 18.8], SUN0 = 14;
  // the strips for a wide and for a tall screen. fine: the turn and the walk down in many more pictures (reels film and turn, with -plain copies)
  const SETS = {
    w: { fine: true },
    t: { fine: true }
  };
  for (const k in SETS) { const q = SETS[k], w = k === 'w'; q.moves = !q.fine ? [14, 10, 14, 14, 8, 12, 12, 12, 12] : [60, 44, 64, 64, 28, 60, 60, 60, 72]; q.start = q.moves.reduce((a, n) => (a.push(a[a.length - 1] + n), a), [0]); q.apart = q.fine ? 40 : 20; q.turn = q.fine ? (w ? 288 : 240) : w ? 72 : 48; q.film = w ? [q.fine ? 1600 : 1280, 720] : [640, 1136]; q.round = w ? [1600, 900] : [640, 1136]; }
  // stops: how many pictures lead to each one, and what the drawing plane shows there (left, top, right, bottom in metres)
  const STOPS = [null, { box: [-52, -42, 40, 30], plan: 1, sheet: 'first' }, { box: [-62, -47, 66, 53], plan: 1, sheet: 'ground' }, { box: [-36, -9, 72, 19], sheet: 'section' }, { box: [-50, -9, 70, 19], sheet: 'spine' }, { box: [-50, -9, 76, 19], sheet: 'street' }, { box: [-41, -9, 70, 19], sheet: 'west' }, { box: [-76, -9, 50, 19], sheet: 'court' }, { box: [-70, -9, 41, 19], sheet: 'east' }, null];
  const SHEETS = { first: ['draw-first', -47.59, -37.22, 78.81, 58.99, 1], ground: ['draw-ground', -81.13, -50.61, 162.28, 107.39], section: ['draw-section', -35, -19.97, 104.99, 26.46], spine: ['draw-spine', -38.43, -19.77, 118.12, 25.89], street: ['draw-street', -41.99, -19.47, 105.22, 27.18], court: ['draw-elevation', -60.05, -20.02, 112.68, 26.46], west: ['draw-west', -43, -21.2, 115, 21.85], east: ['draw-east', -72, -21.2, 115, 21.85] };
  function create(cv, o) {
    const x = cv.getContext('2d', { alpha: false }), P = o.path || ''; let W = 1, H = 1, px = 1, shape = '', Q = SETS.w, R = {}, hero = null, sheets = {}, dirty = true;
    const S = { film: 0, turn: 0, sun: SUN0, apart: 0, wipe: 1 };
    const size = () => shape === 'w' ? [1280, 720] : [640, 1136], NT = () => Q.turn;
    function use(s) {
      if (s === shape) return; shape = s; Q = SETS[s]; Object.values(R).forEach(r => r.drop()); const f = (n, k, q) => { const a = P + 'reels/' + n + '-' + s; if (q.run) q.plain = a + '-plain.csv'; const r = root.Reel(a + '.csv', k, q); r.ontick = () => { dirty = true; if (o.wake) o.wake(); }; return r; };
      const V = Q.fine ? { run: 8, step: 4, keep: 32 } : { keep: 32 }; R = { film: f('film', Q.start[9] + 1, { ...V, size: Q.film }), turn: f('turn', Q.turn, { ...V, loop: true, size: Q.round }), sun: f('sun', HOURS.length, { keep: 10 }), apart: f('apart', Q.apart, { keep: 14 }) };
      hero = null; const m = new Image(); m.onload = () => { hero = m; dirty = true; if (o.onready) o.onready(); if (o.wake) o.wake(); }; m.src = P + 'img/hero-' + s + '.webp';
    }
    function sheet(n) { if (sheets[n] !== undefined) return sheets[n]; sheets[n] = null; const i = new Image(); i.onload = () => { sheets[n] = i; dirty = true; if (o.wake) o.wake(); }; i.src = P + 'img/' + SHEETS[n][0] + '.webp'; return null; }
    // how a rendered picture lies on the screen: it fills the screen at the start and shows all of itself at a drawing
    function lay(k) { const [w, h] = size(), c = Math.max(W / w, H / h), f = Math.min(W / w, H / h), s = mix(c, Math.min(c, f * 1.12), k); return { s, x: (W - w * s) / 2, y: (H - h * s) / 2, w: w * s, h: h * s }; }
    // the cuts are photographed wider than the screen usually is
    function wide(k) { const L = lay(k), w = Q.fine && shape === 'w' ? L.w * 1.25 : L.w; return { s: L.s, x: (W - w) / 2, y: L.y, w, h: L.h }; }
    const PAPER = '#cfcbc4';
    function put(img, a, L, fill) {
      if (!img || a <= 0.003) return; x.globalAlpha = a; const iw = img.width, ih = img.height, l = Math.round(L.x), t = Math.round(L.y), w = W - 2 * l, h = H - 2 * t;
      x.drawImage(img, l, t, w, h);
      // on an unusual window the empty studio simply goes on past the picture
      if (fill && l > 0) { x.drawImage(img, 0, 0, 2, ih, 0, t, l, h); x.drawImage(img, iw - 2, 0, 2, ih, W - l, t, l, h); } if (fill && t > 0) { x.drawImage(img, 0, 0, iw, 2, l, 0, w, t); x.drawImage(img, 0, ih - 2, iw, 2, l, H - t, w, t); }
      x.globalAlpha = 1;
    }
    // a place between two pictures is a mix of both
    function strip(r, v, a, L, fill, or) { const i = Math.floor(v), t = v - i; put(r.best(i) || or, a, L, fill); if (t > 0.04) { const j = r.near(i + 1); if (j >= 0 && Math.abs(j - i - 1) < 1.5) put(r.get(j), a * t, L, fill); } }
    // where a point of the drawing plane falls on the screen, at a stop
    function plane(i) { const b = STOPS[i].box, a = size()[0] / size()[1], m = shape === 'w' ? 1.05 : 1.05, sp = Math.max((b[3] - b[1]) * m * (STOPS[i].plan ? 1 : 1.25), (b[2] - b[0]) * m / a), L = lay(1), k = L.h / sp, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2 * (STOPS[i].plan ? 1 : -1); return { k, x: u => W / 2 + (u - cx) * k, y: v => H / 2 + (v - cy) * k }; }
    function toFilm(p) { const i = Math.min(8, Math.floor(p)); return Q.start[i] + (p - i) * Q.moves[i]; }        // stop number -> film picture
    function draw() {
      dirty = false; x.setTransform(px, 0, 0, px, 0, 0); x.globalAlpha = 1; x.imageSmoothingQuality = 'high'; const p = S.film, f = toFilm(p), end = p > 8.5, studio = Math.max(end ? 1 - ss(8.72, 9, p) : ss(0, 0.16, p), ss(0, 0.07 * Q.apart, S.apart));
      const k = end ? ss(9, 8.4, p) : ss(0.1, 0.8, p); x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
      if (studio > 0) { if (S.apart > 0.01) strip(R.apart, S.apart, 1, wide(0), true); else strip(R.film, f, 1, wide(k), true); }
      if (studio < 1) {
        const L = lay(0), n = NT(), tt = ((S.turn % n) + n) % n; let a = 1 - studio; if (studio > 0 && studio < 1) a = 1 - studio;
        const spun = Math.min(tt, n - tt) > 0.45 && !end; if (spun) { strip(R.turn, Q.fine ? tt : Math.round(tt) % n, a, L, false, hero); const lag = Math.min(1, Math.abs(S.sun - SUN0) / 2.5); if (lag > 0.02) put(R.sun.best(Math.round(S.sun)), a * lag, L); } else if (Math.abs(S.sun - SUN0) > 0.02 && !end) { const i = Math.floor(S.sun), t = S.sun - i, b = R.sun.best(i); put(b || hero, a, L); if (t > 0.02 && b) put(R.sun.get(R.sun.near(i + 1)), a * t, L); } else put(hero, a, L);
      }
      // the real drawing, laid over its cut
      const near = Math.round(p), on = near > 0 && near < 9 ? ss(p > near ? 0.24 : 0.06, 0.02, Math.abs(p - near)) * (S.wipe > 0.001 ? 1 : 0) : 0;
      if (on > 0) {
        const q = SHEETS[STOPS[near].sheet], im = sheet(STOPS[near].sheet), l = plane(near), cut = W * S.wipe;
        if (im) { x.save(); if (S.wipe < 0.999) { x.beginPath(); x.rect(0, 0, cut, H); x.clip(); } x.fillStyle = '#fff'; x.globalAlpha = on * (q[5] ? 0.72 : 1); x.fillRect(0, 0, W, H); x.globalAlpha = on; x.globalCompositeOperation = 'multiply'; x.drawImage(im, l.x(q[1]), l.y(q[2]), q[3] * l.k, q[4] * l.k); x.globalCompositeOperation = 'source-over'; if (q[5] || STOPS[near].plan) { const g = x.createLinearGradient(0, 44, 0, 78); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 78); } x.restore(); if (S.wipe < 0.999) { x.fillStyle = '#1f6273'; x.fillRect(cut - 1, 0, 2, H); } }
      } for (const j of [near, near + 1]) if (STOPS[j] && Math.abs(p - j) < 1.2) sheet(STOPS[j].sheet);
      return { studio, on };
    }
    return {
      S, HOURS, SUN0, STOPS, get APART() { return Q.apart; }, plane, draw, get R() { return R; }, get shape() { return shape; }, get dirty() { return dirty; }, set dirty(v) { dirty = v; }, get turns() { return NT(); }, get ready() { return !!hero; },
      resize(w, h, d) { W = w; H = h; px = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; use(w / h < 0.95 ? 't' : 'w'); dirty = true; },
      // model coordinates (south, west) to the plan on screen
      onPlan(i, sx, sw) { const l = plane(i), t = 53.5 * D; return [l.x(sx * Math.cos(t) - sw * Math.sin(t)), l.y(sx * Math.sin(t) + sw * Math.cos(t))]; },
      clock(v) { const i = Math.min(HOURS.length - 2, Math.floor(v)), h = mix(HOURS[i], HOURS[i + 1], v - i), m = Math.round(h * 60 / 5) * 5; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
    };
  }
  root.Building = { create, clamp, mix, ss };
})(globalThis);
