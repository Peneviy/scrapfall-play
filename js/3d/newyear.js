var NewYear = {
  on: !!(window.Fest && Fest.on('newyear')),
  u: { time: { value: 0 }, snow: { value: 0 } },
  SNOW: '#e9eef3',
  papers: [
    ['#a8322a', '#8c2822', '#eec24a'],
    ['#2e6e46', '#245a39', '#c8382e'],
    ['#2d5a8e', '#244a74', '#ece6da'],
    ['#c49a3c', '#a5802f', '#c8382e'],
    ['#e2dccf', '#c8bfae', '#c8382e'],
    ['#6a3c86', '#54306c', '#eec24a']
  ],
  bulbs: ['#ff4a3a', '#ffd23a', '#4aff7a', '#4aa8ff', '#fff2d0', '#ff6ad0'],

  rng: function (a, b) {
    var s = (Math.imul(Math.floor(a) | 0, 0x2c1b3c6d) ^ Math.imul(Math.floor(b) | 0, 0x297a2d39) ^ 0x5bd1e995) >>> 0;
    return function () {
      s = (s + 0x9E3779B9) >>> 0;
      var t = s ^ (s >>> 16);
      t = Math.imul(t, 0x21f0aaad); t ^= t >>> 15;
      t = Math.imul(t, 0x735a2d97); t ^= t >>> 15;
      return (t >>> 0) / 4294967296;
    };
  },

  batches: function (V, add) {
    if (!this.on) return;
    var M = Models, self = this;
    this.snowify(V.ground.material, [0.6, 0.78, 0, 0], this.prox(V));
    V.matWall = this.snowify(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), [0.5, 0.6, 0, 0]);
    for (var i = 0; i < V.matWallFade.length; i++) this.snowify(V.matWallFade[i], [0.5, 0.6, 0, 0]);
    var tint = this.snowify(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true }), [0.46, 0.58, 0, 0]);
    for (var k in V.props) if (V.props[k].mesh.material === V.matTint) V.props[k].mesh.material = tint;
    var mk = function (id, mdl, max, mat) {
      var b = add(new View3D.Batch(mdl.geo, mat || tint, max, true));
      b.mesh.castShadow = true;
      V.props[id] = b;
      return b;
    };
    mk('nyFir', this.fir(), 24);
    for (i = 0; i < 3; i++) mk('nyGift' + i, this.smallGift(i), 60).mesh.castShadow = false;
    var bulb = new THREE.MeshBasicMaterial({ color: 0xffffff });
    var U = this.u;
    bulb.onBeforeCompile = function (sh) {
      sh.uniforms.uTime = U.time;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING\n' +
          'float nyPh = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);\n' +
          'vColor *= 0.62 + 0.38 * sin(uTime * (1.3 + nyPh) + nyPh * 6.283);\n#endif');
    };
    bulb.customProgramCacheKey = function () { return 'nybulb'; };
    var lb = mk('nyBulb', { geo: new THREE.OctahedronGeometry(1) }, 3200, bulb);
    lb.mesh.castShadow = false;
    var swap = function (b, mdl) {
      b.mesh.geometry = mdl.geo;
      for (var j = 0; j < V.batches.length; j++) if (V.batches[j].follow === b) V.batches[j].mesh.geometry = mdl.glow;
    };
    swap(V.crates, this.crate());
    swap(V.cratesSea, this.crateSea());
    this.flakes(V);
    void self;
  },

  ground: function (g) {
    var S = 512, r = this.rng(17, 3), i;
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = 'rgba(214,170,140,1)';
    g.fillRect(0, 0, S, S);
    g.globalCompositeOperation = 'source-over';
    for (i = 0; i < 1100; i++) {
      var sz = 1 + r() * 1.8;
      g.fillStyle = r() < 0.75 ? 'rgba(244,247,250,' + (0.3 + r() * 0.4).toFixed(2) + ')' : 'rgba(118,58,30,.35)';
      g.fillRect(r() * S, r() * S, sz, sz);
    }
  },

  ribbons: ['#eec24a', '#c8382e', '#ece6da'],
  snowify: function (mat, P, G) {
    var U = this.u, par = { value: new THREE.Vector4(P[0], P[1], P[2], P[3]) };
    var no = { value: this.ribbons.map(function (h) { return new THREE.Color(h); }) };
    var veil = '  vec2 q = vNyW.xz;\n' +
      '  vec2 qr = mat2(0.8, -0.6, 0.6, 0.8) * q;\n' +
      '  float nyK = mix(uNyP.x, uNyP.y, smoothstep(0.25, 0.75, nyN(q * 0.0021) * 0.62 + nyN(qr * 0.0057 + 3.7) * 0.38));\n' +
      '  nyK += (nyN(qr * 0.045 + 1.3) - 0.5) * 0.24 + (nyN(q * 0.16 + 9.1) - 0.5) * 0.1;\n' +
      '  nyK *= 1.0 - 0.85 * smoothstep(0.66, 0.76, nyN(qr * 0.0042 + 11.3) * 0.7 + nyN(q * 0.017 + 5.1) * 0.3);\n' +
      '  vec2 nyT = (q - uNyC.xy) * uNyC.z + 0.5;\n' +
      '  float nyA = texture2D(uNyMap, nyT).r * smoothstep(0.5, 0.44, max(abs(nyT.x - 0.5), abs(nyT.y - 0.5)));\n' +
      '  nyK = max(nyK, smoothstep(0.06, 0.8, nyA) * 0.97);\n' +
      '  vec3 nyS = vec3(0.86, 0.89, 0.93) * mix(diffuse, vec3(dot(diffuse, vec3(0.333))), 0.55);\n' +
      '  diffuseColor.rgb = mix(diffuseColor.rgb, nyS, clamp(nyK, 0.0, 1.0) * uSnow);\n}';
    mat.onBeforeCompile = function (sh) {
      sh.uniforms.uSnow = U.snow;
      sh.uniforms.uNyP = par;
      sh.uniforms.uNyNo = no;
      if (G) { sh.uniforms.uNyMap = G.map; sh.uniforms.uNyC = G.c; }
      if (G) {
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNyMap; uniform vec3 uNyC;');
      }
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNyW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 nyW = vec4(transformed, 1.0);\n' +
          '#ifdef USE_INSTANCING\nnyW = instanceMatrix * nyW;\n#endif\nvNyW = (modelMatrix * nyW).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSnow; uniform vec4 uNyP; uniform vec3 uNyNo[3];\nvarying vec3 vNyW;\n' +
          'float nyH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
          'float nyN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);\n' +
          '  return mix(mix(nyH(i), nyH(i + vec2(1.0, 0.0)), f.x), mix(nyH(i + vec2(0.0, 1.0)), nyH(i + vec2(1.0, 1.0)), f.x), f.y); }')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (uSnow > 0.0) {\n' + (G ? veil :
          '  float nyUp = smoothstep(0.6, 0.92, dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)));\n' +
          '  vec2 q = vNyW.xz;\n' +
          '  vec2 qr = mat2(0.8, -0.6, 0.6, 0.8) * q;\n' +
          '  float nyM = nyN(q * 0.0035) * 0.42 + nyN(vec2(qr.x * 0.011, qr.y * 0.019) + 3.7) * 0.36 + nyN(mat2(0.5, 0.87, -0.87, 0.5) * q * 0.06 + 7.1) * 0.22;\n' +
          '  float nyC = smoothstep(uNyP.x, uNyP.y, nyM);\n' +
          '  float nyE = smoothstep(uNyP.x - 0.09, uNyP.x, nyM) * (1.0 - nyC) * uNyP.w;\n' +
          '  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.8, 0.58, 0.46), nyE * nyUp);\n' +
          '  float nyK = nyUp * max(uNyP.z, nyC * (0.82 + 0.12 * nyN(qr * 0.13)));\n' +
          '  #ifdef USE_COLOR\n  for (int i = 0; i < 3; i++) if (distance(vColor.rgb, uNyNo[i]) < 0.004) nyK = 0.0;\n  #endif\n' +
          '  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.89, 0.93) * diffuse, nyK * uSnow);\n}'));
    };
    mat.customProgramCacheKey = function () { return G ? 'nysnowg' : 'nysnow'; };
    return mat;
  },

  prox: function (V) {
    var S = 512, W = 4096, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    var g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.flipY = false;
    var G = { map: { value: tex }, c: { value: new THREE.Vector3(0, 0, 1 / W) } }, st = { f: 0, last: -99 };
    var draw = function (mx, mz) {
      var sc = S / W, off = S * 2, e = 4, ws = V.walls;
      g.shadowBlur = 0; g.shadowOffsetX = 0;
      g.fillStyle = '#000';
      g.fillRect(0, 0, S, S);
      g.fillStyle = g.shadowColor = '#fff';
      g.shadowBlur = 9; g.shadowOffsetX = off;
      for (var i = 0; i < ws.length; i++) {
        var w = ws[i], x = (w.x - mx) * sc + S / 2, y = (w.y - mz) * sc + S / 2;
        if (x > S || y > S || x + w.w * sc < 0 || y + w.h * sc < 0) continue;
        g.fillRect(x - e - off, y - e, w.w * sc + e * 2, w.h * sc + e * 2);
      }
      tex.needsUpdate = true;
      G.c.value.set(mx, mz, 1 / W);
    };
    V.ground.onBeforeRender = function () {
      if (V.theme !== 'scrap' || !window.Game || !Game.cam) return;
      var mx = Math.round(Game.cam.x / 512) * 512, mz = Math.round(Game.cam.y / 512) * 512, ws = V.walls, sig = ws.length;
      for (var i = 0; i < ws.length; i++) sig += ws[i].x * 0.37 + ws[i].y * 1.13;
      st.f++;
      var moved = mx !== st.mx || mz !== st.mz;
      if (!moved && (sig === st.sig || st.f - st.last < 20)) return;
      st.mx = mx; st.mz = mz; st.sig = sig; st.last = st.f;
      draw(mx, mz);
    };
    return G;
  },

  drifts: function (put, long, short, w) {
    if (View3D.theme !== 'scrap') return;
    var r = this.rng(Math.floor(w.x) * 7 + 3, Math.floor(w.y) * 11 + 5), M = Models;
    var TD = M.tpl('nyLump', function () { return new THREE.IcosahedronGeometry(1, 1); });
    var sides = [[long, short / 2, 0], [long, -short / 2, 0], [short, long / 2, 1], [short, -long / 2, 1]];
    for (var i = 0; i < 4; i++) {
      var L = sides[i][0], d = sides[i][1], ax = sides[i][2], n = Math.max(1, Math.round(L / 38));
      for (var k = 0; k < n; k++) {
        var t = -L / 2 + L * (k + 0.5) / n + (r() - 0.5) * L / n * 0.3;
        var o = d + (d > 0 ? 1 : -1) * (1 + r() * 2), sl = L / n * (0.62 + r() * 0.2), so = 6 + r() * 4, sh = 3.2 + r() * 2.4;
        put(TD, this.SNOW, ax ? o : t, -0.8, ax ? t : o, 0, (r() - 0.5) * 0.25, 0, ax ? so : sl, sh, ax ? sl : so);
      }
    }
  },

  flakes: function (V) {
    var N = 1800, r = this.rng(5, 12), pos = new Float32Array(N * 3), rnd = new Float32Array(N);
    for (var i = 0; i < N; i++) { pos[i * 3] = r(); pos[i * 3 + 1] = r(); pos[i * 3 + 2] = r(); rnd[i] = r(); }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aR', new THREE.BufferAttribute(rnd, 1));
    var U = this.u, C = { value: new THREE.Vector3() }, col = { value: new THREE.Color(1, 1, 1) }, px = { value: 1 }, on = { value: 0 };
    var m = new THREE.ShaderMaterial({
      uniforms: { uTime: U.time, uC: C, uCol: col, uPx: px, uOn: on },
      vertexShader: [
        'uniform float uTime; uniform vec3 uC; uniform float uPx; attribute float aR; varying float vA;',
        'void main() {',
        '  vec3 box = vec3(2000.0, 560.0, 1700.0);',
        '  vec3 o = uC - box * 0.5; o.y = 0.0;',
        '  vec3 d = vec3(sin(uTime * 0.6 + aR * 6.283) * 18.0 + uTime * 11.0, -uTime * (26.0 + 24.0 * aR), cos(uTime * 0.45 + aR * 9.0) * 12.0);',
        '  vec3 w = mod(position * box + d - o, box) + o;',
        '  vec4 mv = modelViewMatrix * vec4(w, 1.0);',
        '  gl_PointSize = uPx * (2.2 + 2.6 * aR) * (1100.0 / max(1.0, -mv.z));',
        '  vA = smoothstep(0.0, 60.0, w.y) * smoothstep(560.0, 420.0, w.y);',
        '  gl_Position = projectionMatrix * mv;',
        '}'].join('\n'),
      fragmentShader: [
        'uniform vec3 uCol; uniform float uOn; varying float vA;',
        'void main() {',
        '  float d = length(gl_PointCoord - 0.5);',
        '  if (d > 0.5) discard;',
        '  gl_FragColor = vec4(uCol, smoothstep(0.5, 0.15, d) * 0.9 * vA * uOn);',
        '}'].join('\n'),
      transparent: true, depthWrite: false
    });
    var pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    pts.renderOrder = 8;
    var self = this, night = new THREE.Color('#9fb0cc');
    pts.onBeforeRender = function (rd, sc, cam) {
      var snow = V.theme === 'scrap';
      U.time.value = (performance.now() / 1000) % 3600;
      U.snow.value = snow ? 1 : 0;
      on.value = snow ? 1 : 0;
      var lv = window.Quality ? Quality.level() : 1;
      g.setDrawRange(0, snow ? (lv >= 2 ? N : (lv >= 1 ? 1100 : 500)) : 0);
      C.value.set(cam.position.x - V.off.x, 0, cam.position.z - V.off.z);
      px.value = rd.getPixelRatio() * Math.min(1.4, Math.max(0.6, V.h / 900 || 1));
      col.value.setRGB(1, 1, 1).lerp(night, V.lit || 0);
      void self;
    };
    V.scene.add(pts);
    this.pts = pts;
  },

  firTiers: [[0.95, 1.05, 0.95], [0.78, 0.95, 1.55], [0.6, 0.85, 2.1], [0.42, 0.75, 2.58], [0.24, 0.6, 2.98]],
  fir: function () {
    var M = Models;
    return M.build(function (add) {
      add(M.C(0.13, 0.17, 0.6, 6), '#5a3f28', 0, 0.3, 0);
      var tiers = NewYear.firTiers;
      for (var i = 0; i < tiers.length; i++) {
        var t = tiers[i];
        add(M.K(t[0], t[1], 8), i % 2 ? '#2c5a34' : '#24502e', 0, t[2], 0, 0, i * 0.4, 0);
        add(M.K(t[0] * 0.82, t[1] * 0.32, 8), '#e4eaf0', 0, t[2] + t[1] * 0.1, 0, 0, i * 0.4 + 0.2, 0);
      }
    });
  },

  smallGift: function (n) {
    var M = Models, B = M.B, p = this.papers[[0, 1, 2][n]];
    return M.build(function (add) {
      add(B(1, 0.8, 1), p[0], 0, 0.4, 0);
      add(B(0.22, 0.84, 1.04), p[2], 0, 0.4, 0);
      add(B(1.04, 0.84, 0.22), p[2], 0, 0.4, 0);
      add(M.T(0.17, 0.06, 4, 8), p[2], -0.15, 0.95, 0, 0, 0, 0.5);
      add(M.T(0.17, 0.06, 4, 8), p[2], 0.15, 0.95, 0, 0, 0, -0.5);
    });
  },

  giftParts: function (add, s, y, ry, p) {
    var B = Models.B, T = Models.T, c = Math.cos(ry), sn = Math.sin(ry);
    add(B(2 * s, 1.7 * s, 2 * s), p[0], 0, y + 0.85 * s, 0, 0, ry);
    add(B(0.42 * s, 1.74 * s, 2.06 * s), p[2], 0, y + 0.85 * s, 0, 0, ry);
    add(B(2.06 * s, 1.74 * s, 0.42 * s), p[2], 0, y + 0.85 * s, 0, 0, ry);
    add(T(0.36 * s, 0.11 * s, 4, 9), p[2], -0.3 * s * c, y + 1.98 * s, 0.3 * s * sn, 0, ry, 0.55);
    add(T(0.36 * s, 0.11 * s, 4, 9), p[2], 0.3 * s * c, y + 1.98 * s, -0.3 * s * sn, 0, ry, -0.55);
  },
  crate: function () {
    var self = this, P = this.papers;
    return Models.build(function (add) {
      self.giftParts(add, 1, 0, 0, P[0]);
      self.giftParts(add, 0.78, 1.72, 0.45, P[1]);
      add(Models.O(0.2), '#ffe27a', 0, 3.6, 0, 0, 0, 0, 1, 1, 1, 'glow');
    });
  },
  crateSea: function () {
    var M = Models, B = M.B, C = M.C, T = M.T, HALF = Math.PI / 2, self = this;
    return M.build(function (add) {
      add(T(1.5, 0.32, 6, 14), '#e8672e', 0, 0.28, 0, HALF);
      for (var i = 0; i < 4; i++) {
        var a = i * HALF + 0.4;
        add(B(0.52, 0.7, 0.74), '#f2ead8', Math.cos(a) * 1.5, 0.28, Math.sin(a) * 1.5, 0, -a, 0);
      }
      add(C(1.3, 1.3, 0.14, 10), '#8a6a45', 0, 0.48, 0);
      self.giftParts(add, 0.85, 0.55, 0.3, self.papers[3]);
      add(B(0.07, 1.7, 0.07), '#3a3632', -0.6, 2.9, -0.6);
      add(M.O(0.22), '#ffe27a', -0.6, 3.8, -0.6, 0, 0, 0, 1, 1, 1, 'glow');
    });
  },

  paper: function (w) {
    if (this.lastW !== w) { this.lastW = w; this.wr = this.rng(w.x * 3 + 1, w.y * 5 + 2); }
    var r = this.wr, p = this.papers[Math.floor(r() * this.papers.length)];
    return { paper: p[0], rib: p[1], ribbon: p[2], off: (r() - 0.5) * 0.3, r: r };
  },

  wrap: function (put, B, at, cx, y0, len, dep, hgt, yaw, ny) {
    var M = Models, rw = 6.5, rc = ny.ribbon, r = ny.r, off = ny.off * len, q = at(off);
    var snow = View3D.theme === 'scrap';
    put(B(rw, hgt + 3.2, dep + 3.2), rc, q[0], y0 + hgt / 2 + 1.4, q[1], 0, yaw);
    put(B(rw, 1.2, dep + 3.2), rc, q[0], y0 + hgt + 2.4, q[1], 0, yaw);
    put(B(len + 3.2, hgt + 3.2, rw), rc, cx, y0 + hgt / 2 + 1.4, 0, 0, yaw);
    put(B(len + 3.2, 1.2, rw), rc, cx, y0 + hgt + 2.4, 0, 0, yaw);
    var top = y0 + hgt + 3;
    var TT = M.tpl('nyBow', function () { return M.T(1, 0.34, 5, 12); });
    var bl = at(off - 3.3), br = at(off + 3.3);
    put(TT, rc, bl[0], top + 3.6, bl[1], 0, yaw, 0.6, 3.6, 3.6, 3.6);
    put(TT, rc, br[0], top + 3.6, br[1], 0, yaw, -0.6, 3.6, 3.6, 3.6);
    put(B(3.2, 3, 3.6), rc, q[0], top + 1.2, q[1], 0, yaw);
    var t1 = at(off - 2.5), t2 = at(off + 2.5);
    put(B(2.6, 0.8, 9), rc, t1[0], top + 0.2, t1[1] + 3, 0, yaw + 0.5, 0);
    put(B(2.6, 0.8, 9), rc, t2[0], top + 0.2, t2[1] - 3, 0, yaw + 0.5, 0);
    if (!snow) return;
    var TD = M.tpl('nyLump', function () { return new THREE.IcosahedronGeometry(1, 1); });
    var parts = [[-len / 2 + 2, off - rw / 2 - 1], [off + rw / 2 + 1, len / 2 - 2]];
    for (var i = 0; i < 2; i++) {
      var a = parts[i][0], b = parts[i][1], L = b - a;
      if (L < 8) continue;
      for (var j = -1; j <= 1; j += 2) {
        var mid = at((a + b) / 2 + (r() - 0.5) * L * 0.15);
        var cz = j * (dep / 4 + 0.5), c = Math.cos(yaw), s = Math.sin(yaw);
        put(TD, this.SNOW, mid[0] + cz * s, top - 0.6, mid[1] + cz * c, 0, yaw + (r() - 0.5) * 0.3, 0,
          L * (0.34 + r() * 0.08), 2.6 + r() * 1.8, dep * (0.17 + r() * 0.04));
        var sd = (r() < 0.5 ? -1 : 1) * L * (0.18 + r() * 0.1), m2 = at((a + b) / 2 + sd);
        put(TD, this.SNOW, m2[0] + cz * s * 1.1, top - 0.2, m2[1] + cz * c * 1.1, r(), yaw + r() * 3, 0,
          L * (0.16 + r() * 0.06), 3 + r() * 2.4, dep * (0.13 + r() * 0.05));
      }
    }
  },

  mast: function (put, mx, mh, long, short, seed) {
    var r = this.rng(mx * 7 + seed, mh * 3 + long), BL = this.bulbTpl(), cols = this.bulbs;
    var ends = [[-long * 0.42, -short * 0.4], [long * 0.42, -short * 0.4], [-long * 0.42, short * 0.4], [long * 0.42, short * 0.4]];
    for (var i = 0; i < 4; i++) {
      var ex = ends[i][0] + (r() - 0.5) * 8, ez = ends[i][1], ey = 26 + r() * 8, n = 11;
      for (var k = 1; k < n; k++) {
        var t = k / n, sag = Math.sin(Math.PI * t) * 7;
        put(BL, cols[(i + k) % cols.length], mx + (ex - mx) * t, mh - 6 + (ey - mh + 6) * t - sag, ez * t, 0, 0, 0, 2.6, 2.6, 2.6, 'glow');
      }
    }
  },
  bulbTpl: function () { return Models.tpl('nyBulb', function () { return new THREE.OctahedronGeometry(1); }); },

  hut: function (add, ax, bu, bv, bl, bd, wt) {
    if (!this.on) return;
    var BL = this.bulbTpl(), cols = this.bulbs, hl = bl / 2 + 4, y = wt - 2.2, ci = 0;
    for (var j = -1; j <= 1; j += 2) {
      var v = bv + j * (bd / 2 + 4.8), n = Math.max(4, Math.round(hl * 2 / 7));
      for (var k = 0; k <= n; k++) {
        var t = k / n, u = bu - hl + hl * 2 * t;
        var sag = Math.abs(Math.sin(Math.PI * t * Math.max(1, Math.round(hl / 9)))) * 2.6;
        add(BL, cols[ci++ % cols.length], ax ? u : v, y - sag, ax ? v : u, 0, 0, 0, 2.6, 2.6, 2.6, 'glow');
      }
    }
  },

  deco: function (V, res, cx, cy, ox, oy, b, free) {
    if (!this.on) return;
    var r = this.rng(cx * 13 + 5, cy * 29 + 11), i, j, ng, cols = this.bulbs;
    var bulb = function (x, y, h, s, ci) { res.props.push({ k: 'nyBulb', x: x, y: y, dy: h, a: 0, s: s, c: Models.color(cols[ci % cols.length]) }); };
    if (V.theme === 'scrap') {
      for (i = 0; i < res.wires.length; i++) {
        var wr = res.wires[i], L = U.dist(wr[0], wr[1], wr[2], wr[3]), n = Math.round(L / 11);
        for (j = 1; j < n; j++) {
          var t = j / n;
          bulb(wr[0] + (wr[2] - wr[0]) * t, wr[1] + (wr[3] - wr[1]) * t, 96 - Math.sin(Math.PI * t) * 24, 3.4, i + j);
        }
      }
      if (r() < 0.09) {
        for (var tr = 0; tr < 4; tr++) {
          var fx = ox + b * (0.2 + r() * 0.6), fy = oy + b * (0.2 + r() * 0.6);
          if (!free(fx, fy, 60)) continue;
          var fs = 27 + r() * 7, fa = r() * 6.28;
          res.props.push({ k: 'nyFir', x: fx, y: fy, a: fa, s: fs, c: Models.color('#ffffff') });
          res.props.push({ k: 'nyBulb', x: fx, y: fy, dy: fs * 3.32, a: 0.6, s: 4.2, c: Models.color('#ffe27a') });
          var lv = this.firTiers;
          for (j = 0; j < lv.length - 1; j++) {
            var nb = 10 - j * 2;
            for (var q = 0; q < nb; q++) {
              var qa = q / nb * 6.283 + j * 0.7, rr = (lv[j][0] * 0.8 + 0.04) * fs;
              bulb(fx + Math.cos(qa) * rr, fy + Math.sin(qa) * rr, (lv[j][2] - lv[j][1] * 0.3) * fs, 2.6, q + j * 2);
            }
          }
          ng = 3 + Math.floor(r() * 3);
          for (j = 0; j < ng; j++) {
            var ga = r() * 6.28, gd = fs * (0.95 + r() * 0.35);
            res.props.push({ k: 'nyGift' + Math.floor(r() * 3), x: fx + Math.cos(ga) * gd, y: fy + Math.sin(ga) * gd, a: r() * 6.28, s: 9 + r() * 5, c: Models.color('#ffffff') });
          }
          break;
        }
      }
    } else if (V.theme === 'sea') {
      var n0 = res.props.length, crowns = [];
      for (i = 0; i < n0; i++) {
        var p = res.props[i];
        if (p.k !== 'palm') continue;
        var c = Math.cos(p.a), s = Math.sin(p.a), S = p.s, ci = Math.floor(r() * 6);
        var put = function (lx, ly, lz, sz) { bulb(p.x + (c * lx - s * lz) * S, p.y + (s * lx + c * lz) * S, ly * S, sz, ci++); };
        crowns.push([p.x + c * 0.68 * S, p.y + s * 0.68 * S, 3.35 * S]);
        if (r() < 0.25) continue;
        if (r() < 0.4) {
          for (j = 0, ng = 1 + Math.floor(r() * 2); j < ng; j++) {
            var pga = r() * 6.28, pgd = S * (0.7 + r() * 0.4);
            res.props.push({ k: 'nyGift' + Math.floor(r() * 3), x: p.x + Math.cos(pga) * pgd, y: p.y + Math.sin(pga) * pgd, a: r() * 6.28, s: 8 + r() * 4, c: Models.color('#ffffff') });
          }
        }
        for (j = 0; j < 10; j++) {
          var ra = j / 10 * 6.283 + 0.2;
          put(0.68 + Math.cos(ra) * 1.45, 3.16, Math.sin(ra) * 1.45, 3);
        }
        for (j = 0; j < 8; j++) {
          var ty = 0.5 + j * 0.32, ta = j * 1.3;
          put(0.06 * ty * ty + Math.cos(ta) * 0.26, ty, Math.sin(ta) * 0.26, 2.4);
        }
      }
      for (i = 0; i < crowns.length; i++) {
        var A = crowns[i], best = -1, bd = 1e9;
        for (j = i + 1; j < crowns.length; j++) {
          var dd = U.dist(A[0], A[1], crowns[j][0], crowns[j][1]);
          if (dd > 45 && dd < 230 && dd < bd) { bd = dd; best = j; }
        }
        if (best < 0) continue;
        var Bq = crowns[best], nf = Math.round(bd / 8);
        for (j = 1; j < nf; j++) {
          var tf = j / nf;
          bulb(A[0] + (Bq[0] - A[0]) * tf, A[1] + (Bq[1] - A[1]) * tf, A[2] + (Bq[2] - A[2]) * tf - Math.sin(Math.PI * tf) * bd * 0.16, 3, i + j);
        }
      }
    }
  }
};
