/* The way down. Each project lies behind a wall of rock. The rock was built and photographed without any light on it:
   its colour, the direction of every face and how far away it is. The light here is the visitor's own lamp, worked out live,
   so it rakes over the stone, throws shadows and wakes the drawings hidden in it. Then the wall gives way to a world. */
(function (root) {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  // rock, mirrored or not, its colour; the lamp; the light that comes out of the world behind; the picture of that world; the hidden drawing: file, middle and width on the wall
  const WORLDS = [
    { n: 'sand', rock: 11, flip: 1, tint: [1.30, .92, .58], lamp: [1, .77, .50], glow: [1.0, .66, .34], pic: ['world-sand'], lines: ['section', [.40, .12, .36], [.50, .20, .62]], ink: [1, .62, .26], whale: [0, 1.55] },
    { n: 'teal', rock: 11, flip: 0, tint: [.80, .66, .56], lamp: [1, .77, .50], glow: [.20, .80, .86], pic: ['world-teal'], lines: ['first', [.47, .02, .27], [.5, .34, .62]], ink: [1, .62, .26], whale: [-.6, 1.55] },
    { n: 'night', rock: 4, flip: 0, tint: [.86, .60, .66], lamp: [1, .80, .58], glow: [1.0, .52, .22], pic: ['world-night-a', 'world-night-b'], lines: ['street', [-.40, .20, .36], [-.45, .30, .62]], ink: [1, .62, .26], whale: [.2, 1.6] },
    { n: 'white', rock: 4, flip: 1, tint: [1.25, 1.18, 1.06], lamp: [1, .84, .64], glow: [1.0, .95, .86], pic: ['world-white-1', 'world-white-2', 'world-white-3', 'world-white-4', 'world-white-5'], lines: ['spine', [-.40, .22, .36], [-.45, .30, .62]], ink: [1, .56, .20], whale: [0, 1.6] },
    { n: 'paper', rock: 11, flip: 1, tint: [.72, .80, .92], lamp: [1, .80, .56], glow: [.98, .93, .84], pic: ['world-paper'], lines: ['elevation', [.40, .14, .36], [.5, .22, .62]], ink: [1, .62, .26], whale: [0, 1.6] }];
  const PARTS = ['tail', 'spine', 'chest', 'flipper', 'skull'];
  const LIGHT = `
uniform vec2 uTan;uniform vec3 uL,uAim,uLamp,uTint,uG,uGlow;uniform float uFlip,uPow,uOpen,uT,uMain;uniform sampler2D uC,uN;
vec2 fl(vec2 q){return vec2(uFlip>.5?1.-q.x:q.x,q.y);}
float raw(vec2 q){q=clamp(fl(q),.002,.998);return texture2D(uN,vec2(q.x*.5,q.y*.5)).r;}
float far(float s){return 1./(mix(1./14.,1./1.1,s));}
vec3 at(vec2 q,float d){return vec3((q.x*2.-1.)*uTan.x*d,(q.y*2.-1.)*uTan.y*d,d);}
vec2 un(vec3 p){return vec2(p.x/(uTan.x*p.z),p.y/(uTan.y*p.z))*.5+.5;}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`;
  const TONE = `vec3 film(vec3 c){c*=1.05;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
  const SHADE = `
// what the lamp and the glow behind the wall do to one place of the stone
vec3 shade(vec2 q,vec3 P,vec3 n,vec3 al,float ao){
  vec3 l=uL-P;float D=length(l);l/=D;vec3 ax=normalize(uAim-uL);float ca=dot(-l,ax),cone=smoothstep(.885,.996,ca);cone=pow(cone,1.7)*.96+.04*smoothstep(.45,.93,ca);
  float nl=max(dot(n,l),0.);float sh=0.;
  if(nl*cone>.004){float j=hash(gl_FragCoord.xy);for(int i=0;i<STEPS;i++){float k=(float(i)+j)/float(STEPS);k*=k*.92;vec3 s=mix(P,uL,k*.9+.012);vec2 w=un(s);if(w.x<0.||w.x>1.||w.y<0.||w.y>1.)continue;float g=s.z-far(raw(w));sh=max(sh,smoothstep(.055+.04*k,.18+.12*k,g)*(1.-smoothstep(1.1,2.2,g)));}}
  vec3 h=normalize(l+normalize(-P));float wet=smoothstep(.55,.75,.5+.5*sin(P.x*1.3+2.*sin(P.y*1.1)+P.z*.9)*sin(P.y*2.3+P.x*.6));float sp=pow(max(dot(n,h),0.),mix(12.,44.,wet))*mix(.03,.20,wet);
  vec3 c=(al*mix(1.,.55,wet)*nl+sp)*uLamp*uPow*cone*(1.-sh)/(D*D);
  vec3 g=uG-P;float gd=length(g);c+=al*uGlow*uOpen*(max(dot(n,g/gd),0.)*13./(gd*gd)+.010)*ao;
  c+=al*ao*uLamp*(.0035+.035*cone);                      // light that comes back from the walls
  return c;}`;
  const V0 = `attribute vec2 a;varying vec2 q;varying vec3 P;uniform vec3 uCam;uniform vec2 uView;uniform vec4 uTurn;`;
  const PROJ = `vec4 proj(vec3 p){vec3 v=p-uCam;v=vec3(v.x-uTurn.x*v.z,v.y-uTurn.y*v.z,v.z);return vec4(v.x/uView.x,v.y/uView.y,v.z*1.0002-.1,v.z);}`;

  function create(cv, o) {
    const gl = cv && cv.getContext ? (o.context || cv.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' })) : o.context; if (!gl || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 1) return null;
    const small = !!o.small, STEPS = small ? 9 : 16, dead = { v: false }; if (cv && cv.addEventListener) cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead.v = true; if (o.lost) o.lost(); });
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, 'precision highp float;' + v], [gl.FRAGMENT_SHADER, 'precision highp float;' + f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = [gl.getUniformLocation(p, a.name), a.type]; } return { p, u }; };
    const set = (P, m) => { for (const k in m) { const e = P.u[k]; if (!e) continue; const v = m[k]; if (e[1] === gl.SAMPLER_2D) gl.uniform1i(e[0], v); else if (typeof v === 'number') gl.uniform1f(e[0], v); else gl['uniform' + v.length + 'fv'](e[0], v); } };
    const SMOOTH = `float deep(vec2 q){vec2 e=vec2(.004,.006);return (raw(q)*2.+raw(q+e)+raw(q-e)+raw(q+vec2(e.x,-e.y))+raw(q+vec2(-e.x,e.y)))/6.;}`;
    const wall = prog(V0 + LIGHT + SMOOTH + PROJ + `
uniform vec4 uBox,uRot,uOff;uniform vec3 uMid;uniform float uKeep;uniform float uBack;varying float vb;
vec3 spin(vec3 v,vec3 k,float a){return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}
void main(){q=uBox.xy+a*uBox.zw;P=at(q,far(deep(q)));vec3 p=P;vb=uBack;if(uRot.w!=0.||uOff.w>0.){vec3 b=at(q,mix(P.z,clamp(P.z,uMid.z-.10,uMid.z+.10),uKeep));p=uMid+spin(b+vec3(0.,0.,uBack*.24)-uMid,uRot.xyz,uRot.w)+uOff.xyz;}gl_Position=proj(p);}`,
      LIGHT.replace('uniform vec2 uTan', 'varying vec2 q;varying vec3 P;varying float vb;uniform vec2 uTan') + `
#define STEPS ${STEPS}
uniform sampler2D uID,uInk;uniform float uMe,uCrack,uInkOn,uAway;uniform vec4 uRect,uRot;uniform vec3 uInkC;` + SHADE + TONE + `
vec3 spin(vec3 v,vec3 k,float a){return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}
void main(){vec2 f=fl(q);vec4 id=texture2D(uID,f);
  if(uMe>=0.){if(abs(id.r*255.-uMe)>.5)discard;}else if(id.b>.5&&uMain<.5)discard;
  vec4 t=texture2D(uC,f);if(uMe<0.&&t.a<.5)discard;
  vec2 g=f*.5;vec3 n=vec3(texture2D(uN,g+vec2(.5,0.)).r*2.-1.,texture2D(uN,g+vec2(0.,.5)).r*2.-1.,0.);if(uFlip>.5)n.x=-n.x;n.z=-sqrt(max(.02,1.-dot(n.xy,n.xy)));n=normalize(n);float ao=texture2D(uN,g+vec2(.5)).r;
  if(uRot.w!=0.)n=spin(n,uRot.xyz,uRot.w);
  vec3 al=t.rgb*t.rgb*uTint;if(vb>.05){al*=.34;n=normalize(vec3(f.x>.5?1.:-1.,n.y,-.35));}
  if(vb>.05){vec3 l=uL-P;float D=length(l);l/=D;float cone=smoothstep(.885,.996,dot(-l,normalize(uAim-uL)));vec3 c=al*(uLamp*uPow*cone*(.35+.65*abs(n.x))*.5/(D*D)+uGlow*uOpen*.05+uLamp*.004);c=film(c);gl_FragColor=vec4(c,1.);return;}float d=far(raw(q));vec3 R=at(q,d);vec3 c=shade(q,uAway>0.?P:R,n,al,ao);
  if(uMe>=0.&&vb<.05){float e=1.-smoothstep(0.,.10,id.g),e2=1.-smoothstep(0.,.9,id.g),mid=1.-smoothstep(.10,.52,length((q-vec2(.5,.5))*vec2(1.,.8)));if(uAway<.5){c*=1.-.85*(1.-smoothstep(.0,.16,id.g))*smoothstep(0.,.25,uCrack);c+=uGlow*uGlow*(e*1.6+e2*e2*.045)*uCrack*mid;}}
  vec2 r=(q-uRect.xy)/uRect.zw+.5;if(uInkOn>0.&&r.x>0.&&r.x<1.&&r.y>0.&&r.y<1.){float i=texture2D(uInk,r).r;float lum=.35+1.1*dot(t.rgb,vec3(.4))+.35*n.y;c+=uInkC*i*uInkOn*max(.12,lum)*(.9+.1*sin(uT*1.7+r.x*9.));}
  c*=1.-smoothstep(9.,14.,d)*.6;c=film(c);c+=(hash(gl_FragCoord.xy+uT)-.5)*.022;gl_FragColor=vec4(c,1.);}`);
    const back = prog(`attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=vec4(a*2.-1.,.9999,1.);}`, `varying vec2 u;uniform sampler2D uA,uB;uniform vec4 uFit;uniform float uMix,uK,uT;uniform vec2 uBeam;uniform vec3 uTintB;float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=(u-.5)*uFit.xy+.5+uFit.zw;vec3 c=mix(texture2D(uA,q).rgb,texture2D(uB,q).rgb,uMix);c=pow(c,vec3(mix(1.7,1.12,uK)))*uK;c*=1.06-.62*dot((u-vec2(.5,.52))*vec2(1.15,1.),(u-vec2(.5,.52))*vec2(1.15,1.))*2.;float d=length((u-uBeam)*vec2(1.,.62));c+=uTintB*.05*exp(-d*d*14.);c+=(hash(gl_FragCoord.xy+uT)-.5)*.018;gl_FragColor=vec4(c,1.);}`);
    const bones = prog(V0 + PROJ + `uniform vec4 uPlace;uniform float uAsp,uSw,uMir;varying vec3 W;void main(){q=a;vec3 p=uPlace.xyz+vec3((uMir>.5?.62-a.x:a.x-.62)*uPlace.w,(a.y-.5)*uPlace.w*uAsp,0.);p.y+=uSw*sin(a.x*5.-uSw*0.+uPlace.x*0.+uTurn.w)*.10*uPlace.w*.1;p.z+=(a.x-.5)*uPlace.w*.35*(uMir>.5?-1.:1.);W=p;P=p;gl_Position=proj(p);}`, LIGHT + `varying vec2 q;varying vec3 P,W;uniform float uRow,uGhost,uMir;` + TONE + `
