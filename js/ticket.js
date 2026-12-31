/* The museum ticket: a picture drawn on the visitor's own device, with a stamp for every bone they freed, and a gold one for the five hidden drawings. */
(function (root) {
  const STAMPS = [['skull', 'Sand', '#a4531d'], ['spine', 'Section', '#8c2f1c'], ['flipper', 'Night', '#27407a'], ['chest', 'Light', '#9a6a12'], ['tail', 'Water', '#0c6b73']];
  const ICON = { skull: 'M-34 2c4-20 28-24 40-10l30 8c3 2 2 6-2 6l-28 0M-28 12l14 8 40-6M-8 -4a4 4 0 1 0 .1 0', spine: 'M-36 6h14M-18 0h14M0 -3h14M18 0h14M-29 -1v-14M-11 -7v-14M7 -10v-14M25 -7v-14', flipper: 'M-34 -14l24 14M-34 -6l22 12M-6 2l14 -6M-6 8l14 2M12 -6l22 -10M12 0l24 0M12 10l22 8', chest: 'M-34 -14h68M-26 -14c-12 16-10 28 0 34M-10 -14c-12 18-10 32 2 38M6 -14c-10 18-8 30 4 36M22 -14c-7 14-4 24 6 28', tail: 'M-36 14l12 -5M-20 7l12 -5M-4 1l12 -4M12 -4l8 -2M24 -8l12 -14M24 -4l14 8' };
  // the way back: https://adamfaragg.github.io/#map, one row of the code per number
  const CODE = '1fcf9e7f,104ce841,17439d5d,1741e75d,174ad05d,1059c641,1fd5557f,64c00,12d932a0,123b69c9,dff0ebe,68560f6,17dd1dcb,18383380,36d105f,a35e92a,e62d982,3191969,145f8453,781bf83,11ca51f4,1a9317,1fc4d952,105cb51c,17427df1,1757c37e,1746821d,104d4f82,1fdb8d9a'.split(','), SIDE = 29;
  const wait = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const M = 'Marcellus, Amiri, Georgia, serif', S = '"Instrument Sans", Amiri, Arial, sans-serif', INK = '#1d2a2e', CREAM = '#fff8ea', ready = async () => { if (document.fonts && document.fonts.load) await Promise.all(['400 60px Marcellus', '400 60px Amiri', '500 24px "Instrument Sans"', '600 24px "Instrument Sans"'].map(f => document.fonts.load(f, /Amiri/.test(f) ? 'اسم' : 'Name 1').catch(() => 0))); };
  // the gold stamp: a pressed seal with the ribs of the roof
  function seal(x, cx, cy, r) {
    x.save(); x.translate(cx, cy); x.rotate(-0.12); x.scale(r / 100, r / 100); x.beginPath(); for (let i = 0; i <= 144; i++) { const a = i / 144 * Math.PI * 2, q = 95 + 4.5 * Math.cos(a * 24); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath();
    let g = x.createLinearGradient(-80, -90, 70, 95); g.addColorStop(0, '#fff0bd'); g.addColorStop(0.3, '#e3b04b'); g.addColorStop(0.55, '#b87f22'); g.addColorStop(0.75, '#f0c868'); g.addColorStop(1, '#8a5a14'); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 14; x.shadowOffsetY = 5; x.fillStyle = g; x.fill(); x.shadowColor = 'transparent';
    g = x.createLinearGradient(60, 80, -60, -80); g.addColorStop(0, '#f6d582'); g.addColorStop(0.5, '#c8922f'); g.addColorStop(1, '#9a6a1b'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 80, 0, 7); x.fill(); x.lineCap = x.lineJoin = 'round';
    for (const [d, c] of [[1.6, 'rgba(255,246,214,.85)'], [0, '#4f3208']]) { x.save(); x.translate(d, d); x.strokeStyle = x.fillStyle = c; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 73, 0, 7); x.stroke(); x.lineWidth = 3.6; for (let i = 0; i < 9; i++) { const a = -44 + i * 11, h = 27 * Math.sin((i + 1.2) / 10.2 * Math.PI); x.beginPath(); x.moveTo(a - 5, 4); x.quadraticCurveTo(a - 3, -h - 4, a + 13, -h - 6); x.stroke(); } x.beginPath(); x.moveTo(-56, 5); x.lineTo(58, 5); x.stroke(); x.font = '400 27px ' + M; x.textAlign = 'center'; x.fillText('ADLAA', 0, 34); x.font = '600 11.5px ' + S; x.fillText('all five drawings', 0, 52); x.restore(); }
    x.restore();
  }
  // what the ticket says: finished once the ending has been seen, however many bones were freed on the way
  const say = (n, done) => [done ? 'You found the whale.' : n === 5 ? 'All five bones found.' : 'The dig has begun.', done && n === 5 ? 'The whole whale. Well dug.' : n ? n + ' of 5 stamps' : ''];
  // one stamp of a bone, freed or still to be freed
  function stamp(x, i, px, py, on, k) { const [p, t] = STAMPS[i], cream = CREAM; x.save(); x.translate(px, py); x.scale(k, k); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = cream; if (!on) { x.globalAlpha = 0.5; x.setLineDash([4, 8]); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 56, 0, 7); x.stroke(); x.setLineDash([]); x.font = '500 19px ' + S; x.textAlign = 'center'; x.fillText(t, 0, 7); } else { x.rotate([-0.14, 0.10, -0.06, 0.16, -0.11][i]); x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 57, 0, 7); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 49, 0, 7); x.stroke(); x.save(); x.translate(0, -7); x.scale(0.76, 0.76); x.lineWidth = 5.5; x.stroke(new Path2D(ICON[p])); x.restore(); x.font = '400 18px ' + M; x.textAlign = 'center'; x.fillText(t, 0, 38); } x.restore(); }
  const code = (x, qx, qy, m) => { x.fillStyle = INK; CODE.forEach((h, j) => { const b = parseInt(h, 16); for (let i = 0; i < SIDE; i++) if (Math.floor(b / 2 ** (SIDE - 1 - i)) % 2) x.fillRect(qx + i * m, qy + j * m, m, m); }); };
  const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), fit = (x, t, size, weight, face, wide) => { do x.font = `${weight} ${size}px ${face}`; while (x.measureText(t).width > wide && (size -= 2) > 20); };
  /* The tall ticket, 1080 by 1920, for stories. Name, stamps and code keep clear of the first 250 and the last 340 lines, where the apps put their own buttons. */
  async function tall(got, name, gold, done) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), W = 1080, H = 1920, Y = 1066, [head, note] = say(got.size, done); c.width = W; c.height = H; await ready(); const [pic, line] = await Promise.all([wait('img/map-w.webp'), wait('img/ink-spine.webp')]);
    x.fillStyle = '#16242c'; x.fillRect(0, 0, W, Y); x.save(); x.beginPath(); x.rect(0, 0, W, Y); x.clip(); if (pic) { const k = 1.12, a = [-795 * k, -70 * k, pic.width * k, pic.height * k]; x.drawImage(pic, ...a); x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.75; x.drawImage(pic, ...a); x.globalAlpha = 1; }
    x.globalCompositeOperation = 'multiply'; let g = x.createRadialGradient(620, 330, 0, 620, 330, 980); g.addColorStop(0, '#fff0cc'); g.addColorStop(0.42, '#cdbb94'); g.addColorStop(0.75, '#5c7079'); g.addColorStop(1, '#2b404c'); x.fillStyle = g; x.fillRect(0, 0, W, Y); x.globalCompositeOperation = 'source-over'; g = x.createLinearGradient(0, 430, 0, 800); g.addColorStop(0, 'rgba(8,16,20,0)'); g.addColorStop(1, 'rgba(8,16,20,.9)'); x.fillStyle = g; x.fillRect(0, 0, W, Y);
    x.textAlign = 'left'; x.fillStyle = CREAM; fit(x, head, 104, 400, M, 940); x.fillText(head, 70, 706); const who = name || 'A curious visitor'; fit(x, who, 50, 400, M, 940); x.fillText(who, 74, 780); x.font = '500 28px ' + S; x.fillText(today() + (note ? '. ' + note.replace(/\.?$/, '.') : ''), 75, 828);
    STAMPS.forEach(([p], i) => stamp(x, i, 154 + i * 193, 938, got.has(p), 1.36)); if (gold) seal(x, 902, 356, 118); x.restore();
    // the stub: the way in for whoever sees it
    x.fillStyle = '#f3ead9'; x.fillRect(0, Y, W, H - Y); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; code(x, 76, 1144, 14);
    if (line) { const h = Math.round(950 * line.height / line.width), d = document.createElement('canvas'), dx = d.getContext('2d'); d.width = 950; d.height = h; dx.fillStyle = '#fff'; dx.fillRect(0, 0, 950, h); dx.globalCompositeOperation = 'difference'; dx.drawImage(line, 0, 0, 950, h); x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.6; x.drawImage(d, 65, 1662); x.restore(); }
    x.fillStyle = INK; x.textAlign = 'center'; const t = 778; for (const [s, y, f] of [['Site visit', 1210, '400 78px ' + M], ['Visitors’ entrance', 1276, '400 44px ' + M], ['Scan to come in and dig', 1366, '500 32px ' + S], ['adamfaragg.github.io', 1430, '600 34px ' + S], ['A portfolio by ' + (root.SITE ? root.SITE.name : 'Adam Farag'), 1492, '500 28px ' + S]]) { x.font = f; x.fillText(s, t, y); }
    for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(110,80,40,${0.02 + rnd() * 0.04})`; x.fillRect(rnd() * W, Y + rnd() * (H - Y), 1 + rnd() * 3, 1); }
    x.strokeStyle = '#b9ab92'; x.setLineDash([0.1, 23]); x.lineCap = 'round'; x.lineWidth = 9; x.beginPath(); x.moveTo(46, Y); x.lineTo(W - 34, Y); x.stroke(); x.setLineDash([]); x.fillStyle = '#fff'; for (const q of [0, W]) { x.beginPath(); x.arc(q, Y, 31, 0, 7); x.fill(); }
    return c;
  }
  async function draw(got, name, gold, done) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), W = 1500, H = 660, X = 1082, ink = INK, cream = CREAM, [head, note] = say(got.size, done); c.width = W; c.height = H;
    await ready(); const pic = await wait('img/map-w.webp');
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, text = (t, px, py, font, col, side) => { x.font = font; x.fillStyle = col; x.textAlign = side || 'left'; x.fillText(t, px, py); };
    x.beginPath(); x.roundRect ? x.roundRect(8, 8, W - 16, H - 16, 18) : x.rect(8, 8, W - 16, H - 16); x.save(); x.clip(); x.fillStyle = '#f3ead9'; x.fillRect(0, 0, W, H);
    // the find, in the light of one lamp
    x.save(); x.beginPath(); x.rect(0, 0, X, H); x.clip(); x.fillStyle = '#16242c'; x.fillRect(0, 0, X, H); if (pic) { const k = X / 1250; x.drawImage(pic, -330 * k, -40 * k, pic.width * k, pic.height * k); x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.75; x.drawImage(pic, -330 * k, -40 * k, pic.width * k, pic.height * k); x.globalAlpha = 1; }
    x.globalCompositeOperation = 'multiply'; let g = x.createRadialGradient(650, 150, 0, 650, 150, 720); g.addColorStop(0, '#fff0cc'); g.addColorStop(0.42, '#cdbb94'); g.addColorStop(0.75, '#5c7079'); g.addColorStop(1, '#2b404c'); x.fillStyle = g; x.fillRect(0, 0, X, H); x.globalCompositeOperation = 'source-over'; g = x.createLinearGradient(0, 240, 0, 480); g.addColorStop(0, 'rgba(14,26,34,0)'); g.addColorStop(1, 'rgba(14,26,34,.86)'); x.fillStyle = g; x.fillRect(0, 0, X, H);
    text(head, 64, 402, '400 88px ' + M, cream); const who = name || 'A curious visitor', day = today();
    text(`${who}\u200e, ${day}`, 68, 446, '500 27px ' + S, cream);
    // one stamp for every bone
    STAMPS.forEach(([p], i) => stamp(x, i, 122 + i * 142, 552, got.has(p), 1));
    text(note, X - 36, 614, '500 22px ' + S, cream, 'right'); if (gold) seal(x, 918, 514, 70); x.restore();
    // the stub, with the way back in: dark on plain paper, with a quiet edge that every camera reads
    const cx = (X + W) / 2, m = 9, Q = SIDE * m, qx = Math.round(cx - Q / 2), qy = 150; text('Site visit', cx, 104, '400 52px ' + M, ink, 'center'); x.fillStyle = ink; code(x, qx, qy, m);
    text('Visitors’ entrance', cx, qy + Q + 62, '400 36px ' + M, ink, 'center'); text('Scan to come back in', cx, qy + Q + 104, '400 30px ' + M, ink, 'center'); text('adamfaragg.github.io', cx, qy + Q + 160, '600 23px ' + S, ink, 'center'); text('A portfolio by ' + (root.SITE ? root.SITE.name : 'Adam Farag'), cx, qy + Q + 192, '500 20px ' + S, ink, 'center'); x.textAlign = 'left';
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(110,80,40,${0.02 + rnd() * 0.04})`; x.fillRect(X + rnd() * (W - X), rnd() * H, 1 + rnd() * 3, 1); }
    x.restore(); x.strokeStyle = '#b9ab92'; x.setLineDash([0.1, 15]); x.lineCap = 'round'; x.lineWidth = 6; x.beginPath(); x.moveTo(X, 40); x.lineTo(X, H - 40); x.stroke(); x.setLineDash([]); x.globalCompositeOperation = 'destination-out'; for (const y of [8, H - 8]) { x.beginPath(); x.arc(X, y, 22, 0, 7); x.fill(); }
    return c;
  }
  root.Ticket = { draw, tall, seal };
})(globalThis);
