var View3D = {
  on: false,
  renderer: null, scene: null, camera: null,
  w: 0, h: 0,
  radius: 700,
  ppu: 1,
  off: null,
  last: 0,

  init: function (canvas, force) {
    this.flatBy = '';
    if (typeof THREE === 'undefined' || !canvas) { this.flatBy = 'nolib'; return false; }
    if (!force) {
      if (/[?&]2d\b/.test(location.search)) { this.flatBy = 'url'; return false; }
      if (Save.data && Save.data.set && Save.data.set.view === '2d') { this.flatBy = 'set'; return false; }
    }
    var r;
    try {
      var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      r = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: (window.devicePixelRatio || 1) < 2 || ios,
        powerPreference: 'high-performance'
      });
    } catch (e) { this.flatBy = 'nogl'; return false; }
    if (!r || !r.getContext()) { this.flatBy = 'nogl'; return false; }
    this.renderer = r;
    r.setClearColor(CFG.view3d.fog, 1);

    var s = this.scene = new THREE.Scene();
    s.fog = new THREE.Fog(CFG.view3d.fog, 900, 2300);
    this.camera = new THREE.PerspectiveCamera(CFG.view3d.fov, 1, 20, 5000);

    var hemi = this.hemi = new THREE.HemisphereLight('#d6e6f5', '#b08458', 1.45);
    s.add(hemi);
    this.lamp = new THREE.PointLight('#ffd9a0', 0, 460, 1);
    s.add(this.lamp);
    this.head = new THREE.SpotLight('#fff1d0', 0, 650, 0.42, 0.55, 1);
    s.add(this.head);
    s.add(this.head.target);
    var sun = this.sun = new THREE.DirectionalLight('#fff0d8', 2.5);
    this.sunDir = new THREE.Vector3(-0.6, 1.25, 0.45).normalize();
    s.add(sun);
    s.add(sun.target);
    this.weak = this.weakGpu(r);
    if (Save.data) Quality.start(this.weak);
    var lvl = Quality.level();
    r.shadowMap.type = THREE.PCFShadowMap;
    sun.shadow.mapSize.set(Quality.shadowSize(lvl), Quality.shadowSize(lvl));
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.6;
    this.shadowsOn = lvl > 0;
    r.shadowMap.enabled = this.shadowsOn;
    sun.castShadow = this.shadowsOn;

    this.matLit = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    this.matGlow = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.matFlat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.matTint = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, flatShading: true });
    this.matWallFade = [0.72, 0.5, 0.32].map(function (o) {
      return new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: o });
    });

    if (this.walls) for (var wi = 0; wi < this.walls.length; wi++) this.walls[wi].mesh3 = null;
    this.halos = null;
    this.buildGround();
    this.buildBatches();
    this.buildAtmos();
    this.walls = [];
    if (this.isleList) for (var ii = 0; ii < this.isleList.length; ii++) this.isleList[ii].mesh3 = null;
    this.isleList = [];
    this.bossMeshes = {};
    this.turretPool = [];
    this.pl = null;
    this.decoKey = '';
    this.decoCache = {};
    this.decoBatches = null;
    this.theme = window.Maps ? Maps.theme() : 'scrap';
    this.applyTheme();

    this._v = new THREE.Vector3();
    this._ndc = new THREE.Vector2();
    this._ray = new THREE.Raycaster();
    this._plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this._hit = new THREE.Vector3();
    this._dummy = new THREE.Object3D();
    this._dummy.rotation.order = 'YXZ';

    this.on = true;
    this.watchContext(canvas);
    return true;
  },

  gpuName: function (r) {
    try {
      var gl = r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      return String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    } catch (e) { return ''; }
  },

  weakGpu: function (r) {
    var n = this.gpuName(r);
    this.gpu = n;
    return /PowerVR|Mali-(4\d\d|T\d|G(31|51|52)\b)|Adreno[^0-9]*([34]\d\d|50\d)\b|SwiftShader|llvmpipe|Software/i.test(n);
  },

  watchContext: function (canvas) {
    var self = this;
    canvas.addEventListener('webglcontextlost', function (e) {
      if (!self.renderer || self.renderer.domElement !== canvas) return;
      e.preventDefault();
      self.lost = true;
      if (Game.running && !Game.paused && !Game.over) UI.togglePause();
      self.lostWait();
    }, false);
    canvas.addEventListener('webglcontextrestored', function () {
      if (!self.renderer || self.renderer.domElement !== canvas) return;
      self.lost = false;
      clearTimeout(self.lostT);
      Game.resize();
    }, false);
  },

  lostWait: function () {
    var self = this;
    clearTimeout(this.lostT);
    this.lostT = setTimeout(function () {
      if (!self.lost) return;
      if (document.hidden) { self.lostWait(); return; }
      self.rebuild();
    }, 2500);
  },

  rebuild: function () {
    var old = this.renderer.domElement, c = old.cloneNode(false);
    old.parentNode.replaceChild(c, old);
    try { this.renderer.dispose(); } catch (e) {}
    this.on = false;
    this.lost = false;
    this.renderer = null;
    if (this.init(c)) {
      Game.resize();
      return;
    }
    this.flatBy = 'lost';
    c.style.display = 'none';
    Game.canvas.classList.remove('overlay');
    Game.ctx = Game.canvas.getContext('2d');
    Game.resize();
    UI.gfxLost();
  },

  setFlat: function (flat) {
    var cur, n;
    if (flat) {
      if (this.on) {
        cur = this.renderer.domElement;
        n = cur.cloneNode(false);
        cur.parentNode.replaceChild(n, cur);
        try { this.renderer.dispose(); this.renderer.forceContextLoss(); } catch (e) {}
        clearTimeout(this.lostT);
        this.on = false;
        this.lost = false;
        this.renderer = null;
        n.style.display = 'none';
        Game.canvas.classList.remove('overlay');
      }
      this.flatBy = 'set';
      Game.resize();
      return true;
    }
    if (this.on) return true;
    if (!Game.ctxAlpha) return false;
    cur = document.getElementById('game3d');
    if (!cur) return false;
    n = cur.cloneNode(false);
    cur.parentNode.replaceChild(n, cur);
    n.style.display = '';
    if (this.init(n, true)) {
      Game.canvas.classList.add('overlay');
      Game.resize();
      return true;
    }
    n.style.display = 'none';
    if (this.flatBy !== 'nolib') this.flatBy = 'nogl';
    Game.resize();
    return false;
  },

  reach: function (w, h, scale) {
    var key = w + 'x' + h + 'x' + scale;
    if (this.reachKey === key) return this.reachR;
    var cfg = CFG.view3d, p = cfg.pitch * Math.PI / 180, th = Math.tan(cfg.fov * Math.PI / 360);
    var D = h / scale * Math.sin(p) / (2 * th) * cfg.zoom, a = w / Math.max(1, h), far = 0;
    for (var ny = -1; ny <= 1; ny += 2) {
      var den = Math.sin(p) - ny * th * Math.cos(p);
      if (den <= 0.001) { far = 1400; break; }
      var t = D * Math.sin(p) / den;
      var x = t * th * a, z = D * Math.cos(p) - t * (Math.cos(p) + ny * th * Math.sin(p));
      far = Math.max(far, Math.sqrt(x * x + z * z));
    }
    this.reachKey = key;
    return (this.reachR = Math.min(1400, far));
  },

  resize: function (w, h, dpr, only) {
    if (!this.on) return;
    this.w = w; this.h = h;
    if (!only) this.renderer.setPixelRatio(Quality.pixelRatio(Quality.level(), dpr));
    if (!only) this.renderer.setSize(w, h, false);

    var cfg = CFG.view3d;
    var cam = this.camera;
    cam.aspect = w / Math.max(1, h);
    var groundH = h / Game.scale;
    var pitch = cfg.pitch * Math.PI / 180, half = cfg.fov * Math.PI / 360;
    this.tanPitch = Math.tan(pitch);
    var dist = groundH * Math.sin(pitch) / (2 * Math.tan(half)) * cfg.zoom;
    this.off = new THREE.Vector3(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist);
    if (this.scene.fog) { this.scene.fog.near = dist * 1.35; this.scene.fog.far = dist * 3.45; }
    this.ppu = h / (2 * dist * Math.tan(half));
    cam.position.copy(this.off);
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();

    var far = 0;
    for (var i = 0; i < 4; i++) {
      var g = this.toGround(i % 2 ? w : 0, i < 2 ? 0 : h, true);
      far = Math.max(far, Math.sqrt(g.x * g.x + g.y * g.y));
    }
    this.radius = Math.min(1400, far);
    this.billboardTilt = pitch;
    if (this.shadowsOn) {
      var sc = this.sun.shadow.camera, ext = this.radius * 1.05;
      sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext;
      sc.near = 10; sc.far = 4000;
      sc.updateProjectionMatrix();
    }
    if (only) return;
    if (this.halos) this.halos.mesh.geometry.dispose();
    this.rebuildHalos();
  },

  prewarm: function () {
    if (!this.on || !this.renderer) return;
    try { this.renderer.compile(this.scene, this.camera); } catch (e) {}
  },

  setTheme: function (theme) {
    theme = theme === 'sea' || theme === 'forest' ? theme : 'scrap';
    if (this.theme === theme) return;
    this.theme = theme;
    if (this.on) this.applyTheme();
  },

  applyTheme: function () {
    var th = this.theme === 'sea' || this.theme === 'forest' ? this.theme : 'scrap';
    this.theme = th;
    this.atmosKeys = this.atmosSets[th];
    if (!this.gtex[th]) this.gtex[th] = this.groundTex(th);
    this.ground.material = th === 'forest' ? Forest.V.gmat : this.gmat0;
    this.ground.material.map = this.gtex[th];
    this.ground.material.needsUpdate = true;
    this.decoKey = '';
    this.decoCache = {};
    if (th !== 'forest') this.seaHull = th === 'sea';
    this.dry = th === 'forest' && !this.seaHull;
    if (window.Forest && Forest.V.shafts) { for (var si = 0; si < 6; si++) Forest.V.shafts[si].visible = false; Forest.V.clear(); }
    if (th === 'sea') this.foeSet('boat');
    else if (th === 'forest') this.foeSet('forest');
    if (window.World && !(window.Game && Game.running)) World.reset(th);
  },

  hull: function () { return (this.theme === 'sea' || this.theme === 'forest') && !this.dry ? 'boat' : ''; },

  buildAtmos: function () {
    var sets = { scrap: [
      { t: 0.00, sky: '#d6e6f5', bounce: '#b08458', hemi: 1.45, sun: '#fff0d8', sunI: 2.5, fog: '#dcb98f', ground: '#ffffff', sunDir: [-0.6, 1.25, 0.45], dark: 0 },
      { t: 0.32, sky: '#d6e6f5', bounce: '#b08458', hemi: 1.45, sun: '#fff0d8', sunI: 2.5, fog: '#dcb98f', ground: '#ffffff', sunDir: [-0.6, 1.25, 0.45], dark: 0 },
      { t: 0.46, sky: '#9a7a8e', bounce: '#6e3a22', hemi: 1.15, sun: '#ffa868', sunI: 2.6, fog: '#7a4430', ground: '#cf9479', sunDir: [-1, 0.55, 0.25], dark: 0.3 },
      { t: 0.60, sky: '#46598a', bounce: '#1c1622', hemi: 1.0, sun: '#86a2dc', sunI: 0.95, fog: '#141a2a', ground: '#8e99bb', sunDir: [0.5, 1, 0.6], dark: 1 },
      { t: 0.80, sky: '#46598a', bounce: '#1c1622', hemi: 1.0, sun: '#86a2dc', sunI: 0.95, fog: '#141a2a', ground: '#8e99bb', sunDir: [0.5, 1, 0.6], dark: 1 },
      { t: 0.91, sky: '#e2b0a6', bounce: '#8a5a48', hemi: 1.2, sun: '#ffc2a2', sunI: 2.1, fog: '#c99c88', ground: '#f0d2c2', sunDir: [0.9, 0.6, 0.35], dark: 0.2 },
      { t: 1.00, sky: '#d6e6f5', bounce: '#b08458', hemi: 1.45, sun: '#fff0d8', sunI: 2.5, fog: '#dcb98f', ground: '#ffffff', sunDir: [-0.6, 1.25, 0.45], dark: 0 }
    ],
    sea: [
      { t: 0.00, sky: '#dcf4ff', bounce: '#5cc0d4', hemi: 1.4, sun: '#fff6e4', sunI: 2.4, fog: '#a4e6f2', ground: [0.6, 1.55, 1.68], sunDir: [-0.6, 1.25, 0.45], dark: 0 },
      { t: 0.32, sky: '#dcf4ff', bounce: '#5cc0d4', hemi: 1.4, sun: '#fff6e4', sunI: 2.4, fog: '#a4e6f2', ground: [0.6, 1.55, 1.68], sunDir: [-0.6, 1.25, 0.45], dark: 0 },
      { t: 0.46, sky: '#a07c94', bounce: '#3a4a66', hemi: 1.15, sun: '#ffa868', sunI: 2.5, fog: '#6a4a5e', ground: '#d69a8c', sunDir: [-1, 0.55, 0.25], dark: 0.3 },
      { t: 0.60, sky: '#46598a', bounce: '#10182a', hemi: 1.0, sun: '#86a2dc', sunI: 0.95, fog: '#0c1626', ground: '#8099c2', sunDir: [0.5, 1, 0.6], dark: 1 },
      { t: 0.80, sky: '#46598a', bounce: '#10182a', hemi: 1.0, sun: '#86a2dc', sunI: 0.95, fog: '#0c1626', ground: '#8099c2', sunDir: [0.5, 1, 0.6], dark: 1 },
      { t: 0.91, sky: '#e2b0a6', bounce: '#5a7a8a', hemi: 1.2, sun: '#ffc2a2', sunI: 2.1, fog: '#b4a8b4', ground: '#ecd0c8', sunDir: [0.9, 0.6, 0.35], dark: 0.2 },
      { t: 1.00, sky: '#dcf4ff', bounce: '#5cc0d4', hemi: 1.4, sun: '#fff6e4', sunI: 2.4, fog: '#a4e6f2', ground: [0.6, 1.55, 1.68], sunDir: [-0.6, 1.25, 0.45], dark: 0 }
    ],
    forest: [
      { t: 0.00, sky: '#eef8ea', bounce: '#8fbe54', hemi: 1.5, sun: '#fff0c4', sunI: 2.6, fog: '#cfeab0', ground: '#ffffff', sunDir: [-0.62, 1.2, 0.5], dark: 0 },
      { t: 0.32, sky: '#eef8ea', bounce: '#8fbe54', hemi: 1.5, sun: '#fff0c4', sunI: 2.6, fog: '#cfeab0', ground: '#ffffff', sunDir: [-0.62, 1.2, 0.5], dark: 0 },
      { t: 0.46, sky: '#f0cfd0', bounce: '#9a8a48', hemi: 1.35, sun: '#ffb870', sunI: 2.8, fog: '#e8b47a', ground: '#fff0d4', sunDir: [-1, 0.6, 0.3], dark: 0.3 },
      { t: 0.60, sky: '#4e73b4', bounce: '#12302e', hemi: 1.0, sun: '#8fb4f0', sunI: 1.0, fog: '#10283c', ground: '#86a8c8', sunDir: [0.5, 1.15, 0.5], dark: 1 },
      { t: 0.80, sky: '#4e73b4', bounce: '#12302e', hemi: 1.0, sun: '#8fb4f0', sunI: 1.0, fog: '#10283c', ground: '#86a8c8', sunDir: [0.5, 1.15, 0.5], dark: 1 },
      { t: 0.91, sky: '#f0d2c0', bounce: '#8a8a48', hemi: 1.25, sun: '#ffc8a0', sunI: 2.2, fog: '#d8c098', ground: '#f6e8d4', sunDir: [0.9, 0.6, 0.35], dark: 0.2 },
      { t: 1.00, sky: '#eef8ea', bounce: '#8fbe54', hemi: 1.5, sun: '#fff0c4', sunI: 2.6, fog: '#cfeab0', ground: '#ffffff', sunDir: [-0.62, 1.2, 0.5], dark: 0 }
    ] };
    var col = function (h) { return Array.isArray(h) ? new THREE.Color().setRGB(h[0], h[1], h[2]) : new THREE.Color(h); };
    for (var id in sets) {
      for (var i = 0; i < sets[id].length; i++) {
        var k = sets[id][i];
        k.sky = col(k.sky); k.bounce = col(k.bounce); k.sun = col(k.sun); k.fog = col(k.fog); k.ground = col(k.ground);
        k.sunDir = new THREE.Vector3(k.sunDir[0], k.sunDir[1], k.sunDir[2]).normalize();
      }
    }
    this.atmosSets = sets;
    this.atmosKeys = sets[this.theme] || sets.scrap;
    this.dark = 0;
    this.lit = 0;
    this.seaFx = 0; this.seaFy = 0; this.seaFt = 0;
    this.vig = { k: 0.25, rgb: '60,35,15' };
    this._fog = new THREE.Color();
  },

  syncAtmos: function () {
    var keys = this.atmosKeys;
    var day = CFG.view3d.day || 420;
    var t = Game.running ? (Game.time / day) % 1 : 0;
    if (Game.fit) t = Game.fit.t;
    if (this.forceT !== undefined) t = this.forceT;
    var a = keys[0], b = keys[1];
    for (var i = 0; i < keys.length - 1; i++) {
      if (t >= keys[i].t && t <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
    }
    var k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
    k = k * k * (3 - 2 * k);
    this.hemi.color.copy(a.sky).lerp(b.sky, k);
    this.hemi.groundColor.copy(a.bounce).lerp(b.bounce, k);
    this.hemi.intensity = U.lerp(a.hemi, b.hemi, k);
    this.sun.color.copy(a.sun).lerp(b.sun, k);
    this.sun.intensity = U.lerp(a.sunI, b.sunI, k);
    this.sunDir.copy(a.sunDir).lerp(b.sunDir, k).normalize();
    this._fog.copy(a.fog).lerp(b.fog, k);
    this.scene.fog.color.copy(this._fog);
    this.renderer.setClearColor(this._fog, 1);
    this.ground.material.color.copy(a.ground).lerp(b.ground, k);
    if (this.theme === 'forest') Forest.V.air(this, t);
    var sea = this.theme === 'sea', run = Game.running && window.Finale;
    var deep = sea && run ? Finale.deep : 0;
    var red = run && (!sea || Game.endless) ? Finale.red * (this.theme === 'forest' ? (Game.endless ? 1 - Forest.al : 0) : 1) : 0;
    if (deep > red) red = deep;
    if (red > 0.01) {
      var RS = this._red || (this._red = {
        scrap: { sky: new THREE.Color('#d0583a'), sun: new THREE.Color('#ff6a3a'),
          fog: new THREE.Color('#8a2a16'), ground: new THREE.Color('#e07858') },
        sea: { sky: new THREE.Color('#4a5f8a'), sun: new THREE.Color('#9ab4e0'),
          fog: new THREE.Color('#16263e'), ground: new THREE.Color('#5f7fae') } });
      var R = sea ? RS.sea : RS.scrap;
      var rk = red * 0.75;
      this.hemi.color.lerp(R.sky, rk);
      this.sun.color.lerp(R.sun, rk);
      this._fog.lerp(R.fog, rk);
      this.scene.fog.color.copy(this._fog);
      this.renderer.setClearColor(this._fog, 1);
      this.ground.material.color.lerp(R.ground, rk * 0.8);
    }
    var dark = this.dark = U.lerp(a.dark, b.dark, k);
    var stk = sea && run ? Finale.storm : 0, sk = stk * (1 - deep), fl = sea && run ? Finale.flash : 0;
    if (sk > 0.01 || fl > 0.01) {
      var SC = this._storm || (this._storm = { sky: new THREE.Color('#2c3848'), bounce: new THREE.Color('#0c141c'), sun: new THREE.Color('#7a8ca4'),
        fog: new THREE.Color('#101924'), ground: new THREE.Color().setRGB(0.32, 0.52, 0.64), flash: new THREE.Color('#e4ecff') });
      var wk = Math.min(1, sk * 1.25) * (0.92 - 0.35 * dark);
      this.hemi.color.lerp(SC.sky, wk);
      this.hemi.groundColor.lerp(SC.bounce, wk);
      this.sun.color.lerp(SC.sun, wk);
      this.hemi.intensity *= 1 - 0.32 * sk * (1 - 0.5 * dark);
      this.sun.intensity *= 1 - 0.6 * sk * (1 - 0.6 * dark);
      this._fog.lerp(SC.fog, wk);
      this.ground.material.color.lerp(SC.ground, wk);
      if (fl > 0.01) {
        this.hemi.intensity += 1.3 * fl;
        this.hemi.color.lerp(SC.flash, 0.6 * fl);
        this._fog.lerp(SC.flash, 0.22 * fl);
      }
      this.scene.fog.color.copy(this._fog);
      this.renderer.setClearColor(this._fog, 1);
    }
    var lit = this.lit = Math.max(dark, 0.6 * sk, this.theme === 'forest' ? Forest.V.alAir(this, dark) : 0);
    var glowMode = lit > 0.45 ? THREE.AdditiveBlending : THREE.NormalBlending;
    if (this.glows.mesh.material.blending !== glowMode) this.glows.mesh.material.blending = glowMode;
    this.lamp.intensity = lit * 300;
    this.head.intensity = lit * 1700;
    this.vig.k = 0.22 + lit * 0.3;
    this.vig.rgb = lit > 0.5 ? '4,6,16' : (sea ? '14,44,66' : (this.theme === 'forest' ? Forest.V.vigRgb() : '70,40,18'));
    if (sea && this.gtex.sea) {
      var ft = performance.now() / 1000, fdt = Math.min(0.1, Math.max(0, ft - (this.seaFt || ft))), fs = 1 + 3 * stk;
      this.seaFt = ft;
      this.seaFx = (this.seaFx + fdt * 0.011 * fs) % 1; this.seaFy = (this.seaFy + fdt * 0.006 * fs) % 1;
      this.gtex.sea.offset.set(this.seaFx, this.seaFy);
    }
  },

  groundTex: function (theme) {
    var sea = theme === 'sea';
    var c = document.createElement('canvas');
    c.width = c.height = 512;
    var g = c.getContext('2d');
    var r = World.rng(11, 7);
    if (theme === 'forest') {
      Forest.V.paint(g, r, function (fn) { for (var ox = -512; ox <= 512; ox += 512) for (var oy = -512; oy <= 512; oy += 512) fn(ox, oy); });
      var ft = new THREE.CanvasTexture(c);
      ft.wrapS = ft.wrapT = THREE.RepeatWrapping;
      ft.colorSpace = THREE.SRGBColorSpace;
      ft.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      ft.repeat.set(7200 / 300, 7200 / 300);
      return ft;
    }
    g.fillStyle = sea ? '#2a6f8c' : CFG.view3d.ground;
    g.fillRect(0, 0, 512, 512);

    var wrap = function (fn) {
      for (var ox = -512; ox <= 512; ox += 512) for (var oy = -512; oy <= 512; oy += 512) fn(ox, oy);
    };
    var blobs = sea ? [['#4fa6bd', 0.2], ['#1b526d', 0.2], ['#39989c', 0.14], ['#174662', 0.18]]
      : [['#ead0a0', 0.22], ['#9e7650', 0.16], ['#b9875a', 0.18], ['#f2dcb0', 0.16]];
    var i;
    for (i = 0; i < 70; i++) {
      var b = blobs[i % blobs.length];
      var x = r() * 512, y = r() * 512, rad = 20 + r() * 70;
      wrap(function (ox, oy) {
        var gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, b[0]);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = b[1];
        g.fillStyle = gr;
        g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      });
    }
    g.globalAlpha = 1;
    for (i = 0; i < (sea ? 80 : 26); i++) {
      var ry = r() * 512, rx = r() * 512, len = sea ? 36 + r() * 120 : 120 + r() * 220, amp = 2 + r() * 4, ph = r() * 6;
      var drawRipple = function (dy, col) {
        wrap(function (ox, oy) {
          g.beginPath();
          for (var q = 0; q <= len; q += 6) {
            var yy = ry + dy + Math.sin(q * 0.045 + ph) * amp + q * 0.12;
            if (q === 0) g.moveTo(rx + q + ox, yy + oy); else g.lineTo(rx + q + ox, yy + oy);
          }
          g.strokeStyle = col;
          g.stroke();
        });
      };
      g.lineWidth = 2;
      drawRipple(0, sea ? 'rgba(226,246,255,.22)' : 'rgba(255,240,210,.14)');
      drawRipple(2.5, sea ? 'rgba(8,44,72,.18)' : 'rgba(120,85,50,.1)');
    }
    g.strokeStyle = 'rgba(120,84,52,.4)';
    for (i = 0; i < (sea ? 0 : 16); i++) {
      var px = r() * 512, py = r() * 512, n = 3 + Math.floor(r() * 4);
      var pts = [[px, py]];
      for (var k = 0; k < n; k++) {
        px += (r() - 0.5) * 50; py += (r() - 0.5) * 50;
        pts.push([px, py]);
      }
      g.lineWidth = 1 + r() * 1.2;
      wrap(function (ox, oy) {
        g.beginPath();
        g.moveTo(pts[0][0] + ox, pts[0][1] + oy);
        for (var q = 1; q < pts.length; q++) g.lineTo(pts[q][0] + ox, pts[q][1] + oy);
        g.stroke();
      });
    }
    for (i = 0; i < (sea ? 380 : 700); i++) {
      var sx = r() * 512, sy = r() * 512, sz = 1 + r() * 2.5;
      if (sea) g.fillStyle = r() < 0.6 ? 'rgba(232,250,255,.34)' : 'rgba(10,48,78,.28)';
      else g.fillStyle = r() < 0.5 ? 'rgba(110,78,48,.45)' : 'rgba(255,238,205,.4)';
      g.fillRect(sx, sy, sz, sz * (0.6 + r() * 0.6));
    }

    if (!sea && window.NewYear && NewYear.on) NewYear.ground(g);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    tex.repeat.set(7200 / 300, 7200 / 300);
    return tex;
  },

  buildGround: function () {
    this.tile = 300;
    var size = 7200;
    this.gtex = { scrap: this.groundTex('scrap') };
    var tex = this.gtex.scrap;
    var geo = new THREE.PlaneGeometry(size, size);
    geo.rotateX(-Math.PI / 2);
    this.ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex }));
    this.gmat0 = this.ground.material;
    this.ground.renderOrder = -1;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
  },

  buildBatches: function () {
    var self = this;
    this.batches = [];
    var add = function (b) { self.batches.push(b); self.scene.add(b.mesh); return b; };
    var M = Models;

    this.matGhost = View3D.ghostMat('#e2503a', 0.5);
    this.foeSets = {};
    this.foes = this.foeSet('');

    var crate = M.crate();
    this.crates = add(new View3D.Batch(crate.geo, this.matLit, 80, true));
    this.crates.mesh.castShadow = true;
    this.crates.glow = add(new View3D.Batch(crate.glow, this.matGlow, 80, false, this.crates));
    var xb = M.xbarrel();
    this.xbarrels = add(new View3D.Batch(xb.geo, this.matLit, 120, true));
    this.xbarrels.mesh.castShadow = true;
    add(new View3D.Batch(xb.glow, this.matGlow, 120, false, this.xbarrels));
    var cs = M.crateSea();
    this.cratesSea = add(new View3D.Batch(cs.geo, this.matLit, 80, true));
    this.cratesSea.mesh.castShadow = true;
    add(new View3D.Batch(cs.glow, this.matGlow, 80, false, this.cratesSea));
    var sm = M.seaMine();
    this.xmines = add(new View3D.Batch(sm.geo, this.matLit, 120, true));
    this.xmines.mesh.castShadow = true;
    add(new View3D.Batch(sm.glow, this.matGlow, 120, false, this.xmines));
    var ch = M.chest();
    this.seaChests = null;
    this.chests = add(new View3D.Batch(ch.geo, this.matLit, 8, true));
    this.chests.mesh.castShadow = true;
    add(new View3D.Batch(ch.glow, this.matGlow, 8, false, this.chests));
    this.rafts = add(new View3D.Batch(M.raft().geo, this.matLit, 16, false));
    this.rafts.mesh.castShadow = true;
    var bl = M.blade();
    this.blades = add(new View3D.Batch(bl.geo, this.matLit, 16, false));
    this.blades.mesh.castShadow = true;
    add(new View3D.Batch(bl.glow, this.matGlow, 16, false, this.blades));
    var sw = M.saw();
    this.saws = add(new View3D.Batch(sw.geo, this.matLit, 24, false));
    this.saws.mesh.castShadow = true;
    add(new View3D.Batch(sw.glow, this.matGlow, 24, false, this.saws));
    var dr = M.drill();
    this.drills = add(new View3D.Batch(dr.geo, this.matLit, 2, false));
    this.drills.mesh.castShadow = true;
    add(new View3D.Batch(dr.glow, this.matGlow, 2, false, this.drills));
    this.motes = add(new View3D.Batch(new THREE.BoxGeometry(1, 1, 1), this.matFlat, 500, true));
    this.fireballs = add(new View3D.Batch(new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, depthWrite: false }), 40, true));
    this.fireballs.mesh.renderOrder = 7;
    this.smoke = add(new View3D.Batch(new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true }), 90, true));
    this.shockwalls = add(View3D.makeWalls(80));
    this._c = new THREE.Color();

    this.props = {};
    var kinds = ['tire', 'barrel', 'barrelDown', 'plate', 'pipe', 'rock', 'bush', 'grass', 'yucca', 'deadtree', 'pole', 'sign', 'buoy',
      'palm', 'fern', 'drift', 'fire', 'net', 'skiff', 'laundry', 'garden', 'stack', 'sandbag', 'star', 'shell'];
    this.wireCol = M.color('#2a2420');
    for (var i = 0; i < kinds.length; i++) {
      this.props[kinds[i]] = add(new View3D.Batch(M.prop(kinds[i]).geo, this.matTint, 260, true));
      this.props[kinds[i]].mesh.castShadow = true;
    }
    if (window.Forest) Forest.V.batches(this, add);

    var sphere = new THREE.SphereGeometry(1, 8, 6);
    this.shots = add(new View3D.Batch(sphere, this.matFlat, 700, true));
    this.eshots = add(new View3D.Batch(sphere, this.matFlat, 500, true));
    var spear = M.build(function (a) {
      a(M.B(4.2, 0.6, 0.6), '#ffffff', -0.6, 0, 0);
      a(M.K(0.95, 1.8, 4), '#ffffff', 2.4, 0, 0, Math.PI / 4, 0, -Math.PI / 2);
    });
    this.spears = add(new View3D.Batch(spear.geo, this.matTint, 320, true));
    var rimAlly = new THREE.MeshBasicMaterial({ color: '#2b1705', side: THREE.BackSide });
    var rimFoe = new THREE.MeshBasicMaterial({ color: '#2a0309', side: THREE.BackSide });
    this.shotRims = add(new View3D.Batch(sphere, rimAlly, 700, false));
    this.eshotRims = add(new View3D.Batch(sphere, rimFoe, 500, false));
    this.spearRims = add(new View3D.Batch(spear.geo, rimFoe, 320, false));
    this.colAlly = M.color('#fff1c2');
    this.colCrit = M.color('#ffffff');
    this.colFoe = M.color('#ff2e4d');

    this.gems = add(new View3D.Batch(new THREE.OctahedronGeometry(1), this.matFlat, 600, true));
    var cross = M.build(function (a) {
      a(M.B(2, 0.6, 0.6), CFG.col.heal);
      a(M.B(0.6, 2, 0.6), CFG.col.heal);
    });
    this.heals = add(new View3D.Batch(cross.geo, this.matGlow, 120, false));
    this.drops = add(new View3D.Batch(new THREE.BoxGeometry(1.2, 1.2, 1.2), this.matFlat, 120, true));
    this.orbs = add(new View3D.Batch(new THREE.OctahedronGeometry(1), this.matFlat, 16, true));
    var mine = M.build(function (a) {
      a(M.C(0.9, 1, 0.45, 8), '#2b2826', 0, 0.22, 0);
      a(M.C(0.35, 0.35, 0.2, 8), '#5d5752', 0, 0.5, 0);
    });
    this.mines = add(new View3D.Batch(mine.geo, this.matLit, 60, false));
    this.pmines = add(new View3D.Batch(M.pmine().geo, this.matLit, 60, false));
    this.mineLights = add(new View3D.Batch(new THREE.SphereGeometry(0.3, 6, 4), this.matFlat, 60, true));
    this.postLights = add(new View3D.Batch(new THREE.SphereGeometry(1, 6, 4), this.matFlat, 160, true));
    this.debris = add(new View3D.Batch(new THREE.BoxGeometry(1, 1, 1), this.matFlat, 900, true));

    this.decals = add(View3D.makeDiscs(1400, THREE.NormalBlending, 1));
    this.shadows = add(View3D.makeDiscs(1600, THREE.NormalBlending, 2));
    this.shadows.k = this.shadowsOn ? 0.55 : 1;
    this.rings = add(View3D.makeDiscs(800, THREE.NormalBlending, 3));
    this.glows = add(View3D.makeDiscs(500, THREE.AdditiveBlending, 4));
    this.strips = add(View3D.makeStrips(240, THREE.AdditiveBlending, 5));
    this.lines = add(View3D.makeStrips(240, THREE.NormalBlending, 5));
    this.slashStrips = add(View3D.makeStrips(96, THREE.AdditiveBlending, 7));
    this.slashStrips.mesh.material.depthTest = false;

    this.cosB = {};
    this.shotSets = {};
    this.look = null;
    this.matShot = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.matCore = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.matHot = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide });
    this.matRim = rimAlly;
    this.cosMake('oils');
    this.cosMake('rails');
    var tireM = Models.tireRoll();
    this.tireB = add(new View3D.Batch(tireM.geo, this.matLit, 12, false));
    this.tireG = add(new View3D.Batch(tireM.glow, this.matGlow, 12, false));
    if (window.NewYear) NewYear.batches(this, add);
  },

  foeSet: function (hull) {
    if (this.foeSets[hull]) return this.foeSets[hull];
    var set = {}, self = this, land = this.foeSets[''];
    var add = function (b) { self.batches.push(b); self.scene.add(b.mesh); return b; };
    for (var k in Enemies.defs) {
      if (k === 'boss' || Enemies.defs[k].decoy || Enemies.defs[k].kt || Enemies.defs[k].kon || Enemies.defs[k].tpg || Enemies.defs[k].hyl || Enemies.defs[k].mb) continue;
      if (hull === 'forest' && !Forest.crowd[k]) { set[k] = land[k]; continue; }
      if (hull && (k === 'swarm' || k === 'larva' || k === 'lamp' || Enemies.defs[k].hshell || Enemies.defs[k].air || Enemies.defs[k].fo)) { set[k] = land[k]; continue; }
      if (!hull && Enemies.defs[k].sea) continue;
      var mdl = Models.enemy(k, Enemies.defs[k], hull);
      var max = Enemies.defs[k].dummy || Enemies.defs[k].hshell ? 4 : (Enemies.defs[k].lamp ? 12 : (Enemies.defs[k].sea || Enemies.defs[k].air ? 24 : (Enemies.defs[k].fo ? (Enemies.defs[k].fo === 1 ? 90 : 16) : CFG.scale.capHard + 20)));
      var b = add(new View3D.Batch(mdl.geo, this.matLit, max, true));
      b.mesh.castShadow = true;
      b.mesh.renderOrder = 2;
      if (mdl.glow) {
        b.glow = add(new View3D.Batch(mdl.glow, this.matGlow, max, false, b));
        b.glow.mesh.renderOrder = 2;
      }
      add(new View3D.Batch(mdl.geo, this.matGhost, max, false, b)).mesh.renderOrder = 1;
      set[k] = b;
    }
    this.foeSets[hull] = set;
    return set;
  },

  rebuildHalos: function () {
    if (this.halos) {
      this.scene.remove(this.halos.mesh);
      this.batches.splice(this.batches.indexOf(this.halos), 1);
    }
    this.halos = View3D.makeDiscs(1600, THREE.AdditiveBlending, 6, this.billboardTilt);
    this.batches.push(this.halos);
    this.scene.add(this.halos.mesh);
    var pf = this.cosB && this.cosB.puffs;
    if (pf) {
      this.scene.remove(pf.mesh);
      this.batches.splice(this.batches.indexOf(pf), 1);
      pf.mesh.geometry.dispose();
      this.cosB.puffs = null;
    }
  },

  toScreen: function (x, y, h, out) {
    var cam = this.camera, v = this._v.set(x, h || 0, y).applyMatrix4(cam.matrixWorldInverse);
    out = out || {};
    if (v.z > -cam.near) {
      var l = Math.sqrt(v.x * v.x + v.y * v.y), far = (this.w + this.h) * 50;
      if (l < 1e-6) { v.x = 0; v.y = -1; l = 1; }
      out.x = this.w / 2 + v.x / l * far;
      out.y = this.h / 2 - v.y / l * far;
      out.z = 2;
      out.back = true;
      return out;
    }
    v.applyMatrix4(cam.projectionMatrix);
    out.x = (v.x + 1) / 2 * this.w;
    out.y = (1 - v.y) / 2 * this.h;
    out.z = v.z;
    out.back = false;
    return out;
  },

  toGround: function (sx, sy, local) {
    this._ndc.set(sx / this.w * 2 - 1, -(sy / this.h) * 2 + 1);
    this._ray.setFromCamera(this._ndc, this.camera);
    var hit = this._ray.ray.intersectPlane(this._plane, this._hit);
    if (!hit) return { x: local ? 0 : Game.cam.x, y: local ? 0 : Game.cam.y };
    return { x: hit.x, y: hit.z };
  },

  render: function (bare) {
    var now = performance.now() / 1000;
    var dt = Math.min(0.05, now - (this.last || now));
    this.last = now;
    var p = Game.player;
    if (!p) return;
    this.idleOn = false;

    var cx = Game.cam.x, cy = Game.cam.y;
    var sh = 0.7;
    this.camera.position.set(cx + this.off.x + FX.shakeX * sh, this.off.y, cy + this.off.z + FX.shakeY * sh);
    this.camera.updateMatrixWorld();

    var t = this.tile;
    this.ground.position.set(Math.round(cx / t) * t, 0, Math.round(cy / t) * t);
    var snap = this.radius * 2.1 / this.sun.shadow.mapSize.x;
    var sx = Math.round(cx / snap) * snap, sy = Math.round(cy / snap) * snap;
    this.sun.target.position.set(sx, 0, sy);
    this.sun.position.set(sx + this.sunDir.x * 1500, this.sunDir.y * 1500, sy + this.sunDir.z * 1500);

    this.syncAtmos();
    for (var i = 0; i < this.batches.length; i++) this.batches[i].begin();

    this.syncDeco(cx, cy);
    if (this.theme === 'forest') Forest.V.sync(this, cx, cy);
    this.syncWalls(cx, cy);
    if (World.arenas.length) this.syncArena();
    if (World.rising.length) this.syncRise();
    if (World.tide) this.syncTide();
    this.syncIsles();
    this.fadeWalls(dt);
    this.syncCrates();
    this.syncEnemies();
    this.syncTorps();
    if (Enemies.shells.length) this.syncShells();
    if (Bosses.cargo.length) this.syncCargo();
    this.syncBosses(dt);
    this.syncPlayer(p, dt);
    this.syncShots();
    this.syncPickups();
    this.syncHazards();
    this.syncMarks();
    if (Game.running && (Finale.sw.length || Finale.bolt)) this.syncTempest();
    if (p.trN) this.syncTrophy(p);
    if (Spells.on(p)) this.syncSpells(p);
    this.syncFx();

    for (i = 0; i < this.batches.length; i++) this.batches[i].end();
    if (!bare) this.renderer.render(this.scene, this.camera);
  },

  thumbInit: function () {
    if (this.th) return this.th;
    var r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1);
    r.setSize(256, 256, false);
    r.setClearColor(0x000000, 0);
    var s = new THREE.Scene();
    s.add(new THREE.HemisphereLight('#dfe9f2', '#8a6644', 1.7));
    var sun = new THREE.DirectionalLight('#fff0d8', 2.6);
    sun.position.set(-1, 2.2, 1.5);
    s.add(sun);
    var base = Models.build(function (add) {
      add(Models.C(1.55, 1.7, 0.18, 24), '#b98d5e', 0, -0.09, 0);
      add(Models.C(1.35, 1.5, 0.06, 24), '#cfa472', 0, 0.02, 0);
    });
    var plate = new THREE.Mesh(base.geo, this.matLit);
    s.add(plate);
    this.th = { r: r, s: s, plate: plate, cam: new THREE.PerspectiveCamera(30, 1, 0.1, 100), cache: {}, size: 256 };
    return this.th;
  },

  thumbModel: function (kind, id, skin, dark, gun) {
    var th = this.thumbInit();
    var key = kind + ':' + id + ':' + skin + ':' + (dark ? 1 : 0) + ':' + gun + ':' + this.hull();
    if (th.cache[key]) return th.cache[key];
    var g = new THREE.Group();
    var mat = dark ? new THREE.MeshBasicMaterial({ color: '#241b14' }) : this.matLit;
    var glow = dark ? mat : this.matGlow;
    var add = function (parent, geo, m) { if (geo) parent.add(new THREE.Mesh(geo, m)); };
    if (kind === 'car') {
      var m = Models.player(id, Content.skin(skin), gun || 'pistol', this.hull());
      add(g, m.chassis.geo, mat); add(g, m.chassis.glow, glow);
      var tur = new THREE.Group();
      add(tur, m.turret.geo, mat); add(tur, m.turret.glow, glow); add(tur, m.barrel.geo, mat);
      tur.rotation.y = 0.35;
      g.add(tur);
      g.userData.tur = tur;
    } else if (kind === 'g2') {
      var gm = Forest.V.g2m(id, skin);
      add(g, gm.geo, mat); add(g, gm.glow, glow);
      g.scale.setScalar(3.2); g.position.y = -0.9;
    } else {
      var bm = Models.boss(Bosses.byId(id));
      add(g, bm.main.geo, mat); add(g, bm.main.glow, glow);
      if (bm.thumb) { add(g, bm.thumb.geo, mat); add(g, bm.thumb.glow, glow); }
      if (bm.spin) {
        var sp = new THREE.Group();
        add(sp, bm.spin.geo, mat); add(sp, bm.spin.glow, glow);
        sp.position.set(bm.spin.at[0], bm.spin.at[1], bm.spin.at[2]);
        if (id === 'crane') sp.rotation.y = 1.6;
        g.add(sp);
      }
      if (id === 'flagship' || id === 'leviathan' || id === 'cachalot' || id === 'squall' || id === 'tanker' || id === 'queen') {
        var side = new THREE.Group();
        while (g.children.length) side.add(g.children[0]);
        side.rotation.y = 1.0;
        g.add(side);
      }
      var fr = bm.fit || (bm.main.geo.boundingSphere && bm.main.geo.boundingSphere.radius);
      g.scale.setScalar(fr ? 1.25 / Math.max(1, fr * 0.8) : 1);
    }
    th.cache[key] = g;
    return g;
  },

  thumbKit: function (id, skin, gun, kit) {
    var th = this.thumbInit(), e = {}, i, self = this;
    for (i = 0; i < (kit.e || []).length; i++) e[kit.e[i]] = 1;
    var key = id + ':' + skin + ':' + gun + ':' + this.hull() + ':' + JSON.stringify(kit.s) + ':' + (kit.e || []).join();
    var kc = th.kits || (th.kits = []);
    for (i = 0; i < kc.length; i++) if (kc[i].key === key) return kc[i];
    var k = Models.kit(id, Content.skin(skin), gun || 'pistol', this.hull(), kit.s, e);
    var it = { key: key, ch: [], tu: [] };
    var put = function (arr, part) {
      if (part.geo) arr.push(new THREE.Mesh(part.geo, self.matLit));
      if (part.glow) arr.push(new THREE.Mesh(part.glow, self.matGlow));
    };
    put(it.ch, k.chassis); put(it.tu, k.turret); put(it.tu, k.barrel);
    kc.push(it);
    if (kc.length > 12) {
      var old = kc.shift();
      old.ch.concat(old.tu).forEach(function (m) { m.geometry.dispose(); });
    }
    return it;
  },

  thumb: function (canvas, kind, id, skin, ang, dark, gun, size, kit) {
    if (!this.on) return false;
    var th = this.thumbInit(), i;
    size = size || 256;
    if (th.size !== size) { th.size = size; th.r.setSize(size, size, false); }
    var obj = this.thumbModel(kind, id, skin, dark, gun);
    var kt = kind === 'car' && kit && kit.s ? this.thumbKit(id, skin, gun, kit) : null;
    if (kt) {
      for (i = 0; i < kt.ch.length; i++) obj.add(kt.ch[i]);
      for (i = 0; i < kt.tu.length; i++) obj.userData.tur.add(kt.tu[i]);
    }
    th.s.add(obj);
    obj.rotation.y = ang === undefined ? -0.7 : ang;
    var far = kind === 'car' ? 7.6 : 8.6;
    th.cam.position.set(far * 0.62, far * 0.55, far * 0.62);
    th.cam.lookAt(0, kind === 'car' ? 0.55 : 0.95, 0);
    th.r.render(th.s, th.cam);
    th.s.remove(obj);
    if (kt) {
      for (i = 0; i < kt.ch.length; i++) obj.remove(kt.ch[i]);
      for (i = 0; i < kt.tu.length; i++) obj.userData.tur.remove(kt.tu[i]);
    }
    var g = canvas.getContext('2d');
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(th.r.domElement, 0, 0, canvas.width, canvas.height);
    return true;
  },

  heroSpin: function () {
    var c = document.getElementById('heroPreview');
    if (!c || !c.offsetParent || !Save.data) return;
    var t = performance.now() / 1000;
    this.thumb(c, 'car', Save.data.char, Save.data.skin, -0.7 + t * 0.5, false, Save.data.gun);
  },

  idle: function () {
    var now = performance.now() / 1000;
    if (now - (this.idleLast || 0) < 1 / 31) return;
    this.idleLast = now;
    if (!this.idleOn) {
      this.idleOn = true;
      var ctx = Game.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, Game.canvas.width, Game.canvas.height);
      if (this.pl) this.pl.group.visible = false;
      for (var id in this.bossMeshes) {
        var bm0 = this.bossMeshes[id];
        bm0.group.visible = false;
        if (bm0.twin) bm0.twin.visible = false;
        if (bm0.echo) bm0.echo.visible = false;
      }
      for (var i = 0; i < this.turretPool.length; i++) this.turretPool[i].group.visible = false;
    }
    if (this.krSea) this.krSea.visible = false;
    var cx = 900 + now * 16, cy = -300 - now * 6;
    World.refresh(cx, cy, this.radius + 400);
    this.camera.position.set(cx + this.off.x, this.off.y, cy + this.off.z);
    this.camera.updateMatrixWorld();
    var t = this.tile;
    this.ground.position.set(Math.round(cx / t) * t, 0, Math.round(cy / t) * t);
    var snap = this.radius * 2.1 / this.sun.shadow.mapSize.x;
    var sx = Math.round(cx / snap) * snap, sy = Math.round(cy / snap) * snap;
    this.sun.target.position.set(sx, 0, sy);
    this.sun.position.set(sx + this.sunDir.x * 1500, this.sunDir.y * 1500, sy + this.sunDir.z * 1500);
    this.forceT = 0.39;
    this.syncAtmos();
    this.forceT = undefined;
    for (i = 0; i < this.batches.length; i++) this.batches[i].begin();
    this.dry = this.theme === 'forest' && !this.seaHull;
    this.syncDeco(cx, cy);
    if (this.theme === 'forest') Forest.V.near(this, cx, cy);
    this.syncWalls(cx, cy);
    this.syncIsles();
    this.syncCrates();
    for (i = 0; i < this.batches.length; i++) this.batches[i].end();
    this.renderer.render(this.scene, this.camera);
    this.heroSpin();
  },

  syncDeco: function (cx, cy) {
    var b = World.block;
    var x0 = Math.floor((cx - 1500) / b), x1 = Math.floor((cx + 1500) / b);
    var y0 = Math.floor((cy - 1300) / b), y1 = Math.floor((cy + 1700) / b);
    var key = x0 + ':' + x1 + ':' + y0 + ':' + y1;
    var tk = World.tideK(), td = World.tide, tn = td ? (td.up ? 3 : (tk > 0 ? 1 : 2)) : 0;
    if (World.arenas.length !== (this.decoArenaN || 0) || tn !== (this.tideN || 0)) { this.decoArenaN = World.arenas.length; this.tideN = tn; this.decoCache = {}; this.decoKey = null; }
    if (key === this.decoKey) return;
    this.decoKey = key;
    var list = [];
    for (var gx = x0; gx <= x1; gx++) for (var gy = y0; gy <= y1; gy++) list.push(this.deco(gx, gy));
    this.decoList = list;
    var keys = Object.keys(this.decoCache);
    if (keys.length > 200) this.decoCache = {};
    var stat = this.decoBatches || (this.decoBatches = [this.decals, this.lines].concat(
      Object.keys(this.props).map(function (k) { return this.props[k]; }, this)));
    var i, j, d;
    for (i = 0; i < stat.length; i++) stat[i].base = stat[i].n = 0;
    for (i = 0; i < this.decoList.length; i++) {
      var c = this.decoList[i];
      for (j = 0; j < c.stains.length; j++) {
        d = c.stains[j];
        var di = this.decals.put(d.x, 0.4, d.y, d.a, d.r, 1, d.r);
        this.decals.disc(di, d.c, 0, 1.4, 1, d.alpha);
      }
      for (j = 0; j < c.props.length; j++) {
        d = c.props[j];
        var pb = this.props[d.k];
        var pi = pb.put(d.x, d.up ? d.s * 0.62 : (d.dy || 0), d.y, d.a, d.s, d.sq || d.s, d.sq || d.s);
        if (pi >= 0) pb.tint(pi, d.cn && Forest.V.night ? d.cn : d.c, 1);
      }
      for (j = 0; j < c.wires.length; j++) {
        var wr = c.wires[j], wx = Math.cos(Math.atan2(wr[3] - wr[1], wr[2] - wr[0]) + Math.PI / 2) * 11;
        var wy = Math.sin(Math.atan2(wr[3] - wr[1], wr[2] - wr[0]) + Math.PI / 2) * 11;
        for (var side = -1; side <= 1; side += 2) {
          var wl = this.lines.line(wr[0] + wx * side, wr[1] + wy * side, wr[2] + wx * side, wr[3] + wy * side, 1.2, 104);
          this.lines.strip(wl, this.wireCol, U.dist(wr[0], wr[1], wr[2], wr[3]), 0, 0, 0.8);
        }
      }
    }
    for (i = 0; i < stat.length; i++) { stat[i].base = stat[i].n; stat[i].fresh = true; }
  },

  deco: function (cx, cy) {
    var key = cx + ':' + cy;
    if (this.decoCache[key]) return this.decoCache[key];
    var r = World.rng(cx * 31 + 7, cy * 17 + 3);
    if (this.theme === 'forest') return (this.decoCache[key] = Forest.V.deco(cx, cy, { stains: [], props: [], wires: [] }, r));
    var wc0 = World.chunk(cx, cy), wc = wc0.kr || wc0, walls = wc.walls, pst = wc.post;
    var b = World.block, ox = cx * b, oy = cy * b;
    var free = function (x, y, pad) {
      for (var i = 0; i < walls.length; i++) {
        var w = walls[i];
        if (x > w.x - pad && x < w.x + w.w + pad && y > w.y - pad && y < w.y + w.h + pad) return false;
      }
      if (pst) {
        for (i = 0; i < pst.keep.length; i++) {
          var kq = pst.keep[i];
          if (U.dist2(x, y, kq.x, kq.y) < (kq.r + pad) * (kq.r + pad)) return false;
        }
        if (pst.ring && U.dist2(x, y, pst.x, pst.y) < 100 * 100) return false;
      }
      return !(cx === 0 && cy === 0 && x * x + y * y < 140 * 140);
    };
    var res = { stains: [], props: [] };
    var sea = this.theme === 'sea';
    var stainCols = sea ? ['#0f3550', '#134460', '#eafaff', '#0c2c46'] : ['#3a2a1c', '#4a3422', '#fff1d6', '#5a3c26'];
    var n = 3 + Math.floor(r() * 4), i;
    for (i = 0; i < n; i++) {
      var dark = r() < 0.7;
      var stn = {
        x: ox + r() * b, y: oy + r() * b, a: r() * 6.28, r: 30 + r() * 90,
        c: Models.color(dark ? stainCols[i % 2 ? 0 : 3] : stainCols[2]),
        alpha: dark ? 0.22 + r() * 0.16 : 0.2
      };
      if (!(sea && World.isleAt(stn.x, stn.y))) res.stains.push(stn);
    }
    var palettes = {
      tire: ['#ffffff'],
      barrel: ['#7a3b2a', '#2f5560', '#8a6a2f', '#4a4f58', '#6b2f2a'],
      barrelDown: ['#7a3b2a', '#2f5560', '#8a6a2f'],
      plate: ['#5d5752', '#6b4a2a', '#3d4a4f', '#7a5a3a'],
      pipe: ['#5d5752', '#6e4a30'],
      rock: ['#c08a5a', '#a8744a', '#d4a06c'],
      bush: ['#ffffff', '#efe4c8'],
      grass: ['#ffffff', '#f2e2b8'],
      yucca: ['#ffffff'],
      deadtree: ['#ffffff', '#d9d0c2'],
      sign: ['#ffffff']
    };
    var sizes = { tire: 12, barrel: 11, barrelDown: 11, plate: 15, pipe: 12, rock: 16,
      bush: 13, grass: 10, yucca: 17, deadtree: 21, sign: 13 };
    var kinds = ['tire', 'tire', 'barrel', 'barrelDown', 'plate', 'plate', 'pipe', 'rock', 'rock',
      'bush', 'bush', 'bush', 'grass', 'grass', 'grass', 'yucca', 'deadtree', 'sign'];
    var sink = {};
    if (sea) {
      palettes.rock = ['#6f7c84', '#58656e', '#8a969c'];
      palettes.plate = ['#8a6a45', '#6b4a2a', '#a07c52'];
      palettes.buoy = ['#d8452e', '#e8a82e', '#e6ded0'];
      palettes.drift = ['#9a7b55', '#7a6248', '#b39468'];
      palettes.palm = ['#ffffff', '#eef4d8', '#dff0c8'];
      palettes.fern = ['#ffffff', '#ffd0dc', '#fff0a8'];
      palettes.sand = ['#b9a88a', '#a39474', '#cdbf9e'];
      sizes.rock = 22; sizes.buoy = 12; sizes.drift = 13; sizes.palm = 21; sizes.fern = 13;
      palettes.star = ['#ff7a4a', '#ffb347', '#e8505b', '#c86bd6'];
      palettes.shell = ['#f3e6d0', '#f7c9b6', '#e9d8a6'];
      sizes.star = 10; sizes.shell = 8;
      kinds = ['barrelDown', 'plate', 'plate', 'drift', 'drift', 'drift', 'rock', 'rock', 'rock', 'buoy', 'buoy'];
      sink = { barrel: 0.45, barrelDown: 0.25, drift: 0.04, rock: 0.08 };
    }
    var landKinds = ['palm', 'fern', 'fern', 'fern', 'rock'];
    var m = sea ? 5 + Math.floor(r() * 6) : 8 + Math.floor(r() * 9);
    for (i = 0; i < m; i++) {
      var x = ox + r() * b, y = oy + r() * b;
      var k = kinds[Math.floor(r() * kinds.length)];
      if (!free(x, y, 24)) continue;
      var ashore = sea && World.isleAt(x, y);
      if (ashore) k = landKinds[Math.floor(r() * landKinds.length)];
      var pal = palettes[ashore && k === 'rock' ? 'sand' : k];
      var ps = sizes[k] * (0.8 + r() * 0.5);
      res.props.push({
        k: k, x: x, y: y, a: r() * 6.28, s: ps, dy: sink[k] && !ashore ? -sink[k] * ps : 0,
        c: Models.color(pal[Math.floor(r() * pal.length)])
      });
      if (!sea && k === 'tire' && r() < 0.4) {
        res.props.push({ k: 'tire', x: x + 2, y: y - 1, a: r() * 6.28, s: sizes.tire, c: Models.color('#ffffff'), up: 1 });
      }
    }
    if (sea) {
      var isl = wc.isles;
      for (i = 0; i < isl.length; i++) {
        var iq = isl[i], np = 2 + Math.floor(iq.r / 42);
        for (var pj = 0; pj < np; pj++) {
          var pa = r() * 6.28, pd = iq.r * (0.3 + r() * 0.55);
          var qx2 = iq.x + Math.cos(pa) * pd, qy2 = iq.y + Math.sin(pa) * pd;
          var pk = r() < 0.6 ? 'palm' : 'fern', pz = sizes[pk] * (0.85 + r() * 0.4), prot = r() * 6.28, pc = r();
          if (!free(qx2, qy2, 20)) continue;
          if (wc.camp && U.dist2(qx2, qy2, wc.camp.x, wc.camp.y) < 110 * 110) continue;
          res.props.push({ k: pk, x: qx2, y: qy2, a: prot, s: pz, c: Models.color(palettes[pk][Math.floor(pc * 3)]) });
        }
      }
    }
    if (pst) {
      var wh = Models.color('#ffffff');
      for (i = 0; i < pst.props.length; i++) {
        var pp = pst.props[i];
        res.props.push({ k: pp.k, x: pp.x, y: pp.y, a: pp.a, s: pp.s, c: wh });
      }
    }
    res.wires = [];
    if (!sea && r() < 0.35) {
      var la = r() * Math.PI, lx = ox + b * 0.2 + r() * b * 0.6, ly = oy + b * 0.2 + r() * b * 0.6;
      var prev = null;
      for (var pl = -2; pl <= 2; pl++) {
        var qx = lx + Math.cos(la) * pl * 170, qy = ly + Math.sin(la) * pl * 170;
        if (!free(qx, qy, 16)) { prev = null; continue; }
        res.props.push({ k: 'pole', x: qx, y: qy, a: la + Math.PI / 2, s: 11, c: Models.color('#ffffff') });
        if (prev) res.wires.push([prev[0], prev[1], qx, qy]);
        prev = [qx, qy];
      }
    }
    if (window.NewYear) NewYear.deco(this, res, cx, cy, ox, oy, b, free);
    if (World.arenas.length || World.tide) this.decoArena(res, ox, oy, b, palettes, sizes);
    this.decoCache[key] = res;
    return res;
  },
  decoArena: function (res, ox, oy, b, pal, sz) {
    var A = World.arenas, i, j;
    var keep = function (o) {
      if (World.arenaAt(o.x, o.y, 20)) return false;
      for (var k = 0; k < A.length; k++) if (A[k].rods && U.dist2(o.x, o.y, A[k].x, A[k].y) < (A[k].ring + 60) * (A[k].ring + 60)) return false;
      return true;
    };
    res.stains = res.stains.filter(keep);
    res.props = res.props.filter(keep);
    for (i = 0; i < A.length; i++) {
      var ap = (A[i].kr || A[i]).props;
      for (j = 0; j < ap.length; j++) {
        var q = ap[j];
        if (q.x < ox || q.x >= ox + b || q.y < oy || q.y >= oy + b) continue;
        var pp = pal[q.k === 'rock' ? 'sand' : q.k];
        res.props.push({ k: q.k, x: q.x, y: q.y, a: q.a, s: sz[q.k] * q.s, c: Models.color(pp[Math.floor(q.ci * pp.length)]) });
      }
    }
    var td = World.tide;
    if (!td) return;
    var FL = { barrel: 1, barrelDown: 1, plate: 1, drift: 1, buoy: 1 }, Rf = td.a.ring - 60, late = res.late = [];
    var stay = function (o) { return U.dist2(o.x, o.y, td.a.x, td.a.y) < Rf * Rf; };
    res.props = res.props.filter(function (o) { if (FL[o.k] && stay(o)) return true; late.push(o); return false; });
    if (this.tideN === 2) res.stains = res.stains.filter(stay);
  },
  syncTide: function () {
    var k = World.tideK(), i, j;
    if (!World.tide || k <= 0) return;
    for (i = 0; i < this.decoList.length; i++) {
      var L = this.decoList[i].late;
      for (j = 0; L && j < L.length; j++) {
        var d = L[j], pb = this.props[d.k], n = pb.put(d.x, (d.up ? d.s * 0.62 : (d.dy || 0)) - (1 - k) * d.s * 4.5, d.y, d.a, d.s, d.sq || d.s, d.sq || d.s);
        if (n >= 0) pb.tint(n, d.c, 1);
      }
    }
  },

  syncWalls: function (cx, cy) {
    var near = World.near, i, built = 0, seen = this.radius + 250;
    var frame = this.frameNo = (this.frameNo || 0) + 1;
    for (i = 0; i < near.length; i++) {
      var w = near[i];
      if (w.inst) continue;
      if (!w.mesh3) {
        if (built > 0) {
          var dx = Math.max(w.x - cx, 0, cx - w.x - w.w), dy = Math.max(w.y - cy, 0, cy - w.y - w.h);
          if (dx * dx + dy * dy > seen * seen) continue;
        }
        w.mesh3 = this.wallMesh(w);
        this.scene.add(w.mesh3);
        this.walls.push(w);
        built++;
      }
      w.frame3 = frame;
    }
    var F = World.falling;
    for (i = 0; i < F.length; i++) if (F[i].mesh3) F[i].frame3 = frame;
    for (i = this.walls.length - 1; i >= 0; i--) {
      var o = this.walls[i];
      if (o.frame3 === frame) continue;
      this.scene.remove(o.mesh3);
      o.mesh3.traverse(function (m) { if (m.geometry) m.geometry.dispose(); });
      o.mesh3 = null;
      this.walls.splice(i, 1);
    }
  },

  fadeWalls: function (dt) {
    var p = Game.player, tp = this.tanPitch || 1.48, m = 14;
    for (var i = 0; i < this.walls.length; i++) {
      var w = this.walls[i], g = w.mesh3;
      if (!g) continue;
      var u = g.userData, occ = u.occ, hide = false;
      for (var j = 0; j < occ.length && !hide; j++) {
        var b = occ[j], reach = (b.h - 12) / tp;
        hide = reach > 10 && p.x > b.x0 - m && p.x < b.x1 + m && p.y < b.y1 && p.y > b.y0 - reach;
      }
      if (hide) u.hold = 0.4;
      else if (u.hold > 0) u.hold -= dt;
      u.k += ((u.hold > 0 ? 1 : 0) - u.k) * Math.min(1, dt * 9);
      var lvl = u.k > 0.75 ? 3 : (u.k > 0.45 ? 2 : (u.k > 0.15 ? 1 : 0));
      if (lvl !== u.lvl) {
        u.lvl = lvl;
        u.main.material = lvl ? this.matWallFade[lvl - 1] : (this.matWall || this.matLit);
      }
    }
  },

  wallMesh: function (w) {
    var M = Models, B = M.fastBox;
    var C = function (rt, rb, h, n) {
      return M.tpl('C' + rt + ',' + rb + ',' + h + ',' + n, function () { return M.C(rt, rb, h, n); });
    };
    var r = World.rng(Math.floor(w.x), Math.floor(w.y));
    var long = Math.max(w.w, w.h), short = Math.min(w.w, w.h);
    var alongX = w.w >= w.h || !!M.postKinds[w.kind];
    var style = r();
    var NY = window.NewYear && NewYear.on ? NewYear : null;
    var occ = [];
    var mdl = M.fast(function (add) {
      var put = add;
      var container = function (cx, y0, len, dep, hgt, col, yaw) {
        var ny = NY && NY.paper(w), rust = ny ? (col = ny.paper) : M.RUST;
        var c = Math.cos(yaw), s = Math.sin(yaw);
        var at = function (dx) { return [cx + dx * c, -dx * s]; };
        put(B(len, hgt, dep), col, cx, y0 + hgt / 2, 0, 0, yaw);
        occ.push([cx - len / 2, cx + len / 2, y0 + hgt]);
        var shade = M.shade(col, 0.72);
        for (var x = -len / 2 + 7; x < len / 2 - 4; x += 9) {
          var q = at(x);
          put(B(2.4, hgt * 0.92, dep + 1.6), shade, q[0], y0 + hgt * 0.47, q[1], 0, yaw);
        }
        put(B(len + 1.2, 2.6, dep + 1.2), shade, cx, y0 + hgt, 0, 0, yaw);
        var roof = M.shade(col, 1.18);
        for (var rx = -len / 2 + 5; rx < len / 2 - 3; rx += 6) {
          var rr = at(rx);
          put(B(2.2, 1.2, dep - 3), roof, rr[0], y0 + hgt + 1.6, rr[1], 0, yaw);
        }
        for (var k = 0; k < 3; k++) {
          var rq = at((r() - 0.5) * len * 0.8);
          put(B(6 + r() * 10, hgt * (0.3 + r() * 0.4), dep + 2.2), rust, rq[0], y0 + hgt * 0.5, rq[1], 0, yaw);
          var tq = at((r() - 0.5) * len * 0.7);
          put(B(8 + r() * 14, 1.4, dep * (0.3 + r() * 0.4)), rust, tq[0], y0 + hgt + 2, tq[1] + (r() - 0.5) * dep * 0.3, 0, yaw + (r() - 0.5) * 0.4);
        }
        if (ny) NY.wrap(put, B, at, cx, y0, len, dep, hgt, yaw, ny);
      };
      var TI = function () { return M.tpl('ico', function () { return new THREE.IcosahedronGeometry(1, 0); }); };
      var TD = function () { return M.tpl('dod', function () { return new THREE.DodecahedronGeometry(1); }); };
      var T9 = function () { return M.tpl('T9', function () { return M.T(9, 3.6, 5, 10); }); };
      var HP = Math.PI / 2, wi, wx, wz, wh;
      if (M.postKinds[w.kind]) {
        M.post(w, put, r, occ);
      } else if (w.kind === 'rod') {
        var tipH = Bosses.K.stormer.tipH;
        put(B(40, 10, 40), '#6e6b64', 0, 5, 0);
        for (wi = 0; wi < 4; wi++) put(B(41, 3.2, 8), wi % 2 ? '#16161a' : '#e8c22a', 0, 7, -15 + wi * 10);
        put(B(28, 6, 28), '#7d7a72', 0, 13, 0);
        put(C(2.6, 4.2, tipH - 30, 6), '#9aa0a8', 0, 16 + (tipH - 30) / 2, 0);
        for (wi = 0; wi < 3; wi++) put(C(7.5, 7.5, 2.6, 10), '#e8e6df', 0, 22 + wi * 6, 0);
        put(C(1, 1, tipH - 40, 4), '#b8733a', 3.6, 16 + (tipH - 40) / 2, 3.6);
        put(M.T(6, 1.1, 4, 12), '#3a3d44', 0, tipH - 18, 0, HP);
        put(M.K(3.6, 14, 6), '#c9ced4', 0, tipH - 7, 0);
        put(M.S(4.5, 7, 5), '#9a84ff', 0, tipH, 0, 0, 0, 0, 1, 1, 1, 'glow');
        occ.push([-20, 20, 16]);
      } else if (w.kind === 'cliff' && w.look === 'basalt') {
        var bas = ['#3a3d42', '#2f3236', '#45494f', '#34373c'], HX = function () { return M.tpl('hex', function () { return M.C(1, 1, 1, 6); }); };
        var bH = 100 + r() * 70, cel = 34, nbx = Math.max(2, Math.round(long / cel)), nbz = Math.max(2, Math.round(short / cel));
        put(B(long, 10, short), '#2a2c30', 0, 5, 0);
        for (wi = 0; wi < nbx; wi++) {
          for (var bj = 0; bj < nbz; bj++) {
            wx = -long / 2 + long / nbx * (wi + 0.5) + (r() - 0.5) * 8;
            wz = -short / 2 + short / nbz * (bj + 0.5) + (r() - 0.5) * 8;
            var be = 1 - Math.max(Math.abs(wx) / (long / 2), Math.abs(wz) / (short / 2));
            var bhr = cel * (0.5 + r() * 0.12), byw = r() * 1.05;
            wh = bH * (0.45 + 0.55 * Math.min(1, be * 2.2)) * (0.8 + r() * 0.3);
            put(HX(), bas[Math.floor(r() * 4)], wx, wh / 2, wz, 0, byw, 0, bhr, wh, bhr);
            put(HX(), '#5d6168', wx, wh + 1, wz, 0, byw, 0, bhr * 0.9, 2, bhr * 0.9);
          }
        }
        occ.push([-long / 2, long / 2, bH * 0.85]);
        put(TD(), bas[0], (r() - 0.5) * long * 0.6, 4, (r() < 0.5 ? -1 : 1) * short * 0.48, r(), r(), r(), 12 + r() * 6, 7, 12 + r() * 6);
      } else if (w.kind === 'cliff') {
        var gr = ['#6f7b80', '#5a666c', '#87939a', '#4d585e', '#7a858a', '#646e73'], gg = ['#4f9a4a', '#3d8240', '#6bb45a'];
        var gH = w.look === 'atoll' || w.look === 'grid' ? 65 + r() * 45 : 90 + r() * 80, gy = -4, gl = Math.floor(r() * 6);
        put(B(long * 1.04, 8, short * 1.04), '#3f474c', 0, 0, 0, 0, (r() - 0.5) * 0.3, 0);
        while (gy < gH) {
          var glh = 12 + r() * 18, gk = 1 - Math.max(0, gy / gH) * 0.45;
          put(B(long * gk * (0.88 + r() * 0.16), glh, short * gk * (0.86 + r() * 0.16)), gr[gl++ % 6],
            (r() - 0.5) * 10, gy + glh / 2, (r() - 0.5) * 10, 0, (r() - 0.5) * 0.6, 0);
          gy += glh;
        }
        occ.push([-long / 2, long / 2, gy]);
        if (r() < 0.5) put(TI(), gg[Math.floor(r() * 3)], (r() - 0.5) * long * 0.3, gy + 2, (r() - 0.5) * short * 0.3, r(), r() * 3, 0, 12 + r() * 8, 5, 12 + r() * 8);
        for (wi = 0; wi < 2; wi++) {
          put(TD(), gr[Math.floor(r() * 6)], (r() - 0.5) * long * 0.8, 4, (wi ? -1 : 1) * short * 0.48, r(), r(), r(), 11 + r() * 7, 7 + r() * 4, 11 + r() * 7);
        }
      } else if (w.kind === 'gate') {
        var gc = ['#5a4a38', '#8a7a64', '#b39a78', '#7a6a52'];
        put(TD(), gc[1], 0, long * 0.3, 0, r(), r(), r(), long * 0.5, long * 0.42, short * 0.5);
        for (wi = 0; wi < 4; wi++) {
          var ga2 = wi / 4 * 6.28 + r();
          put(TD(), gc[Math.floor(r() * 4)], Math.cos(ga2) * long * 0.32, long * (0.12 + r() * 0.12), Math.sin(ga2) * short * 0.32,
            r(), r(), r(), long * (0.2 + r() * 0.1), long * (0.16 + r() * 0.08), long * (0.2 + r() * 0.1));
        }
        put(TD(), gc[2], (r() - 0.5) * long * 0.2, long * 0.62, (r() - 0.5) * short * 0.2, r(), r(), r(), long * 0.26, long * 0.2, short * 0.26);
        occ.push([-long / 2, long / 2, long * 0.7]);
      } else if (w.kind === 'cont') {
        var ccols = ['#7a3424', '#2f5560', '#6b6a3a', '#8a6a2f', '#4a4f58', '#5a2f3a'], ch2 = 44 + r() * 8;
        container(0, 0, long, short, ch2, ccols[Math.floor(r() * ccols.length)], 0);
        if (w.two) {
          container((r() - 0.5) * long * 0.1, ch2 + 1, long * 0.86, short * 0.95, ch2 * 0.95,
            ccols[Math.floor(r() * ccols.length)], (r() - 0.5) * 0.08);
        }
      } else if (w.kind === 'box') {
        var bcols = ['#7a3424', '#2f5560', '#6b6a3a', '#8a6a2f', '#4a4f58', '#5a2f3a'];
        var bh = 44 + r() * 10, sunk = 9 + r() * 7;
        container(0, -sunk, long, short, bh, bcols[Math.floor(r() * bcols.length)], 0);
        if (r() < 0.4) {
          container((r() - 0.5) * long * 0.12, bh - sunk + 1, long * 0.8, short * 0.95, bh * 0.95,
            bcols[Math.floor(r() * bcols.length)], (r() - 0.5) * 0.1);
        }
        for (wi = -1; wi <= 1; wi += 2) {
          put(C(6, 6, 18, 8), wi < 0 ? '#2f5560' : '#8a6a2f', wi * long * 0.3, 1, short / 2 + 5, 0, 0, HP);
          put(C(6, 6, 18, 8), '#7a3b2a', -wi * long * 0.22, 1, -short / 2 - 5, 0, 0, HP);
        }
      } else if (w.kind === 'heap') {
        var woods = ['#8a6a45', '#6b4f33', '#a07c52', '#7a5c3a'], irons = ['#5d5752', '#7a3b2a', '#3d4a4f', '#8a6a2f', '#4a3e34'];
        var ha = long / 2 - 9, hb = short / 2 - 9, nbar = Math.max(6, Math.round((long + short) / 26));
        for (wi = 0; wi < nbar; wi++) {
          var an = wi / nbar * 6.283 + r() * 0.2;
          put(C(6, 6, 18, 8), wi % 3 ? '#2f5560' : '#7a3b2a', Math.cos(an) * ha, 0.5 + r() * 2, Math.sin(an) * hb, 0, -an + HP + (r() - 0.5) * 0.5, HP);
        }
        var npl = Math.max(5, Math.round(long * short / 1500));
        for (wi = 0; wi < npl; wi++) {
          put(B(26 + r() * 30, 2.4, 9 + r() * 8), woods[Math.floor(r() * 4)], (r() - 0.5) * (long - 40), 5.5 + r() * 2.5, (r() - 0.5) * (short - 30), 0, r() * 3.14, 0);
        }
        var nj = Math.min(22, Math.max(7, Math.floor(long * short / 900)));
        for (wi = 0; wi < nj; wi++) {
          wx = (r() - 0.5) * (long - 34); wz = (r() - 0.5) * (short - 30);
          var eg = 1 - Math.max(Math.abs(wx) / (long / 2), Math.abs(wz) / (short / 2));
          wh = 8 + r() * 26 * (0.35 + eg);
          var kd = r();
          if (kd < 0.4) put(B(12 + r() * 12, wh, 10 + r() * 10), woods[Math.floor(r() * 4)], wx, 7 + wh / 2, wz, (r() - 0.5) * 0.25, r() * 3, (r() - 0.5) * 0.25);
          else if (kd < 0.6) put(T9(), '#1f1c1a', wx, 9 + r() * 14, wz, HP + (r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6);
          else if (kd < 0.8) put(TD(), r() < 0.5 ? '#2f6f8a' : '#4d7a52', wx, 8 + wh * 0.35, wz, r(), r() * 3, 0, 12 + r() * 8, wh * 0.45, 10 + r() * 7);
          else put(B(14 + r() * 16, 1.6, 10 + r() * 10), irons[Math.floor(r() * 5)], wx, 8 + wh * 0.6, wz, (r() - 0.5) * 0.8, r() * 3, (r() - 0.5) * 0.6);
        }
        occ.push([-long / 2 + 8, long / 2 - 8, 30]);
        if (r() < 0.6) {
          var hmx = (r() - 0.5) * long * 0.4, hmh = 70 + r() * 40;
          put(M.C(1.3, 2, hmh, 6), '#6b5a48', hmx, hmh / 2, 0);
          put(B(14, 9, 0.6), r() < 0.5 ? '#c8402c' : '#e6ded0', hmx + 7.5, hmh - 8, 0, 0, 0, 0.12);
          if (NY) NY.mast(put, hmx, hmh, long, short, 2);
        }
      } else if (w.kind === 'rock') {
        var stone = ['#6f7b80', '#5a666c', '#87939a', '#4d585e', '#7a858a'], green = ['#4f9a4a', '#3d8240', '#6bb45a'];
        var pil = Math.max(1, Math.round(long / 62)), pw2 = long / pil;
        for (wi = 0; wi < pil; wi++) {
          wx = -long / 2 + pw2 * (wi + 0.5);
          var H2 = 34 + r() * 62, yy = -4, li2 = Math.floor(r() * 5);
          put(B(pw2 * 1.02, 6, short * 1.02), '#3f4a50', wx, 1, 0, 0, (r() - 0.5) * 0.2, 0);
          while (yy < H2) {
            var lh2 = 10 + r() * 14, kk = 1 - Math.max(0, yy / H2) * 0.42;
            put(B(pw2 * kk * (0.9 + r() * 0.14), lh2, short * kk * (0.88 + r() * 0.14)), stone[li2++ % 5],
              wx + (r() - 0.5) * 7, yy + lh2 / 2, (r() - 0.5) * 7, 0, (r() - 0.5) * 0.5, 0);
            yy += lh2;
          }
          occ.push([wx - pw2 / 2, wx + pw2 / 2, yy]);
          var ng = 2 + Math.floor(r() * 3);
          for (var gi = 0; gi < ng; gi++) {
            put(TI(), green[Math.floor(r() * 3)], wx + (r() - 0.5) * pw2 * 0.45, yy + 2, (r() - 0.5) * short * 0.4,
              r(), r() * 3, 0, 9 + r() * 7, 5 + r() * 4, 9 + r() * 7);
          }
          put(TD(), stone[li2 % 5], wx + (r() - 0.5) * pw2 * 0.7, 2, (r() < 0.5 ? -1 : 1) * short * 0.5, r(), r(), r(), 8 + r() * 5, 5, 8 + r() * 5);
        }
      } else if (w.kind === 'wreck') {
        var hl = long * 0.74, hwd = short * 0.42, hc = -long * 0.1;
        put(B(hl, 16, hwd * 2), '#4a3a30', hc, 3, 0);
        var RR = hwd / 0.866, bwl = long * 0.24;
        put(M.C(RR, RR, 16, 3), '#4a3a30', hc + hl / 2 + bwl / 3, 3, 0, 0, HP, 0, 1, 1, bwl / (1.5 * RR));
        put(B(hl + 2, 2.4, hwd * 2 + 3), '#3a5a44', hc, 1.2, 0);
        put(B(hl - 6, 1.6, hwd * 2 - 6), '#7a6248', hc, 11.6, 0);
        for (wi = 0; wi < 5; wi++) {
          put(B(3 + r() * 5, 1.8, hwd * (0.5 + r())), '#2a211c', hc + (r() - 0.5) * (hl - 20), 11.8, (r() - 0.5) * hwd, 0, r() * 0.6, 0);
        }
        var cab = -long * 0.28;
        put(B(long * 0.2, 17, hwd * 1.3), '#b8b0a0', cab, 20, 0, 0.06, 0.1, 0.05);
        put(B(long * 0.21, 4, hwd * 1.34), '#1f2a30', cab, 23, 0, 0.06, 0.1, 0.05);
        put(B(long * 0.23, 2, hwd * 1.5), '#8a4a2a', cab, 29.4, 0, 0.06, 0.1, 0.05);
        var mh2 = 46 + r() * 16, mxx = long * 0.1;
        put(M.C(1.3, 1.9, mh2, 6), '#6b5a48', mxx + mh2 * 0.14, 11 + mh2 * 0.46, 0, 0, 0, -0.3);
        put(B(1.2, 16, 22), '#d8ccb0', mxx + mh2 * 0.22, 11 + mh2 * 0.6, 7, 0.2, 0, -0.3);
        put(T9(), '#e8672e', hc + hl * 0.3, 8, hwd + 2.5);
        occ.push([-long / 2, long / 2, 14]);
      } else if (w.kind === 'ruin') {
        var olds = ['#b9b3a2', '#a39c8a', '#cfc8b4', '#8f8878'], nb2 = Math.max(2, Math.round(long / 20)), bw2 = long / nb2;
        for (wi = 0; wi < nb2; wi++) {
          wx = -long / 2 + bw2 * (wi + 0.5);
          wh = (wi === 0 || wi === nb2 - 1) ? 26 + r() * 14 : (r() < 0.2 ? 4 : 9 + r() * 15);
          put(B(bw2 * 0.96, wh, short * (0.8 + r() * 0.2)), olds[Math.floor(r() * 4)], wx, wh / 2, (r() - 0.5) * 3, 0, (r() - 0.5) * 0.12, 0);
          if (r() < 0.6) put(B(bw2 * 0.8, 1.6, short * 0.7), '#6f9a5a', wx, wh + 0.8, 0, 0, r(), 0);
          if (r() < 0.3) put(TD(), olds[Math.floor(r() * 4)], wx + (r() - 0.5) * 8, 3, (r() < 0.5 ? -1 : 1) * (short / 2 + 6), r(), r(), 0, 5, 3.5, 5);
        }
        occ.push([-long / 2, long / 2, 20]);
      } else if (style < 0.28) {
        var cols = ['#7a3424', '#2f5560', '#6b6a3a', '#8a6a2f', '#4a4f58', '#5a2f3a'];
        var hgt = 46 + r() * 10;
        container(0, 0, long, short, hgt, cols[Math.floor(r() * cols.length)], 0);
        if (r() < 0.5) {
          container((r() - 0.5) * long * 0.12, hgt + 1, long * 0.82, short * 0.95, hgt * 0.95,
            cols[Math.floor(r() * cols.length)], (r() - 0.5) * 0.1);
        } else if (r() < 0.6) {
          put(M.tpl('T9', function () { return M.T(9, 3.6, 5, 10); }), '#1f1c1a', (r() - 0.5) * long * 0.5, hgt + 3.6, 0, Math.PI / 2);
        }
      } else if (style < 0.5) {
        var carCols = ['#6b2f2a', '#2f5560', '#8a6a2f', '#4a4f58', '#3f5a3a', '#7a5a3a'];
        var rows = Math.max(1, Math.round(short / 40));
        var per = Math.max(1, Math.round(long / 62));
        var cl = long / per, cw = short / rows;
        occ.push([-long / 2, long / 2, 49]);
        for (var layer = 0; layer < 4; layer++) {
          var y0 = layer * 17;
          for (var a = 0; a < per; a++) {
            for (var b = 0; b < rows; b++) {
              if (layer >= 2 && r() < layer * 0.25) continue;
              var cc = carCols[Math.floor(r() * carCols.length)];
              var x0 = -long / 2 + cl * (a + 0.5) + (r() - 0.5) * 6;
              var z0 = -short / 2 + cw * (b + 0.5);
              var yaw = (r() - 0.5) * 0.12;
              put(B(cl - 4, 9, cw - 4), cc, x0, y0 + 4.5, z0, 0, yaw, (r() - 0.5) * 0.05);
              put(B(cl * 0.5, 6, cw * 0.8), cc, x0 - cl * 0.05, y0 + 12, z0, 0, yaw, 0);
              put(B(cl * 0.52, 2.4, cw * 0.82), '#1a1a1c', x0 - cl * 0.05, y0 + 12.5, z0, 0, yaw, 0);
            }
          }
        }
      } else if (style < 0.72) {
        var junk = ['#5d5752', '#6b4a2a', '#3d4a4f', '#7a3b2a', '#4a3e34', '#8a6a2f'];
        var cnt = Math.min(34, Math.max(8, Math.floor(long * short / 700)));
        put(B(long, 6, short), '#5a4636', 0, 3, 0);
        occ.push([-long / 2, long / 2, 38]);
        for (var j = 0; j < cnt; j++) {
          var jx = (r() - 0.5) * (long - 14), jz = (r() - 0.5) * (short - 10);
          var edge = 1 - Math.max(Math.abs(jx) / (long / 2), Math.abs(jz) / (short / 2));
          var jh = 10 + r() * 34 * (0.4 + edge);
          var jc = junk[Math.floor(r() * junk.length)];
          var kind = r();
          if (kind < 0.55) put(B(10 + r() * 22, jh, 6 + r() * 16), jc, jx, jh / 2 + 4, jz, (r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4);
          else if (kind < 0.8) put(C(5.5, 5.5, 15, 8), jc, jx, 10 + r() * 12, jz, r() * 1.5, 0, r() * 1.5);
          else put(C(2.5, 2.5, 30, 6), '#5d5752', jx, 14 + r() * 14, jz, 0.4 + r(), r() * 3, 1.2);
        }
        if (r() < 0.55) {
          var mx = (r() - 0.5) * long * 0.4, mh = 90 + r() * 50;
          put(M.C(1.4, 2.2, mh, 6), '#5d5752', mx, mh / 2, 0);
          put(B(26, 2, 2), '#5d5752', mx, mh - 6, 0);
          put(B(12, 8, 0.6), '#a8402c', mx + 8, mh - 14, 0, 0, 0, 0.1);
          if (NY) NY.mast(put, mx, mh, long, short, 1);
        }
      } else {
        var bands = ['#c98e5c', '#b77a4c', '#d9a46e', '#a86c42', '#c48452'];
        var pillars = Math.max(1, Math.round(long / 70));
        var pw = long / pillars;
        for (var pi = 0; pi < pillars; pi++) {
          var px = -long / 2 + pw * (pi + 0.5);
          var H = 60 + r() * 100, y = 0, li = Math.floor(r() * 5);
          while (y < H) {
            var lh = 10 + r() * 16;
            var k2 = 1 - (y / H) * 0.3;
            put(B(pw * k2 * (0.92 + r() * 0.14), lh, short * k2 * (0.9 + r() * 0.15)), bands[li++ % bands.length],
              px + (r() - 0.5) * 6, y + lh / 2, (r() - 0.5) * 6, 0, (r() - 0.5) * 0.3, 0);
            y += lh;
          }
          put(B(pw * 0.78, 4, short * 0.78), '#e2b07a', px, y + 2, 0, 0, r());
          occ.push([px - pw / 2, px + pw / 2, y + 4]);
          put(new THREE.DodecahedronGeometry(9 + r() * 6), bands[li % bands.length],
            px + (r() - 0.5) * pw * 0.6, 5, (r() < 0.5 ? -1 : 1) * short * 0.45, r(), r(), r(), 1, 0.7, 1);
        }
      }
      if (NY) NY.drifts(put, long, short, w);
    });
    var g = new THREE.Group();
    var main = new THREE.Mesh(mdl.geo, this.matWall || this.matLit);
    main.castShadow = main.receiveShadow = true;
    g.add(main);
    if (!mdl.geo.boundingBox) mdl.geo.computeBoundingBox();
    var cxw = w.x + w.w / 2, cyw = w.y + w.h / 2, boxes = [];
    for (var oi = 0; oi < occ.length; oi++) {
      var o = occ[oi];
      boxes.push(alongX
        ? { x0: cxw + o[0], x1: cxw + o[1], y0: w.y, y1: w.y + w.h, h: o[2] }
        : { x0: w.x, x1: w.x + w.w, y0: cyw - o[1], y1: cyw - o[0], h: o[2] });
    }
    g.userData = { main: main, h: mdl.geo.boundingBox.max.y, occ: boxes, k: 0, lvl: 0, hold: 0 };
    if (mdl.glow) g.add(new THREE.Mesh(mdl.glow, this.matGlow));
    g.position.set(w.x + w.w / 2, 0, w.y + w.h / 2);
    if (!alongX) g.rotation.y = Math.PI / 2;
    return g;
  },

  syncArena: function () {
    var A = World.arenas, F = World.falling, KA = World.K.arena, t = Game.time, i, j, m;
    var dust = this.colDust || (this.colDust = Models.color('#c9b08a'));
    for (i = 0; i < A.length; i++) {
      var a = A[i];
      if (a.st !== 1) continue;
      for (j = 0; j < a.gate.length; j++) {
        var g = a.gate[j];
        if (!(m = g.mesh3)) continue;
        var u = Math.min(1, g.up), ku = 1 - (1 - u) * (1 - u);
        m.position.y = -(m.userData.h + 4) * (1 - ku);
        if (u >= 1) continue;
        m.position.x = g.x + g.w / 2 + Math.sin(t * 47 + j) * 2.5;
        for (var d = 0; d < 3; d++) {
          var dp = (t * 2.2 + d / 3 + j * 0.3) % 1, da = d * 2.1 + j;
          var dk = this.motes.put(g.x + g.w / 2 + Math.cos(da) * g.w * 0.5, 6 + dp * 50, g.y + g.h / 2 + Math.sin(da) * g.h * 0.5, dp * 3, 9 + dp * 10, 9 + dp * 10, 9 + dp * 10);
          this.motes.tint(dk, dust, 0.9 * (1 - dp));
        }
      }
    }
    for (i = 0; i < F.length; i++) {
      var w = F[i];
      if (!(m = w.mesh3)) continue;
      var f = Math.min(1, w.fall / KA.fall);
      m.position.y = -(m.userData.h + 6) * f * f;
      m.position.x = w.x + w.w / 2 + Math.sin(t * 53 + i) * 3 * (1 - f);
      this.wallDust(w, i, w.wet ? this.krCols().foam : dust, 1 - f);
    }
  },
  wallDust: function (w, i, col, al) {
    for (var e = 0; e < 2; e++) {
      var fp = (Game.time * 1.8 + e / 2 + i * 0.37) % 1, fa = e * 3.1 + i;
      var fk = this.motes.put(w.x + w.w / 2 + Math.cos(fa) * w.w * 0.45, 8 + fp * 60, w.y + w.h / 2 + Math.sin(fa) * w.h * 0.45, fp * 3, 10 + fp * 14, 10 + fp * 14, 10 + fp * 14);
      this.motes.tint(fk, col, al * (1 - fp));
    }
  },

  isleRise: function (s, k) {
    var m = s.mesh3, foam = this.krCols().foam, t = Game.time, i, q, a;
    m.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k));
    m.position.y = -0.3 * (1 - k);
    if (k >= 1) return;
    for (i = 0; i < s.length; i++) {
      q = s[i];
      var x = s[0].x + (q.x - s[0].x) * k, y = s[0].y + (q.y - s[0].y) * k, R = q.r * k + 30;
      a = this.rings.put(x, 1.2, y, 0, R, 1, R);
      this.rings.disc(a, foam, Math.min(0.5, 14 / R), 0, 0, 0.5 * (1 - k * k));
      for (var j = 0; j < 8; j++) {
        var an = j * 0.785 + i + Math.sin(t * 3 + j) * 0.2, up = (t * 1.6 + j * 0.37) % 1;
        a = this.motes.put(x + Math.cos(an) * R, 3 + up * 26, y + Math.sin(an) * R, up * 3, 5, 5, 5);
        this.motes.tint(a, foam, 1.2 * (1 - up));
      }
    }
  },
  syncRise: function () {
    var L = World.rising, foam = this.krCols().foam, i;
    for (i = L.length - 1; i >= 0; i--) {
      var w = L[i], m = w.mesh3, k = World.sinkK(w.kt, true);
      if (m) m.position.y = -(m.userData.h + 6) * (1 - k);
      if (k >= 1) { delete w.kt; L.splice(i, 1); continue; }
      this.wallDust(w, i, foam, 1 - k);
    }
  },

  syncIsles: function () {
    var sets = World.isleSets, frame = this.frameNo || 0, i;
    for (i = 0; i < sets.length; i++) {
      var s = sets[i];
      if (!s.mesh3) {
        s.mesh3 = new THREE.Mesh(Models.isle(s).geo, this.matLit);
        s.mesh3.position.set(s[0].x, 0, s[0].y);
        s.mesh3.receiveShadow = true;
        this.scene.add(s.mesh3);
        this.isleList.push(s);
      }
      s.frame3 = frame;
      if (s[0].kt !== undefined) this.isleRise(s, World.riseK(s[0]));
    }
    var SK = World.sunk;
    for (i = SK.length - 1; i >= 0; i--) {
      var sk = World.sinkK(SK[i].t0);
      if (sk <= 0.01 || !SK[i].s.mesh3) { SK.splice(i, 1); continue; }
      SK[i].s.frame3 = frame;
      this.isleRise(SK[i].s, sk);
    }
    for (i = this.isleList.length - 1; i >= 0; i--) {
      var o = this.isleList[i];
      if (o.frame3 === frame) continue;
      if (o.mesh3) { this.scene.remove(o.mesh3); o.mesh3.geometry.dispose(); }
      o.mesh3 = null;
      this.isleList.splice(i, 1);
    }
    var camps = World.camps, red = this.campCol || (this.campCol = Models.color('#c8402c'));
    var gold = this.goldCol || (this.goldCol = Models.color('#ffd27d'));
    for (i = 0; i < camps.length; i++) {
      var c = camps[i];
      if (c.st >= 3) continue;
      var T = c.tier || 0, cs = 15 + T * 3, cc = World.campCard(c) ? gold : red;
      var a = this.lines.line(c.x - cs, c.y - cs, c.x + cs, c.y + cs, 6 + T, 0.46);
      this.lines.strip(a, cc, 42, 0, 0, 0.85);
      a = this.lines.line(c.x - cs, c.y + cs, c.x + cs, c.y - cs, 6 + T, 0.46);
      this.lines.strip(a, cc, 42, 0, 0, 0.85);
    }
    var L = World.lights, now = performance.now() / 1000, dk = this.lit || 0;
    var fireR = this.mastCol || (this.mastCol = Models.color('#ff3a24'));
    var ember = this.emberCol || (this.emberCol = Models.color('#ff7a2a'));
    var coal = this.coalCol || (this.coalCol = Models.color('#c8301a'));
    for (i = 0; i < L.length; i++) {
      var l = L[i], k;
      if (l.k === 'mast') {
        var on = (now + l.ph) % 1.6 < 0.5;
        k = this.postLights.put(l.x, l.h, l.y, 0, 2.4, 2.4, 2.4);
        this.postLights.tint(k, fireR, on ? 1.5 : 0.25);
        if (on) this.halo(l.x, l.h, l.y, 26 + dk * 22, fireR, 0.45 + dk * 0.5);
      } else {
        var fl = 0.75 + 0.25 * Math.sin(now * 7 + l.ph * 5) * Math.sin(now * 2.3 + l.ph);
        k = this.glows.put(l.x, 1.1, l.y, 0, 26, 1, 26);
        this.glows.disc(k, ember, 0, 1.6, 1, (0.06 + dk * 0.42) * fl);
        for (var e = 0; e < 3; e++) {
          var ea = l.ph + e * 2.1;
          k = this.postLights.put(l.x + Math.cos(ea) * 2.6, 1.2, l.y + Math.sin(ea) * 2.6, ea, 1.5, 0.8, 1.2);
          this.postLights.tint(k, e ? ember : coal, fl * (0.55 + dk * 0.6));
        }
        if (dk > 0.3) this.halo(l.x, 4, l.y, 20, ember, (dk - 0.3) * 0.6 * fl);
      }
    }
  },

  seaChestSet: function () {
    var sc = Models.seaChest();
    this.seaChests = new View3D.Batch(sc.geo, this.matLit, 4, true);
    this.seaChests.mesh.castShadow = true;
    var g = new View3D.Batch(sc.glow, this.matGlow, 4, false, this.seaChests);
    this.batches.push(this.seaChests, g);
    this.scene.add(this.seaChests.mesh);
    this.scene.add(g.mesh);
    return this.seaChests;
  },

  syncCrates: function () {
    var list = World.crates, white = Models.color('#ffffff');
    var fo = this.theme === 'forest' && window.Forest && Forest.V.crate ? Forest.V : null;
    var sea = World.sea, t = Game.time || 0;
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      var spin = ((c.x * 13 + c.y * 7) % 100) / 100 * 0.6;
      var wet = sea && !World.land(c.x, c.y);
      var bob = wet ? Math.sin(t * 2 + c.x * 0.05) * 1.3 - 1 : 0;
      if (c.ex) {
        var xbb = wet ? this.xmines : (fo ? fo.barrel : this.xbarrels);
        var bk = xbb.put(c.x, bob, c.y, spin * 5, 19, 19, 19);
        xbb.tint(bk, white, c.hit > 0 ? 5 : 1);
        var bsd = this.shadows.put(c.x + 3, 0.6, c.y + 4, 0, c.r * 1.3, 1, c.r * 1.3);
        this.shadows.disc(bsd, null, 0, 1.2, 1, 0.45);
        continue;
      }
      if (c.chest) {
        var gold = c.sea ? this.markCol('#7dffd0') : (c.fb === 2 ? this.markCol('#5ff0e0') : (this.goldCol || (this.goldCol = Models.color('#ffd27d'))));
        var chb = c.sea ? this.seaChests || this.seaChestSet() : this.chests;
        var cz = c.mb > 1 ? 18 : 13, ck = chb.put(c.x, c.sea ? bob : 0, c.y, 0.5, cz, cz, cz);
        chb.tint(ck, white, c.hit > 0 ? 5 : 1);
        this.halo(c.x, 30, c.y, 50, gold, 0.5 + 0.3 * Math.sin(t * 4));
        var cg = this.glows.put(c.x, 1, c.y, 0, 70, 1, 70);
        this.glows.disc(cg, gold, 0, 1.4, 1, 0.5);
        var csd = this.shadows.put(c.x + 4, 0.6, c.y + 4, 0, c.r * 1.7, 1, c.r * 1.7);
        this.shadows.disc(csd, null, 0, 1.2, 1, 0.45);
        continue;
      }
      var cb = wet ? this.cratesSea : (fo ? fo.crate : this.crates);
      var k = cb.put(c.x, bob, c.y, spin, c.r, c.r, c.r);
      if (k < 0) break;
      cb.tint(k, white, c.hit > 0 ? 5 : 1);
      if (c.loot === 'heal') {
        var hy = c.r * 2.7 + 6 + Math.sin(Game.time * 3 + c.x * 0.1) * 2;
        this.heals.put(c.x, hy, c.y, Game.time * 1.5, 5, 5, 5);
        this.halo(c.x, hy, c.y, 24, Models.color(CFG.col.heal), 0.6);
      }
      var s = this.shadows.put(c.x + 4, 0.6, c.y + 4, 0, c.r * 1.6, 1, c.r * 1.6);
      this.shadows.disc(s, null, 0, 1.2, 1, 0.45);
    }
  },

  syncEnemies: function () {
    var list = Game.enemies, t = Game.time;
    var white = Models.color('#ffffff'), elite = Models.color('#c48cff'), purple = Models.color('#a24bd6');
    var boats = this.theme === 'sea' ? this.foeSets.boat : null, lands = this.theme === 'forest' && this.foeSets.forest || this.foeSets[''];
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if ((e.boss && e.bd) || e.def.decoy || e.def.kt || e.def.kon || e.def.tpg || e.def.hyl || e.def.mb) continue;
      var afloat = !!boats && (e.wet || !!e.def.sea);
      if (e.sub) { this.syncSub(e); continue; }
      if (e.hid) { Forest.V.ghost(this, e, t); continue; }
      var b = (afloat ? boats : lands)[e.boss ? 'brute' : e.type] || lands.grunt;
      var hov = this.theme === 'forest' ? Forest.V.hovOf(this, e, t) : null; if (hov) b = hov;
      var ball = afloat && e.def.roller;
      if (afloat && (e.type === 'swarm' || e.def.roller)) afloat = false;
      var r = e.boss ? e.r * 0.8 : e.r;
      var ph = t * (e.def.heavy ? 7 : 11) + e.phase;
      var hover = e.type === 'swarm' ? r * 0.5 + Math.sin(ph * 0.7) * r * 0.15 + (e.toss > 0 ? e.lift : 0) : (e.air ? Forest.V.alt(e, t) : (e.hop ? e.lift : 0));
      var nest = (e.type === 'nest' && !afloat) || e.type === 'pylon' || e.type === 'comb' || e.type === 'dummy' || !!e.def.hshell;
      var gait = this.theme === 'forest' ? Forest.V.gait(e, t) : null;
      if (hov) hover += Forest.V.hovY;
      var hop = afloat ? Math.sin(t * 2.3 + e.phase) * r * 0.05 : (gait ? gait.y * r : (nest ? 0 : Math.abs(Math.sin(ph)) * r * 0.1));
      var swell = (nest || e.type === 'nest') && e.shootCd < 0.7 ? Math.min(1, 1 - e.shootCd / 0.7) : 0;
      if (e.def.larva && e.aim > 0) swell = 1 - e.aim / Bosses.K.hive.fuse;
      var blink = false;
      if (e.fuse > 0) { swell = 1 - e.fuse / Enemies.K.beetle.fuse; blink = Math.sin(t * 40) > 0; }
      if (e.cast === 1) blink = Math.sin(t * 30) > 0;
      if (swell > 0) {
        r *= 1 + swell * 0.22 + Math.sin(t * 30) * 0.03 * swell;
        var sg = this.glows.put(e.x, 1, e.y, 0, r * 2.4, 1, r * 2.4);
        this.glows.disc(sg, Models.color(e.def.trim), 0, 1.4, 1, 0.6 * swell);
      }
      var sink = e.def.sea && e.cast ? this.sinkK(e) : 0;
      var bma = t - (e.drAt || -9), bmx = 0, bmy = 0;
      if (bma >= 0 && bma < 0.16) { var bmk = r * 0.5 * Math.sin(bma / 0.16 * Math.PI); bmx = Math.cos(e.drA) * bmk; bmy = Math.sin(e.drA) * bmk; }
      var k;
      if (e.def.roller) {
        var jx = e.roll === 1 ? Math.sin(t * 70) * 2.5 : 0;
        k = b.putR(e.x + jx + bmx, ball ? r * (0.58 + Math.sin(t * 2.3 + e.phase) * 0.04) : r * 0.75, e.y + bmy, 0, -e.ang, -e.spin, r);
      } else {
        k = b.putR(e.x + bmx, hover + hop - sink * r * 1.4, e.y + bmy, afloat ? Math.sin(t * 1.7 + e.phase) * 0.06 : (gait ? gait.rx : Math.sin(ph) * 0.07), nest ? e.phase : -e.ang,
          (afloat ? Math.cos(t * 1.4 + e.phase) * 0.05 : (gait ? gait.rz : (nest ? 0 : Math.cos(ph * 2) * 0.03))) + (e.def.fo > 7 ? Forest.V.tilt(e) : 0), r);
      }
      if (k < 0) continue;
      var ica = e.frz > 0 ? 0 : t - (e.chillAt || -9), bra = t - (e.burnAt || -9);
      if (e.flash > 0 || blink || (swell > 0 && e.def.larva && Math.sin(t * 40) > 0)) b.tint(k, white, 6);
      else if ((e.frz > 0 && !(e.skT > Game.time)) || (ica >= 0 && ica < 1.2)) b.tint(k, this.markCol('#8fe4ff'), e.frz > 0 ? 1.5 : 1.5 - ica * 0.35);
      else if (bra >= 0 && bra < 0.6) {
        var bc = this._bc || (this._bc = new THREE.Color()), bw = 0.5 + 0.5 * Math.sin(t * 13 + e.phase), bk = 1 - bra / 0.6;
        bc.setRGB(1.5, 0.6 + bw * 0.2, 0.4);
        b.tint(k, bc, 1);
        bc.setRGB(1, 0.3 + bw * 0.5, 0.06);
        this.halo(e.x, r * 2, e.y, r * 1.9, bc, 0.8 * bk);
        var bg = this.glows.put(e.x, 1, e.y, 0, r * 2.1, 1, r * 2.1);
        if (bg >= 0) this.glows.disc(bg, bc, 0, 1.4, 1, 0.55 * bk);
      }
      else if (e.steamAt && t - e.steamAt < 0.6) {
        var sk = 1 - (t - e.steamAt) / 0.6;
        b.tint(k, this.markCol('#e8f6ff'), 1 + 0.7 * sk);
        this.halo(e.x, r * 1.6 + 8 * (1 - sk), e.y, r * 1.5, this.markCol('#e8f6ff'), 0.3 * sk);
      }
      else if (e.def.hooker && e.cast >= 2) b.tint(k, this.markCol(e.def.trim), 2.4);
      else if (e.cur) {
        var cc = this.markCol(Enemies.K.cur[e.cur].c), cw = 0.5 + 0.5 * Math.sin(t * 6 + e.phase);
        b.tint(k, cc, 1.8);
        this.halo(e.x, r * 2, e.y, r * 1.8, cc, 0.5 + 0.35 * cw);
        var cg = this.glows.put(e.x, 1, e.y, 0, r * 2.6, 1, r * 2.6);
        if (cg >= 0) this.glows.disc(cg, cc, 0, 1.4, 1, 0.5 + 0.3 * cw);
        var cr = this.rings.put(e.x, 2, e.y, 0, r * 1.9, 1, r * 1.9);
        if (cr >= 0) this.rings.disc(cr, cc, 0.2, 0, 0.1, 0.6 + 0.3 * cw);
      }
      else if (e.elite) {
        if (e.esp === 1) b.tint(k, this.espCol(1), 1.25);
        else if (e.esp === 3 && Math.sin(t * 9) > 0.4) b.tint(k, this.espCol(3), 1.8);
        else b.tint(k, elite, 1);
      }
      else if (e.chain && !e.chain.nm) {
        var lit = !e.inv, nx = e.chain.next === e && Math.sin(t * 30) > 0;
        b.tint(k, white, lit ? 1.7 : (nx ? 1.3 : 0.5));
        if (lit) {
          var lg = this.glows.put(e.x, 1, e.y, 0, r * 2.6, 1, r * 2.6);
          this.glows.disc(lg, Models.color(e.def.trim), 0, 1.4, 1, 0.8);
        }
      } else b.tint(k, white, 1);
      if (e.air || e.def.fo) Forest.V.foe(this, e, b, k, r, t);

      var s = this.shadows.put(e.x + r * 0.15, 0.6, e.y + r * 0.2, 0, r * 1.25, 1, r * 1.25);
      this.shadows.disc(s, null, 0, 1.1, 1, 0.5);
      if (e.def.sea || e.def.anchor) this.syncSeaFoe(e, r, t);
      if (ball) this.syncBall(e, r, t);
      else if (afloat && e.type === 'spitter' && e.cast === 1) this.syncGunTell(e, r, t);
      if (afloat && (e.type === 'runner' || e.type === 'charger') && (e.vx || e.vy)) {
        var wl = r * (e.charge > 0 ? 5 : 3.2), wca = Math.cos(e.ang), wsa = Math.sin(e.ang);
        var wk = this.strips.line(e.x - wca * r * 0.8, e.y - wsa * r * 0.8, e.x - wca * (r * 0.8 + wl), e.y - wsa * (r * 0.8 + wl), r * 0.9, 1.2);
        this.strips.strip(wk, this.foamCol || (this.foamCol = Models.color('#e8fbff')), wl, -wl * 0.8, 1, 0.5);
      }
      if (e.elite) {
        if (!afloat && Enemies.saberOn(e)) this.saber(e, r, t);
        var g = this.glows.put(e.x, 1, e.y, 0, r * 2.2, 1, r * 2.2);
        if (e.esp === 1 || e.esp === 3) this.glows.disc(g, this.espCol(e.esp), 0, 1.6, 1, e.esp === 3 ? 0.5 + 0.35 * Math.sin(t * 9) : 0.6);
        else this.glows.disc(g, purple, 0, 1.6, 1, 0.55);
        if (e.esp === 1 && (e.vx || e.vy)) {
          var tv = Math.sqrt(e.vx * e.vx + e.vy * e.vy) || 1, ux = e.vx / tv, uy = e.vy / tv;
          var tl = U.clamp(tv * 0.45, r * 0.9, r * 3), sx0 = e.x - ux * r * 0.85, sy0 = e.y - uy * r * 0.85, gold = this.espCol(1);
          for (var sl = -1; sl <= 1; sl++) {
            var so = sl * r * 0.5, sk = sl ? 0.65 : 1, ln = tl * sk;
            var tr = this.lines.line(sx0 - uy * so, sy0 + ux * so, sx0 - uy * so - ux * ln, sy0 + ux * so - uy * ln, r * (sl ? 0.16 : 0.24), 6);
            this.lines.strip(tr, gold, ln, -ln * 0.9, 1, sl ? 0.6 : 0.8);
          }
        } else if (e.esh > 0) {
          var ek = 0.35 + 0.6 * e.esh / e.eshMax;
          var er = this.rings.put(e.x, 2, e.y, 0, r * 2, 1, r * 2);
          this.rings.disc(er, this.espCol(2), 0.24, 0, 0.1, ek);
          var eg = this.glows.put(e.x, 1, e.y, 0, r * 2.5, 1, r * 2.5);
          this.glows.disc(eg, this.espCol(2), 0, 1.4, 1, 0.5 * ek);
        }
      }
      if (e.aim > 0 && !e.def.larva) {
        var pa = Game.player, al = Math.min(720, Math.max(60, U.dist(e.x, e.y, pa.x, pa.y)));
        var ln = this.lines.line(e.x, e.y, e.x + Math.cos(e.ang) * al, e.y + Math.sin(e.ang) * al, 2.5, 5);
        this.lines.strip(ln, Models.color(e.def.trim), al, 0, 0, 0.6);
      }
      if (e.ward > 0) {
        var wc = this.markCol('#7dffa8'), wk = Math.min(1, e.ward / 0.4);
        var wr = this.rings.put(e.x, 2, e.y, 0, r * 1.9, 1, r * 1.9);
        this.rings.disc(wr, wc, 0.22, 0, 0.1, 0.8 * wk);
        var wg = this.glows.put(e.x, 1, e.y, 0, r * 2.4, 1, r * 2.4);
        this.glows.disc(wg, wc, 0, 1.4, 1, 0.45 * wk);
      }
      if (e.def.medic && e.tgt && e.tgt.ward > 0) {
        var mt = e.tgt, mL = U.dist(e.x, e.y, mt.x, mt.y);
        var mb = this.strips.line(e.x, e.y, mt.x, mt.y, 5 + Math.sin(t * 20) * 1.5, 16);
        this.strips.strip(mb, this.markCol('#7dffa8'), mL, 0, 0, 0.85);
      } else if (e.def.hooker && e.cast >= 1) {
        var hc = this.markCol(e.def.trim), hpu = 0.5 + 0.5 * Math.sin(t * 18), pull = e.cast === 3;
        var hcw = this.shockwalls.put(e.x, 0, e.y, 0, r * 1.3, 110, r * 1.3);
        this.shockwalls.wall(hcw, hc, e.cast === 1 ? 0.3 + 0.45 * hpu : 0.75);
        var hri = this.rings.put(e.x, 2, e.y, 0, r * 2.4, 1, r * 2.4);
        this.rings.disc(hri, hc, 0.22, 0, 0.15, 0.95);
        this.halo(e.x, r * 1.6, e.y, r * 2.6, hc, e.cast === 1 ? 0.4 + 0.5 * hpu : 0.85);
        if (e.cast >= 2) {
          var hx = e.x + Math.cos(e.castA) * e.castL, hy = e.y + Math.sin(e.castA) * e.castL;
          if (pull) { hx = Game.player.x; hy = Game.player.y; }
          var hL = U.dist(e.x, e.y, hx, hy);
          var hl = this.lines.line(e.x, e.y, hx, hy, pull ? 8 : 5, 14);
          this.lines.strip(hl, this.ropeCol || (this.ropeCol = Models.color('#2a3038')), hL, 0, 0, 0.9);
          var hs = this.strips.line(e.x, e.y, hx, hy, pull ? 5 : 3, 14.5);
          this.strips.strip(hs, hc, hL, 0, 0, 1);
          if (pull) {
            var hg = this.strips.line(e.x, e.y, hx, hy, 20 + 4 * hpu, 14.2);
            this.strips.strip(hg, hc, hL, 0, 1, 0.5);
            var hpr = this.rings.put(hx, 2.2, hy, 0, Game.player.r * 2.1, 1, Game.player.r * 2.1);
            this.rings.disc(hpr, hc, 0.25, 0, 0.1, 0.9);
          }
          var hh = this.glows.put(hx, 14, hy, 0, pull ? 26 : 18, 1, pull ? 26 : 18);
          this.glows.disc(hh, hc, 0, 1.4, 1, 0.95);
        }
      }
    }
    var C = Enemies.chains;
    if (C.length) {
      var rope = this.ropeCol || (this.ropeCol = Models.color('#2a3038')), rc = this.markCol('#7ae0ff');
      for (i = 0; i < C.length; i++) {
        if (C[i].lk) continue;
        if (C[i].nm) { this.syncNet(C[i]); continue; }
        var cm = C[i].m, hit = C[i].cd > 0.6;
        for (var j = 0; j + 1 < cm.length; j++) {
          var a = cm[j], q = cm[j + 1], L = U.dist(a.x, a.y, q.x, q.y);
          var rl = this.lines.line(a.x, a.y, q.x, q.y, 5, 9);
          this.lines.strip(rl, rope, L, 0, 0, 0.85);
          var rg = this.strips.line(a.x, a.y, q.x, q.y, hit ? 7 : 2.5, 9.5);
          this.strips.strip(rg, rc, L, 0, 0, hit ? 1 : 0.45);
        }
      }
    }
    var LK = Enemies.locks;
    if (LK.length) {
      var rope2 = this.ropeCol || (this.ropeCol = Models.color('#2a3038')), c2 = this._c, up = this.theme === 'forest' ? Forest.V.LIFT : 0;
      for (i = 0; i < LK.length; i++) {
        var lk = LK[i], sg = lk.seg, ht = lk.heat, hc = this.markCol(Enemies.heatHex(ht)), lh = lk.cd > 0.6;
        var gw = lh ? 7 : 2.5 + ht * 2.5, ga = lh ? 1 : 0.45 + ht * 0.45;
        var hk = Math.round(ht * 10), RH = this.ropeHeat || (this.ropeHeat = []);
        if (!RH[hk]) RH[hk] = rope2.clone().lerp(Models.color(Enemies.heatHex(hk / 10)), U.clamp((hk / 10 - 0.1) * 1.1, 0, 0.9));
        for (var s2 = 0; s2 < sg.length; s2 += 2) {
          var a2 = sg[s2], q2 = sg[s2 + 1], L2 = U.dist(a2.x, a2.y, q2.x, q2.y);
          var rl2 = this.lines.line(a2.x, a2.y, q2.x, q2.y, 5 + ht * 2, 9 + up);
          this.lines.strip(rl2, RH[hk], L2, 0, 0, 0.9);
          var rg2 = this.strips.line(a2.x, a2.y, q2.x, q2.y, gw, 9.5 + up);
          this.strips.strip(rg2, hc, L2, 0, 0, ga);
          if (!lk.burn) continue;
          var fl = this.strips.line(a2.x, a2.y, q2.x, q2.y, 13 + 4 * Math.sin(t * 13 + s2), 11 + up);
          this.strips.strip(fl, this.markCol('#ff7a1a'), L2, 0, 0, 0.55 + 0.2 * Math.sin(t * 17 + s2 * 1.3));
          for (var f2 = 0; f2 < 3; f2++) {
            var fph = (t * 1.5 + s2 * 0.29 + f2 * 0.33) % 1, fu = 0.2 + 0.3 * f2 + 0.1 * Math.sin(s2 + t), fsz = 3.5 + 6 * (1 - fph);
            c2.setRGB(1, 0.75 - fph * 0.5, 0.2 - fph * 0.15);
            var fm = this.motes.put(a2.x + (q2.x - a2.x) * fu, 9 + up + fph * 38, a2.y + (q2.y - a2.y) * fu, s2 + f2, fsz, fsz * 1.6, fsz);
            this.motes.tint(fm, c2, 1.5);
          }
        }
      }
    }
  },

  syncNet: function (c) {
    var a = c.m[0], q = c.m[1], L = U.dist(a.x, a.y, q.x, q.y), S = Enemies.K.sea.net, t = Game.time;
    var hit = c.cd > S.cd - 0.3, col = this.markCol(S.c), white = Models.color('#ffffff');
    var nl = this.lines.line(a.x, a.y, q.x, q.y, 18, 8.5);
    this.lines.strip(nl, this.netCol || (this.netCol = Models.color('#3a2e22')), L, 0, 0, 0.6);
    var ng = this.strips.line(a.x, a.y, q.x, q.y, hit ? 16 : 6, 9);
    this.strips.strip(ng, col, L, 0, 0, hit ? 1 : 0.7);
    for (var s = 16; s < L - 8; s += 22) {
      var k = s / L, fb = Math.sin(t * 3 + s * 0.2) * 1.2;
      var fm = this.motes.put(a.x + (q.x - a.x) * k, 6 + fb, a.y + (q.y - a.y) * k, s, 6, 5, 6);
      this.motes.tint(fm, white, 1.3);
    }
  },
  syncTorps: function () {
    var T = Enemies.torps;
    if (!T.length) return;
    var dark = this.torpCol || (this.torpCol = Models.color('#1d2a33')), foam = this.foamCol || (this.foamCol = Models.color('#e8fbff'));
    for (var i = 0; i < T.length; i++) {
      var o = T[i], ca = Math.cos(o.a), sa = Math.sin(o.a);
      var tb = this.debris.put(o.x, 2, o.y, o.a, 34, 5, 10);
      if (tb >= 0) this.debris.tint(tb, dark, 1);
      var tw = this.strips.line(o.x, o.y, o.x - ca * 110, o.y - sa * 110, 12, 1.3);
      this.strips.strip(tw, foam, 110, -90, 1, 0.75);
      var tg = this.glows.put(o.x + ca * 12, 1, o.y + sa * 12, 0, 22, 1, 22);
      this.glows.disc(tg, foam, 0, 1.4, 1, 0.5 + 0.3 * Math.sin(o.t * 20));
    }
  },

  sinkK: function (e) {
    var S = Enemies.K.sea;
    if (e.type === 'diver') return e.cast === 1 ? e.castT / S.diver.up : (e.cast === 3 ? 1 - e.castT / S.diver.dive : 0);
    if (e.type === 'scope') return e.cast === 3 ? e.castT / S.scope.up : (e.cast === 4 ? 1 - e.castT / S.scope.dive : 0);
    return 0;
  },
  syncSub: function (e) {
    var t = Game.time, a = Math.atan2(e.vy, e.vx), ca = Math.cos(a), sa = Math.sin(a), r = e.r;
    var foam = this.foamCol || (this.foamCol = Models.color('#e8fbff'));
    var sd = this.shadows.put(e.x, 0.6, e.y, -a, r * 1.6, 1, r * 1.0);
    this.shadows.disc(sd, null, 0, 1.2, 1, 0.55);
    for (var i = 0; i < 4; i++) {
      var bp = (t * 1.6 + i * 0.25 + e.phase) % 1, bd = r * (0.6 + 2.6 * bp), bs = 3 + 4 * bp;
      var bk = this.motes.put(e.x - ca * bd + Math.sin(t * 7 + i * 2) * 3, 1 + bp * 5, e.y - sa * bd + Math.cos(t * 6 + i) * 3, i, bs, bs, bs);
      this.motes.tint(bk, foam, 1.3 * (1 - bp));
    }
    if (e.type !== 'scope') return;
    var mx = e.x + ca * r * 0.3, my = e.y + sa * r * 0.3;
    var mb = this.debris.put(mx, 11, my, -a, 4, 22, 4);
    if (mb >= 0) this.debris.tint(mb, this.torpCol || (this.torpCol = Models.color('#1d2a33')), 1);
    var mh = this.debris.put(mx + ca * 3, 22, my + sa * 3, -a, 9, 4, 4);
    if (mh >= 0) this.debris.tint(mh, this.markCol(e.def.trim), 1.6);
    var fr = this.rings.put(mx, 1.2, my, 0, 9, 1, 9);
    this.rings.disc(fr, foam, 0.3, 0, 0, 0.7);
    var fw = this.strips.line(mx, my, e.x - ca * r * 2, e.y - sa * r * 2, 7, 1.2);
    this.strips.strip(fw, foam, r * 2.3, -r * 2, 1, 0.5);
  },
  syncBall: function (e, r, t) {
    var foam = this.foamCol || (this.foamCol = Models.color('#e8fbff')), ca = Math.cos(e.ang), sa = Math.sin(e.ang), i, k, q, s;
    k = this.rings.put(e.x, 1.3, e.y, 0, r * 0.98, 1, r * 0.98);
    this.rings.disc(k, foam, 0.24, 0, 0, e.roll === 2 ? 0.8 : 0.5);
    if (e.roll === 1) {
      for (i = 0; i < 2; i++) {
        q = (t * 2.4 + i * 0.5) % 1;
        s = r * (1 + q * 0.9);
        k = this.rings.put(e.x, 1.2, e.y, 0, s, 1, s);
        this.rings.disc(k, foam, Math.min(0.5, 5 / s), 0, 0, 0.6 * (1 - q));
      }
    } else if (e.roll === 2) {
      var wl = r * 5;
      k = this.strips.line(e.x - ca * r * 0.4, e.y - sa * r * 0.4, e.x - ca * (r * 0.4 + wl), e.y - sa * (r * 0.4 + wl), r * 1.5, 1.2);
      this.strips.strip(k, foam, wl, -wl * 0.8, 1, 0.55);
      for (i = 0; i < 8; i++) {
        q = (t * 3.2 + i / 8) % 1;
        var sd = i % 2 ? 1 : -1, off = r * (0.75 + q * 1.3), back = r * (0.1 + q * 1.1);
        s = 4.5 * (1 - q * 0.6);
        k = this.motes.put(e.x - ca * back - sa * sd * off, 4 + Math.sin(q * Math.PI) * r * 0.9, e.y - sa * back + ca * sd * off, q * 6 + i, s, s, s);
        if (k >= 0) this.motes.tint(k, foam, 1.25);
      }
    }
  },
  syncGunTell: function (e, r, t) {
    var K = Enemies.K.sea.gun, c = this.markCol(K.c), hot = this.markCol('#fff0c8');
    var k = U.clamp(1 - e.castT / K.tell, 0, 1), n = e.castL || 3, on = Math.sin(t * (16 + 34 * k)) > -0.2;
    var sd = e.ang - e.castX * Math.PI / 2, ca = Math.cos(sd), sa = Math.sin(sd), na = Math.cos(e.ang), nb = Math.sin(e.ang);
    for (var i = 0; i < n; i++) {
      var xm = n > 1 ? -0.6 + i * 0.95 / (n - 1) : 0;
      var x = e.x + ca * r * 0.95 + na * xm * r, y = e.y + sa * r * 0.95 + nb * xm * r, s = r * (0.3 + 0.4 * k);
      var g = this.glows.put(x, r * 0.5, y, 0, s, 1, s);
      this.glows.disc(g, on ? hot : c, 0, 1.4, 1, (0.35 + 0.6 * k) * (on ? 1 : 0.55));
      this.halo(x, r * 0.5, y, s * 1.3, c, (0.25 + 0.5 * k) * (on ? 1 : 0.5));
    }
  },
  syncSeaFoe: function (e, r, t) {
    var S = Enemies.K.sea, i;
    if (e.def.anchor) {
      var K = S.sentry, L = e.cast === 2 ? K.r : (e.cast === 1 ? K.r * (0.3 + 0.7 * (1 - e.castT / K.wind)) : K.r * 0.3);
      var rope = this.ropeCol || (this.ropeCol = Models.color('#2a3038')), kc = this.markCol(K.c);
      var wc = this.colWeight || (this.colWeight = Models.color('#4a4a50'));
      for (i = 0; i < 2; i++) {
        var a = e.spin + i * Math.PI, x1 = e.x + Math.cos(a) * L, y1 = e.y + Math.sin(a) * L;
        var cl = this.lines.line(e.x, e.y, x1, y1, 5, 10);
        this.lines.strip(cl, rope, L, 0, 0, 0.9);
        var wb = this.debris.put(x1, 9, y1, a, 16, 16, 16);
        if (wb >= 0) this.debris.tint(wb, e.cast === 2 ? kc : wc, e.cast === 2 ? 1.4 : 1);
      }
      if (e.cast === 2) {
        var sr = this.rings.put(e.x, 1.6, e.y, 0, K.r, 1, K.r);
        this.rings.disc(sr, kc, Math.min(0.5, 6 / K.r), 0, 0.08, 0.5);
      }
      if (e.def.lamp) {
        var lc = this.markCol(e.def.trim), la = e.ang, lx = e.x + Math.cos(la) * r * 3.2, ly = e.y + Math.sin(la) * r * 3.2;
        var lg = this.glows.put(lx, 1.2, ly, la, r * 2.2, 1, r * 1.4);
        this.glows.disc(lg, lc, 0, 1.4, 1, 0.45);
        this.halo(e.x + Math.cos(la) * r * 0.5, r * 2.95, e.y + Math.sin(la) * r * 0.5, r * 0.9, lc, 0.8);
      }
    } else if (e.type === 'pump' && e.castL) {
      var P = S.pump, pc = this.markCol(P.c), pull = e.castL === 2;
      var er = this.rings.put(e.x, 1.4, e.y, 0, P.R, 1, P.R);
      this.rings.disc(er, pc, Math.min(0.5, 5 / P.R), 0, pull ? 0.05 : 0, pull ? 0.45 : 0.25 + 0.25 * Math.sin(t * 14));
      if (pull) {
        for (i = 0; i < 3; i++) {
          var vk = 1 - (t * 0.7 + i / 3) % 1, vr = r + (P.R - r) * vk;
          var vd = this.rings.put(e.x, 1.5, e.y, 0, vr, 1, vr);
          this.rings.disc(vd, pc, Math.min(0.5, 4 / vr), 0, 0, 0.4 * (1 - vk * 0.6));
        }
        var vg = this.glows.put(e.x, 1, e.y, 0, r * 2.2, 1, r * 2.2);
        this.glows.disc(vg, pc, 0, 1.4, 1, 0.6);
      }
    } else if (e.type === 'scope' && e.cast === 1) {
      var zc = this.markCol(S.scope.c), zx = e.x - Math.cos(e.ang) * r * 0.15, zy = e.y - Math.sin(e.ang) * r * 0.15;
      for (i = 0; i < 5; i++) {
        var q0 = t * 9 + i * 1.26 + Math.sin(t * 40 + i) * 0.4, q1 = q0 + 1.0 + Math.sin(t * 33 + i * 2) * 0.3;
        var zr = r * (0.7 + 0.25 * Math.sin(t * 50 + i));
        var zl = this.strips.line(zx + Math.cos(q0) * zr, zy + Math.sin(q0) * zr, zx + Math.cos(q1) * zr, zy + Math.sin(q1) * zr, 3, r * 1.6);
        this.strips.strip(zl, zc, zr, 0, 0, 0.9);
      }
      this.halo(zx, r * 1.6, zy, r * 1.6, zc, 0.5 + 0.4 * Math.sin(t * 30));
    } else if (e.def.ship && (e.vx || e.vy)) {
      var fl = r * 2.4, fca = Math.cos(e.ang), fsa = Math.sin(e.ang);
      var fw = this.strips.line(e.x - fca * r, e.y - fsa * r, e.x - fca * (r + fl), e.y - fsa * (r + fl), r * 0.7, 1.2);
      this.strips.strip(fw, this.foamCol || (this.foamCol = Models.color('#e8fbff')), fl, -fl * 0.8, 1, 0.45);
      if (!e.calm) {
        var fr = this.rings.put(e.x, 1.5, e.y, 0, r * 1.7, 1, r * 1.7);
        this.rings.disc(fr, this.markCol('#ff5a3c'), 0.12, 0, 0.06, 0.6);
      }
    }
  },
  syncCargo: function () {
    var C = Bosses.cargo, cc = this.cargoCols || (this.cargoCols = [Models.color('#7a3424'), Models.color('#2f5560'), Models.color('#6b6a3a'), Models.color('#8a6a2f')]);
    for (var i = 0; i < C.length; i++) {
      var o = C[i], k = Math.min(1, o.t / o.T), x = o.x0 + (o.x1 - o.x0) * k, y = o.y0 + (o.y1 - o.y0) * k;
      var h = 110 * (1 - k) + 24 + Math.sin(k * Math.PI) * 70, a = Math.atan2(o.y1 - o.y0, o.x1 - o.x0) + Math.PI / 2;
      var b = this.debris.put(x, h, y, a + k * 0.6, 110, 44, 48);
      this.debris.tint(b, cc[i % 4], 1);
      var s = this.shadows.put(o.x1, 0.6, o.y1, 0, 30 + 30 * k, 1, 30 + 30 * k);
      this.shadows.disc(s, null, 0, 1.1, 1, 0.2 + 0.4 * k);
    }
  },
  syncShells: function () {
    var S = Enemies.shells, dark = this.torpCol || (this.torpCol = Models.color('#1d2a33')), fire = this.markCol(Enemies.K.sea.mortar.c);
    for (var i = 0; i < S.length; i++) {
      var s = S[i];
      if (s.w > 0) continue;
      var sz = s.sz || 1;
      var sb = this.debris.put(s.x, s.h + 10, s.y, Game.time * 6 + i, 15 * sz, 15 * sz, 15 * sz);
      if (sb >= 0) this.debris.tint(sb, dark, 1);
      var sg = this.glows.put(s.x, s.h + 9, s.y, 0, 16 * sz, 1, 16 * sz);
      this.glows.disc(sg, s.oil ? this.markCol('#b8ad9c') : (s.c ? this.markCol(s.c) : fire), 0, 1.4, 1, s.oil ? 0.35 : 0.8);
      var sh = this.shadows.put(s.x, 0.6, s.y, 0, 9 + 8 * s.k, 1, 9 + 8 * s.k);
      this.shadows.disc(sh, null, 0, 1.2, 1, 0.3 + 0.4 * s.k);
    }
  },

  bossMesh: function (bd) {
    var c = this.bossMeshes[bd.id];
    if (c) return c;
    var mdl = Models.boss(bd);
    var mat = this.matLit.clone();
    mat.emissive = new THREE.Color(0x000000);
    if (bd.id === 'phantom') { mat.transparent = true; mat.opacity = 0.72; }
    var g = new THREE.Group(), core = mdl.walk ? mdl.walk.body : mdl.main, legs = null;
    var main = new THREE.Mesh(core.geo, mat);
    main.castShadow = true;
    g.add(main);
    if (core.glow) g.add(new THREE.Mesh(core.glow, this.matGlow));
    if (mdl.walk) {
      legs = [];
      for (var li = 0; li < mdl.walk.legs.length; li++) {
        var lm = mdl.walk.legs[li], lg = new THREE.Group(), l0 = new THREE.Mesh(lm.geo, mat);
        l0.castShadow = true;
        lg.add(l0);
        if (lm.glow) lg.add(new THREE.Mesh(lm.glow, this.matGlow));
        lg.position.set(lm.at[0], lm.at[1], lm.at[2]);
        lg.userData = { n: lm.n, s: lm.s };
        g.add(lg);
        legs.push(lg);
      }
    }
    var spin = null;
    if (mdl.spin) {
      spin = new THREE.Group();
      if (mdl.spin.geo) {
        var sm = new THREE.Mesh(mdl.spin.geo, mat);
        sm.castShadow = true;
        spin.add(sm);
      }
      if (mdl.spin.glow) spin.add(new THREE.Mesh(mdl.spin.glow, this.matGlow));
      spin.position.set(mdl.spin.at[0], mdl.spin.at[1], mdl.spin.at[2]);
      spin.userData.axis = mdl.spin.axis;
      g.add(spin);
    }
    g.visible = false;
    this.scene.add(g);
    c = { group: g, mat: mat, spin: spin, ghosts: [], legs: legs };
    if (bd.id === 'hermit') this.hermMesh(c, main);
    if (bd.id === 'squall') this.sqMesh(c);
    if (bd.id === 'stormer') this.stMesh(c);
    if (bd.id === 'phantom') {
      for (var i = 0; i < 5; i++) {
        var gm = mat.clone();
        gm.transparent = true;
        gm.depthWrite = false;
        var gh = new THREE.Mesh(mdl.main.geo, gm);
        gh.visible = false;
        this.scene.add(gh);
        c.ghosts.push(gh);
      }
      var tw = new THREE.Group();
      tw.add(new THREE.Mesh(mdl.main.geo, mat));
      if (mdl.main.glow) tw.add(new THREE.Mesh(mdl.main.glow, this.matGlow));
      tw.visible = false;
      this.scene.add(tw);
      c.twin = tw;
      var em = mat.clone();
      em.vertexColors = false; em.color = Models.color(bd.trim).clone();
      em.emissive = Models.color(bd.trim).clone().multiplyScalar(0.35);
      em.transparent = true; em.depthWrite = false; em.opacity = 0.45;
      c.echo = new THREE.Mesh(mdl.main.geo, em);
      c.echo.visible = false;
      this.scene.add(c.echo);
    }
    this.bossMeshes[bd.id] = c;
    return c;
  },

  krB: null,
  krMake: function () {
    var sg = Models.krSeg(Bosses.kraken.body, Bosses.kraken.trim), self = this;
    var add = function (b) { self.batches.push(b); self.scene.add(b.mesh); return b; };
    var b = add(new View3D.Batch(sg.geo, this.matLit, 240, true));
    b.mesh.castShadow = true;
    if (sg.glow) add(new View3D.Batch(sg.glow, this.matGlow, 240, false, b));
    this.krB = b;
    return b;
  },
  krTent: function (x0, y0, h0, a, l, lift, w0, wob, wv, n, tint, k) {
    var SB = this.krB || this.krMake(), tm = Game.time, ca = Math.cos(a), sa = Math.sin(a);
    var px = x0, pz = y0, ph = h0, w;
    for (var j = 1; j <= n; j++) {
      var f = j / n, wb = wob * l * Math.sin(f * 5 - tm * 2.2 + wv) * f;
      var x = x0 + ca * l * f - sa * wb, z = y0 + sa * l * f + ca * wb;
      w = w0 * (1 - 0.7 * f) + 1;
      var h = Math.max(w * 0.35, h0 * (1 - Math.min(1, f * 4))) + lift * 120 * Math.sin(f * Math.PI * 0.62);
      var i = SB.putSeg(px, ph, pz, x, h, z, w + (j === 1 ? 2 : 0), w);
      if (i >= 0) SB.tint(i, tint, k);
      px = x; pz = z; ph = h;
    }
  },
  krChain: function (t, R, h0, tint, k) {
    var SB = this.krB || this.krMake(), K = Bosses.K.kraken, X = t.X, Y = t.Y, H = t.H, n = K.seg, l0 = K.len / n, j, i;
    var ca = Math.cos(R.a), sa = Math.sin(R.a), w = Bosses.krThick(0), CL = this.krCols();
    var g0 = Math.min(1, t.le[0] / l0 * 1.5);
    var x = R.x, y = R.y, h = h0, dead = w * 0.3;
    i = SB.putSide(x - ca * 26, h0 + 3, y - sa * 26, x + ca * 3, Math.max(dead, h0), y + sa * 3, -sa, ca, w * g0);
    if (i >= 0) SB.tint(i, tint, k);
    for (j = 0; j < n; j++) {
      var f = (j + 1) / n, le = t.le[j];
      w = Bosses.krThick((j + 0.5) / n) * U.clamp(Math.sqrt(l0 / (le || 1)), 0.88, 1.2) * g0;
      var x1 = X[j + 1], y1 = Y[j + 1], h1 = Math.max(w * 0.3, H[j + 1] + h0 * Math.max(0, 1 - f * 4));
      var ex = le > 0.5 ? Math.min(w * 0.3, le * 0.4) / le : 0, dx = (x1 - x) * ex, dy = (y1 - y) * ex, dh = (h1 - h) * ex;
      i = SB.putSide(x - dx, h - dh, y - dy, x1 + dx, h1 + dh, y1 + dy, -Math.sin(t.th[j]), Math.cos(t.th[j]), w);
      if (i >= 0) SB.tint(i, tint, k);
      if (h1 > 22 && j % 2) {
        i = this.lines.line(X[j - 1], Y[j - 1], x1, y1, w * 2.3, 0.9);
        this.lines.strip(i, CL.deep, U.dist(X[j - 1], Y[j - 1], x1, y1), 0, 1, 0.3 * Math.min(1, h1 / 60));
      }
      x = x1; y = y1; h = h1;
    }
  },
  krStub: function (R, h0, i, k) {
    var SB = this.krB || this.krMake(), K = Bosses.K.kraken, CL = this.krCols(), tm = Game.time, a = R.a, x = R.x, y = R.y, h = Math.max(5, h0), j, q;
    var ca = Math.cos(a), sa = Math.sin(a), w = Bosses.krThick(0), l = K.stub * 0.22;
    q = SB.putSide(x - ca * 26, h0 + 3, y - sa * 26, x + ca * 3, h, y + sa * 3, -sa, ca, w);
    if (q >= 0) SB.tint(q, CL.one, k);
    for (j = 0; j < 3; j++) {
      a += 0.09 * Math.sin(tm * 2.1 + i * 1.9 + j); w *= 0.92;
      var x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l, h1 = h + (j < 1 ? 5 : -1) + Math.sin(tm * 2.7 + i) * 1.2;
      q = SB.putSide(x, h, y, x1 + Math.cos(a) * 3, h1, y1 + Math.sin(a) * 3, -Math.sin(a), Math.cos(a), w);
      if (q >= 0) SB.tint(q, CL.one, k);
      x = x1; y = y1; h = h1;
    }
    this.halo(x + Math.cos(a) * 5, h + 2, y + Math.sin(a) * 5, w * 0.95, CL.cut, 0.85);
    q = this.glows.put(x + Math.cos(a) * 6, 1.4, y + Math.sin(a) * 6, 0, 24, 1, 24);
    this.glows.disc(q, CL.cut, 0, 1.2, 1, 0.5);
  },
  krCols: function () {
    var K = Bosses.K.kraken;
    return this.krCol || (this.krCol = { lie: Models.color('#ffb0b8'), red: Models.color(K.c), foam: Models.color(K.foam),
      deep: Models.color('#04121a'), ink: Models.color(K.ink), cut: Models.color('#ff6a7a'), white: Models.color('#ffffff'), one: Models.color('#ffffff'),
      flash: Models.color('#dfe8ff'), bolt: Models.color('#9fb8ff') });
  },
  syncKraken: function (e, c, g, ms) {
    var K = Bosses.K.kraken, m = e.m, tm = Game.time, i, j, k;
    if (!m || !m.sl) return;
    var CL = this.krCols();
    var sub = e.krSub ? 1 : (m.up > 0 ? U.clamp(m.up / K.rise, 0, 1) : 0), sk = sub * sub * (3 - 2 * sub);
    var bob = Math.sin(tm * 1.3 + e.phase) * ms * 0.03;
    g.position.y = -ms * (0.8 * sk + 0.12) + bob;
    g.rotation.z += sk * Math.sin(tm * 0.9) * 0.04;
    var fr = e.r * (1.02 - 0.18 * sk);
    k = this.rings.put(e.x, 1.3, e.y, 0, fr, 1, fr);
    this.rings.disc(k, CL.foam, Math.min(0.5, 7 / fr), 0, 0, 0.5 + 0.15 * Math.sin(tm * 3));
    k = this.decals.put(e.x, 0.7, e.y, 0, e.r * 1.6, 1, e.r * 1.6);
    this.decals.disc(k, CL.deep, 0, 1.3, 1, 0.3 + 0.35 * sk);
    var ea = e.ang, eh = Math.max(3, g.position.y + ms * 1.12);
    for (j = -1; j <= 1; j += 2) {
      var elx = 0.9 * ms, elz = j * 0.4 * ms, ex = e.x + Math.cos(ea) * elx - Math.sin(ea) * elz, ey = e.y + Math.sin(ea) * elx + Math.cos(ea) * elz;
      this.halo(ex, eh, ey, 14 + 8 * sk, CL.red, 0.75);
      k = this.glows.put(ex + Math.cos(ea + j * 0.14) * 120, 1.1, ey + Math.sin(ea + j * 0.14) * 120, ea + j * 0.14, 75, 1, 36);
      this.glows.disc(k, CL.red, 0, 1.5, 1, 0.14 + 0.08 * sk);
    }
    if (sub > 0 && sub < 1 && !Save.data.set.low) {
      for (j = 0; j < 6; j++) {
        var sa0 = j / 6 * 6.28 + tm * 2, sr0 = e.r * (0.7 + Math.random() * 0.5);
        k = this.motes.put(e.x + Math.cos(sa0) * sr0, 4 + Math.random() * 40 * sub, e.y + Math.sin(sa0) * sr0, sa0, 4, 4, 4);
        this.motes.tint(k, CL.foam, 1.3);
      }
    }
    var h0 = Math.max(2, g.position.y + ms * 0.22);
    for (i = 0; i < 8; i++) {
      var s = m.sl[i], t = s.t && !s.t.dead ? s.t : null, R = Bosses.krRoot(e, i, Bosses.krTmp2), rx = R.x, ry = R.y;
      if (!t) {
        if (s.cut) this.krStub(R, h0, i, sk > 0.5 ? 0.8 : 1);
        continue;
      }
      var tint = CL.one, kk = 1;
      if (t.flash > 0) kk = 1.7;
      else if (t.km === 3) { tint = CL.lie; kk = Math.sin(tm * 12) > 0 ? 1.25 : 0.95; }
      else if (t.km === 1 || t.km === 4) kk = 1.1 + 0.25 * Math.sin(tm * 24);
      this.krChain(t, R, h0, tint, kk);
      if (t.km === 7) {
        for (j = 0; j < 3; j++) {
          k = this.motes.put(rx + (Math.random() - 0.5) * 50, 2 + Math.random() * 14, ry + (Math.random() - 0.5) * 50, tm * 5 + j, 3.5, 3.5, 3.5);
          this.motes.tint(k, CL.foam, 1.4);
        }
      }
    }
  },
  krSeaMake: function () {
    var K = Bosses.K.kraken, geo = new THREE.RingGeometry(K.flow[0] - 70, K.sweep + 400, 96, 1), CL = this.krCols();
    geo.rotateX(-Math.PI / 2);
    var m = this.krSea = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uA: { value: 0 }, uQ: { value: 1 }, uR: { value: new THREE.Vector2(K.flow[0], K.flow[1]) }, uV: { value: new THREE.Vector2(K.V0, K.flowV) },
        uN: { value: new THREE.Vector2(K.lane[0], K.lane[1]) }, uFoam: { value: CL.foam.clone() }, uDeep: { value: CL.deep.clone() } },
      vertexShader: 'varying vec2 vP;\nvoid main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: [
        'uniform float uT;',
        'uniform float uA;',
        'uniform float uQ;',
        'uniform vec2 uR;',
        'uniform vec2 uV;',
        'uniform vec2 uN;',
        'uniform vec3 uFoam;',
        'uniform vec3 uDeep;',
        'varying vec2 vP;',
        'float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
        'float n(vec2 p, float per) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = mod(i.x, per), b = mod(i.x + 1.0, per);',
        '  return mix(mix(h(vec2(a, i.y)), h(vec2(b, i.y)), f.x), mix(h(vec2(a, i.y + 1.0)), h(vec2(b, i.y + 1.0)), f.x), f.y); }',
        'float tr(float r) {',
        '  float w = uR.y - uR.x, x = (r - uR.x) / w, q = sqrt(uV.y / uV.x), c = w / sqrt(uV.x * uV.y);',
        '  if (x <= 0.0) return x * w / uV.x;',
        '  return x < 1.0 ? c * atan(x * q) : c * atan(q) + (x - 1.0) * w / (uV.x + uV.y);',
        '}',
        'float streaks(float a, float r, float u, float N, float f, float w, float dens, float sd) {',
        '  float l = a * N, id = mod(floor(l), N), rn = h(vec2(id, sd)), c = u * f + rn * 7.0, ci = floor(c), s = fract(c);',
        '  float on = step(h(vec2(id * 1.7 + sd, ci)), dens), jt = h(vec2(ci + sd, id)), len = 0.5 + 0.45 * jt;',
        '  float wob = 0.08 * sin(r * 0.013 + id * 2.1 + uT * 0.9) + 0.04 * sin(r * 0.034 - id * 1.3 - uT * 1.4);',
        '  float px = abs(fract(l) - 0.5 - (jt - 0.5) * 0.3 - wob) * 6.28318 * r / N;',
        '  float ww = w * (0.55 + 0.45 * jt) * smoothstep(0.0, 0.16, s) * (1.0 - smoothstep(0.2, len, s)) + 0.01;',
        '  float br = uQ > 0.5 ? 0.62 + 0.38 * smoothstep(0.25, 0.6, n(vec2(l * 5.0, u * f * 7.0), N * 5.0)) : 1.0;',
        '  return on * (1.0 - smoothstep(ww * 0.4, ww, px)) * br;',
        '}',
        'void main() {',
        '  float r = length(vP), x = clamp((r - uR.x) / (uR.y - uR.x), 0.0, 1.0), u = tr(r) + uT;',
        '  float a = atan(vP.y, vP.x) / 6.28318 + 0.5;',
        '  float rip = uQ > 0.5 ? n(vec2(a * 220.0, u * 2.6), 220.0) * 0.6 + n(vec2(a * 520.0, u * 4.5), 520.0) * 0.4 : 0.5;',
        '  float dk = smoothstep(0.0, 1.0, x) * 0.78 * (0.82 + 0.3 * rip);',
        '  float s = streaks(a, r, u, uN.x, uN.y, 8.0 + 4.0 * x, 0.4 + 0.42 * x, 1.0) * (0.42 + 0.4 * x);',
        '  if (uQ > 0.5) s = max(s, streaks(a + 0.0037, r, u, floor(uN.x * 1.7), uN.y * 1.5, 5.0 + 2.0 * x, 0.35 + 0.4 * x, 5.0) * (0.22 + 0.36 * x));',
        '  s = max(s, smoothstep(0.66, 0.92, rip) * 0.1 * x);',
        '  s *= smoothstep(uR.x - 40.0, uR.x + 60.0, r);',
        '  float al = s + dk * (1.0 - s);',
        '  gl_FragColor = vec4(mix(uDeep, uFoam, s / max(0.001, al)), al * uA);',
        '  #include <colorspace_fragment>',
        '}'
      ].join('\n'),
      transparent: true, depthWrite: false
    }));
    m.renderOrder = 1.5; m.frustumCulled = false;
    this.scene.add(m);
    return m;
  },
  syncKrSea: function (a) {
    var m = this.krSea || (a ? this.krSeaMake() : null);
    if (!m) return;
    var u = m.material.uniforms, t = Game.time, D = m.userData;
    if (a) {
      m.position.set(a.x, 0.56, a.y);
      D.t1 = t; D.t0 = a.t0; D.a = u.uA.value = Math.min(1, (t - a.t0) / 1.2);
    } else u.uA.value = D.a * (t < D.t1 ? 0 : Math.max(0, 1 - (t - D.t1) / 1.2));
    u.uT.value = t - D.t0;
    u.uQ.value = Save.data.set.low || Quality.level() === 0 ? 0 : 1;
    m.visible = u.uA.value > 0.01;
  },
  syncKrFx: function () {
    var K = Bosses.K.kraken, e = Bosses.krE, tm = Game.time, i, j, k, CL = this.krCols();
    if (!e || e.dead) return;
    var SS = this.cosB.krStrips || this.cosMake('krStrips'), SL = this.cosB.krLines || this.cosMake('krLines');
    var a = e.arena;
    if (a) {
      k = this.decals.put(a.x, 0.5, a.y, 0, a.ring + 60, 1, a.ring + 60);
      this.decals.disc(k, CL.deep, 0, 0.6, 1, K.dark);
    }
    this.syncKrSea(a && a.open ? a : null);
    if (a && a.open) for (j = 0; j < (Save.data.set.low ? 10 : 22); j++) {
      var ft = 1 - ((tm - a.t0) * 0.36 + j * 0.618) % 1, fr = Bosses.krR(ft * Bosses.krT(1500)), fa0 = j * 2.4 + 0.7, fk = Math.min(1, (fr - a.ring) / 40) * Math.min(1, (tm - a.t0) / 1.2);
      k = this.debris.put(a.x + Math.cos(fa0) * fr, 2.5 + Math.sin(tm * 3 + j), a.y + Math.sin(fa0) * fr, j * 1.3 + tm * (j % 2 ? 1.1 : -0.8), (22 + j % 4 * 6) * fk, 5 * fk, (9 + j % 3 * 5) * fk);
      this.debris.tint(k, this.krJunk || (this.krJunk = Models.color('#7a6248')), 0.9);
    }
    var I = e.m && e.m.inh;
    if (I) {
      var fa = Math.min(1, I.t / 0.4) * U.clamp((I.T - I.t) / 0.3 + 0.2, 0, 1), R = K.inR, ik = I.t / I.T;
      k = this.decals.put(I.x, 0.6, I.y, 0, R * 0.62, 1, R * 0.62);
      this.decals.disc(k, CL.deep, 0, 1.4, 1, 0.7 * fa);
      k = this.rings.put(I.x, 1.6, I.y, 0, R, 1, R);
      this.rings.disc(k, CL.foam, Math.min(0.5, 5 / R), 0, 0, 0.55 * fa);
      k = this.glows.put(I.x, 1.4, I.y, 0, K.crunchR * 1.6, 1, K.crunchR * 1.6);
      this.glows.disc(k, CL.red, 0, 1.2, 1, (0.2 + 0.35 * ik) * fa);
      this.krSpiral(SS, SL, I.x, I.y, R, I.spin, 6, 14, 5.4, fa, 1);
      var low = Save.data.set.low;
      for (j = 0; j < (low ? 20 : 56); j++) {
        var ph = (tm * (0.45 + 0.4 * ik) + j / 56) % 1, rr = R * (1 - ph * 0.92), aa = j * 2.4 - ph * 7.5 - I.spin * 0.5;
        k = this.motes.put(I.x + Math.cos(aa) * rr, 2 + (1 - ph) * 3, I.y + Math.sin(aa) * rr, aa, 3.5, 3.5, 3.5);
        this.motes.tint(k, CL.foam, 1.3 * fa);
      }
      for (j = 0; j < 9; j++) {
        var dp = (tm * 0.3 + j / 9) % 1, dr = R * 0.85 * (1 - dp * 0.85), da = j * 0.7 - dp * 6 - I.spin * 0.3;
        k = this.debris.put(I.x + Math.cos(da) * dr, 3, I.y + Math.sin(da) * dr, da * 2, 14 - j, 3, 5);
        this.debris.tint(k, CL.ink, 1.6);
      }
      if (!low) {
        for (j = 0; j < 10; j++) {
          var ra = Math.random() * 6.28;
          k = this.motes.put(I.x + Math.cos(ra) * R, 4 + Math.random() * 26, I.y + Math.sin(ra) * R, ra, 4, 4, 4);
          this.motes.tint(k, CL.foam, 1.1 * fa);
        }
      }
    }
    var W = Bosses.krW;
    for (i = 0; i < W.length; i++) {
      var w = W[i];
      if (w.t > 0) {
        var f = 1 - w.t / w.T, bx = w.sx + (w.x - w.sx) * f, by = w.sy + (w.y - w.sy) * f, bh = 10 + Math.sin(f * Math.PI) * 120;
        k = this.debris.put(bx, bh, by, tm * 8, 13, 13, 13);
        this.debris.tint(k, CL.ink, 1.4);
        this.halo(bx, bh, by, 20, CL.foam, 0.5);
        k = this.shadows.put(bx, 0.6, by, 0, 10, 1, 10);
        this.shadows.disc(k, null, 0, 1.2, 1, 0.35);
        k = this.rings.put(w.x, 1.7, w.y, 0, w.r, 1, w.r);
        this.rings.disc(k, CL.foam, Math.min(0.5, 6 / w.r), 0, 0.12 + 0.2 * f, 0.6 + 0.35 * f);
        var sr = w.r * (1 + Bosses.shrinkK * (1 - f));
        k = this.rings.put(w.x, 1.9, w.y, 0, sr, 1, sr);
        this.rings.disc(k, CL.white, Math.min(0.5, 5 / sr), 0, 0, 0.3 + 0.6 * f);
        continue;
      }
      var wa = Math.min(1, (K.wLife - w.live) / 0.3) * Math.min(1, w.live / 0.5);
      k = this.decals.put(w.x, 0.62, w.y, 0, w.r * 0.7, 1, w.r * 0.7);
      this.decals.disc(k, CL.deep, 0, 1.3, 1, 0.75 * wa);
      k = this.rings.put(w.x, 1.7, w.y, 0, w.r, 1, w.r);
      this.rings.disc(k, CL.foam, Math.min(0.5, 4 / w.r), 0, 0, 0.6 * wa);
      k = this.glows.put(w.x, 1.5, w.y, 0, K.wCore * 1.8, 1, K.wCore * 1.8);
      this.glows.disc(k, CL.red, 0, 1.1, 1, 0.45 * wa);
      this.krSpiral(SS, SL, w.x, w.y, w.r, w.spin, 3, 8, 4.4, wa, 0.6);
      for (j = 0; j < 10; j++) {
        var mp = (tm * 0.9 + j / 10) % 1, mr = w.r * (1 - mp * 0.9), ma = j * 2.5 - mp * 6 - w.spin * 0.4;
        k = this.motes.put(w.x + Math.cos(ma) * mr, 2, w.y + Math.sin(ma) * mr, ma, 3, 3, 3);
        this.motes.tint(k, CL.foam, 1.2 * wa);
      }
    }
  },
  krSpiral: function (SS, SL, x, y, R, spin, arms, st, tw, fa, wk) {
    var tm = Game.time, CL = this.krCols(), a2 = Math.PI * 2 / arms;
    for (var arm = 0; arm < arms; arm++) {
      for (var s = 0; s < st; s++) {
        var f0 = s / st, f1 = (s + 1) / st, r0 = R * (1 - f0 * 0.9), r1 = R * (1 - f1 * 0.9);
        var a0 = -spin + arm * a2 - f0 * tw, a1 = -spin + arm * a2 - f1 * tw;
        var jit = 1 + 0.4 * Math.sin(f0 * 19 + arm * 2.7 + tm * 3.1);
        var k = SS.line(x + Math.cos(a0) * r0, y + Math.sin(a0) * r0, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1, (14 - f0 * 9) * jit * wk, 2.2);
        SS.strip(k, CL.foam, U.dist(Math.cos(a0) * r0, Math.sin(a0) * r0, Math.cos(a1) * r1, Math.sin(a1) * r1), 0, 1, 0.6 * fa * (0.45 + 0.55 * f0));
        var b0 = a0 + a2 * 0.5, b1 = a1 + a2 * 0.5;
        k = SL.line(x + Math.cos(b0) * r0, y + Math.sin(b0) * r0, x + Math.cos(b1) * r1, y + Math.sin(b1) * r1, (26 - f0 * 14) * wk, 1.0);
        SL.strip(k, CL.deep, U.dist(Math.cos(b0) * r0, Math.sin(b0) * r0, Math.cos(b1) * r1, Math.sin(b1) * r1), 0, 1, 0.42 * fa);
      }
    }
  },

  syncTempest: function () {
    var F = Finale, K = Bosses.K.kraken, tm = Game.time, CL = this.krCols(), low = Save.data.set.low, i, j, k;
    if (F.sw.length) {
      var SS = this.cosB.krStrips || this.cosMake('krStrips'), SL = this.cosB.krLines || this.cosMake('krLines');
      for (i = 0; i < F.sw.length; i++) {
        var w = F.sw[i], wa = F.swA(w), R = F.swR(w);
        k = this.decals.put(w.x, 0.62, w.y, 0, R * 0.7, 1, R * 0.7);
        this.decals.disc(k, CL.deep, 0, 1.3, 1, 0.72 * wa);
        k = this.rings.put(w.x, 1.7, w.y, 0, R, 1, R);
        this.rings.disc(k, CL.foam, Math.min(0.5, 4 / R), 0, 0, 0.55 * wa);
        if (w.eye > 0) {
          var ek = K.wCore * 1.8 * R / K.wR;
          k = this.glows.put(w.x, 1.5, w.y, 0, ek, 1, ek);
          this.glows.disc(k, CL.red, 0, 1.1, 1, 0.8 * wa * w.eye * (0.7 + 0.3 * Math.sin(tm * 4 + w.spin)));
        }
        this.krSpiral(SS, SL, w.x, w.y, R, w.spin, 3, 8, 4.4, wa, 0.6 * Math.max(0.65, R / K.wR));
        for (j = 0; j < (low ? 5 : 10); j++) {
          var mp = (tm * 0.9 + j / 10) % 1, mr = R * (1 - mp * 0.9), ma = j * 2.5 - mp * 6 - w.spin * 0.4;
          k = this.motes.put(w.x + Math.cos(ma) * mr, 2, w.y + Math.sin(ma) * mr, ma, 3, 3, 3);
          this.motes.tint(k, CL.foam, 1.2 * wa);
        }
      }
    }
    var B = F.bolt;
    if (B) {
      var bk = B.t / B.T, sd = B.sd + Math.floor(tm / 0.05), n = 9, top = 760;
      var fr = function (q) { var v = Math.sin((sd + q) * 127.1) * 43758.5453; return v - Math.floor(v); };
      var px = B.x + (fr(0) - 0.5) * 160, py = top, pz = B.y + (fr(20) - 0.5) * 60;
      for (j = 1; j <= n; j++) {
        var f = j / n, jx = j === n ? 0 : (fr(j) - 0.5) * 150 * (1 - 0.6 * f), jz = j === n ? 0 : (fr(j + 40) - 0.5) * 60 * (1 - f);
        var x = B.x + jx + 0.5, h = top * (1 - f), z = B.y + jz;
        k = this.motes.putSeg(px, py, pz, x, h, z, 3.5, 3.5);
        this.motes.tint(k, CL.white, 2.2);
        if (j % 2 === 0) this.halo(x, h, z, 70, CL.bolt, 0.6 * bk);
        if (j === 4 && fr(60) < 0.7) {
          var bxx = x + (fr(61) - 0.5) * 220, bh = h * 0.45, bz = z + (fr(62) - 0.5) * 80;
          k = this.motes.putSeg(x, h, z, bxx, bh, bz, 2.2, 2.2);
          this.motes.tint(k, CL.white, 1.8);
        }
        px = x; py = h; pz = z;
      }
      k = this.glows.put(B.x, 1.4, B.y, 0, 150, 1, 150);
      this.glows.disc(k, CL.flash, 0, 1.2, 1, 0.75 * bk);
      var rr = 30 + 140 * (1 - bk);
      k = this.rings.put(B.x, 1.8, B.y, 0, rr, 1, rr);
      this.rings.disc(k, CL.foam, Math.min(0.5, 6 / rr), 0, 0, 0.8 * bk);
    }
  },

  syncBosses: function (dt) {
    var id, used = {};
    var list = Game.enemies;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e.boss || !e.bd) continue;
      var bd = e.bd, c = this.bossMesh(bd), mid = e.mech || bd.id;
      used[bd.id] = true;
      var g = c.group, r = e.r, st = e.state;
      var zz = st === 'sleep', rise = st === 'rise';
      var hover = bd.id === 'phantom' ? r * 0.25 + Math.sin(Game.time * 2) * r * 0.08 : 0;
      var stomp = (bd.id === 'titan' || bd.id === 'crusher') && !zz ? Math.abs(Math.sin(Game.time * 4 + e.phase)) * r * 0.04 : 0;
      var sink = zz ? 0.32 : (rise ? 0.32 * e.riseT / CFG.boss.lair.rise : 0);
      g.visible = true;
      var ow = e.openT > 0 ? e.openW : '', tilt = 0, roll = 0;
      if (ow === 'stuck') { tilt = -0.32; roll = Math.sin(Game.time * 40) * 0.03; }
      else if (ow === 'dig') tilt = -0.22;
      else if (ow === 'stun' || ow === 'dizzy' || ow === 'snap' || ow === 'tired') roll = Math.sin(Game.time * 7) * 0.18;
      else if (ow === 'heat' || ow === 'cool') roll = Math.sin(Game.time * 31) * 0.025;
      else if (ow === 'sit') { tilt = 0.12; sink = Math.max(sink, 0.12); }
      else if (ow === 'empty') roll = Math.sin(Game.time * 3) * 0.1;
      var ms = r * (bd.mdl || 1);
      var deck = 0;
      if (this.theme === 'sea' && bd.id !== 'phantom' && bd.id !== 'stormer' && bd.id !== 'kraken' && !bd.water && !World.land(e.x, e.y)) {
        var rs = ms * 1.08;
        deck = rs * 0.3 + Math.sin(Game.time * 1.6 + e.phase) * 0.8;
        this.rafts.put(e.x, deck - rs * 0.3, e.y, -e.ang, rs, rs, rs);
      }
      g.position.set(e.x, hover + stomp - r * sink + (e.lift || 0) + deck, e.y);
      g.rotation.set(roll, -e.ang, tilt, 'YXZ');
      g.scale.set(ms, zz ? ms * (1 + 0.035 * Math.sin(Game.time * 1.7 + e.phase)) : ms, ms);
      if (e.flash > 0) c.mat.emissive.setScalar(e.inv ? 0.12 : 0.4);
      else if (ow === 'heat') c.mat.emissive.setRGB(0.55 + 0.2 * Math.sin(Game.time * 9), 0.16, 0.02);
      else if (e.inv) c.mat.emissive.copy(this.colInv || (this.colInv = Models.color('#b6e07a'))).multiplyScalar(0.18 + 0.06 * Math.sin(Game.time * 5));
      else if (e.qs) c.mat.emissive.copy(Models.color(bd.trim)).multiplyScalar(0.13 + 0.1 * Math.sin(Game.time * 14));
      else if (e.aim > 0 || e.shield > 0 || rise) c.mat.emissive.copy(Models.color(bd.trim)).multiplyScalar(0.22 + 0.14 * Math.sin(Game.time * 20));
      else if (zz) c.mat.emissive.copy(Models.color(bd.trim)).multiplyScalar(0.06 + 0.05 * Math.sin(Game.time * 1.7 + e.phase));
      else c.mat.emissive.setScalar(0);
      if (zz || rise || st === 'return') this.lair(e, rise ? e.riseT / CFG.boss.lair.rise : 1, st !== 'return');
      if (c.legs) this.queenStep(e, c, g, ms, dt);
      if (bd.water) this.syncWet(e, c, g, ms, dt);
      if (c.herm) this.syncHermit(e, c, g, ms);
      if (c.st) this.syncStormer(e, c);
      if (bd.id === 'kraken') this.syncKraken(e, c, g, ms);
      if (bd.map === 'forest') Forest.V.bossFx(this, e, c, g, ms, dt);

      if (c.spin) {
        var ax = c.spin.userData.axis;
        if (ax === 'x') c.spin.rotation.x += dt * (e.charge > 0 ? 30 : (e.aim > 0 ? 16 : 5));
        else if (ax === 'y') c.spin.rotation.y += dt * 1.5;
        else if (ax === 'beam' && e.beamA !== undefined) c.spin.rotation.y = -(e.beamA - e.ang);
      }

      for (var gi = 0; gi < c.ghosts.length; gi++) {
        var gh = c.ghosts[gi], tr = e.trail && e.trail[gi];
        gh.visible = !!tr;
        if (!tr) continue;
        gh.position.set(tr.x, hover, tr.y);
        gh.rotation.set(0, -tr.a, 0);
        gh.scale.set(r, r, r);
        gh.material.opacity = 0.06 + gi * 0.05;
      }
      if (bd.id === 'phantom') c.mat.opacity = ow === 'solid' ? 1 : 0.72;
      if (c.twin) {
        var tw = e.twin && !e.twin.dead ? e.twin : null;
        c.twin.visible = !!tw;
        if (tw) {
          c.twin.position.set(tw.x, hover, tw.y);
          c.twin.rotation.set(0, -tw.ang, 0);
          c.twin.scale.set(ms, ms, ms);
          var tg0 = this.glows.put(tw.x, 1, tw.y, 0, r * 2.6, 1, r * 2.6);
          this.glows.disc(tg0, Models.color(bd.trim), 0, 2.2, 1, 0.35);
        }
      }
      if (c.echo) {
        var ec = e.m && e.m.echo;
        c.echo.visible = !!ec;
        if (ec) {
          c.echo.position.set(ec.x, hover, ec.y);
          c.echo.rotation.set(0, -ec.ang, 0);
          c.echo.scale.set(ms, ms, ms);
          var eg = this.glows.put(ec.x, 1, ec.y, 0, r * 2.4, 1, r * 2.4);
          this.glows.disc(eg, Models.color(bd.trim), 0, 2.2, 1, ec.st === 2 ? 0.6 : 0.4);
        }
      }

      var s = this.shadows.put(e.x + r * 0.2, 0.6, e.y + r * 0.25, 0, r * 1.4, 1, r * 1.4);
      this.shadows.disc(s, null, 0, 1.0, 1, 0.55);
      var gl = this.glows.put(e.x, 1, e.y, 0, r * 2.6, 1, r * 2.6);
      this.glows.disc(gl, Models.color(e.mech ? Bosses.byId(e.mech).trim : bd.trim), 0, 2.2, 1, e.mech ? 0.5 : 0.35);

      if (mid === 'warden' && e.beamA !== undefined && st === 'fight') {
        var bw = Bosses.beamW, rin = (e.m && e.m.safe) || 0, wc = Models.color(bd.trim);
        if (rin) {
          var sr0 = this.rings.put(e.x, 1.8, e.y, 0, rin, 1, rin);
          this.rings.disc(sr0, this.colSafe || (this.colSafe = Models.color('#ffe0ee')), 5 / rin, 0, 0.06, 0.55 + 0.15 * Math.sin(Game.time * 4));
        }
        var bon = !(e.openT > 0) ? (e.aim > 0 ? 0.35 + 0.65 * (Math.sin(Game.time * 40) > 0 ? 1 : 0) : 1) : 0;
        for (var bi = 0; bon > 0 && bi < (e.beams || 1); bi++) {
          var ba = e.beamA + bi * Math.PI, cb = Math.cos(ba), sb = Math.sin(ba), L = e.beamLen - rin;
          var bx0 = e.x + cb * rin, by0 = e.y + sb * rin;
          var ex = e.x + cb * e.beamLen, ey = e.y + sb * e.beamLen;
          var s1 = this.strips.line(bx0, by0, ex, ey, bw * 1.15, 13);
          var bfd = -Math.min(L * 0.22, 90);
          this.strips.strip(s1, wc, L, bfd, 1, 0.8 * bon);
          var s2 = this.strips.line(bx0, by0, ex, ey, 9, 13.5);
          this.strips.strip(s2, Models.color('#ffe0ee'), L, bfd, 1, 0.95 * bon);
          var s3 = this.lines.line(bx0, by0, ex, ey, bw, 1.5);
          this.lines.strip(s3, wc, L, bfd, 1, 0.45 * bon);
        }
      }
      if (mid === 'crane') {
        var KC = Bosses.K.crane, cm = e.m || {}, cdj = cm.cd !== undefined ? cm.cd : KC.jib * 0.6, chk = cm.ch !== undefined ? cm.ch : 1;
        var cj = Math.cos(e.beamA), sj = Math.sin(e.beamA), jx = e.x + cj * cdj, jy = e.y + sj * cdj;
        var jh = ms * 3.58 + g.position.y, clh = 16 + chk * (jh - 84);
        var steel = this.colClaw || (this.colClaw = Models.color('#3a3f45'));
        var tk = this.debris.put(jx, jh - 5, jy, e.beamA, 30, 10, 24);
        this.debris.tint(tk, steel, 1);
        var ck = this.debris.put(jx, (jh - 8 + clh + 12) / 2, jy, 0, 2.5, Math.max(1, jh - 8 - clh - 12), 2.5);
        this.debris.tint(ck, steel, 0.8);
        var cw0 = this.debris.put(jx, clh + 8, jy, e.beamA, 26, 10, 26);
        this.debris.tint(cw0, steel, 1);
        for (var cjw = 0; cjw < 4; cjw++) {
          var cja = e.beamA + cjw * Math.PI / 2 + Math.PI / 4, open = cm.carry ? 6 : (e.mode === 1 ? 14 : 10);
          var cjk = this.debris.put(jx + Math.cos(cja) * open, clh - 4, jy + Math.sin(cja) * open, cja, 5, 20, 7);
          this.debris.tint(cjk, steel, 1.1);
        }
        if (e.mode === 1) this.halo(jx, clh + 8, jy, 22, Models.color(bd.trim), 0.7);
        if (cm.carry) {
          var cc0 = this.cargoCols || (this.cargoCols = [Models.color('#7a3424'), Models.color('#2f5560'), Models.color('#6b6a3a'), Models.color('#8a6a2f')]);
          var cbx = this.debris.put(jx, clh - 30, jy, e.beamA + Math.PI / 2, 110, 44, 48);
          this.debris.tint(cbx, cc0[((e.n1 | 0) + Math.floor(Game.time / 9)) % 4], 1);
        }
        var csd = this.shadows.put(jx, 0.6, jy, 0, cm.carry ? 56 : 24, 1, cm.carry ? 30 : 24);
        this.shadows.disc(csd, null, 0, 1.1, 1, 0.25 + 0.35 * (1 - chk));
      }
      if (mid === 'beacon' && e.m && e.m.L && st === 'fight' && !(e.openT > 0)) {
        var KB = Bosses.K.beacon, bc = this.markCol(bd.trim), bwc = this.colBeam || (this.colBeam = Models.color('#fff6cc'));
        var bon2 = e.m.warm > 0 ? (Math.sin(Game.time * 30) > 0 ? 0.35 : 0.12) : (e.aim > 0 ? 0.35 + 0.65 * (Math.sin(Game.time * 40) > 0 ? 1 : 0) : 1);
        for (var bk = 0; bk < (e.beams || 1); bk++) {
          var bba = e.beamA + bk * Math.PI, bcs = Math.cos(bba), bsn = Math.sin(bba), bL = e.m.L[bk], brin = e.r;
          var bx0b = e.x + bcs * brin, by0b = e.y + bsn * brin, bx1 = e.x + bcs * bL, by1 = e.y + bsn * bL;
          var bs1 = this.strips.line(bx0b, by0b, bx1, by1, KB.w * 1.15, 13);
          var bfe = bL < KB.len - 2 ? 0 : -90;
          this.strips.strip(bs1, bc, bL - brin, bfe, 1, 0.8 * bon2);
          var bs2 = this.strips.line(bx0b, by0b, bx1, by1, 9, 13.5);
          this.strips.strip(bs2, bwc, bL - brin, bfe, 1, 0.95 * bon2);
          var bs3 = this.lines.line(bx0b, by0b, bx1, by1, KB.w, 1.5);
          this.lines.strip(bs3, bc, bL - brin, bfe, 1, 0.45 * bon2);
          if (bL < KB.len - 2) {
            var bgl = this.glows.put(bx1, 1.6, by1, 0, 46, 1, 46);
            this.glows.disc(bgl, bc, 0, 1.4, 1, 0.7 * bon2);
            this.halo(bx1, 26, by1, 30, bwc, 0.6 * bon2);
          }
        }
        this.halo(e.x, ms * 3.32, e.y, ms * 0.7, bc, 0.9 * bon2);
      }
      if (e.aim > 0 && (mid === 'driller' || (mid === 'lancer' && e.mode !== 1))) {
        var al = mid === 'lancer' ? 250 : (e.m && e.m.x) || 700;
        var tc0 = Models.color(bd.trim);
        var l = this.lines.line(e.x, e.y, e.x + Math.cos(e.chargeAng) * al, e.y + Math.sin(e.chargeAng) * al, 8, 2);
        this.lines.strip(l, tc0, al, 24, 0, 0.6);
        if (mid === 'driller') {
          var lw = this.lines.line(e.x, e.y, e.x + Math.cos(e.chargeAng) * al, e.y + Math.sin(e.chargeAng) * al, e.r * 1.6, 1.6);
          this.lines.strip(lw, tc0, al, -al * 0.22, 2, 0.3);
          if (e.m.y) {
            var hx = e.x + Math.cos(e.chargeAng) * (al - 10), hy = e.y + Math.sin(e.chargeAng) * (al - 10);
            for (var xi = 0; xi < 2; xi++) {
              var xa = e.chargeAng + Math.PI / 4 + xi * Math.PI / 2;
              var xl = this.strips.line(hx - Math.cos(xa) * 34, hy - Math.sin(xa) * 34, hx + Math.cos(xa) * 34, hy + Math.sin(xa) * 34, 10, 2.5);
              this.strips.strip(xl, tc0, 68, 0, 1, 0.9);
            }
          }
        }
      }
      if (e.openT > 0 && e.openK > 1) {
        var gold = this.colOpen || (this.colOpen = Models.color('#ffd27d'));
        var orr = r + 22 + 6 * Math.sin(Game.time * 10);
        var og = this.rings.put(e.x, 2.2, e.y, 0, orr, 1, orr);
        this.rings.disc(og, gold, 7 / orr, 0, 0.08, 0.85);
        if (ow === 'heat' || ow === 'stuck' || ow === 'dig' || ow === 'cool' || ow === 'sit') {
          var smk = ow === 'heat' || ow === 'cool' ? (this.colSteam || (this.colSteam = Models.color('#d9d2c8'))) : (this.colDust || (this.colDust = Models.color('#c9b08a')));
          for (var pm = 0; pm < 5; pm++) {
            var pph = (Game.time * 0.9 + pm * 0.2) % 1, pa = pm * 1.7 + e.phase, psz = 5 + pph * 8;
            var pk = this.motes.put(e.x + Math.cos(pa) * r * 0.5, r * 1.2 + pph * 70, e.y + Math.sin(pa) * r * 0.5, pph * 4, psz, psz, psz);
            this.motes.tint(pk, smk, 0.9 * (1 - pph));
          }
        } else {
          for (var st3 = 0; st3 < 3; st3++) {
            var sa3 = Game.time * 5 + st3 * 2.09;
            var sk3 = this.motes.put(e.x + Math.cos(sa3) * r * 0.7, r * 2.3, e.y + Math.sin(sa3) * r * 0.7, sa3, 6, 6, 6);
            this.motes.tint(sk3, gold, 1.6);
          }
        }
      }
      if (e.pyl && e.pyl.length && mid === 'weaver') {
        var tg = Models.color(bd.trim);
        for (var pi = 0; pi < e.pyl.length; pi++) {
          var py = e.pyl[pi];
          if (py.dead) continue;
          var ps = this.strips.line(py.x, py.y, e.x, e.y, 7, 24);
          this.strips.strip(ps, tg, U.dist(py.x, py.y, e.x, e.y), 0, 1, 0.55 + 0.25 * Math.sin(Game.time * 6 + pi));
          var pw2 = this.shockwalls.put(py.x, 0, py.y, 0, 14, 120, 14);
          this.shockwalls.wall(pw2, tg, 0.35);
        }
      }
      if (e.tie > 0 || (mid === 'weaver' && e.ph > 0 && e.aim > 0)) {
        var pl = Game.player, tg2 = Models.color(bd.trim), dl = U.dist(e.x, e.y, pl.x, pl.y);
        var ts = this.strips.line(e.x, e.y, pl.x, pl.y, e.tie > 0 ? 9 : 4, 20);
        this.strips.strip(ts, tg2, dl, e.tie > 0 ? 0 : 30, 1, e.tie > 0 ? 0.9 : 0.5 + 0.4 * Math.sin(Game.time * 30));
      }
      if (e.shield > 0) {
        var sr = this.rings.put(e.x, 3, e.y, 0, r + 14, 1, r + 14);
        this.rings.disc(sr, Models.color('#b79ad6'), 4 / (r + 14), 0, 0, 0.8);
        var sg = this.glows.put(e.x, 2, e.y, 0, r + 16, 1, r + 16);
        this.glows.disc(sg, Models.color('#b79ad6'), 0, 0.6, 1, 0.25);
      }
    }
    for (id in this.bossMeshes) {
      if (used[id]) continue;
      var bm = this.bossMeshes[id];
      bm.group.visible = false;
      if (bm.twin) bm.twin.visible = false;
      if (bm.echo) bm.echo.visible = false;
      if (bm.herm) { bm.herm.fly.visible = false; bm.herm.arrow.visible = false; }
      for (var q = 0; q < bm.ghosts.length; q++) bm.ghosts[q].visible = false;
    }
  },

  hermMesh: function (c, main) {
    var mk = function (kind, mat, glow) {
      var s = Models.shell(kind), gr = new THREE.Group(), m0 = new THREE.Mesh(s.geo, mat);
      m0.castShadow = true;
      gr.add(m0);
      if (s.glow) gr.add(new THREE.Mesh(s.glow, glow));
      gr.visible = false;
      return gr;
    };
    var H = { back: {}, top: {}, main: main, fly: new THREE.Group(), flyK: {} };
    var ks = ['barrel', 'bell', 'mine'];
    for (var i = 0; i < ks.length; i++) {
      var k = ks[i];
      H.back[k] = mk(k, c.mat, this.matGlow); c.group.add(H.back[k]);
      H.top[k] = mk(k, c.mat, this.matGlow); c.group.add(H.top[k]);
      H.flyK[k] = mk(k, this.matLit, this.matGlow); H.fly.add(H.flyK[k]); H.flyK[k].visible = true;
    }
    H.fly.visible = false;
    this.scene.add(H.fly);
    var am = new THREE.MeshBasicMaterial({ color: Models.color(Bosses.K.hermit.arrowC), transparent: true, opacity: 0.95, depthTest: false });
    H.arrow = new THREE.Group();
    var head = new THREE.Mesh(new THREE.ConeGeometry(15, 24, 4), am);
    head.rotation.x = Math.PI; head.position.y = 12;
    var shaft = new THREE.Mesh(new THREE.BoxGeometry(9, 22, 9), am);
    shaft.position.y = 34;
    H.arrow.add(head); H.arrow.add(shaft);
    H.arrow.renderOrder = 9; head.renderOrder = 9; shaft.renderOrder = 9;
    H.arrow.visible = false;
    this.scene.add(H.arrow);
    c.herm = H;
  },
  sqMesh: function (c) {
    var f = Models.sqFan(), at = Models.SQ_FAN;
    c.fans = [];
    for (var s = -1; s <= 1; s += 2) {
      var gr = new THREE.Group(), m0 = new THREE.Mesh(f.geo, c.mat);
      m0.castShadow = true;
      gr.add(m0);
      if (f.glow) gr.add(new THREE.Mesh(f.glow, this.matGlow));
      gr.position.set(at[0], at[1], s * at[2]);
      c.group.add(gr);
      c.fans.push(gr);
    }
  },
  syncSquall: function (e, c, g, ms, dt) {
    var m = e.m || {}, fan = m.fan || 0.12, at = Models.SQ_FAN, t = Game.time, i, k;
    if (c.fans) for (i = 0; i < c.fans.length; i++) c.fans[i].rotation.x += dt * (4 + 40 * fan) * (i ? 1 : -1);
    if (fan < 0.3) return;
    var ca = Math.cos(e.ang), sa = Math.sin(e.ang), foam = this.foamCol || (this.foamCol = Models.color('#e8fbff'));
    var col = this.markCol(e.blow ? '#ffd27d' : '#ffffff');
    for (var s = -1; s <= 1; s += 2) {
      var fx = e.x + (ca * at[0] - sa * s * at[2]) * ms, fy = e.y + (sa * at[0] + ca * s * at[2]) * ms, fh = g.position.y + at[1] * ms;
      this.halo(fx, fh, fy, ms * 0.75, col, e.blow ? 0.55 + 0.2 * Math.sin(t * 30) : 0.35 * fan);
      if (!e.blow) continue;
      for (i = 0; i < 4; i++) {
        var q = (t * 3 + i * 0.25 + s * 0.1) % 1, dd = ms * (0.6 + q * 3);
        k = this.motes.put(fx - ca * dd, fh * (1 - q * 0.8), fy - sa * dd, i, 5, 5, 5);
        this.motes.tint(k, foam, 1.3 * (1 - q));
      }
    }
  },
  syncGust: function () {
    var B = Bosses, K = B.K.squall, t = Game.time, white = this.markCol('#ffffff'), blue = this.markCol(K.c), i, j, k;
    var foam = this.foamCol || (this.foamCol = Models.color('#e8fbff')), T = this.cosB.tails || this.cosMake('tails');
    for (i = 0; i < B.winds.length; i++) {
      var w = B.winds[i], on = w.t <= 0, wk = on ? Math.min(1, w.live / 0.4) : 1 - w.t / (w.sw ? K.swTell : K.windTell);
      if (w.sw) {
        var R = w.r;
        k = this.rings.put(w.x, 1.8, w.y, 0, R, 1, R);
        this.rings.disc(k, white, Math.min(0.5, 6 / R), 0, on ? 0.07 : 0.03, (on ? 0.7 : 0.4) * wk);
        k = this.rings.put(w.x, 1.6, w.y, 0, R - 12, 1, R - 12);
        this.rings.disc(k, blue, Math.min(0.5, 4 / R), 0, 0, 0.45 * wk);
        for (j = 0; j < 22; j++) {
          var sr = w.o.r + 30 + ((j * 0.618) % 1) * (R - w.o.r - 40), sa0 = j * 2.4 + t * w.spin * (on ? 260 : 80) / sr, sl = (on ? 70 : 30) / sr;
          var a1 = sa0 - w.spin * sl;
          k = T.line(w.x + Math.cos(a1) * sr, w.y + Math.sin(a1) * sr, w.x + Math.cos(sa0) * sr, w.y + Math.sin(sa0) * sr, 5, 6 + (j % 3) * 5);
          T.strip(k, white, sl * sr, 0, 1, (on ? 0.85 : 0.35) * wk);
        }
        continue;
      }
      var ca = Math.cos(w.a), sa = Math.sin(w.a), x0 = w.o.r * 0.8, hw = w.w / 2, L = w.len - x0;
      k = this.lines.line(w.x + ca * x0, w.y + sa * x0, w.x + ca * w.len, w.y + sa * w.len, w.w, 1.5);
      this.lines.strip(k, white, L, -L * 0.35, 0, (on ? 0.14 : 0.07) * wk);
      for (var es = -1; es <= 1; es += 2) {
        var ex = -sa * hw * es, ey = ca * hw * es;
        k = this.lines.line(w.x + ca * x0 + ex, w.y + sa * x0 + ey, w.x + ca * w.len + ex, w.y + sa * w.len + ey, 6, 2.4);
        this.lines.strip(k, white, L, 30, 0, (on ? 0.75 : 0.4 + 0.3 * Math.sin(t * 20)) * wk);
      }
      for (j = 0; j < 18; j++) {
        var f = (j * 0.618 + t * (on ? 1.1 : 0.25)) % 1, sx = x0 + f * L, sy = (((j * 0.377) % 1) * 2 - 1) * hw * 0.9, sl2 = on ? 80 : 36;
        var px = w.x + ca * sx - sa * sy, py = w.y + sa * sx + ca * sy;
        k = T.line(px, py, px + ca * sl2, py + sa * sl2, 5, 8 + (j % 4) * 6);
        T.strip(k, white, sl2, 0, 1, Math.sin(f * Math.PI) * (on ? 0.9 : 0.45) * wk);
      }
    }
    for (i = 0; i < B.kegs.length; i++) {
      var kg = B.kegs[i], bob = Math.sin(t * 3 + i) * 1.5 - 1;
      k = this.xbarrels.put(kg.x, bob, kg.y, t * 2 + i, 20, 20, 20);
      this.xbarrels.tint(k, white, kg.fuse > 0 || Math.sin(t * 12 + i) > 0.6 ? 3 : 1);
      k = this.rings.put(kg.x, 1.7, kg.y, 0, K.kegWarn, 1, K.kegWarn);
      this.rings.disc(k, blue, Math.min(0.5, 5 / K.kegWarn), 0, 0.08, 0.6);
      k = this.rings.put(kg.x, 1.2, kg.y, 0, 18, 1, 18);
      this.rings.disc(k, foam, 0.3, 0, 0, 0.5);
    }
    if (B.surges.length) {
      var SW = this.cosB.surge || this.cosMake('surge'), wv = this.markCol('#7fd0ff');
      for (i = 0; i < B.surges.length; i++) {
        var s = B.surges[i], c2 = Math.cos(s.a), s2 = Math.sin(s.a), cx = s.x + c2 * s.d, cy = s.y + s2 * s.d, hx = -s2 * s.half, hy = c2 * s.half;
        if (s.pre > 0) {
          var pk = 1 - s.pre / K.valTell;
          k = this.lines.line(cx - hx, cy - hy, cx + hx, cy + hy, s.band, 1.8);
          this.lines.strip(k, blue, s.half * 2, -s.half * 0.4, 2, 0.3 + 0.4 * pk);
          k = this.lines.line(cx, cy, cx + c2 * K.valMax, cy + s2 * K.valMax, s.half * 2, 1.5);
          this.lines.strip(k, blue, K.valMax, -K.valMax * 0.6, 0, 0.06 + 0.08 * pk);
          k = SW.put(cx, 0, cy, s.a + Math.PI / 2, s.half * 2, 6 + 24 * pk, 1);
          SW.wall(k, foam, 0.5 * pk);
          continue;
        }
        var fx2 = cx + c2 * s.band * 0.95, fy2 = cy + s2 * s.band * 0.95;
        k = this.lines.line(fx2 - hx, fy2 - hy, fx2 + hx, fy2 + hy, s.band * 1.2, 1.6);
        this.lines.strip(k, this.markCol('#06243d'), s.half * 2, -s.half * 0.4, 2, 0.5);
        k = this.lines.line(cx - hx, cy - hy, cx + hx, cy + hy, s.band * 1.5, 1.8);
        this.lines.strip(k, this.markCol('#5cc8ff'), s.half * 2, -s.half * 0.4, 2, 0.65);
        k = SW.put(cx, 0, cy, s.a + Math.PI / 2, s.half * 2, 70, 1);
        SW.wall(k, wv, 0.9);
        k = SW.put(cx - c2 * 8, 0, cy - s2 * 8, s.a + Math.PI / 2, s.half * 2, 46, 1);
        SW.wall(k, this.markCol('#1f8ad6'), 0.7);
        for (j = 0; j < 26; j++) {
          var q = (t * 2.2 + j * 0.37) % 1, off = (((j * 0.618) % 1) * 2 - 1) * s.half * 0.97;
          k = this.motes.put(cx - s2 * off + c2 * (4 + q * 14), 34 + q * 26, cy + c2 * off + s2 * (4 + q * 14), j, 9, 9, 9);
          this.motes.tint(k, foam, 1.5 * (1 - q * 0.7));
        }
      }
    }
    var BL = Game.bullets, n = 0;
    for (i = 0; i < BL.length && n < 24; i++) {
      var b = BL[i];
      if (!b.wp || t - b.wT > 0.15) continue;
      n++;
      var px0 = b.wp[0], py0 = b.wp[1], wl = b.wp.length;
      for (j = 2; j <= wl; j += 2) {
        var px1 = j < wl ? b.wp[j] : b.x, py1 = j < wl ? b.wp[j + 1] : b.y;
        var sl3 = Math.sqrt((px1 - px0) * (px1 - px0) + (py1 - py0) * (py1 - py0)) || 1;
        k = T.line(px0, py0, px1, py1, 4, 13);
        T.strip(k, white, sl3, 0, 1, 0.25 + 0.5 * j / wl);
        px0 = px1; py0 = py1;
      }
    }
  },
  syncTanker: function (e, g, ms) {
    var K = Bosses.K.tanker, t = Game.time, ca = Math.cos(e.ang), sa = Math.sin(e.ang), i, k, tell = 0, TQ = Bosses.torches;
    for (i = 0; i < TQ.length; i++) if (TQ[i].o === e) tell = TQ[i].fired ? 1 : 1 - TQ[i].t / K.torchTell;
    var C = this.tkCol || (this.tkCol = { fire: Models.color(K.c), hot: Models.color('#fff0a0'), smoke: Models.color('#5e5a56'), red: Models.color('#ff2a2a') });
    var tx = e.x + ca * e.r * K.torchX, ty = e.y + sa * e.r * K.torchX, th = g.position.y + ms * 2.35;
    this.halo(tx, th, ty, ms * (0.4 + 0.7 * tell), C.fire, 0.45 + 0.45 * tell + 0.1 * Math.sin(t * 23));
    var nf = 3 + Math.round(5 * tell);
    for (i = 0; i < nf; i++) {
      var q = (t * (2.4 + tell) + i * 0.29) % 1, jx = Math.sin(i * 2.3 + t * 7) * 3;
      var sz = (6 + 7 * tell) * (1 - q * 0.7);
      k = this.motes.put(tx + jx - ca * q * 6, th + q * (16 + 40 * tell), ty + Math.cos(i * 1.7 + t * 6) * 3 - sa * q * 6, i + t, sz, sz, sz);
      this.motes.tint(k, q < 0.35 ? C.hot : C.fire, 1.6 * (1 - q * 0.6));
    }
    var fx = e.x - ca * ms * 1.72, fy = e.y - sa * ms * 1.72, fh = g.position.y + ms * 1.72;
    for (i = 0; i < 3; i++) {
      var sq = (t * 0.7 + i / 3) % 1, ss = (5 + 8 * sq) * (1 - sq * 0.4);
      k = this.motes.put(fx - ca * sq * 30, fh + sq * 46, fy - sa * sq * 30, i + sq * 3, ss, ss, ss);
      this.motes.tint(k, C.smoke, 0.9 - sq * 0.4);
    }
    if (e.openT > 0 && e.openW === 'alarm') {
      var on = Math.sin(t * 14) > 0, ax = e.x - ca * ms * 1.38, ay = e.y - sa * ms * 1.38;
      this.halo(ax, g.position.y + ms * 1.45, ay, ms * (on ? 1.1 : 0.6), C.red, on ? 0.95 : 0.3);
      k = this.glows.put(e.x, 1.6, e.y, 0, e.r * 1.6, 1, e.r * 1.6);
      this.glows.disc(k, C.red, 0, 1.5, 0.6, on ? 0.35 : 0.1);
    }
    if (e.oilB > t) {
      for (i = 0; i < 7; i++) {
        var bq = (t * 2 + i * 0.37) % 1, bx = (i / 3 - 1) * ms * 1.2, bs = 9 * (1 - bq * 0.6);
        k = this.motes.put(e.x + ca * bx + Math.sin(i * 3.1) * 8, g.position.y + ms * 0.7 + bq * 40, e.y + sa * bx + Math.cos(i * 2.7) * 8, i + t, bs, bs, bs);
        this.motes.tint(k, bq < 0.3 ? C.hot : C.fire, 1.5 * (1 - bq));
      }
    }
  },
  syncOils: function (L) {
    var B = Bosses, t = Game.time, O = this.cosB.oils || this.cosMake('oils'), i, j, k;
    O.mesh.material.uniforms.uTime.value = t;
    var C = this.tkCol || (this.tkCol = { fire: Models.color('#ffa21c'), hot: Models.color('#fff0a0'), smoke: Models.color('#5e5a56'), red: Models.color('#ff2a2a') });
    var low = Save.data.set.low;
    for (i = 0; i < L.length; i++) {
      if (World.sea && L[i].src === 'boom') { this.syncBoil(L[i]); continue; }
      var o = L[i], tv = o.src === 'tire' ? Spells.N.tire : null, tw = tv ? tv.vw : 1, S = o.r * o.ext, al = (o.fade > 0 ? o.fade / o.fT : 1) * (tv ? 0.75 * tv.va : o.src ? 0.75 : 1), ht = B.oilHeat(o);
      k = O.put(o.x, 0.8 + (o.n % 9) * 0.03, o.y, tv ? o.a || 0 : 0, S, 1, S * tw);
      O.set(k, o, al, ht, S);
      if (ht <= 0) continue;
      var reach = Math.min(1, o.f / (o.r * 2)), gx = o.ix + (o.x - o.ix) * reach, gy = o.iy + (o.y - o.iy) * reach, gr = Math.min(S, Math.max(12, o.f)) * 1.15 * tw;
      k = this.glows.put(gx, 2.2, gy, 0, gr, 1, gr);
      this.glows.disc(k, C.fire, 0, 1.3, 0.8, (0.5 + 0.1 * Math.sin(t * 19 + i)) * ht * al);
      if (low) continue;
      var nf = tv ? 3 : o.src ? 4 : (o.own ? 1 : 5), big = !o.own || o.src;
      for (j = 0; j < nf; j++) {
        var u = ((j * 0.618 + o.n * 0.37) % 1) * reach, ang = j * 2.4 + o.n, rr = o.r * 0.55 * tw * ((j * 0.41 + 0.2) % 1);
        var px = o.ix + (o.x - o.ix) * u + Math.cos(ang) * rr, py = o.iy + (o.y - o.iy) * u + Math.sin(ang) * rr;
        if (!B.oilIn(o, px, py, -4) || U.dist2(px, py, o.ix, o.iy) > o.f * o.f) continue;
        var q = (t * 1.7 + j * 0.27 + o.n * 0.13) % 1, fs = (tv ? 7 : big ? 9 : 6) * (1 - q * 0.65) + 2;
        k = this.motes.put(px, 3 + q * (big ? 32 : 18), py, j + t * 2, fs, fs * 1.3, fs);
        this.motes.tint(k, q < 0.3 ? C.hot : C.fire, 1.6 * (1 - q * 0.7) * ht);
      }
    }
  },
  syncBoil: function (o) {
    var t = Game.time, W = this.foamCol || (this.foamCol = Models.color('#e8fbff')), C = this.markCol('#bfeaf6'), low = Save.data.set.low, j, k, x, y;
    var F = this.cosB.boil || this.cosMake('boil');
    var al = o.fade > 0 ? o.fade / o.fT : 1, S = Math.max(4, Math.min(o.f, o.r * o.ext)), lift = 1 + (o.n % 9) * 0.03;
    if (o.dry) return this.syncSteam(o, S, al, W, low);
    k = F.put(o.x, lift, o.y, 0, S * 1.05, 1, S * 1.05);
    F.disc(k, C, 0, 0.9, 1, 0.6 * al);
    for (j = 0; j < (low ? 7 : 13); j++) {
      var fa = j * 0.4833 + o.n + Math.sin(t * 0.8 + j) * 0.12, fr = S * (0.8 + 0.12 * Math.sin(t * 3.1 + j * 2.3)), fs = S * (0.17 + 0.09 * Math.sin(j * 5.7) + 0.04 * Math.sin(t * 7 + j));
      if (low) fa = j * 0.8976 + o.n;
      k = F.put(o.x + Math.cos(fa) * fr, lift + 0.2, o.y + Math.sin(fa) * fr, 0, fs, 1, fs);
      F.disc(k, W, 0, 1.1, 1, 0.55 * al);
    }
    for (j = 0; j < (low ? 5 : 12); j++) {
      var v = t * (1.6 + (j % 3) * 0.3) + j * 0.37 + o.n * 0.13, q = v % 1, a = j * 2.4 + o.n + Math.floor(v) * 1.7, d = S * (0.08 + 0.72 * ((j * 0.41 + 0.2) % 1));
      x = o.x + Math.cos(a) * d; y = o.y + Math.sin(a) * d;
      var pop = q > 0.7, br = pop ? 7 + 16 * (q - 0.7) : 2 + 7 * q;
      k = F.put(x, lift + 0.5, y, 0, br, 1, br);
      F.disc(k, W, pop ? 0.16 : 0.24, 0, pop ? 0 : 0.45, (pop ? 3 * (1 - q) : 0.85) * al);
    }
    if (low) return;
    for (j = 0; j < 3; j++) {
      var dv = t * 1.9 + j * 0.33 + o.n * 0.21, dq = dv % 1, da = j * 2.1 + Math.floor(dv) * 2.4 + o.n, dr = S * (0.2 + 0.5 * dq);
      k = this.motes.put(o.x + Math.cos(da) * dr, 2 + 60 * dq * (1 - dq), o.y + Math.sin(da) * dr, dv * 5, 2.4, 2.4, 2.4);
      this.motes.tint(k, W, 1.1);
    }
    for (j = 0; j < 5; j++) {
      var u = (t * 0.55 + j * 0.2 + o.n * 0.17) % 1, sa = j * 1.9 + o.n;
      this.halo(o.x + Math.cos(sa) * S * 0.45 + u * 14, 6 + u * 62, o.y + Math.sin(sa) * S * 0.45, S * (0.35 + 0.55 * u), W, 0.34 * Math.sin(Math.pow(u, 0.6) * 3.14) * al);
    }
    if (o.b < 0.7) for (j = 0; j < 7; j++) {
      var h = o.b / 0.7, z = j / 6;
      this.halo(o.x + Math.sin(j * 2.6 + t * 4) * 4, 4 + z * 120 * Math.min(1, h * 2.4), o.y, S * (0.36 + 0.34 * z + 0.3 * h), W, 0.22 * (1 - h) * (1 - z * 0.45));
    }
  },
  syncSteam: function (o, S, al, W, low) {
    var t = Game.time, j, n = low ? 6 : 12, C = this.stC || (this.stC = Models.color('#9fe4ff'));
    j = this.rings.put(o.x, 5, o.y, 0, S, 1, S); if (j >= 0) this.rings.disc(j, this.stD || (this.stD = Models.color('#1f4a5c')), 0.05, 0, 0.85, 0.6 * al);
    j = this.rings.put(o.x, 5.6, o.y, 0, S, 1, S); if (j >= 0) this.rings.disc(j, C, Math.min(0.5, 4 / S), 0, 0.05, 0.55 * al);
    for (j = 0; j < n; j++) {
      var a = j * 2.4 + o.n + t * (j % 2 ? 0.5 : -0.4), d = S * (0.15 + 0.62 * ((j * 0.41 + 0.2) % 1)), q = (t * 0.7 + j * 0.37) % 1;
      this.halo(o.x + Math.cos(a) * d, 5 + 16 * q, o.y + Math.sin(a) * d, S * (0.3 + 0.26 * q), j % 3 ? W : C, 0.42 * Math.sin(q * 3.14) * al);
    }
    if (o.b < 0.7) for (j = 0; j < 6; j++) {
      var h = o.b / 0.7, z = j / 5;
      this.halo(o.x + Math.sin(j * 2.6 + t * 4) * 4, 4 + z * 110 * Math.min(1, h * 2.4), o.y, S * (0.34 + 0.34 * z + 0.3 * h), W, 0.22 * (1 - h) * (1 - z * 0.45));
    }
  },
  syncTorches: function () {
    var B = Bosses, K = B.K.tanker, t = Game.time, TQ = B.torches, i, j, k;
    var C = this.tkCol || (this.tkCol = { fire: Models.color('#ffa21c'), hot: Models.color('#fff0a0'), smoke: Models.color('#5e5a56'), red: Models.color('#ff2a2a') });
    var beamC = this.markCol('#ff6a14'), ringC = this.markCol('#ffe08a');
    for (i = 0; i < TQ.length; i++) {
      var tq = TQ[i], e = tq.o, T = B.tankTorchPt(e), H = e.r * K.torchH + 6;
      if (!tq.fired) {
        var tk = 1 - tq.t / K.torchTell, al = 0.35 + 0.55 * tk;
        k = this.lines.putSeg(T.x, H, T.y, tq.tx, 2.5, tq.ty, 7);
        this.lines.strip(k, C.fire, U.dist(T.x, T.y, tq.tx, tq.ty), 22, 0, al);
        var rr = 18 + 26 * (1 - tk);
        k = this.rings.put(tq.tx, 2, tq.ty, 0, rr, 1, rr);
        this.rings.disc(k, ringC, Math.min(0.5, 5 / rr), 0, 0.12, 0.6 + 0.4 * tk);
        k = this.glows.put(tq.tx, 2.2, tq.ty, 0, 22, 1, 22);
        this.glows.disc(k, C.fire, 0, 1.3, 0.8, 0.3 + 0.5 * tk);
        continue;
      }
      var bk = Math.min(1, tq.beam / K.beamT * 2), len = U.dist(T.x, T.y, tq.tx, tq.ty) + H;
      k = this.strips.putSeg(T.x, H, T.y, tq.tx, 3, tq.ty, 48 + 8 * Math.sin(t * 40));
      this.strips.strip(k, beamC, len, 0, 1, 0.95 * bk);
      k = this.strips.putSeg(T.x, H, T.y, tq.tx, 3, tq.ty, 18);
      this.strips.strip(k, ringC, len, 0, 1, bk);
      for (j = 0; j < 8; j++) {
        var gf = (j + 0.5) / 8, gr = 12 + 30 * gf;
        k = this.glows.put(T.x + (tq.tx - T.x) * gf, H + (3 - H) * gf, T.y + (tq.ty - T.y) * gf, 0, gr, 1, gr);
        this.glows.disc(k, C.fire, 0, 1.4, 0.8, 0.45 * bk);
      }
      for (j = 0; j < 12; j++) {
        var f = (t * 3.2 + j / 12) % 1, ms2 = 6 + 9 * f;
        k = this.motes.put(T.x + (tq.tx - T.x) * f + Math.sin(j * 2.1 + t * 9) * 6, H + (3 - H) * f + Math.sin(f * Math.PI) * 26, T.y + (tq.ty - T.y) * f + Math.cos(j * 1.9 + t * 8) * 6, j + t * 3, ms2, ms2, ms2);
        this.motes.tint(k, f < 0.4 ? C.hot : C.fire, 1.7 * bk);
      }
      k = this.glows.put(tq.tx, 2.4, tq.ty, 0, 60, 1, 60);
      this.glows.disc(k, C.fire, 0, 1.2, 0.9, 0.8 * bk);
      this.halo(tq.tx, 20, tq.ty, 50, C.hot, 0.7 * bk);
    }
  },
  stMesh: function (c) {
    var mat = new THREE.MeshBasicMaterial({ color: Models.color('#9a84ff').clone() });
    var ring = new THREE.Mesh(Models.T(0.48, 0.035, 4, 24), mat), ball = new THREE.Mesh(Models.S(0.09, 6, 4), mat);
    ring.rotation.x = Math.PI / 2; ring.position.set(-0.2, 2.52, 0);
    ball.position.set(-0.2, 2.42, 0);
    c.group.add(ring); c.group.add(ball);
    c.st = { mat: mat };
  },
  syncStormer: function (e, c) {
    var B = Bosses, K = B.K.stormer, t = Game.time, over = e.openW === 'over' && e.openT > 0, k;
    var C = this.stCol || (this.stCol = { v: Models.color(K.col), hot: Models.color(K.hot), o: Models.color('#ff8a3a'), dim: Models.color('#3a2f55'), smoke: Models.color('#4a4642') });
    var live = 0, tel = 0;
    for (var i = 0; i < B.zaps.length; i++) {
      var z = B.zaps[i];
      if (z.o !== e) continue;
      if (z.t > 0) tel = Math.max(tel, 1 - z.t / z.T); else live = Math.max(live, 0.6 + 0.4 * z.fl);
    }
    var fl = B.stormFl(e);
    if (over) c.st.mat.color.copy(C.o).multiplyScalar(Math.sin(t * 30) > 0 ? 1 : 0.35);
    else c.st.mat.color.copy(C.v).lerp(C.hot, Math.max(fl, live * 0.6, tel * (Math.sin(t * 40) > 0 ? 0.5 : 0))).multiplyScalar(0.75 + 0.25 * Math.sin(t * 4));
    if (!(e.flash > 0) && (fl > 0 || live > 0)) c.mat.emissive.copy(C.v).multiplyScalar(0.45 * fl + 0.18 * live * (Math.sin(t * 47) > 0 ? 1 : 0.5));
    var ms = e.r * (e.bd.mdl || 1), ca = Math.cos(e.ang), sa = Math.sin(e.ang), tx = e.x - 0.2 * ms * ca, ty = e.y - 0.2 * ms * sa, th = 2.45 * ms;
    if (over && !Save.data.set.low) {
      for (var j = 0; j < 6; j++) {
        var q = (t * 0.9 + j / 6) % 1, sz = 10 + 22 * q;
        k = this.motes.put(tx + Math.sin(j * 2.3 + t) * 14 * q, th + q * 90, ty + Math.cos(j * 1.7 + t) * 14 * q, j + t, sz, sz, sz);
        this.motes.tint(k, C.smoke, 0.9 * (1 - q));
      }
      k = this.glows.put(tx, th, ty, 0, 60, 1, 60);
      this.glows.disc(k, C.o, 0, 1.3, 0.8, 0.5 + 0.3 * Math.sin(t * 30));
    } else this.halo(tx, th + 8, ty, 34 + 30 * Math.max(fl, live * 0.5), C.v, 0.35 + 0.5 * Math.max(fl, live * 0.6, tel * 0.4));
  },
  stSurf: function (a) {
    var S = a.ring + 10, N = 512, k = N / (2 * S), i;
    if (!this.stS) {
      var geo = new THREE.PlaneGeometry(1, 1);
      geo.rotateX(-Math.PI / 2);
      var mat = new THREE.ShaderMaterial({
        uniforms: { uMask: { value: null }, uW: { value: new THREE.Vector2() }, uL: { value: new THREE.Vector2() }, uT: { value: 0 },
          uCol: { value: Models.color(Bosses.K.stormer.col).clone() }, uHot: { value: Models.color(Bosses.K.stormer.hot).clone() }, uS: { value: 18 } },
        vertexShader: 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: [
          'uniform sampler2D uMask;',
          'uniform vec2 uW;',
          'uniform vec2 uL;',
          'uniform float uT;',
          'uniform float uS;',
          'uniform vec3 uCol;',
          'uniform vec3 uHot;',
          'varying vec2 vUv;',
          'float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
          'float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
          '  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }',
          'void main() {',
          '  vec4 m = texture2D(uMask, vUv);',
          '  if (m.g < 0.02) discard;',
          '  float wS = (1.0 - m.r) * m.g, lS = m.r * m.g;',
          '  float tel = wS * uW.x + lS * uL.x, live = wS * uW.y + lS * uL.y;',
          '  if (tel + live < 0.01) discard;',
          '  vec2 p = vUv * uS;',
          '  float st = floor(uT * 14.0);',
          '  float c1 = 1.0 - smoothstep(0.0, 0.04, abs(n(p + vec2(st * 1.7, st * 0.9)) - 0.5));',
          '  float c2 = 1.0 - smoothstep(0.0, 0.035, abs(n(p * 2.3 + vec2(-st * 1.1, st * 2.3)) - 0.5));',
          '  float cr = max(c1, c2 * 0.7);',
          '  float spot = step(0.62 - 0.32 * tel, n(p * 0.45 + vec2(st * 0.37, -st * 0.21)));',
          '  float edge = 1.0 - abs(m.b - 0.5) * 2.0;',
          '  float a = tel * (0.10 + 0.6 * cr * spot) + live * (0.32 + 0.6 * cr) + edge * m.g * max(tel * 0.45, live * 0.7);',
          '  gl_FragColor = vec4(mix(uCol, uHot, clamp(cr * (0.35 + live), 0.0, 1.0)), clamp(a, 0.0, 0.9));',
          '  #include <colorspace_fragment>',
          '}'
        ].join('\n'),
        transparent: true, depthWrite: false
      });
      this.stS = new THREE.Mesh(geo, mat);
      this.stS.renderOrder = 2;
      this.stS.frustumCulled = false;
      this.scene.add(this.stS);
    }
    var M = this.stS;
    if (M.userData.a !== a) {
      M.userData.a = a;
      var cv = document.createElement('canvas');
      cv.width = cv.height = N;
      var c = cv.getContext('2d');
      c.fillStyle = '#000'; c.fillRect(0, 0, N, N);
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = '#00ff00';
      c.beginPath(); c.arc(N / 2, N / 2, N / 2 - 1, 0, Math.PI * 2); c.fill();
      var path = function () {
        c.beginPath();
        for (i = 0; i < a.isles.length; i++) {
          var q = a.isles[i], qx = (q.x - a.x + S) * k, qy = (q.y - a.y + S) * k;
          c.moveTo(qx + q.r * k, qy); c.arc(qx, qy, q.r * k, 0, Math.PI * 2);
        }
      };
      c.fillStyle = '#ff0000'; path(); c.fill();
      c.filter = 'blur(4px)';
      c.fillStyle = '#0000ff'; path(); c.fill();
      c.filter = 'none';
      if (M.material.uniforms.uMask.value) M.material.uniforms.uMask.value.dispose();
      var tx = new THREE.CanvasTexture(cv);
      M.material.uniforms.uMask.value = tx;
      M.position.set(a.x, 0.6, a.y);
      M.scale.set(2 * S, 1, 2 * S);
      M.material.uniforms.uS.value = 2 * S / 70;
    }
    return M;
  },
  syncStorm: function () {
    var B = Bosses, K = B.K.stormer, t = Game.time, A = World.arenas, i, j, k, s;
    var C = this.stCol || (this.stCol = { v: Models.color(K.col), hot: Models.color(K.hot), o: Models.color('#ff8a3a'), dim: Models.color('#3a2f55'), smoke: Models.color('#4a4642') });
    var low = Save.data.set.low, L = { tel: 0, live: 0, z: null }, glint = 0, gx = 0, gy = 0, zl = 0, za = null;
    var BO = this.cosB.bolts || this.cosMake('bolts'), BN = this.cosB.boltsN || this.cosMake('boltsN');
    var shown = false;
    for (i = 0; i < A.length; i++) {
      var a = A[i];
      if (!a.rods || !a.boss || a.st === 2) continue;
      var M = this.stSurf(a), u = M.material.uniforms;
      u.uT.value = t;
      for (s = 1; s <= 2; s++) {
        B.zapLvl(a, s, L);
        var V = s === 2 ? u.uL.value : u.uW.value;
        V.set(L.tel, L.live);
        if (!L.tel && !L.live) continue;
        shown = true;
        if (L.live) { zl = Math.max(zl, L.live); za = a; }
        var G = a.grid, P = s === 2 ? G.pl : G.pw, nsp = low ? 4 : (L.live ? 12 : Math.round(2 + 6 * L.tel));
        for (j = 0; j < nsp && P.length; j++) {
          var q = Math.floor(Math.random() * P.length / 2) * 2, x = P[q] + (Math.random() - 0.5) * 20, y = P[q + 1] + (Math.random() - 0.5) * 20, sa = Math.random() * 6.28;
          for (var sg = 0; sg < 3; sg++) {
            var x2 = x + Math.cos(sa) * 14, y2 = y + Math.sin(sa) * 14;
            k = BO.putSeg(x, 2 + sg * 3, y, x2, 2 + (sg + 1) * 3, y2, L.live ? 3.5 : 2.5);
            BO.strip(k, L.live ? C.hot : C.v, 14, 0, 1, L.live ? 1 : 0.5 + 0.5 * L.tel);
            x = x2; y = y2; sa += (Math.random() - 0.5) * 2.2;
          }
        }
      }
    }
    if (this.stS) this.stS.visible = shown;
    var tipH = K.tipH;
    for (i = 0; i < B.arcs.length; i++) {
      var c = B.arcs[i];
      if (c.t > 0) {
        var tk = 1 - c.t / c.T;
        k = this.lines.line(c.x0, c.y0, c.x1, c.y1, K.arcW, 1.9);
        this.lines.strip(k, C.v, c.len, -40, 2, 0.24 + 0.38 * tk);
        var ob = B.boltPath(c.x0, c.y0, c.x1, c.y1, c.sd + Math.floor(t / 0.06), 0.01, 0), P0 = ob.p;
        for (j = 3; j < P0.length; j += 3) {
          var fl0 = Math.sin(t * 60 + j) > -0.3 ? 1 : 0.4;
          k = BN.putSeg(P0[j - 3], 3, P0[j - 2], P0[j], 3, P0[j + 1], 14);
          BN.strip(k, C.v, c.len / 16, 0, 1, (0.35 + 0.4 * tk) * fl0);
          k = BO.putSeg(P0[j - 3], 3.2, P0[j - 2], P0[j], 3.2, P0[j + 1], 5.5);
          BO.strip(k, C.hot, c.len / 16, 0, 1, (0.6 + 0.4 * tk) * fl0);
        }
        for (j = 0; j < 2; j++) {
          var rx = j ? c.x1 : c.x0, ry = j ? c.y1 : c.y0;
          this.halo(rx, tipH, ry, 18 + 30 * tk, C.v, 0.4 + 0.5 * tk);
          if (!low && Math.random() < 0.5 + tk) {
            var mk = this.motes.put(rx + (Math.random() - 0.5) * 20, tipH + Math.random() * 18, ry + (Math.random() - 0.5) * 20, t * 7, 3, 3, 3);
            this.motes.tint(mk, C.hot, 2);
          }
        }
        continue;
      }
      if (c.fl > glint) { glint = c.fl; gx = (c.x0 + c.x1) / 2; gy = (c.y0 + c.y1) / 2; }
      var lk = Math.min(1, c.live / K.arcLive * 2.5);
      k = this.lines.line(c.x0, c.y0, c.x1, c.y1, K.arcW, 1.9);
      this.lines.strip(k, C.v, c.len, -40, 2, 0.45 * lk);
      var o = B.boltPath(c.x0, c.y0, c.x1, c.y1, c.sd + Math.floor(t / K.bolt), K.boltAmp, low ? 1 : 3, K.boltN), PB = o.p, BR = o.br;
      var hAt = function (u) { return tipH - (tipH - 36) * Math.sin(Math.PI * u); };
      for (j = 3; j < PB.length; j += 3) {
        var h0 = hAt(PB[j - 1]), h1 = hAt(PB[j + 2]), sl = c.len / K.boltN;
        k = BN.putSeg(PB[j - 3], h0, PB[j - 2], PB[j], h1, PB[j + 1], 46);
        BN.strip(k, C.v, sl, 0, 1, 0.6 * lk);
        k = BO.putSeg(PB[j - 3], h0, PB[j - 2], PB[j], h1, PB[j + 1], 18);
        BO.strip(k, C.v, sl, 0, 1, 0.85 * lk);
        k = BO.putSeg(PB[j - 3], h0, PB[j - 2], PB[j], h1, PB[j + 1], 6);
        BO.strip(k, C.hot, sl, 0, 0, lk);
      }
      for (j = 0; j < BR.length; j += 3) {
        if (BR[j + 2] >= 0) { var bh = hAt(BR[j + 2]); continue; }
        var bh1 = bh - 6;
        k = BN.putSeg(BR[j - 3], bh, BR[j - 2], BR[j], bh1, BR[j + 1], 14);
        BN.strip(k, C.v, 20, 0, 1, 0.5 * lk);
        k = BO.putSeg(BR[j - 3], bh, BR[j - 2], BR[j], bh1, BR[j + 1], 3.5);
        BO.strip(k, C.hot, 20, 0, 1, 0.9 * lk);
        bh = bh1;
      }
      for (j = 0; j <= 6; j++) {
        var gf = j / 6;
        k = this.glows.put(c.x0 + (c.x1 - c.x0) * gf, 1.6, c.y0 + (c.y1 - c.y0) * gf, 0, 64, 1, 64);
        this.glows.disc(k, C.v, 0, 1.3, 0.8, (0.12 + 0.25 * c.fl) * lk);
      }
      for (j = 0; j < 2; j++) {
        var ex = j ? c.x1 : c.x0, ey = j ? c.y1 : c.y0;
        this.halo(ex, tipH, ey, 46 + 20 * c.fl, C.hot, 0.8 * lk);
        if (low) continue;
        for (var sp = 0; sp < 3; sp++) {
          var spA = Math.random() * 6.28, spR = Math.random() * 30;
          var smk = this.motes.put(ex + Math.cos(spA) * spR, tipH - Math.random() * 40, ey + Math.sin(spA) * spR, t * 9 + sp, 3.5, 3.5, 3.5);
          this.motes.tint(smk, C.hot, 2.2);
        }
      }
    }
    var fk = Math.max(glint, zl * 0.45 * (Math.sin(t * 37) > 0.2 ? 1 : 0.3));
    if (fk > 0.02) {
      if (!this.lampCol) this.lampCol = this.lamp.color.clone();
      this.lampHot = true;
      this.lamp.color.copy(C.v);
      if (glint > 0.02) this.lamp.position.set(gx, 230, gy);
      else if (za) this.lamp.position.set(za.x, 260, za.y);
      this.lamp.intensity = Math.max(this.lamp.intensity, (glint > 0.02 ? 650 : 260) * fk);
      this.hemi.intensity *= 1 + 0.12 * glint;
      for (i = 0; i < A.length; i++) {
        var aa = A[i];
        if (!aa.rods || aa.st === 2) continue;
        for (j = 0; j < aa.walls.length; j++) {
          var w = aa.walls[j], wx = w.x + w.w / 2, wy = w.y + w.h / 2, near = 0;
          for (var ci = 0; ci < B.arcs.length; ci++) {
            var cc = B.arcs[ci];
            if (cc.t <= 0) near = Math.max(near, cc.fl * (1 - Math.min(1, Math.sqrt(B.segD2(wx, wy, cc.A, cc.B)) / 480)));
          }
          var wk = Math.max(near, zl * 0.35 * (Math.sin(t * 37 + j * 2.7) > 0.6 ? 1 : 0));
          if (wk <= 0.05) continue;
          var ia = Math.atan2(aa.y - wy, aa.x - wx);
          this.halo(wx + Math.cos(ia) * w.w * 0.45, 70, wy + Math.sin(ia) * w.h * 0.45, w.w * 0.9, C.v, Math.min(1, 1.1 * wk));
        }
        for (j = 0; j < aa.rods.length; j++) this.halo(aa.rods[j].x, tipH * 0.5, aa.rods[j].y, 40, C.v, 0.5 * fk);
      }
    }
    if (B.mats.length) {
      var MB = this.cosB.mats || this.cosMake('mats'), white = this.markCol('#ffffff');
      for (i = 0; i < B.mats.length; i++) {
        var mt = B.mats[i], gk = Math.min(1, mt.t / 0.4), rr = mt.r * gk * (gk < 1 ? 1 + 0.2 * Math.sin(gk * Math.PI) : 1);
        var bob = mt.wet ? Math.sin(t * 2 + mt.a) * 1.2 : 0;
        MB.put(mt.x, 0.7 + bob, mt.y, mt.a, rr, rr, rr);
        var on = 0;
        for (j = 0; j < B.zaps.length; j++) {
          var zz = B.zaps[j];
          if (U.dist2(mt.x, mt.y, zz.a.x, zz.a.y) < zz.a.ring * zz.a.ring && B.stormSide(zz.a, mt.x, mt.y) === zz.side) on = Math.max(on, zz.t > 0 ? 0.5 : 1);
        }
        if (on) {
          k = this.rings.put(mt.x, 2.4 + bob, mt.y, 0, rr + 5, 1, rr + 5);
          this.rings.disc(k, white, Math.min(0.5, 4 / (rr + 5)), 0, 0, 0.5 + 0.4 * on);
        }
      }
    }
  },
  syncHermit: function (e, c, g, ms) {
    var H = c.herm, m = e.m || {}, K = Bosses.K.hermit, t = Game.time, k, b, i, HALF = Math.PI / 2;
    var A = Models.SHELL_AT;
    for (k in H.back) { H.back[k].visible = false; H.top[k].visible = false; }
    H.main.visible = true;
    var roll = e.mode === 3 && m.arc;
    var lo = m.sh || (m.climb ? m.climb.k : null);
    if (lo) {
      b = H.back[lo]; b.visible = true;
      b.position.set(A[lo][0], A[lo][1], 0);
      b.rotation.set(0, 0, 0);
      if (lo === 'bell') b.rotation.set(0, 0, 0.5);
      if (!m.sh && m.climb) {
        var ck = 1 - Math.max(0, e.openT) / K.climb;
        b.position.x -= (1 - ck) * 0.9; b.position.y -= (1 - ck) * 0.4;
        b.rotation.z += (1 - ck) * 0.6;
      }
      if (roll && lo === 'barrel') {
        H.main.visible = false;
        b.position.set(0, 0.56, 0);
        b.rotation.set(t * 18, HALF, 0, 'YXZ');
      } else if (e.mode === 4 && lo === 'bell') {
        b.rotation.z += Math.sin(t * 34) * 0.08;
      } else if ((e.mode === 5 || e.mode === 6) && lo === 'mine') {
        b.rotation.y = t * 9;
      }
    }
    if (m.sh2) {
      b = H.top[m.sh2]; b.visible = true;
      b.position.set(A[m.sh2][0] + 0.05, A[m.sh2][1] + 0.72, 0);
      b.rotation.set(0, 0, m.sh2 === 'bell' ? 0.3 : 0.15);
      b.scale.setScalar(0.82);
      if (roll && m.sh2 === 'barrel') {
        H.main.visible = false;
        if (lo) H.back[lo].visible = false;
        b.scale.setScalar(1);
        b.position.set(0, 0.56, 0);
        b.rotation.set(t * 18, HALF, 0, 'YXZ');
      }
    }
    var hp = null;
    for (i = 0; i < Bosses.hops.length; i++) if (Bosses.hops[i].o === e) hp = Bosses.hops[i];
    H.fly.visible = !!hp;
    if (hp) {
      var hk = Math.min(1, hp.t / hp.T);
      for (k in H.flyK) H.flyK[k].visible = k === hp.k;
      H.fly.position.set(hp.x0 + (e.x - hp.x0) * hk, ms * (0.6 + 0.9 * hk) + Math.sin(hk * Math.PI) * 110, hp.y0 + (e.y - hp.y0) * hk);
      H.fly.rotation.set(hk * 5, -e.ang, hk * 2);
      H.fly.scale.setScalar(ms);
    }
    var tg = m.tgt && !m.tgt.dead ? m.tgt : null;
    H.arrow.visible = !!tg && e.state === 'fight';
    if (tg) {
      H.arrow.position.set(tg.x, tg.r * 2.2 + 30 + 10 * Math.abs(Math.sin(t * 6)), tg.y);
      H.arrow.rotation.y = t * 2;
    }
  },

  syncWet: function (e, c, g, ms, dt) {
    var bd = e.bd, t = Game.time, r = e.r, foam = this.foamCol || (this.foamCol = Models.color('#e8fbff')), i, k;
    g.position.y += Math.sin(t * 1.4 + e.phase) * 0.9;
    g.rotation.x += Math.sin(t * 1.1 + e.phase) * 0.025;
    var lev = bd.id === 'leviathan', want = lev ? (e.dv ? 1 : (e.mode === 4 ? 0.35 : 0)) : (e.sub ? 1 : 0);
    c.sk = c.sk === undefined ? want : c.sk + U.clamp(want - c.sk, -dt * 2.5, dt * 2.5);
    if (c.sk > 0) g.position.y -= ms * c.sk * (lev ? 1.0 : 1.7);
    if (c.sk < 0.9) {
      k = this.rings.put(e.x, 1.2, e.y, 0, r * 1.15, 1, r * 1.15);
      this.rings.disc(k, foam, 0.2, 0, 0, 0.35);
    }
    var mv = Math.sqrt(e.vx * e.vx + e.vy * e.vy);
    if (mv > 20 && !(e.sub && c.sk > 0.6)) {
      var wa = Math.atan2(e.vy, e.vx), wc = Math.cos(wa), ws = Math.sin(wa), wl = r * (bd.id === 'murena' ? 1.6 : 3.2);
      var back = bd.id === 'flagship' ? r * 1.1 : r * 0.6;
      k = this.strips.line(e.x - wc * back, e.y - ws * back, e.x - wc * (back + wl), e.y - ws * (back + wl), r * (lev && c.sk > 0.5 ? 0.5 : 0.9), 1.2);
      this.strips.strip(k, foam, wl, -wl * 0.8, 1, 0.5);
    }
    if ((lev && c.sk > 0.5) || (!lev && e.sub)) this.syncSub(e);
    if (lev && c.sk > 0.5) {
      var sx = e.x + Math.cos(e.ang) * r * 0.3, sy = e.y + Math.sin(e.ang) * r * 0.3;
      k = this.rings.put(sx, 1.3, sy, 0, r * 0.5, 1, r * 0.5);
      this.rings.disc(k, foam, 0.3, 0, 0, 0.6);
    }
    var bx = null, by = 0, br = 0;
    if (lev && e.mode === 2 && e.m) { bx = e.m.tx; by = e.m.ty; br = Bosses.K.leviathan.strikeR; }
    else if (bd.id === 'murena' && e.mode === 4 && e.m && e.m.mk) { bx = e.m.mk.x; by = e.m.mk.y; br = Bosses.K.murena.diveR; }
    if (bx !== null) {
      for (i = 0; i < 9; i++) {
        var q = (t * 1.7 + i * 0.37) % 1, ba = i * 2.4 + Math.floor(t * 1.7 + i * 0.37) * 1.3, bdd = br * 0.85 * ((i * 0.31 + 0.1) % 1);
        var bs = 4 + 7 * q;
        k = this.motes.put(bx + Math.cos(ba) * bdd, 1 + q * 14, by + Math.sin(ba) * bdd, i, bs, bs, bs);
        this.motes.tint(k, foam, 1.4 * (1 - q));
      }
    }
    if (bd.id === 'flagship' && e.m && e.m.sh) {
      var KF = Bosses.K.flagship, fc = this.markCol(bd.trim), hot = this.markCol('#fff0c8');
      for (i = 0; i < e.m.sh.length; i++) {
        var s = e.m.sh[i], gp = Bosses.flagGun(e, s.g, s.s), gk = U.clamp(1 - s.t / KF.tell, 0, 1), on = Math.sin(t * (20 + 30 * gk)) > -0.2;
        var gh = g.position.y + ms * 0.44, gs = r * (0.28 + 0.4 * gk);
        k = this.glows.put(gp.x, gh, gp.y, 0, gs, 1, gs);
        this.glows.disc(k, on ? hot : fc, 0, 1.4, 1, (0.45 + 0.55 * gk) * (on ? 1 : 0.55));
        this.halo(gp.x, gh, gp.y, gs * 1.3, fc, (0.35 + 0.5 * gk) * (on ? 1 : 0.5));
      }
    }
    if (bd.id === 'murena') this.syncMurena(e, c);
    if (bd.id === 'squall') this.syncSquall(e, c, g, ms, dt);
    if (bd.id === 'tanker') this.syncTanker(e, g, ms);
    if (bd.id === 'cachalot') {
      if (e.mode === 5) {
        var chw = Math.abs(Math.sin(t * 9));
        g.rotation.z += Math.sin(t * 23) * 0.06;
        g.scale.set(ms * (1 + 0.05 * chw), ms * (1 + 0.08 * chw), ms * (1 + 0.07 * chw));
      }
      for (var ei = 0; ei < Bosses.echoes.length; ei++) {
        var ec = Bosses.echoes[ei];
        if (ec.o !== e) continue;
        for (i = 0; i < 7; i++) {
          var eq = (t * 2.2 + i * 0.41) % 1, ea = i * 2.4 + Math.floor(t * 2.2 + i * 0.41) * 1.3, ed = Bosses.K.cachalot.r * 0.8 * ((i * 0.29 + 0.1) % 1);
          var es = 4 + 6 * eq;
          k = this.motes.put(ec.x + Math.cos(ea) * ed, 1 + eq * 16, ec.y + Math.sin(ea) * ed, i, es, es, es);
          this.motes.tint(k, foam, 1.4 * (1 - eq));
        }
      }
    }
  },
  murSet: function () {
    var bd = Bosses.byId('murena'), sg = Models.murSeg(bd.body, bd.trim);
    this.murSegs = new View3D.Batch(sg.geo, this.matLit, 48, true);
    this.murSegs.mesh.castShadow = true;
    var gl = new View3D.Batch(sg.glow, this.matGlow, 48, false, this.murSegs);
    this.batches.push(this.murSegs, gl);
    this.scene.add(this.murSegs.mesh);
    this.scene.add(gl.mesh);
    return this.murSegs;
  },
  syncMurena: function (e, c) {
    var K = Bosses.K.murena, m = e.m, Bt = this.murSegs || this.murSet(), r = e.r, i, k, rr;
    var white = this.whiteCol || (this.whiteCol = Models.color('#ffffff')), fl = e.flash > 0 ? 2.6 : 1;
    if (e.sub && c.sk > 0.6) return;
    if (e.mode === 5 && m.arc > 0) {
      var n = Math.min(46, Math.max(2, Math.ceil(m.arc * m.R / 30)));
      for (i = 0; i <= n; i++) {
        var a = m.f0 + m.dir * m.arc * (1 - i / n);
        rr = K.band / 2 * (1 - 0.45 * i / n);
        k = Bt.put(m.cx + Math.cos(a) * m.R, rr * 0.3, m.cy + Math.sin(a) * m.R, a + m.dir * Math.PI / 2, rr, rr, rr);
        Bt.tint(k, white, fl);
      }
      k = this.rings.put(m.cx, 1.4, m.cy, 0, m.R + K.band / 2, 1, m.R + K.band / 2);
      this.rings.disc(k, this.markCol(e.bd.trim), K.band / (m.R + K.band / 2), 0, 0, 0.18);
      return;
    }
    var S = m.seg || Bosses.murBody(e), px = e.x, py = e.y, dn = e.sub ? -r * 1.2 * c.sk : 0;
    for (i = 0; i < S.length; i++) {
      var sg = S[i];
      rr = r * (0.62 - 0.36 * i / S.length);
      k = Bt.put(sg.x, rr * 0.3 + dn, sg.y, Math.atan2(py - sg.y, px - sg.x), rr, rr, rr);
      Bt.tint(k, white, fl);
      px = sg.x; py = sg.y;
    }
  },

  saber: function (e, r, t) {
    var col = e.esp === 1 || e.esp === 3 ? this.espCol(e.esp) : this.markCol('#d08cff');
    var L = r * 2.4, h = r * 1.3, P = Enemies.saberPose(e, r, t, L), i, k;
    var fl = 1 + 0.07 * Math.sin(t * 47 + e.phase * 3) + 0.04 * Math.sin(t * 83);
    if (P.near && !Save.data.set.low) {
      for (i = 1; i <= 3; i++) {
        var G = Enemies.saberPose(e, r, t - i * 0.035, L);
        k = this.strips.line(G.hx, G.hy, G.tx, G.ty, r * 0.6, h - 0.1 * i);
        this.strips.strip(k, col, L, -L * 0.5, 1, 0.3 / i);
      }
    }
    k = this.strips.line(P.hx, P.hy, P.tx, P.ty, r * 0.95 * fl, h);
    this.strips.strip(k, col, L, -L * 0.4, 1, 0.9);
    k = this.strips.line(P.hx, P.hy, P.tx, P.ty, r * 0.42 * fl, h + 0.1);
    this.strips.strip(k, col, L, -L * 0.25, 1, 1);
    k = this.strips.line(P.hx, P.hy, P.hx + P.ca * L * 0.94, P.hy + P.sa * L * 0.94, r * 0.2, h + 0.2);
    this.strips.strip(k, this.markCol('#ffffff'), L * 0.94, -L * 0.3, 1, 1);
    var o = Math.sin(t * 21 + e.phase * 2) * r * 0.13, mx = P.hx + P.ca * L * 0.45 + P.sa * o, my = P.hy + P.sa * L * 0.45 - P.ca * o;
    k = this.strips.line(P.hx - P.sa * o * 0.5, P.hy + P.ca * o * 0.5, mx, my, r * 0.1, h + 0.25);
    this.strips.strip(k, this.markCol('#ffffff'), L * 0.45, 0, 1, 0.55);
    k = this.strips.line(mx, my, P.hx + P.ca * L * 0.85, P.hy + P.sa * L * 0.85, r * 0.1, h + 0.25);
    this.strips.strip(k, this.markCol('#ffffff'), L * 0.4, -L * 0.25, 1, 0.55);
    var hl = r * 0.55, gw = r * 0.34;
    k = this.lines.line(P.hx - P.ca * hl, P.hy - P.sa * hl, P.hx, P.hy, r * 0.24, h - 0.05);
    this.lines.strip(k, this.markCol('#26222c'), hl, 0, 0, 1);
    k = this.lines.line(P.hx - P.sa * gw, P.hy + P.ca * gw, P.hx + P.sa * gw, P.hy - P.ca * gw, r * 0.14, h);
    this.lines.strip(k, this.markCol('#a8a6b4'), gw * 2, 0, 0, 1);
    this.halo(P.hx + P.ca * L * 0.45, h, P.hy + P.sa * L * 0.45, L * 0.6, col, 0.45 * fl);
    this.halo(P.hx, h, P.hy, r * 0.55, col, 0.7);
  },

  markCol: function (c) {
    var cc = this.markCols || (this.markCols = {});
    return cc[c] || (cc[c] = Models.color(c));
  },
  espCol: function (n) { return this.markCol(Enemies.K.esp.c[n]); },
  markRing: function (m, c, white) {
    var rk = m.tell ? Math.min(1, (m.T - m.t) / m.tell) : 1 - m.t / m.T, live = m.tell && rk >= 1, R2 = m.r + m.w / 2;
    if (!m.da) {
      var q1 = this.rings.put(m.x, 1.7, m.y, 0, R2, 1, R2);
      this.rings.disc(q1, live ? white : c, Math.min(0.9, m.w / R2), 0, 0, live ? 0.75 : 0.18 + 0.32 * rk);
      var q2 = this.rings.put(m.x, 1.9, m.y, 0, R2, 1, R2);
      this.rings.disc(q2, c, Math.min(0.5, 6 / R2), 0, 0, 0.5 + 0.45 * rk);
      var R1 = Math.max(6, m.r - m.w / 2), q3 = this.rings.put(m.x, 1.9, m.y, 0, R1, 1, R1);
      this.rings.disc(q3, c, Math.min(0.5, 6 / R1), 0, 0, 0.5 + 0.45 * rk);
      return;
    }
    var n = Math.max(3, Math.min(16, Math.ceil(Math.abs(m.da) * m.r / 55))), st = m.da / n, sl = Math.abs(st) * m.r;
    for (var j = 0; j < n; j++) {
      var a0 = m.a0 + j * st, a1 = a0 + st, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      var l = this.lines.line(m.x + c0 * m.r, m.y + s0 * m.r, m.x + c1 * m.r, m.y + s1 * m.r, m.w, 1.8);
      this.lines.strip(l, c, sl, 0, 1, 0.2 + 0.35 * rk);
      for (var e = -1; e <= 1; e += 2) {
        var rr = m.r + e * m.w / 2;
        var le = this.lines.line(m.x + c0 * rr, m.y + s0 * rr, m.x + c1 * rr, m.y + s1 * rr, 5, 2.4);
        this.lines.strip(le, c, sl, 0, 0, 0.5 + 0.45 * rk);
      }
      if (j < n * rk) {
        var l2 = this.strips.line(m.x + c0 * m.r, m.y + s0 * m.r, m.x + c1 * m.r, m.y + s1 * m.r, m.w * 0.3, 2.2);
        this.strips.strip(l2, c, sl, 0, 1, 0.8);
      }
    }
  },

  syncMarks: function () {
    var B = Bosses, i, k, M = B.marks, white = this.markCol('#ffffff');
    if (this.theme === 'forest') Forest.V.markUnder(this);
    if (B.krE) this.syncKrFx();
    else if (this.krSea && this.krSea.visible) this.syncKrSea(null);
    for (i = 0; i < M.length; i++) {
      var m = M[i], c = this.markCol(m.c);
      if (m.wind || m.keg || m.bolt || m.kw) continue;
      k = 1 - m.t / m.T;
      if (m.k === 'line') {
        var ca = Math.cos(m.a), sa = Math.sin(m.a);
        var ms = !m.fade, mf = m.fade ? -Math.min(m.len * 0.4, 180) : (ms ? -Math.min(m.len * 0.18, 70) : 0), mo = m.out > 0 ? Math.min(1, m.t / m.out) : 1;
        if (m.pale) mo *= 0.6;
        var l = this.lines.line(m.x, m.y, m.x + ca * m.len, m.y + sa * m.len, m.w, 1.8);
        this.lines.strip(l, c, m.len, mf, ms ? 2 : 1, (0.22 + 0.4 * k) * mo);
        var l2 = this.strips.line(m.x, m.y, m.x + ca * m.len * k, m.y + sa * m.len * k, m.w * 0.3, 2.2);
        this.strips.strip(l2, c, m.len * k + 1, m.fade ? -Math.min(m.len * k * 0.4, 180) : (ms ? -Math.min(m.len * k * 0.3, 60) : 0), ms ? 2 : 1, (m.pale ? 0.55 : 0.85) * mo);
        if (m.edge) {
          for (var es = -1; es <= 1; es += 2) {
            var ex = -sa * m.w / 2 * es, ey = ca * m.w / 2 * es;
            var le = this.lines.line(m.x + ex, m.y + ey, m.x + ex + ca * m.len, m.y + ey + sa * m.len, 6, 2.4);
            this.lines.strip(le, c, m.len, mf, ms ? -1 : 0, 0.5 + 0.45 * k);
          }
        }
      } else if (m.k === 'ring') {
        this.markRing(m, c, white);
      } else if (m.k === 'disc' && m.pinch !== undefined) {
        var pd1 = this.rings.put(m.x, 1.7, m.y, 0, m.r, 1, m.r);
        this.rings.disc(pd1, c, Math.min(0.5, 6 / m.r), 0, 0.12 + 0.12 * k, 0.55 + 0.35 * k);
        for (var pcs = -1; pcs <= 1; pcs += 2) {
          var pca = m.pinch + pcs * Math.PI / 2, pco = m.r * 0.9 * (1 - k), pcx = m.x + Math.cos(pca) * pco, pcy = m.y + Math.sin(pca) * pco;
          for (var pj = 0; pj < 5; pj++) {
            var pa0 = pca - 1.1 + pj * 0.44, pa1 = pa0 + 0.44;
            var pl = this.lines.line(pcx + Math.cos(pa0) * m.r, pcy + Math.sin(pa0) * m.r, pcx + Math.cos(pa1) * m.r, pcy + Math.sin(pa1) * m.r, 9, 2.4);
            this.lines.strip(pl, c, m.r * 0.44, 0, 0, 0.6 + 0.4 * k);
          }
        }
      } else if (m.k === 'disc' && m.shrink) {
        var s1 = this.rings.put(m.x, 1.7, m.y, 0, m.r, 1, m.r);
        this.rings.disc(s1, c, Math.min(0.5, 7 / m.r), 0, 0.16 + 0.14 * k, 0.6 + 0.35 * k);
        var sr = m.r * (1 + Bosses.shrinkK * (1 - k));
        var s2 = this.rings.put(m.x, 1.9, m.y, 0, sr, 1, sr);
        this.rings.disc(s2, white, Math.min(0.5, 5 / sr), 0, 0, 0.3 + 0.6 * k);
        var s3 = this.glows.put(m.x, 2, m.y, 0, sr + 5, 1, sr + 5);
        this.glows.disc(s3, c, Math.min(0.5, 15 / (sr + 5)), 0, 0, 0.45 + 0.5 * k);
      } else if (m.k === 'disc' && m.oil) {
        var od = this.rings.put(m.x, 1.7, m.y, 0, m.r, 1, m.r);
        this.rings.disc(od, c, 0.1, 0, 0.22 + 0.3 * k, 0.9);
        var odr = Math.max(4, m.r * k), od2 = this.rings.put(m.x, 1.8, m.y, 0, odr, 1, odr);
        this.rings.disc(od2, c, 0, 0, 0.7, 0.85);
        var od3 = this.rings.put(m.x, 1.9, m.y, 0, m.r + 3, 1, m.r + 3);
        this.rings.disc(od3, white, Math.min(0.5, 3 / (m.r + 3)), 0, 0, 0.45 + 0.45 * k);
      } else if (m.k === 'disc') {
        var d1 = this.rings.put(m.x, 1.7, m.y, 0, m.r, 1, m.r);
        this.rings.disc(d1, c, Math.min(0.5, 6 / m.r), 0, 0.1, 0.55 + 0.35 * k);
        var rr = Math.max(4, m.r * k);
        var d2 = this.glows.put(m.x, 1.5, m.y, 0, rr, 1, rr);
        this.glows.disc(d2, c, 0, 0, 0.4, 0.9);
      } else if (m.k === 'fan') {
        for (var f = m.ring ? 9 : -3; f <= 3; f++) {
          var fa = m.a + f / 3 * m.hw * 0.85;
          var fl = this.strips.line(m.x, m.y, m.x + Math.cos(fa) * m.r, m.y + Math.sin(fa) * m.r, 64, 2);
          this.strips.strip(fl, c, m.r, -m.r * 0.14, 1, (0.12 + 0.3 * k) * (1 - Math.abs(f) / 6));
        }
        for (var ed = m.ring ? 9 : -1; ed <= 1; ed += 2) {
          var ea = m.a + ed * m.hw;
          var el = this.lines.line(m.x, m.y, m.x + Math.cos(ea) * m.r, m.y + Math.sin(ea) * m.r, 5, 2.4);
          this.lines.strip(el, white, m.r, -m.r * 0.14, 0, 0.35 + 0.4 * k);
        }
        if (m.ring) {
          var rcc = this.markCol(m.rc), rsp = Math.PI * 2 - m.hw * 2, rl0 = m.rin + 6, rl1 = 70 + 230 * k;
          for (var ri2 = 0; ri2 < m.ring; ri2++) {
            var rra = m.a + m.hw + (ri2 + 0.5) / m.ring * rsp, rcs = Math.cos(rra), rsn = Math.sin(rra);
            var rrl = this.lines.line(m.x + rcs * rl0, m.y + rsn * rl0, m.x + rcs * (rl0 + rl1), m.y + rsn * (rl0 + rl1), 9, 2.3);
            this.lines.strip(rrl, rcc, rl1, -rl1 * 0.7, 1, 0.35 + 0.5 * k);
          }
          var rdi = this.rings.put(m.x, 1.9, m.y, 0, rl0 + 4, 1, rl0 + 4);
          this.rings.disc(rdi, rcc, Math.min(0.5, 7 / (rl0 + 4)), 0, 0.1, 0.5 + 0.4 * k);
        }
      }
    }
    var ice = this.markCol('#bfe8ff');
    for (i = 0; i < B.frost.length; i++) {
      var w = B.frost[i], wk = Math.min(1, (1 - w.r / w.max) * 4), band = w.band || B.K.frostmaw.band;
      var wcol = w.q ? this.markCol(w.c) : ice;
      var wr = this.rings.put(w.x, 2, w.y, 0, w.r + band / 2, 1, w.r + band / 2);
      this.rings.disc(wr, wcol, Math.min(0.9, band / (w.r + band / 2)), 0, 0, 0.7 * wk);
      var wc = this.rings.put(w.x, 2.4, w.y, 0, w.r + 2, 1, w.r + 2);
      this.rings.disc(wc, white, Math.min(0.5, 5 / (w.r + 2)), 0, 0, 0.9 * wk);
      var ww = this.shockwalls.put(w.x, 0, w.y, 0, w.r, w.q ? 30 : 18, w.r);
      this.shockwalls.wall(ww, wcol, 0.5 * wk);
    }
    for (i = 0; i < B.pings.length; i++) {
      var pg = B.pings[i], pgk = Math.min(1, (1 - pg.r / pg.max) * 3), pgc = this.markCol(pg.c);
      var pr1 = this.rings.put(pg.x, 2.2, pg.y, 0, pg.r + 6, 1, pg.r + 6);
      this.rings.disc(pr1, pgc, Math.min(0.5, 12 / (pg.r + 6)), 0, 0, 0.85 * pgk);
      var pr2 = this.rings.put(pg.x, 2, pg.y, 0, pg.r, 1, pg.r);
      this.rings.disc(pr2, white, Math.min(0.5, 4 / pg.r), 0, 0, 0.6 * pgk);
      if (pg.r > 60) {
        var pr3 = this.rings.put(pg.x, 1.8, pg.y, 0, pg.r - 34, 1, pg.r - 34);
        this.rings.disc(pr3, pgc, Math.min(0.5, 6 / (pg.r - 34)), 0, 0, 0.3 * pgk);
      }
    }
    if (B.winds.length || B.kegs.length || B.surges.length) this.syncGust();
    if (B.oils.length) this.syncOils(B.oils);
    if (Spells.fires.length) this.syncOils(Spells.fires);
    if (B.torches.length) this.syncTorches();
    if (this.lampHot) { this.lamp.color.copy(this.lampCol); this.lampHot = false; }
    if (B.zaps.length || B.arcs.length || B.mats.length) this.syncStorm();
    else if (this.stS && this.stS.visible) this.stS.visible = false;
    for (i = 0; i < B.zones.length; i++) {
      var z = B.zones[i], zc = this.markCol(z.c), zk = Math.min(1, z.t / 0.5);
      if (z.k === 'disc') {
        var za = this.glows.put(z.x, 1.3, z.y, 0, z.r, 1, z.r);
        this.glows.disc(za, zc, 0.1, 0.4, 0.6, 0.75 * zk);
        var zr = this.rings.put(z.x, 1.6, z.y, 0, z.r, 1, z.r);
        this.rings.disc(zr, zc, Math.min(0.5, 5 / z.r), 0, 0.1, 0.6 * zk);
        var bp = (Game.time * 1.3 + i * 0.37) % 1, bpa = i * 2.3 + Game.time * 0.5;
        var bk = this.motes.put(z.x + Math.cos(bpa) * z.r * 0.5, 3 + bp * 14, z.y + Math.sin(bpa) * z.r * 0.5, 0, 6, 6, 6);
        this.motes.tint(bk, zc, 1.2 * (1 - bp) * zk);
      } else {
        var zx1 = z.x + Math.cos(z.a) * z.len, zy1 = z.y + Math.sin(z.a) * z.len;
        var za0 = true, za1 = true;
        for (var zj = 0; zj < B.zones.length; zj++) {
          var zo = B.zones[zj];
          if (zo === z || zo.k === 'disc' || zo.o !== z.o) continue;
          if (za0 && Math.abs(zo.x + Math.cos(zo.a) * zo.len - z.x) + Math.abs(zo.y + Math.sin(zo.a) * zo.len - z.y) < 14) za0 = false;
          if (za1 && Math.abs(zo.x - zx1) + Math.abs(zo.y - zy1) < 14) za1 = false;
        }
        var zf = za0 || za1 ? -Math.min(z.len * 0.9, 70) : 0;
        if (za0 && za1) zf *= 0.5;
        if (!za1) { zx1 -= Math.cos(z.a) * 4; zy1 -= Math.sin(z.a) * 4; }
        var zl = za0 && !za1 ? this.strips.line(zx1, zy1, z.x, z.y, z.w, 3) : this.strips.line(z.x, z.y, zx1, zy1, z.w, 3);
        this.strips.strip(zl, zc, z.len, zf, za0 && za1 ? 2 : 1, 0.95 * zk);
      }
    }
    var rockC = this.colRock || (this.colRock = Models.color('#8a7a66')), KT = B.K.titan;
    for (i = 0; i < B.rocks.length; i++) {
      var rk = B.rocks[i], rs = rk.k < 1 ? 34 : KT.wallR * 1.15;
      var rb = this.debris.put(rk.x, rk.h + rs * 0.5, rk.y, rk.x * 0.01 + (rk.k < 1 ? Game.time * 4 : 0), rs * 1.7, rs * 1.2, rs * 1.6);
      if (rb >= 0) this.debris.tint(rb, rockC, rk.k < 1 ? 1 : 0.8 + 0.2 * Math.min(1, rk.t));
      if (rk.k >= 1) {
        var rg = this.glows.put(rk.x, 1.2, rk.y, 0, KT.wallR * 1.6, 1, KT.wallR * 1.6);
        this.glows.disc(rg, this.markCol('#ffb35c'), 0, 1.4, 1, 0.3 * Math.min(1, rk.t / 0.8));
      }
    }
    var acid = this.markCol('#9fe05a');
    for (i = 0; i < B.globs.length; i++) {
      var gb = B.globs[i];
      var gk = this.motes.put(gb.x, 10 + gb.h, gb.y, Game.time * 6, 14, 14, 14);
      this.motes.tint(gk, acid, 1.6);
    }
    var gold = this.markCol('#ffcf4a'), scrapC = this.colScrap || (this.colScrap = Models.color('#9a8a70'));
    for (i = 0; i < B.scrap.length; i++) {
      var sc = B.scrap[i], sh = sc.st === 0 ? 520 * Math.max(0, sc.t / sc.T) : (sc.st === 2 ? 22 : 0);
      if (sc.st === 3) {
        var ws = this.debris.put(sc.x, 26, sc.y, i * 1.3, 72, 46, 64);
        if (ws >= 0) this.debris.tint(ws, scrapC, 0.9);
        var wr2 = this.rings.put(sc.x, 1.6, sc.y, 0, B.K.queen.wallR + 8, 1, B.K.queen.wallR + 8);
        this.rings.disc(wr2, this.markCol(B.K.queen.wallC), 0.18, 0, 0.1, 0.5 * Math.min(1, sc.t));
        continue;
      }
      var sb = this.debris.put(sc.x, sh + 12, sc.y, i * 1.3 + (sc.st !== 1 ? Game.time * 6 : 0), 30, 18, 24);
      if (sb >= 0) this.debris.tint(sb, sc.st === 1 && Math.sin(Game.time * 18 + i) > 0.3 ? gold : scrapC, 1.2);
    }
    var lc = this.markCol('#c0a8ff'), wl = B.K.lancer.wall;
    for (i = 0; i < B.spears.length; i++) {
      var s = B.spears[i];
      if (s.fly < 0) continue;
      if (s.fly < 1) {
        k = this.spears.put(s.x, 14, s.y, s.a, 10, 10, 10);
        if (k >= 0) this.spears.tint(k, lc, 1.7);
        var st = this.strips.line(s.x - Math.cos(s.a) * 90, s.y - Math.sin(s.a) * 90, s.x, s.y, 10, 13);
        this.strips.strip(st, lc, 90, -45, 2, 0.6);
        continue;
      }
      var sk = Math.min(1, s.t / 0.8);
      k = this.spears.put(s.x, 6, s.y, s.a, 10, 10, 10);
      if (k >= 0) this.spears.tint(k, lc, 1.3 * sk);
      var wb = this.debris.put(s.x, 13, s.y, s.a + Math.PI / 2, wl, 26, 7);
      if (wb >= 0) this.debris.tint(wb, lc, 0.9 * sk + 0.1);
      var wg = this.glows.put(s.x, 1.2, s.y, s.a, wl * 0.6, 1, wl * 0.6);
      this.glows.disc(wg, lc, 0, 1.4, 1, 0.35 * sk);
    }
    var Mi = Game.mines;
    if (Mi.length > 1) {
      var pink = this.markCol(CFG.col.enemyShot);
      for (i = 0; i < Mi.length; i++) {
        for (var j = i + 1; j < Mi.length; j++) {
          var a = Mi[i], b = Mi[j], dd = U.dist(a.x, a.y, b.x, b.y);
          if (dd > a.r) continue;
          var ml = this.lines.line(a.x, a.y, b.x, b.y, 3, 1.9);
          this.lines.strip(ml, pink, dd, 14, 0, 0.5);
        }
      }
    }
  },

  lair: function (e, k, pillar) {
    var L = CFG.boss.lair, R = L.r, tc = Models.color(e.bd.trim);
    var pulse = 0.5 + 0.5 * Math.sin(Game.time * 2.2 + e.phase);
    var ax = e.anchorX, ay = e.anchorY;
    var lr = this.rings.put(ax, 1.6, ay, 0, R, 1, R);
    this.rings.disc(lr, tc, 9 / R, 0, 0.1, (0.55 + 0.3 * pulse) * k);
    var lg = this.glows.put(ax, 1.4, ay, 0, R, 1, R);
    this.glows.disc(lg, tc, 0.16, 0, 0, (0.18 + 0.12 * pulse) * k);
    if (!pillar) return;
    var pw = this.shockwalls.put(e.x, 0, e.y, 0, 40, 600, 40);
    this.shockwalls.wall(pw, tc, (0.5 + 0.15 * pulse) * k);
    var pc = this.shockwalls.put(e.x, 0, e.y, 0, 9, 820, 9);
    this.shockwalls.wall(pc, this.colLair || (this.colLair = Models.color('#fff4d6')), 0.5 * k);
    var bg = this.glows.put(e.x, 1.2, e.y, 0, e.r * 3.2, 1, e.r * 3.2);
    this.glows.disc(bg, tc, 0, 1.6, 1, 0.45 * k);
  },

  playerMesh: function (p) {
    var key = p.char.id + ':' + p.skin + ':' + p.gun.id + ':' + this.hull();
    if (this.pl && this.pl.key === key) return this.pl;
    if (this.pl) {
      this.scene.remove(this.pl.group);
      this.pl.group.traverse(function (m) { if (m.geometry) m.geometry.dispose(); });
    }
    var sk = Content.skin(p.skin);
    var mdl = Models.player(p.char.id, sk, p.gun.id, this.hull());
    var g = new THREE.Group();
    var mat = this.matLit.clone();
    mat.emissive = new THREE.Color(0x000000);
    var ghost = View3D.ghostMat(sk.trim, 0.6);
    var part = function (parent, geo, m, order) {
      var mesh = new THREE.Mesh(geo, m);
      mesh.renderOrder = order;
      mesh.castShadow = m === mat;
      parent.add(mesh);
      return mesh;
    };
    var chassis = new THREE.Group();
    part(chassis, mdl.chassis.geo, mat, 2);
    if (mdl.chassis.glow) part(chassis, mdl.chassis.glow, this.matGlow, 2);
    part(chassis, mdl.chassis.geo, ghost, 1);
    var turret = new THREE.Group();
    part(turret, mdl.turret.geo, mat, 2);
    if (mdl.turret.glow) part(turret, mdl.turret.glow, this.matGlow, 2);
    part(turret, mdl.turret.geo, ghost, 1);
    var barrel = part(turret, mdl.barrel.geo, mat, 2);
    g.add(chassis);
    g.add(turret);

    this.scene.add(g);
    var was = this.pl && this.pl.px === p.x && this.pl.py === p.y ? this.pl.heading : p.ang;
    this.pl = {
      key: key, group: g, chassis: chassis, turret: turret, barrel: barrel, mat: mat,
      geo: { chassis: mdl.chassis.geo, turret: mdl.turret.geo, barrel: mdl.barrel.geo, bx: barrel.position.x },
      heading: was, px: p.x, py: p.y, fire: p.fireCd, recoil: 0, kit: [], kitSig: null
    };
    return this.pl;
  },

  syncKit: function (v, p) {
    var h = 7, id, i, m;
    for (id in p.skills) h = (h * 31 + id.charCodeAt(0) * 131 + id.charCodeAt(id.length - 1) * 17 + id.length * 7 + p.skills[id] * 1009) | 0;
    for (id in p.evo) h = (h * 31 + id.charCodeAt(0) * 53 + id.length) | 0;
    if (p.tr && p.tr.driller && p.skills.bullbar) h = (h * 31 + 77) | 0;
    if (v.kitSig === h) return;
    v.kitSig = h;
    for (i = 0; i < v.kit.length; i++) { m = v.kit[i]; m.parent.remove(m); m.geometry.dispose(); }
    v.kit.length = 0;
    var k = Models.kit(p.char.id, Content.skin(p.skin), p.gun.id, this.hull(), p.skills, p.evo, p.tr && p.tr.driller);
    var glow = this.matGlow;
    var put = function (parent, part) {
      if (part.geo) { m = new THREE.Mesh(part.geo, v.mat); m.renderOrder = 2; m.castShadow = true; parent.add(m); v.kit.push(m); }
      if (part.glow) { m = new THREE.Mesh(part.glow, glow); m.renderOrder = 2; parent.add(m); v.kit.push(m); }
    };
    put(v.chassis, k.chassis); put(v.turret, k.turret); put(v.barrel, k.barrel);
  },

  wake: function (v, p, moving, dt) {
    var w = v.wake || (v.wake = { pts: [], t: 0 }), i;
    w.t -= dt;
    if (moving && p.alive && w.t <= 0) {
      w.t = 0.07;
      var back = p.r * 0.95;
      w.pts.push({ x: p.x - Math.cos(v.heading) * back, y: p.y - Math.sin(v.heading) * back, t: 0 });
      if (w.pts.length > 16) w.pts.shift();
    }
    var foam = Models.color('#eafaff');
    for (i = w.pts.length - 1; i >= 0; i--) {
      var q = w.pts[i];
      q.t += dt;
      if (q.t > 1.1) { w.pts.splice(i, 1); continue; }
      var k = q.t / 1.1, rad = p.r * (0.5 + k * 1.3);
      var di = this.decals.put(q.x, 0.5, q.y, 0, rad, 1, rad);
      this.decals.disc(di, foam, 0, 1.2, 1, 0.3 * (1 - k));
    }
  },

  syncPlayer: function (p, dt) {
    if (this.theme === 'sea') {
      var land = World.land(p.x, p.y, this.dry ? 34 : 28);
      if (land !== !!this.dry) {
        this.dryT = (this.dryT || 0) + dt;
        if (this.dryT > 0.03 || Game.time < 0.3) {
          this.dry = land; this.dryT = 0;
          if (Game.time > 0.3) FX.ring(p.x, p.y, 8, 56, land ? '#e8d6a8' : '#eafaff', 0.4, 3);
        }
      } else this.dryT = 0;
    } else if (this.theme === 'forest') {
      var wet = Forest.hullWet(p.x, p.y, Forest.hullIn[this.dry ? 0 : 1]);
      if (wet === !!this.dry) {
        this.dry = !wet; this.dryT = 0;
        if (Game.time > 0.3) FX.ring(p.x, p.y, 8, 56, wet ? '#eafaff' : '#c8a86a', 0.4, 3);
      }
    } else this.dry = false;
    var v = this.playerMesh(p);
    this.syncKit(v, p);
    var sk = Content.skin(p.skin);
    var g = v.group, r = p.r;
    g.visible = (p.alive || !Game.over) && !p.gulp && !Forest.eye;

    var mx = p.x - v.px, my = p.y - v.py;
    v.px = p.x; v.py = p.y;
    if (p.dashT > 0) v.heading = U.turn(v.heading, p.dashAng, 30 * dt);
    else if (mx * mx + my * my > 0.04) v.heading = U.turn(v.heading, Math.atan2(my, mx), 9 * dt);
    if (p.fireCd > v.fire + 0.01) v.recoil = 1;
    v.fire = p.fireCd;
    v.recoil = Math.max(0, v.recoil - dt * 9);

    if (this.lit > 0.01) {
      var ca = Math.cos(p.ang), sa = Math.sin(p.ang);
      this.lamp.position.set(p.x, 140, p.y);
      this.head.position.set(p.x + ca * 10, 24, p.y + sa * 10);
      this.head.target.position.set(p.x + ca * 320, 0, p.y + sa * 320);
      this.head.target.updateMatrixWorld();
    }
    var boat = (this.theme === 'sea' || this.theme === 'forest') && !this.dry;
    var swell = boat && Game.running && window.Finale ? 1 + 1.6 * Finale.storm : 1;
    var bob = boat ? (Math.sin(Game.time * 2.4) * 0.6 - 0.3) * swell : ((mx || my) ? Math.sin(Game.time * 26) * 0.35 : 0);
    g.position.set(p.x, bob + (p.talon || 0), p.y);
    g.rotation.x = boat ? Math.sin(Game.time * 1.9) * 0.045 * swell : 0;
    g.rotation.z = boat ? Math.cos(Game.time * 1.5) * 0.03 * swell : 0;
    g.scale.set(r, r, r);
    if (boat) this.wake(v, p, mx * mx + my * my > 0.04, dt);
    v.chassis.rotation.y = -v.heading;
    v.turret.rotation.y = -p.ang;
    if (this.theme === 'forest' || v.g2) Forest.V.mount(this, v, p);
    v.barrel.position.x = -v.recoil * 0.22;
    var blink = p.inv > 0 && Math.floor(p.inv * 20) % 2 === 0;
    var em = p.dashT > 0 ? 0.5 : (blink ? 0.35 : 0), dk = 0.75 + 0.25 * Math.sin(Game.time * 9);
    if (p.frzT > 0) v.mat.emissive.setRGB(em + 0.12 * dk, em + 0.42 * dk, em + 0.85 * dk);
    else if (p.muteT > 0) v.mat.emissive.setRGB(em + 0.5 * dk, em + 0.16 * dk, em + 0.8 * dk);
    else if (p.slowT > 0) v.mat.emissive.setRGB(em + 0.08 * dk, em + 0.3 * dk, em + 0.6 * dk);
    else if (p.fireT > 0) v.mat.emissive.setRGB(em + 0.7 * dk, em + 0.25 * dk, em + 0.03 * dk);
    else v.mat.emissive.setScalar(em);

    var trail = Models.color(sk.trail), gold = Models.color('#ffd27d'), white = Models.color('#ffffff');
    var s = this.shadows.put(p.x + 3, 0.6, p.y + 4, 0, r * 1.7, 1, r * 1.7);
    this.shadows.disc(s, null, 0, 1.0, 1, 0.55);
    var gl = this.glows.put(p.x, 1, p.y, 0, r * 3.4, 1, r * 3.4);
    this.glows.disc(gl, gold, 0, 1.8, 1, 0.28);
    var rg = this.rings.put(p.x, 1.5, p.y, 0, r + 11, 1, r + 11);
    this.rings.disc(rg, white, 2.2 / (r + 11), 0, 0, 0.5);
    var pk = this.rings.put(p.x, 1.2, p.y, 0, p.st.pickup, 1, p.st.pickup);
    this.rings.disc(pk, trail, 1.5 / p.st.pickup, 0, 0, 0.12);
    if (p.shHit > 0 && !p.evo.siphon) {
      var shc = this.markCol(CFG.col.shield), sa = p.shHit / 0.35, sr = r + 14;
      var shr = this.rings.put(p.x, 2.2, p.y, 0, sr, 1, sr);
      this.rings.disc(shr, shc, 3 / sr, 0, 0, 0.9 * sa);
      var shw = this.shockwalls.put(p.x, 0, p.y, 0, sr, 26, sr);
      this.shockwalls.wall(shw, shc, 0.5 * sa);
    }
    if (p.alive) this.syncAura(p, r);

    if (p.st.frost > 0) {
      var fr = Player.SK.frost.r(p.st.frost) * p.st.radius;
      var f = this.glows.put(p.x, 1.1, p.y, 0, fr, 1, fr);
      this.glows.disc(f, Models.color('#6ec8ff'), 0, 0.8, 1, 0.16);
    }
    if (p.st.burn > 0 && !World.sea) {
      var br = Player.SK.burn.r(p.st.burn) * p.st.radius;
      var bg = this.glows.put(p.x, 1.1, p.y, 0, br, 1, br);
      this.glows.disc(bg, Models.color('#ff7a5c'), 0, 0.8, 1, 0.14);
      var bri = this.rings.put(p.x, 1.6, p.y, 0, br, 1, br);
      this.rings.disc(bri, Models.color('#ff7a5c'), 2 / br, 0, 0, 0.4);
    }
    if (p.st.nova > 0 && !p.evo.nova) {
      var nr = Player.SK.nova.r(p.st.nova) * p.st.radius;
      var k = U.clamp(1 - p.novaCd / 6, 0, 1);
      var ng = this.glows.put(p.x, 1.2, p.y, 0, nr, 1, nr);
      this.glows.disc(ng, gold, 0, 0.7, 1, 0.06 + k * 0.14);
      var nri = this.rings.put(p.x, 1.7, p.y, 0, nr, 1, nr);
      this.rings.disc(nri, gold, (1 + k * 2) / nr, 0, 0, 0.25 + k * 0.5);
    }

    if (p.st.orbit > 0) {
      var mill = p.millK > 0, tech = Models.color(mill ? '#f2c46a' : CFG.col.tech), bs = mill ? 8.5 : 6;
      var oc = this._oc || (this._oc = new THREE.Color()), ot = Game.time;
      oc.copy(tech).lerp(this.markCol('#ffffff'), 0.55);
      for (var o = 0; o < p.st.orbit; o++) {
        var a = p.orbA + o / p.st.orbit * Math.PI * 2;
        var ox = p.x + Math.cos(a) * p.orbR, oy = p.y + Math.sin(a) * p.orbR;
        var pu = 1 + 0.14 * Math.sin(ot * 11 + o * 1.7), oz = bs * pu;
        var ol = this.postLights.put(ox, 14, oy, ot * 3, oz, oz, oz);
        this.postLights.tint(ol, oc, 1.7);
        this.halo(ox, 14, oy, (mill ? 36 : 27) * pu, tech, mill ? 0.95 : 0.8);
        var og = this.glows.put(ox, 1.3, oy, 0, mill ? 30 : 22, 1, mill ? 30 : 22);
        this.glows.disc(og, tech, 0, 1.4, 1, mill ? 0.5 : 0.35);
        var ta = a - (mill ? 0.3 : 0.45), tx0 = p.x + Math.cos(ta) * p.orbR, ty0 = p.y + Math.sin(ta) * p.orbR;
        var ok = this.strips.line(tx0, ty0, ox, oy, oz * 1.3, 14);
        this.strips.strip(ok, tech, U.dist(tx0, ty0, ox, oy), -U.dist(tx0, ty0, ox, oy) * 0.9, 1, 0.55);
        for (var oq = 0; oq < 3; oq++) {
          var qa = ot * 9 + oq * 2.094 + o, qr = oz * 1.7;
          var om = this.motes.put(ox + Math.cos(qa) * qr, 14 + Math.sin(qa * 1.3) * oz, oy + Math.sin(qa) * qr, qa, 1.6, 1.6, 1.6);
          this.motes.tint(om, oc, 2);
        }
      }
    }

    var t = Game.time, mk, ph, i2;
    if (p.st.frost > 0) {
      var frr = Player.SK.frost.r(p.st.frost) * p.st.radius, snow = Models.color('#e6f6ff');
      for (i2 = 0; i2 < 26; i2++) {
        var sa = i2 * 2.39996 + t * 0.7;
        var srad = frr * (0.2 + 0.8 * ((i2 * 0.618) % 1));
        ph = (t * 0.35 + i2 * 0.137) % 1;
        mk = this.motes.put(p.x + Math.cos(sa) * srad, 4 + 46 * (1 - ph), p.y + Math.sin(sa) * srad, sa * 3, 2.4, 2.4, 2.4);
        this.motes.tint(mk, snow, 1.3);
      }
    }
    if (p.st.burn > 0 && !World.sea) {
      var brr = Player.SK.burn.r(p.st.burn) * p.st.radius, c0 = this._c;
      for (i2 = 0; i2 < 30; i2++) {
        var fa = i2 * 2.39996 + t * 0.4;
        var frad = brr * (0.82 + 0.18 * Math.sin(i2 * 1.7 + t));
        ph = (t * 1.3 + i2 * 0.217) % 1;
        c0.setRGB(1, 0.85 - ph * 0.6, 0.35 - ph * 0.3);
        var fs = 1 + 4 * (1 - ph);
        mk = this.motes.put(p.x + Math.cos(fa) * frad, 3 + ph * 30, p.y + Math.sin(fa) * frad, fa, fs, fs * 1.5, fs);
        this.motes.tint(mk, c0, 1.4);
      }
    }

    if (p.trail.length) {
      var ember = Models.color('#ff8a4a'), soot2 = Models.color('#1a120b'), c1 = this._c;
      for (i2 = 0; i2 < p.trail.length; i2++) {
        var tp = p.trail[i2], ta = U.clamp(1 - (t - tp.t) / Player.SK.burn.trail, 0, 1);
        var td = this.decals.put(tp.x, 0.5, tp.y, i2, 17, 1, 17);
        this.decals.disc(td, soot2, 0, 0.9, 1, 0.5 * Math.min(1, ta * 2));
        var tg = this.glows.put(tp.x, 1.05, tp.y, 0, 26, 1, 26);
        this.glows.disc(tg, ember, 0, 1.3, 1, 0.75 * ta);
        for (var tf = 0; tf < 2; tf++) {
          var tph = (t * 1.6 + i2 * 0.37 + tf * 0.5) % 1, tfs = (2 + 5 * (1 - tph)) * (0.35 + 0.65 * ta);
          c1.setRGB(1, 0.85 - tph * 0.6, 0.35 - tph * 0.3);
          mk = this.motes.put(tp.x + Math.sin(i2 * 2.3 + tf * 2) * 8, 3 + tph * 26 * ta, tp.y + Math.cos(i2 * 1.7 + tf * 2) * 8, i2, tfs, tfs * 1.5, tfs);
          this.motes.tint(mk, c1, 1.5);
        }
      }
    }

    var tlist = p.evo.tether ? p.tethers : (p.tetherTarget ? [p.tetherTarget] : null);
    if (tlist) {
      var tcol = Models.color(CFG.col.tech);
      for (i2 = 0; i2 < tlist.length; i2++) {
        var te = tlist[i2];
        if (te.dead) continue;
        var tl = U.dist(p.x, p.y, te.x, te.y);
        var ts = this.strips.line(p.x, p.y, te.x, te.y, 10, 14);
        this.strips.strip(ts, tcol, tl, 0, 1, 0.9);
      }
    }

    this.syncTurrets();
    if (Spells.ghosts.length || (this.ghPool && this.ghPool.length)) this.syncGhosts(p);
    if (Spells.buds.length || (this.budPool && this.budPool.length)) this.syncBuddies(p);
  },

  syncTurrets: function () {
    var list = Game.turrets, pool = this.turretPool, i;
    while (pool.length < list.length) {
      var mdl = Models.turret();
      var g = new THREE.Group();
      var base = new THREE.Mesh(mdl.base.geo, this.matLit);
      base.castShadow = true;
      g.add(base);
      var hl = this.droneHullMdl || (this.droneHullMdl = Models.droneHull());
      var hull = new THREE.Group();
      var hb = new THREE.Mesh(hl.geo, this.matLit);
      hull.add(hb);
      hull.add(new THREE.Mesh(hl.glow, this.matGlow));
      hull.visible = false;
      g.add(hull);
      var head = new THREE.Group();
      var hm = new THREE.Mesh(mdl.head.geo, this.matLit);
      hm.castShadow = true;
      head.add(hm);
      head.add(new THREE.Mesh(mdl.head.glow, this.matGlow));
      head.position.y = 1.05;
      g.add(head);
      g.scale.setScalar(12);
      this.scene.add(g);
      pool.push({ group: g, head: head, hm: hm, base: base, hull: hull });
    }
    var tech = Models.color(CFG.col.tech), foam = this.markCol('#eafaff'), t0 = Game.time;
    for (i = 0; i < pool.length; i++) {
      var t = list[i], v = pool[i];
      v.group.visible = !!t && !(t.life < 3 && Math.sin(t.life * 16) < 0);
      if (!t) continue;
      var bt = !!t.boat;
      v.base.visible = !bt; v.hull.visible = bt; v.hm.castShadow = !bt;
      if (bt) {
        v.group.position.set(t.x, Math.sin(t0 * 2.6 + i * 1.3) * 0.5 - 0.6, t.y);
        v.group.rotation.y = -t.hd;
        v.group.rotation.z = Math.sin(t0 * 1.7 + i) * 0.04;
        v.head.position.y = 0.62;
        v.head.rotation.y = -(t.ang - t.hd);
        var spd = Math.hypot(t.vx, t.vy), wk = Math.min(1, spd / 220), ca = Math.cos(t.hd), sa = Math.sin(t.hd);
        for (var wq = 1; wq <= 3 && wk > 0.1; wq++) {
          var wr = 6 + wq * 4, wd = this.decals.put(t.x - ca * (10 + wq * 10), 0.5, t.y - sa * (10 + wq * 10), 0, wr, 1, wr);
          this.decals.disc(wd, foam, 0, 1.2, 1, 0.35 * wk * (1 - wq * 0.25));
        }
      } else {
        v.group.position.set(t.x, 0, t.y);
        v.group.rotation.y = 0; v.group.rotation.z = 0;
        if (this.theme === 'forest') Forest.V.raftOn(this, t, v.group, i);
        v.head.position.y = 1.05;
        v.head.rotation.y = -t.ang;
      }
      var s = this.shadows.put(t.x, 0.6, t.y, 0, 14, 1, 14);
      this.shadows.disc(s, null, 0, 1, 1, 0.4);
      var gl = this.glows.put(t.x, 1, t.y, 0, t.rk ? 32 : 26, 1, t.rk ? 32 : 26);
      this.glows.disc(gl, Models.color(t.rk ? '#f2c46a' : CFG.col.tech), 0, 1.5, 1, t.rk ? 0.45 : 0.35);
    }
    var W = Spells.walls;
    for (i = 0; i < W.length; i++) {
      var w = W[i], wl = U.dist(w.x0, w.y0, w.x1, w.y1) || 1, wa = 0.55 + 0.2 * Math.sin(t0 * 7 + i);
      var ox = -(w.y1 - w.y0) / wl * 5, oy = (w.x1 - w.x0) / wl * 5;
      var ws = this.strips.line(w.x0, w.y0, w.x1, w.y1, 14, 9);
      this.strips.strip(ws, tech, wl, 0, 1, 0.4 * wa);
      var w0 = this.lines.line(w.x0 + ox, w.y0 + oy, w.x1 + ox, w.y1 + oy, 2.5, 10);
      this.lines.strip(w0, tech, wl, 0, 0, 0.9 * wa);
      var w1 = this.lines.line(w.x0 - ox, w.y0 - oy, w.x1 - ox, w.y1 - oy, 2.5, 10);
      this.lines.strip(w1, tech, wl, 0, 0, 0.9 * wa);
    }
  },

  syncGhosts: function (p) {
    var G = Spells.ghosts, pool = this.ghPool || (this.ghPool = []), v = this.pl, i, gh, e;
    if (!v || !v.geo) return;
    if (this.ghKey !== v.key) {
      for (i = 0; i < pool.length; i++) this.scene.remove(pool[i].group);
      pool.length = 0;
      this.ghKey = v.key;
    }
    var mat = this.ghMat || (this.ghMat = new THREE.MeshLambertMaterial({ color: 0x7fe7ff, emissive: 0x1d6f86, transparent: true, opacity: 0.55, depthWrite: false }));
    var hot = this.ghHot || (this.ghHot = new THREE.MeshLambertMaterial({ color: 0xe8fbff, emissive: 0x6fd8f0, transparent: true, opacity: 0.75, depthWrite: false }));
    while (pool.length < G.length) {
      var g = new THREE.Group(), ch = new THREE.Group(), tu = new THREE.Group();
      var ms = [new THREE.Mesh(v.geo.chassis, mat), new THREE.Mesh(v.geo.turret, mat), new THREE.Mesh(v.geo.barrel, mat)];
      ch.add(ms[0]); tu.add(ms[1]); tu.add(ms[2]);
      ms[2].position.x = v.geo.bx;
      for (var q = 0; q < 3; q++) ms[q].renderOrder = 3;
      g.add(ch); g.add(tu);
      this.scene.add(g);
      pool.push({ group: g, ch: ch, tu: tu, ms: ms });
    }
    var gc = this.markCol(Spells.N.ghost.c), dk = this.markCol('#10242b'), t = Game.time, sea = this.theme === 'sea' && !this.dry;
    for (i = 0; i < pool.length; i++) {
      gh = G[i]; e = pool[i];
      e.group.visible = !!(gh && gh.on);
      if (!e.group.visible) continue;
      var bob = sea ? Math.sin(t * 2.4 + i * 2) * 0.6 - 0.3 : 0, hm = gh.fl > 0 ? hot : mat;
      e.group.position.set(gh.x, bob + 1, gh.y);
      e.group.scale.set(p.r, p.r, p.r);
      e.ch.rotation.y = -gh.hd;
      e.tu.rotation.y = -gh.ang;
      for (var m2 = 0; m2 < 3; m2++) e.ms[m2].material = hm;
      var gg = this.glows.put(gh.x, 1.1, gh.y, 0, p.r * 2.6, 1, p.r * 2.6);
      this.glows.disc(gg, gc, 0, 1.4, 1, 0.3 + 0.1 * Math.sin(t * 6 + i));
      var gr = this.rings.put(gh.x, 1.5, gh.y, 0, p.r + 9, 1, p.r + 9);
      this.rings.disc(gr, gc, 2 / (p.r + 9), 0, 0, 0.45);
      var hk = U.clamp(gh.hp / gh.max, 0, 1), hx = gh.x - 15, hy = gh.y - p.r - 16;
      var hb0 = this.lines.line(hx, hy, hx + 30, hy, 4, 34);
      this.lines.strip(hb0, dk, 30, 0, 0, 0.75);
      if (hk > 0.01) {
        var hb1 = this.lines.line(hx, hy, hx + 30 * hk, hy, 4, 34.5);
        this.lines.strip(hb1, gc, 30 * hk, 0, 0, 0.95);
      }
    }
  },

  syncBuddies: function (p) {
    var B = Spells.buds, pool = this.budPool || (this.budPool = []), N = Spells.N.buddy, t = Game.time, i, q;
    if (!this.budMdl) this.budMdl = [Models.buddy(0), Models.buddy(1)];
    while (pool.length < B.length) {
      var mdl = this.budMdl[pool.length % 2];
      var g = new THREE.Group(), body = new THREE.Mesh(mdl.geo, this.matLit), dr = new THREE.Group();
      body.castShadow = true;
      g.add(body);
      if (mdl.glow) g.add(new THREE.Mesh(mdl.glow, this.matGlow));
      if (mdl.drill) {
        dr.add(new THREE.Mesh(mdl.drill.geo, this.matLit)); dr.add(new THREE.Mesh(mdl.drill.glow, this.matGlow));
        dr.position.set(mdl.dx, mdl.dy, 0);
        g.add(dr);
      }
      this.scene.add(g);
      pool.push({ group: g, drill: dr, a: 0, t: t });
    }
    var gr = this.markCol(N.g), dust = this.markCol('#8a6c44'), dk = this.markCol('#10242b'), white = Models.color('#ffffff');
    for (i = 0; i < pool.length; i++) {
      var b = B[i], v = pool[i];
      v.group.visible = !!(b && b.on);
      if (!v.group.visible) { v.t = t; continue; }
      var run = b.st === 1, ca = Math.cos(b.hd), sa = Math.sin(b.hd), R = b.r;
      v.a = (v.a + U.clamp(t - v.t, 0, 0.1) * (run ? 34 : 5)) % 6.2832; v.t = t;
      v.drill.rotation.x = v.a;
      v.group.position.set(b.x, run ? 0.5 : Math.abs(Math.sin(t * 11 + i * 2)) * 0.4, b.y);
      v.group.rotation.set(0, -b.hd, run ? 0.07 : Math.sin(t * 9 + i) * 0.025);
      v.group.scale.setScalar(R);
      var sh = this.shadows.put(b.x, 0.6, b.y, b.hd, R * 1.5, 1, R);
      this.shadows.disc(sh, null, 0, 1, 1, 0.4);
      var gp = this.rings.put(b.x, 1.2, b.y, 0, R * 1.75, 1, R * 1.75);
      this.rings.disc(gp, gr, 0, 1.6, 1, run ? 0.5 : 0.3);
      if (b.fl > 0) this.halo(b.x, 9, b.y, R * 2, white, 0.8);
      if (run) {
        for (q = 0; q < 4; q++) {
          var dq = R + 4 + q * 9, ds = 3 + q * 1.4, wob = Math.sin(t * 13 + q * 2.1) * 4;
          var dm = this.motes.put(b.x - ca * dq - sa * wob, 2 + q * 2.5, b.y - sa * dq + ca * wob, t * 3 + q, ds, ds, ds);
          this.motes.tint(dm, dust, 0.9 * (1 - q / 5));
        }
        var len = Math.min(75, 12 + b.sp * 0.1), lx = 0, ly = 0, l1 = 0, l2 = 0, s0 = 0;
        for (q = 0; q <= 9; q++) {
          var u = q / 9, bk = R * 0.95 + len * u, w0 = Math.sin(t * 30 - q * 0.8) * R * 0.5 * (1 - u * 0.4);
          var qx = b.x - ca * bk, qy = b.y - sa * bk;
          if (q) for (var sd = -1; sd <= 1; sd += 2) {
            var ln = this.lines.line(lx - sa * s0 * sd, ly + ca * s0 * sd, qx - sa * w0 * sd, qy + ca * w0 * sd, 3.2 * (1 - u * 0.5), 10);
            this.lines.strip(ln, gr, len / 9, 0, 0, 0.95 * (1 - u * 0.8));
          }
          lx = qx; ly = qy; s0 = w0;
        }
      }
      var hk = U.clamp(b.hp / b.max, 0, 1), hx = b.x - 14, hy = b.y - R - 13;
      var hb0 = this.lines.line(hx, hy, hx + 28, hy, 4, 26);
      this.lines.strip(hb0, dk, 28, 0, 0, 0.75);
      if (hk > 0.01) {
        var hb1 = this.lines.line(hx, hy, hx + 28 * hk, hy, 4, 26.5);
        this.lines.strip(hb1, gr, 28 * hk, 0, 0, 0.95);
      }
    }
  },

  setQuality: function (lvl) {
    if (!this.on) return;
    var sh = this.sun.shadow, size = Quality.shadowSize(lvl), on = lvl > 0;
    if (sh.mapSize.x !== size) {
      sh.mapSize.set(size, size);
      if (sh.map) { sh.map.dispose(); sh.map = null; }
    }
    if (on === this.shadowsOn) return;
    this.shadowsOn = on;
    this.renderer.shadowMap.enabled = on;
    this.sun.castShadow = on;
    this.scene.traverse(function (o) {
      var m = o.material;
      if (!m) return;
      if (m.length) { for (var i = 0; i < m.length; i++) m[i].needsUpdate = true; }
      else m.needsUpdate = true;
    });
    this.shadows.k = on ? 0.55 : 1;
  },

  halo: function (x, h, y, r, col, a) {
    if (Save.data.set.low) return;
    var k = this.halos.put(x, h, y, 0, r, r, r);
    this.halos.disc(k, col, 0, 1.8, 1, a);
  },

  syncShots: function () {
    var i, b, k;
    var list = Game.bullets;
    var glow = list.length < 140;
    var hot = this.colCrit, red = this.colFoe;
    var L = this.shotLook(), t = Game.time, c = this._c;
    var tint = L.col, halo = L.halo || tint, tk = L.k, ha = L.halo ? 0.8 : 0.6;
    var crowd = U.clamp((list.length - 40) / 80, 0, 1), sz = 1 - 0.2 * crowd;
    tk *= 1 - 0.4 * crowd; ha *= 1 - 0.75 * crowd;
    var set = L.shape === 'bolt' ? null : this.shotSet(L.shape, !!L.halo), spin = set ? set.spin : 0;
    var shell = !set && L.halo ? (this.cosB.hot || this.cosMake('hot')) : null;
    var tail = L.tail, streak = null, P = Game.player;
    var bits = tail !== 'none' && tail !== 'comet' && glow && !Save.data.set.low;
    if (tail === 'comet') {
      streak = this.cosB.tails || this.cosMake('tails');
      var sm = this.lit > 0.45 ? THREE.AdditiveBlending : THREE.NormalBlending;
      if (streak.mesh.material.blending !== sm) streak.mesh.material.blending = sm;
    }
    for (i = 0; i < list.length; i++) {
      b = list[i];
      var a = Math.atan2(b.vy, b.vx);
      var r = U.clamp(b.r, 3, 6) * (b.crit ? 1.3 : 1) * sz;
      if (L.hue) tint = halo = c.setHSL(Cos.shotHue(t, b.x, b.y) / 360, 1, 0.66, THREE.SRGBColorSpace);
      if (b.ten) {
        var tr = r * 1.15, tc = this.markCol('#35e6cf'), tl = tr * 8;
        k = this.spears.put(b.x, 13, b.y, a, tr * 0.85, tr, tr);
        if (k < 0) break;
        this.spears.tint(k, b.crit ? hot : tc, 1.7);
        this.shotRims.put(b.x, 13, b.y, a, tr * 3.4, tr * 0.95, tr * 0.95);
        var tb = this.lit > 0.45 ? this.strips : this.lines;
        k = tb.line(b.x - Math.cos(a) * tl, b.y - Math.sin(a) * tl, b.x, b.y, tr * 2, 12.5);
        tb.strip(k, tc, tl, 0, 1, 0.8);
      } else if (set) {
        k = set.body.put(b.x, 13, b.y, spin ? a + t * spin : a, r, r, r);
        if (k < 0) break;
        set.body.tint(k, b.crit ? hot : tint, tk);
      } else if (shell) {
        k = this.shots.put(b.x, 13, b.y, a, r * 2.2, r * 0.5, r * 0.5);
        if (k < 0) break;
        this.shots.tint(k, b.crit ? hot : tint, 1.8);
        shell.put(b.x, 13, b.y, a, r * 2.8, r * 0.85, r * 0.85);
        this.shotRims.put(b.x, 13, b.y, a, r * 2.8 + 2.2, r * 0.85 + 1.6, r * 0.85 + 1.6);
      } else {
        k = this.shots.put(b.x, 13, b.y, a, r * 2.8, r * 0.85, r * 0.85);
        if (k < 0) break;
        this.shots.tint(k, b.crit ? hot : tint, tk);
        this.shotRims.put(b.x, 13, b.y, a, r * 2.8 + 2.2, r * 0.85 + 1.6, r * 0.85 + 1.6);
      }
      if (glow) this.halo(b.x, 13, b.y, r * 3, b.ten ? tc : halo, ha);
      var bs = this.shadows.put(b.x + 6, 0.7, b.y + 4, 0, r * 1.3, 1, r * 1.3);
      this.shadows.disc(bs, null, 0, 1.2, 1, 0.5);
      if (b.ten) continue;
      if (streak) {
        var cl = r * 11;
        k = streak.line(b.x, b.y, b.x - Math.cos(a) * cl, b.y - Math.sin(a) * cl, r * 2.8, 12.4);
        streak.strip(k, halo, cl, -cl, 1, 0.95);
      } else if (bits) this.shotTail(tail, b, a, r, t, P);
    }
    list = Game.ebullets;
    var pulse = 1 + Math.sin(Game.time * 14) * 0.08, tt = Game.time, hotW = this.colCrit;
    for (i = 0; i < list.length; i++) {
      b = list[i];
      var er = U.clamp(b.r, 6, 9) * pulse;
      var ec = b.bc ? this.markCol(b.bc) : red, gr = er * 1.9;
      if (b.bk === 1) {
        var fa = Math.atan2(b.vy, b.vx), fc = Math.cos(fa), fs = Math.sin(fa);
        k = this.spears.put(b.x, 13, b.y, fa, er * 0.85, er * 1.05, er * 1.05);
        if (k >= 0) this.spears.tint(k, ec, 3.2);
        this.spearRims.put(b.x, 13, b.y, fa, er * 0.85 + 1.2, er * 1.05 * 1.4, er * 1.05 * 1.4);
        var ft = this.strips.line(b.x - fc * er * 6, b.y - fs * er * 6, b.x, b.y, er * 1.6, 12.5);
        this.strips.strip(ft, ec, er * 6, -er * 2.6, 2, 0.75);
        this.halo(b.x + fc * er * 1.5, 13, b.y + fs * er * 1.5, er * 2.2, hotW, 0.75);
      } else if (b.bk === 2) {
        var qr = er * 1.55;
        k = this.gems.put(b.x, 14, b.y, tt * 7 + i, qr, qr * 1.25, qr);
        if (k >= 0) this.gems.tint(k, ec, 1.9);
        this.eshotRims.put(b.x, 14, b.y, 0, qr + 3.2, qr * 1.25 + 3.2, qr + 3.2);
        this.halo(b.x, 15, b.y, qr * 1.3, hotW, 1);
        gr = qr * 1.7;
      } else if (b.spear) {
        k = this.spears.put(b.x, 14, b.y, b.ang, er, er, er);
        if (k >= 0) this.spears.tint(k, ec, 1.6);
        this.spearRims.put(b.x, 14, b.y, b.ang, er * 1.25, er * 1.4, er * 1.4);
      } else {
        k = this.eshots.put(b.x, 12, b.y, 0, er, er, er);
        if (k >= 0) this.eshots.tint(k, ec, b.bc ? 1.9 : 1.6);
        this.eshotRims.put(b.x, 12, b.y, 0, er + 2.6, er + 2.6, er + 2.6);
      }
      this.halo(b.x, 12, b.y, er * 2.8, ec, 0.8);
      var es = this.shadows.put(b.x + 6, 0.7, b.y + 4, 0, er * 1.2, 1, er * 1.2);
      this.shadows.disc(es, null, 0, 1.2, 1, 0.5);
      var gk = this.rings.put(b.x, 1.2, b.y, 0, gr, 1, gr);
      this.rings.disc(gk, ec, 0.22, 1.2, 0.35, 0.75);
    }
  },

  shotLook: function () {
    var L = this.look || (this.look = { tint: null, col: null, halo: null, hue: false, k: 1.8, shape: 'bolt', tail: 'none' });
    var ti = Cos.cur('tints');
    if (L.tint !== ti) {
      L.tint = ti;
      L.hue = !!ti.hue;
      var stock = ti.id === Cos.base.tints || !ti.col;
      L.col = stock ? this.colAlly : Models.color(ti.col);
      L.halo = ti.halo ? Models.color(ti.halo) : null;
      L.k = stock || ti.halo ? 1.8 : (ti.hue ? 1.15 : 1.3);
      if (L.halo) this.matHot.color.copy(L.halo);
    }
    L.shape = Cos.cur('shapes').id;
    L.tail = Cos.cur('tails').id;
    return L;
  },

  shotSet: function (id, hot) {
    var S = this.shotSets[id] || (this.shotSets[id] = { cold: null, hot: null });
    var set = hot ? S.hot : S.cold;
    if (set) return set;
    var d = View3D.shotShapes[id], self = this;
    if (!d) return null;
    var add = function (b) { self.batches.push(b); self.scene.add(b.mesh); return b; };
    var body = add(new View3D.Batch(View3D.shotGeo(d.p, d.h, 0, hot ? 0.62 : 1, d.gleam), this.matShot, 700, true));
    if (hot) add(new View3D.Batch(View3D.shotGeo(d.p, d.h, 0, 1), this.matHot, 700, false, body));
    else if (d.core) {
      var cg = View3D.shotGeo(d.core.p, 0.18, 0, 1);
      cg.translate(d.core.x, d.h + 0.06, 0);
      add(new View3D.Batch(cg, this.matCore, 700, false, body));
    }
    add(new View3D.Batch(View3D.shotGeo(d.p, d.h, 0.5, 1), this.matRim, 700, false, body));
    set = { body: body, spin: d.spin || 0 };
    if (hot) S.hot = set; else S.cold = set;
    return set;
  },

  cosMake: function (key) {
    var b;
    if (key === 'tails') b = View3D.makeStrips(700, THREE.AdditiveBlending, 5);
    else if (key === 'puffs') b = View3D.makeDiscs(560, THREE.NormalBlending, 6, this.billboardTilt);
    else if (key === 'bits') b = new View3D.Batch(new THREE.BoxGeometry(1, 1, 1), this.matFlat, 560, true);
    else if (key === 'glints') b = new View3D.Batch(View3D.shotGeo(View3D.shotShapes.glint.p, 0.3, 0, 1), this.matShot, 560, true);
    else if (key === 'hot') b = new View3D.Batch(this.shots.mesh.geometry, this.matHot, 700, false);
    else if (key === 'boil') b = View3D.makeDiscs(280, THREE.NormalBlending, 2.6);
    else if (key === 'auraGlow') b = View3D.makeDiscs(8, THREE.AdditiveBlending, 2.5);
    else if (key === 'oils') b = View3D.makeOils(72);
    else if (key === 'rails') b = View3D.makeStrips(200, THREE.AdditiveBlending, 5);
    else if (key === 'bolts') b = View3D.makeStrips(480, THREE.AdditiveBlending, 5.5);
    else if (key === 'boltsN') b = View3D.makeStrips(200, THREE.NormalBlending, 5.4);
    else if (key === 'mats') b = new View3D.Batch(Models.stormMat().geo, this.matLit, 8, false);
    else if (key === 'krStrips') b = View3D.makeStrips(360, THREE.AdditiveBlending, 5);
    else if (key === 'krLines') b = View3D.makeStrips(360, THREE.NormalBlending, 4.9);
    else if (key === 'surge') {
      var sgg = new THREE.PlaneGeometry(1, 1);
      sgg.translate(0, 0.5, 0);
      b = View3D.makeWalls(16, sgg);
    }
    else if (key === 'ovf') {
      var ovg = new THREE.CylinderGeometry(1.34, 1, 1, 12, 6, true, -0.46, 0.92), ouv = ovg.attributes.uv, ov, ou;
      for (ov = 0; ov < ouv.count; ov++) {
        ou = Math.min(ouv.getX(ov) * 12, (1 - ouv.getX(ov)) * 12, ouv.getY(ov) * 6, (1 - ouv.getY(ov)) * 6);
        ouv.setY(ov, ou < 0.5 ? 0 : ou < 1.5 ? 0.42 : 0.5);
      }
      ovg.translate(0, 0.5, 0);
      b = View3D.makeWalls(6, ovg);
    }
    else b = View3D.makeDiscs(48, THREE.NormalBlending, 2.5);
    this.cosB[key] = b;
    this.batches.push(b);
    this.scene.add(b.mesh);
    return b;
  },

  shotTail: function (id, b, ang, r, t, P) {
    var C = this.tailCol || (this.tailCol = {
      smoke: Models.color('#57514b'), smokeLt: Models.color('#d6d0c6'), puff: new THREE.Color(), sparkA: Models.color('#fff3c4'), sparkB: Models.color('#ffb347'),
      ashA: Models.color('#ffd27a'), ashB: Models.color('#ff7a2e'), ashC: Models.color('#9a3118'),
      starA: Models.color('#ffffff'), starB: Models.color('#bcd4ff') });
    var smoke = id === 'smoke', sparks = id === 'sparks', ash = id === 'ash';
    var key = smoke ? 'puffs' : (sparks || ash ? 'bits' : 'glints');
    var B = this.cosB[key] || this.cosMake(key);
    var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;
    var seed = b.vx * 0.0137 + b.vy * 0.0091;
    var n = smoke || sparks || ash ? 3 : 4, life = smoke ? 0.17 : (sparks ? 0.14 : 0.3);
    var len = Math.min(sp * life, 75);
    var px = P ? P.x : 0, py = P ? P.y : 0, pr = P ? (P.r + 5) * (P.r + 5) : 0;
    var j, k, s;
    if (smoke) C.puff.copy(C.smoke).lerp(C.smokeLt, this.theme === 'sea' ? 1 : this.dark);
    for (j = 0; j < n; j++) {
      var ph = t / life + j / n + seed, cyc = Math.floor(ph), age = ph - cyc;
      var h = Math.sin((cyc + j * 7.31) * 12.9898 + seed * 78.233) * 43758.5453;
      h -= Math.floor(h);
      var side = h * 2 - 1, d = r * 1.4 + age * len;
      var x = b.x - ux * d, y = b.y - uy * d;
      if (smoke) {
        s = side * r * 1.6 * age;
        x -= uy * s; y += ux * s;
        if ((x - px) * (x - px) + (y - py) * (y - py) < pr) continue;
        s = r * (1 + 1.8 * age);
        k = B.put(x, 13 + age * 6, y, 0, s, s, s);
        B.disc(k, C.puff, 0, 0.6, 1, 0.7 * (1 - age));
      } else if (sparks) {
        s = side * r * 4.2 * age;
        x -= uy * s; y += ux * s;
        if ((x - px) * (x - px) + (y - py) * (y - py) < pr) continue;
        s = r * 0.6 * (1 - age * 0.7);
        k = B.put(x, 13 - age * 7, y, ang + (side > 0 ? 1.2 : -1.2), s * 3, s, s);
        B.tint(k, age < 0.4 ? C.sparkA : C.sparkB, 1.6);
      } else if (ash) {
        s = side * r * 1.1;
        x -= uy * s; y += ux * s;
        if ((x - px) * (x - px) + (y - py) * (y - py) < pr) continue;
        s = r * (0.75 - age * 0.4);
        k = B.put(x, 13 + age * age * 24, y, cyc + t * 3, s, s, s);
        B.tint(k, age < 0.35 ? C.ashA : (age < 0.7 ? C.ashB : C.ashC), 1.5);
      } else {
        s = side * r * 1.7;
        x -= uy * s; y += ux * s;
        if ((x - px) * (x - px) + (y - py) * (y - py) < pr) continue;
        s = r * (0.45 + 0.8 * (0.5 + 0.5 * Math.sin(t * 16 + j * 2.4 + seed * 31))) * (1 - age * 0.6);
        k = B.put(x, 11 + h * 5, y, t * 1.5 + j, s, s, s);
        B.tint(k, j % 3 ? C.starA : C.starB, 1.6);
      }
    }
  },

  syncAura: function (p, r) {
    var it = Cos.cur('auras'), id = it.id;
    if (!it.col) return;
    var D = this.cosB.aura || this.cosMake('aura'), M = this.motes;
    var col = Models.color(it.col), t = Game.time, x = p.x, y = p.y;
    var R = Math.min(p.st.pickup, r * 2.6), fx = !Save.data.set.low;
    var i, k, a, q, s, ca, sa, lite;
    if (id === 'dust') {
      lite = Models.color('#f6e6c8');
      for (i = 0; i < 3; i++) {
        q = R * (0.15 - i * 0.05);
        k = D.put(x, 1, y, 0, R * 0.85 + q, 1, R * 0.85 + q);
        D.disc(k, i < 2 ? col : lite, 2 * q / (R * 0.85 + q), 0, 0, 0.13 + i * 0.07);
      }
      if (fx) for (i = 0; i < 7; i++) {
        a = i * 0.9 + t * (0.25 + Cos.rnd(i) * 0.2);
        q = R * (0.7 + Cos.rnd(i + 9) * 0.28);
        k = M.put(x + Math.cos(a) * q, 3 + 1.5 * Math.sin(t * 1.3 + i), y + Math.sin(a) * q, a, 1.5, 1.5, 1.5);
        M.tint(k, lite, 1.1);
      }
    } else if (id === 'deep') {
      lite = Models.color('#c4ecff');
      k = D.put(x, 1, y, 0, R, 1, R);
      D.disc(k, Models.color('#1f66b8'), 0, 0.5, 1, 0.4);
      k = D.put(x, 1.05, y, 0, R * 0.98, 1, R * 0.98);
      D.disc(k, col, 2.4 / (R * 0.98), 0, 0, 0.4);
      for (i = 0; i < 3; i++) {
        a = (t * 0.45 + i / 3) % 1;
        q = R * (0.34 + a * 0.64);
        k = D.put(x, 1.1, y, 0, q, 1, q);
        D.disc(k, a < 0.45 ? lite : col, (4.4 - a * 2) / q, 0, 0, 0.65 * (1 - a) * (1 - a * 0.25));
      }
    } else if (id === 'void') {
      lite = Models.color('#e6ccff');
      k = D.put(x, 1, y, 0, R * 0.97, 1, R * 0.97);
      D.disc(k, col, 2.2 / (R * 0.97), 0, 0.42, 0.36);
      if (fx) for (i = 0; i < 9; i++) {
        q = 1 - (t * 0.6 + Cos.rnd(i + 3)) % 1;
        a = i * 0.698 + Cos.rnd(i) + (1 - q) * 0.7;
        s = 1.7 * Math.min(1, q * 1.6);
        k = M.put(x + Math.cos(a) * R * (0.36 + q * 0.58), 2.4, y + Math.sin(a) * R * (0.36 + q * 0.58), a, s * 2, s, s);
        M.tint(k, lite, 1.3);
      }
    } else if (id === 'wrath') {
      var rin = R * 0.75, red = Models.color('#ff3d2e'), gold = Models.color('#ffd24a');
      var G = this.cosB.auraGlow || this.cosMake('auraGlow');
      k = D.put(x, 0.95, y, 0, R * 0.92, 1, R * 0.92);
      D.disc(k, Models.color('#a8180c'), 0, 0.9, 1, 0.26);
      k = G.put(x, 1, y, 0, R, 1, R);
      G.disc(k, Models.color('#ff4a1e'), 0, 1.3, 1, 0.3 + 0.07 * Math.sin(t * 6));
      k = D.put(x, 1.2, y, 0, rin, 1, rin);
      D.disc(k, col, 3 / rin, 0, 0, 0.6);
      for (i = 0; i < 16; i++) {
        a = i / 16 * Math.PI * 2 + t * 0.35;
        ca = Math.cos(a); sa = Math.sin(a);
        q = R * (0.2 + 0.07 * Math.sin(t * 6 + i * 1.7) + 0.05 * Math.sin(t * 9.7 + i * 0.9));
        k = D.put(x + ca * (rin + q * 0.5), 1.05, y + sa * (rin + q * 0.5), a, q * 0.62, 1, R * 0.085);
        D.disc(k, red, 0, 0.45, 1, 0.6);
        k = D.put(x + ca * (rin + q * 0.3), 1.1, y + sa * (rin + q * 0.3), a, q * 0.4, 1, R * 0.05);
        D.disc(k, gold, 0, 0.45, 1, 0.62);
      }
      if (fx) for (i = 0; i < 10; i++) {
        q = (t * 0.7 + Cos.rnd(i)) % 1;
        a = Cos.rnd(i + 3) * 6.283 + t * 0.35 + q * 0.9;
        s = 2.2 * (1 - q * 0.55);
        lite = q < 0.4 ? gold : (q < 0.75 ? col : red);
        var er = rin + R * 0.12 * Cos.rnd(i + 7), ex = x + Math.cos(a) * er, ey = y + Math.sin(a) * er, eh = 3 + q * 34;
        k = M.put(ex, eh, ey, q * 5 + i, s, s, s);
        M.tint(k, lite, 1.7);
        this.halo(ex, eh, ey, 7 * (1 - q * 0.5), lite, 0.4 * (1 - q));
      }
    } else if (id === 'sun') {
      var r0 = R * 0.6, amber = Models.color('#f08a00'), wt = Models.color('#fffbe8');
      var G2 = this.cosB.auraGlow || this.cosMake('auraGlow'), pulse = Math.sin(t * 3);
      lite = Models.color('#fff2b8');
      k = D.put(x, 0.95, y, 0, R * 0.88, 1, R * 0.88);
      D.disc(k, amber, 0, 1, 1, 0.22);
      k = G2.put(x, 1, y, 0, R, 1, R);
      G2.disc(k, Models.color('#ffb020'), 0, 1.2, 1, 0.32 + 0.08 * pulse);
      k = D.put(x, 1.2, y, 0, r0, 1, r0);
      D.disc(k, lite, 3 / r0, 0, 0, 0.55 + 0.1 * pulse);
      for (i = 0; i < 16; i++) {
        a = i / 16 * Math.PI * 2 + t * 0.5;
        ca = Math.cos(a); sa = Math.sin(a);
        q = R * (i % 2 ? 0.2 : 0.4 + 0.04 * Math.sin(t * 4 + i));
        k = D.put(x + ca * (r0 + q * 0.5), 1.05, y + sa * (r0 + q * 0.5), a, q * 0.56, 1, R * 0.095);
        D.disc(k, amber, 0, 0.45, 1, i % 2 ? 0.32 : 0.44);
        k = D.put(x + ca * (r0 + q * 0.5), 1.1, y + sa * (r0 + q * 0.5), a, q * 0.5, 1, R * 0.05);
        D.disc(k, col, 0, 0.45, 1, i % 2 ? 0.48 : 0.62);
      }
      for (i = 0; i < 8; i++) {
        a = i / 8 * Math.PI * 2 - t * 0.8;
        q = r0 * 0.8;
        k = D.put(x + Math.cos(a) * q, 1.15, y + Math.sin(a) * q, a, R * 0.07, 1, R * 0.035);
        D.disc(k, wt, 0, 0.45, 1, 0.45);
      }
      if (fx) for (i = 0; i < 12; i++) {
        a = (t * 0.5 + Cos.rnd(i)) % 1;
        q = Cos.rnd(i + 5) * 6.283;
        s = 2.2 * (1 - a);
        var sr = R * (0.5 + 0.45 * Cos.rnd(i + 11)), sx = x + Math.cos(q) * sr, sy = y + Math.sin(q) * sr, sh = 3 + a * 34;
        k = M.put(sx, sh, sy, a * 5, s, s * 1.4, s);
        M.tint(k, lite, 1.6);
        this.halo(sx, sh, sy, 7 * (1 - a * 0.5), col, 0.45 * (1 - a));
      }
    }
  },

  syncPickups: function () {
    var i, t = Game.time;
    var gem = Models.color(CFG.col.gem);
    for (i = 0; i < Game.gems.length; i++) {
      var g = Game.gems[i];
      var y = 6 + Math.sin(t * 3 + g.x * 0.1) * 2;
      var k = this.gems.put(g.x, y, g.y, t * 2 + g.x, g.r * 0.9, g.r * 1.3, g.r * 0.9);
      if (k < 0) break;
      this.gems.tint(k, gem, 1.3);
      this.halo(g.x, y, g.y, g.r * 2.6, gem, 0.45);
    }
    var full = Game.player && Game.player.hp >= Game.player.st.maxHp && !Game.player.evo.siphon;
    for (i = 0; i < Game.heals.length; i++) {
      var h = Game.heals[i];
      if (h.life < 4 && Math.floor(h.life * 6) % 2 === 0) continue;
      if (full) { this.heals.put(h.x, 5, h.y, 0.6, 3.6, 3.6, 3.6); continue; }
      this.heals.put(h.x, 9 + Math.sin(t * 3) * 2, h.y, t * 1.5, 5, 5, 5);
      this.halo(h.x, 9, h.y, 22, Models.color(CFG.col.heal), 0.6);
    }
    var BC = CFG.col.buff, cols = { scrap: '#ffd27d', heal: '#7ee08a', rage: BC.rage, haste: BC.haste, shield: BC.shield };
    for (i = 0; i < Game.drops.length; i++) {
      var d = Game.drops[i];
      if (d.life < 5 && Math.floor(d.life * 6) % 2 === 0) continue;
      var c = Models.color(cols[d.t] || '#ffd27d');
      var yy = 10 + Math.sin(d.bob) * 3;
      var dk = this.drops.put(d.x, yy, d.y, t * 1.2, d.r * 0.9, d.r * 0.9, d.r * 0.9);
      if (dk >= 0) this.drops.tint(dk, c, 1.3);
      this.halo(d.x, yy, d.y, d.r * 2.6, c, 0.6);
      var ds = this.glows.put(d.x, 1, d.y, 0, d.r * 2, 1, d.r * 2);
      this.glows.disc(ds, c, 0, 1.4, 1, 0.4);
    }
  },

  syncHazards: function () {
    var i, pink = Models.color(CFG.col.enemyShot), white = Models.color('#ffffff');
    for (i = 0; i < Game.mines.length; i++) {
      var m = Game.mines[i];
      var blink = m.t < 0.8 ? (Math.floor(m.t * 12) % 2 === 0) : (Math.floor(m.t * 4) % 2 === 0);
      this.mines.put(m.x, 0, m.y, 0, 9, 9, 9);
      var li = this.mineLights.put(m.x, 6, m.y, 0, 9, 9, 9);
      if (li >= 0) this.mineLights.tint(li, blink ? white : pink, 1.5);
      if (blink) this.halo(m.x, 6, m.y, 20, pink, 0.9);
      var rr = this.rings.put(m.x, 1.4, m.y, 0, m.r, 1, m.r);
      this.rings.disc(rr, pink, 2.5 / m.r, 0, 0, 0.45);
      var rf = this.glows.put(m.x, 1.2, m.y, 0, m.r, 1, m.r);
      this.glows.disc(rf, pink, 0, 0, 0.12 * (1 - m.t / 2.6) + 0.04, 1);
    }
    var shock = Models.color(CFG.col.shock);
    for (i = 0; i < Game.waves.length; i++) {
      var w = Game.waves[i];
      var k = Math.min(1, (1 - w.r / w.max) * 3);
      var wr = this.rings.put(w.x, 2, w.y, 0, w.r + 22, 1, w.r + 22);
      this.rings.disc(wr, shock, Math.min(0.9, 44 / (w.r + 22)), 0, 0, 0.62 * k);
      var wc = this.rings.put(w.x, 2.4, w.y, 0, w.r + 3, 1, w.r + 3);
      this.rings.disc(wc, white, Math.min(0.5, 6 / (w.r + 3)), 0, 0, 0.9 * k);
      var wg = this.glows.put(w.x, 2, w.y, 0, w.r + 30, 1, w.r + 30);
      this.glows.disc(wg, shock, Math.min(0.9, 60 / (w.r + 30)), 0, 0, 0.45 * k);
      var ww = this.shockwalls.put(w.x, 0, w.y, 0, w.r, 26, w.r);
      this.shockwalls.wall(ww, shock, 0.55 * k);
    }
    var green0 = Models.color(CFG.col.heal), sick = Models.color('#c9e86a'), green;
    for (i = 0; i < Game.clouds.length; i++) {
      var c = Game.clouds[i];
      var a = Math.min(1, c.life / 2);
      green = c.evo ? sick : green0;
      var cg = this.glows.put(c.x, 1.5, c.y, Game.time * 0.3, c.r, 1, c.r);
      this.glows.disc(cg, green, 0, 0.5, 1, 0.22 * a);
      var cr = this.rings.put(c.x, 1.8, c.y, 0, c.r * 0.95, 1, c.r * 0.95);
      this.rings.disc(cr, green, 2 / c.r, 0, 0, 0.5 * a);
      for (var sp = 0; sp < 12; sp++) {
        var sa = sp * 2.39996 + i;
        var srad = c.r * 0.85 * ((sp * 0.618) % 1);
        var ph = (Game.time * 0.25 + sp * 0.11) % 1;
        var ss = 2 + 2 * Math.sin(ph * Math.PI);
        var mk = this.motes.put(c.x + Math.cos(sa) * srad, 3 + ph * 34, c.y + Math.sin(sa) * srad, ph * 6, ss, ss, ss);
        this.motes.tint(mk, green, 1.2 * a);
      }
    }
  },

  syncTrophy: function (p) {
    var T = Trophy, N = T.N, i, k, t = Game.time, white = Models.color('#ffffff');
    var cc = this.trCol || (this.trCol = {
      mine: Models.color('#ffd27d'), post: Models.color('#b6e07a'), ice: Models.color('#7ec8ff'),
      spear: Models.color('#c0a8ff'), beam: Models.color('#ff4d8d'), wasp: Models.color('#ffd24a')
    });
    if (p.tr.driller && p.alive && p.trs) {
      var ts = p.trs, ND = N.drill, dc = Math.cos(ts.da), dsn = Math.sin(ts.da), hit = ts.drHit > 0;
      var jt = Math.sin(t * (hit ? 95 : 45)) * (hit ? 1.4 : 0.5), dpx = -dsn, dpy = dc;
      var bx = p.x + dc * (p.r * 0.85 + jt), by = p.y + dsn * (p.r * 0.85 + jt);
      var sxl = ND.len / 2.4, syw = ND.w / 0.9;
      this.drills.put(bx, ND.w * 0.75, by, ts.da, sxl, syw, syw);
      var dcol = this.markCol(Bosses.byId('driller').trim), ph = (t * 150) % 14;
      for (var dl = -1; dl <= 1; dl++) {
        var off = dl * (ND.w + 5), lx = bx + dpx * off * (dl ? 1 : 0), ly = by + dpy * off * (dl ? 1 : 0);
        var lL = ND.len + 14 - Math.abs(dl) * 8 + ph;
        var dli = this.strips.line(lx - dc * ph, ly - dsn * ph, lx - dc * ph + dc * lL, ly - dsn * ph + dsn * lL, dl ? 2.5 : 4, 1.6);
        this.strips.strip(dli, dcol, lL, 14, 0, hit ? 0.95 : 0.55);
      }
      var tx = bx + dc * ND.len, ty = by + dsn * ND.len;
      var dg = this.glows.put(tx, 1.3, ty, 0, ND.w * (hit ? 2.4 : 1.4), 1, ND.w * (hit ? 2.4 : 1.4));
      this.glows.disc(dg, dcol, 0, 1.4, 1, hit ? 0.8 : 0.35);
      if (hit) {
        for (var sp = 0; sp < 4; sp++) {
          var sph = (t * 3.5 + sp * 0.25) % 1, spa = ts.da + Math.PI + (sp - 1.5) * 0.7;
          var sm = this.motes.put(tx + Math.cos(spa) * sph * 26, 5 + Math.sin(sph * 3.1) * 14, ty + Math.sin(spa) * sph * 26, sph * 9, 3, 3, 3);
          this.motes.tint(sm, white, 2 * (1 - sph));
        }
      }
      var spk = this.markCol('#ffd890'), den = Game.enemies;
      for (var di = 0; di < den.length; di++) {
        var de = den[di], dage = t - (de.drAt || -9);
        if (dage < 0 || dage > 0.22 || de.dead) continue;
        var dq = dage / 0.22, cx = de.x - Math.cos(de.drA) * de.r, cy = de.y - Math.sin(de.drA) * de.r;
        for (var dj = 0; dj < 6; dj++) {
          var dsa = de.drA + Math.PI + (dj % 2 ? 1 : -1) * (0.9 + (dj >> 1) * 0.35), dsl = 6 + dq * (30 + (dj >> 1) * 10);
          var dm = this.motes.put(cx + Math.cos(dsa) * dsl, 10 + Math.sin(dq * 3) * 9, cy + Math.sin(dsa) * dsl, dsa, 4.2, 1.6, 1.6);
          if (dm < 0) break;
          this.motes.tint(dm, dj < 2 ? white : spk, 2.8 * (1 - dq));
        }
        if (dage < 0.14) {
          var dr = this.rings.put(cx, 10, cy, 0, 8 + dq * 46, 1, 8 + dq * 46);
          this.rings.disc(dr, spk, 0.22, 0, 0, 1 - dq * 1.5);
          this.halo(cx, 10, cy, 30, spk, 1 - dq);
        }
      }
    }
    for (i = 0; i < T.mines.length; i++) {
      var m = T.mines[i], on = m.arm <= 0, bl = on && Math.floor(t * 6) % 2 === 0;
      if (m.wet) {
        var mb = Math.sin(t * 2.2 + m.bob) * 1.3 - 1.5, rp = 13 + 3 * Math.sin(t * 3 + m.bob);
        this.pmines.put(m.x, mb, m.y, m.bob, 8, 8, 8);
        k = this.mineLights.put(m.x, 10.6 + mb, m.y, 0, 6, 6, 6);
        var mw = this.rings.put(m.x, 1.1, m.y, 0, rp, 1, rp);
        this.rings.disc(mw, white, 1.5 / rp, 0, 0, 0.3);
      } else {
        this.mines.put(m.x, 0, m.y, 0, 8, 8, 8);
        k = this.mineLights.put(m.x, 5.5, m.y, 0, 8, 8, 8);
      }
      if (k >= 0) this.mineLights.tint(k, bl ? white : cc.mine, on ? 1.5 : 0.6);
      if (on) {
        var mr = this.rings.put(m.x, 1.3, m.y, 0, N.mine.trig + 10, 1, N.mine.trig + 10);
        this.rings.disc(mr, cc.mine, 2 / (N.mine.trig + 10), 0, 0, 0.35);
        if (bl) this.halo(m.x, 6, m.y, 16, cc.mine, 0.8);
      }
    }
    for (i = 0; i < T.posts.length; i++) {
      var o = T.posts[i], oa = Math.min(1, o.life / 1.2), ol = U.dist(o.x1, o.y1, o.x2, o.y2);
      for (var e2 = 0; e2 < 2; e2++) {
        var px = e2 ? o.x2 : o.x1, py = e2 ? o.y2 : o.y1;
        var pw = this.shockwalls.put(px, 0, py, 0, 7, 46, 7);
        this.shockwalls.wall(pw, cc.post, 0.95 * oa);
        var pg = this.glows.put(px, 1.2, py, 0, 30, 1, 30);
        this.glows.disc(pg, cc.post, 0, 1.4, 1, 0.55 * oa);
        this.halo(px, 40, py, 14, cc.post, 0.7 * oa);
      }
      var os = this.strips.line(o.x1, o.y1, o.x2, o.y2, 9, 22);
      this.strips.strip(os, cc.post, ol, 0, 1, 0.85 * oa);
      var oc = this.strips.line(o.x1, o.y1, o.x2, o.y2, 2.5, 22.2);
      this.strips.strip(oc, white, ol, 0, 0, 0.7 * oa);
      var og = this.lines.line(o.x1, o.y1, o.x2, o.y2, 5, 0.9);
      this.lines.strip(og, cc.post, ol, 14, 0, 0.4 * oa);
    }
    var R = N.chill.r * p.st.radius;
    for (i = 0; i < T.chills.length; i++) {
      var c = T.chills[i], ca = U.clamp(1 - (c.t - N.chill.t) / 0.35, 0, 1), cr = Math.max(8, c.r);
      var cw = this.rings.put(c.x, 2, c.y, 0, cr + 16, 1, cr + 16);
      this.rings.disc(cw, cc.ice, Math.min(0.9, 30 / (cr + 16)), 0, 0, 0.55 * ca);
      var ce = this.rings.put(c.x, 2.4, c.y, 0, cr + 2, 1, cr + 2);
      this.rings.disc(ce, white, Math.min(0.5, 5 / (cr + 2)), 0, 0, 0.8 * ca);
      var cs = this.shockwalls.put(c.x, 0, c.y, 0, cr, 22, cr);
      this.shockwalls.wall(cs, cc.ice, 0.45 * ca);
      if (c.r < R) {
        var cg = this.glows.put(c.x, 1.4, c.y, 0, cr, 1, cr);
        this.glows.disc(cg, cc.ice, 0, 0.8, 1, 0.12 * ca);
      }
    }
    if (p.tr.cachalot) {
      var snc = this.markCol(Bosses.byId('cachalot').trim), SN = Trophy.N.sonar, snw = this.colWhite || (this.colWhite = Models.color('#ffffff'));
      for (i = 0; i < Trophy.sonars.length; i++) {
        var sw = Trophy.sonars[i], swk = Math.min(1, (1 - sw.r / SN.r) * 2) * sw.a;
        if (sw.d > 0 || sw.r < 8) continue;
        k = this.rings.put(sw.x, 2.1, sw.y, 0, sw.r + 5, 1, sw.r + 5);
        this.rings.disc(k, snc, Math.min(0.5, 8 / (sw.r + 5)), 0, 0, 0.55 * swk);
        k = this.rings.put(sw.x, 2, sw.y, 0, sw.r, 1, sw.r);
        this.rings.disc(k, snw, Math.min(0.5, 3 / sw.r), 0, 0, 0.35 * swk);
        if (sw.r > 60) {
          k = this.rings.put(sw.x, 1.8, sw.y, 0, sw.r - 30, 1, sw.r - 30);
          this.rings.disc(k, snc, Math.min(0.5, 5 / (sw.r - 30)), 0, 0, 0.16 * swk);
        }
      }
      var sl = Game.enemies;
      for (i = 0; i < sl.length; i++) {
        var so = sl[i];
        if (so.dead || !(so.sonU > Game.time)) continue;
        var spop = 1 - Math.min(1, (Game.time - (so.sonA || 0)) / 0.25), sr2 = (so.r * 1.35 + 4) * (1 + 0.7 * spop);
        k = this.rings.put(so.x, 1.8, so.y, 0, sr2, 1, sr2);
        this.rings.disc(k, snc, Math.min(0.5, (4 + 3 * spop) / sr2), 0, 0, 0.75 + 0.25 * spop);
      }
    }
    if (p.tr.hermit && p.trs && !(p.trs.hsh > 0)) {
      var hpc = this.colHsh || (this.colHsh = Models.color('#9fd8ff')), hpr = p.r + 7;
      for (i = 0; i < 6; i++) {
        var hpa = i / 6 * Math.PI * 2 + Game.time * 0.6;
        k = this.debris.put(p.x + Math.cos(hpa) * hpr, 12, p.y + Math.sin(hpa) * hpr, hpa, 4, 16, hpr * 0.9);
        this.debris.tint(k, hpc, 1.25);
      }
      k = this.rings.put(p.x, 2, p.y, 0, hpr + 4, 1, hpr + 4);
      this.rings.disc(k, hpc, 4 / (hpr + 4), 0, 0, 0.55 + 0.2 * Math.sin(Game.time * 5));
    }
    if (p.tr.stormer && p.alive) {
      var rdk = Trophy.rodK(p), rdc = this.markCol('#9a84ff');
      if (rdk > 0) {
        k = this.rings.put(p.x, 2.2, p.y, 0, p.r + 10, 1, p.r + 10);
        this.rings.disc(k, rdc, 4 / (p.r + 10), 0, 0, rdk < 1 ? 0.3 + 0.4 * rdk : 0.7 + 0.25 * (Math.sin(Game.time * 31) > 0 ? 1 : 0));
        if (rdk >= 1 && !Save.data.set.low && Math.random() < 0.5) {
          var rsa = Math.random() * 6.28;
          k = this.motes.put(p.x + Math.cos(rsa) * p.r, 20 + Math.random() * 20, p.y + Math.sin(rsa) * p.r, Game.time * 9, 3, 3, 3);
          this.motes.tint(k, this.markCol('#efe8ff'), 2);
        }
      }
    }
    if (T.tents.length) {
      var tcl = this.trTent || (this.trTent = Models.color(T.col)), tcw = this.markCol('#f0b8ff');
      for (i = 0; i < T.tents.length; i++) {
        var tq = T.tents[i];
        this.krTent(tq.x, tq.y, 2, tq.a, Math.max(6, tq.l), tq.h, 13, tq.st === 1 ? 0.1 : 0.04, tq.wv, 10, tq.st === 2 ? tcw : tcl, tq.st === 2 ? 1.5 : 1.25);
        k = this.rings.put(tq.x, 1.8, tq.y, 0, 20, 1, 20);
        this.rings.disc(k, tcl, 0.25, 0, 0.2, 0.7);
      }
    }
    if (Trophy.zaps.length) {
      var RB = this.cosB.bolts || this.cosMake('bolts'), rzh = this.markCol('#efe8ff'), rzv = this.markCol('#9a84ff');
      for (i = 0; i < Trophy.zaps.length; i++) {
        var rz = Trophy.zaps[i], rzo = Bosses.boltPath(rz.x0, rz.y0, rz.x1, rz.y1, rz.sd + Math.floor(Game.time / 0.05), 0.08, 0).p, rza = Math.min(1, rz.t / 0.12);
        for (var rzj = 3; rzj < rzo.length; rzj += 3) {
          k = RB.putSeg(rzo[rzj - 3], 16, rzo[rzj - 2], rzo[rzj], 16, rzo[rzj + 1], 12);
          RB.strip(k, rzv, 10, 0, 1, 0.6 * rza);
          k = RB.putSeg(rzo[rzj - 3], 16, rzo[rzj - 2], rzo[rzj], 16, rzo[rzj + 1], 4);
          RB.strip(k, rzh, 10, 0, 0, rza);
        }
      }
    }
    if (p.tr.squall && World.sea && p.alive && !World.land(p.x, p.y, 0)) {
      var twc = this.markCol('#ffffff'), tc = Math.cos(p.ang), ts = Math.sin(p.ang);
      for (i = 0; i < 3; i++) {
        var tf = (Game.time * 1.6 + i / 3) % 1, to = (i - 1) * p.r * 0.9, td = p.r * 0.4 + tf * p.r * 2.4;
        var tx = p.x + tc * td - ts * to, ty = p.y + ts * td + tc * to;
        k = this.lines.line(tx, ty, tx + tc * 20, ty + ts * 20, 3, 6);
        this.lines.strip(k, twc, 20, 0, 1, 0.75 * Math.sin(tf * Math.PI));
      }
    }
    if (p.tr.leviathan) {
      var dzl = Game.enemies, dzc = this.foamCol || (this.foamCol = Models.color('#e8fbff'));
      for (i = 0; i < dzl.length; i++) {
        var dz = dzl[i];
        if (dz.dead || !(dz.dazeT > Game.time) || !(dz.frz > 0)) continue;
        for (var dj = 0; dj < 3; dj++) {
          var da = t * 6 + dj * 2.094, dr = dz.r * 0.8;
          k = this.motes.put(dz.x + Math.cos(da) * dr, dz.r * 1.6 + 14, dz.y + Math.sin(da) * dr, dj, 4, 4, 4);
          this.motes.tint(k, dzc, 1.8);
        }
      }
    }
    if (p.tr.frostmaw) {
      var en = Game.enemies;
      for (i = 0; i < en.length; i++) {
        var fe = en[i];
        if (fe.frz <= 0 || fe.dead) continue;
        var fg = this.glows.put(fe.x, 1.5, fe.y, 0, fe.r * 1.7, 1, fe.r * 1.7);
        if (fg < 0) break;
        this.glows.disc(fg, cc.ice, 0, 1.2, 1, 0.7 * Math.min(1, fe.frz * 2));
        this.halo(fe.x, 12, fe.y, fe.r * 1.6, cc.ice, 0.5 * Math.min(1, fe.frz * 2));
      }
    }
    for (i = 0; i < T.spears.length; i++) {
      var s = T.spears[i], sa = s.fly ? 1 : Math.min(1, s.life / 0.8);
      if (s.fly) {
        k = this.spears.put(s.x, 14, s.y, s.a, 9, 9, 9);
        if (k >= 0) this.spears.tint(k, cc.spear, 1.7);
        this.halo(s.x, 14, s.y, 26, cc.spear, 0.8);
        var st = this.strips.line(s.x - Math.cos(s.a) * 90, s.y - Math.sin(s.a) * 90, s.x, s.y, 10, 13);
        this.strips.strip(st, cc.spear, 90, -45, 2, 0.6);
        continue;
      }
      k = this.spears.put(s.x, 6, s.y, s.a, 9, 9, 9);
      if (k >= 0) this.spears.tint(k, cc.spear, 1.3 * sa);
      var wb = this.debris.put(s.x, 13, s.y, s.a + Math.PI / 2, N.spear.len, 26, 7);
      if (wb >= 0) this.debris.tint(wb, cc.spear, 0.9 * sa + 0.1);
      var wg = this.glows.put(s.x, 1.2, s.y, s.a, N.spear.len * 0.6, 1, N.spear.len * 0.6);
      this.glows.disc(wg, cc.spear, 0, 1.4, 1, 0.35 * sa);
    }
    if (p.tr.warden) {
      var ba = p.trs.beamA, bx = Math.cos(ba), by = Math.sin(ba), L = N.beam.len;
      var x0 = p.x + bx * 18, y0 = p.y + by * 18, x1 = p.x + bx * L, y1 = p.y + by * L;
      var bf = -(L - 18) * 0.45;
      var bs = this.strips.line(x0, y0, x1, y1, N.beam.w * 2.6, 6);
      this.strips.strip(bs, cc.beam, L - 18, bf, 1, 0.9);
      var bc = this.strips.line(x0, y0, x1, y1, N.beam.w * 0.6, 6.2);
      this.strips.strip(bc, white, L - 18, bf, 0, 0.75);
      var bg = this.glows.put(x1, 1.4, y1, 0, 18, 1, 18);
      this.glows.disc(bg, cc.beam, 0, 1.4, 1, 0.25);
    }
    for (i = 0; i < T.drones.length; i++) {
      var d = T.drones[i], dh = 20 + Math.sin(t * 9 + i) * 3;
      k = this.orbs.put(d.x, dh, d.y, t * 8 + i, 7, 4.5, 7);
      if (k >= 0) this.orbs.tint(k, cc.wasp, 1.6);
      this.halo(d.x, dh, d.y, 15, cc.wasp, 0.8);
      var ds = this.shadows.put(d.x + 5, 0.6, d.y + 4, 0, 5, 1, 5);
      this.shadows.disc(ds, null, 0, 1, 1, 0.35);
    }
    if (T.drops.length) {
      var gc = this.markCol(Bosses.byId('crane').trim), gcol = this.cargoCols || (this.cargoCols = [Models.color('#7a3424'), Models.color('#2f5560'), Models.color('#6b6a3a'), Models.color('#8a6a2f')]);
      for (i = 0; i < T.drops.length; i++) {
        var dr = T.drops[i], dk = 1 - dr.t / N.cargo.tell;
        var dri = this.rings.put(dr.x, 1.6, dr.y, 0, N.cargo.r, 1, N.cargo.r);
        this.rings.disc(dri, gc, Math.min(0.5, 6 / N.cargo.r), 0, 0.06, 0.5 + 0.4 * dk);
        var dbx = this.debris.put(dr.x, 24 + 260 * (1 - dk) * (1 - dk), dr.y, i * 1.3, 100, 40, 44);
        this.debris.tint(dbx, gcol[i % 4], 1);
        var dsh = this.shadows.put(dr.x, 0.6, dr.y, 0, 20 + 36 * dk, 1, 16 + 20 * dk);
        this.shadows.disc(dsh, null, 0, 1.1, 1, 0.2 + 0.4 * dk);
      }
    }
    if (T.scraps.length) {
      var rG = this.markCol('#ffcf4a'), rR = N.rain.r;
      var rC = this.rainCols || (this.rainCols = [Models.color('#9a8a70'), Models.color('#a8542c'), Models.color('#6f7a80'), Models.color('#c08a3a'), Models.color('#7a3424')]);
      for (i = 0; i < T.scraps.length; i++) {
        var rs = T.scraps[i], rk = rs.st ? 1 : 1 - rs.t / rs.T, rh = rs.st ? 12 - 26 * (1 - Math.min(1, rs.t / 0.3)) : 12 + 420 * (1 - rk);
        var sw = [46, 34, 58, 30, 40][rs.i % 5], sd = [18, 28, 22, 30, 16][rs.i % 5], spn = rs.st ? 0 : Game.time * 7;
        if (!rs.st) {
          var rr1 = this.rings.put(rs.x, 1.6, rs.y, 0, rR, 1, rR);
          this.rings.disc(rr1, rG, Math.min(0.5, 4.5 / rR), 0, 0, 0.55 + 0.4 * rk);
          var rr2 = this.rings.put(rs.x, 1.6, rs.y, 0, rR * (1.02 - rk), 1, rR * (1.02 - rk));
          this.rings.disc(rr2, rG, Math.min(0.5, 3 / (rR * (1.02 - rk))), 0, 0, 0.8);
          var rsh = this.shadows.put(rs.x, 0.6, rs.y, 0, 10 + 26 * rk, 1, 8 + 18 * rk);
          this.shadows.disc(rsh, null, 0, 1.1, 1, 0.2 + 0.4 * rk);
          var rt = this.strips.putSeg(rs.x, rh + 20, rs.y, rs.x, rh + 130, rs.y, 16);
          this.strips.strip(rt, rG, 110, -80, 1, 0.5);
        }
        var rb = this.debris.put(rs.x, rh, rs.y, rs.i * 1.3 + spn, sw, 16, sd);
        this.debris.tint(rb, rC[rs.i % 5], 1.1);
        rb = this.debris.put(rs.x + 6, rh + 8, rs.y - 4, rs.i * 2.1 + spn, sd, 12, sw * 0.5);
        this.debris.tint(rb, rC[(rs.i + 2) % 5], 1);
      }
    }
    if (T.watch.length) {
      var wcl = this.markCol(Bosses.byId('beacon').trim), rope = this.ropeCol || (this.ropeCol = Models.color('#2a3038'));
      var wcon = this.colConc || (this.colConc = Models.color('#77736a'));
      for (i = 0; i < T.watch.length; i++) {
        var wo = T.watch[i], wa0 = Math.min(1, wo.life / 0.6), wsk = Math.min(1, (N.watch.life - wo.life) / 0.3);
        var wb0 = this.debris.put(wo.x, 7, wo.y, 0, 26, 14, 26);
        this.debris.tint(wb0, wcon, 1);
        var wp = this.debris.put(wo.x, 7 + 30 * wsk, wo.y, 0, 5, 60 * wsk, 5);
        this.debris.tint(wp, rope, 1);
        this.halo(wo.x, 62 * wsk, wo.y, 16, wcl, 0.9 * wa0);
        for (var wc2 = 0; wc2 < 2; wc2++) {
          var wca = wo.spin + wc2 * Math.PI, wl = N.watch.r * wsk, wx1 = wo.x + Math.cos(wca) * wl, wy1 = wo.y + Math.sin(wca) * wl;
          var wln = this.lines.line(wo.x, wo.y, wx1, wy1, 5, 10);
          this.lines.strip(wln, rope, wl, 0, 0, 0.9 * wa0);
          var wgb = this.debris.put(wx1, 9, wy1, wca, 16, 16, 16);
          this.debris.tint(wgb, wcl, 1.3);
        }
        var wrg = this.rings.put(wo.x, 1.6, wo.y, 0, N.watch.r, 1, N.watch.r);
        this.rings.disc(wrg, wcl, Math.min(0.5, 6 / N.watch.r), 0, 0.08, 0.4 * wa0);
      }
    }
    if (T.shells.length) {
      var fcl = this.markCol(Bosses.byId('flagship').trim), iron = this.ironCol || (this.ironCol = Models.color('#2a2e34'));
      var smoke = this.smokeCol || (this.smokeCol = Models.color('#d8d4cc'));
      for (i = 0; i < T.shells.length; i++) {
        var sh = T.shells[i], sq = Math.min(1, sh.t / sh.T), shh = 12 + 4 * sq * (1 - sq) * Math.min(160, sh.T * 260);
        k = this.orbs.put(sh.x, shh, sh.y, t * 6 + i, 7, 7, 7);
        if (k >= 0) this.orbs.tint(k, iron, 1);
        this.halo(sh.x, shh, sh.y, 16, fcl, 1);
        var sha = Math.atan2(sh.ty - sh.y0, sh.tx - sh.x0), shl = Math.min(50, U.dist(sh.x0, sh.y0, sh.x, sh.y));
        if (shl > 4) {
          var sst = this.strips.line(sh.x - Math.cos(sha) * shl, sh.y - Math.sin(sha) * shl, sh.x, sh.y, 6, shh);
          this.strips.strip(sst, smoke, shl, -shl * 0.45, 2, 0.45);
        }
        var shs = this.shadows.put(sh.x, 0.6, sh.y, 0, 6, 1, 6);
        this.shadows.disc(shs, null, 0, 1, 1, 0.35);
      }
    }
    if (T.pits.length) {
      var lcl = this.markCol(Bosses.byId('leviathan').trim), foam = this.foamCol || (this.foamCol = Models.color('#e8fbff'));
      var pr = N.abyss.r * p.st.radius;
      for (i = 0; i < T.pits.length; i++) {
        var pt = T.pits[i];
        if (pt.up > 0) {
          var pu = 1 - pt.up / N.abyss.up, pf = Math.pow(1 - pu, 0.7);
          var pc = this.shockwalls.put(pt.x, 0, pt.y, 0, pr * (0.55 + 0.3 * pu), 40 + 190 * Math.sqrt(pu), pr * (0.55 + 0.3 * pu));
          this.shockwalls.wall(pc, foam, 0.85 * pf);
          var pc2 = this.shockwalls.put(pt.x, 0, pt.y, 0, pr * 0.32, 60 + 230 * Math.sqrt(pu), pr * 0.32);
          this.shockwalls.wall(pc2, lcl, 0.6 * pf);
          var pg = this.glows.put(pt.x, 1.4, pt.y, 0, pr * 1.1, 1, pr * 1.1);
          this.glows.disc(pg, lcl, 0, 1.2, 1, 0.6 * pf);
          for (var sp = 0; sp < 10; sp++) {
            var sa = sp * 0.63 + i, sd = pr * (0.3 + 0.5 * ((sp * 0.37) % 1)) * (0.6 + 0.6 * pu), ss = 6 * (1 - pu) + 2;
            k = this.motes.put(pt.x + Math.cos(sa) * sd, 10 + 200 * pu * (0.6 + 0.4 * ((sp * 0.53) % 1)) - 160 * pu * pu, pt.y + Math.sin(sa) * sd, sp, ss, ss, ss);
            this.motes.tint(k, foam, 1.5 * pf);
          }
          continue;
        }
        var pk = 1 - pt.t / N.abyss.tell;
        var pri = this.rings.put(pt.x, 1.6, pt.y, 0, pr, 1, pr);
        this.rings.disc(pri, lcl, Math.min(0.5, 6 / pr), 0, 0.06, 0.45 + 0.45 * pk);
        var pm = this.shockwalls.put(pt.x, 0, pt.y, 0, pr * (0.9 - 0.25 * pk), 4 + 26 * pk, pr * (0.9 - 0.25 * pk));
        this.shockwalls.wall(pm, foam, 0.18 + 0.35 * pk);
        for (var pb = 0; pb < 9; pb++) {
          var pq = (t * 1.9 + pb * 0.37) % 1, pa = pb * 2.4 + Math.floor(t * 1.9 + pb * 0.37) * 1.3, pd = pr * 0.8 * ((pb * 0.31 + 0.1) % 1);
          var ps = 4 + 7 * pq;
          k = this.motes.put(pt.x + Math.cos(pa) * pd, 1 + pq * 14, pt.y + Math.sin(pa) * pd, pb, ps, ps, ps);
          this.motes.tint(k, foam, 1.4 * (1 - pq) * (0.5 + 0.5 * pk));
        }
      }
    }
    if (T.eels.length) {
      var Bt = this.murSegs || this.murSet(), mcl = this.markCol(Bosses.byId('murena').trim);
      for (i = 0; i < T.eels.length; i++) {
        var el = T.eels[i], ex0 = el.x, ey0 = el.y, en = el.seg.length, eh = 10 + Math.sin(t * 5 + i) * 1.5;
        k = Bt.put(el.x, eh, el.y, el.a, 11, 8, 8);
        if (k >= 0) Bt.tint(k, white, 1);
        for (var ej = 0; ej < en; ej++) {
          var es = el.seg[ej], er = 10 * (1 - 0.5 * (ej + 1) / en);
          k = Bt.put(es.x, eh - ej * 0.6, es.y, Math.atan2(ey0 - es.y, ex0 - es.x), er, er * 0.65, er * 0.65);
          if (k >= 0) Bt.tint(k, white, 1);
          ex0 = es.x; ey0 = es.y;
        }
        var eca = Math.cos(el.a), esa = Math.sin(el.a);
        this.halo(el.x + eca * 6 - esa * 4, eh + 4, el.y + esa * 6 + eca * 4, 6, mcl, 0.9);
        this.halo(el.x + eca * 6 + esa * 4, eh + 4, el.y + esa * 6 - eca * 4, 6, mcl, 0.9);
        var esh = this.shadows.put(el.x + 4, 0.6, el.y + 3, 0, 9, 1, 9);
        this.shadows.disc(esh, null, 0, 1, 1, 0.3);
      }
    }
  },

  syncSpells: function (p) {
    var S = Spells, i, k, t = Game.time, white = Models.color('#ffffff');
    var cc = this.spCol || (this.spCol = {
      saw: Models.color('#ff9a3c'), gold: Models.color('#f2c46a'), rk: Models.color('#ff9a3c'),
      dome: Models.color('#7ee0ff'), mir: Models.color('#e8f4ff'), ram: Models.color('#ffb35c'),
      off: Models.color('#a070ff')
    });
    for (i = 0; i < S.saws.length; i++) {
      var s = S.saws[i], ss = s.circ ? 17 : 13, sc = s.off ? cc.off : (s.circ ? cc.gold : cc.saw);
      this.saws.put(s.x, s.off ? 3 : 12, s.y, s.spin, ss, ss, ss);
      if (!s.off) this.halo(s.x, 12, s.y, ss * 1.8, sc, 0.6);
      var sg = this.glows.put(s.x, 1.2, s.y, 0, ss * 1.6, 1, ss * 1.6);
      this.glows.disc(sg, sc, 0, 1.4, 1, 0.45);
    }
    for (i = 0; i < S.rockets.length; i++) {
      var r = S.rockets[i], ca = Math.cos(r.a), sa = Math.sin(r.a), rz = r.h ? 0.55 : 1;
      k = this.spears.put(r.x, 18 * (r.h ? 0.8 : 1), r.y, r.a, 7 * rz, 7 * rz, 7 * rz);
      if (k >= 0) this.spears.tint(k, cc.rk, 2.4);
      var tl = Math.min(120 * rz, r.t * 420);
      var rs = this.strips.line(r.x - ca * tl, r.y - sa * tl, r.x - ca * 10 * rz, r.y - sa * 10 * rz, 10 * rz, 18 * (r.h ? 0.8 : 1));
      this.strips.strip(rs, cc.rk, tl, -tl * 0.45, 2, 0.85);
      this.halo(r.x - ca * 12 * rz, 18, r.y - sa * 12 * rz, 22 * rz, white, 0.9);
      var rg = this.glows.put(r.x, 1.3, r.y, 0, 26 * rz, 1, 26 * rz);
      this.glows.disc(rg, cc.rk, 0, 1.4, 1, 0.45 * (r.h ? 0.7 : 1));
    }
    if (p.domeT > 0) {
      var dc = p.evo.dome ? cc.mir : cc.dome, R = p.domeR, da = Math.min(1, p.domeT * 3);
      var dw = this.shockwalls.put(p.x, 0, p.y, 0, R, R * 0.55, R);
      this.shockwalls.wall(dw, dc, 0.5 * da);
      var de = this.rings.put(p.x, 1.6, p.y, 0, R, 1, R);
      this.rings.disc(de, dc, Math.min(0.5, 8 / R), 0, 0, 0.85 * da);
      var dg = this.glows.put(p.x, 1.3, p.y, 0, R, 1, R);
      this.glows.disc(dg, dc, 0, 0.6, 1, (0.12 + 0.05 * Math.sin(t * 9)) * da);
      this.halo(p.x, R * 0.5, p.y, R * 0.5, dc, 0.18 * da);
    }
    if (p.skills.ram && p.dashT > 0) {
      var ra = p.dashAng, W = p.r + S.N.ram.w(S.lv(p, 'ram'));
      var fx = p.x + Math.cos(ra) * W * 0.6, fy = p.y + Math.sin(ra) * W * 0.6;
      var pg = this.glows.put(fx, 1.4, fy, ra, W, 1, W);
      this.glows.disc(pg, cc.ram, 0, 1.2, 1, 0.8);
      var px = -Math.sin(ra) * W, py = Math.cos(ra) * W;
      var pl = this.strips.line(fx - px, fy - py, fx + px, fy + py, 8, 10);
      this.strips.strip(pl, cc.ram, W * 2, -W * 0.6, 2, 0.9);
      this.halo(fx, 10, fy, W * 0.8, cc.ram, 0.6);
    }
    var mc = this.markCol(S.N.mortar.c), dark = this.torpCol || (this.torpCol = Models.color('#1d2a33'));
    for (i = 0; i < S.shells.length; i++) {
      var sh = S.shells[i], mr = sh.R * (1 - 0.45 * sh.k), ma = 0.45 + 0.5 * sh.k;
      var mk = this.rings.put(sh.tx, 1.8, sh.ty, 0, mr, 1, mr);
      this.rings.disc(mk, mc, Math.min(0.5, 4 / mr), 0, 0, ma);
      for (var q = 0; q < 4 && !sh.ox && !sh.oy; q++) {
        var qa = q * Math.PI / 2 + 0.785, qc = Math.cos(qa), qs = Math.sin(qa);
        var ql = this.lines.line(sh.tx + qc * mr * 0.6, sh.ty + qs * mr * 0.6, sh.tx + qc * mr * 1.12, sh.ty + qs * mr * 1.12, 3, 2);
        this.lines.strip(ql, mc, mr * 0.52, 0, 0, ma);
      }
      var sz = sh.hail ? 10 : 14, sb = this.debris.put(sh.x, sh.h + 10, sh.y, t * 6 + i, sz, sz, sz);
      if (sb >= 0) this.debris.tint(sb, dark, 1);
      var sg = this.glows.put(sh.x, sh.h + 9, sh.y, 0, sz + 2, 1, sz + 2);
      this.glows.disc(sg, mc, 0, 1.4, 1, 0.8);
      var sw = this.shadows.put(sh.x, 0.6, sh.y, 0, 8 + 7 * sh.k, 1, 8 + 7 * sh.k);
      this.shadows.disc(sw, null, 0, 1.2, 1, 0.3 + 0.4 * sh.k);
    }
    var nc = this.markCol(S.N.net.c);
    for (i = 0; i < S.nets.length; i++) {
      var n = S.nets[i], na = Math.min(1, n.t / 0.5), nlen = U.dist(n.x0, n.y0, n.x1, n.y1) || 1;
      var ox = -(n.y1 - n.y0) / nlen * 5, oy = (n.x1 - n.x0) / nlen * 5;
      var n0 = this.strips.line(n.x0, n.y0, n.x1, n.y1, 16, 2.6);
      this.strips.strip(n0, nc, nlen, 0, 1, 0.35 * na);
      var n1 = this.lines.line(n.x0 + ox, n.y0 + oy, n.x1 + ox, n.y1 + oy, 2.5, 3);
      this.lines.strip(n1, nc, nlen, 12, 0, 0.9 * na);
      var n2 = this.lines.line(n.x0 - ox, n.y0 - oy, n.x1 - ox, n.y1 - oy, 2.5, 3);
      this.lines.strip(n2, nc, nlen, 12, 0, 0.9 * na);
    }
    var tcol = this.markCol(S.N.torp.c), foam = this.markCol('#eafaff');
    for (i = 0; i < S.torps.length; i++) {
      var tp = S.torps[i], tca = Math.cos(tp.a), tsa = Math.sin(tp.a), run = U.dist(tp.x0, tp.y0, tp.x, tp.y);
      var tx0 = tp.b ? tp.x - tca * run : tp.x0, ty0 = tp.b ? tp.y - tsa * run : tp.y0;
      if (tp.b) {
        var bcol = this.barCol || (this.barCol = Models.color('#4a6470')), jaw = this.markCol(S.N.barra.c), wig = Math.sin(tp.t * 22) * 0.12;
        var bb = this.debris.put(tp.x, 1.5, tp.y, tp.a + wig, 30, 4, 6);
        if (bb >= 0) this.debris.tint(bb, bcol, 1);
        var bf = this.debris.put(tp.x - tca * 17, 1.5, tp.y - tsa * 17, tp.a - wig * 2.5, 7, 3, 11);
        if (bf >= 0) this.debris.tint(bf, bcol, 1);
        var bgl = this.glows.put(tp.x, 1.3, tp.y, tp.a, 38, 1, 14);
        this.glows.disc(bgl, tcol, 0, 1.4, 1, 0.5);
        this.halo(tp.x + tca * 15, 3, tp.y + tsa * 15, 10, jaw, 0.95);
      } else {
        var tb = this.debris.put(tp.x, 1.2, tp.y, tp.a, 24, 4, 7);
        if (tb >= 0) this.debris.tint(tb, dark, 1);
        var tg = this.glows.put(tp.x, 1.3, tp.y, tp.a, 30, 1, 14);
        this.glows.disc(tg, tcol, 0, 1.4, 1, 0.55);
        this.halo(tp.x + tca * 12, 3, tp.y + tsa * 12, 12, tcol, 0.9);
      }
      for (var bq = run - run % 12, bn = 0; bq > 0 && bq > run - 150; bq -= 12, bn++) {
        var bk = Math.round(bq / 12), bw = ((bk * 37) % 7 - 3) * 1.2, ba = 1 - (run - bq) / 150;
        var bx = tx0 + tca * bq - tsa * bw, by = ty0 + tsa * bq + tca * bw, br = 3 + (bk % 3) * 1.4;
        var bd = this.decals.put(bx, 0.55, by, 0, br, 1, br);
        this.decals.disc(bd, foam, 0, 1.3, 1, 0.55 * ba);
        if (bn % 2) continue;
        var bh = 2 + ((t * 30 + bk * 7) % 14);
        var bm = this.motes.put(bx, bh, by, bk, 2.2, 2.2, 2.2);
        this.motes.tint(bm, foam, 1.2 * ba);
      }
    }
    var SW = S.N.swirl, wcl = this.markCol(SW.c), wcs = this.markCol(SW.cSea);
    var deep = this.markCol('#0b2f3c'), dust = this.markCol('#5a452a'), dustL = this.markCol('#8a6c44');
    for (i = 0; i < S.swirls.length; i++) {
      var w = S.swirls[i], wc = w.sea ? wcs : wcl;
      if (!w.on) {
        var wf = Math.min(1, w.t / SW.fly), wh = 8 + Math.sin(wf * Math.PI) * 50;
        var wb = this.debris.put(w.x, wh, w.y, t * 10, 9, 9, 9);
        if (wb >= 0) this.debris.tint(wb, dark, 1);
        this.halo(w.x, wh, w.y, 16, wc, 0.85);
        var wsh = this.shadows.put(w.x, 0.6, w.y, 0, 7, 1, 7);
        this.shadows.disc(wsh, null, 0, 1.2, 1, 0.35);
        continue;
      }
      var fa = Math.min(1, w.t / 0.3) * U.clamp((SW.life - w.t) / 0.4 + 0.25, 0, 1), R = w.R;
      var wd = this.decals.put(w.x, 0.55, w.y, 0, R * 0.5, 1, R * 0.5);
      this.decals.disc(wd, w.sea ? deep : dust, 0, 1.6, 1, 0.6 * fa);
      var wg = this.glows.put(w.x, 1.2, w.y, 0, R, 1, R);
      this.glows.disc(wg, wc, 0, 0.8, 1, 0.14 * fa);
      var wr = this.rings.put(w.x, 1.7, w.y, 0, R, 1, R);
      this.rings.disc(wr, wc, Math.min(0.5, 3 / R), 0, 0, 0.5 * fa);
      for (var arm = 0; arm < 3; arm++) {
        for (var st = 0; st < 7; st++) {
          var f0 = st / 7, f1 = (st + 1) / 7, a0 = -w.spin + arm * 2.094 - f0 * 4.4, a1 = -w.spin + arm * 2.094 - f1 * 4.4;
          var r0 = R * (1 - f0 * 0.9), r1 = R * (1 - f1 * 0.9);
          var x0 = w.x + Math.cos(a0) * r0, y0 = w.y + Math.sin(a0) * r0, x1 = w.x + Math.cos(a1) * r1, y1 = w.y + Math.sin(a1) * r1;
          var sb = w.sea ? this.strips : this.lines;
          var sl = sb.line(x0, y0, x1, y1, 8 - f0 * 4, 2 + (w.sea ? 0 : f0 * 8));
          sb.strip(sl, w.sea ? wc : dust, U.dist(x0, y0, x1, y1), 0, w.sea ? 1 : 0, (w.sea ? 0.6 : 0.5) * fa * (0.5 + 0.5 * f0));
        }
      }
      for (var mq = 0; mq < 18; mq++) {
        var ph2 = (t * 0.6 + mq / 18) % 1, rr2 = R * (1 - ph2 * 0.9), aa2 = mq * 2.4 - ph2 * 6 - w.spin * 0.3;
        var mm = this.motes.put(w.x + Math.cos(aa2) * rr2, w.sea ? 2 : 3 + ph2 * 30, w.y + Math.sin(aa2) * rr2, aa2, 3, 3, 3);
        this.motes.tint(mm, w.sea ? foam : dustL, (w.sea ? 1.2 : 0.8) * fa);
      }
    }
    if (p.evo.shove) {
      var shc = this.markCol(S.N.shove.c);
      for (i = 0; i < S.pushes.length; i++) {
        var dq = S.pushes[i], dk = dq.t / dq.T;
        if (dq.mine || !(dq.dw || dq.gen) || dk < 0.15) continue;
        var dsp = Math.hypot(dq.vx, dq.vy) || 1, dl = Math.min(70, dsp * dk * 0.09), dux = dq.vx / dsp, duy = dq.vy / dsp;
        if (dl < 4) continue;
        var ds = this.strips.line(dq.o.x - dux * dl, dq.o.y - duy * dl, dq.o.x, dq.o.y, dq.o.r * (dq.gen ? 1.1 : 0.8), 6);
        this.strips.strip(ds, shc, dl, 0, 1, 0.75 * dk);
      }
    }
    if (p.evo.siphon && p.sh > 0) {
      var ocl = this.markCol('#c9a4ff'), of = U.clamp(p.sh / Player.shCap(p), 0, 1) * 5, oR = p.r + 15;
      var oB = this.cosB.ovf || this.cosMake('ovf'), ohit = U.clamp((p.shHit || 0) / 0.35, 0, 1);
      var ofull = of >= 4.9 ? 0.1 * Math.sin(t * 6) : 0;
      for (var od = 0; od < 5; od++) {
        var oq = U.clamp(of - od, 0, 1);
        if (oq <= 0) break;
        var oan = -t * 0.7 + od * 1.2566, ork = oR * (1 + 0.1 * ohit);
        oB.wall(oB.put(p.x, 2, p.y, oan, ork, 26 * (0.5 + 0.5 * oq), ork), ohit > 0.3 ? white : ocl, (0.85 + ofull) * (0.3 + 0.7 * oq));
      }
      var og = this.glows.put(p.x, 1.3, p.y, 0, oR * 1.5, 1, oR * 1.5);
      this.glows.disc(og, ocl, 0, 1.2, 1, 0.05 * of + 0.3 * ohit);
    }
    if (S.bangs.length) {
      var bkc = this.markCol('#fff3c4');
      for (i = 0; i < S.bangs.length; i++) {
        var bn = S.bangs[i], bf = 0.6 + 0.4 * Math.sin(t * 60 + i);
        var bm = this.motes.put(bn.x, 10, bn.y, t * 9 + i, 5, 5, 5);
        this.motes.tint(bm, bkc, 2);
        this.halo(bn.x, 10, bn.y, 22, bkc, 0.8 * bf);
      }
    }
    if (S.wild.length) {
      var wC = this.tkCol || (this.tkCol = { fire: Models.color('#ffa21c'), hot: Models.color('#fff0a0'), smoke: Models.color('#5e5a56'), red: Models.color('#ff2a2a') });
      var wn = Save.data.set.low ? 1 : 3, wsea = World.sea, wr = this.markCol(wsea ? '#cfeeff' : '#ff6a14'), wst = this.markCol('#e8f6ff');
      for (i = 0; i < S.wild.length; i++) {
        var wf = S.wild[i], we = wf.e;
        if (we.dead) continue;
        for (var wi = 0; wi < wn; wi++) {
          var wq = (t * 1.9 + wi / wn + i * 0.31) % 1, wz = (we.r * 0.42 + 2) * (1 - wq * 0.7) * (1 - wf.g * 0.18);
          if (wsea) { this.halo(we.x + Math.sin(i * 2.1 + wi * 2.4) * we.r * 0.4, we.r * 0.9 + wq * (22 + we.r), we.y, we.r * (0.5 + 0.7 * wq), wst, 0.55 * (1 - wq) * (1 - wf.g * 0.18)); continue; }
          var wm = this.motes.put(we.x + Math.sin(i * 2.1 + wi * 2.4) * we.r * 0.4, we.r * 1.1 + wq * (14 + we.r), we.y + Math.cos(i * 1.7 + wi * 2.4) * we.r * 0.4, t * 3 + wi, wz, wz * 1.5, wz);
          this.motes.tint(wm, wq < 0.35 ? wC.fire : wr, 1.5 * (1 - wq * 0.5));
        }
        var wa = wf.ft ? 1 - (t - wf.ft) / 0.3 : 0;
        if (wa > 0) {
          var wl = U.dist(wf.fx, wf.fy, we.x, we.y);
          var ws = this.strips.line(wf.fx, wf.fy, we.x, we.y, 16 * wa, 12);
          this.strips.strip(ws, wr, wl, 0, 1, 0.9 * wa);
        }
      }
    }
    if (p.turboT > 0 || p.sailQ > 0.05) {
      var bd = S.dHead, bc = Math.cos(bd), bs = Math.sin(bd), tuC = this.markCol(S.N.turbo.c), saC = this.markCol(S.N.sail.c);
      if (p.turboT > 0) for (j = 0; j < 10; j++) {
        var tj = (t * 4 + j * 0.1) % 1, ts1 = j % 2 ? 6 : -6, tb = p.r + 2 + tj * 34, tz1 = 6.5 * (1 - tj);
        k = this.motes.put(p.x - bc * tb - bs * ts1, 9 + tj * 4, p.y - bs * tb + bc * ts1, t * 5 + j, tz1, tz1, tz1);
        this.motes.tint(k, tj < 0.25 ? white : tuC, 1.8 * (1 - tj * 0.6));
      }
      if (p.turboT > 0) this.halo(p.x - bc * (p.r + 8), 10, p.y - bs * (p.r + 8), 18, tuC, 0.4);
      if (p.sailQ > 0.05) {
        var sn2 = 1 + Math.round(p.sailQ * 5);
        for (j = 0; j < sn2; j++) {
          var su = (t * 1.6 + j * 0.37) % 1, sz1 = ((j * 7) % 6 - 2.5) * 9, sb0 = 34 - su * 90;
          k = this.lines.line(p.x + bc * sb0 - bs * sz1, p.y + bs * sb0 + bc * sz1, p.x + bc * (sb0 + 30) - bs * sz1, p.y + bs * (sb0 + 30) + bc * sz1, 2.6, 20);
          this.lines.strip(k, saC, 30, 0, 0, 0.85 * Math.sin(su * 3.14));
        }
        if (p.sailQ >= 1) { k = this.rings.put(p.x, 2, p.y, 0, p.r + 14, 1, p.r + 14); this.rings.disc(k, saC, 0.12, 0, 0, 0.7 + 0.2 * Math.sin(t * 6)); }
      }
    }
    for (i = 0; i < S.jets.length; i++) {
      var jt = S.jets[i], jk = jt.t / S.N.jet.life, jc = Math.cos(jt.a), js = Math.sin(jt.a), jl = jt.len * Math.min(1, (1 - jk) * 3 + 0.25), jC = this.markCol(S.N.jet.c);
      k = this.lines.line(jt.x, jt.y, jt.x + jc * jl, jt.y + js * jl, S.N.jet.w * 1.1 * (0.5 + 0.5 * jk), 11);
      this.lines.strip(k, jC, jl, -jl * 0.35, 0, 0.75 * jk);
      k = this.lines.line(jt.x, jt.y, jt.x + jc * jl, jt.y + js * jl, 8, 12);
      this.lines.strip(k, white, jl, -jl * 0.35, 0, 0.9 * jk);
      for (j = 0; j < 22; j++) {
        var ja = (j + 0.5) / 22, jr = ((j * 5) % 7 - 3) / 3 * S.N.jet.w * (0.3 + ja * 0.7), jq = 4 + ja * 6;
        k = this.motes.put(jt.x + jc * jl * ja - js * jr, 8 + Math.sin(ja * 3.1) * 12 + (j % 3) * 4, jt.y + js * jl * ja + jc * jr, t * 6 + j, jq, jq, jq);
        this.motes.tint(k, j % 3 ? jC : white, 1.5 * jk);
      }
    }
    for (i = 0; i < S.tires.length; i++) {
      var ti = S.tires[i], tR = ti.r * 1.3, tc = Math.cos(ti.a), ts = Math.sin(ti.a), hop = Math.abs(Math.sin(ti.d * 0.035)) * 5, tC = this.markCol(ti.evo ? '#ff7a1e' : S.N.tire.c);
      this.tireB.putR(ti.x, tR + hop, ti.y, 0, -ti.a, -ti.d / tR, tR);
      this.tireG.putR(ti.x, tR + hop, ti.y, 0, -ti.a, -ti.d / tR, tR);
      var tsh = this.shadows.put(ti.x, 0.6, ti.y, ti.a, tR * 1.1, 1, tR * 0.5); this.shadows.disc(tsh, null, 0, 1.1, 1, 0.5);
      var tl = Math.min(80, ti.d), tk = this.lines.line(ti.x - tc * tl, ti.y - ts * tl, ti.x - tc * 4, ti.y - ts * 4, 13 * S.N.tire.vw, 1.5);
      this.lines.strip(tk, this.markCol('#241f1a'), tl, 0, 0, 0.4 * S.N.tire.va);
      for (j = 0; j < 5; j++) {
        var tq = 8 + j * 11, tw = Math.sin(t * 17 + j * 2.3 + i) * 4, tz = (ti.evo ? 7 - j : 3 + j * 1.2) * 0.8;
        var tm = this.motes.put(ti.x - tc * tq - ts * tw, (ti.evo ? 10 : 3) + j * 3, ti.y - ts * tq + tc * tw, t * 4 + j, tz, tz, tz);
        this.motes.tint(tm, ti.evo ? tC : this.markCol('#a98a5e'), ti.evo ? 1.4 - j * 0.15 : 0.9 * S.N.tire.va * (1 - j / 6));
      }
      if (ti.evo) this.halo(ti.x, tR, ti.y, tR * 2, tC, 0.7);
    }
    if (p.skills.stash) {
      var sN = S.N.stash, sC = this.markCol(sN.c), sE = p.evo.stash, sQ = sE ? p.stQ | 0 : 0, sF = Math.min(1, (p.stN || 0) / S.stashNeed(p, p.skills.stash)), sM = sE ? sN.n : 1;
      var sh = S.dHead + Math.PI, sx0 = p.x + Math.cos(sh) * (p.r + 17), sy0 = p.y + Math.sin(sh) * (p.r + 17);
      for (i = 0; i < sM && i <= sQ; i++) {
        var sFull = i < sQ || sF >= 1, sS = i < sQ ? 10 : 3 + 7 * sF, sO = (i - (sM - 1) / 2) * 14;
        var sX = sx0 - Math.sin(sh) * sO, sZ = sy0 + Math.cos(sh) * sO, sY = 16 + Math.sin(t * 4 + i) * 2, sA = t * 1.6 + i, sB = this.colSack || (this.colSack = Models.color('#8a7a64'));
        var sK = this.debris.put(sX, sY, sZ, sA, sS, sS * 0.8, sS);
        this.debris.tint(sK, sB, 1.1);
        sK = this.debris.put(sX, sY, sZ, sA, sS * 1.1, sS * 0.22, sS * 1.1); this.debris.tint(sK, sC, sFull ? 1.6 : 0.8);
        sK = this.debris.put(sX, sY + 0.5, sZ, sA, sS * 0.22, sS * 0.95, sS * 1.1); this.debris.tint(sK, sC, sFull ? 1.6 : 0.8);
        if (sFull) this.halo(sx0 - Math.sin(sh) * sO, 18, sy0 + Math.cos(sh) * sO, 13, sC, 0.6);
      }
    }
    for (i = 0; i < S.sacks.length; i++) {
      var ss = S.sacks[i], sc2 = this.markCol(S.N.stash.c);
      if (ss.t < 0) continue;
      var sR = ss.R * (1 - 0.5 * ss.k), sr = this.rings.put(ss.tx, 1.8, ss.ty, 0, sR, 1, sR);
      this.rings.disc(sr, sc2, Math.min(0.5, 4.5 / sR), 0, 0, 0.45 + 0.5 * ss.k);
      var sb1 = this.debris.put(ss.x, ss.h + 14, ss.y, t * 7, 25, 20, 25), stC = this.colSack || (this.colSack = Models.color('#8a7a64'));
      this.debris.tint(sb1, stC, 1);
      sb1 = this.debris.put(ss.x, ss.h + 14, ss.y, t * 7, 27, 5, 27); this.debris.tint(sb1, sc2, 1.3);
      sb1 = this.debris.put(ss.x, ss.h + 15, ss.y, t * 7, 5, 23, 27); this.debris.tint(sb1, sc2, 1.3);
      this.halo(ss.x, ss.h + 14, ss.y, 30, sc2, 0.5);
      var ssh = this.shadows.put(ss.x, 0.6, ss.y, 0, 14, 1, 12); this.shadows.disc(ssh, null, 0, 1.1, 1, 0.45);
    }
    for (i = 0; i < S.stuns.length; i++) {
      var se = S.stuns[i].e, sk = Math.min(1, S.stuns[i].t * 3), sc = this.markCol(S.N.gaff.c);
      for (var sj = 0; sj < 4; sj++) {
        var sa2 = t * 5 + sj * 1.571, sr2 = se.r * 0.8 + 3;
        var sm = this.motes.put(se.x + Math.cos(sa2) * sr2, se.r * 2 + 10, se.y + Math.sin(sa2) * sr2, -sa2, 4.5 * sk, 4.5 * sk, 4.5 * sk);
        this.motes.tint(sm, sj % 2 ? this.markCol('#ffe08a') : sc, 1.7);
      }
      var sg2 = this.rings.put(se.x, 1.8, se.y, 0, se.r + 9, 1, se.r + 9);
      this.rings.disc(sg2, sc, 3.5 / (se.r + 9), 0, 0, 0.75 * sk);
    }
    if (S.gaffs.length) {
      var gfc = this.markCol(S.N.gaff.c), gst = this.markCol('#d8dde2'), rope = this.ropeCol || (this.ropeCol = Models.color('#2a3038'));
      for (i = 0; i < S.gaffs.length; i++) {
        var gc = S.gaffs[i], gL = U.dist(p.x, p.y, gc.hx, gc.hy), gt = gc.ph === 1 || gc.ph === 2;
        if (gL < 4) continue;
        var gl = this.lines.line(p.x, p.y, gc.hx, gc.hy, gt ? 9 : 7, 14);
        this.lines.strip(gl, rope, gL, 0, 0, 0.9);
        var gs = this.strips.line(p.x, p.y, gc.hx, gc.hy, gt ? 4.5 : 3, 14.5);
        this.strips.strip(gs, gfc, gL, 0, 0, 1);
        if (gt) {
          var gw = this.strips.line(p.x, p.y, gc.hx, gc.hy, 16 + 3 * Math.sin(t * 18), 14.2);
          this.strips.strip(gw, gfc, gL, 0, 1, 0.35);
        }
        var gk = this.spears.put(gc.hx, 14, gc.hy, Math.atan2(gc.hy - p.y, gc.hx - p.x), 8, 8, 8);
        if (gk >= 0) this.spears.tint(gk, gst, 1.4);
        this.halo(gc.hx, 14, gc.hy, gt ? 16 : 11, gfc, 0.85);
      }
    }
    if (S.anc && !p.gulp) this.syncAnchor(p, S.anc, S.N.anchor, t);
  },

  syncAnchor: function (p, o, AN, t) {
    var acl = this.markCol(AN.c), iron = this.markCol('#3b434c'), steel = this.markCol('#8d969f'), cdk = this.markCol('#262b31');
    var ax = o.hx, ay = o.hy, ah = o.h, dx = ax - p.x, dy = ay - p.y, dL = Math.sqrt(dx * dx + dy * dy), i, K = AN.k;
    if (dL > 6) {
      var cL = Math.sqrt(dL * dL + (ah - 12) * (ah - 12));
      var c0 = this.lines.putSeg(p.x, 12, p.y, ax, ah + 1, ay, 3 * K);
      this.lines.strip(c0, cdk, cL, 0, 0, 0.95);
      var c1 = this.lines.putSeg(p.x, 12.3, p.y, ax, ah + 1.3, ay, 6.5 * K);
      this.lines.strip(c1, steel, cL, 9 * K, 0, 0.95);
    }
    var aa = o.ph === 1 ? Math.atan2(o.ty - o.y0, o.tx - o.x0) : (dL > 4 ? Math.atan2(dy, dx) : o.a);
    var ux = Math.cos(aa), uy = Math.sin(aa), vx = -uy, vy = ux, k;
    k = this.debris.put(ax, ah, ay, aa, 26 * K, 4.5 * K, 4.5 * K);
    this.debris.tint(k, iron, 1);
    k = this.debris.put(ax - ux * 11 * K, ah + 1, ay - uy * 11 * K, aa, 3.5 * K, 3.5 * K, 18 * K);
    this.debris.tint(k, iron, 1);
    for (var sg = -1; sg <= 1; sg += 2) {
      k = this.debris.put(ax + (ux * 8 + vx * 6 * sg) * K, ah, ay + (uy * 8 + vy * 6 * sg) * K, aa + 2.159 * sg, 14.4 * K, 4 * K, 4 * K);
      this.debris.tint(k, iron, 1);
      k = this.debris.put(ax + (ux * 3 + vx * 12 * sg) * K, ah, ay + (uy * 3 + vy * 12 * sg) * K, aa + 2.159 * sg, 8 * K, 3 * K, 7 * K);
      this.debris.tint(k, iron, 1.2);
    }
    this.halo(ax - ux * 14 * K, ah + 1, ay - uy * 14 * K, 9 * K, acl, 0.9);
    var sw = this.shadows.put(ax, 0.6, ay, 0, 16 * K, 1, 16 * K);
    this.shadows.disc(sw, null, 0, 1.2, 1, o.ph === 1 ? 0.45 : 0.3);
    var wet = o.wet, foam = this.markCol('#eafaff'), dust = this.markCol('#8a6c44');
    if (o.ph === 0) {
      var rr = o.r, sb = wet ? this.strips : this.lines;
      for (i = 0; i < 6; i++) {
        var s0 = o.a - o.dir * i * 0.18, s1 = o.a - o.dir * (i + 1) * 0.18;
        var x0 = p.x + Math.cos(s0) * rr, y0 = p.y + Math.sin(s0) * rr, x1 = p.x + Math.cos(s1) * rr, y1 = p.y + Math.sin(s1) * rr;
        var sl = sb.line(x0, y0, x1, y1, 14 - i * 1.6, wet ? 2 : 4);
        sb.strip(sl, wet ? foam : dust, rr * 0.18, 0, wet ? 1 : 0, (wet ? 0.6 : 0.45) * (1 - i / 6));
      }
      for (i = 0; i < 6; i++) {
        var ma = o.a - o.dir * i * 0.15, mr = rr + ((i * 13) % 9 - 4), mh = 3 + ((t * 40 + i * 7) % 18);
        var mm = this.motes.put(p.x + Math.cos(ma) * mr, mh, p.y + Math.sin(ma) * mr, i, 2.4, 2.4, 2.4);
        this.motes.tint(mm, wet ? foam : dust, wet ? 1.2 : 0.8);
      }
      var rg = this.rings.put(p.x, 1.6, p.y, 0, rr, 1, rr);
      this.rings.disc(rg, acl, Math.min(0.5, 3 / rr), 0, 0, 0.25);
    } else if (o.ph === 2) {
      var pk = Math.min(1, o.t / AN.pullT), G = AN.gripR * p.st.radius * (1 - 0.8 * pk);
      var dd = this.decals.put(ax, 0.55, ay, 0, 30, 1, 30);
      this.decals.disc(dd, wet ? this.markCol('#0b2f3c') : this.markCol('#5a452a'), 0, 1.6, 1, 0.55);
      var gr = this.rings.put(ax, 1.7, ay, 0, G, 1, G);
      this.rings.disc(gr, acl, Math.min(0.5, 4 / G), 0, 0, 0.6 * (1 - pk * 0.5));
      for (i = 0; i < o.held.length && i < 16; i++) {
        var e = o.held[i], el = U.dist(e.x, e.y, ax, ay);
        if (el < 8) continue;
        var hs = this.strips.line(e.x, e.y, ax, ay, 5, 6);
        this.strips.strip(hs, acl, el, 0, 1, 0.45);
      }
    }
  },

  syncFx: function () {
    var i, list = FX.parts;
    for (i = 0; i < list.length; i++) {
      var p = list[i];
      var a = U.clamp(p.life / p.max, 0, 1);
      var h = 3 + Math.sin((1 - a) * Math.PI) * 14 * Math.min(1.5, p.r / 3);
      var s = p.r * 1.3 * (0.35 + 0.65 * a);
      var k = this.debris.put(p.x, h, p.y, p.life * 9 + i, s, s, s);
      if (k < 0) break;
      this.debris.tint(k, Models.color(p.c), 1.2);
    }
    for (i = 0; i < FX.rings.length; i++) {
      var r = FX.rings[i];
      var kk = 1 - r.life / r.max;
      var rad = Math.max(2, U.lerp(r.r, r.r1, kk));
      var ri = this.rings.put(r.x, 2.2, r.y, 0, rad, 1, rad);
      this.rings.disc(ri, Models.color(r.c), Math.min(0.6, r.w * (1 - kk * 0.6) / rad), 0, 0, FX.ringA(r));
      if (r.r1 >= 60 && !r.flat) {
        var wi = this.shockwalls.put(r.x, 0, r.y, 0, rad, Math.min(70, r.r1 * 0.32) * (1 - kk * 0.4), rad);
        this.shockwalls.wall(wi, Models.color(r.c), FX.ringA(r) * 0.6);
      }
    }
    for (i = 0; i < FX.slashes.length; i++) {
      var sw = FX.slashes[i], fade = Math.min(1, sw.life / sw.max * 2.2), swc = Models.color(sw.c), wc = Models.color('#fff4f6');
      var wf = Math.max(6, sw.r * 0.55), sbuf = this._swp || (this._swp = []), sj, sf, sx0, sy0, sx1, sy1, slen;
      var sp = FX.slashPts(sw, 10, sbuf, sw.r - wf / 2), sn = sp.length / 2 - 1;
      for (sj = 0; sj < sn; sj++) {
        sf = (sj + 1) / sn; sx0 = sp[sj * 2]; sy0 = sp[sj * 2 + 1]; sx1 = sp[sj * 2 + 2]; sy1 = sp[sj * 2 + 3];
        slen = U.dist(sx0, sy0, sx1, sy1);
        this.slashStrips.strip(this.slashStrips.line(sx0, sy0, sx1, sy1, wf * (0.4 + 0.6 * sf), 12), swc, slen, 0, 1, fade * sf * 0.9);
      }
      sp = FX.slashPts(sw, 10, sbuf);
      for (sj = 0; sj < sn; sj++) {
        sf = (sj + 1) / sn; sx0 = sp[sj * 2]; sy0 = sp[sj * 2 + 1]; sx1 = sp[sj * 2 + 2]; sy1 = sp[sj * 2 + 3];
        slen = U.dist(sx0, sy0, sx1, sy1);
        this.slashStrips.strip(this.slashStrips.line(sx0, sy0, sx1, sy1, 2 + 2.5 * sf, 12.3), wc, slen, 0, 0, fade * sf);
      }
    }
    var core0 = Models.color('#ffffff');
    for (i = 0; i < FX.bolts.length; i++) {
      var bo = FX.bolts[i];
      var al = bo.life / bo.max, bc = Models.color(bo.c), core = core0;
      for (var q = 1; q < bo.pts.length; q++) {
        var p0 = bo.pts[q - 1], p1 = bo.pts[q];
        var len = U.dist(p0.x, p0.y, p1.x, p1.y);
        var sl = this.strips.line(p0.x, p0.y, p1.x, p1.y, 12, 16);
        this.strips.strip(sl, bc, len, 0, 1, al);
        var sc = this.strips.line(p0.x, p0.y, p1.x, p1.y, 2.5, 16);
        this.strips.strip(sc, core, len, 0, 0, al);
      }
    }
    var sky = this.colSky || (this.colSky = Models.color('#bfe3ff'));
    for (i = 0; i < FX.strikes.length; i++) {
      var st = FX.strikes[i], sa = st.life / st.max;
      var sw = this.shockwalls.put(st.x, 0, st.y, 0, 7, 900, 7);
      this.shockwalls.wall(sw, sky, 0.9 * sa);
      var sw2 = this.shockwalls.put(st.x, 0, st.y, 0, 2.5, 900, 2.5);
      this.shockwalls.wall(sw2, core0, sa);
      var sg = this.glows.put(st.x, 1.6, st.y, 0, 60, 1, 60);
      this.glows.disc(sg, sky, 0, 1.4, 1, 0.7 * sa);
      var sr = this.rings.put(st.x, 2.2, st.y, 0, 20 + 30 * (1 - sa), 1, 20 + 30 * (1 - sa));
      this.rings.disc(sr, core0, 0.18, 0, 0, sa);
    }
    var rcol = this.colRail || (this.colRail = Models.color('#ff9a4a'));
    for (i = 0; i < Game.rails.length; i++) {
      var rl = Game.rails[i], ra = Player.railA(rl), rS = this.cosB.rails || this.cosMake('rails');
      var rlen = U.dist(rl.x1, rl.y1, rl.x2, rl.y2);
      if (rlen < 4) continue;
      var rs = rS.line(rl.x1, rl.y1, rl.x2, rl.y2, 22, 2);
      rS.strip(rs, rcol, rlen, 0, 1, 0.75 * ra);
      var rc = rS.line(rl.x1, rl.y1, rl.x2, rl.y2, 4, 2.2);
      rS.strip(rc, core0, rlen, 0, 0, 0.6 * ra);
    }
    var bcol = this.colBomb || (this.colBomb = Models.color('#ffb35c'));
    for (i = 0; i < Game.bomblets.length; i++) {
      var bm = Game.bomblets[i], bk = 1 - bm.t / bm.max;
      var bh = 6 + Math.sin(bk * Math.PI) * 22;
      var bi = this.shots.put(bm.x, bh, bm.y, 0, 4.5, 4.5, 4.5);
      if (bi >= 0) this.shots.tint(bi, bcol, 1.8);
      this.halo(bm.x, bh, bm.y, 12, bcol, 0.7);
    }

    var c0 = this._c, hot = Models.color('#fff3c8'), ember = Models.color('#3a1607'), smoke = Models.color('#5e5146');
    for (i = 0; i < FX.blasts.length; i++) {
      var bl = FX.blasts[i];
      var k = 1 - bl.life / bl.max;
      var grow = k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75 * 0.85;
      var bs = bl.r * (bl.pop ? 0.17 : (bl.bm ? 0.2 : (bl.rk ? 0.3 : 0.32))) * grow;
      if (bl.st) c0.copy(this.markCol('#ffffff')).lerp(this.markCol('#8fc4d8'), k);
      else if (k < 0.4) c0.copy(hot).lerp(Models.color(bl.c), k / 0.4);
      else c0.copy(Models.color(bl.c)).lerp(ember, (k - 0.4) / 0.6);
      if (bl.st) bs *= 0.5;
      var fb = this.fireballs.put(bl.x, bs * 0.45, bl.y, k * 2, bs, bs * 0.85, bs);
      this.fireballs.tint(fb, c0, 1.3);
      if (bl.rk) {
        var fa = 1 - k, rR = bl.r;
        var rgl = this.glows.put(bl.x, 1.5, bl.y, 0, rR, 1, rR);
        this.glows.disc(rgl, Models.color(bl.c), 0, 1.3, 1, (bl.st ? 0.3 : 0.6) * fa * fa);
        var rri = this.rings.put(bl.x, 2.4, bl.y, 0, rR, 1, rR);
        this.rings.disc(rri, bl.st ? this.markCol('#dff6ff') : hot, Math.min(0.5, 6 / rR), 0, 0, (bl.st ? 0.7 : 0.95) * fa);
        this.halo(bl.x, bs * 0.6 + 6, bl.y, bs * (bl.st ? 4 : 2.4), bl.st ? this.markCol('#dff6ff') : hot, (bl.st ? 0.45 : 0.85) * fa);
        continue;
      }
      if (bl.pop) {
        var pg = this.glows.put(bl.x, 1.4, bl.y, 0, bl.r * 0.55, 1, bl.r * 0.55);
        this.glows.disc(pg, Models.color(bl.c), 0, 1.4, 1, 0.4 * (1 - k));
        continue;
      }
      if (k > 0.2) {
        var sk = (k - 0.2) / 0.8;
        for (var j = 0; j < 3; j++) {
          var sa = j * 2.1 + bl.x * 0.013;
          var ss = bl.r * 0.1 * (0.5 + sk * 0.8) * (1 - sk * 0.5);
          var si = this.smoke.put(bl.x + Math.cos(sa) * bl.r * 0.12, ss * 0.7 + sk * 38, bl.y + Math.sin(sa) * bl.r * 0.12, sa, ss, ss * 0.85, ss);
          this.smoke.tint(si, smoke, 1 - sk * 0.4);
        }
      }
      var fg = this.glows.put(bl.x, 1.4, bl.y, 0, bl.r, 1, bl.r);
      this.glows.disc(fg, Models.color(bl.c), 0, 1.4, 1, 0.55 * (1 - k));
    }
    var soot = Models.color('#1a120b');
    for (i = 0; i < FX.scorch.length; i++) {
      var sc2 = FX.scorch[i];
      var sd = this.decals.put(sc2.x, 0.45, sc2.y, sc2.a, sc2.r, 1, sc2.r);
      this.decals.disc(sd, soot, 0, 0.9, 1, 0.55 * Math.min(1, sc2.life / 3));
    }
  },

  drawZz: function (ctx, e, s) {
    this.toScreen(e.x, e.y, e.r * 1.6, s);
    if (s.x < -60 || s.x > this.w + 60 || s.y < -60 || s.y > this.h + 60) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3e4cc';
    ctx.strokeStyle = 'rgba(28,21,15,.7)';
    ctx.lineWidth = 3;
    for (var z = 0; z < 3; z++) {
      var ph = (Game.time * 0.45 + z / 3 + e.phase) % 1;
      ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.85;
      ctx.font = '900 ' + Math.round(13 + ph * 10) + 'px Verdana, sans-serif';
      ctx.strokeText('z', s.x + 12 + ph * 22, s.y - ph * 40);
      ctx.fillText('z', s.x + 12 + ph * 22, s.y - ph * 40);
    }
    ctx.restore();
  },

  drawOverlay: function (ctx) {
    var i, s = this._s || (this._s = {});
    var list = Game.enemies;
    for (i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.def.tpg) continue; if (e.zz) { this.drawZz(ctx, e, s); continue; } if (e.def.mb) continue;
      if (e.kon) { Forest.V.konBar(ctx, e, s, this); continue; }
      var hb = e.def.decoy && e.owner ? e.owner : e;
      var esh = e.esh > 0 && !e.dead && !e.sub;
      var hsm = e.hs && e.m && e.m.sh && !e.dead ? e.m : null;
      if (hsm) esh = true;
      var ktb = (e.def.kt || e.def.hyl) && !e.dead && !e.inv || e.def.fo === 5 && Forest.domeBar(e);
      if (!esh && !ktb && (!(hb.boss || e.elite || e.def.heavy) || hb.hp >= hb.maxHp || e.dead || e.sub)) continue;
      var top = e.r * (hb.boss ? 2.4 : (e.def.kt ? 0.8 : 1.9)) + 6;
      this.toScreen(e.x, e.y, top, s);
      var w = Math.max(24, e.r * 2 * this.ppu);
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.fillRect(s.x - w / 2, s.y - 4, w, 5);
      ctx.fillStyle = hb.boss ? (hb.bd ? hb.bd.trim : '#f0a24a') : (e.def.hshell || e.def.kt || e.def.hyl ? e.def.trim : '#e2503a');
      ctx.fillRect(s.x - w / 2, s.y - 4, w * (hb.hp / hb.maxHp), 5);
      if (hsm) {
        ctx.fillStyle = 'rgba(0,0,0,.6)';
        ctx.fillRect(s.x - w / 2, s.y - 11, w, 6);
        ctx.fillStyle = Enemies.defs['hs' + (hsm.sh2 || hsm.sh)].trim;
        ctx.fillRect(s.x - w / 2, s.y - 11, w * U.clamp(hsm.sh2 ? hsm.sh2Hp / hsm.sh2Max : hsm.shHp / hsm.shMax, 0, 1), 6);
      } else if (esh) {
        ctx.fillStyle = 'rgba(0,0,0,.6)';
        ctx.fillRect(s.x - w / 2, s.y - 9, w, 4);
        ctx.fillStyle = Enemies.K.esp.c[2];
        ctx.fillRect(s.x - w / 2, s.y - 9, w * U.clamp(e.esh / e.eshMax, 0, 1), 4);
      }
      if (e.boss && e.state === 'return') {
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = '#e8d5bd';
        ctx.font = '700 14px Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('...', s.x, s.y - 10);
        ctx.globalAlpha = 1;
      }
    }
    var p = Game.player;
    if (p && p.alive && !Game.fit) {
      this.toScreen(p.x, p.y, p.r * 2.4 + 10, s);
      var pw = 48, hk = U.clamp(p.hp / p.st.maxHp, 0, 1);
      ctx.fillStyle = 'rgba(20,14,9,.8)';
      ctx.fillRect(s.x - pw / 2 - 2, s.y - 2, pw + 4, 9);
      ctx.fillStyle = hk > 0.3 ? '#e85a3c' : (Math.floor(Game.time * 6) % 2 ? '#ff9a7a' : '#e85a3c');
      ctx.fillRect(s.x - pw / 2, s.y, pw * hk, 5);
      if (p.bl && p.bl.pool > 0) { var bk = Math.min(hk, p.bl.pool / p.st.maxHp); ctx.fillStyle = '#ffe2a0'; ctx.fillRect(s.x - pw / 2 + pw * (hk - bk), s.y, pw * bk, 5); }
      ctx.fillStyle = 'rgba(0,0,0,.4)';
      for (var tk = 1; tk < 5; tk++) ctx.fillRect(s.x - pw / 2 + pw * tk / 5, s.y, 1, 5);
      var shc = Player.shCap(p);
      if (shc > 0) {
        ctx.fillStyle = 'rgba(20,14,9,.8)';
        ctx.fillRect(s.x - pw / 2 - 2, s.y + 7, pw + 4, 4);
        ctx.fillStyle = CFG.col.shield;
        ctx.fillRect(s.x - pw / 2, s.y + 8, pw * U.clamp(p.sh / shc, 0, 1), 2);
      }
      Game.overBars(ctx, p, s.x - pw / 2, s.y - 2, pw, this.w >= 560);
      Game.buffIcons(ctx, p, s.x - pw / 2, s.y + 2.5, this.w >= 560 ? 12 : 11);
    }
    ctx.save();
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,.7)';
    var fs = -1;
    for (i = 0; i < FX.texts.length; i++) {
      var t = FX.texts[i];
      this.toScreen(t.x, t.y, 28, s);
      ctx.globalAlpha = U.clamp(t.life / 0.8, 0, 1);
      if (t.s !== fs) { fs = t.s; ctx.font = '900 ' + fs + 'px Verdana, sans-serif'; }
      ctx.strokeText(t.t, s.x, s.y);
      ctx.fillStyle = t.c;
      ctx.fillText(t.t, s.x, s.y);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }
};

var Quality = {
  start: function (weak) {
    var s = Save.data, set = s.set;
    if (!set.q) {
      if (set.low && !s.lowAuto) set.q = 'low';
      else if (!set.low && s.lowAuto) set.q = 'high';
      else {
        set.q = 'auto';
        if (set.low) s.qLevel = s.lowRes ? -1 : 0;
      }
    }
    if (set.q === 'auto' && s.qLevel === undefined) s.qLevel = weak ? 0 : 2;
    this.sync();
  },

  level: function () {
    var s = Save.data;
    if (!s || !s.set.q || s.set.q === 'high') return 2;
    if (s.set.q === 'low') return 0;
    return s.qLevel === undefined ? 2 : s.qLevel;
  },

  sync: function () {
    var s = Save.data, l = this.level();
    s.set.low = l <= 0 ? 1 : 0;
    s.lowRes = l < 0 ? 1 : 0;
  },

  shadowSize: function (l) { return l >= 2 ? 2048 : 1024; },
  pixelRatio: function (l, dpr) {
    if (l < 0) return 0.75;
    if (l === 0) return 1;
    return Math.min(dpr || 1, l === 1 ? 1.25 : 1.75);
  },

  apply: function () {
    this.sync();
    View3D.setQuality(this.level());
    Game.resize();
  },

  choose: function (q) {
    var s = Save.data;
    s.set.q = q;
    if (q === 'auto') s.qLevel = View3D.weak ? 0 : 2;
    this.apply();
    Save.flush(true);
  },

  down: function () {
    var s = Save.data, l = this.level();
    if (s.set.q !== 'auto' || l <= -1) return false;
    s.qLevel = l - 1;
    this.apply();
    Save.flush(false);
    return true;
  }
};

View3D.ghostMat = function (hex, alpha) {
  return new THREE.MeshBasicMaterial({
    color: hex, opacity: alpha,
    blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    depthFunc: THREE.GreaterDepth, depthWrite: false
  });
};

View3D.Batch = function (geo, mat, max, colored, shareWith) {
  this.mesh = new THREE.InstancedMesh(geo, mat, max);
  this.mesh.frustumCulled = false;
  if (shareWith) {
    this.mesh.instanceMatrix = shareWith.mesh.instanceMatrix;
    this.follow = shareWith;
  } else {
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }
  this.m = this.mesh.instanceMatrix.array;
  this.c = null;
  if (colored) {
    var arr = new Float32Array(max * 3);
    arr.fill(1);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(arr, 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.c = arr;
  }
  this.max = max;
  this.n = 0;
  this.base = 0;
  this.fresh = false;
  this.mesh.count = 0;
};

View3D.Batch.prototype = {
  begin: function () { this.n = this.base; },

  put: function (x, y, z, ang, sx, sy, sz) {
    if (this.n >= this.max) return -1;
    var o = this.n * 16, a = this.m;
    var c = Math.cos(ang), s = Math.sin(ang);
    a[o] = c * sx; a[o + 1] = 0; a[o + 2] = s * sx; a[o + 3] = 0;
    a[o + 4] = 0; a[o + 5] = sy; a[o + 6] = 0; a[o + 7] = 0;
    a[o + 8] = -s * sz; a[o + 9] = 0; a[o + 10] = c * sz; a[o + 11] = 0;
    a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
    return this.n++;
  },

  putR: function (x, y, z, ax, ay, az, k) {
    if (this.n >= this.max) return -1;
    var c1 = Math.cos(ax / 2), c2 = Math.cos(ay / 2), c3 = Math.cos(az / 2);
    var s1 = Math.sin(ax / 2), s2 = Math.sin(ay / 2), s3 = Math.sin(az / 2);
    var qx = s1 * c2 * c3 + c1 * s2 * s3, qy = c1 * s2 * c3 - s1 * c2 * s3;
    var qz = c1 * c2 * s3 - s1 * s2 * c3, qw = c1 * c2 * c3 + s1 * s2 * s3;
    var x2 = qx + qx, y2 = qy + qy, z2 = qz + qz;
    var xx = qx * x2, xy = qx * y2, xz = qx * z2, yy = qy * y2, yz = qy * z2, zz = qz * z2;
    var wx = qw * x2, wy = qw * y2, wz = qw * z2;
    var o = this.n * 16, a = this.m;
    a[o] = (1 - (yy + zz)) * k; a[o + 1] = (xy + wz) * k; a[o + 2] = (xz - wy) * k; a[o + 3] = 0;
    a[o + 4] = (xy - wz) * k; a[o + 5] = (1 - (xx + zz)) * k; a[o + 6] = (yz + wx) * k; a[o + 7] = 0;
    a[o + 8] = (xz + wy) * k; a[o + 9] = (yz - wx) * k; a[o + 10] = (1 - (xx + yy)) * k; a[o + 11] = 0;
    a[o + 12] = x; a[o + 13] = y; a[o + 14] = z; a[o + 15] = 1;
    return this.n++;
  },

  putSeg: function (x0, y0, z0, x1, y1, z1, w, h) {
    if (this.n >= this.max) return -1;
    var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, hl = Math.sqrt(dx * dx + dz * dz) || 1;
    var ex = dx / L, ey = dy / L, ez = dz / L, px = -dz / hl, pz = dx / hl;
    var o = this.n * 16, a = this.m;
    a[o] = dx; a[o + 1] = dy; a[o + 2] = dz; a[o + 3] = 0;
    var hh = h === undefined ? 1 : h;
    a[o + 4] = -pz * ey * hh; a[o + 5] = (pz * ex - px * ez) * hh; a[o + 6] = px * ey * hh; a[o + 7] = 0;
    a[o + 8] = px * w; a[o + 9] = 0; a[o + 10] = pz * w; a[o + 11] = 0;
    a[o + 12] = (x0 + x1) / 2; a[o + 13] = (y0 + y1) / 2; a[o + 14] = (z0 + z1) / 2; a[o + 15] = 1;
    return this.n++;
  },

  putSide: function (x0, y0, z0, x1, y1, z1, sx, sz, w) {
    if (this.n >= this.max) return -1;
    var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = w / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1), o = this.n * 16, a = this.m;
    a[o] = dx; a[o + 1] = dy; a[o + 2] = dz; a[o + 3] = 0;
    a[o + 4] = -sz * dy * L; a[o + 5] = (sz * dx - sx * dz) * L; a[o + 6] = sx * dy * L; a[o + 7] = 0;
    a[o + 8] = sx * w; a[o + 9] = 0; a[o + 10] = sz * w; a[o + 11] = 0;
    a[o + 12] = (x0 + x1) / 2; a[o + 13] = (y0 + y1) / 2; a[o + 14] = (z0 + z1) / 2; a[o + 15] = 1;
    return this.n++;
  },

  putM: function (mat) {
    if (this.n >= this.max) return -1;
    mat.toArray(this.m, this.n * 16);
    return this.n++;
  },

  tint: function (i, col, k) {
    if (!this.c || i < 0) return;
    var o = i * 3;
    this.c[o] = col.r * k; this.c[o + 1] = col.g * k; this.c[o + 2] = col.b * k;
  },

  end: function () {
    var n = this.follow ? this.follow.n : this.n, mesh = this.mesh;
    mesh.count = n;
    mesh.visible = n > 0;
    var from = this.fresh ? 0 : this.base;
    this.fresh = false;
    if (n <= from) return;
    if (!this.follow) View3D.upload(mesh.instanceMatrix, from, n);
    if (this.c) View3D.upload(mesh.instanceColor, from, n);
    if (this.extra) for (var i = 0; i < this.extra.length; i++) View3D.upload(this.extra[i], from, n);
  }
};

View3D.upload = function (attr, from, n) {
  attr.clearUpdateRanges();
  attr.addUpdateRange(from * attr.itemSize, (n - from) * attr.itemSize);
  attr.needsUpdate = true;
};

View3D.makeDiscs = function (max, blending, order, tilt) {
  var geo = new THREE.PlaneGeometry(2, 2);
  if (tilt) geo.rotateX(-tilt);
  else geo.rotateX(-Math.PI / 2);
  var disc = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
  var col = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
  disc.setUsage(THREE.DynamicDrawUsage);
  col.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aDisc', disc);
  geo.setAttribute('aColor', col);
  var mat = new THREE.ShaderMaterial({
    vertexShader: [
      'attribute vec4 aDisc;',
      'attribute vec3 aColor;',
      'varying vec4 vDisc;',
      'varying vec3 vColor;',
      'varying vec2 vP;',
      'void main() {',
      '  vDisc = aDisc; vColor = aColor; vP = uv * 2.0 - 1.0;',
      '  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying vec4 vDisc;',
      'varying vec3 vColor;',
      'varying vec2 vP;',
      'void main() {',
      '  float d = length(vP);',
      '  if (d > 1.0) discard;',
      '  float aa = fwidth(d) * 1.2 + 0.001;',
      '  float a = 0.0;',
      '  if (vDisc.x > 0.0) {',
      '    float hw = vDisc.x * 0.5;',
      '    a = 1.0 - smoothstep(hw - aa, hw + aa, abs(d - (1.0 - hw - aa)));',
      '  }',
      '  if (vDisc.z > 0.0) {',
      '    float f = vDisc.y > 0.0 ? pow(1.0 - d, vDisc.y) : 1.0 - smoothstep(1.0 - aa * 2.0, 1.0, d);',
      '    a = max(a, f * vDisc.z);',
      '  }',
      '  gl_FragColor = vec4(vColor, a * vDisc.w);',
      '  #include <colorspace_fragment>',
      '}'
    ].join('\n'),
    transparent: true,
    depthWrite: false,
    blending: blending
  });
  var b = new View3D.Batch(geo, mat, max, false);
  b.mesh.renderOrder = order;
  b.d = disc.array;
  b.col = col.array;
  b.extra = [disc, col];
  b.k = 1;
  b.disc = function (i, color, ring, soft, fill, alpha) {
    if (i < 0) return;
    var o = i * 4;
    this.d[o] = ring; this.d[o + 1] = soft; this.d[o + 2] = fill; this.d[o + 3] = alpha * this.k;
    o = i * 3;
    if (color) { this.col[o] = color.r; this.col[o + 1] = color.g; this.col[o + 2] = color.b; }
    else { this.col[o] = 0; this.col[o + 1] = 0; this.col[o + 2] = 0; }
  };
  return b;
};

View3D.makeOils = function (max) {
  var geo = new THREE.PlaneGeometry(2, 2);
  geo.rotateX(-Math.PI / 2);
  var mk = function (name) {
    var at = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    at.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute(name, at);
    return at;
  };
  var amp = mk('aAmp'), ph = mk('aPh'), oil = mk('aOil'), fire = mk('aFire');
  var mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: [
      'attribute vec4 aAmp;', 'attribute vec4 aPh;', 'attribute vec4 aOil;', 'attribute vec4 aFire;',
      'varying vec4 vAmp;', 'varying vec4 vPh;', 'varying vec4 vOil;', 'varying vec4 vFire;', 'varying vec2 vP;',
      'void main() {',
      '  vAmp = aAmp; vPh = aPh; vOil = aOil; vFire = aFire; vP = uv * 2.0 - 1.0;',
      '  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform float uTime;',
      'varying vec4 vAmp;', 'varying vec4 vPh;', 'varying vec4 vOil;', 'varying vec4 vFire;', 'varying vec2 vP;',
      'void main() {',
      '  vec2 q = vec2(vP.x, -vP.y);',
      '  float d = length(q);',
      '  if (d > 1.0) discard;',
      '  float th = atan(q.y, q.x);',
      '  float r = vOil.x * (1.0 + vAmp.x * sin(2.0 * th + vPh.x) + vAmp.y * sin(3.0 * th + vPh.y) + vAmp.z * sin(5.0 * th + vPh.z) + vAmp.w * sin(9.0 * th + vPh.w));',
      '  float aa = fwidth(d) * 1.2 + 0.002;',
      '  float inside = 1.0 - smoothstep(r - aa, r + aa, d);',
      '  if (inside <= 0.0) discard;',
      '  float e = d / r;',
      '  vec3 col = vec3(0.075, 0.072, 0.085);',
      '  float rim = smoothstep(0.85, 1.0, e);',
      '  col = mix(col, vec3(0.2, 0.16, 0.12), rim * 0.55);',
      '  float band = sin(e * 17.0 - th * 2.0 + vFire.z + uTime * 0.6) * sin(e * 6.0 + th * 3.0 - uTime * 0.35 + vFire.z * 2.0);',
      '  vec3 irid = 0.5 + 0.5 * cos(6.2832 * (e * 1.3 + band * 0.3 + vec3(0.0, 0.33, 0.67)));',
      '  col += irid * 0.13 * smoothstep(0.15, 0.9, band) * smoothstep(0.2, 0.85, e) * (1.0 - rim);',
      '  vec2 hq = q / max(r, 0.01) - vec2(-0.3, -0.3);',
      '  col += vec3(0.15) * exp(-dot(hq, hq) * 12.0);',
      '  float a = 0.92 - 0.42 * rim;',
      '  if (vFire.w > 0.5) { col = mix(col, vec3(0.32, 0.22, 0.12), 0.45); a *= 0.75; }',
      '  if (vOil.w > 0.0) {',
      '    float fd = length(q - vFire.xy);',
      '    float burn = (1.0 - smoothstep(vOil.y - 0.05, vOil.y, fd)) * vOil.w;',
      '    float n = sin(dot(q, vec2(9.1, 4.3)) + uTime * 5.0 + vFire.z) + sin(dot(q, vec2(-3.7, 11.2)) - uTime * 6.3) + 0.6 * sin(dot(q, vec2(17.0, -13.0)) + uTime * 9.0 + vFire.z * 2.0);',
      '    float h = clamp(0.5 + 0.22 * n - e * 0.35, 0.0, 1.0);',
      '    vec3 fc = mix(vec3(0.55, 0.12, 0.03), vec3(1.0, 0.42, 0.06), smoothstep(0.1, 0.5, h));',
      '    fc = mix(fc, vec3(1.0, 0.85, 0.4), smoothstep(0.55, 0.85, h));',
      '    float edge = smoothstep(vOil.y - 0.16, vOil.y - 0.02, fd) * burn;',
      '    fc = mix(fc, vec3(1.0, 0.95, 0.72), edge * 0.75);',
      '    col = mix(col, fc, burn);',
      '    a = mix(a, 0.95, burn);',
      '  }',
      '  gl_FragColor = vec4(pow(col, vec3(2.2)), a * inside * vOil.z);',
      '  #include <colorspace_fragment>',
      '}'
    ].join('\n'),
    transparent: true,
    depthWrite: false
  });
  var b = new View3D.Batch(geo, mat, max, false);
  b.mesh.renderOrder = 1.5;
  b.extra = [amp, ph, oil, fire];
  b.amp = amp.array; b.ph = ph.array; b.oil = oil.array; b.fire = fire.array;
  b.set = function (i, o, al, ht, S) {
    if (i < 0) return;
    var k = i * 4, A = o.A, P = o.P;
    this.amp[k] = A[0]; this.amp[k + 1] = A[1]; this.amp[k + 2] = A[2]; this.amp[k + 3] = A[3];
    this.ph[k] = P[0] % 6.2832; this.ph[k + 1] = P[1] % 6.2832; this.ph[k + 2] = P[2] % 6.2832; this.ph[k + 3] = P[3] % 6.2832;
    this.oil[k] = 1 / o.ext; this.oil[k + 1] = o.f / S; this.oil[k + 2] = al; this.oil[k + 3] = ht;
    this.fire[k] = (o.ix - o.x) / S; this.fire[k + 1] = (o.iy - o.y) / S; this.fire[k + 2] = (o.n * 1.618) % 6.2832; this.fire[k + 3] = o.own ? 1 : 0;
  };
  return b;
};

View3D.makeWalls = function (max, geo) {
  if (!geo) {
    geo = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true);
    geo.translate(0, 0.5, 0);
  }
  var col = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
  var al = new THREE.InstancedBufferAttribute(new Float32Array(max), 1);
  col.setUsage(THREE.DynamicDrawUsage);
  al.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aColor', col);
  geo.setAttribute('aAlpha', al);
  var mat = new THREE.ShaderMaterial({
    vertexShader: [
      'attribute vec3 aColor;',
      'attribute float aAlpha;',
      'varying vec3 vColor;',
      'varying float vA;',
      'varying float vY;',
      'void main() {',
      '  vColor = aColor; vA = aAlpha; vY = uv.y;',
      '  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying vec3 vColor;',
      'varying float vA;',
      'varying float vY;',
      'void main() {',
      '  float a = pow(1.0 - vY, 1.7) * vA;',
      '  gl_FragColor = vec4(vColor, a);',
      '  #include <colorspace_fragment>',
      '}'
    ].join('\n'),
    transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  var b = new View3D.Batch(geo, mat, max, false);
  b.mesh.renderOrder = 6;
  b.col = col.array;
  b.al = al.array;
  b.extra = [col, al];
  b.wall = function (i, color, alpha) {
    if (i < 0) return;
    this.col[i * 3] = color.r; this.col[i * 3 + 1] = color.g; this.col[i * 3 + 2] = color.b;
    this.al[i] = alpha;
  };
  return b;
};

View3D.makeStrips = function (max, blending, order) {
  var geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  var st = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
  var col = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
  st.setUsage(THREE.DynamicDrawUsage);
  col.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aStrip', st);
  geo.setAttribute('aColor', col);
  var mat = new THREE.ShaderMaterial({
    vertexShader: [
      'attribute vec4 aStrip;',
      'attribute vec3 aColor;',
      'varying vec4 vS;',
      'varying vec3 vColor;',
      'varying vec2 vUv;',
      'void main() {',
      '  vS = aStrip; vColor = aColor; vUv = uv;',
      '  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'varying vec4 vS;',
      'varying vec3 vColor;',
      'varying vec2 vUv;',
      'void main() {',
      '  float across = abs(vUv.y * 2.0 - 1.0);',
      '  float a = vS.z > 0.5 ? pow(1.0 - across, 1.6) : 1.0 - smoothstep(0.6, 1.0, across);',
      '  if (vS.y > 0.0 && mod(vUv.x * vS.x, vS.y) > vS.y * 0.55) discard;',
      '  if (vS.y < 0.0) a *= smoothstep(0.0, -vS.y, (1.0 - vUv.x) * vS.x);',
      '  if (vS.y < 0.0 && (vS.z > 1.5 || vS.z < -0.5)) a *= smoothstep(0.0, -vS.y, vUv.x * vS.x);',
      '  gl_FragColor = vec4(vColor, a * vS.w);',
      '  #include <colorspace_fragment>',
      '}'
    ].join('\n'),
    transparent: true,
    depthWrite: false,
    blending: blending
  });
  var b = new View3D.Batch(geo, mat, max, false);
  b.mesh.renderOrder = order;
  b.s = st.array;
  b.col = col.array;
  b.extra = [st, col];
  b.line = function (x0, y0, x1, y1, width, h) {
    var dx = x1 - x0, dy = y1 - y0;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    return this.put((x0 + x1) / 2, h, (y0 + y1) / 2, Math.atan2(dy, dx), len, 1, width);
  };
  b.strip = function (i, color, len, dash, soft, alpha) {
    if (i < 0) return;
    var o = i * 4;
    this.s[o] = len; this.s[o + 1] = dash; this.s[o + 2] = soft; this.s[o + 3] = alpha;
    o = i * 3;
    this.col[o] = color.r; this.col[o + 1] = color.g; this.col[o + 2] = color.b;
  };
  return b;
};

View3D.shotShapes = {
  sting: { p: [3.8, 0, -1.5, 0.55, -2.5, 0, -1.5, -0.55], h: 0.5 },
  shard: { p: [2.4, 0, 0, 1.15, -2.4, 0, 0, -1.15], h: 0.3, gleam: true },
  fang: { p: [2.3, 0, -1.6, 1.5, -0.7, 0, -1.6, -1.5], h: 0.5 },
  star: { p: [2.2, 0, 0.5, 0.5, 0, 2.2, -0.5, 0.5, -2.2, 0, -0.5, -0.5, 0, -2.2, 0.5, -0.5], h: 0.45, spin: 9 },
  tear: { p: [1.75, 0, 1.6, 0.58, 1.18, 1, 0.6, 1.15, -2.8, 0, 0.6, -1.15, 1.18, -1, 1.6, -0.58], h: 0.7,
    core: { x: 0.7, p: [0.55, 0, 0.39, 0.39, 0, 0.55, -0.39, 0.39, -0.55, 0, -0.39, -0.39, 0, -0.55, 0.39, -0.39] } },
  glint: { p: [1, 0, 0.17, 0.17, 0, 1, -0.17, 0.17, -1, 0, -0.17, -0.17, 0, -1, 0.17, -0.17], h: 0.3 }
};

View3D.shotGeo = function (pts, h, grow, k, gleam) {
  var n = pts.length / 2, q = new Float32Array(n * 2), i, j, v;
  for (i = 0; i < n; i++) {
    var x = pts[i * 2] * k, z = pts[i * 2 + 1] * k;
    if (grow) {
      var p0 = ((i + n - 1) % n) * 2, p1 = ((i + 1) % n) * 2;
      var ax = pts[i * 2] - pts[p0], az = pts[i * 2 + 1] - pts[p0 + 1], al = Math.sqrt(ax * ax + az * az) || 1;
      var bx = pts[p1] - pts[i * 2], bz = pts[p1 + 1] - pts[i * 2 + 1], bl = Math.sqrt(bx * bx + bz * bz) || 1;
      var n1x = az / al, n1z = -ax / al, mx = n1x + bz / bl, mz = n1z - bx / bl;
      var ml = Math.sqrt(mx * mx + mz * mz) || 1;
      mx /= ml; mz /= ml;
      var s = grow / Math.max(0.4, mx * n1x + mz * n1z);
      x += mx * s; z += mz * s;
    }
    q[i * 2] = x; q[i * 2 + 1] = z;
  }
  var hy = h * k + (grow || 0), pos = new Float32Array(n * 18), col = new Float32Array(n * 18), o = 0;
  for (i = 0; i < n; i++) {
    j = (i + 1) % n;
    var lit = gleam && i >= n / 2 ? 0.55 : 1;
    for (v = 0; v < 2; v++) {
      var a = v ? i : j, b = v ? j : i;
      pos[o] = 0; pos[o + 1] = v ? -hy : hy; pos[o + 2] = 0;
      pos[o + 3] = q[a * 2]; pos[o + 4] = 0; pos[o + 5] = q[a * 2 + 1];
      pos[o + 6] = q[b * 2]; pos[o + 7] = 0; pos[o + 8] = q[b * 2 + 1];
      col[o] = col[o + 1] = col[o + 2] = lit;
      col[o + 3] = col[o + 4] = col[o + 5] = col[o + 6] = col[o + 7] = col[o + 8] = lit * 0.8;
      o += 9;
    }
  }
  var g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
};
