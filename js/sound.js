/* Quiet sounds, off until the visitor turns them on: wind above ground, sand, water below, and the whale's song.
   The song has five parts, and each bone that is freed adds one. They are loaded only once the sound is on. */
(function (root) {
  let C = null, out = null, beds = {}, on = false, layer = 0, wash = null; const LEVEL = { wind: [0.5, 0.35, 0.10, 0.05, 0, 0, 0], sand: [0, 0.35, 0.12, 0.04, 0, 0, 0], low: [0.02, 0.05, 0.22, 0.30, 0.22, 0.30, 0.35], water: [0, 0, 0, 0.05, 0.42, 0.5, 0.42] };
  const noise = s => { const n = C.sampleRate * s | 0, b = C.createBuffer(1, n, C.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < n; i++) { p = p * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = p * 2.4; } for (let i = 0; i < 2000; i++) d[i] = d[i] * i / 2000 + d[n - 2000 + i] * (1 - i / 2000); return b; };
  function build() {
    C = new (root.AudioContext || root.webkitAudioContext)(); out = C.createGain(); out.gain.value = 0; out.connect(C.destination); const nb = noise(6);
    const bed = (name, type, f, q, wob, rate) => { const s = C.createBufferSource(), l = C.createBiquadFilter(), g = C.createGain(), o = C.createOscillator(), og = C.createGain(); s.buffer = nb; s.loop = true; s.loopEnd = 5.9; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; o.frequency.value = rate; og.gain.value = wob; o.connect(og); og.connect(l.frequency); s.connect(l); l.connect(g); g.connect(out); s.start(0, Math.random() * 4); o.start(); beds[name] = g; };
    bed('wind', 'bandpass', 420, 0.8, 220, 0.09); bed('sand', 'highpass', 3200, 0.4, 700, 0.21); bed('water', 'lowpass', 380, 0.9, 160, 0.13); const o = C.createOscillator(), g = C.createGain(); o.type = 'sine'; o.frequency.value = 48; g.gain.value = 0; o.connect(g); g.connect(out); o.start(); beds.low = g;
    wash = C.createDelay(2); wash.delayTime.value = 0.42; const fb = C.createGain(), lp = C.createBiquadFilter(); fb.gain.value = 0.55; lp.type = 'lowpass'; lp.frequency.value = 900; wash.connect(lp); lp.connect(fb); fb.connect(wash); lp.connect(out);
  }
  const set = () => { if (!C) return; for (const k in beds) beds[k].gain.setTargetAtTime(LEVEL[k][layer] * 0.32, C.currentTime, 0.8); };
  const tone = (f0, f1, len, vol, type) => { const o = C.createOscillator(), g = C.createGain(), t = C.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); g.connect(wash); o.start(); o.stop(t + len + 0.1); };
  // ---- the song: five loops of the same length that start together, so any number of them fits
  const HOME = (document.currentScript ? document.currentScript.src : '').replace(/js\/sound\.js.*$/, ''), SPAN = 48, HEAD = 0.25; let clips = null, voices = [], parts = 0, all = false;
  async function song() {
    if (clips) return; clips = {}; try {
      const r = await fetch(HOME + 'sound/song.csv'); if (!r.ok) throw new Error('song'); const t = await r.text();
      await Promise.all(t.trim().split('\n').map(async l => { const c = l.indexOf(','), b = atob(l.slice(c + 1).trim()), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); clips[l.slice(0, c)] = await C.decodeAudioData(u.buffer); }));
      const at = C.currentTime + 0.1; for (let i = 1; i <= 5; i++) { const s = C.createBufferSource(), g = C.createGain(); s.buffer = clips['part' + i]; s.loop = true; s.loopStart = HEAD; s.loopEnd = HEAD + SPAN; g.gain.value = 0; s.connect(g); g.connect(out); s.start(at, HEAD); voices.push(g); } mix();
    } catch (e) { clips = null; }
  }
  function mix() { voices.forEach((g, i) => g.gain.setTargetAtTime(all ? 1.25 : i < parts ? 0.85 : i === 0 ? 0.32 : 0, C.currentTime, all ? 0.9 : 1.6)); }
  root.Sound = {
    get on() { return on; },
    toggle() { if (!C) { try { build(); } catch (e) { return false; } } on = !on; if (on && C.state === 'suspended') C.resume(); out.gain.setTargetAtTime(on ? 0.8 : 0, C.currentTime, 0.25); set(); if (on) song(); return on; },
    layer(i) { if (i !== layer) { layer = i; if (on) set(); } },
    // how many bones are free: that many parts of the song are heard
    bones(n) { parts = Math.min(5, n); if (C) mix(); },
    // a puzzle is solved: stone cracks, a chime answers, one note higher every time
    solved(n) { if (!on || !clips || !clips['solved' + n]) { if (on) tone(294, 294, 1.2, 0.1); return; } const s = C.createBufferSource(), g = C.createGain(); s.buffer = clips['solved' + n]; g.gain.value = 0.9; s.connect(g); g.connect(out); s.start(); },
    stamp() { if (on) tone(130, 52, 0.22, 0.4, 'triangle'); },
    whale(v = true) { all = v; if (C) mix(); }
  };
  document.addEventListener('visibilitychange', () => { if (C && on) document.hidden ? C.suspend() : C.resume(); });
})(globalThis);