void main(){vec2 f=vec2(q.x,(uRow+q.y)/5.);vec4 t=texture2D(uC,f);if(t.a<.02)discard;vec3 nn=texture2D(uN,f).rgb;vec3 n=vec3(nn.rg*2.-1.,0.);if(uMir>.5)n.x=-n.x;n.z=-sqrt(max(.03,1.-dot(n.xy,n.xy)));n=normalize(n);vec3 al=t.rgb*t.rgb;al=mix(vec3(dot(al,vec3(.4,.4,.2))),al,.62)*1.25;
  if(uGhost>.5){float e=pow(1.-abs(n.z),2.2);float a=t.a*(.05+.38*e);gl_FragColor=vec4(film(uGlow*.55+.18)*a,a);return;}
  vec3 l=uL-P;float D=length(l);l/=D;float cone=smoothstep(.72,.98,dot(-l,normalize(uAim-uL)));float nl=max(dot(n,l),0.);vec3 h=normalize(l+normalize(-P));
  vec3 c=al*mix(uLamp,vec3(1.,.95,.88),.55)*uPow*1.5*(.22+.78*cone)*(nl*.95+.03)/(D*D)*nn.b;c+=uLamp*pow(max(dot(n,h),0.),22.)*.05*cone*nn.b;vec3 g=vec3(uG.x,uG.y-6.,uG.z+6.)-P;c+=al*uGlow*uOpen*max(dot(n,normalize(g)),0.)*.16*nn.b;c+=al*.02*uGlow*nn.b;
  gl_FragColor=vec4(film(c)*t.a,t.a);}`);
    const dust = prog(`attribute vec4 a;uniform float uT,uPx,uBurst;uniform vec3 uCam,uL,uAim;uniform vec2 uView;uniform vec4 uTurn;varying float v;` + PROJ + `void main(){vec3 p=vec3((fract(a.x+uT*.006*(a.w-.5))-.5)*7.,(fract(a.y-uT*.008*(.3+a.w))-.5)*4.6,.7+a.z*6.);p.y-=uBurst*.0;p+=uCam*.8;gl_Position=proj(p);float d=max(.3,p.z-uCam.z);vec3 l=normalize(p-uL);v=smoothstep(.80,.97,dot(l,normalize(uAim-uL)))*(.35+uBurst)/(.6+d*.35);gl_PointSize=clamp(uPx*(.7+1.7*a.w)*5./d,1.,uPx*16.);v*=min(1.,3./gl_PointSize*uPx);}`, `varying float v;uniform vec3 uLamp;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uLamp*v*smoothstep(.5,.05,d)*.55,0.);}`);
    const grid = (nx, ny) => { const v = [], f = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(i / nx, j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; f.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } const b = gl.createBuffer(), e = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(f), gl.STATIC_DRAW); return { b, e, n: f.length }; };
    const G = grid(small ? 110 : 200, small ? 150 : 112), Q = grid(7, 7), F = grid(1, 1), Z = grid(40, 2), DN = small ? 260 : 520, db = gl.createBuffer(); { let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: DN * 4 }, rnd)), gl.STATIC_DRAW); }
    const draw = g => { gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.e); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); };
    // ---- pictures: only the ones for the place the visitor is in, and the next, stay on the graphics card
    const T = new Map(), blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    const tex = (n, near) => { let e = T.get(n); if (e) return e; e = { t: gl.createTexture(), ok: false }; T.set(n, e); const put = im => { if (dead.v || T.get(n) !== e) return; gl.bindTexture(gl.TEXTURE_2D, e.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !im.data); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (im.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, im.width, im.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, im.data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); const m = near ? gl.NEAREST : gl.LINEAR; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, m], [gl.TEXTURE_MAG_FILTER, m], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); e.w = im.width; e.h = im.height; e.ok = true; if (o.wake) o.wake(); }; if (o.load) put(o.load(n)); else { const i = new Image(); i.onload = () => put(i); i.onerror = () => { e.bad = true; }; i.src = (o.path || '') + 'img/' + n + '.webp'; } return e; };
    const bind = (u, e) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, e && e.ok ? e.t : blank); };
    let W = 1, H = 1, px = 1, tall = null, cur = -1, time = 0, mouse = [0, 0], aim = [0, 0], charge = [0, 0, 0, 0, 0], hit = -9, burst = 0, chunks = null, k0 = 0, want = null, got = new Set(), last = 0;
    const sh = () => tall ? 't' : 'w', names = i => { const w = WORLDS[i], s = sh(); return [`rk-${w.rock}-a-${s}`, `rk-${w.rock}-an-${s}`, `rk-${w.rock}-b-${s}`, `rk-${w.rock}-bn-${s}`, `rk-${w.rock}-id-${s}`, ...w.pic.map(p => p + '-' + s), 'ink-' + w.lines[0], 'whale-c', 'whale-n']; };
    const tan = () => tall ? [0.42424, 0.75355] : [0.60086, 0.33798];
    const rect = i => { const l = WORLDS[i].lines, r = tall ? l[2] : l[1], t = T.get('ink-' + l[0]), a = t && t.ok ? t.h / t.w : .3, w = tall ? r[2] : r[2], cx = tall ? .5 : .5 + r[0] * .5; return [cx, .5 + r[1] * .5, w, w * a * tan()[0] / tan()[1]]; };
    function view() { const t = tan(), a = W / H; let x = t[0] * .86, y = x / a; if (y > t[1] * .86) { y = t[1] * .86; x = y * a; } return [x, y]; }
    const api = {
      WORLDS, get world() { return cur; }, get ready() { return cur >= 0 && names(cur).slice(0, 6).every(n => T.get(n) && T.get(n).ok); }, get charge() { return charge; }, get lost() { return dead.v; },
      go(i) { if (i === cur) return; cur = i; chunks = null; hit = -9; const keep = new Set([...names(i), ...(WORLDS[i + 1] ? names(i + 1) : [])]); for (const [n, e] of T) if (!keep.has(n)) { gl.deleteTexture(e.t); T.delete(n); } names(i).forEach(n => tex(n, /-id-/.test(n))); },
      next() { if (WORLDS[cur + 1]) names(cur + 1).forEach(n => tex(n, /-id-/.test(n))); },
      resize(w, h, d) { W = w; H = h; px = d; if (cv && cv.style) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const t = w / h < .95; if (t !== tall) { tall = t; const c = cur; cur = -1; if (c >= 0) api.go(c); } },
      point(x, y) { want = null; mouse = [clamp(x, -1, 1), clamp(y, -1, 1)]; last = time; }, look(on) { want = on ? 1 : null; last = time; }, strike() { if (hit < 0) hit = time; }, bones(s) { got = s; }, charged(i) { charge[i] = 1; },
      // where the hidden drawing is on the screen: middle, width and height as fractions
      ink() { const r = rect(cur), t = tan(), v = view(), c = pose(), f = p => { const d = 4.2, x = (p[0] * 2 - 1) * t[0] * d - c[0], y = (p[1] * 2 - 1) * t[1] * d - c[1], z = d - c[2]; return [.5 + .5 * x / z / v[0], .5 - .5 * y / z / v[1]]; }, a = f([r[0] - r[2] / 2, r[1] + r[3] / 2]), b = f([r[0] + r[2] / 2, r[1] - r[3] / 2]); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; },
      update(dt, k) { time += dt; k0 = k; const idle = time - last > 5 && !want; let m = mouse; const r = rect(cur), t = tan(), v = view(); if (want) m = [(r[0] * 2 - 1) * t[0] / v[0], (r[1] * 2 - 1) * t[1] / v[1]]; else if (idle && !o.calm) m = [.42 * Math.sin(time * .33), .30 * Math.sin(time * .47)]; const e = 1 - Math.exp(-dt * (idle ? 1.2 : 7)); aim[0] += (m[0] - aim[0]) * e; aim[1] += (m[1] - aim[1]) * e;
        const p = pose(), ax = aim[0] * v[0] / t[0] * .5 + .5 + p[0] / (t[0] * 8), ay = aim[1] * v[1] / t[1] * .5 + .5, near = Math.abs(ax - r[0]) < r[2] * .55 + .04 && Math.abs(ay - r[1]) < r[3] * .55 + .09; if (charge[cur] < 1) { const c = charge[cur]; charge[cur] = clamp(c + (near && (!idle || want) && k < .75 ? dt * .9 : -dt * .35), 0, 1); if (charge[cur] === 1 && c < 1 && api.onfound) api.onfound(cur); }
        burst *= Math.exp(-dt * .8); },
      render
    };
    function broke() { return clamp(Math.max(ss(.20, .52, k0), hit > 0 ? ss(0, 1.5, time - hit) : 0), 0, 1); }
    function pose() { const k = k0, z = 2.75 * ss(.34, 1, k) + .25 * ss(-.2, .3, k); return [aim[0] * .16 * (o.calm ? 0 : 1), .02 + aim[1] * .09 * (o.calm ? 0 : 1), z]; }
    function pieces() { // the wall in front of the opening, piece by piece
      const w = WORLDS[cur], P = (root.PIECES || o.pieces)[w.rock + sh()]; chunks = P.map((c, i) => { const r = n => { const s = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return s - Math.floor(s); }, f = w.flip; const x0 = f ? 1 - c[0] - c[2] : c[0], t = tan(), mx = f ? 1 - c[4] : c[4], d = c[6], mid = [(mx * 2 - 1) * t[0] * d, (c[5] * 2 - 1) * t[1] * d, d]; let ax = [r(1) - .5, (r(2) - .5) * .5, r(3) - .5]; const l = Math.hypot(...ax); ax = ax.map(v => v / l); return { id: i + 1, box: [x0, c[1], c[2], c[3]], mid, ax, dir: [(r(4) - .5) * 1.2 + mid[0] * .5, r(5) * .5, r(6) * 1.6 - .5], late: clamp(Math.hypot((mx - .5) * 1.6, c[5] - .55) * .9 + r(7) * .16, 0, .62), rate: .8 + r(8) }; });
    }
    function render() {
      if (cur < 0 || dead.v) return; const w = WORLDS[cur], n = names(cur), t = tan(), v = view(), c = pose(), br = broke(), open = ss(.05, .8, br); if (!chunks) pieces(); if (br > .05 && br < .6) burst = Math.max(burst, 1.6);
      gl.viewport(0, 0, Math.round(W * px), Math.round(H * px)); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
      const turn = [aim[0] * .035, aim[1] * .02, 0, time * 1.1], L = [-.62 + aim[0] * .55 + c[0], .62 + aim[1] * .35 + c[1], c[2] + .10], D = 4.2, A = [aim[0] * v[0] * D + c[0], aim[1] * v[1] * D + c[1], D + c[2]];
      const com = { uTan: t, uL: L, uAim: A, uLamp: w.lamp, uTint: w.tint, uG: [0, .1, 7.2], uGlow: w.glow, uFlip: w.flip, uPow: 38, uOpen: open * 1.25, uT: o.calm ? 0 : time % 97, uCam: c, uView: v, uTurn: turn };
      // the world behind
      const pic = w.pic.length, s = pic > 1 ? clamp(ss(.40, pic === 2 ? .70 : 1.0, k0) * (pic - 1), 0, pic - 1) : 0, i0 = Math.min(pic - 1, Math.floor(s)), i1 = Math.min(pic - 1, i0 + 1), ta = T.get(n[5 + i0]), ia = ta && ta.ok ? ta.w / ta.h : 16 / 9, sa = W / H, z = 1 / (1.06 + c[2] * .042);
      gl.useProgram(back.p); gl.disable(gl.DEPTH_TEST); bind(0, ta); bind(1, T.get(n[5 + i1])); set(back, { uA: 0, uB: 1, uMix: s - i0, uFit: [(sa > ia ? 1 : sa / ia) * z, (sa > ia ? ia / sa : 1) * z, c[0] * .05, c[1] * .05], uK: .30 + .70 * open, uT: com.uT, uBeam: [aim[0] * .5 + .5, aim[1] * .5 + .5], uTintB: w.lamp }); draw(F);
      // the whale so far: it goes down with the visitor
      const wc = T.get('whale-c'); if (open > .02 && wc && wc.ok) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(bones.p); bind(0, wc); bind(1, T.get('whale-n')); const g = ss(.30, 1.05, k0), wd = tall ? 4.6 : 6.4, mir = w.flip, dx = mix(-1.5, .9, g) * (mir ? -1 : 1); set(bones, { ...com, uC: 0, uN: 1, uPlace: [w.whale[0] * (tall ? .3 : 1) + dx * (tall ? .5 : 1), (tall ? 2.9 : w.whale[1]) * mix(1., .76, g) + (o.calm ? 0 : .10 * Math.sin(time * .6)), 10.5, wd], uAsp: wc.h / 5 / wc.w, uSw: o.calm ? 0 : 1, uMir: mir, uPow: 60 * open }); PARTS.forEach((p, i) => { set(bones, { uRow: 4 - i, uGhost: got.has(p) ? 0 : 1 }); draw(Z); }); gl.disable(gl.BLEND); }
      // the stone
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.useProgram(wall.p); const ink = T.get(n[n.length - 3]), q = rect(cur), on = Math.max(charge[cur] * charge[cur] * 1.0, 0); bind(2, T.get(n[4])); bind(3, ink);
      set(wall, { ...com, uC: 0, uN: 1, uID: 2, uInk: 3, uMe: -1, uMain: 0, uCrack: 0, uInkOn: ink && ink.ok ? on * 1.35 + .02 : 0, uAway: 0, uRect: [q[0], q[1], q[2], q[3]], uInkC: w.ink, uBox: [0, 0, 1, 1], uRot: [0, 0, 1, 0], uOff: [0, 0, 0, 0], uMid: [0, 0, 0], uBack: 0 }); bind(0, T.get(n[0])); bind(1, T.get(n[1])); if (br > 0.001) set(wall, { uMain: 1 }); draw(G);
      if (br < 1) { bind(0, T.get(n[2])); bind(1, T.get(n[3])); set(wall, { uCrack: ss(.0, .20, k0) * .55 + ss(0, .3, br) * 1.6 }); for (const p of chunks) { const tt = clamp((br - p.late * .8) / .42, 0, 1.4), a = tt * tt; if (tt >= 1.35) continue; const m = tt > 0 ? { uRot: [...p.ax, tt * 1.9 * p.rate + .0001], uOff: [p.dir[0] * tt, p.dir[1] * tt - 5.6 * a, -p.dir[2] * tt - .10 * Math.min(1, tt * 6), 1], uAway: 1, uKeep: Math.min(1, tt * 5) } : { uRot: [0, 0, 1, 0], uOff: [0, 0, 0, 0], uAway: 0, uKeep: 0 }; set(wall, { ...m, uMe: p.id, uBox: p.box, uMid: p.mid }); if (tt > 0) { for (let b = small ? 7 : 14; b > 0; b--) { set(wall, { uBack: b / (small ? 7 : 14) }); draw(Q); } set(wall, { uBack: 0 }); } draw(Q); } }
      // dust in the beam
      gl.useProgram(dust.p); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); set(dust, { ...com, uT: o.calm ? 3 : time, uPx: px * Math.min(1.4, H / 800), uBurst: burst }); gl.bindBuffer(gl.ARRAY_BUFFER, db); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.POINTS, 0, DN); gl.disable(gl.BLEND);
    }
    api.rect = rect; api.broke = broke; return api;
  }
  root.Deep = { create, WORLDS, PARTS };
})(globalThis);
