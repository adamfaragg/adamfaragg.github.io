/* Forty million years in one drag: a whale in a shallow sea, its bones in the desert, and the roof of ADLAA over the city.
   Three still pictures from the same height, joined on the graphics card. Without one, they fade into each other. */
(function (root) {
  const V = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const F = `precision highp float;varying vec2 u;uniform sampler2D A,B,C;uniform float k,t,asp;uniform vec2 cut;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){vec2 q=(u-.5)*cut+.5,w=vec2(u.x*asp,u.y);float s=clamp(k*2.,0.,1.),r=clamp(k*2.-1.,0.,1.);
 vec2 wob=vec2(n(w*7.+t*.45),n(w*7.+9.-t*.4))-.5;float deep=1.-smoothstep(0.,.9,s);
 vec3 sea=texture2D(A,q+wob*.011*deep).rgb;float l=n(w*9.+wob*2.5+t*.32),m=n(w*9.7-wob*2.5-t*.27);float net=pow(1.-abs(l-m),16.)*(.35+.9*n(w*4.-t*.2));sea*=.95+.13*n(w*4.-t*.2)+.06*net*0.;
 vec3 sand=texture2D(B,q).rgb;
 float edge=u.x*.62+u.y*.38+(fb(w*3.2)-.5)*.42+.018*sin(t*1.1+w.y*9.),lo=mix(-.32,1.34,s);
 float wet=smoothstep(lo-.02,lo+.004,edge),damp=smoothstep(lo-.20,lo,edge),foam=smoothstep(.028,.0,abs(edge-lo))*(.55+.45*n(w*60.+t));
 vec3 a=mix(sand,sand*vec3(.62,.60,.58),damp*(1.-wet));a=mix(a,mix(sea,sand*vec3(.60,.86,.88),smoothstep(.22,.0,edge-lo)*.65),wet);a=mix(a,vec3(.95,.97,.95),foam*.75*step(.001,s)*step(s,.999));if(s<=0.)a=sea;if(s>=1.)a=sand;
 float d=fb(w*4.+3.)*.62+(1.-u.x)*.30+n(w*230.)*.05,g=mix(-.10,1.12,r),on=smoothstep(d-.035,d+.012,g);
 float blow=smoothstep(.16,.0,abs(g-d))*step(.001,r)*step(r,.999);vec2 drift=vec2(blow*.05*(n(w*22.+vec2(-t*2.4,0.))-.3),0.);
 vec3 city=texture2D(C,q).rgb;vec3 dust=vec3(.80,.66,.48)*(.82+.36*n(w*vec2(26.,70.)+vec2(-t*5.,0.)));
 vec3 b=mix(texture2D(B,q+drift).rgb,city,on);b=mix(b,dust,blow*.62*n(w*vec2(9.,24.)+vec2(-t*3.,2.)));
 vec3 o=r>0.?b:a;gl_FragColor=vec4(o*(1.-.22*dot(u-.5,u-.5)),1.);}`;
  function create(cv, o) {
    const g = (o && o.context) || cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: !!(o && o.keep) }); if (!g) return null;
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); return x; };
    const P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, V)); g.attachShader(P, sh(g.FRAGMENT_SHADER, F)); g.linkProgram(P); g.useProgram(P);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const at = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    const L = n => g.getUniformLocation(P, n); let size = [1, 1], pic = 16 / 9;
    return {
      set(i, img) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); if (img.data) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, img.width, img.height, 0, g.RGBA, g.UNSIGNED_BYTE, img.data); else g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); g.uniform1i(L('ABC'[i]), i); pic = img.width / img.height; },
      resize(w, h, d) { cv.width = w * d; cv.height = h * d; size = [cv.width, cv.height]; g.viewport(0, 0, ...size); },
      draw(k, t) { const a = size[0] / size[1]; g.uniform1f(L('k'), k); g.uniform1f(L('t'), t); g.uniform1f(L('asp'), a); g.uniform2f(L('cut'), Math.min(1, a / pic), Math.min(1, pic / a)); g.drawArrays(g.TRIANGLES, 0, 3); }
    };
  }
  const STEPS = [[0, 'A sea covers Fayoum, and Basilosaurus swims in it.'], [0.16, 'The sea draws back, and the whale stays behind.'], [0.5, 'Wind moves the sand off its bones, and closes over them again.'], [0.72, 'The bones become an idea for a building.'], [0.97, 'ADLAA: the same ribs, over a roof.']];
  const word = k => { const y = 40 * Math.pow(1 - k, 1.25); return k > 0.985 ? 'Today' : y >= 1.95 ? Math.round(y) + ' million years ago' : y >= 0.95 ? '1 million years ago' : 'Not long ago'; };
  function start(box) {
    const $ = s => box.querySelector(s), cv = $('canvas'), bar = $('input'), calm = matchMedia('(prefers-reduced-motion: reduce)'); let G = null, tall = null, want = 0, k = 0, on = false, busy = false, prev = 0, ready = false, T = 0, touched = false;
    const say = () => { const y = word(want), i = STEPS.filter(s => want >= s[0]).pop()[1]; $('#ageyear').textContent = y; if ($('#agetext').textContent !== i) $('#agetext').textContent = i; bar.setAttribute('aria-valuetext', y + '. ' + i); bar.style.setProperty('--k', want); box.classList.toggle('now', want > 0.6); };
    const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    async function make() {
      const r = cv.getBoundingClientRect(), t = r.width / r.height < 0.95; if (!r.width) return; if (!G) { try { G = create(cv); } catch (e) { G = null; } if (!G) { box.classList.add('flat'); return; } } G.resize(r.width, r.height, Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.25 : 1.5)); wake(); if (tall === t) return; tall = t; const s = t ? '-t' : '-w';
      try { const all = await Promise.all(['alive', 'buried', 'top'].map(n => load('img/age-' + n + s + '.webp'))); if (tall !== t) return; all.forEach((im, i) => G.set(i, im)); ready = true; box.classList.add('awake'); wake(); } catch (e) { box.classList.add('flat'); }
    }
    function tick(now) { busy = false; const dt = Math.min(0.05, prev ? (now - prev) / 1000 : 0.016); prev = now; if (!on || !ready) { prev = 0; return; } k += (want - k) * (1 - Math.exp(-dt * 7)); if (Math.abs(want - k) < 0.0005) k = want; T += dt; G.draw(k, calm.matches ? 0 : T); if (!calm.matches ? k < 0.999 || k !== want : k !== want) wake(); }
    const wake = () => { if (!busy && on && ready) { busy = true; requestAnimationFrame(tick); } };
    bar.addEventListener('input', () => { touched = true; want = bar.value / 1000; say(); wake(); }); $('#agepic img').src;
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) make(); }, { rootMargin: '300px' }).observe(box); addEventListener('resize', () => { if (on) make(); });
    say(); return { get want() { return want; }, set want(v) { want = v; bar.value = v * 1000; say(); wake(); } };
  }
  root.Ages = { create, start };
  if (typeof document !== 'undefined') { const b = document.getElementById('ages'); if (b && typeof IntersectionObserver !== 'undefined') root.Ages.live = start(b); }
})(globalThis);
