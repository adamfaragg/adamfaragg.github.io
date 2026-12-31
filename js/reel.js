/* A strip of pictures that can be scrubbed: the building turning, the day passing, the cuts.
   The pictures sit in one text file, one per line (number, comma, picture), in an order that gives the useful ones first.
   A long strip comes as short runs of video pictures (o.run pictures each, the first of a run complete in itself), so that
   four times as many weigh about the same. Where a browser can't open those, the plain strip next to it is used. */
(function (root) {
  function Reel(src, n, o) {
    o = o || {}; const raw = new Array(n), live = new Map(), wait = new Set(), run = o.run || 0; let keep = o.keep || 14, plain = !run || !root.VideoDecoder || !root.createImageBitmap, started = false, have = 0, tries = 0, wish = 0, last = -1, dir = 1, dec = null, busy = -1, out = null;
    const wrap = i => o.loop ? ((i % n) + n) % n : i, away = (a, b) => { const d = Math.abs(a - b); return o.loop ? Math.min(d, n - d) : d; }, step = () => plain ? (o.step || 1) : 1;
    const ok = i => plain ? !!raw[i] : whole(i - i % run), whole = g => { for (let k = g; k < Math.min(n, g + run); k++) if (!raw[k]) return false; return true; };
    const api = {
      n, get have() { return have * step(); }, get done() { return have * step() >= n; }, get plain() { return plain; }, ontick: null,
      load() {
        if (started || tries > 2) return; started = true; tries++;
        (async () => {
          if (!plain) { let c = null; try { c = await root.VideoDecoder.isConfigSupported(conf()); } catch (e) { } if (!c || !c.supported) plain = true; }
          const mine = plain, r = await fetch(mine && run ? o.plain : src); if (!r.ok) throw new Error(src); let rest = '';
          const take = t => { rest += t; let i; while ((i = rest.indexOf('\n')) >= 0) { if (mine === plain) line(rest.slice(0, i)); rest = rest.slice(i + 1); } };
          if (r.body && r.body.getReader) { const rd = r.body.getReader(), d = new TextDecoder(); for (;;) { const { done, value } = await rd.read(); if (done || mine !== plain) { if (!done) rd.cancel().catch(() => { }); break; } take(d.decode(value, { stream: true })); } } else take(await r.text());
          if (rest && mine === plain) line(rest);
        })().catch(e => { console.warn(e); started = have > 0; });
      },
      // the picture closest to the one asked for
      near(i) { i = o.loop ? wrap(Math.round(i)) : Math.max(0, Math.min(n - 1, Math.round(i))); if (ok(i)) return i; for (let d = 1; d < n; d++) for (const s of [-d, d]) { const j = wrap(i + s); if (j >= 0 && j < n && ok(j)) return j; } return -1; },
      get(i) { if (i < 0 || !ok(i)) return null; const b = live.get(i); if (plain) { if (b) { live.delete(i); live.set(i, b); return b; } open(i); return null; } if (!b) { wish = i; pump(); } return b || null; },
      // the best picture that is ready to draw right now
      best(i) {
        const j = api.near(i); if (j < 0) return null; if (last >= 0) { const d = o.loop ? (j - last + n * 1.5) % n - n / 2 : j - last; if (d) dir = d > 0 ? 1 : -1; } last = j; const b = api.get(j);
        if (!plain && b) { const a = wrap(j + dir * run); if (a >= 0 && a < n && ok(a) && !live.has(a)) { wish = a; pump(); } }          // the next run, before it is needed
        if (b) return b; let m = null, md = 1e9; for (const [k, v] of live) { const d = away(k, i); if (d < md) { md = d; m = v; } } return m;
      },
      drop() { for (const [, b] of live) if (b.close) b.close(); live.clear(); if (dec) { try { dec.close(); } catch (e) { } dec = null; } busy = -1; }
    };
    const tick = () => { if (api.ontick) api.ontick(have); };
    function line(s) { const c = s.indexOf(','); if (c < 1) return; const i = +s.slice(0, c) * step(); if (!(i >= 0) || i >= n || raw[i]) return; const t = atob(s.slice(c + 1).trim()), u = new Uint8Array(t.length); for (let k = 0; k < u.length; k++) u[k] = t.charCodeAt(k); raw[i] = plain ? new Blob([u], { type: 'image/webp' }) : u; have++; if (plain || i % run === run - 1 || i === n - 1) tick(); }
    function put(i, b) { const old = live.get(i); if (old && old.close) old.close(); live.set(i, b); while (live.size > keep) { let k = -1; if (plain) k = live.keys().next().value; else { let md = -1; for (const q of live.keys()) { const d = away(q, last < 0 ? i : last); if (d > md) { md = d; k = q; } } } const v = live.get(k); live.delete(k); if (v.close) v.close(); if (k === i) break; } }
    function open(i) {
      if (wait.has(i) || wait.size > 5) return; wait.add(i); const good = b => { wait.delete(i); put(i, b); tick(); }, no = () => wait.delete(i);
      if (root.createImageBitmap) createImageBitmap(raw[i]).then(good, no); else { const m = new Image(), u = URL.createObjectURL(raw[i]); m.onload = () => { URL.revokeObjectURL(u); good(m); }; m.onerror = no; m.src = u; }
    }
    // ---- runs of video pictures
    function conf() { return { codec: o.codec || 'avc1.640028', codedWidth: o.size[0], codedHeight: o.size[1], optimizeForLatency: true }; }
    function giveup(e) { if (plain) return; console.warn('plain pictures instead', e); api.drop(); plain = true; raw.fill(undefined); raw.length = n; have = 0; tries = 0; started = false; api.load(); tick(); }
    function pump() {
      const g = wish - wish % run; if (busy >= 0 || plain || live.has(wish) || !whole(g)) return; busy = g; const jobs = [], end = Math.min(n, g + run);
      const work = async () => {
        if (!dec) { const d = new root.VideoDecoder({ output: f => out(f), error: e => { if (dec === d) giveup(e); } }); d.configure(conf()); dec = d; }
        const d = dec; out = f => { const i = Math.round(f.timestamp / 1000); jobs.push(createImageBitmap(f).then(b => { f.close(); if (dec === d) { put(i, b); tick(); } else b.close(); }, e => { f.close(); throw e; })); };
        for (let i = g; i < end; i++) d.decode(new root.EncodedVideoChunk({ type: i === g ? 'key' : 'delta', timestamp: i * 1000, data: raw[i] }));
        await d.flush(); await Promise.all(jobs); if (dec === d && jobs.length < end - g) throw new Error('pictures missing');
      };
      let t; Promise.race([work(), new Promise((_, no) => { t = setTimeout(() => no(new Error('too slow')), 6000); })]).then(() => { clearTimeout(t); busy = -1; if (wish - wish % run !== g) pump(); }, e => { clearTimeout(t); if (busy === g) giveup(e); });
    }
    return api;
  }
  root.Reel = Reel;
})(globalThis);
