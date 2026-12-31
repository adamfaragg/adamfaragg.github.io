/* Into the drawing. The colonnade sketch, then the place it shows, seen from exactly where it was drawn, and then a walk down it. */
(function (root) {
  const { clamp, mix, ss } = root.Building, N = 130;
  function create(T, cv, o) {
    const x = cv.getContext('2d'), P = o.path || '', sheet = new Image(), first = new Image(); let ok = 0, W = 1, H = 1, px = 1, tall = null, reel = null, k = 0, v = 0, hold = false, auto = false, seen = false, time = 0, won = -1, told = '', push = 0; const load = () => { ok++; if (o.wake) o.wake(); }; sheet.onload = first.onload = load; sheet.src = P + 'img/hand-colonnade.webp'; first.src = P + 'img/arcade.webp';
    const win = () => { if (won < 0) { won = time; if (api.onwin) api.onwin(); } }, cover = (im, w, h, a) => { const s = Math.max(W / w, H / h); x.globalAlpha = a; x.drawImage(im, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s); x.globalAlpha = 1; };
    const api = {
      get won() { return won >= 0; }, get ready() { return ok >= 2; }, get k() { return k; }, get busy() { return won < 0 || time - won < 3; }, press: true,
      resize(w, h, d) { W = w; H = h; px = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const t = w / h < 0.95; if (t !== tall) { tall = t; if (reel) reel.drop(); reel = root.Reel(P + 'reels/arcade-' + (t ? 't' : 'w') + '.csv', N, { keep: 24 }); reel.ontick = o.wake; reel.load(); } },
      down() { if (won < 0) hold = seen = true; return won < 0; }, up() { hold = false; }, move(dx, dy) { if (hold) push = clamp(push + Math.abs(dy) * 0.12, 0, 0.2); }, nudge(a, b) { if (won < 0) { seen = true; push = clamp(push + (b || a) * 0.06, -0.06, 0.2); } }, show() { if (won < 0) seen = auto = true; }, finish() { won = time - 99; k = 1; }, spot: () => null,
      update(dt) { time += dt; const go = (hold || auto) && won < 0 ? 1 : 0; v += (go * (auto ? 0.19 : 0.15) - v) * (1 - Math.exp(-dt * 3)); const p = push * (1 - Math.exp(-dt * 5)); push -= p; k = clamp(k + v * dt + p, 0, 1); if (!seen) k = 0.05 + 0.045 * Math.sin(time * 1.1); if (k >= 0.99 && won < 0) win(); const say = won >= 0 || !seen ? '' : k > 0.80 ? 'There is water behind the door.' : k > 0.30 ? 'Keep walking.' : ''; if (say !== told) { told = say; if (api.onsay) api.onsay(say); } },
      render() {
        if (ok < 2) return; x.setTransform(px, 0, 0, px, 0, 0); x.clearRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; const a = 0.815, h0 = tall ? Math.min(H * 0.62, W * 0.86 / a) : H * 0.74, w0 = h0 * a, z = ss(0.17, 0.34, k), cy = tall ? H * 0.40 : H * 0.49, cx = tall ? W / 2 : W * 0.62;
        // the sheet grows around its vanishing point until it is the whole view
        const g = Math.pow(Math.max(W / w0, H / h0) * 2.1, z), w = w0 * g, h = h0 * g, vx = 0.24, vy = 0.655, X = mix(cx - w0 / 2 + vx * w0, W * 0.5, z) - vx * w, Y = mix(cy - h0 / 2 + vy * h0, H * 0.52, z) - vy * h, cut = ss(0.0, 0.17, k), in_ = ss(0.26, 0.36, k);
        if (in_ < 1) { x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = '#f4f1ea'; x.fillRect(X, Y, w, h); x.restore(); x.drawImage(sheet, X, Y, w, h); if (cut > 0) { x.save(); x.beginPath(); x.rect(X, Y, w * cut, h); x.clip(); x.drawImage(first, X, Y, w, h); x.restore(); if (cut < 1) { x.fillStyle = '#1f6273'; x.fillRect(X + w * cut - 1.5, Y - 12, 3, h + 24); } } }
        if (in_ > 0) { const f = ss(0, 1, 0) + (k - 0.30) / 0.70 * (N - 1), i = clamp(Math.floor(f), 0, N - 1), im = reel.best(i); if (im) { const q = tall ? [640, 1136] : [1280, 720]; cover(im, q[0], q[1], in_); const t = f - i; if (t > 0.05 && i < N - 1 && reel.near(i + 1) === i + 1) { const b = reel.get(i + 1); if (b) cover(b, q[0], q[1], in_ * t); } } }
        if (won >= 0) { const q = time - won, b = ss(0, 0.3, q) * (1 - ss(0.3, 1.8, q)); if (b > 0) { x.fillStyle = `rgba(150,225,240,${0.7 * b})`; x.fillRect(0, 0, W, H); } }
      }
    }; return api;
  }
  root.Step = { create };
})(globalThis);
