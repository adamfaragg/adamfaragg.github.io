/* The light puzzle. Fifteen broken bones hang on threads in front of a cave wall. The wall and the bones were photographed
   from the 3D scene under twelve suns, and the page blends them for the sun in your hand. The shadows are worked out live:
   only one place for the sun joins them into a whale. */
(function (root) {
  const { clamp, mix, ss } = root.Building, SZ = 7.4, CZ = 17, VH = 2 * CZ * Math.tan(17 * Math.PI / 180), GX = 4, GY = 3;
  function create(T, cv, o) {
    const R = new T.WebGLRenderer({ canvas: cv, context: o.context, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep }); R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false;
    let W = 1, H = 1, A = 16 / 9, L = [1, 1], S0 = [0, 0], S1 = [0, 0], tall = null, vw = 10, off = [0, 0], time = 0, won = -1, auto = -1, seen = false, drag = false, ok = 0; const sun = [0, 0], goal = [0, 0], from = [0, 0];
    const N = o.map || 1024, RT = new T.WebGLRenderTarget(N, N, { depthBuffer: false, stencilBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const U = { uA: { value: null }, uL: { value: null }, uK: { value: null }, uS: { value: RT.texture }, uSun: { value: new T.Vector2() }, uLim: { value: new T.Vector2(1, 1) }, uV: { value: new T.Vector2(1, 1) }, uFit: { value: new T.Vector4(1, 1, 0, 0) }, uTile: { value: new T.Vector2(1, 1) }, uAway: { value: 0 }, uT: { value: 0 }, uOn: { value: 1 }, uWarm: { value: 0 } };
    const quad = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;varying vec2 u;uniform sampler2D uA,uL,uK,uS;uniform vec2 uSun,uLim,uV,uTile;uniform vec4 uFit;uniform float uAway,uT,uOn,uWarm;
vec3 tile(vec2 i,vec2 q){vec2 e=.75/uTile;q=clamp(q,e,1.-e);vec3 c=texture2D(uL,vec2((i.x+q.x)/${GX}.,1.-(i.y+1.-q.y)/${GY}.)).rgb;return c*c;}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=(u-.5)*uFit.xy+.5;vec2 w=(q-.5)*uV;                     // the picture, and metres on the wall
vec2 g=clamp((uSun/uLim+1.)*.5,0.,1.)*vec2(${GX - 1}.,${GY - 1}.);vec2 i=min(floor(g),vec2(${GX - 2}.,${GY - 2}.)),f=g-i;vec2 a=vec2(1.,0.);
vec2 t=vec2(q.x,q.y);vec3 lit=mix(mix(tile(i,t),tile(i+a.xy,t),f.x),mix(tile(i+a.yx,t),tile(i+a.xx,t),f.x),f.y)/.42;vec3 amb=texture2D(uA,q).rgb;amb*=amb/2.2;float bone=texture2D(uK,q).r;
vec2 p=q;if(uAway>0.){float k=uAway;p.x+=k*k*1.25;p.y-=k*k*.30+.034*sin(w.x*.75+uT*3.2)*min(1.,k*4.)*smoothstep(-6.,6.,w.x+k*k*15.);}
// soft shadow: first how far away the bones are that cast it, then a blur that grows with that distance
float an=hash(gl_FragCoord.xy)*6.283;float zz=0.,zn=0.;for(int n=0;n<8;n++){float r=float(n)*2.4+an,k=sqrt((float(n)+.5)/8.);vec2 s=p+vec2(cos(r),sin(r))*k*.034*vec2(uV.y/uV.x,1.);vec4 c=texture2D(uS,s);zz+=c.g;zn+=c.r;}
float z=zn>.01?zz/zn*8.:0.;float rad=.0030+.0135*z/(${SZ}-z)*(1.+2.*uAway);float s=0.;for(int n=0;n<20;n++){float r=float(n)*2.4+an,k=sqrt((float(n)+.5)/20.);s+=texture2D(uS,p+vec2(cos(r),sin(r))*k*rad*vec2(uV.y/uV.x,1.)).r;}s=smoothstep(.02,.93,s/20.);s*=1.-smoothstep(.75,1.,uAway);
vec3 c=amb*.9+lit*(1.-s*(1.-bone)*.985);vec2 sp=uSun*1.7708;float d=length((w-sp)/uV.y);c*=mix(1.25,.10,smoothstep(.02,.92,d));d=length(u-.5);c*=mix(1.,.45,smoothstep(.36,.75,d));c*=.52+uWarm*.10;
c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.30,.59,.11))),c,.46)*vec3(1.07,1.035,.99);c+=(hash(gl_FragCoord.xy+uT)-.5)*.012;gl_FragColor=vec4(c*uOn,1.);}` })); quad.frustumCulled = false; const S = new T.Scene(); S.add(quad);
    // the silhouettes, thrown from the sun onto the wall
    const depth = [2.1, 4.6, 1.7, 3.6, 2.7, 4.9, 2.4, 3.3, 5.2, 2.0, 4.1, 2.9, 4.7, 1.8, 3.8], sh = new T.Scene(), flat = [], sm = new T.ShaderMaterial({ side: T.DoubleSide, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { uSun: U.uSun, uV: U.uV }, vertexShader: `uniform vec2 uSun,uV;varying float z;void main(){z=position.z;float t=${SZ}/(${SZ}-z);vec2 w=uSun+(position.xy-uSun)*t;gl_Position=vec4(w/uV*2.,0.,1.);}`, fragmentShader: `precision mediump float;varying float z;void main(){gl_FragColor=vec4(1.,z/8.,0.,1.);}` });
    root.SHARDS.forEach((p, i) => p.f.forEach(f => { const oo = f.o.map(q => new T.Vector2(q[0], q[1])), h = f.h.map(a => a.map(q => new T.Vector2(q[0], q[1]))), tr = T.ShapeUtils.triangulateShape(oo, h), pts = [oo, ...h].flat(), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pts.length * 3), 3)); g.setIndex(tr.flat()); const m = new T.Mesh(g, sm); m.frustumCulled = false; sh.add(m); const an = i * 2.4 + 0.6; flat.push({ g, pts, p, z: depth[i], tilt: [Math.cos(an) * 0.55, Math.sin(an) * 0.55], fold: (i % 2 ? 1 : -1) * 0.75 }); }));
    function place() { const k = clamp(vw / (tall ? 7.4 : 12.2), 0.55, 1.12), offY = tall ? 0.15 : -0.35, c1 = Math.cos(0.72), c2 = Math.sin(0.72), grow = 1.04; flat.forEach(o => { const a = o.g.attributes.position.array; o.pts.forEach((q, i) => { const dx = q.x - o.p.c[0], dy = q.y - o.p.c[1], z = clamp(o.z + dx * o.tilt[0] + dy * o.tilt[1] + Math.abs(dx * o.p.n[0] + dy * o.p.n[1]) * o.fold, 0.7, 6), qx = o.p.c[0] + dx * grow, qy = o.p.c[1] + dy * grow; let wx, wy; if (!tall) { wx = qx * 0.86 * k; wy = qy * 0.86 * k + offY; } else { const c = 0.8 * k, u = qx - 0.25; wx = (u * c1 - qy * c2) * c; wy = (u * c2 + qy * c1) * c + offY; } const f = z / SZ; a[i * 3] = wx + (S1[0] - wx) * f; a[i * 3 + 1] = wy + (S1[1] - wy) * f; a[i * 3 + 2] = z; }); o.g.attributes.position.needsUpdate = true; }); }
    const tex = (src, f) => { const t = o.tex ? o.tex(src) : new T.TextureLoader().load(src, () => { ok++; if (o.wake) o.wake(); }); if (o.tex) ok++; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; return t; };
    const dist = () => Math.hypot(sun[0] - S1[0], sun[1] - S1[1]) / clamp(vw / (tall ? 7.4 : 12.2), 0.55, 1.12), clean = () => { if (won < 0) { goal[0] = sun[0] = S0[0]; goal[1] = sun[1] = S0[1]; } else { goal[0] = sun[0] = S1[0]; goal[1] = sun[1] = S1[1]; } };
    function win() { won = time; auto = -1; goal[0] = S1[0]; goal[1] = S1[1]; if (api.onwin) api.onwin(); }
    const api = {
      get won() { return won >= 0; }, get ready() { return ok >= 3; }, dist, renderer: R,
      resize(w, h, d) { W = w; H = h; R.setPixelRatio(d); R.setSize(w, h, false); const t = w / h < 0.95; if (t !== tall) { tall = t; A = tall ? 640 / 1136 : 1280 / 720; vw = VH * A; L = [vw * 0.5 * (1 - SZ / CZ) * 0.9, VH * 0.5 * (1 - SZ / CZ) * 0.86]; S1 = [tall ? -L[0] * 0.62 : -L[0] * 0.52, tall ? L[1] * 0.46 : L[1] * 0.62]; S0 = [tall ? L[0] * 0.75 : L[0] * 0.70, tall ? -L[1] * 0.42 : -L[1] * 0.45]; clean(); ok = 0; const n = tall ? 't' : 'w'; U.uA.value = tex(o.path + 'img/light-' + n + '.webp'); U.uK.value = tex(o.path + 'img/light-bones-' + n + '.webp'); U.uL.value = tex(o.path + 'img/light-suns-' + n + '.webp'); U.uTile.value.set(tall ? 560 : 1024, tall ? 994 : 576); U.uLim.value.set(L[0], L[1]); U.uV.value.set(vw, VH); place(); } const a = w / h; U.uFit.value.set(a > A ? 1 : a / A, a > A ? A / a : 1, 0, 0); },
      down() { if (won < 0) { drag = true; seen = true; } return won < 0; }, up() { drag = false; },
      move(dx, dy) { if (!drag || won >= 0) return; const f = 1 - SZ / CZ; goal[0] = clamp(goal[0] + dx * U.uFit.value.x * vw * f, -L[0], L[0]); goal[1] = clamp(goal[1] - dy * U.uFit.value.y * VH * f, -L[1], L[1]); },
      nudge(a, b) { if (won >= 0) return; seen = true; goal[0] = clamp(goal[0] + a * 0.28, -L[0], L[0]); goal[1] = clamp(goal[1] + b * 0.28, -L[1], L[1]); },
      show() { if (won < 0 && auto < 0) { seen = true; auto = time; from[0] = sun[0]; from[1] = sun[1]; } }, finish() { won = time - 99; clean(); },
      // the sun on the screen, as fractions of its width and height
      spot() { const f = 1 / (1 - SZ / CZ); return [0.5 + sun[0] * f / vw / U.uFit.value.x, 0.5 - sun[1] * f / VH / U.uFit.value.y]; },
      update(dt, amt) {
        time += dt; let gx = goal[0], gy = goal[1]; if (!seen && won < 0) { gx += Math.sin(time * 0.9) * 0.55 * (tall ? 0.5 : 1); gy += Math.sin(time * 1.3) * 0.22; }
        if (auto >= 0 && won < 0) { const q = ss(0, 2.8, time - auto); gx = mix(from[0], S1[0], q); gy = mix(from[1], S1[1], q) + Math.sin(q * Math.PI) * 0.6; goal[0] = gx; goal[1] = gy; if (q >= 1) win(); }
        const d0 = Math.hypot(gx - S1[0], gy - S1[1]); if (won < 0 && auto < 0 && seen) { const m = ss(0.9, 0.25, d0) * 0.85; gx = mix(gx, S1[0], m); gy = mix(gy, S1[1], m); }
        const f = 1 - Math.exp(-dt * (drag ? 26 : 9)); sun[0] += (gx - sun[0]) * f; sun[1] += (gy - sun[1]) * f; if (won < 0 && seen && auto < 0 && dist() < 0.17) win();
        const q = won < 0 ? 0 : time - won; U.uAway.value = ss(2.2, 5.4, q) * (q > 0 ? 1 : 0); U.uWarm.value = won < 0 ? 0 : ss(0, 1.2, q); U.uOn.value = amt; U.uT.value = time % 100; U.uSun.value.set(sun[0], sun[1]);
      },
      render() { R.setRenderTarget(RT); R.setClearColor(0, 1); R.clear(true, false, false); R.render(sh, cam); R.setRenderTarget(null); R.clear(true, false, false); R.render(S, cam); }
    };
    return api;
  }
  root.Light = { create };
})(globalThis);
