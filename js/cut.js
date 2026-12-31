/* The section line. The building of the working drawings, rendered at ninety-two positions of a plane that slides through it.
   Somewhere along the way the plane passes a room that no plan shows. */
(function (root) {
  const { clamp, mix, ss } = root.Building, ROOM = [21.7, 23.7];
  function create(T, cv, o) {
    const x = cv.getContext('2d'); let W = 1, H = 1, px = 1, tall = null, P = null, reel = null, time = 0, c = -2.6, goal = -2.6, won = -1, seen = false, drag = false, auto = -1, from = 0, still = 0, told = ''; const A = -2.6, Z = 37.2;
    const at = v => { const f = clamp((v - A) / (Z - A) * (P.length - 1), 0, P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), t = f - i, m = k => [mix(P[i][k][0], P[i + 1][k][0], t), mix(P[i][k][1], P[i + 1][k][1], t)]; return { f, top: m('top'), foot: m('foot'), back: m('back') }; };
    const lay = () => { const [w, h] = tall ? [640, 1136] : [1280, 720], s = tall ? Math.max(W / w, H / h * 0.86) : Math.min(Math.max(W / w, H / h), Math.min(W / w, H / h) * 1.06); return { w: w * s, h: h * s, x: (W - w * s) / 2 + (tall ? 0 : W * 0.13), y: (H - h * s) / 2 - (tall ? H * 0.06 : 0) }; }, win = () => { if (won < 0) { won = time; goal = 22.9; if (api.onwin) api.onwin(); } };
    const api = {
      get won() { return won >= 0; }, get ready() { return !!P && reel.have > 0; }, get c() { return c; }, get busy() { return won < 0 || time - won < 4; },
      resize(w, h, d) { W = w; H = h; px = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const t = w / h < 0.95; if (t !== tall) { tall = t; if (reel) reel.drop(); const n = t ? 't' : 'w'; P = root.CUTS[n]; reel = root.Reel(o.path + 'reels/cuts-' + n + '.csv', P.length, { keep: 24 }); reel.ontick = o.wake; reel.load(); } },
      down() { if (won < 0) drag = seen = true; return won < 0; }, up() { drag = false; }, move(dx) { if (!drag || won >= 0) return; const L = lay(), a = at(goal), b = at(Math.min(Z, goal + 1)), l = (b.top[0] - a.top[0]) * L.w / W || 0.01; goal = clamp(goal + dx / l, A, Z); },
      nudge(a, b) { if (won < 0) { seen = true; goal = clamp(goal + (a || b) * 0.7, A, Z); } }, show() { if (won < 0 && auto < 0) { seen = true; auto = time; from = c; } }, finish() { won = time - 99; c = goal = 22.9; },
      spot() { const L = lay(), p = at(c).top; return [(L.x + p[0] * L.w) / W, (L.y + p[1] * L.h) / H]; },
      update(dt) {
        time += dt; if (!seen && won < 0) goal = 1.4 + 3.2 * Math.sin(time * 0.8); if (auto >= 0 && won < 0) { const q = ss(0, 3.2, time - auto); goal = mix(from, 22.9, q); if (q >= 1) win(); } c += (goal - c) * (1 - Math.exp(-dt * (drag ? 18 : 6)));
        still = c > ROOM[0] && c < ROOM[1] && seen && auto < 0 ? still + dt : 0; if (won < 0 && still > 0.45) win(); const say = won >= 0 || !seen ? '' : c > 15.4 && c < 18 ? 'This is where section B-B cuts, through the stairs.' : c > 18.6 && c < 27 ? 'There is light under the floor.' : ''; if (say !== told) { told = say; if (api.onsay) api.onsay(say); }
      },
      render() {
        x.setTransform(px, 0, 0, px, 0, 0); x.clearRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; const L = lay(), q = at(c), i = Math.round(q.f), im = reel.best(i); if (im) x.drawImage(im, L.x, L.y, L.w, L.h);
        const g = won < 0 ? 0 : ss(0, 1, time - won), a = won < 0 ? 1 : 1 - ss(0.6, 1.6, time - won), S = p => [L.x + p[0] * L.w, L.y + p[1] * L.h], t = S(q.top), f = S(q.foot), b = S(q.back), d = [b[0] + f[0] - t[0], b[1] + f[1] - t[1]];
        if (a > 0) { x.globalAlpha = a; x.beginPath(); for (const p of [t, f, d, b]) x.lineTo(p[0], p[1]); x.closePath(); x.fillStyle = 'rgba(120,205,220,.07)'; x.fill(); x.strokeStyle = '#8fd3df'; x.lineWidth = 2; x.stroke(); x.globalAlpha = 1; }
        if (g > 0) { x.globalCompositeOperation = 'lighter'; const m = [mix(f[0], d[0], 0.36), mix(f[1], d[1], 0.36) - L.h * 0.055], r = L.w * 0.16, gr = x.createRadialGradient(m[0], m[1], 0, m[0], m[1], r); gr.addColorStop(0, `rgba(255,150,60,${0.34 * g})`); gr.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = gr; x.fillRect(m[0] - r, m[1] - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; }
      }
    }; return api;
  }
  root.Cut = { create };
})(globalThis);
