/* Standing inside a room: one round picture from the 3D model, seen from its middle. Drag, or use the arrow keys, to look around. */
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = Math.PI / 180;
  function create(T, cv, o) {
    const R = new T.WebGLRenderer({ canvas: cv, context: o && o.context, antialias: false, alpha: false, preserveDrawingBuffer: !!(o && o.keep) }); R.outputColorSpace = T.LinearSRGBColorSpace; const S = new T.Scene(), C = new T.PerspectiveCamera(70, 1, 0.1, 100), M = new T.MeshBasicMaterial({ toneMapped: false }), B = new T.Mesh(new T.SphereGeometry(20, 96, 48).scale(-1, 1, 1), M); B.rotation.y = -Math.PI / 2; S.add(B); const M2 = new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0, depthTest: false }), B2 = new T.Mesh(B.geometry, M2); B2.rotation.y = -Math.PI / 2; B2.renderOrder = 2; B2.visible = false; S.add(B2); let walk = null;
    let W = 1, H = 1, yaw = 0, pitch = 0, vy = 0, vp = 0, hold = null, wide = 70, on = false, prev = 0, idle = 0, cur = null, busy = false, glide = null;
    const api = {
      resize(w, h, d) { W = w; H = h; R.setPixelRatio(d); R.setSize(w, h, false); C.aspect = w / h; wide = w / h < 0.95 ? 84 : 62; C.fov = wide; C.updateProjectionMatrix(); wake(); },
      load(room, set, no) { const max = R.capabilities.maxTextureSize, src = room.src.replace('.webp', max < 5000 || innerWidth < 900 ? '-s.webp' : '.webp'), fit = t => { t.colorSpace = T.NoColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; set(t); }; if (o && o.tex) fit(o.tex(src)); else new T.TextureLoader().load(src, fit, undefined, no); },
      open(room, done) { cur = room; walk = null; B2.visible = false; yaw = (room.yaw || 0) * D; pitch = (room.pitch || 0) * D; vy = vp = 0; idle = 0; C.fov = wide; C.updateProjectionMatrix(); api.load(room, t => { if (cur !== room) return t.dispose(); if (M.map) M.map.dispose(); M.map = t; M.needsUpdate = true; on = true; done && done(true); wake(); }, () => done && done(false)); },
      // walk on: turn to face the way there, move forward, and let the next place come up in front
      go(room, done) {
        if (!on || !cur || cur.north == null || room.north == null || (o && o.calm)) return api.open(room, done);
        const from = cur, dx = room.at[0] - from.at[0], dy = room.at[1] - from.at[1], way = Math.atan2(dx, -dy) / D, near = (a, b) => { let d = (a - b) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
        const y1 = (yaw / D + near(way - from.north, yaw / D)) * D; cur = room; vy = vp = 0;
        api.load(room, t => { if (cur !== room) return t.dispose(); walk = { t: 0, base: from.north, y0: yaw, y1, p0: pitch, turn: (from.north - room.north) * D, room, tex: t, end: (way - room.north) * D, done, sent: false }; M2.map = t; M2.opacity = 0; M2.needsUpdate = true; B2.visible = true; wake(); }, () => done && done(false));
      },
      get yaw() { return yaw / D; }, get walking() { return !!walk; }, get base() { return walk ? walk.base : cur ? cur.north : 0; }, get place() { return cur; },
      close() { on = false; walk = null; B2.visible = false; if (M2.map) { M2.map.dispose(); M2.map = null; } if (M.map) { M.map.dispose(); M.map = null; } },
      turn(a, b) { if (walk) return; glide = null; yaw += a; pitch = clamp(pitch + b, -70 * D, 70 * D); idle = -9; wake(); }, draw
    };
    function draw() { C.rotation.set(pitch, 0, 0, 'YXZ'); C.rotation.order = 'YXZ'; C.rotation.y = -yaw; R.render(S, C); }
    function tick(t) { busy = false; if (!on) { prev = 0; return; } const dt = Math.min(0.05, prev ? (t - prev) / 1000 : 0.016); prev = t;
      if (walk) {
        const w = walk, e = x => x * x * (3 - 2 * x); w.t = Math.min(1, w.t + dt / 2.1); const a = e(clamp(w.t / 0.42, 0, 1)), b = e(clamp((w.t - 0.30) / 0.70, 0, 1)), c = e(clamp((w.t - 0.50) / 0.42, 0, 1));
        yaw = w.y0 + (w.y1 - w.y0) * a; pitch = w.p0 * (1 - a) - 0.02 * a; C.fov = wide * (1 - 0.42 * b * (1 - c)); C.updateProjectionMatrix(); B2.rotation.y = -Math.PI / 2 + w.turn; M2.opacity = c;
        if (!w.sent && w.t > 0.55) { w.sent = true; w.done && w.done(true); }
        if (w.t >= 1) { if (M.map) M.map.dispose(); M.map = w.tex; M.needsUpdate = true; M2.map = null; B2.visible = false; const to = w.end + 0; yaw = to; walk = null; C.fov = wide; C.updateProjectionMatrix(); w.ease = null; const goal = (w.room.yaw || 0) * D; let d = goal - yaw; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; glide = { d, p: (w.room.pitch || 0) * D - pitch, t: 0, y: yaw, q: pitch }; }
        draw(); wake(); o && o.moved && o.moved(); return;
      }
      if (glide && !hold) { glide.t = Math.min(1, glide.t + dt / 1.8); const k = glide.t * glide.t * (3 - 2 * glide.t); yaw = glide.y + glide.d * k; pitch = glide.q + glide.p * k; if (glide.t >= 1) glide = null; draw(); wake(); o && o.moved && o.moved(); return; } if (hold) glide = null;
      if (!hold) { yaw += vy * dt; pitch = clamp(pitch + vp * dt, -70 * D, 70 * D); vy *= Math.exp(-dt * 3.2); vp *= Math.exp(-dt * 4); idle += dt; if (idle > 1.2 && !(o && o.calm)) yaw += dt * 0.035 * Math.min(1, (idle - 1.2) / 2); } draw(); wake(); o && o.moved && o.moved(); }
    function wake() { if (!busy && on) { busy = true; requestAnimationFrame(tick); } }
    if (cv.addEventListener) {
      cv.addEventListener('pointerdown', e => { hold = [e.clientX, e.clientY, performance.now()]; try { cv.setPointerCapture(e.pointerId); } catch (x) { } }); cv.addEventListener('pointermove', e => { if (!hold || walk) return; const k = C.fov * D / H, dx = -(e.clientX - hold[0]) * k, dy = (e.clientY - hold[1]) * k, n = performance.now(), q = Math.max(8, n - hold[2]) / 1000; yaw += dx; pitch = clamp(pitch + dy, -70 * D, 70 * D); vy = vy * 0.6 + dx / q * 0.4; vp = vp * 0.6 + dy / q * 0.4; hold = [e.clientX, e.clientY, n]; idle = -4; });
      for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { hold = null; });
    }
    return api;
  }
  root.Look = { create };
})(globalThis);
