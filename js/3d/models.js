var Models = {
  _col: {},

  color: function (hex) {
    var c = this._col[hex];
    if (!c) { c = new THREE.Color(hex); this._col[hex] = c; }
    return c;
  },

  build: function (fn) {
    var body = [], glow = [];
    var m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    var p = new THREE.Vector3(), s = new THREE.Vector3();
    var add = function (geo, hex, x, y, z, rx, ry, rz, sx, sy, sz, lit) {
      var g = geo.index ? geo.toNonIndexed() : geo;
      if (g.attributes.uv) g.deleteAttribute('uv');
      e.set(rx || 0, ry || 0, rz || 0);
      q.setFromEuler(e);
      p.set(x || 0, y || 0, z || 0);
      s.set(sx || 1, sy === undefined ? (sx || 1) : sy, sz === undefined ? (sx || 1) : sz);
      m.compose(p, q, s);
      g.applyMatrix4(m);
      var c = Models.color(hex), n = g.attributes.position.count, arr = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      (lit === 'glow' ? glow : body).push(g);
    };
    fn(add);
    return {
      geo: body.length ? THREE.mergeGeometries(body) : null,
      glow: glow.length ? THREE.mergeGeometries(glow) : null
    };
  },

  fast: function (fn) {
    var M = this, acc = this._accs || (this._accs = [this._acc(), this._acc()]);
    acc[0].len = acc[1].len = 0;
    var m = new THREE.Matrix4(), nm = new THREE.Matrix3(), q = new THREE.Quaternion(), e = new THREE.Euler();
    var p = new THREE.Vector3(), s = new THREE.Vector3();
    var unit = this._unitBox || (this._unitBox = this.tpl('box', function () { return new THREE.BoxGeometry(2, 2, 2); }));
    var boxP = this._boxP || (this._boxP = new Float32Array(unit.p.length));
    var add = function (geo, hex, x, y, z, rx, ry, rz, sx, sy, sz, lit) {
      var src = geo, tmp = null;
      if (geo.isBufferGeometry) {
        tmp = geo.index ? geo.toNonIndexed() : geo;
        src = { p: tmp.attributes.position.array, n: tmp.attributes.normal.array };
      } else if (!geo.p) {
        var hw = geo.w / 2, hh = geo.h / 2, hd = geo.d / 2, up = unit.p;
        for (var j = 0; j < up.length; j += 3) {
          boxP[j] = up[j] * hw; boxP[j + 1] = up[j + 1] * hh; boxP[j + 2] = up[j + 2] * hd;
        }
        src = { p: boxP, n: unit.n };
      }
      e.set(rx || 0, ry || 0, rz || 0);
      q.setFromEuler(e);
      p.set(x || 0, y || 0, z || 0);
      s.set(sx || 1, sy === undefined ? (sx || 1) : sy, sz === undefined ? (sx || 1) : sz);
      m.compose(p, q, s);
      nm.getNormalMatrix(m);
      M._emit(acc[lit === 'glow' ? 1 : 0], src.p, src.n, m.elements, nm.elements, M.color(hex));
      if (tmp) { tmp.dispose(); if (tmp !== geo) geo.dispose(); }
    };
    fn(add);
    return { geo: this._geo(acc[0]), glow: this._geo(acc[1]) };
  },

  fastBox: function (w, h, d) { return { w: w, h: h, d: d }; },

  _tpl: {},
  tpl: function (key, make) {
    var t = this._tpl[key];
    if (!t) {
      var g = make(), ni = g.index ? g.toNonIndexed() : g;
      t = this._tpl[key] = { p: ni.attributes.position.array, n: ni.attributes.normal.array };
      g.dispose();
    }
    return t;
  },

  _acc: function () { return { p: new Float32Array(1 << 15), n: new Float32Array(1 << 15), c: new Float32Array(1 << 15), len: 0 }; },

  _emit: function (a, sp, sn, e, E, c) {
    var need = a.len + sp.length;
    if (need > a.p.length) {
      var size = a.p.length * 2;
      while (size < need) size *= 2;
      ['p', 'n', 'c'].forEach(function (k) { var b = new Float32Array(size); b.set(a[k]); a[k] = b; });
    }
    var P = a.p, N = a.n, C = a.c, o = a.len;
    for (var k = 0; k < sp.length; k += 3, o += 3) {
      var x = sp[k], y = sp[k + 1], z = sp[k + 2];
      var w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
      P[o] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w;
      P[o + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w;
      P[o + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
      x = sn[k]; y = sn[k + 1]; z = sn[k + 2];
      var nx = E[0] * x + E[3] * y + E[6] * z, ny = E[1] * x + E[4] * y + E[7] * z, nz = E[2] * x + E[5] * y + E[8] * z;
      var inv = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      N[o] = nx * inv; N[o + 1] = ny * inv; N[o + 2] = nz * inv;
      C[o] = c.r; C[o + 1] = c.g; C[o + 2] = c.b;
    }
    a.len = o;
  },

  _geo: function (a) {
    if (!a.len) return null;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a.p.slice(0, a.len), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(a.n.slice(0, a.len), 3));
    g.setAttribute('color', new THREE.BufferAttribute(a.c.slice(0, a.len), 3));
    return g;
  },

  shade: function (hex, k) {
    return '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
  },

  B: function (w, h, d) { return new THREE.BoxGeometry(w, h, d); },
  C: function (rt, rb, h, n) { return new THREE.CylinderGeometry(rt, rb, h, n || 8); },
  K: function (r, h, n) { return new THREE.ConeGeometry(r, h, n || 6); },
  S: function (r, w, h) { return new THREE.SphereGeometry(r, w || 7, h || 5); },
  O: function (r) { return new THREE.OctahedronGeometry(r); },
  T: function (r, t, rs, ts) { return new THREE.TorusGeometry(r, t, rs || 4, ts || 10); },

  DARK: '#1f1c1a',
  METAL: '#5d5752',
  STEEL: '#3d3f42',
  RUST: '#8a4a2a',

  enemy: function (type, d, hull) {
    var M = this, B = M.B, C = M.C, K = M.K, S = M.S, O = M.O, T = M.T;
    var body = d.body, trim = d.trim, dark = M.DARK, metal = M.METAL;
    var top = M.shade(body, 1.6);
    var HALF = Math.PI / 2;
    var boat = hull === 'boat';
    if (boat && window.Enemies && (Enemies.sea[type] || type === 'roller')) return this.seaFoe(type, d);
    var afloat = { grunt: 1, runner: 1, brute: 1, charger: 1, hooker: 1, spitter: 1, shellback: 1, splitter: 1, medic: 1, muter: 1 };
    var ks = boat && afloat[type] ? 0.8 : 1;
    return this.build(function (raw) {
      var add = ks === 1 ? raw : function (g, c, x, y, z, rx, ry, rz, sx, sy, sz, lit) {
        sx = sx || 1;
        raw(g, c, (x || 0) * ks, (y || 0) * ks + 0.08, (z || 0) * ks, rx, ry, rz,
          sx * ks, (sy === undefined ? sx : sy) * ks, (sz === undefined ? sx : sz) * ks, lit);
      };
      var leg = boat ? function () {} : add;
      var iron = M.shade(body, 0.5), rim = '#26221f', gun = '#d6c39a', foam = '#8fd0d8';
      var boatH = function (len, hw, x, bow) {
        if (!boat) return;
        var R = hw / 0.866, bz = bow / (1.5 * R), x1 = x + len / 2, x0 = x - len / 2;
        raw(B(len, 0.4, hw * 2 + 0.14), gun, x, 0.2, 0);
        raw(C(R * 1.08, R * 1.08, 0.4, 3), gun, x1 + bow * 1.08 / 3, 0.2, 0, 0, HALF, 0, 1, 1, bz);
        raw(B(len - 0.04, 0.1, hw * 2 - 0.1), iron, x, 0.4, 0);
        raw(C(R * 0.9, R * 0.9, 0.1, 3), iron, x1 - 0.04 + bow * 0.9 / 3, 0.4, 0, 0, HALF, 0, 1, 1, bz);
        raw(B(0.24, 0.36, 0.4), metal, x0 - 0.1, 0.34, 0);
        var wl = 0.8, wr = hw * 0.72 / 0.866;
        raw(C(wr, wr, 0.02, 3), foam, x0 - 0.16 - wl * 2 / 3, 0.02, 0, 0, HALF, 0, 1, 1, wl / (1.5 * wr));
      };
      var boatR = function (r) {
        if (!boat) return;
        raw(C(r, r * 0.92, 0.36, 10), iron, 0, 0.18, 0);
        raw(T(r, 0.15, 5, 12), gun, 0, 0.3, 0, HALF);
        raw(T(r * 0.62, 0.05, 4, 10), rim, 0, 0.37, 0, HALF);
      };
      if (type === 'grunt') {
        add(B(1.3, 1.0, 1.4), body, -0.05, 1.0, 0);
        add(B(1.42, 0.16, 1.52), top, -0.05, 1.56, 0);
        add(B(1.0, 0.06, 0.18), trim, -0.1, 1.66, 0);
        add(B(0.5, 0.75, 1.0), metal, -0.78, 1.05, 0);
        leg(B(0.34, 0.6, 0.34), dark, 0.05, 0.3, 0.42);
        leg(B(0.34, 0.6, 0.34), dark, 0.05, 0.3, -0.42);
        boatH(1.7, 0.8, -0.2, 0.75);
        add(B(0.95, 0.22, 0.22), metal, 0.45, 0.95, 0.82);
        add(B(0.95, 0.22, 0.22), metal, 0.45, 0.95, -0.82);
        add(B(0.14, 0.24, 0.7), trim, 0.66, 1.18, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'runner') {
        add(B(1.4, 0.5, 0.8), body, -0.15, 0.78, 0);
        add(B(1.0, 0.06, 0.5), top, -0.2, 1.05, 0);
        add(K(0.42, 0.95, 4), body, 0.98, 0.78, 0, HALF / 2, 0, -HALF);
        add(K(0.13, 0.55, 4), metal, -0.25, 1.2, 0);
        add(K(0.13, 0.5, 4), metal, -0.65, 1.15, 0);
        for (var i = 0; i < 4; i++) {
          var lx = i < 2 ? 0.4 : -0.6, lz = i % 2 ? 0.38 : -0.38;
          leg(B(0.13, 0.75, 0.13), dark, lx, 0.38, lz, lz * 0.6, 0, lx * 0.4);
        }
        boatH(1.6, 0.46, -0.25, 1.0);
        add(B(0.1, 0.12, 0.5), trim, 0.82, 0.95, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'swarm') {
        add(S(0.7, 7, 4), body, 0, 0.8, 0, 0, 0, 0, 1, 0.6, 1);
        add(C(0.78, 0.78, 0.12, 7), dark, 0, 0.78, 0);
        for (var k = 0; k < 4; k++) {
          var a = k * HALF + HALF / 2;
          add(B(0.95, 0.09, 0.09), dark, Math.cos(a) * 0.55, 0.5, -Math.sin(a) * 0.55, 0, a, -0.55);
        }
        add(S(0.2, 5, 4), trim, 0.58, 0.9, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'spitter') {
        add(C(0.72, 0.82, 1.1, 7), body, 0, 0.95, 0);
        add(C(0.8, 0.8, 0.12, 7), top, 0, 1.54, 0);
        add(C(0.17, 0.24, 0.95, 6), metal, 0.42, 1.7, 0, 0, 0, -1.1);
        for (var j = 0; j < 3; j++) {
          var la = j / 3 * Math.PI * 2;
          leg(B(0.2, 0.5, 0.2), dark, Math.cos(la) * 0.55, 0.22, Math.sin(la) * 0.55);
        }
        boatR(0.98);
        add(T(0.8, 0.07, 4, 12), trim, 0, 1.12, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        add(S(0.14, 5, 4), trim, 0.85, 2.05, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'brute') {
        add(B(1.4, 1.2, 1.6), body, -0.1, 1.08, 0);
        add(B(0.8, 0.45, 2.15), top, 0.05, 1.62, 0);
        leg(B(0.5, 1.1, 0.5), dark, 0.35, 0.72, 1.05);
        leg(B(0.5, 1.1, 0.5), dark, 0.35, 0.72, -1.05);
        leg(B(0.62, 0.5, 0.62), metal, 0.45, 0.25, 1.05);
        leg(B(0.62, 0.5, 0.62), metal, 0.45, 0.25, -1.05);
        leg(B(0.48, 0.5, 0.5), dark, -0.25, 0.25, 0.42);
        leg(B(0.48, 0.5, 0.5), dark, -0.25, 0.25, -0.42);
        boatH(1.9, 1.12, -0.15, 0.85);
        add(B(0.1, 0.18, 0.9), trim, 0.62, 1.32, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'charger') {
        add(B(1.35, 0.7, 1.15), body, -0.18, 0.72, 0);
        add(B(0.9, 0.06, 0.8), top, -0.25, 1.1, 0);
        add(B(0.25, 0.95, 1.9), metal, 0.68, 0.58, 0, 0, 0, -0.35);
        add(K(0.14, 0.75, 4), metal, 1.0, 0.95, 0.6, 0, 0, -HALF);
        add(K(0.14, 0.75, 4), metal, 1.0, 0.95, -0.6, 0, 0, -HALF);
        leg(B(1.3, 0.42, 0.26), dark, -0.15, 0.26, 0.62);
        leg(B(1.3, 0.42, 0.26), dark, -0.15, 0.26, -0.62);
        boatH(1.5, 0.7, -0.3, 1.1);
        add(C(0.08, 0.1, 0.7, 5), dark, -0.72, 1.3, 0.35);
        add(B(0.1, 0.12, 0.62), trim, 0.55, 1.08, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'shellback') {
        add(C(0.95, 1.05, 0.45, 6), body, 0, 0.48, 0);
        add(K(0.98, 0.75, 6), body, 0, 1.08, 0);
        add(B(0.48, 0.38, 0.52), dark, 0.98, 0.45, 0);
        for (var t = 0; t < 4; t++) {
          var ta = t * HALF + HALF / 2;
          leg(B(0.32, 0.4, 0.32), dark, Math.cos(ta) * 0.75, 0.2, Math.sin(ta) * 0.75);
        }
        boatR(1.14);
        add(T(0.98, 0.06, 4, 6), trim, 0, 0.72, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        add(B(0.08, 0.1, 0.36), trim, 1.22, 0.5, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'splitter') {
        add(O(0.75), body, 0, 1.05, 0, 0, 0, 0, 1, 1.3, 1);
        for (var sp = 0; sp < 3; sp++) {
          var sa = sp / 3 * Math.PI * 2;
          add(S(0.32, 6, 4), metal, Math.cos(sa) * 0.8, 0.62, Math.sin(sa) * 0.8);
        }
        boatR(0.92);
        add(T(0.66, 0.06, 4, 12), trim, 0, 1.05, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        add(S(0.12, 5, 4), trim, 0.58, 1.25, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'nest') {
        add(K(1.0, 1.15, 7), body, 0, 0.58, 0);
        add(C(1.05, 1.18, 0.25, 7), dark, 0, 0.12, 0);
        if (boat) add(T(1.16, 0.15, 5, 12), rim, 0, 0.2, 0, HALF);
        add(B(0.55, 0.3, 0.4), metal, 0.45, 0.62, 0.3, 0.3, 0.5, 0.2);
        add(B(0.4, 0.25, 0.6), M.RUST, -0.4, 0.5, -0.35, -0.2, 0.9, 0.1);
        add(C(0.12, 0.12, 0.7, 5), dark, -0.2, 0.9, 0.45, 0.5, 0, 0.3);
        for (var h = 0; h < 4; h++) {
          var ha = h / 4 * Math.PI * 2 + 0.4;
          add(S(0.17, 5, 4), trim, Math.cos(ha) * 0.6, 0.42, Math.sin(ha) * 0.6, 0, 0, 0, 1, 1, 1, 'glow');
        }
        add(S(0.24, 6, 4), trim, 0, 1.18, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'pylon') {
        add(C(0.9, 1.05, 0.3, 6), dark, 0, 0.15, 0);
        if (boat) add(T(1.02, 0.14, 5, 12), rim, 0, 0.2, 0, HALF);
        for (var pl = 0; pl < 3; pl++) {
          var pa = pl / 3 * Math.PI * 2;
          add(B(0.22, 1.3, 0.22), metal, Math.cos(pa) * 0.45, 0.8, Math.sin(pa) * 0.45, Math.sin(pa) * 0.35, 0, -Math.cos(pa) * 0.35);
        }
        add(C(0.2, 0.26, 2.6, 6), body, 0, 1.6, 0);
        add(T(0.42, 0.07, 4, 10), trim, 0, 2.2, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        add(O(0.42), trim, 0, 3.05, 0, 0, 0, 0, 1, 1.4, 1, 'glow');
      } else if (type === 'comb') {
        add(C(0.95, 1.05, 1.1, 6), body, 0, 0.55, 0);
        if (boat) add(T(1.08, 0.14, 5, 12), rim, 0, 0.2, 0, HALF);
        add(C(1.0, 1.0, 0.12, 6), dark, 0, 1.12, 0);
        for (var cb = 0; cb < 6; cb++) {
          var cba = cb / 6 * Math.PI * 2;
          add(C(0.2, 0.2, 0.14, 6), trim, Math.cos(cba) * 0.55, 1.2, Math.sin(cba) * 0.55, 0, 0, 0, 1, 1, 1, 'glow');
        }
        add(C(0.24, 0.24, 0.16, 6), trim, 0, 1.22, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'larva') {
        add(S(0.55, 6, 4), body, 0.5, 0.5, 0, 0, 0, 0, 1, 0.8, 0.9);
        add(S(0.6, 6, 4), body, -0.1, 0.55, 0, 0, 0, 0, 1, 0.85, 1);
        add(S(0.62, 6, 4), trim, -0.75, 0.62, 0, 0, 0, 0, 1, 0.9, 1, 'glow');
        add(B(0.1, 0.12, 0.5), dark, 0.95, 0.55, 0);
      } else if (type === 'beetle') {
        add(S(0.85, 8, 5), body, -0.1, 0.5, 0, 0, 0, 0, 1.1, 0.6, 0.9);
        add(B(1.6, 0.05, 0.06), dark, -0.15, 1.0, 0);
        add(S(0.36, 6, 4), dark, 0.78, 0.42, 0);
        add(B(0.4, 0.08, 0.08), dark, 1.1, 0.35, 0.16, 0, 0.5, 0);
        add(B(0.4, 0.08, 0.08), dark, 1.1, 0.35, -0.16, 0, -0.5, 0);
        for (var bl = 0; bl < 6; bl++) {
          var bx = (bl % 3 - 1) * 0.45, bz = bl < 3 ? 0.7 : -0.7;
          leg(B(0.09, 0.09, 0.6), dark, bx, 0.2, bz, bz * 0.5, 0, 0);
        }
        if (boat) {
          add(T(0.82, 0.11, 5, 12), rim, -0.1, 0.22, 0, HALF);
          for (var hn = 0; hn < 5; hn++) {
            var hna = hn / 5 * Math.PI * 2;
            add(C(0.05, 0.07, 0.3, 5), metal, -0.1 + Math.cos(hna) * 0.62, 0.78, Math.sin(hna) * 0.5, Math.sin(hna) * 0.7, 0, -Math.cos(hna) * 0.7);
          }
        }
        add(S(0.3, 6, 4), trim, -0.3, 1.0, 0, 0, 0, 0, 1, 0.7, 1, 'glow');
      } else if (type === 'link') {
        add(C(0.5, 0.62, 0.22, 7), dark, 0, 0.11, 0);
        add(T(0.62, 0.2, 6, 12), body, 0, 0.98, 0, 0, HALF, 0);
        add(B(0.3, 0.3, 0.3), metal, 0, 1.66, 0);
        add(O(0.34), trim, 0, 0.98, 0, 0, 0, 0, 1, 1.3, 1, 'glow');
      } else if (type === 'roller') {
        add(C(0.75, 0.75, 1.6, 10), body, 0, 0, 0, HALF, 0, 0);
        for (var rs = 0; rs < 8; rs++) {
          var ra = rs / 8 * Math.PI * 2;
          add(B(0.2, 0.2, 1.5), metal, Math.cos(ra) * 0.76, Math.sin(ra) * 0.76, 0, 0, 0, ra);
        }
        add(C(0.88, 0.88, 0.1, 8), dark, 0, 0, 0.84, HALF, 0, 0);
        add(C(0.88, 0.88, 0.1, 8), dark, 0, 0, -0.84, HALF, 0, 0);
        add(C(0.26, 0.26, 0.1, 6), trim, 0, 0, 0.9, HALF, 0, 0, 1, 1, 1, 'glow');
        add(C(0.26, 0.26, 0.1, 6), trim, 0, 0, -0.9, HALF, 0, 0, 1, 1, 1, 'glow');
        add(T(0.8, 0.05, 4, 14), trim, 0, 0, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'medic') {
        add(C(0.55, 0.65, 1.1, 7), body, -0.1, 0.85, 0);
        add(C(0.6, 0.6, 0.1, 7), top, -0.1, 1.42, 0);
        add(B(0.9, 0.12, 0.26), trim, -0.15, 1.52, 0, 0, 0, 0, 1, 1, 1, 'glow');
        add(B(0.26, 0.12, 0.9), trim, -0.15, 1.52, 0, 0, 0, 0, 1, 1, 1, 'glow');
        add(C(0.08, 0.1, 0.7, 5), metal, 0.45, 1.25, 0, 0, 0, -1.0);
        add(S(0.16, 5, 4), trim, 0.8, 1.48, 0, 0, 0, 0, 1, 1, 1, 'glow');
        leg(B(0.16, 0.55, 0.16), dark, 0.1, 0.27, 0.32);
        leg(B(0.16, 0.55, 0.16), dark, 0.1, 0.27, -0.32);
        leg(B(0.16, 0.55, 0.16), dark, -0.35, 0.27, 0);
        boatR(0.8);
      } else if (type === 'hooker') {
        add(B(1.2, 0.9, 1.1), body, -0.15, 0.85, 0, 0, 0, 0.15);
        add(C(0.42, 0.42, 0.9, 8), dark, -0.55, 1.45, 0, HALF, 0, 0);
        add(C(0.46, 0.46, 0.12, 8), trim, -0.55, 1.45, 0.48, HALF, 0, 0, 1, 1, 1, 'glow');
        add(B(1.1, 0.18, 0.18), metal, 0.6, 1.2, 0.45, 0, 0, 0.2);
        add(T(0.26, 0.07, 4, 8), trim, 1.18, 1.0, 0.45, 0, 0, 0, 1, 1, 1, 'glow');
        leg(B(0.3, 0.7, 0.3), dark, 0.1, 0.32, 0.38);
        leg(B(0.3, 0.7, 0.3), dark, 0.1, 0.32, -0.38);
        boatH(1.5, 0.68, -0.25, 0.8);
        add(B(0.1, 0.12, 0.5), trim, 0.48, 1.12, -0.1, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'muter') {
        add(B(1.3, 0.8, 1.3), body, 0, 0.6, 0);
        add(B(1.4, 0.1, 1.4), top, 0, 1.03, 0);
        add(C(0.75, 0.32, 0.8, 8), metal, 0, 1.5, 0);
        add(T(0.7, 0.07, 4, 12), trim, 0, 1.9, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        add(S(0.2, 5, 4), trim, 0, 1.55, 0, 0, 0, 0, 1, 1, 1, 'glow');
        for (var mu = 0; mu < 4; mu++) {
          var mua = mu * HALF + HALF / 2;
          leg(B(0.3, 0.4, 0.3), dark, Math.cos(mua) * 0.6, 0.2, Math.sin(mua) * 0.6);
        }
        boatR(1.05);
        add(B(0.1, 0.12, 0.55), trim, 0.68, 0.7, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'lamp') {
        add(B(1.3, 0.36, 1.3), '#77736a', 0, 0.18, 0);
        add(B(1.34, 0.1, 1.34), trim, 0, 0.32, 0);
        add(B(1.0, 0.12, 1.0), '#5d5a52', 0, 0.42, 0);
        add(T(0.22, 0.05, 4, 8), dark, 0.56, 0.5, 0, 0, 0, HALF);
        add(C(0.3, 0.4, 0.4, 8), '#2a2a2e', 0, 0.68, 0);
        add(C(0.1, 0.14, 2.0, 6), metal, 0, 1.8, 0);
        add(T(0.2, 0.04, 4, 8), dark, 0, 2.62, 0, HALF);
        add(B(0.12, 0.5, 0.72), dark, 0, 2.86, 0);
        add(C(0.36, 0.3, 0.72, 10), body, 0.04, 2.95, 0, 0, 0, HALF);
        add(C(0.38, 0.38, 0.06, 10), '#2a2a2e', 0.4, 2.95, 0, 0, 0, HALF);
        add(C(0.31, 0.31, 0.04, 10), trim, 0.44, 2.95, 0, 0, 0, HALF, 1, 1, 1, 'glow');
      } else if (d.hshell) {
        M.shellParts(add, d.hshell, 1.5, 0, d.hshell === 'barrel' ? 0.84 : (d.hshell === 'bell' ? 0.6 : 0.7), 0);
        if (d.hshell === 'barrel') add(B(1.6, 0.05, 0.5), '#b39468', 0, 0.02, 0);
      } else if (type === 'dummy') {
        var tilt = 0.6, ny = Math.sin(tilt), nz = Math.cos(tilt), cy0 = 1.62;
        var disc = function (r, col, k, lit) {
          add(C(r, r, 0.05, 18), col, 0, cy0 + ny * k, nz * k, HALF - tilt, 0, 0, 1, 1, 1, lit);
        };
        leg(T(0.74, 0.27, 6, 14), dark, 0, 0.27, 0, HALF);
        leg(C(0.5, 0.5, 0.34, 8), metal, 0, 0.22, 0);
        boatR(1.0);
        add(C(0.1, 0.13, 1.5, 6), metal, 0, 0.95, -0.12);
        add(B(0.16, 0.9, 0.12), M.RUST, 0, 1.1, -0.42, 0.75);
        disc(1.12, iron, -0.05);
        disc(1.05, body, 0);
        disc(0.8, trim, 0.03);
        disc(0.55, body, 0.06);
        disc(0.3, trim, 0.09, 'glow');
      } else {
        add(B(1.4, 1.2, 1.4), body, 0, 0.9, 0);
        add(B(0.12, 0.2, 0.7), trim, 0.72, 1.1, 0, 0, 0, 0, 1, 1, 1, 'glow');
      }
    });
  },

  seaFoe: function (type, d) {
    var M = this, B = M.B, C = M.C, K = M.K, S = M.S, T = M.T;
    var body = d.body, trim = d.trim, top = M.shade(body, 1.5), dark = M.DARK, metal = M.METAL;
    var HALF = Math.PI / 2, foam = '#cfeef2', rubber = '#26221f', rope = '#8a6a45';
    return this.build(function (a) {
      var hull = function (len, hw, x, bow, h, side, deck) {
        var R = hw / 0.866, bz = bow / (1.5 * R), x1 = x + len / 2;
        a(B(len, h, hw * 2), side, x, h / 2, 0);
        a(C(R, R, h, 3), side, x1 + bow / 3, h / 2, 0, 0, HALF, 0, 1, 1, bz);
        a(B(len - 0.06, 0.06, hw * 2 - 0.14), deck, x, h + 0.02, 0);
        a(C(R * 0.84, R * 0.84, 0.06, 3), deck, x1 - 0.03 + bow * 0.84 / 3, h + 0.02, 0, 0, HALF, 0, 1, 1, bz);
      };
      var wake = function (x0, hw, wl) {
        var wr = hw * 0.8 / 0.866;
        a(C(wr, wr, 0.02, 3), foam, x0 - wl * 2 / 3, 0.02, 0, 0, HALF, 0, 1, 1, wl / (1.5 * wr));
      };
      var i, x, z;
      if (type === 'grunt') {
        a(B(1.8, 0.32, 1.24), '#c9b48a', -0.08, 0.16, 0);
        a(B(0.42, 0.08, 1.24), '#c9b48a', 0.95, 0.3, 0, 0, 0, 0.55);
        a(B(1.7, 0.05, 1.08), '#5a4636', -0.08, 0.33, 0);
        a(B(1.84, 0.06, 0.06), body, -0.08, 0.34, 0.62);
        a(B(1.84, 0.06, 0.06), body, -0.08, 0.34, -0.62);
        a(B(0.7, 0.48, 0.8), body, -0.2, 0.6, 0);
        a(B(0.78, 0.08, 0.88), top, -0.2, 0.86, 0);
        a(B(0.08, 0.14, 0.6), trim, 0.16, 0.66, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(B(0.5, 0.12, 0.12), metal, 0.48, 0.45, 0.3);
        a(B(0.5, 0.12, 0.12), metal, 0.48, 0.45, -0.3);
        a(B(0.26, 0.46, 0.3), metal, -1.1, 0.42, 0);
        a(B(0.14, 0.4, 0.14), dark, -1.16, 0.1, 0);
        wake(-1.0, 0.6, 0.7);
      } else if (type === 'runner') {
        hull(1.0, 0.42, -0.35, 0.95, 0.3, '#ece7dc', body);
        a(B(0.62, 0.16, 0.34), dark, -0.42, 0.42, 0);
        a(B(0.2, 0.34, 0.22), body, 0.12, 0.5, 0, 0, 0, -0.35);
        a(B(0.07, 0.06, 0.66), metal, 0.06, 0.68, 0);
        a(S(0.17, 6, 4), trim, 0.22, 0.76, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(B(0.5, 0.05, 0.5), trim, 0.5, 0.33, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(C(0.1, 0.12, 0.22, 6), metal, -0.9, 0.16, 0, 0, 0, HALF);
        wake(-0.9, 0.45, 1.0);
      } else if (type === 'brute') {
        hull(1.3, 0.82, -0.25, 0.72, 0.36, '#8a3a2a', '#3d3f42');
        for (i = 0; i < 3; i++) {
          x = -0.85 + i * 0.5;
          a(T(0.17, 0.07, 5, 10), rubber, x, 0.3, 0.86);
          a(T(0.17, 0.07, 5, 10), rubber, x, 0.3, -0.86);
        }
        a(T(0.2, 0.09, 5, 10), rubber, 1.08, 0.3, 0.16, 0, HALF, 0);
        a(T(0.2, 0.09, 5, 10), rubber, 1.08, 0.3, -0.16, 0, HALF, 0);
        a(B(0.72, 0.56, 0.96), body, -0.2, 0.66, 0);
        a(B(0.8, 0.08, 1.04), top, -0.2, 0.97, 0);
        a(B(0.06, 0.14, 0.8), trim, 0.17, 0.78, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(B(0.6, 0.12, 0.04), trim, -0.2, 0.78, 0.49, 0, 0, 0, 1, 1, 1, 'glow');
        a(B(0.6, 0.12, 0.04), trim, -0.2, 0.78, -0.49, 0, 0, 0, 1, 1, 1, 'glow');
        a(C(0.16, 0.19, 0.5, 8), '#2b2826', -0.72, 0.9, 0);
        a(C(0.17, 0.17, 0.1, 8), trim, -0.72, 1.0, 0);
        wake(-0.92, 0.7, 0.8);
      } else if (type === 'charger') {
        hull(1.25, 0.48, -0.35, 1.05, 0.28, '#9aa3a8', '#4a4f55');
        for (i = -1; i <= 1; i += 2) {
          a(C(0.11, 0.11, 0.95, 8), body, -0.15, 0.44, i * 0.3, 0, 0, HALF);
          a(C(0.08, 0.08, 0.04, 8), trim, 0.33, 0.44, i * 0.3, 0, 0, HALF, 1, 1, 1, 'glow');
        }
        a(B(0.46, 0.32, 0.42), body, -0.62, 0.5, 0);
        a(B(0.08, 0.1, 0.36), trim, -0.38, 0.56, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(C(0.025, 0.025, 0.6, 4), dark, -0.72, 0.9, 0);
        a(B(0.18, 0.2, 0.3), metal, -1.02, 0.3, 0);
        wake(-1.0, 0.5, 1.0);
      } else if (type === 'nest') {
        for (i = -1; i <= 1; i += 2) {
          a(B(1.9, 0.42, 0.5), '#6d6a62', -0.05, 0.21, i * 0.72);
          a(B(1.9, 0.05, 0.42), '#4d4b47', -0.05, 0.44, i * 0.72);
          a(S(0.08, 5, 4), trim, 0.85, 0.52, i * 0.72, 0, 0, 0, 1, 1, 1, 'glow');
          a(S(0.08, 5, 4), trim, -0.95, 0.52, i * 0.72, 0, 0, 0, 1, 1, 1, 'glow');
        }
        a(B(0.5, 0.2, 1.94), body, 0.72, 0.42, 0);
        a(B(0.42, 0.34, 0.6), top, 0.72, 0.68, -0.5);
        a(B(0.05, 0.12, 0.5), trim, 0.95, 0.72, -0.5, 0, 0, 0, 1, 1, 1, 'glow');
        a(B(1.35, 0.06, 0.9), '#3a3530', -0.35, 0.12, 0, 0, 0, 0.08);
        a(B(0.7, 0.2, 0.5), '#c9b48a', -0.2, 0.22, 0);
        a(B(0.3, 0.2, 0.3), M.shade('#7d5a44', 1), -0.25, 0.4, 0);
        a(C(0.06, 0.08, 1.1, 6), '#e2a05c', 0.55, 1.0, 0.72);
        a(B(1.2, 0.07, 0.07), '#e2a05c', 0.05, 1.52, 0.45, 0.45, 0.55, 0);
        a(B(0.05, 0.35, 0.05), dark, -0.42, 1.3, 0.14);
      } else if (type === 'link') {
        hull(1.05, 0.52, -0.3, 0.72, 0.3, '#d8d2c0', body);
        a(C(0.22, 0.22, 0.86, 10), rope, -0.62, 0.55, 0, HALF);
        a(C(0.27, 0.27, 0.05, 10), dark, -0.62, 0.55, 0.45, HALF);
        a(C(0.27, 0.27, 0.05, 10), dark, -0.62, 0.55, -0.45, HALF);
        for (i = 0; i < 3; i++) a(S(0.07, 5, 4), '#ff8a3c', -0.62, 0.8, -0.28 + i * 0.28);
        a(B(0.42, 0.4, 0.5), body, 0.12, 0.52, 0);
        a(B(0.48, 0.06, 0.56), top, 0.12, 0.74, 0);
        a(B(0.06, 0.12, 0.4), trim, 0.35, 0.58, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(S(0.1, 5, 4), trim, 0.12, 0.86, 0, 0, 0, 0, 1, 1, 1, 'glow');
        wake(-0.85, 0.5, 0.6);
      } else if (type === 'hooker') {
        hull(1.15, 0.58, -0.32, 0.85, 0.3, '#b8b0a0', '#4a3a2c');
        a(C(0.18, 0.22, 0.2, 8), metal, 0.48, 0.42, 0);
        a(C(0.07, 0.09, 0.8, 6), dark, 0.82, 0.62, 0, 0, 0, HALF);
        a(K(0.11, 0.32, 4), trim, 1.3, 0.62, 0, 0, 0, -HALF, 1, 1, 1, 'glow');
        a(T(0.2, 0.06, 4, 10), '#d6c39a', 0.02, 0.4, 0, HALF);
        a(B(0.5, 0.46, 0.7), body, -0.55, 0.6, 0);
        a(B(0.56, 0.07, 0.76), top, -0.55, 0.86, 0);
        a(B(0.06, 0.12, 0.56), trim, -0.29, 0.68, 0, 0, 0, 0, 1, 1, 1, 'glow');
        wake(-0.9, 0.55, 0.7);
      } else if (type === 'muter') {
        a(C(0.82, 0.74, 0.46, 12), '#c8402a', 0, 0.2, 0);
        a(C(0.84, 0.84, 0.1, 12), '#efe9dc', 0, 0.3, 0);
        a(C(0.7, 0.7, 0.06, 12), '#5a2a24', 0, 0.45, 0);
        for (i = 0; i < 4; i++) {
          var la = i * HALF + HALF / 2;
          a(B(0.08, 0.95, 0.08), dark, Math.cos(la) * 0.32, 0.9, Math.sin(la) * 0.32, Math.sin(la) * 0.25, 0, -Math.cos(la) * 0.25);
        }
        a(C(0.3, 0.3, 0.08, 8), dark, 0, 1.36, 0);
        a(K(0.38, 0.6, 8), body, 0, 1.62, 0, Math.PI);
        a(T(0.36, 0.05, 4, 12), trim, 0, 1.9, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        a(S(0.12, 5, 4), trim, 0, 1.55, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(T(0.5, 0.04, 4, 12), trim, 0, 0.52, 0, HALF, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'spitter') {
        hull(1.35, 0.62, -0.25, 0.8, 0.32, '#7a7f84', '#5a4e40');
        for (i = 0; i < 3; i++) {
          x = -0.6 + i * 0.45;
          for (z = -1; z <= 1; z += 2) {
            a(C(0.07, 0.09, 0.42, 6), rubber, x, 0.44, z * 0.7, HALF);
            a(C(0.05, 0.05, 0.03, 6), trim, x, 0.44, z * 0.9, HALF, 0, 0, 1, 1, 1, 'glow');
          }
        }
        a(B(0.55, 0.4, 0.62), body, -0.45, 0.58, 0);
        a(B(0.6, 0.07, 0.68), top, -0.45, 0.8, 0);
        a(B(0.06, 0.12, 0.5), trim, -0.17, 0.64, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(C(0.035, 0.045, 1.0, 5), dark, 0.25, 0.85, 0);
        a(B(0.3, 0.14, 0.03), trim, 0.1, 1.28, 0, 0, 0, 0, 1, 1, 1, 'glow');
        wake(-0.95, 0.6, 0.7);
      } else if (type === 'diver') {
        a(C(0.38, 0.38, 1.2, 10), body, -0.1, 0.3, 0, 0, 0, HALF);
        a(S(0.38, 10, 6), body, 0.5, 0.3, 0);
        a(K(0.38, 0.55, 10), M.shade(body, 0.8), -0.98, 0.3, 0, 0, 0, HALF);
        for (i = 0; i < 2; i++) a(C(0.4, 0.4, 0.08, 10), trim, -0.45 + i * 0.55, 0.3, 0, 0, 0, HALF, 1, 1, 1, 'glow');
        a(B(0.08, 0.6, 0.06), dark, -1.05, 0.3, 0);
        a(B(0.08, 0.06, 0.8), dark, -1.05, 0.3, 0);
        a(B(0.1, 0.12, 0.26), trim, 0.86, 0.36, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(B(0.5, 0.14, 0.08), metal, -0.05, 0.64, 0.2);
        a(B(0.5, 0.14, 0.08), metal, -0.05, 0.64, -0.2);
        a(S(0.3, 8, 6), '#2a2c30', -0.05, 0.86, 0);
        a(T(0.3, 0.05, 4, 10), '#b3301c', -0.05, 0.86, 0, HALF);
        a(C(0.04, 0.06, 0.18, 5), '#6a6f76', -0.05, 1.2, 0);
      } else if (type === 'mortar') {
        hull(1.5, 0.66, -0.15, 0.5, 0.34, '#6a5a48', '#4a3e32');
        a(C(0.44, 0.5, 0.14, 12), dark, 0.15, 0.42, 0);
        a(C(0.3, 0.36, 0.75, 10), body, 0.25, 0.75, 0, 0, 0, -0.5);
        a(C(0.27, 0.27, 0.05, 10), trim, 0.43, 1.1, 0, 0, 0, -0.5, 1, 1, 1, 'glow');
        for (i = 0; i < 3; i++) {
          a(S(0.13, 6, 4), '#2b2826', -0.4 + i * 0.22, 0.47, 0.46);
          a(S(0.13, 6, 4), '#2b2826', -0.4 + i * 0.22, 0.47, -0.46);
        }
        a(B(0.42, 0.42, 0.62), body, -0.78, 0.55, 0);
        a(B(0.48, 0.07, 0.68), top, -0.78, 0.78, 0);
        a(B(0.06, 0.1, 0.46), trim, -0.55, 0.62, 0, 0, 0, 0, 1, 1, 1, 'glow');
        wake(-0.95, 0.6, 0.5);
      } else if (type === 'scope') {
        a(C(0.42, 0.42, 1.6, 10), '#2a3640', -0.1, 0.12, 0, 0, 0, HALF);
        a(S(0.42, 10, 6), '#2a3640', 0.7, 0.12, 0);
        a(K(0.42, 0.5, 10), '#2a3640', -1.15, 0.12, 0, 0, 0, HALF);
        a(B(0.6, 0.5, 0.36), body, 0.05, 0.55, 0);
        a(B(0.64, 0.06, 0.4), top, 0.05, 0.82, 0);
        a(B(0.05, 0.1, 0.3), trim, 0.36, 0.66, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(C(0.05, 0.05, 0.7, 6), dark, 0.2, 1.15, 0);
        a(B(0.24, 0.12, 0.1), dark, 0.28, 1.5, 0);
        a(B(0.04, 0.08, 0.08), trim, 0.41, 1.5, 0, 0, 0, 0, 1, 1, 1, 'glow');
        for (z = -1; z <= 1; z += 2) {
          a(C(0.025, 0.03, 0.8, 4), metal, -0.15, 1.2, z * 0.16);
          a(S(0.07, 6, 4), trim, -0.15, 1.62, z * 0.16, 0, 0, 0, 1, 1, 1, 'glow');
        }
      } else if (type === 'sentry') {
        a(C(0.8, 0.7, 0.5, 12), '#2a2a2e', 0, 0.22, 0);
        a(C(0.82, 0.82, 0.14, 12), trim, 0, 0.4, 0);
        a(C(0.6, 0.8, 0.3, 12), '#2a2a2e', 0, 0.62, 0);
        a(C(0.42, 0.6, 0.14, 12), trim, 0, 0.84, 0);
        a(C(0.2, 0.24, 0.3, 8), metal, 0, 1.06, 0);
        a(T(0.26, 0.05, 4, 10), dark, 0, 1.2, 0, HALF);
        a(S(0.13, 6, 4), trim, 0, 1.32, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (type === 'pump') {
        a(C(1.0, 0.95, 0.36, 8), '#5a5a52', 0, 0.18, 0);
        a(C(0.96, 0.96, 0.06, 8), '#3e3e38', 0, 0.38, 0);
        a(C(0.6, 0.3, 0.5, 12), body, 0, 0.62, 0);
        a(C(0.3, 0.3, 0.04, 10), dark, 0, 0.86, 0);
        a(T(0.58, 0.06, 4, 14), trim, 0, 0.88, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        for (i = 0; i < 3; i++) {
          var pa = i * 2.094 + 0.5, pc = Math.cos(pa), ps = Math.sin(pa);
          a(B(0.34, 0.3, 0.3), metal, pc * 0.74, 0.56, ps * 0.74, 0, -pa, 0);
          a(B(0.3, 0.09, 0.09), dark, pc * 0.5, 0.7, ps * 0.5, 0, -pa, 0);
          a(S(0.06, 5, 4), trim, pc * 0.9, 0.76, ps * 0.9, 0, 0, 0, 1, 1, 1, 'glow');
        }
      } else if (type === 'frigate') {
        hull(1.7, 0.42, -0.2, 0.75, 0.34, '#cfc8b8', '#5a4a38');
        for (i = 0; i < 5; i++) {
          x = 0.55 - i * 0.3;
          for (z = -1; z <= 1; z += 2) {
            a(C(0.05, 0.06, 0.26, 6), rubber, x, 0.44, z * 0.46, HALF);
            a(C(0.035, 0.035, 0.02, 6), trim, x, 0.44, z * 0.6, HALF, 0, 0, 1, 1, 1, 'glow');
          }
        }
        a(B(0.7, 0.32, 0.56), body, -0.25, 0.5, 0);
        a(B(0.4, 0.26, 0.5), top, -0.1, 0.79, 0);
        a(B(0.06, 0.1, 0.42), trim, 0.11, 0.84, 0, 0, 0, 0, 1, 1, 1, 'glow');
        a(C(0.1, 0.12, 0.36, 8), '#2b2826', -0.5, 0.84, 0);
        a(C(0.11, 0.11, 0.06, 8), trim, -0.5, 1.03, 0);
        for (i = 0; i < 2; i++) {
          x = i ? -0.85 : 0.45;
          a(C(0.025, 0.035, 1.1, 5), dark, x, 1.0, 0);
          a(B(0.04, 0.04, 0.6), dark, x, 1.32, 0);
        }
        a(B(0.28, 0.14, 0.02), trim, 0.31, 1.5, 0, 0, 0, 0, 1, 1, 1, 'glow');
        wake(-1.1, 0.45, 0.8);
      } else if (type === 'roller') {
        for (i = 0; i < 6; i++) {
          a(new THREE.SphereGeometry(0.86, 4, 10, i * Math.PI / 3, Math.PI / 3), i % 2 ? '#ece7dc' : '#d8492a', 0, 0, 0, HALF, 0, 0);
        }
        a(T(0.87, 0.055, 4, 20), trim, 0, 0, 0, 0, 0, 0, 1, 1, 1, 'glow');
        for (z = -1; z <= 1; z += 2) {
          a(C(0.3, 0.3, 0.08, 8), rubber, 0, 0, z * 0.8, HALF, 0, 0);
          a(C(0.18, 0.18, 0.1, 8), trim, 0, 0, z * 0.84, HALF, 0, 0, 1, 1, 1, 'glow');
        }
      }
    });
  },

  boatDims: {
    scav: { hw: 1.1, x0: -1.4, x1: 1.0, bow: 1.2 },
    brute: { hw: 1.28, x0: -1.5, x1: 1.15, bow: 1.3 },
    ranger: { hw: 0.95, x0: -1.4, x1: 1.1, bow: 1.25 },
    rigger: { hw: 1.2, x0: -1.4, x1: 0.95, bow: 1.2 },
    hound: { hw: 0.95, x0: -1.7, x1: 1.2, bow: 1.4 },
    blade: { hw: 1.15, x0: -1.4, x1: 1.0, bow: 1.25 },
    tinker: { hw: 1.15, x0: -1.45, x1: 1.0, bow: 1.2 },
    aegis: { hw: 1.3, x0: -1.4, x1: 0.95, bow: 1.15 }
  },

  xmas: function () {
    var d = new Date(), m = d.getMonth();
    return m === 11 || (m === 0 && d.getDate() <= 15);
  },
  player: function (charId, sk, gunId, hull) {
    var M = this, B = M.B, C = M.C, K = M.K, S = M.S, T = M.T;
    var body = sk.body, trim = sk.trim, dark = M.DARK, metal = M.METAL, steel = M.STEEL;
    var HALF = Math.PI / 2;
    var boat = hull === 'boat';
    var rim = sk.rim, rimG = rim ? M.shade(rim, sk.rimK || 1) : null;
    var chassis = this.build(function (add) {
      var trk = boat ? function () {} : add;
      var band = function (len, wid, x, y, h) {
        if (!rim) return;
        add(B(len, h, wid), rim, x, y, 0);
        add(B(len + 0.012, 0.05, wid + 0.014), rimG, x, y + h / 2 - 0.03, 0, 0, 0, 0, 1, 1, 1, 'glow');
      };
      if (boat) {
        var bd = M.boatDims[charId] || M.boatDims.scav;
        var hw = bd.hw, bx0 = bd.x0, bx1 = bd.x1, bow = bd.bow, bl = bx1 - bx0, bc = (bx0 + bx1) / 2;
        var wood = '#3a2c26', deck = '#8a6a45', seam = '#6b4f33';
        var R = hw / 0.866, bz = bow / (1.5 * R);
        var tri = function (k, h, col, y) {
          add(C(R * k, R * k, h, 3), col, bx1 + bow * k / 3, y, 0, 0, HALF, 0, 1, 1, bz);
        };
        add(B(bl, 0.55, hw * 2), wood, bc, 0.28, 0);
        tri(1, 0.55, wood, 0.28);
        add(B(bl + 0.02, 0.12, hw * 2 + 0.04), '#7a2f24', bc, 0.09, 0);
        tri(1.02, 0.12, '#7a2f24', 0.09);
        add(B(bl + 0.04, 0.14, hw * 2 + 0.08), rim || body, bc, 0.5, 0);
        tri(1.04, 0.14, rim || body, 0.5);
        if (rim) {
          add(B(bl + 0.052, 0.045, hw * 2 + 0.092), rimG, bc, 0.555, 0, 0, 0, 0, 1, 1, 1, 'glow');
          add(C(R * 1.046, R * 1.046, 0.045, 3), rimG, bx1 + bow * 1.046 / 3, 0.555, 0, 0, HALF, 0, 1, 1, bz, 'glow');
        }
        add(B(bl - 0.12, 0.06, hw * 2 - 0.22), deck, bc, 0.6, 0);
        tri(0.86, 0.06, deck, 0.6);
        for (var sx = bx0 + 0.35; sx < bx1 - 0.1; sx += 0.45) add(B(0.03, 0.065, hw * 2 - 0.26), seam, sx, 0.6, 0);
        for (var sd = -1; sd <= 1; sd += 2) {
          add(B(bl, 0.07, 0.07), steel, bc, 0.67, sd * (hw - 0.04));
          add(T(0.17, 0.07, 4, 8), dark, bx0 + 0.5, 0.3, sd * (hw + 0.07));
          add(T(0.17, 0.07, 4, 8), dark, bx1 - 0.3, 0.3, sd * (hw + 0.07));
        }
        add(C(0.06, 0.06, 0.18, 5), steel, bx1 + bow * 0.55, 0.72, 0);
        add(T(0.19, 0.07, 4, 10), '#e8672e', bx0 + 0.3, 0.68, -(hw - 0.42), HALF);
        add(B(0.3, 0.55, 0.55), metal, bx0 - 0.12, 0.5, 0);
        add(B(0.16, 0.16, 0.34), dark, bx0 - 0.3, 0.16, 0);
      }
      if (charId === 'brute') {
        trk(B(2.1, 0.6, 0.6), dark, 0, 0.32, 0.85);
        trk(B(2.1, 0.6, 0.6), dark, 0, 0.32, -0.85);
        trk(B(2.15, 0.12, 0.62), steel, 0, 0.66, 0.85);
        trk(B(2.15, 0.12, 0.62), steel, 0, 0.66, -0.85);
        add(B(1.8, 0.7, 1.3), body, -0.05, 0.85, 0);
        band(1.82, 1.34, -0.05, 1.07, 0.22);
        add(B(0.3, 0.9, 2.3), metal, 1.15, 0.5, 0, 0, 0, -0.45);
        add(B(0.7, 0.3, 1.0), steel, -0.7, 1.3, 0);
        add(B(0.1, 0.14, 0.24), trim, 1.0, 1.0, 0.45, 0, 0, 0, 1, 1, 1, 'glow');
        add(B(0.1, 0.14, 0.24), trim, 1.0, 1.0, -0.45, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (charId === 'ranger') {
        trk(B(2.0, 0.45, 0.42), dark, 0, 0.26, 0.62);
        trk(B(2.0, 0.45, 0.42), dark, 0, 0.26, -0.62);
        add(B(1.9, 0.45, 0.85), body, 0, 0.62, 0);
        band(1.92, 0.89, 0, 0.745, 0.17);
        add(K(0.42, 0.7, 4), body, 1.2, 0.6, 0, HALF / 2, 0, -HALF, 1, 1, 0.8);
        add(B(0.06, 1.3, 0.06), steel, -0.75, 1.4, 0.3);
        add(B(0.7, 0.08, 1.4), metal, -0.85, 0.95, 0);
        add(B(0.1, 0.12, 0.3), trim, 1.0, 0.75, 0, 0, 0, 0, 1, 1, 1, 'glow');
        add(B(0.12, 0.12, 0.12), trim, -0.75, 2.08, 0.3, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (charId === 'rigger') {
        trk(B(1.8, 0.5, 0.48), dark, 0, 0.28, 0.75);
        trk(B(1.8, 0.5, 0.48), dark, 0, 0.28, -0.75);
        add(C(0.95, 1.0, 0.6, 6), body, 0, 0.78, 0);
        if (rim) {
          add(C(0.975, 0.975, 0.18, 6), rim, 0, 0.95, 0);
          add(C(0.988, 0.988, 0.05, 6), rimG, 0, 1.01, 0, 0, 0, 0, 1, 1, 1, 'glow');
        }
        add(B(0.5, 0.45, 0.6), metal, -0.75, 1.15, 0.45);
        add(B(0.08, 0.95, 0.08), steel, -0.5, 1.5, -0.55, 0, 0, 0.4);
        add(K(0.32, 0.22, 7), steel, -0.75, 1.95, -0.55, Math.PI);
        add(B(0.1, 0.12, 0.26), trim, 0.88, 0.95, 0.3, 0, 0, 0, 1, 1, 1, 'glow');
        add(B(0.1, 0.12, 0.26), trim, 0.88, 0.95, -0.3, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (charId === 'hound') {
        trk(B(2.5, 0.4, 0.36), dark, 0, 0.22, 0.64);
        trk(B(2.5, 0.4, 0.36), dark, 0, 0.22, -0.64);
        trk(B(2.55, 0.08, 0.38), steel, 0, 0.44, 0.64);
        trk(B(2.55, 0.08, 0.38), steel, 0, 0.44, -0.64);
        add(B(2.1, 0.34, 0.92), body, -0.1, 0.52, 0);
        band(2.12, 0.96, -0.1, 0.6, 0.14);
        add(B(0.7, 0.3, 0.9), body, 1.15, 0.45, 0, 0, 0, -0.32);
        add(B(0.3, 0.05, 1.3), metal, -1.12, 0.98, 0);
        for (var hs = -1; hs <= 1; hs += 2) {
          add(B(0.07, 0.3, 0.07), steel, -1.08, 0.8, hs * 0.38);
          add(C(0.07, 0.09, 0.45, 6), dark, -1.2, 0.6, hs * 0.26, 0, 0, HALF);
          add(B(0.06, 0.06, 0.3), trim, 1.47, 0.4, hs * 0.22, 0, 0, 0, 1, 1, 1, 'glow');
        }
      } else if (charId === 'blade') {
        trk(B(1.9, 0.55, 0.5), dark, 0, 0.3, 0.75);
        trk(B(1.9, 0.55, 0.5), dark, 0, 0.3, -0.75);
        trk(B(1.95, 0.12, 0.52), steel, 0, 0.6, 0.75);
        trk(B(1.95, 0.12, 0.52), steel, 0, 0.6, -0.75);
        add(B(1.5, 0.62, 1.05), body, -0.1, 0.8, 0);
        band(1.52, 1.09, -0.1, 0.98, 0.2);
        add(C(0.62, 0.62, 0.5, 4), body, 0.72, 0.74, 0, 0, Math.PI / 4, 0, 0.9, 1, 1.35);
        for (var bs = -1; bs <= 1; bs += 2) {
          add(B(0.42, 0.16, 0.5), metal, 0.25, 0.72, bs * 0.95);
          add(B(1.7, 0.06, 0.12), steel, 0.95, 0.7, bs * 1.2, 0, -bs * 0.36, 0);
          add(B(1.55, 0.035, 0.07), '#ff5a7a', 1.0, 0.75, bs * 1.24, 0, -bs * 0.36, 0, 1, 1, 1, 'glow');
          add(K(0.07, 0.34, 4), '#ff5a7a', 1.83, 0.72, bs * 1.55, 0, -bs * 0.36, -HALF, 1, 1, 1, 'glow');
        }
        add(B(0.1, 0.12, 0.22), trim, 1.12, 0.9, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (charId === 'tinker') {
        trk(B(1.9, 0.55, 0.5), dark, 0, 0.3, 0.75);
        trk(B(1.9, 0.55, 0.5), dark, 0, 0.3, -0.75);
        trk(B(1.95, 0.12, 0.52), steel, 0, 0.6, 0.75);
        trk(B(1.95, 0.12, 0.52), steel, 0, 0.6, -0.75);
        add(B(1.75, 0.55, 1.15), body, 0, 0.76, 0);
        band(1.77, 1.19, 0, 0.92, 0.2);
        add(B(0.28, 0.5, 1.15), body, 0.95, 0.66, 0, 0, 0, -0.45);
        var cr = [[-0.62, 0.36, 0.42, '#7a5a32', '#ffd27d'], [-0.62, -0.38, 0.36, '#4c5a63', '#7ee0ff'], [-0.18, -0.42, 0.28, '#5d4a6e', '#b07ef5']];
        for (var ci = 0; ci < cr.length; ci++) {
          var c0 = cr[ci], cs = c0[2];
          add(B(cs, cs * 0.8, cs), c0[3], c0[0], 1.03 + cs * 0.4, c0[1]);
          add(B(cs + 0.04, 0.04, cs + 0.04), metal, c0[0], 1.05 + cs * 0.8, c0[1]);
          add(B(0.07, 0.07, 0.07), c0[4], c0[0], 1.1 + cs * 0.8, c0[1], 0, 0, 0, 1, 1, 1, 'glow');
        }
        for (var ts = -1; ts <= 1; ts += 2) {
          add(B(1.1, 0.26, 0.16), '#7a5a32', -0.1, 0.74, ts * 0.86);
          add(B(1.0, 0.04, 0.17), '#ffd27d', -0.1, 0.8, ts * 0.87, 0, 0, 0, 1, 1, 1, 'glow');
        }
        add(C(0.025, 0.025, 0.9, 5), steel, -0.88, 1.5, 0.05);
        add(C(0.2, 0.04, 0.08, 8), metal, -0.88, 1.95, 0.05, 0, 0, 0.7);
        add(B(0.1, 0.14, 0.2), trim, 1.07, 0.86, 0.35, 0, 0, 0, 1, 1, 1, 'glow');
        add(B(0.1, 0.14, 0.2), trim, 1.07, 0.86, -0.35, 0, 0, 0, 1, 1, 1, 'glow');
      } else if (charId === 'aegis') {
        trk(B(1.8, 0.5, 0.45), dark, 0, 0.28, 0.72);
        trk(B(1.8, 0.5, 0.45), dark, 0, 0.28, -0.72);
        add(C(0.9, 0.98, 0.5, 12), body, 0, 0.72, 0);
        if (rim) {
          add(C(0.925, 0.925, 0.16, 12), rim, 0, 0.88, 0);
          add(C(0.938, 0.938, 0.05, 12), rimG, 0, 0.94, 0, 0, 0, 0, 1, 1, 1, 'glow');
        }
        add(T(1.22, 0.06, 6, 28), '#7ee0ff', 0, 0.98, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        add(T(1.22, 0.09, 6, 28), steel, 0, 0.92, 0, HALF, 0, 0);
        for (var ai = 0; ai < 6; ai++) {
          var aa = ai / 6 * Math.PI * 2 + Math.PI / 6;
          add(B(0.36, 0.08, 0.1), steel, Math.cos(aa) * 1.06, 0.92, Math.sin(aa) * 1.06, 0, -aa, 0);
        }
        add(B(0.1, 0.12, 0.26), trim, 0.9, 0.82, 0.25, 0, 0, 0, 1, 1, 1, 'glow');
        add(B(0.1, 0.12, 0.26), trim, 0.9, 0.82, -0.25, 0, 0, 0, 1, 1, 1, 'glow');
      } else {
        trk(B(1.9, 0.55, 0.5), dark, 0, 0.3, 0.75);
        trk(B(1.9, 0.55, 0.5), dark, 0, 0.3, -0.75);
        trk(B(1.95, 0.12, 0.52), steel, 0, 0.6, 0.75);
        trk(B(1.95, 0.12, 0.52), steel, 0, 0.6, -0.75);
        add(B(1.6, 0.6, 1.1), body, 0, 0.78, 0);
        band(1.62, 1.14, 0, 0.95, 0.22);
        add(B(0.3, 0.55, 1.1), body, 0.88, 0.66, 0, 0, 0, -0.5);
        add(C(0.08, 0.1, 0.8, 6), dark, -0.75, 1.3, 0.42);
        add(B(0.06, 0.6, 0.06), metal, -0.55, 1.35, -0.45);
        add(B(0.06, 0.06, 0.9), metal, -0.55, 1.62, 0);
        add(B(0.1, 0.14, 0.2), trim, 0.98, 0.86, 0.35, 0, 0, 0, 1, 1, 1, 'glow');
        add(B(0.1, 0.14, 0.2), trim, 0.98, 0.86, -0.35, 0, 0, 0, 1, 1, 1, 'glow');
      }
    });

    var turret = this.build(function (add) {
      if (charId === 'brute') {
        add(C(0.55, 0.62, 0.4, 8), body, 0, 1.38, 0);
        add(B(0.7, 0.32, 0.8), dark, -0.05, 1.68, 0);
      } else if (charId === 'ranger') {
        add(C(0.38, 0.45, 0.3, 8), body, 0, 1.0, 0);
        add(B(0.65, 0.25, 0.45), dark, -0.05, 1.22, 0);
      } else if (charId === 'rigger') {
        add(C(0.42, 0.48, 0.32, 6), body, 0, 1.25, 0);
        add(B(0.5, 0.28, 0.5), dark, -0.05, 1.48, 0);
      } else if (charId === 'hound') {
        add(C(0.34, 0.4, 0.22, 8), body, 0, 0.8, 0);
        add(B(0.6, 0.18, 0.4), dark, -0.05, 0.98, 0);
      } else if (charId === 'blade') {
        add(C(0.42, 0.5, 0.32, 6), body, 0, 1.26, 0);
        add(B(0.5, 0.26, 0.6), dark, -0.05, 1.5, 0);
      } else if (charId === 'aegis') {
        add(S(0.56, 12, 8), body, 0, 0.97, 0, 0, 0, 0, 1, 0.72, 1);
        add(S(0.16, 8, 6), '#7ee0ff', -0.12, 1.38, 0, 0, 0, 0, 1, 1, 1, 'glow');
      } else {
        add(C(0.45, 0.5, 0.35, 8), body, 0, 1.22, 0);
        add(B(0.52, 0.3, 0.56), dark, -0.05, 1.48, 0);
      }
      var ty = { ranger: 1.24, hound: 1.0, aegis: 1.2 }[charId] || 1.5;
      add(B(0.1, 0.12, 0.36), trim, 0.24, ty, 0, 0, 0, 0, 1, 1, 1, 'glow');
      if (M.xmas()) {
        var top = { brute: 1.84, ranger: 1.35, rigger: 1.62, hound: 1.07, blade: 1.63, aegis: 1.37 }[charId] || 1.63;
        var hx = -0.14, tilt = 0.38, sn = Math.sin(tilt), cs = Math.cos(tilt);
        add(C(0.25, 0.27, 0.09, 12), '#f4f1ea', hx, top + 0.045, 0);
        add(K(0.21, 0.46, 10), '#d22f27', hx - sn * 0.23, top + 0.09 + cs * 0.23, 0, 0, 0, tilt);
        add(S(0.075, 7, 5), '#f4f1ea', hx - sn * 0.46, top + 0.09 + cs * 0.46, 0);
      }
    });

    var my = { brute: 1.62, ranger: 1.2, rigger: 1.42, hound: 0.98, blade: 1.42, aegis: 1.22 }[charId] || 1.38;
    var barrel = this.build(function (add) {
      var gun = '#2a3236', g = 'glow';
      if (gunId === 'smg') {
        add(C(0.06, 0.07, 1.15, 6), gun, 0.72, my, 0.1, 0, 0, -HALF);
        add(C(0.06, 0.07, 1.15, 6), gun, 0.72, my, -0.1, 0, 0, -HALF);
        add(C(0.2, 0.2, 0.16, 10), '#5d5752', 0.35, my - 0.05, 0.3, HALF);
        add(B(0.14, 0.12, 0.34), steel, 1.3, my, 0);
      } else if (gunId === 'scatter') {
        add(B(0.7, 0.26, 0.62), '#3a3330', 0.55, my, 0);
        for (var i = -2; i <= 2; i++) {
          add(C(0.06, 0.08, 0.55, 6), gun, 1.05, my, i * 0.12, 0, i * 0.18, -HALF);
        }
        add(B(0.1, 0.3, 0.68), metal, 0.22, my, 0);
      } else if (gunId === 'rail') {
        add(C(0.05, 0.07, 2.3, 6), gun, 1.3, my, 0, 0, 0, -HALF);
        for (var r = 0; r < 4; r++) add(T(0.11, 0.035, 4, 10), metal, 0.55 + r * 0.32, my, 0, 0, HALF, 0);
        add(B(0.5, 0.2, 0.26), steel, 0.32, my, 0);
        add(S(0.08, 5, 4), '#9fe8ff', 2.48, my, 0, 0, 0, 0, 1, 1, 1, g);
      } else if (gunId === 'flak') {
        add(C(0.18, 0.22, 0.9, 9), gun, 0.62, my + 0.12, 0, 0, 0, -HALF + 0.35);
        add(T(0.21, 0.05, 4, 10), metal, 1.0, my + 0.28, 0, 0, HALF, 0.35);
        add(B(0.36, 0.28, 0.3), '#5a4a2c', 0.1, my - 0.02, 0.32);
        add(C(0.06, 0.06, 0.22, 6), '#c9a24a', 0.1, my + 0.18, 0.32);
      } else {
        add(C(0.09, 0.11, 1.35, 8), gun, 0.78, my, 0, 0, 0, -HALF);
        add(B(0.22, 0.17, 0.22), steel, 1.48, my, 0);
        add(B(0.4, 0.2, 0.24), '#3a3330', 0.3, my, 0);
      }
    });
    return { chassis: chassis, turret: turret, barrel: barrel };
  },

  kitDims: {
    scav: { side: 1.0, fy: 0.66, fz: 0.8, hl: 0.95, deck: 1.08, bw: 0.55, tt: 1.63, tr: 0.5, my: 1.38, front: 1.05, x0: -0.55, x1: 0.74 },
    brute: { side: 1.15, fy: 0.72, fz: 0.9, hl: 1.05, deck: 1.2, bw: 0.65, tt: 1.84, tr: 0.62, my: 1.62, front: 1.33, x0: -0.6, x1: 0.75 },
    ranger: { side: 0.83, fy: 0.49, fz: 0.64, hl: 1.0, deck: 0.85, bw: 0.43, tt: 1.35, tr: 0.45, my: 1.2, front: 1.25, x0: -0.3, x1: 0.84 },
    rigger: { side: 0.99, fy: 0.53, fz: 0.82, hl: 0.9, deck: 1.08, bw: 0.95, tt: 1.62, tr: 0.48, my: 1.42, front: 0.95, x0: -0.6, x1: 0.6 },
    hound: { side: 0.82, fy: 0.48, fz: 0.64, hl: 1.25, deck: 0.69, bw: 0.45, tt: 1.07, tr: 0.4, my: 0.98, front: 1.5, x0: -0.7, x1: 0.95 },
    blade: { side: 1.0, fy: 0.66, fz: 0.8, hl: 0.85, deck: 1.11, bw: 0.52, tt: 1.63, tr: 0.48, my: 1.42, front: 1.15, x0: -0.6, x1: 0.1 },
    tinker: { side: 1.0, fy: 0.66, fz: 0.8, hl: 0.95, deck: 1.04, bw: 0.57, tt: 1.63, tr: 0.5, my: 1.38, front: 1.1, x0: -0.55, x1: 0.74 },
    aegis: { side: 0.95, fy: 0.53, fz: 0.72, hl: 0.95, deck: 0.97, bw: 0.6, tt: 1.37, tr: 0.56, my: 1.22, front: 0.98, x0: -0.5, x1: 0.5 }
  },

  kitRack: function (charId, d, n) {
    if (charId === 'rigger') {
      return [[-0.6, d.fy, d.fz], [-0.6, d.fy, -d.fz], [-0.08, d.deck, 0.74], [-0.08, d.deck, -0.74],
        [0.42, d.deck, 0.66], [0.42, d.deck, -0.66], [0.6, d.fy, d.fz], [0.6, d.fy, -d.fz], [-0.75, 1.38, 0.45]];
    }
    var pts = [], per = Math.max(4, Math.ceil(n / 2)), step = (d.x1 - d.x0) / (per - 1);
    for (var i = 0; i < per; i++) pts.push([d.x0 + i * step, d.fy, d.fz], [d.x0 + i * step, d.fy, -d.fz]);
    return pts;
  },

  kitMods: {
    frost: function (m, lv, M) {
      var H = Math.PI / 2;
      m(M.C(0.11, 0.11, 0.3, 8), '#dff1ff', 0, 0.13, 0, 0, 0, H);
      m(M.C(0.118, 0.118, 0.08, 8), '#7ec8ff', 0, 0.13, 0, 0, 0, H, 1, 1, 1, 'glow');
      if (lv >= 2) {
        m(M.C(0.09, 0.09, 0.26, 8), '#dff1ff', 0, 0.33, 0, 0, 0, H);
        m(M.C(0.098, 0.098, 0.07, 8), '#7ec8ff', 0, 0.33, 0, 0, 0, H, 1, 1, 1, 'glow');
      }
    },
    regen: function (m, lv, M) {
      m(M.B(0.24, 0.2, 0.24), '#e9ede4', 0, 0.1, 0);
      m(M.B(0.19, 0.03, 0.065), '#7ee08a', 0, 0.21, 0, 0, 0, 0, 1, 1, 1, 'glow');
      m(M.B(0.065, 0.03, 0.19), '#7ee08a', 0, 0.21, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    vamp: function (m, lv, M) {
      m(M.C(0.035, 0.045, 0.26, 5), M.DARK, -0.06, 0.13, 0);
      m(M.B(0.24, 0.04, 0.05), M.STEEL, 0.03, 0.27, 0);
      m(M.K(0.03, 0.12, 4), M.STEEL, 0.13, 0.2, 0.07, Math.PI);
      m(M.K(0.03, 0.12, 4), M.STEEL, 0.13, 0.2, -0.07, Math.PI);
      m(M.B(0.1, 0.1, 0.1), '#7ee08a', 0.13, 0.07, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    siphon: function (m, lv, M) {
      m(M.C(0.08, 0.1, 0.22, 7), M.DARK, 0, 0.11, 0);
      m(M.T(0.13, 0.03, 4, 10), '#7ee08a', 0, 0.08, 0, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
      m(M.S(0.07, 7, 5), '#ff6f8c', 0, 0.27, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    orbit: function (m, lv, M) {
      m(M.C(0.03, 0.04, 0.2, 5), M.STEEL, 0, 0.1, 0);
      m(M.S(0.095, 7, 5), '#b07ef5', 0, 0.3, 0, 0, 0, 0, 1, 1, 1, 'glow');
      m(M.T(0.16, 0.02, 4, 12), '#8d93a0', 0, 0.3, 0, Math.PI * 0.38, 0, 0.3);
    },
    turret: function (m, lv, M) {
      if (World.sea) {
        m(M.B(0.24, 0.05, 0.08), M.STEEL, 0, 0.025, 0);
        m(M.B(0.26, 0.08, 0.13), '#2a2140', -0.02, 0.09, 0);
        m(M.C(0.075, 0.075, 0.08, 3), '#2a2140', 0.14, 0.09, 0, 0, Math.PI / 2, 0, 1, 1, 1.3);
        m(M.B(0.1, 0.06, 0.08), '#4a3f63', -0.03, 0.16, 0);
        m(M.B(0.22, 0.02, 0.135), '#b07ef5', -0.02, 0.07, 0, 0, 0, 0, 1, 1, 1, 'glow');
        return;
      }
      m(M.C(0.11, 0.13, 0.1, 6), M.STEEL, 0, 0.05, 0);
      m(M.B(0.17, 0.12, 0.17), '#4a3f63', 0, 0.16, 0);
      m(M.C(0.03, 0.035, 0.22, 5), '#2a3236', 0.16, 0.17, 0, 0, 0, -Math.PI / 2);
      m(M.B(0.07, 0.03, 0.07), '#b07ef5', -0.02, 0.235, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    chain: function (m, lv, M) {
      var H = Math.PI / 2;
      m(M.C(0.045, 0.08, 0.3, 6), M.DARK, 0, 0.15, 0);
      m(M.T(0.1, 0.025, 4, 10), '#8d93a0', 0, 0.12, 0, H, 0, 0);
      m(M.T(0.08, 0.022, 4, 10), '#8d93a0', 0, 0.22, 0, H, 0, 0);
      m(M.S(0.08, 7, 5), '#b07ef5', 0, 0.36, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    nova: function (m, lv, M) {
      m(M.C(0.08, 0.11, 0.1, 7), M.STEEL, 0, 0.05, 0);
      m(M.T(0.13, 0.03, 4, 12), '#ffd27d', 0, 0.14, 0, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
      m(M.S(0.05, 6, 4), '#fff3c4', 0, 0.16, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    tether: function (m, lv, M) {
      var H = Math.PI / 2;
      m(M.B(0.2, 0.06, 0.26), M.STEEL, 0, 0.03, 0);
      m(M.C(0.1, 0.1, 0.18, 8), M.DARK, 0, 0.15, 0, H, 0, 0);
      m(M.C(0.105, 0.105, 0.07, 8), '#b07ef5', 0, 0.15, 0, H, 0, 0, 1, 1, 1, 'glow');
      m(M.K(0.045, 0.16, 5), '#cfd3d6', 0.17, 0.15, 0, 0, 0, -H);
    },
    spore: function (m, lv, M) {
      m(M.S(0.14, 7, 5), '#3d6a3a', 0, 0.12, 0, 0, 0, 0, 1, 0.8, 1);
      m(M.S(0.05, 5, 4), '#7ee08a', 0.06, 0.23, 0.04, 0, 0, 0, 1, 1, 1, 'glow');
      m(M.S(0.04, 5, 4), '#7ee08a', -0.07, 0.21, 0.03, 0, 0, 0, 1, 1, 1, 'glow');
      m(M.S(0.04, 5, 4), '#7ee08a', 0, 0.21, -0.08, 0, 0, 0, 1, 1, 1, 'glow');
    },
    burn: function (m, lv, M) {
      if (World.sea) {
        m(M.C(0.1, 0.13, 0.08, 7), M.DARK, 0, 0.04, 0);
        m(M.O(0.1), '#7fe7ff', 0, 0.2, 0, 0, 0, 0, 1, 1.5, 1, 'glow');
        m(M.T(0.12, 0.018, 4, 12), '#8d93a0', 0, 0.2, 0, Math.PI / 2, 0, 0);
        return;
      }
      m(M.C(0.1, 0.13, 0.14, 7), M.DARK, 0, 0.07, 0);
      m(M.K(0.085, 0.26, 6), '#ff7a5c', 0, 0.27, 0, 0, 0, 0, 1, 1, 1, 'glow');
      m(M.S(0.035, 5, 4), '#ffd27d', 0, 0.41, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    disc: function (m, lv, M) {
      m(M.C(0.035, 0.045, 0.2, 5), M.STEEL, 0, 0.1, 0);
      m(M.C(0.17, 0.17, 0.035, 10), '#c9ccd0', 0, 0.22, 0);
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        m(M.B(0.07, 0.035, 0.05), '#c9ccd0', Math.cos(a) * 0.18, 0.22, Math.sin(a) * 0.18, 0, -a, 0);
      }
      m(M.C(0.06, 0.06, 0.05, 8), '#ffb35c', 0, 0.23, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    rocket: function (m, lv, M) {
      if (World.sea) {
        m(M.B(0.26, 0.08, 0.24), '#4c5140', 0, 0.04, 0);
        m(M.C(0.1, 0.13, 0.26, 8), '#3a3f44', 0.02, 0.2, 0, 0, 0, -0.35);
        m(M.T(0.11, 0.025, 4, 10), '#6a6f76', 0.06, 0.31, 0, Math.PI / 2, 0, -0.35);
        m(M.C(0.07, 0.07, 0.03, 8), '#ffd27d', 0.07, 0.33, 0, 0, 0, -0.35, 1, 1, 1, 'glow');
        return;
      }
      m(M.B(0.26, 0.18, 0.24), '#4c5140', 0, 0.15, 0, 0, 0, 0.4);
      for (var i = 0; i < 4; i++) {
        var r = i >> 1;
        m(M.K(0.04, 0.1, 5), '#ffb35c', 0.145 - r * 0.03, 0.17 + r * 0.075, i % 2 ? 0.06 : -0.06, 0, 0, 0.4 - Math.PI / 2, 1, 1, 1, 'glow');
      }
    },
    dome: function (m, lv, M) {
      m(M.C(0.15, 0.16, 0.08, 8), M.DARK, 0, 0.04, 0);
      m(M.S(0.13, 8, 5), '#7ee0ff', 0, 0.08, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    torpedo: function (m, lv, M) {
      var H = Math.PI / 2;
      m(M.B(0.26, 0.05, 0.22), M.DARK, 0, 0.025, 0);
      m(M.C(0.055, 0.055, 0.3, 8), '#3a3f44', 0, 0.1, 0.055, 0, 0, -H);
      m(M.C(0.055, 0.055, 0.3, 8), '#3a3f44', 0, 0.1, -0.055, 0, 0, -H);
      m(M.C(0.04, 0.04, 0.02, 8), '#7fe7ff', 0.155, 0.1, 0.055, 0, 0, -H, 1, 1, 1, 'glow');
      m(M.C(0.04, 0.04, 0.02, 8), '#7fe7ff', 0.155, 0.1, -0.055, 0, 0, -H, 1, 1, 1, 'glow');
    },
    shove: function (m, lv, M) {
      m(M.C(0.17, 0.19, 0.06, 10), M.DARK, 0, 0.03, 0);
      m(M.T(0.13, 0.025, 4, 12), '#8fdcff', 0, 0.08, 0, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
      m(M.C(0.05, 0.07, 0.1, 6), M.STEEL, 0, 0.12, 0);
      if (lv >= 3) m(M.T(0.07, 0.02, 4, 10), '#8fdcff', 0, 0.18, 0, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
    },
    boom: function (m, lv, M) {
      var H = Math.PI / 2;
      m(M.C(0.105, 0.105, 0.2, 8), '#8a3a26', 0, 0.1, 0);
      m(M.T(0.107, 0.016, 4, 10), M.STEEL, 0, 0.045, 0, H, 0, 0);
      m(M.T(0.107, 0.016, 4, 10), M.STEEL, 0, 0.155, 0, H, 0, 0);
      m(M.C(0.012, 0.012, 0.1, 4), M.DARK, 0.03, 0.24, 0, 0, 0, -0.5);
      m(M.S(0.035, 5, 4), '#ffd27d', 0.055, 0.285, 0, 0, 0, 0, 1, 1, 1, 'glow');
      if (lv >= 4) {
        m(M.C(0.07, 0.07, 0.13, 7), '#8a3a26', -0.17, 0.065, 0);
        m(M.T(0.072, 0.012, 4, 9), M.STEEL, -0.17, 0.1, 0, H, 0, 0);
      }
    },
    gaff: function (m, lv, M) {
      var H = Math.PI / 2;
      m(M.B(0.26, 0.05, 0.24), M.DARK, 0, 0.025, 0);
      m(M.B(0.06, 0.16, 0.03), M.STEEL, -0.03, 0.11, 0.11);
      m(M.B(0.06, 0.16, 0.03), M.STEEL, -0.03, 0.11, -0.11);
      m(M.C(0.065, 0.065, 0.19, 8), '#3a3f44', -0.03, 0.16, 0, H, 0, 0);
      m(M.C(0.072, 0.072, 0.13, 8), '#b6f06a', -0.03, 0.16, 0, H, 0, 0, 1, 1, 1, 'glow');
      m(M.C(0.016, 0.016, 0.26, 4), M.STEEL, 0.08, 0.24, 0, 0, 0, -1.0);
      m(M.C(0.006, 0.006, 0.07, 3), '#b6f06a', 0.19, 0.27, 0, 0, 0, 0, 1, 1, 1, 'glow');
      m(M.K(0.035, 0.07, 4), '#d8dde2', 0.19, 0.215, 0, Math.PI);
      if (lv >= 3) m(M.B(0.07, 0.08, 0.16), '#4c5140', -0.15, 0.09, 0);
    },
    tire: function (m, lv, M) {
      var n = lv >= 3 ? 3 : 2, H = Math.PI / 2;
      for (var i = 0; i < n; i++) {
        m(M.T(0.1, 0.05, 6, 12), i % 2 ? '#3a3e45' : '#2a2d32', i % 2 ? 0.012 : -0.008, 0.05 + i * 0.085, 0, H, 0, 0);
      }
      m(M.C(0.055, 0.055, 0.03, 8), '#ffb04a', 0, 0.05 + (n - 1) * 0.085, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    stash: function (m, lv, M) {
      m(M.B(0.26, 0.13, 0.2), '#5a4a38', 0, 0.065, 0);
      m(M.B(0.27, 0.05, 0.21), '#6e5a42', lv >= 3 ? -0.02 : 0, lv >= 3 ? 0.18 : 0.155, 0, 0, 0, lv >= 3 ? 0.35 : 0);
      m(M.B(0.03, 0.16, 0.215), M.STEEL, -0.08, 0.08, 0);
      m(M.B(0.03, 0.16, 0.215), M.STEEL, 0.08, 0.08, 0);
      m(M.B(0.02, 0.06, 0.06), '#f2c46a', 0.135, 0.1, 0, 0, 0, 0, 1, 1, 1, 'glow');
      if (lv >= 3) m(M.B(0.2, 0.03, 0.15), '#f2c46a', 0, 0.135, 0, 0, 0, 0, 1, 1, 1, 'glow');
    },
    anchor: function (m, lv, M) {
      var H = Math.PI / 2, iron = '#3a3f44', chain = '#8d93a0', ank = '#4a525a';
      m(M.B(0.26, 0.05, 0.22), M.DARK, 0, 0.025, 0);
      m(M.C(0.04, 0.05, 0.14, 7), iron, -0.07, 0.12, 0);
      m(M.C(0.04, 0.05, 0.14, 7), iron, 0.05, 0.12, 0);
      m(M.C(0.058, 0.058, 0.025, 7), iron, -0.07, 0.2, 0);
      m(M.C(0.058, 0.058, 0.025, 7), iron, 0.05, 0.2, 0);
      m(M.T(0.058, 0.014, 4, 10), chain, -0.07, 0.1, 0, H, 0, 0);
      m(M.T(0.058, 0.014, 4, 10), chain, 0.05, 0.1, 0, H, 0, 0);
      if (lv >= 3) {
        m(M.T(0.056, 0.014, 4, 10), chain, -0.07, 0.14, 0, H, 0, 0);
        m(M.T(0.056, 0.014, 4, 10), chain, 0.05, 0.14, 0, H, 0, 0);
      }
      m(M.C(0.013, 0.013, 0.17, 5), ank, 0.16, 0.135, 0);
      m(M.B(0.014, 0.014, 0.1), ank, 0.16, 0.2, 0);
      m(M.B(0.016, 0.016, 0.11), ank, 0.16, 0.055, 0);
      m(M.K(0.022, 0.055, 4), ank, 0.16, 0.08, 0.055);
      m(M.K(0.022, 0.055, 4), ank, 0.16, 0.08, -0.055);
      m(M.T(0.022, 0.007, 4, 8), '#9fd0e6', 0.16, 0.235, 0, 0, H, 0, 1, 1, 1, 'glow');
    },
    buddy: function (m, lv, M) {
      m(M.B(0.22, 0.14, 0.16), '#4c5140', 0, 0.07, 0);
      m(M.B(0.12, 0.08, 0.01), M.DARK, 0.02, 0.08, 0.081);
      m(M.B(0.03, 0.03, 0.01), '#7ee08a', -0.07, 0.11, 0.081, 0, 0, 0, 1, 1, 1, 'glow');
      m(M.C(0.011, 0.011, 0.44, 4), M.STEEL, -0.07, 0.36, -0.04);
      m(M.B(0.12, 0.08, 0.008), '#f5821f', -0.135, 0.52, -0.04);
      m(M.S(0.024, 5, 4), '#3dff8c', -0.07, 0.585, -0.04, 0, 0, 0, 1, 1, 1, 'glow');
      if (lv >= 3) m(M.C(0.009, 0.009, 0.28, 4), M.STEEL, 0.07, 0.28, -0.04, 0.2, 0, 0);
    }
  },

  kit: function (charId, sk, gunId, hull, skills, evo, drill) {
    var M = this, B = M.B, C = M.C, K = M.K, S = M.S, T = M.T;
    var HALF = Math.PI / 2, g = 'glow';
    var dark = M.DARK, steel = M.STEEL, gun = '#2a3236';
    var GOLD = '#ffd27d', GREEN = '#7ee08a', TEAL = '#6fe3c3';
    var boat = hull === 'boat';
    var d = {}, src = M.kitDims[charId] || M.kitDims.scav, k;
    for (k in src) d[k] = src[k];
    if (boat) {
      var bd = M.boatDims[charId] || M.boatDims.scav;
      d.side = bd.hw; d.fy = 0.63; d.fz = bd.hw - 0.2;
      d.hl = -bd.x0 - 0.05; d.front = bd.x1 + bd.bow - 0.12; d.x0 = -0.75; d.x1 = 0.7;
    }
    skills = skills || {};
    evo = evo || {};
    var L = function (id) { return skills[id] || 0; };
    var at = function (add, px, py, pz, s) {
      return function (geo, hex, x, y, z, rx, ry, rz, sx, sy, sz, lit) {
        sx = sx || 1;
        add(geo, hex, px + (x || 0) * s, py + (y || 0) * s, pz + (z || 0) * s, rx, ry, rz,
          sx * s, (sy === undefined ? sx : sy) * s, (sz === undefined ? sx : sz) * s, lit);
      };
    };
    var rackIds = [], id;
    for (id in skills) if (skills[id] > 0 && M.kitMods[id]) rackIds.push(id);

    var chassis = this.build(function (add) {
      var i, n, z, sg, cnt;
      n = L('plate');
      if (n) {
        cnt = Math.min(3, n);
        var len = n >= 4 ? 0.6 : 0.5, pc = '#7d8388';
        for (i = 0; i < cnt; i++) for (sg = -1; sg <= 1; sg += 2) {
          var px = (i - (cnt - 1) / 2) * 0.62;
          add(B(len, 0.06, 0.22), pc, px, d.fy + 0.04, sg * (d.side + 0.07));
          add(B(len, 0.32, 0.06), pc, px, d.fy - 0.12, sg * (d.side + 0.15));
          if (n >= 5 || i === Math.floor(cnt / 2)) add(B(0.1, 0.03, 0.1), GREEN, px, d.fy + 0.085, sg * (d.side + 0.09), 0, 0, 0, 1, 1, 1, g);
        }
      }
      n = L('thorns');
      if (n) {
        cnt = n >= 2 ? 5 : 3;
        for (i = 0; i < cnt; i++) for (sg = -1; sg <= 1; sg += 2) {
          var tx = (i - (cnt - 1) / 2) * (1.5 / cnt);
          add(K(0.09, 0.36, 5), '#d98a3a', tx, d.fy - 0.18, sg * (d.side + 0.2), sg * HALF, 0, 0);
          add(S(0.045, 5, 4), '#f0a24a', tx, d.fy - 0.18, sg * (d.side + 0.38), 0, 0, 0, 1, 1, 1, g);
        }
      }
      n = L('boots');
      if (n) {
        var ey = boat ? 0.84 : d.deck - 0.24;
        for (i = 0; i < n; i++) {
          z = (i - (n - 1) / 2) * 0.22;
          add(C(0.1, 0.07, 0.46, 6), steel, -d.hl - 0.12, ey, z, 0, 0, HALF);
          add(C(0.075, 0.075, 0.04, 6), TEAL, -d.hl - 0.36, ey, z, 0, 0, HALF, 1, 1, 1, g);
        }
      }
      n = L('dash');
      if (n) for (sg = -1; sg <= 1; sg += 2) {
        var ds = n >= 2 ? 1.25 : 1, dy = d.fy + 0.15;
        add(C(0.17 * ds, 0.1 * ds, 0.36, 7), '#4b5a5e', -d.hl + 0.02, dy, sg * d.fz, 0, 0, HALF);
        add(C(0.12 * ds, 0.12 * ds, 0.04, 7), TEAL, -d.hl - 0.17, dy, sg * d.fz, 0, 0, HALF, 1, 1, 1, g);
      }
      n = L('magnet');
      if (n) {
        var mg = at(add, d.tr + 0.14, d.deck + 0.07, 0, 0.85 + n * 0.15);
        mg(B(0.1, 0.12, 0.44), '#b8443a', 0, 0, 0);
        mg(B(0.3, 0.12, 0.11), '#b8443a', 0.18, 0, 0.165);
        mg(B(0.3, 0.12, 0.11), '#b8443a', 0.18, 0, -0.165);
        mg(B(0.08, 0.13, 0.12), TEAL, 0.36, 0, 0.165, 0, 0, 0, 1, 1, 1, g);
        mg(B(0.08, 0.13, 0.12), TEAL, 0.36, 0, -0.165, 0, 0, 0, 1, 1, 1, g);
      }
      n = L('ram');
      if (n) {
        var rw = boat ? 0.3 : d.bw + 0.2, rs = n >= 5 ? 1.25 : 1;
        cnt = boat ? (n >= 3 ? 3 : 1) : (n >= 3 ? 5 : 3);
        add(B(0.14, 0.3, rw * 2), '#8a5a34', d.front + 0.05, 0.4, 0);
        for (i = 0; i < cnt; i++) {
          z = cnt > 1 ? (i - (cnt - 1) / 2) * (rw * 2 - 0.2) / (cnt - 1) : 0;
          add(K(0.12 * rs, 0.42 * rs, 4), '#cfd3d6', d.front + 0.12 + 0.21 * rs, 0.4, z, 0, 0, -HALF);
          add(S(0.05, 5, 4), '#ffb35c', d.front + 0.12 + 0.42 * rs, 0.4, z, 0, 0, 0, 1, 1, 1, g);
        }
        if (evo.ram) add(B(0.05, 0.06, rw * 2), GOLD, d.front + 0.05, 0.58, 0, 0, 0, 0, 1, 1, 1, g);
      }
      n = L('bullbar');
      if (n && !boat) {
        var bz = d.bw + 0.34, bx = d.front + 0.2, pr = 0.05 + n * 0.008, chr = '#d5dade';
        if (drill) {
          for (sg = -1; sg <= 1; sg += 2) for (i = 0; i < (n >= 3 ? 3 : 2); i++) {
            var dy0 = 0.28 + i * 0.34;
            add(C(pr, pr, 0.75, 6), chr, d.front - 0.42, dy0, sg * 1.24, 0, sg * 0.75, HALF);
            add(C(pr, pr, 0.8, 6), chr, d.front + 0.2, dy0, sg * 1.52, 0, sg * 0.06, HALF);
            add(C(pr, pr, 0.5, 6), chr, d.front + 0.8, dy0, sg * 1.42, 0, -sg * 0.5, HALF);
            add(S(0.08, 6, 5), '#ffb35c', d.front + 1.03, dy0, sg * 1.28, 0, 0, 0, 1, 1, 1, g);
          }
        } else {
          for (sg = -1; sg <= 1; sg += 2) {
            add(C(pr, pr, 0.72, 6), chr, bx, 0.5, sg * bz * 0.62);
            add(C(pr, pr, 0.72, 6), chr, bx - 0.02, 0.5, sg * bz);
            add(C(pr, pr, 0.5, 6), chr, bx - 0.24, 0.5, sg * (bz + 0.02), 0, 0, HALF);
          }
          add(C(pr, pr, bz * 2, 6), chr, bx, 0.86, 0, HALF, 0, 0);
          add(C(pr, pr, bz * 2, 6), chr, bx + 0.04, 0.5, 0, HALF, 0, 0);
          add(B(0.07, 0.16, bz * 2), '#4a4f55', bx, 0.16, 0);
          if (n >= 3) add(C(pr, pr, bz * 1.3, 6), chr, bx - 0.03, 1.04, 0, HALF, 0, 0);
          cnt = n + 1;
          for (i = 0; i < cnt; i++) {
            z = (i - (cnt - 1) / 2) * (bz * 1.5 / cnt);
            add(C(0.1, 0.1, 0.08, 8), M.DARK, bx + 0.05, 0.98 + (n >= 3 ? 0.16 : 0), z, 0, 0, HALF);
            add(C(0.08, 0.08, 0.03, 8), '#ffe9a8', bx + 0.1, 0.98 + (n >= 3 ? 0.16 : 0), z, 0, 0, HALF, 1, 1, 1, g);
          }
        }
      }
      n = L('turbo');
      if (n && !boat) {
        var tb = at(add, -d.hl + 0.02, d.deck + 0.24, 0, 0.9 + n * 0.14);
        tb(T(0.2, 0.1, 6, 12), '#aab2b8', 0, 0, 0, 0, HALF, 0);
        tb(C(0.13, 0.17, 0.26, 8), '#8b949b', -0.16, 0, 0, 0, 0, HALF);
        tb(C(0.14, 0.14, 0.03, 8), '#5fd0ff', -0.3, 0, 0, 0, 0, HALF, 1, 1, 1, g);
        tb(C(0.06, 0.06, 0.4, 6), '#c2703a', 0.04, -0.06, 0.3, HALF, 0, 0);
        tb(C(0.06, 0.06, 0.4, 6), '#c2703a', 0.04, -0.06, -0.3, HALF, 0, 0);
        if (n >= 3) tb(T(0.2, 0.025, 4, 14), '#5fd0ff', 0.1, 0, 0, 0, HALF, 0, 1, 1, 1, g);
      }
      n = L('sail');
      if (n && boat) {
        var sl = at(add, -d.hl + 0.32, d.fy, 0, 1 + n * 0.13);
        sl(C(0.045, 0.06, 2.1, 6), '#6b4a2c', 0, 1.05, 0);
        sl(K(0.78, 1.55, 4), '#f3e6c4', -0.02, 1.2, 0.06, 0, 0.25, 0, 0.95, 1, 0.1, g);
        sl(B(1.05, 0.13, 0.17), '#f5821f', -0.02, 0.78, 0.06, 0, 0.25, 0, 1, 1, 1, g);
        sl(C(0.035, 0.035, 1.45, 5), '#6b4a2c', -0.02, 0.42, 0.06, 0, 0.25, HALF);
        sl(B(0.26, 0.12, 0.02), '#bff4ff', -0.14, 2.16, 0, 0, 0, 0, 1, 1, 1, g);
      }
      n = L('bilge');
      if (n && boat) {
        var bp = at(add, d.front - 0.85, d.fy + 0.1, 0, 0.9 + n * 0.12);
        bp(C(0.2, 0.2, 0.3, 8), '#2f7fa8', 0, 0.12, 0);
        bp(T(0.2, 0.03, 4, 10), '#d5dade', 0, 0.2, 0, HALF, 0, 0);
        for (sg = -1; sg <= 1; sg += 2) {
          if (n < 2 && sg < 0) continue;
          z = n < 2 ? 0 : sg * 0.11;
          bp(C(0.05, 0.075, 0.5, 6), '#d5dade', 0.28, 0.3, z, 0, 0, -HALF + 0.2);
          bp(C(0.065, 0.065, 0.05, 6), '#7fe7ff', 0.53, 0.35, z, 0, 0, -HALF + 0.2, 1, 1, 1, g);
        }
      }
      var pts = M.kitRack(charId, d, rackIds.length);
      for (i = 0; i < rackIds.length && i < pts.length; i++) {
        var pt = pts[i], lv = skills[rackIds[i]];
        var mod = at(add, pt[0], pt[1], pt[2], 1.1 + 0.07 * Math.min(lv, 5));
        M.kitMods[rackIds[i]](mod, lv, M);
        if (evo[rackIds[i]]) mod(T(0.17, 0.025, 4, 10), GOLD, 0, 0.03, 0, HALF, 0, 0, 1, 1, 1, g);
      }
    });

    var turret = this.build(function (add) {
      var i, n, sg;
      n = L('rapid');
      if (n) {
        var bz = -(d.tr + 0.13);
        add(B(0.34, 0.2, 0.2), '#4a4436', -0.05, d.my - 0.04, bz);
        for (i = 0; i < n; i++) add(C(0.035, 0.035, 0.17, 5), '#e6b84a', -0.19 + i * 0.07, d.my + 0.085, bz, HALF, 0, 0);
        add(B(0.05, 0.04, 0.14), GOLD, 0.16, d.my + 0.04, bz + 0.12, 0, 0, 0, 1, 1, 1, g);
      }
      n = L('splash');
      if (n) {
        var sr = 0.15 + n * 0.02, pz = d.tr + 0.1 + sr * 0.5;
        add(C(sr, sr, 0.12, 9), '#5a4a2c', -0.08, d.my + 0.02, pz);
        add(C(sr * 0.4, sr * 0.4, 0.03, 7), '#f0a24a', -0.08, d.my + 0.09, pz, 0, 0, 0, 1, 1, 1, g);
      }
      n = L('crit');
      if (n) {
        var cs = at(add, -0.02, d.tt + 0.08, 0.15, 0.9 + n * 0.1);
        cs(C(0.05, 0.05, 0.36, 6), dark, 0, 0, 0, 0, 0, -HALF);
        cs(C(0.065, 0.05, 0.08, 6), dark, 0.2, 0, 0, 0, 0, -HALF);
        cs(C(0.05, 0.05, 0.03, 6), GOLD, 0.25, 0, 0, 0, 0, -HALF, 1, 1, 1, g);
        cs(B(0.06, 0.08, 0.06), steel, -0.05, -0.05, 0);
      }
      n = L('triple');
      if (n) {
        add(C(0.07, 0.08, 0.5, 6), gun, -(d.tr + 0.2), d.my, 0, 0, 0, HALF);
        add(C(0.075, 0.075, 0.04, 6), GOLD, -(d.tr + 0.46), d.my, 0, 0, 0, HALF, 1, 1, 1, g);
        if (n >= 2) for (sg = -1; sg <= 1; sg += 2) {
          add(C(0.06, 0.07, 0.4, 6), gun, 0.25, d.my + 0.02, sg * (d.tr + 0.08), sg * HALF, 0, 0);
          add(C(0.065, 0.065, 0.04, 6), GOLD, 0.25, d.my + 0.02, sg * (d.tr + 0.29), sg * HALF, 0, 0, 1, 1, 1, g);
        }
      }
    });

    var gd = { pistol: [0.3, 1.59, 0, 0.16], smg: [0.25, 1.37, 0, 0.2], scatter: [0.3, 1.33, 0, 0.36],
      rail: [0.3, 2.48, 0, 0.15], flak: [0.25, 1.06, 0.2, 0.26] }[gunId] || [0.3, 1.59, 0, 0.16];
    var x0 = gd[0], x1 = gd[1], by = d.my + gd[2], gr = gd[3];
    var barrel = this.build(function (add) {
      var i, n;
      n = L('split');
      if (n) {
        var len = (x1 - x0) * 0.78;
        for (i = 0; i < n; i++) {
          var sz = (i - (n - 1) / 2) * 0.15;
          add(C(0.045, 0.055, len, 6), gun, x0 + 0.05 + len / 2, by + 0.17, sz, 0, 0, -HALF);
          add(C(0.05, 0.05, 0.04, 6), GOLD, x0 + 0.07 + len, by + 0.17, sz, 0, 0, -HALF, 1, 1, 1, g);
        }
      }
      n = L('pierce');
      if (n) {
        var pl = 0.28 + n * 0.1;
        add(K(0.06, pl, 6), '#dfe6ea', x1 + pl / 2 - 0.02, by, 0, 0, 0, -HALF);
        add(T(0.075, 0.025, 4, 8), GOLD, x1, by, 0, 0, HALF, 0, 1, 1, 1, g);
      }
      n = L('ricochet');
      for (i = 0; i < n; i++) add(T(gr, 0.035, 4, 10), GOLD, x0 + 0.38 + i * 0.2, by, 0, 0, HALF, 0, 1, 1, 1, g);
      n = L('heavy');
      if (n) {
        var hx = x0 + (x1 - x0) * 0.62, hw2 = 0.34 + n * 0.04;
        add(B(0.3, 0.2, hw2), '#3a3330', hx, by - 0.06, 0);
        for (i = 0; i < n; i++) add(B(0.035, 0.03, hw2 * 0.9), GOLD, hx - 0.11 + i * 0.055, by + 0.05, 0, 0, 0, 0, 1, 1, 1, g);
      }
      if (evo[gunId]) add(T(gr * 0.9, 0.03, 4, 10), GOLD, x1 - 0.18, by, 0, 0, HALF, 0, 1, 1, 1, g);
    });
    return { chassis: chassis, turret: turret, barrel: barrel };
  },

  boss: function (bd) {
    var M = this, B = M.B, C = M.C, K = M.K, S = M.S, O = M.O, T = M.T;
    var body = bd.body, trim = bd.trim, dark = M.DARK, metal = M.METAL, steel = M.STEEL;
    var HALF = Math.PI / 2;
    var spin = null;
    var main = this.build(function (add) {
      var g = 'glow';
      if (bd.id === 'crusher') {
        add(B(1.6, 0.9, 1.6), body, 0, 1.0, 0);
        add(B(1.7, 0.18, 1.7), dark, 0, 1.52, 0);
        add(C(0.5, 0.6, 0.4, 8), metal, -0.2, 1.8, 0);
        for (var i = 0; i < 4; i++) {
          var la = i * HALF + HALF / 2;
          add(B(0.35, 0.8, 0.35), dark, Math.cos(la) * 0.85, 0.4, Math.sin(la) * 0.85);
        }
        add(B(0.9, 0.35, 0.35), metal, 0.55, 1.05, 1.0);
        add(B(0.5, 0.55, 0.55), steel, 1.05, 1.05, 1.0);
        add(B(0.9, 0.35, 0.35), metal, 0.55, 1.05, -1.0);
        add(B(0.5, 0.55, 0.55), steel, 1.05, 1.05, -1.0);
        for (var p = 0; p < 8; p++) {
          var pa = p / 8 * Math.PI * 2;
          add(B(0.14, 0.14, 0.14), trim, Math.cos(pa) * 0.82, 1.3, Math.sin(pa) * 0.82, 0, -pa, 0, 1, 1, 1, g);
        }
        add(B(0.1, 0.2, 0.8), trim, 0.82, 1.15, 0, 0, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'driller') {
        add(B(1.6, 0.8, 1.3), body, -0.3, 0.8, 0);
        add(B(1.8, 0.45, 0.35), dark, -0.3, 0.3, 0.7);
        add(B(1.8, 0.45, 0.35), dark, -0.3, 0.3, -0.7);
        add(C(0.5, 0.55, 0.35, 8), metal, 0.55, 0.85, 0, 0, 0, -HALF);
        add(C(0.12, 0.14, 0.9, 6), dark, -0.9, 1.5, 0.35);
        add(C(0.12, 0.14, 0.9, 6), dark, -0.9, 1.5, -0.35);
        add(B(0.1, 0.15, 0.7), trim, 0.5, 1.25, 0, 0, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'weaver') {
        add(S(0.8, 8, 6), body, 0, 1.6, 0, 0, 0, 0, 1.1, 0.75, 1.1);
        for (var w = 0; w < 6; w++) {
          var wa = w / 6 * Math.PI * 2;
          add(B(1.3, 0.1, 0.1), dark, Math.cos(wa) * 0.75, 1.0, -Math.sin(wa) * 0.75, 0, wa, -0.9);
        }
        add(B(0.06, 1.0, 0.06), steel, -0.2, 2.4, 0.3, 0.3, 0, 0.2);
        add(B(0.06, 1.0, 0.06), steel, -0.2, 2.4, -0.3, -0.3, 0, 0.2);
        add(S(0.28, 6, 4), trim, -0.55, 1.3, 0, 0, 0, 0, 1, 1, 1, g);
        add(S(0.16, 5, 4), trim, 0.75, 1.65, 0.2, 0, 0, 0, 1, 1, 1, g);
        add(S(0.16, 5, 4), trim, 0.75, 1.65, -0.2, 0, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'frostmaw') {
        add(B(1.5, 1.0, 1.4), body, -0.15, 1.1, 0, 0, 0, 0.15);
        add(B(0.8, 0.45, 1.2), dark, 0.75, 0.55, 0);
        add(B(0.8, 0.25, 1.1), metal, 0.8, 0.95, 0, 0, 0, 0.25);
        for (var f = 0; f < 5; f++) {
          add(K(0.16, 0.8, 4), '#cfefff', -0.6 + f * 0.25, 1.85, (f % 2 ? 0.3 : -0.3), (f % 2 ? 0.3 : -0.3), 0, 0.2);
        }
        add(B(0.4, 0.7, 0.4), dark, -0.3, 0.35, 0.55);
        add(B(0.4, 0.7, 0.4), dark, -0.3, 0.35, -0.55);
        add(B(0.08, 0.12, 1.0), trim, 1.16, 0.75, 0, 0, 0, 0, 1, 1, 1, g);
        add(B(0.1, 0.15, 0.5), trim, 0.62, 1.4, 0, 0, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'hive') {
        add(S(1.0, 10, 6), body, 0, 0.55, 0, 0, 0, 0, 1, 0.9, 1);
        add(C(1.05, 1.15, 0.3, 10), dark, 0, 0.15, 0);
        for (var hv = 0; hv < 7; hv++) {
          var ha = hv / 7 * Math.PI * 2;
          add(S(0.16, 5, 4), trim, Math.cos(ha) * 0.75, 0.85, Math.sin(ha) * 0.75, 0, 0, 0, 1, 1, 1, g);
        }
        add(S(0.24, 6, 4), trim, 0, 1.45, 0, 0, 0, 0, 1, 1, 1, g);
        add(B(0.35, 0.25, 0.25), metal, 0.6, 1.2, 0.4, 0.3, 0.4, 0);
      } else if (bd.id === 'warden') {
        add(C(0.75, 0.95, 1.4, 8), body, 0, 0.75, 0);
        add(C(0.98, 1.0, 0.18, 8), dark, 0, 0.12, 0);
        add(T(0.78, 0.06, 4, 16), trim, 0, 1.0, 0, HALF, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'sapper') {
        add(B(1.5, 0.55, 1.2), body, 0, 0.55, 0);
        add(B(1.55, 0.3, 0.3), dark, 0, 0.22, 0.62);
        add(B(1.55, 0.3, 0.3), dark, 0, 0.22, -0.62);
        for (var mn = 0; mn < 6; mn++) {
          add(C(0.18, 0.18, 0.12, 8), '#c9a24a', -0.45 + (mn % 3) * 0.35, 0.95 + Math.floor(mn / 3) * 0.14, (mn % 2 ? 0.25 : -0.25));
        }
        add(B(0.05, 1.2, 0.05), steel, -0.6, 1.4, 0.4);
        add(S(0.12, 5, 4), trim, -0.6, 2.05, 0.4, 0, 0, 0, 1, 1, 1, g);
        add(B(0.1, 0.12, 0.6), trim, 0.76, 0.7, 0, 0, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'lancer') {
        add(K(0.55, 2.2, 6), body, 1.1, 0.9, 0, 0, 0, -HALF);
        add(B(1.6, 0.6, 0.9), body, -0.6, 0.9, 0);
        add(B(1.0, 0.1, 1.9), dark, -0.7, 1.0, 0);
        add(B(0.7, 0.45, 0.5), metal, -1.2, 1.25, 0);
        add(B(2.4, 0.12, 0.12), trim, 0.2, 1.25, 0, 0, 0, 0, 1, 1, 1, g);
        add(B(0.12, 0.12, 0.7), trim, -1.55, 1.0, 0, 0, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'titan') {
        add(B(1.5, 1.3, 1.7), body, -0.1, 1.45, 0);
        add(B(0.7, 0.5, 2.3), metal, 0.1, 2.05, 0);
        add(B(0.7, 1.0, 0.6), dark, 0, 0.5, 0.6);
        add(B(0.7, 1.0, 0.6), dark, 0, 0.5, -0.6);
        add(B(0.95, 0.25, 0.75), steel, 0.12, 0.12, 0.6);
        add(B(0.95, 0.25, 0.75), steel, 0.12, 0.12, -0.6);
        add(C(0.16, 0.2, 0.9, 6), dark, -0.65, 2.4, 0.4);
        add(C(0.16, 0.2, 0.9, 6), dark, -0.65, 2.4, -0.4);
        add(B(0.1, 0.2, 1.0), trim, 0.66, 1.7, 0, 0, 0, 0, 1, 1, 1, g);
        add(B(0.3, 0.1, 0.3), trim, -0.65, 2.88, 0.4, 0, 0, 0, 1, 1, 1, g);
        add(B(0.3, 0.1, 0.3), trim, -0.65, 2.88, -0.4, 0, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'phantom') {
        add(O(0.8), body, 0, 1.3, 0, 0, 0, 0, 1.5, 0.6, 0.9);
        add(B(1.1, 0.08, 1.6), dark, -0.5, 1.3, 0, 0, 0, 0.1);
        add(K(0.3, 0.9, 4), body, -1.1, 1.3, 0, 0, 0, HALF);
        add(B(0.1, 0.14, 0.8), trim, 0.95, 1.35, 0, 0, 0, 0, 1, 1, 1, g);
        add(T(0.6, 0.05, 4, 12), trim, -0.2, 1.3, 0, HALF, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'queen') {
        add(C(0.9, 1.35, 1.1, 8), body, 0, 0.55, 0);
        for (var q = 0; q < 8; q++) {
          var qa = q / 8 * Math.PI * 2 + 0.2;
          add(B(0.55, 0.9, 0.08), q % 2 ? dark : metal, Math.cos(qa) * 1.2, 0.5, Math.sin(qa) * 1.2, 0, -qa + HALF, 0.28);
        }
        add(C(0.7, 0.9, 0.7, 8), dark, 0, 1.45, 0);
        add(B(1.0, 0.7, 0.9), body, 0.1, 2.05, 0);
        add(C(0.62, 0.55, 0.22, 8), '#c9a24a', 0, 2.55, 0);
        for (var qc = 0; qc < 7; qc++) {
          var ca = qc / 7 * Math.PI * 2;
          add(K(0.1, qc % 2 ? 0.45 : 0.7, 4), trim, Math.cos(ca) * 0.55, 2.9 + (qc % 2 ? 0 : 0.12), Math.sin(ca) * 0.55, 0, 0, 0, 1, 1, 1, g);
        }
        add(S(0.16, 6, 4), trim, 0.62, 2.15, 0, 0, 0, 0, 1, 1, 1, g);
        for (var qs = -1; qs <= 1; qs += 2) {
          add(B(1.2, 0.22, 0.22), metal, 0.55, 1.75, qs * 0.75, 0, qs * 0.35, -0.25);
          add(K(0.18, 0.7, 4), steel, 1.2, 1.55, qs * 0.95, 0, 0, -HALF - 0.3);
          add(B(0.12, 0.12, 0.6), trim, 0.95, 1.65, qs * 0.85, 0, 0, 0, 1, 1, 1, g);
        }
      } else if (bd.id === 'crane') {
        for (var cx = -1; cx <= 1; cx += 2) {
          for (var cz = -1; cz <= 1; cz += 2) {
            add(B(0.22, 1.3, 0.22), body, cx * 0.75, 0.65, cz * 0.75);
            add(B(0.24, 0.1, 0.24), trim, cx * 0.75, 0.42, cz * 0.75);
            add(B(0.44, 0.16, 0.34), dark, cx * 0.75, 0.08, cz * 0.75);
          }
          add(B(1.72, 0.22, 0.22), body, 0, 1.2, cx * 0.75);
          add(B(0.22, 0.22, 1.72), body, cx * 0.75, 1.2, 0);
          add(B(0.07, 1.5, 0.07), dark, cx * 0.75, 0.65, 0, 0.98, 0, 0);
        }
        add(B(1.3, 0.12, 1.3), dark, 0, 1.36, 0);
        add(B(0.5, 1.9, 0.5), body, 0, 2.35, 0);
        for (var ch = 0; ch < 4; ch++) add(B(0.53, 0.05, 0.53), dark, 0, 1.6 + ch * 0.45, 0);
        add(B(0.06, 1.8, 0.06), dark, 0.26, 2.35, 0, 0, 0, 0.22);
        add(B(0.06, 1.8, 0.06), dark, 0, 2.35, 0.26, -0.22, 0, 0);
      } else if (bd.id === 'beacon') {
        add(C(1.15, 1.3, 0.4, 10), '#6f6a60', 0, 0.2, 0);
        add(C(0.66, 0.95, 2.4, 12), body, 0, 1.6, 0);
        for (var bb = 0; bb < 3; bb++) {
          var by0 = 0.95 + bb * 0.72, br = 0.95 - 0.12 * (by0 - 0.4);
          add(C(br - 0.03, br + 0.01, 0.3, 12), '#c83a2e', 0, by0, 0);
        }
        add(B(0.06, 0.42, 0.3), dark, 0.92, 0.62, 0, 0, 0, 0.12);
        add(B(0.05, 0.14, 0.1), trim, 0.8, 1.35, 0, 0, 0, 0.12, 1, 1, 1, g);
        add(B(0.05, 0.14, 0.1), trim, -0.72, 2.1, 0, 0, 0, -0.12, 1, 1, 1, g);
        add(C(0.86, 0.74, 0.12, 12), dark, 0, 2.86, 0);
        add(T(0.82, 0.03, 3, 16), metal, 0, 3.06, 0, HALF);
        for (var bp = 0; bp < 8; bp++) {
          var bpa = bp / 8 * Math.PI * 2;
          add(B(0.03, 0.2, 0.03), metal, Math.cos(bpa) * 0.82, 2.96, Math.sin(bpa) * 0.82);
        }
        add(C(0.46, 0.46, 0.1, 10), dark, 0, 2.97, 0);
        for (var bf = 0; bf < 6; bf++) {
          var bfa = bf / 6 * Math.PI * 2 + 0.26;
          add(B(0.04, 0.62, 0.04), dark, Math.cos(bfa) * 0.44, 3.32, Math.sin(bfa) * 0.44);
        }
        add(C(0.5, 0.48, 0.08, 10), dark, 0, 3.66, 0);
        add(S(0.46, 10, 6), '#c83a2e', 0, 3.7, 0, 0, 0, 0, 1, 0.62, 1);
        add(K(0.05, 0.36, 4), dark, 0, 4.12, 0);
      } else if (bd.id === 'flagship') {
        var fh = function (len, hw, x, bow, h, side, deck) {
          var R = hw / 0.866, bz = bow / (1.5 * R), x1 = x + len / 2;
          add(B(len, h, hw * 2), side, x, h / 2, 0);
          add(C(R, R, h, 3), side, x1 + bow / 3, h / 2, 0, 0, HALF, 0, 1, 1, bz);
          add(B(len - 0.06, 0.06, hw * 2 - 0.14), deck, x, h + 0.02, 0);
          add(C(R * 0.84, R * 0.84, 0.06, 3), deck, x1 - 0.03 + bow * 0.84 / 3, h + 0.02, 0, 0, HALF, 0, 1, 1, bz);
        };
        fh(1.75, 0.5, -0.2, 0.6, 0.38, body, '#3c4248');
        add(B(1.77, 0.07, 1.02), '#7a2a22', -0.2, 0.06, 0);
        for (var fg = 0; fg < 6; fg++) {
          var fgx = 0.6 - 1.45 * fg / 5;
          for (var fz = -1; fz <= 1; fz += 2) {
            add(B(0.17, 0.14, 0.16), dark, fgx, 0.42, fz * 0.46);
            add(C(0.035, 0.045, 0.22, 6), metal, fgx, 0.44, fz * 0.6, HALF);
            add(C(0.03, 0.03, 0.02, 6), trim, fgx, 0.44, fz * 0.71, HALF, 0, 0, 1, 1, 1, g);
          }
        }
        add(C(0.2, 0.23, 0.16, 8), metal, 0.82, 0.46, 0);
        add(B(0.5, 0.05, 0.05), dark, 1.08, 0.5, 0.06);
        add(B(0.5, 0.05, 0.05), dark, 1.08, 0.5, -0.06);
        add(C(0.17, 0.2, 0.14, 8), metal, -0.95, 0.45, 0);
        add(B(0.4, 0.05, 0.05), dark, -1.18, 0.49, 0);
        add(B(0.95, 0.28, 0.62), body, -0.2, 0.52, 0);
        add(B(0.4, 0.22, 0.54), M.shade(body, 1.3), 0.12, 0.77, 0);
        add(B(0.04, 0.06, 0.44), trim, 0.33, 0.8, 0, 0, 0, 0, 1, 1, 1, g);
        for (var ff = 0; ff < 2; ff++) {
          add(C(0.1, 0.12, 0.42, 8), '#2b2826', -0.38 - ff * 0.3, 0.86, 0);
          add(C(0.11, 0.11, 0.05, 8), trim, -0.38 - ff * 0.3, 1.06, 0);
        }
        add(C(0.025, 0.035, 0.62, 5), dark, 0, 1.18, 0);
        add(B(0.04, 0.04, 0.5), dark, 0, 1.34, 0);
        add(S(0.05, 5, 4), trim, 0, 1.5, 0, 0, 0, 0, 1, 1, 1, g);
      } else if (bd.id === 'leviathan') {
        add(C(0.44, 0.44, 2.0, 12), body, -0.1, 0.46, 0, 0, 0, HALF);
        add(S(0.44, 12, 8), body, 0.9, 0.46, 0, 0, 0, 0, 1.25, 1, 1);
        add(K(0.44, 0.7, 12), body, -1.45, 0.46, 0, 0, 0, HALF);
        add(B(1.5, 0.06, 0.34), M.shade(body, 0.8), -0.1, 0.89, 0);
        add(B(0.55, 0.5, 0.24), M.shade(body, 1.2), 0.3, 1.12, 0);
        add(C(0.12, 0.12, 0.5, 8), M.shade(body, 1.2), 0.57, 1.12, 0);
        add(B(0.4, 0.04, 0.62), dark, 0.32, 1.2, 0);
        add(B(0.06, 0.07, 0.18), trim, 0.66, 1.24, 0, 0, 0, 0, 1, 1, 1, g);
        add(C(0.025, 0.025, 0.42, 5), metal, 0.2, 1.55, 0);
        add(B(0.1, 0.05, 0.05), metal, 0.24, 1.75, 0);
        add(S(0.035, 5, 4), trim, 0.3, 1.75, 0, 0, 0, 0, 1, 1, 1, g);
        add(B(0.28, 0.04, 1.2), dark, 0.75, 0.5, 0);
        add(B(0.34, 0.04, 1.1), dark, -1.3, 0.46, 0);
        add(B(0.34, 0.8, 0.04), dark, -1.3, 0.46, 0);
        for (var lv = 0; lv < 5; lv++) {
          for (var lz = -1; lz <= 1; lz += 2) add(S(0.05, 5, 4), trim, -0.8 + lv * 0.36, 0.62, lz * 0.4, 0, 0, 0, 1, 1, 1, g);
        }
        for (var lt = -1; lt <= 1; lt += 2) add(C(0.06, 0.06, 0.04, 8), trim, 1.42, 0.42, lt * 0.12, 0, 0, HALF, 1, 1, 1, g);
      } else if (bd.id === 'murena') {
        add(B(0.9, 0.4, 0.72), body, 0, 0.4, 0);
        add(B(0.84, 0.1, 0.6), M.shade(body, 1.35), 0.02, 0.64, 0);
        add(K(0.34, 0.6, 4), body, 0.72, 0.44, 0, HALF / 2, 0, -HALF, 1, 1, 0.8);
        add(B(0.72, 0.1, 0.52), dark, 0.42, 0.18, 0, 0, 0, -0.18);
        for (var mt = 0; mt < 5; mt++) {
          for (var mz = -1; mz <= 1; mz += 2) {
            add(K(0.035, 0.14, 3), '#d8d2c0', 0.24 + mt * 0.13, 0.27, mz * 0.22, 0, 0, Math.PI);
            add(K(0.03, 0.12, 3), '#d8d2c0', 0.2 + mt * 0.13, 0.27, mz * 0.17);
          }
        }
        for (var me = -1; me <= 1; me += 2) {
          add(S(0.075, 6, 4), trim, 0.42, 0.53, me * 0.31, 0, 0, 0, 1, 1, 1, g);
          add(S(0.05, 5, 4), trim, 0.2, 0.58, me * 0.34, 0, 0, 0, 1, 1, 1, g);
          add(B(0.36, 0.34, 0.04), dark, -0.3, 0.44, me * 0.4, 0, me * 0.45, 0);
        }
        for (var mc = 0; mc < 3; mc++) add(K(0.06, 0.34 - mc * 0.06, 4), dark, -0.02 - mc * 0.2, 0.82 - mc * 0.03, 0, 0, 0, 0.35);
        add(C(0.4, 0.4, 0.14, 8), metal, -0.5, 0.4, 0, 0, 0, HALF);
      } else if (bd.id === 'cachalot') {
        var d2 = M.shade(body, 0.75), l2 = M.shade(body, 1.3);
        add(B(1.5, 1.0, 1.0), body, 0.9, 0.62, 0);
        add(B(1.42, 0.08, 0.92), l2, 0.9, 1.14, 0);
        add(B(0.1, 0.92, 0.92), metal, 1.67, 0.62, 0);
        for (var ci = 0; ci < 3; ci++) add(B(0.05, 1.02, 1.03), dark, 0.35 + ci * 0.45, 0.62, 0);
        for (var cr = 0; cr < 4; cr++) for (var cz = -1; cz <= 1; cz += 2) add(S(0.035, 4, 3), metal, 0.25 + cr * 0.45, 1.0, cz * 0.51);
        add(T(0.26, 0.05, 6, 18), trim, 1.73, 0.68, 0, 0, HALF, 0, 1, 1, 1, g);
        add(S(0.13, 8, 6), trim, 1.72, 0.68, 0, 0, 0, 0, 0.6, 1, 1, g);
        add(T(0.42, 0.025, 4, 18), trim, 1.73, 0.68, 0, 0, HALF, 0, 1, 1, 1, g);
        add(B(1.45, 0.12, 0.32), d2, 0.85, 0.08, 0, 0, 0, -0.06);
        for (var ct = 0; ct < 6; ct++) for (var tz = -1; tz <= 1; tz += 2) add(K(0.035, 0.14, 3), '#d8d2c0', 0.35 + ct * 0.2, 0.2, tz * 0.12);
        add(C(0.38, 0.55, 1.6, 12), body, -0.6, 0.55, 0, 0, 0, HALF);
        for (var cb = 0; cb < 3; cb++) add(T(0.5 - cb * 0.05, 0.03, 4, 14), dark, -0.15 - cb * 0.45, 0.55, 0, 0, HALF, 0);
        add(C(0.2, 0.38, 0.8, 10), body, -1.75, 0.5, 0, 0, 0, HALF);
        add(B(0.4, 0.07, 1.4), d2, -2.25, 0.5, 0);
        add(K(0.2, 0.4, 4), d2, -2.25, 0.5, 0.75, HALF, 0, 0, 1, 1, 0.4);
        add(K(0.2, 0.4, 4), d2, -2.25, 0.5, -0.75, -HALF, 0, 0, 1, 1, 0.4);
        for (var ck = 0; ck < 4; ck++) add(B(0.16, 0.12, 0.2), l2, -0.5 - ck * 0.38, 1.02 - ck * 0.08, 0);
        add(C(0.07, 0.09, 0.26, 6), metal, 1.4, 1.25, -0.25);
        add(S(0.05, 5, 4), trim, 1.4, 1.4, -0.25, 0, 0, 0, 1, 1, 1, g);
        add(B(0.3, 0.02, 0.22), '#d8d2c0', -0.3, 0.86, 0.47, 0.5);
        for (var ce = -1; ce <= 1; ce += 2) {
          add(S(0.07, 6, 4), trim, 0.55, 0.42, ce * 0.51, 0, 0, 0, 1, 1, 1, g);
          add(B(0.55, 0.05, 0.28), d2, 0.25, 0.22, ce * 0.6, 0.3 * ce, -0.5 * ce, -0.2);
        }
      } else if (bd.id === 'squall') {
        var sq = function (rb, rt, n, hex, x0, y0, z0, x1, y1, z1) {
          var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.sqrt(dx * dx + dy * dy + dz * dz);
          var qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L));
          var ee = new THREE.Euler().setFromQuaternion(qq);
          add(C(rt, rb, L, n), hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, ee.x, ee.y, ee.z);
        };
        var pt = '#2f6fa8', sd = M.shade(body, 0.7);
        for (var ss = -1; ss <= 1; ss += 2) {
          add(C(0.27, 0.27, 2.3, 10), pt, -0.1, 0.27, ss * 0.58, 0, 0, HALF);
          add(K(0.27, 0.5, 10), pt, 1.3, 0.27, ss * 0.58, 0, 0, -HALF);
          add(B(2.2, 0.04, 0.06), trim, -0.1, 0.42, ss * 0.86, 0, 0, 0, 1, 1, 1, g);
          add(B(2.3, 0.08, 0.08), dark, -0.1, 0.06, ss * 0.84);
        }
        add(B(2.0, 0.1, 1.35), body, -0.1, 0.55, 0);
        add(B(1.2, 0.22, 0.9), M.shade(body, 0.85), 0.2, 0.7, 0);
        add(B(0.5, 0.18, 0.6), M.shade(body, 0.92), 0.25, 0.9, 0);
        add(B(0.12, 0.55, 1.55), steel, 1.2, 0.5, 0, 0, 0, 0.35);
        add(B(0.05, 0.08, 1.4), trim, 1.29, 0.74, 0, 0, 0, 0.35, 1, 1, 1, g);
        for (var rv = 0; rv < 5; rv++) add(S(0.03, 4, 3), metal, 1.27, 0.42, -0.6 + rv * 0.3);
        add(S(0.24, 8, 6), metal, 0.45, 1.06, 0);
        add(B(0.08, 0.08, 0.28), trim, 0.66, 1.1, 0, 0, 0, 0, 1, 1, 1, g);
        add(C(0.02, 0.02, 0.3, 4), dark, 0.38, 1.38, 0.12);
        add(S(0.035, 4, 3), trim, 0.38, 1.54, 0.12, 0, 0, 0, 1, 1, 1, g);
        for (var f = -1; f <= 1; f += 2) {
          var fz = f * M.SQ_FAN[2], fx = -0.9, fy = M.SQ_FAN[1];
          add(T(0.6, 0.05, 4, 18), metal, fx, fy, fz, 0, HALF, 0);
          add(T(0.3, 0.025, 4, 14), metal, fx - 0.05, fy, fz, 0, HALF, 0);
          for (var sp2 = 0; sp2 < 4; sp2++) add(B(0.03, 1.2, 0.03), dark, fx - 0.06, fy, fz, sp2 * Math.PI / 4, 0, 0);
          add(C(0.1, 0.12, 0.3, 8), steel, fx + 0.18, fy, fz, 0, 0, HALF);
          sq(0.04, 0.04, 5, steel, fx + 0.1, 0.6, fz, fx + 0.12, fy - 0.2, fz);
          sq(0.03, 0.03, 5, steel, fx + 0.45, 0.6, fz * 0.6, fx + 0.15, fy, fz);
          add(S(0.05, 5, 4), trim, fx + 0.34, fy, fz, 0, 0, 0, 1, 1, 1, g);
        }
        for (var rd = -1; rd <= 1; rd++) add(B(0.28, 0.62, 0.04), sd, -1.45, 1.05, rd * 0.35);
        add(B(0.3, 0.06, 0.9), sd, -1.4, 0.72, 0);
      } else if (bd.id === 'tanker') {
        var thull = function (len, hw, x, bow, h, side, deck, y0) {
          var R = hw / 0.866, bz = bow / (1.5 * R), x1 = x + len / 2;
          add(B(len, h, hw * 2), side, x, y0 + h / 2, 0);
          add(C(R, R, h, 3), side, x1 + bow / 3, y0 + h / 2, 0, 0, HALF, 0, 1, 1, bz);
          if (deck) {
            add(B(len - 0.06, 0.05, hw * 2 - 0.12), deck, x, y0 + h + 0.02, 0);
            add(C(R * 0.84, R * 0.84, 0.05, 3), deck, x1 - 0.03 + bow * 0.84 / 3, y0 + h + 0.02, 0, 0, HALF, 0, 1, 1, bz);
          }
        };
        var tseg = function (rb, rt, n, hex, x0, y0, z0, x1, y1, z1) {
          var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.sqrt(dx * dx + dy * dy + dz * dz);
          var qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L));
          var ee = new THREE.Euler().setFromQuaternion(qq);
          add(C(rt, rb, L, n), hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, ee.x, ee.y, ee.z);
        };
        var white = '#e8e2d4';
        thull(3.4, 0.52, -0.15, 0.75, 0.26, body, null, 0);
        thull(3.4, 0.52, -0.15, 0.75, 0.3, '#26262a', '#3f6a3a', 0.26);
        for (var ts = -1; ts <= 1; ts += 2) {
          add(C(0.03, 0.03, 3.2, 6), metal, -0.1, 0.65, ts * 0.16, 0, 0, HALF);
          for (var th = 0; th < 5; th++) add(C(0.09, 0.09, 0.05, 8), metal, 1.1 - th * 0.55, 0.6, ts * 0.3);
          for (var tl = 0; tl < 4; tl++) add(B(0.18, 0.12, 0.02), '#0e0e10', 0.9 - tl * 0.7 + (ts > 0 ? 0 : 0.3), 0.25, ts * 0.535);
          add(B(3.0, 0.03, 0.02), trim, -0.2, 0.5, ts * 0.535);
        }
        add(B(0.22, 0.16, 0.7), metal, 0.3, 0.68, 0);
        for (var tv = -1; tv <= 1; tv++) add(S(0.04, 5, 4), trim, 0.3, 0.8, tv * 0.2, 0, 0, 0, 1, 1, 1, g);
        add(B(0.62, 0.62, 0.9), white, -1.5, 0.87, 0);
        add(B(0.42, 0.18, 1.08), white, -1.38, 1.27, 0);
        add(B(0.03, 0.06, 0.9), '#ffe9a0', -1.165, 1.28, 0, 0, 0, 0, 1, 1, 1, g);
        for (var tw = 0; tw < 4; tw++) add(B(0.02, 0.07, 0.1), '#1c2a33', -1.185, 0.98, -0.3 + tw * 0.2);
        add(C(0.13, 0.16, 0.5, 10), '#2b2826', -1.72, 1.45, 0);
        add(C(0.135, 0.135, 0.08, 10), trim, -1.72, 1.62, 0);
        add(C(0.02, 0.03, 0.55, 5), dark, -1.4, 1.62, 0);
        tseg(0.04, 0.025, 5, steel, 1.35, 0.55, 0, 1.6, 1.9, 0);
        tseg(0.02, 0.02, 4, steel, 1.15, 0.55, 0.12, 1.6, 1.9, 0);
        tseg(0.02, 0.02, 4, steel, 1.15, 0.55, -0.12, 1.6, 1.9, 0);
        add(C(0.06, 0.05, 0.12, 6), dark, 1.6, 1.95, 0);
        add(K(0.12, 0.42, 6), trim, 1.6, 2.22, 0, 0, 0, -0.15, 1, 1, 1, g);
        add(K(0.07, 0.3, 6), '#fff0a0', 1.6, 2.15, 0, 0, 0, -0.15, 1, 1, 1, g);
      } else if (bd.id === 'kraken') {
        var kd = M.shade(body, 0.68), kl = M.shade(body, 1.3), ki;
        add(C(1.2, 1.28, 0.6, 20), body, 0, 0.3, 0);
        add(S(1.2, 20, 10), body, 0, 0.6, 0, 0, 0, 0, 1, 0.8, 1);
        add(T(1.21, 0.05, 5, 32), kd, 0, 0.6, 0, HALF, 0, 0);
        add(T(1.28, 0.06, 5, 32), kd, 0, 0.04, 0, HALF, 0, 0);
        for (ki = 0; ki < 28; ki++) {
          var ka = ki / 28 * Math.PI * 2;
          add(S(0.045, 4, 3), metal, Math.cos(ka) * 1.24, 0.66, Math.sin(ka) * 1.24);
          add(S(0.045, 4, 3), metal, Math.cos(ka) * 1.27, 0.24, Math.sin(ka) * 1.27);
        }
        for (ki = 0; ki < 6; ki++) {
          var km = ki / 6 * Math.PI * 2 + 0.26;
          for (var kj = 1; kj <= 4; kj++) {
            var kp = kj / 5 * HALF, kr2 = 1.22 * Math.cos(kp);
            add(S(0.04, 4, 3), metal, Math.cos(km) * kr2, 0.6 + 0.98 * Math.sin(kp), Math.sin(km) * kr2);
          }
        }
        add(B(0.36, 0.05, 0.3), M.RUST, -0.55, 1.25, 0.45, 0.5, 0.4, 0.3);
        add(B(0.3, 0.05, 0.26), M.RUST, -0.2, 1.45, -0.45, -0.4, -0.3, 0.2);
        add(B(0.28, 0.24, 0.05), M.RUST, -0.95, 0.5, -0.62, 0, 0.6, 0);
        add(C(0.3, 0.33, 0.1, 14), kd, -0.25, 1.57, 0);
        add(T(0.31, 0.035, 4, 16), metal, -0.25, 1.62, 0, HALF, 0, 0);
        add(C(0.03, 0.03, 0.16, 5), metal, -0.25, 1.7, 0);
        add(T(0.13, 0.022, 4, 12), steel, -0.25, 1.78, 0, HALF, 0, 0);
        add(B(0.24, 0.02, 0.03), steel, -0.25, 1.78, 0, 0, 0.6, 0);
        add(C(0.08, 0.08, 0.55, 8), metal, -0.75, 1.3, 0.55, 0.3, 0, 0.35);
        add(C(0.11, 0.08, 0.08, 8), kd, -0.86, 1.55, 0.63, 0.3, 0, 0.35);
        for (var ke = -1; ke <= 1; ke += 2) {
          var ez = ke * 0.4, tl = 0.3;
          add(C(0.2, 0.25, 0.3, 14), steel, 0.74, 1.12, ez, 0, -ke * 0.18, -HALF - tl);
          add(T(0.2, 0.03, 4, 14), metal, 0.74 + Math.cos(tl) * 0.15, 1.12 - Math.sin(tl) * 0.15, ez, 0, HALF - ke * 0.18, tl);
          add(C(0.17, 0.17, 0.04, 14), trim, 0.74 + Math.cos(tl) * 0.16, 1.12 - Math.sin(tl) * 0.16, ez, 0, -ke * 0.18, -HALF - tl, 1, 1, 1, g);
          add(B(0.32, 0.03, 0.4), kd, 0.7, 1.32, ez, 0, 0, -0.25);
        }
        add(B(0.34, 0.4, 0.56), kd, 1.12, 0.3, 0);
        add(K(0.22, 0.62, 6), steel, 1.42, 0.36, 0, 0, 0, -HALF - 0.28);
        add(K(0.18, 0.5, 6), M.shade(steel, 0.8), 1.38, 0.13, 0, 0, 0, -HALF + 0.3);
        add(B(0.2, 0.12, 0.3), dark, 1.35, 0.24, 0);
        for (ki = 0; ki < 8; ki++) {
          var kb = (ki + 0.5) * Math.PI / 4;
          add(T(0.2, 0.06, 4, 12), metal, Math.cos(kb) * 1.2, 0.22, Math.sin(kb) * 1.2, 0, HALF - kb, 0);
          add(C(0.17, 0.2, 0.12, 10), kl, Math.cos(kb) * 1.16, 0.22, Math.sin(kb) * 1.16, 0, -kb, -HALF);
        }
      } else if (bd.id === 'stormer') {
        var sseg = function (rb, rt, n, hex, x0, y0, z0, x1, y1, z1) {
          var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.sqrt(dx * dx + dy * dy + dz * dz);
          var qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L));
          var ee = new THREE.Euler().setFromQuaternion(qq);
          add(C(rt, rb, L, n), hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, ee.x, ee.y, ee.z);
        };
        var conc = '#7d7a72', ins = '#e8e6df', cop = '#b8733a', warn = '#e8c22a';
        for (var sl = 0; sl < 4; sl++) {
          var la2 = HALF / 2 + sl * HALF, lx = Math.cos(la2) * 0.85, lz = Math.sin(la2) * 0.85;
          sseg(0.12, 0.09, 6, dark, lx * 1.05, 0, lz * 1.05, lx * 0.8, 0.3, lz * 0.8);
        }
        add(B(1.9, 0.2, 1.9), conc, 0, 0.35, 0);
        add(B(1.94, 0.04, 1.94), M.shade(conc, 0.8), 0, 0.26, 0);
        add(B(1.0, 0.9, 0.8), body, 0, 0.9, 0);
        for (var fz = -1; fz <= 1; fz += 2) {
          for (var fi = 0; fi < 6; fi++) add(B(0.05, 0.72, 0.2), metal, -0.4 + fi * 0.16, 0.88, fz * 0.5);
        }
        add(B(1.08, 0.07, 0.88), metal, 0, 1.38, 0);
        add(B(0.03, 0.26, 0.36), warn, 0.51, 0.98, 0);
        add(B(0.035, 0.14, 0.05), '#16161a', 0.515, 1.0, 0.02, 0.5, 0, 0);
        add(B(0.03, 0.18, 0.2), warn, -0.51, 0.98, 0.15);
        for (var si = 0; si < 3; si++) {
          var ix = 0.3, iz = -0.3 + si * 0.3;
          add(C(0.025, 0.025, 0.62, 5), cop, ix, 1.72, iz);
          for (var sd = 0; sd < 5; sd++) add(C(0.1, 0.1, 0.04, 10), ins, ix, 1.5 + sd * 0.1, iz);
          add(S(0.06, 6, 4), metal, ix, 2.05, iz);
        }
        add(C(0.13, 0.17, 1.1, 10), cop, -0.2, 1.75, 0);
        for (var sc = 0; sc < 7; sc++) add(T(0.17 - sc * 0.005, 0.03, 4, 12), '#7a4a26', -0.2, 1.3 + sc * 0.14, 0, HALF, 0, 0);
        add(T(0.48, 0.13, 6, 18), '#9aa0a8', -0.2, 2.38, 0, HALF, 0, 0);
        add(C(0.05, 0.05, 0.12, 6), metal, -0.2, 2.32, 0);
      } else if (bd.id === 'hermit') {
        var hd2 = M.shade(body, 0.7), hl2 = M.shade(body, 1.25);
        var seg = function (rb, rt, n, hex, x0, y0, z0, x1, y1, z1) {
          var dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.sqrt(dx * dx + dy * dy + dz * dz);
          var qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / L, dy / L, dz / L));
          var ee = new THREE.Euler().setFromQuaternion(qq);
          add(C(rt, rb, L, n), hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, ee.x, ee.y, ee.z);
        };
        add(B(1.0, 0.34, 1.1), body, 0.35, 0.5, 0);
        add(B(0.92, 0.08, 1.0), hl2, 0.38, 0.7, 0);
        add(B(0.18, 0.2, 0.7), hd2, 0.88, 0.45, 0);
        add(C(0.42, 0.5, 0.7, 10), M.shade(body, 0.85), -0.45, 0.62, 0, 0, 0, HALF);
        for (var hr = 0; hr < 4; hr++) add(S(0.035, 4, 3), metal, 0.05 + hr * 0.22, 0.75, (hr % 2 ? 1 : -1) * 0.36);
        for (var hs = -1; hs <= 1; hs += 2) {
          for (var hl = 0; hl < 3; hl++) {
            var x0 = 0.55 - hl * 0.32, kx = x0 + 0.05 - hl * 0.12, fx = x0 - 0.05 - hl * 0.2;
            seg(0.07, 0.06, 6, hd2, x0, 0.45, hs * 0.5, kx, 0.85, hs * 1.0);
            seg(0.06, 0.03, 6, hd2, kx, 0.85, hs * 1.0, fx, 0.02, hs * 1.35);
          }
        }
        var claw = function (k, z) {
          var cz = z * (0.45 + 0.35 * k);
          seg(0.09 * k, 0.08 * k, 6, body, 0.75, 0.5, z * 0.45, 1.15, 0.58, cz);
          add(B(0.62 * k, 0.36 * k, 0.42 * k), body, 1.15 + 0.3 * k, 0.58, cz);
          add(B(0.5 * k, 0.06, 0.38 * k), hl2, 1.15 + 0.3 * k, 0.58 + 0.19 * k, cz);
          add(K(0.12 * k, 0.55 * k, 4), hd2, 1.15 + 0.85 * k, 0.66, cz, 0, 0, -HALF - 0.12);
          add(K(0.1 * k, 0.45 * k, 4), hd2, 1.15 + 0.8 * k, 0.46, cz, 0, 0, -HALF + 0.2);
        };
        claw(1.25, -1); claw(0.7, 1);
        for (var he = -1; he <= 1; he += 2) {
          add(C(0.025, 0.03, 0.42, 5), dark, 0.78, 0.92, he * 0.14);
          add(S(0.075, 6, 4), trim, 0.78, 1.15, he * 0.14, 0, 0, 0, 1, 1, 1, g);
          add(B(0.7, 0.02, 0.02), dark, 1.2, 0.95, he * 0.2, 0, he * 0.4, 0.4);
        }
      } else {
        add(B(1.6, 1.2, 1.6), body, 0, 1.0, 0);
        add(B(0.1, 0.2, 0.8), trim, 0.82, 1.2, 0, 0, 0, 0, 1, 1, 1, g);
      }
    });

    var back = { crusher: 1.62, driller: 1.22, weaver: 1.95, frostmaw: 1.62, hive: 1.4, warden: 1.5,
      sapper: 1.1, lancer: 1.3, titan: 2.3, phantom: 1.62, queen: 2.0 }[bd.id] || 1.6;
    var menace = this.build(function (add) {
      for (var i = 0; i < 5; i++) {
        var x = -0.95 + i * 0.32;
        var h = 0.3 + (2 - Math.abs(i - 2)) * 0.12;
        add(K(0.09, h, 4), '#2a2420', x, back + h / 2 - 0.05, 0, 0, 0, 0.35);
      }
      add(S(0.09, 5, 4), '#ff3b2e', 0.78, back - 0.28, 0.24, 0, 0, 0, 1, 1, 1, 'glow');
      add(S(0.09, 5, 4), '#ff3b2e', 0.78, back - 0.28, -0.24, 0, 0, 0, 1, 1, 1, 'glow');
    });
    if (bd.id !== 'phantom' && bd.id !== 'hive' && bd.id !== 'queen' && bd.id !== 'crane' && bd.id !== 'beacon' && bd.id !== 'hermit' && !bd.water) {
      main = { geo: THREE.mergeGeometries([main.geo, menace.geo]), glow: main.glow ? THREE.mergeGeometries([main.glow, menace.glow]) : menace.glow };
    }

    if (bd.id === 'driller') {
      spin = this.build(function (add) {
        add(K(0.45, 1.2, 6), steel, 0, 0, 0, 0, 0, -HALF);
        add(T(0.36, 0.05, 3, 6), metal, -0.2, 0, 0, 0, HALF, 0);
        add(T(0.22, 0.05, 3, 6), metal, 0.15, 0, 0, 0, HALF, 0);
      });
      spin.at = [1.3, 0.85, 0];
      spin.axis = 'x';
    } else if (bd.id === 'warden') {
      spin = this.build(function (add) {
        add(S(0.55, 8, 6), metal, 0, 0, 0);
        add(C(0.16, 0.22, 0.9, 8), dark, 0.55, 0, 0, 0, 0, -HALF);
        add(S(0.16, 6, 4), trim, 1.02, 0, 0, 0, 0, 0, 1, 1, 1, 'glow');
      });
      spin.at = [0, 1.75, 0];
      spin.axis = 'beam';
    } else if (bd.id === 'hive' || bd.id === 'crusher') {
      spin = this.build(function (add) {
        add(T(1.15, 0.05, 3, 18), trim, 0, 0, 0, HALF, 0, 0, 1, 1, 1, 'glow');
      });
      spin.at = [0, 0.4, 0];
      spin.axis = 'y';
    } else if (bd.id === 'queen') {
      spin = this.build(function (add) {
        add(T(1.55, 0.05, 3, 20), trim, 0, 0, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        for (var i = 0; i < 6; i++) {
          var a = i / 6 * Math.PI * 2;
          add(B(0.22, 0.16, 0.3), metal, Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55, 0.4, a, 0.3);
        }
      });
      spin.at = [0, 1.1, 0];
      spin.axis = 'y';
    } else if (bd.id === 'crane') {
      spin = this.build(function (add) {
        add(C(0.42, 0.42, 0.16, 10), metal, 0, 0.08, 0);
        add(B(0.55, 0.45, 0.5), body, 0.3, 0.42, 0.45);
        add(B(0.04, 0.2, 0.4), trim, 0.58, 0.48, 0.45, 0, 0, 0, 1, 1, 1, 'glow');
        add(B(0.8, 0.4, 0.5), '#6a6a64', -0.45, 0.36, 0);
        add(B(5.6, 0.2, 0.3), body, 3.0, 0.38, 0);
        add(B(5.4, 0.04, 0.1), trim, 3.0, 0.5, 0);
        for (var jz = -1; jz <= 1; jz += 2) {
          add(B(5.6, 0.05, 0.05), dark, 3.0, 0.24, jz * 0.13);
          for (var jd = 0; jd < 8; jd++) add(B(0.5, 0.04, 0.04), dark, 0.55 + jd * 0.68, 0.31, jz * 0.16, 0, 0, jd % 2 ? 0.6 : -0.6);
        }
        add(S(0.08, 5, 4), trim, 5.82, 0.44, 0, 0, 0, 0, 1, 1, 1, 'glow');
        add(B(1.8, 0.18, 0.3), body, -1.0, 0.38, 0);
        add(B(0.5, 0.5, 0.55), '#6a6a64', -1.6, 0.25, 0);
        add(B(0.52, 0.06, 0.57), trim, -1.6, 0.4, 0);
        add(K(0.16, 1.2, 4), dark, 0, 1.08, 0);
        add(B(5.71, 0.035, 0.035), dark, 2.8, 1.04, 0, 0, 0, -0.197);
        add(B(2.16, 0.035, 0.035), dark, -0.925, 1.04, 0, 0, 0, 0.545);
      });
      spin.at = [0, 3.3, 0];
      spin.axis = 'beam';
    } else if (bd.id === 'beacon') {
      spin = this.build(function (add) {
        add(B(0.36, 0.3, 0.3), metal, 0, 0, 0);
        add(C(0.2, 0.2, 0.06, 10), trim, 0.2, 0, 0, 0, 0, HALF, 1, 1, 1, 'glow');
        add(C(0.16, 0.16, 0.06, 10), trim, -0.2, 0, 0, 0, 0, HALF, 1, 1, 1, 'glow');
        add(S(0.12, 6, 4), '#ffffff', 0, 0.2, 0, 0, 0, 0, 1, 1, 1, 'glow');
      });
      spin.at = [0, 3.32, 0];
      spin.axis = 'beam';
    } else if (bd.id === 'leviathan') {
      spin = this.build(function (add) {
        add(C(0.08, 0.08, 0.14, 8), metal, 0, 0, 0, 0, 0, HALF);
        for (var pb = 0; pb < 4; pb++) add(B(0.04, 0.36, 0.1), metal, 0, 0.18, 0, pb * HALF, 0, 0);
      });
      spin.at = [-1.86, 0.46, 0];
      spin.axis = 'x';
    }
    var thumb = null;
    if (bd.id === 'murena') {
      var seg = this.murSeg(body, trim, true);
      thumb = this.build(function (add) {
        for (var i = 0; i < 12; i++) {
          var a = Math.PI + 0.4 + i * 0.5, rr = 1.0 + i * 0.09, s = 0.62 - 0.36 * i / 12;
          var x = Math.cos(a) * rr, z = Math.sin(a) * rr, yaw = -(a + Math.PI / 2);
          seg(add, x, s * 0.75, z, yaw, s);
        }
      });
    }
    if (bd.id === 'hermit') {
      thumb = this.build(function (add) {
        M.shellParts(function (g, c, x, y, z, rx, ry, rz, sx, sy, sz, lit) { add(g, c, x + M.SHELL_AT.barrel[0], y + M.SHELL_AT.barrel[1], z, rx, ry, rz, sx, sy, sz, lit); }, 'barrel', 1);
      });
    }
    if (bd.id === 'squall') {
      thumb = this.build(function (add) {
        for (var f = -1; f <= 1; f += 2) M.sqFanParts(add, M.SQ_FAN[0], M.SQ_FAN[1], f * M.SQ_FAN[2], 0.3);
      });
    }
    if (bd.id === 'stormer') {
      thumb = this.build(function (add) {
        add(T(0.48, 0.035, 4, 24), trim, -0.2, 2.52, 0, HALF, 0, 0, 1, 1, 1, 'glow');
        add(S(0.09, 6, 4), trim, -0.2, 2.42, 0, 0, 0, 0, 1, 1, 1, 'glow');
      });
    }
    if (bd.id === 'kraken') {
      var kseg = this.krSegParts(body, trim);
      thumb = this.build(function (add) {
        for (var ti = 0; ti < 8; ti++) {
          var ta = (ti + 0.5) * Math.PI / 4, px = Math.cos(ta) * 1.15, pz = Math.sin(ta) * 1.15, pa = ta;
          for (var tj = 0; tj < 9; tj++) {
            var tw = 0.2 * (1 - tj / 11), tl = 0.3;
            var nx = px + Math.cos(pa) * tl, nz = pz + Math.sin(pa) * tl;
            kseg(add, px, 0.15 + tw * 0.5, pz, nx, 0.15 + tw * 0.5, nz, tw);
            px = nx; pz = nz; pa += (ti % 2 ? 0.32 : -0.32) * (0.6 + tj * 0.08);
          }
        }
      });
    }
    var fit = { crane: 3.9, beacon: 2.6, flagship: 1.3, leviathan: 1.5, murena: 2.2, hermit: 1.7, stormer: 2.4, kraken: 3.6 }[bd.id];
    return { main: main, spin: spin, fit: fit, thumb: thumb };
  },

  stormMat: function () {
    var M = this, C = M.C, B = M.B;
    return this.build(function (add) {
      add(C(1, 1, 0.06, 28), '#16161a', 0, 0.03, 0);
      add(C(0.84, 0.84, 0.07, 28), '#ffd23a', 0, 0.035, 0);
      for (var j = -3; j <= 3; j++) {
        var hw = Math.sqrt(Math.max(0, 0.84 * 0.84 - j * 0.2 * j * 0.2));
        add(B(0.07, 0.02, hw * 2), '#16161a', j * 0.2, 0.075, 0);
      }
    });
  },

  SQ_FAN: [-0.86, 1.25, 0.62],
  sqFanParts: function (add, x, y, z, a0) {
    var B = this.B, S = this.S;
    for (var bl = 0; bl < 3; bl++) add(B(0.05, 1.08, 0.16), '#2a2826', x, y, z, bl * Math.PI / 1.5 + a0, 0, 0.12);
    add(S(0.09, 6, 4), '#d8d2c0', x + 0.03, y, z);
  },
  sqFan: function () {
    var M = this;
    return this.build(function (add) { M.sqFanParts(add, 0, 0, 0, 0); });
  },

  SHELL_AT: { barrel: [-0.55, 0.78], bell: [-0.5, 0.74], mine: [-0.5, 0.82] },
  shellParts: function (raw, kind, s, ox, oy, oz) {
    var M = this, B = M.B, C = M.C, K = M.K, S = M.S, T = M.T, HALF = Math.PI / 2, i;
    ox = ox || 0; oy = oy || 0; oz = oz || 0;
    var add = function (g, c, x, y, z, rx, ry, rz, sx, sy, sz, lit) {
      sx = sx || 1;
      raw(g, c, ox + (x || 0) * s, oy + (y || 0) * s, oz + (z || 0) * s, rx, ry, rz,
        sx * s, (sy === undefined ? sx : sy) * s, (sz === undefined ? sx : sz) * s, lit);
    };
    if (kind === 'barrel') {
      var sh = '#3f6f8c';
      add(C(0.56, 0.56, 1.3, 12), sh, 0, 0, 0, 0, 0, HALF);
      for (i = 0; i < 3; i++) add(T(0.57, 0.035, 4, 16), M.DARK, -0.55 + i * 0.55, 0, 0, 0, HALF, 0);
      add(B(0.3, 0.2, 0.05), M.RUST, 0.15, 0.27, 0.45, 0.4, 0, 0);
      add(B(0.25, 0.15, 0.05), M.RUST, -0.35, -0.23, -0.5, -0.5, 0, 0);
      add(B(0.22, 0.05, 0.18), M.RUST, -0.1, 0.55, -0.1, 0, 0.3, 0);
      add(C(0.5, 0.5, 0.04, 12), M.shade(sh, 0.6), -0.66, 0, 0, 0, 0, HALF);
      add(C(0.08, 0.08, 0.06, 6), M.METAL, -0.68, 0.25, 0.1, 0, 0, HALF);
    } else if (kind === 'bell') {
      var br = '#b08a3a', bd2 = M.shade(br, 0.6);
      add(C(0.5, 0.62, 0.8, 12), br, 0, 0, 0);
      add(S(0.5, 12, 6), br, 0, 0.4, 0, 0, 0, 0, 1, 0.7, 1);
      add(T(0.62, 0.05, 4, 16), bd2, 0, -0.38, 0, HALF, 0, 0);
      add(T(0.53, 0.035, 4, 16), bd2, 0, 0.22, 0, HALF, 0, 0);
      for (i = 0; i < 3; i++) {
        var a = i * 2.1 + 0.4;
        add(C(0.13, 0.13, 0.06, 10), bd2, Math.cos(a) * 0.55, 0.02, Math.sin(a) * 0.55, HALF, 0, a + HALF);
        add(C(0.1, 0.1, 0.07, 10), '#bfe6ee', Math.cos(a) * 0.56, 0.02, Math.sin(a) * 0.56, HALF, 0, a + HALF);
      }
      add(T(0.12, 0.035, 4, 8), bd2, 0, 0.78, 0);
    } else {
      add(S(0.45, 10, 8), '#2b2f33', 0, 0, 0);
      add(T(0.46, 0.03, 4, 16), '#40454a', 0, 0, 0, HALF, 0, 0);
      for (i = 0; i < 8; i++) {
        var sa = i / 8 * Math.PI * 2, tl = i % 2 ? 0.35 : -0.3;
        add(K(0.07, 0.3, 5), M.METAL, Math.cos(sa) * Math.cos(tl) * 0.58, Math.sin(tl) * 0.58, Math.sin(sa) * Math.cos(tl) * 0.58, 0, -sa, -HALF + tl);
      }
      add(K(0.07, 0.3, 5), M.METAL, 0, 0.55, 0);
      add(S(0.06, 5, 4), '#ff6a3a', 0.25, 0.32, 0.18, 0, 0, 0, 1, 1, 1, 'glow');
    }
  },
  shell: function (kind) {
    var M = this;
    return this.build(function (add) { M.shellParts(add, kind, 1); });
  },

  krSeg: function (body, trim) {
    var put = this.krSegParts(body, trim);
    return this.build(function (add) { put(add, -0.5, 0, 0, 0.5, 0, 0, 1); });
  },
  krSegParts: function (body, trim) {
    var M = this, B = M.B, C = M.C, S = M.S, HALF = Math.PI / 2, kl = M.shade(body, 1.3);
    return function (add, x0, y0, z0, x1, y1, z1, w) {
      var dx = x1 - x0, dz = z1 - z0, L = Math.sqrt(dx * dx + dz * dz) || 1, yaw = -Math.atan2(dz, dx);
      var c = Math.cos(-yaw), s = Math.sin(-yaw), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2;
      var at = function (geo, col, lx, ly, lz, rz, sx, sy, sz, lit) {
        add(geo, col, mx + lx * L * c - lz * w * s, my + ly * w, mz + lx * L * s + lz * w * c, 0, yaw, rz || 0, sx, sy, sz, lit);
      };
      at(C(1, 1, 1, 8), body, 0, 0, 0, HALF, w, L * 1.04, w);
      at(C(1.1, 1.1, 0.16, 8), M.METAL, 0.42, 0, 0, HALF, w, L, w);
      at(B(0.8, 0.22, 0.9), kl, 0, 0.84, 0, 0, L, w, w);
      at(S(0.24, 5, 4), trim, 0, 0.42, 0.86, 0, w, w, w, 'glow');
      at(S(0.24, 5, 4), trim, 0, 0.42, -0.86, 0, w, w, w, 'glow');
    };
  },

  murSeg: function (body, trim, part) {
    var M = this, B = M.B, C = M.C, K = M.K, S = M.S, HALF = Math.PI / 2, metal = M.METAL, dark = M.DARK;
    var put = function (add, x0, y0, z0, yaw, k) {
      var c = Math.cos(yaw), s = Math.sin(yaw);
      var at = function (geo, col, lx, ly, lz, rz, lit) {
        add(geo, col, x0 + (lx * c + lz * s) * k, y0 + ly * k, z0 + (-lx * s + lz * c) * k, 0, yaw, rz || 0, k, k, k, lit);
      };
      at(C(1, 1, 1.5, 8), body, 0, 0, 0, HALF);
      at(C(1.08, 1.08, 0.2, 8), metal, 0.5, 0, 0, HALF);
      at(C(1.08, 1.08, 0.2, 8), metal, -0.5, 0, 0, HALF);
      at(B(1.3, 0.16, 1.2), M.shade(body, 1.35), 0, 0.92, 0);
      at(K(0.22, 0.8, 4), dark, -0.1, 1.3, 0, 0.5);
      at(S(0.16, 5, 4), trim, 0, 0.35, 0.95, 0, 'glow');
      at(S(0.16, 5, 4), trim, 0, 0.35, -0.95, 0, 'glow');
    };
    if (part) return put;
    return this.build(function (add) { put(add, 0, 0, 0, 0, 1); });
  },

  crate: function () {
    var B = this.B;
    var box = function (add, y, s, ry, col) {
      add(B(2 * s, 1.7 * s, 2 * s), col, 0, y + 0.85 * s, 0, 0, ry);
      for (var i = -1; i <= 1; i += 2) {
        add(B(0.1 * s, 1.72 * s, 2.04 * s), '#4a3220', Math.cos(ry) * i * 0.5 * s, y + 0.85 * s, -Math.sin(ry) * i * 0.5 * s, 0, ry);
      }
      add(B(2.08 * s, 0.2 * s, 2.08 * s), '#c9a24a', 0, y + 0.45 * s, 0, 0, ry);
      add(B(2.08 * s, 0.2 * s, 2.08 * s), '#c9a24a', 0, y + 1.3 * s, 0, 0, ry);
    };
    return this.build(function (add) {
      box(add, 0, 1, 0, '#6b4a2a');
      box(add, 1.7, 0.85, 0.35, '#7a5530');
      add(B(0.9, 0.7, 0.7), '#5d5752', 0.1, 3.5, 0.1, 0, 0.9);
      add(B(0.5, 0.06, 0.5), '#ffd27d', 0.1, 3.86, 0.1, 0, 0.9, 0, 1, 1, 1, 'glow');
    });
  },

  crateSea: function () {
    var M = this, B = M.B, C = M.C, T = M.T, HALF = Math.PI / 2;
    return this.build(function (add) {
      add(T(1.5, 0.32, 6, 14), '#e8672e', 0, 0.28, 0, HALF);
      for (var i = 0; i < 4; i++) {
        var a = i * HALF + 0.4;
        add(B(0.52, 0.7, 0.74), '#f2ead8', Math.cos(a) * 1.5, 0.28, Math.sin(a) * 1.5, 0, -a, 0);
      }
      add(C(1.3, 1.3, 0.14, 10), '#8a6a45', 0, 0.48, 0);
      add(B(1.8, 1.5, 1.8), '#6b4a2a', 0, 1.3, 0, 0, 0.3);
      add(B(1.87, 0.18, 1.87), '#c9a24a', 0, 0.9, 0, 0, 0.3);
      add(B(1.87, 0.18, 1.87), '#c9a24a', 0, 1.7, 0, 0, 0.3);
      add(B(0.8, 0.6, 0.6), '#5d5752', 0.1, 2.35, 0.1, 0, 1.1);
      add(B(0.07, 1.7, 0.07), '#3a3632', -0.6, 2.9, -0.6);
      add(B(0.55, 0.36, 0.05), '#ffd27d', -0.32, 3.55, -0.6, 0, 0, 0, 1, 1, 1, 'glow');
    });
  },

  seaMine: function () {
    var M = this, C = M.C, S = M.S, T = M.T, HALF = Math.PI / 2;
    return this.build(function (add) {
      add(S(0.74, 9, 6), '#2a2c30', 0, 0.5, 0);
      add(T(0.75, 0.08, 4, 12), '#b3301c', 0, 0.5, 0, HALF);
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * Math.PI * 2;
        add(C(0.06, 0.1, 0.36, 5), '#6a6f76', Math.cos(a) * 0.72, 0.86, Math.sin(a) * 0.72, Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
      }
      add(C(0.07, 0.11, 0.34, 5), '#6a6f76', 0, 1.36, 0);
      add(C(0.1, 0.1, 0.1, 6), '#ffb347', 0, 1.56, 0, 0, 0, 0, 1, 1, 1, 'glow');
    });
  },

  pmine: function () {
    var M = this, C = M.C, S = M.S, T = M.T, HALF = Math.PI / 2;
    return this.build(function (add) {
      add(S(0.8, 9, 6), '#30353b', 0, 0.45, 0);
      add(T(0.8, 0.1, 4, 12), '#e8b84a', 0, 0.45, 0, HALF);
      for (var i = 0; i < 5; i++) {
        var a = i / 5 * Math.PI * 2 + 0.3;
        add(C(0.06, 0.11, 0.4, 5), '#c9ccd0', Math.cos(a) * 0.74, 0.82, Math.sin(a) * 0.74, Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
      }
      add(C(0.22, 0.34, 0.2, 8), '#4a4f55', 0, 1.2, 0);
    });
  },

  chest: function () {
    var M = this, B = M.B, C = M.C, HALF = Math.PI / 2;
    return this.build(function (add) {
      add(B(2.4, 1.2, 1.6), '#6b4226', 0, 0.6, 0);
      add(C(0.8, 0.8, 2.4, 10), '#7a4d2c', 0, 1.2, 0, 0, 0, HALF);
      for (var i = -1; i <= 1; i += 2) {
        add(B(0.22, 1.26, 1.66), '#e8b84a', i * 0.8, 0.6, 0);
        add(C(0.84, 0.84, 0.22, 10), '#e8b84a', i * 0.8, 1.2, 0, 0, 0, HALF);
      }
      add(B(2.46, 0.12, 1.66), '#4a2c18', 0, 1.2, 0);
      add(B(0.34, 0.44, 0.1), '#ffd27d', 0, 1.0, 0.84, 0, 0, 0, 1, 1, 1, 'glow');
      add(B(1.2, 0.08, 0.08), '#ffd27d', 0, 1.26, 0.84, 0, 0, 0, 1, 1, 1, 'glow');
    });
  },

  seaChest: function () {
    var M = this, B = M.B, S = M.S, K = M.K;
    return this.build(function (add) {
      add(B(2.3, 1.2, 1.5), '#3e5a5a', 0, 0.6, 0);
      add(B(2.42, 0.34, 1.62), '#2f4646', 0, 1.34, 0);
      for (var i = -1; i <= 1; i += 2) {
        add(B(0.16, 1.56, 1.6), '#6a6f76', i * 0.72, 0.8, 0);
        add(B(0.14, 0.16, 1.66), '#8a8f96', i * 0.72, 1.56, 0);
      }
      add(B(2.46, 0.14, 0.14), '#6a6f76', 0, 0.36, 0.78);
      var sh = [[-0.95, 0.3, 0.76, '#e8d9c4'], [0.3, 1.0, 0.76, '#f0b8a8'], [-0.3, 0.45, -0.76, '#e8d9c4'], [0.95, 0.9, -0.76, '#f0b8a8'],
        [-0.4, 1.52, 0.4, '#e8d9c4'], [0.4, 1.52, -0.3, '#f0b8a8']];
      for (i = 0; i < sh.length; i++) add(S(0.2, 7, 5), sh[i][3], sh[i][0], sh[i][1], sh[i][2], 0, 0, 0, 1, 0.55, 1);
      add(K(0.12, 0.34, 6), '#d8c8a8', 1.05, 1.58, 0.5, 0, 0, -0.8);
      add(B(0.36, 0.44, 0.1), '#7dffd0', 0, 0.95, 0.8, 0, 0, 0, 1, 1, 1, 'glow');
      add(B(1.2, 0.08, 0.08), '#7dffd0', 0, 1.2, 0.82, 0, 0, 0, 1, 1, 1, 'glow');
    });
  },

  raft: function () {
    var M = this, C = M.C, T = M.T, B = M.B, HALF = Math.PI / 2;
    return this.build(function (add) {
      add(C(1.3, 1.18, 0.34, 8), '#2c2a2a', 0, 0.12, 0);
      add(C(1.22, 1.22, 0.06, 8), '#4d4844', 0, 0.3, 0);
      add(T(1.3, 0.11, 5, 8), '#1c1a19', 0, 0.22, 0, HALF);
      add(C(0.62, 0.62, 0.34, 3), '#2c2a2a', 1.42, 0.12, 0, 0, HALF, 0);
      for (var i = 0; i < 4; i++) {
        var a = i * HALF + HALF / 2;
        add(B(0.3, 0.3, 0.3), '#6a5a4a', Math.cos(a) * 1.0, 0.42, Math.sin(a) * 1.0);
      }
    });
  },

  isle: function (set) {
    var M = this, C = M.C, x0 = set[0].x, y0 = set[0].y;
    return this.build(function (add) {
      var layer = function (pad, y, col, min, k) {
        for (var i = 0; i < set.length; i++) {
          var q = set[i], rr = q.r * (k || 1) + pad;
          if (q.r < (min || 0) || rr < 8) continue;
          add(C(rr, rr, 0.02, 30), col, q.x - x0, y, q.y - y0, 0, i * 0.37);
        }
      };
      layer(52, 0.05, '#3f9fb2');
      layer(30, 0.09, '#5cc0c2');
      layer(19, 0.13, '#eafaff');
      layer(15, 0.17, '#cdb37c');
      layer(-4, 0.25, '#ecdcae');
      layer(-34, 0.3, '#f3e6bd', 0, 1);
      layer(0, 0.34, '#8dbf5c', 105, 0.5);
      layer(0, 0.37, '#74a84c', 150, 0.3);
    });
  },

  postKinds: { hut: 1, pier: 1, bwall: 1, jwall: 1, tower: 1, mast: 1, bunker: 1, blocks: 1, hulk: 1 },
  post: function (w, add, r, occ) {
    var M = this, B = M.fastBox, HP = Math.PI / 2, i, j, su, sv;
    var C = function (rt, rb, h, n) { return M.tpl('C' + rt + ',' + rb + ',' + h + ',' + n, function () { return M.C(rt, rb, h, n); }); };
    var TD = M.tpl('dod', function () { return new THREE.DodecahedronGeometry(1); });
    var TRI = M.tpl('C1,1,1,3', function () { return M.C(1, 1, 1, 3); });
    var TIRE = M.tpl('Tt', function () { return M.T(3.2, 1.3, 5, 10); });
    var pick = function (a) { return a[Math.floor(r() * a.length)]; };
    var ax = w.w >= w.h, L = ax ? w.w : w.h, D = ax ? w.h : w.w;
    var dr = w.door || [0, 1], du = ax ? dr[0] : dr[1], dv = ax ? dr[1] : dr[0];
    var bx = function (su, sy, sv, col, u, y, v, t, yaw, p) {
      if (ax) add(B(su, sy, sv), col, u, y, v, t || 0, yaw || 0, -(p || 0));
      else add(B(sv, sy, su), col, v, y, u, p || 0, yaw || 0, -(t || 0));
    };
    var at = function (geo, col, u, y, v, sx, sy, sz, rx, ry, rz) {
      add(geo, col, ax ? u : v, y, ax ? v : u, rx || 0, ry || 0, rz || 0, sx, sy, sz);
    };
    var lie = function (geo, col, u, y, v, k) {
      var alongX = ax ? !k : !!k;
      add(geo, col, ax ? u : v, y, ax ? v : u, alongX ? 0 : HP, 0, alongX ? HP : 0);
    };
    var gable = function (col, u, y, v, wd, ht, th) {
      add(TRI, col, ax ? u : v, y + ht / 3, ax ? v : u, -HP, 0, ax ? HP : 0, wd / 1.732, th, ht / 1.5);
    };
    var woods = ['#8a6a45', '#6b4f33', '#a07c52', '#7a5c3a'], greys = ['#8a8274', '#77705f', '#9a917c'];
    var irons = ['#5d5752', '#7a3b2a', '#6e6a64', '#8a6a2f', '#4a3e34'], tarps = ['#2f5f7a', '#4d6a4a', '#7a6a3a', '#5a3f4a'];
    var slabs = ['#9a978f', '#8a877f', '#a8a49a', '#7f7c74'], sheets = ['#8a4a2a', '#6e6a64', '#5d5752', '#7a3b2a', '#8a6a2f'];

    if (w.kind === 'hut') {
      var fl = 9 + r() * 4, pc = 13, n = dv || du;
      var bl = L - 8 - (du ? pc : 0), bd = D - 8 - (dv ? pc : 0), bu = -du * pc / 2, bv = -dv * pc / 2;
      var hb = 19 + r() * 6, y0 = fl + 2.4, wt = y0 + hb, grey = r() < 0.45, wc = grey ? pick(greys) : pick(woods);
      var nu = Math.max(2, Math.round(L / 24));
      for (i = 0; i <= nu; i++) {
        su = -L / 2 + 4 + (L - 8) * i / nu;
        for (j = -1; j <= 1; j += 2) at(C(1.5, 2, fl + 5, 5), '#4a3a2c', su, (fl - 5) / 2, j * (D / 2 - 4));
        if (i < nu && r() < 0.6) bx((L - 8) / nu * 1.08, 1.2, 1.2, '#5a4636', su + (L - 8) / nu / 2, fl * 0.45, (r() < 0.5 ? -1 : 1) * (D / 2 - 4), 0, 0, (r() < 0.5 ? 1 : -1) * 0.36);
      }
      for (su = -L / 2 + 2.6; su < L / 2 - 1; su += 4.6) bx(4.3, 2.4, D - 4, pick(woods), su, fl + 1.2, (r() - 0.5) * 0.8);
      bx(bl, hb, bd, wc, bu, y0 + hb / 2, bv);
      var bc = grey ? greys : woods;
      for (su = bu - bl / 2 + 2; su < bu + bl / 2 - 1; su += 4.5) {
        for (j = -1; j <= 1; j += 2) if (r() < 0.75) bx(2.4, hb * (0.9 + r() * 0.1), 0.8, pick(bc), su, y0 + hb * 0.47, bv + j * (bd / 2 + 0.3));
      }
      for (sv = bv - bd / 2 + 2; sv < bv + bd / 2 - 1; sv += 5) {
        for (j = -1; j <= 1; j += 2) if (r() < 0.6) bx(0.8, hb * (0.9 + r() * 0.1), 2.6, pick(bc), bu + j * (bl / 2 + 0.3), y0 + hb * 0.47, sv);
      }
      var np = 2 + Math.floor(r() * 3);
      for (i = 0; i < np; i++) {
        j = r() < 0.5 ? 1 : -1;
        bx(7 + r() * 9, 6 + r() * 8, 0.9, i ? pick(irons) : pick(tarps), bu + (r() - 0.5) * (bl - 14), y0 + 4 + r() * (hb - 11), bv + j * (bd / 2 + 0.9), 0, 0, (r() - 0.5) * 0.2);
      }
      var dOff = (r() - 0.5) * (dv ? bl : bd) * 0.3;
      for (j = -1; j <= 1; j += 2) {
        for (i = -1; i <= 1; i += 2) {
          var wu = bu + i * bl * 0.27;
          if ((dv === j && Math.abs(wu - (bu + dOff)) < 9) || r() < 0.3) continue;
          var wy = y0 + hb * 0.58, wv = bv + j * (bd / 2 + 0.5);
          bx(6, 5.5, 1.1, '#1c1a18', wu, wy, wv);
          bx(8, 1, 1.6, woods[1], wu, wy - 3.2, wv);
          bx(8, 1, 1.6, woods[1], wu, wy + 3.2, wv);
          if (r() < 0.4) bx(9, 1.3, 1.7, pick(woods), wu, wy, wv, 0, 0, (r() < 0.5 ? 1 : -1) * 0.6);
        }
      }
      if (r() < 0.5) bx(1.1, 4.5, 5, '#1c1a18', bu + (du ? -du : 1) * (bl / 2 + 0.5), y0 + hb * 0.62, bv);
      var dbx = function (sa, sy, sb, col, a, y, b, lean) {
        if (dv) bx(sa, sy, sb, col, a, y, b, lean || 0);
        else bx(sb, sy, sa, col, b, y, a, 0, 0, lean || 0);
      };
      var aC = dv ? bu : bv, face = dv ? bv + dv * bd / 2 : bu + du * bl / 2, edge = n * (dv ? D / 2 : L / 2), fLen = dv ? bl : bd;
      var da = aC + dOff;
      dbx(7.5, 13, 1.2, '#241e18', da, y0 + 6.5, face + n * 0.4);
      dbx(6.4, 12.4, 0.8, pick(woods), da + 0.4, y0 + 6.3, face + n * 0.9);
      dbx(9.5, 1.4, 1.8, woods[1], da, y0 + 13.6, face + n * 0.9);
      var rl = edge - n * 2.4;
      if (da - 4 - (aC - fLen / 2 - 3) > 4) dbx(da - 4 - (aC - fLen / 2 - 3), 1.2, 1.2, '#5a4636', (da - 4 + aC - fLen / 2 - 3) / 2, fl + 9.5, rl);
      if (aC + fLen / 2 + 3 - (da + 4) > 4) dbx(aC + fLen / 2 + 3 - (da + 4), 1.2, 1.2, '#5a4636', (aC + fLen / 2 + 3 + da + 4) / 2, fl + 9.5, rl);
      for (su = aC - fLen / 2 - 3; su <= aC + fLen / 2 + 3; su += 9) if (Math.abs(su - da) > 4) dbx(1.4, 8.4, 1.4, '#5a4636', su, fl + 6.6, rl);
      for (j = -1; j <= 1; j += 2) dbx(1.2, fl + 7, 1.2, '#5a4636', da + j * 2.8, (fl + 1) / 2, edge + n * 1.6, -n * 0.3);
      for (i = 0; i < 3; i++) {
        var ry = 2.5 + i * 3;
        dbx(5.6, 0.9, 0.9, '#6b4f33', da, ry, edge + n * (1.6 + ((fl + 1) / 2 - ry) * 0.31));
      }
      var rc = pick(['#6e6a64', '#6e6a64', '#8a4a2a', '#6b5a48', '#5d5752']), ov = 4, top;
      var slope = function (sl, t, yc, vc, w2) {
        bx(w2, 1.6, sl, rc, bu, yc, vc, t);
        var ct = Math.cos(t), st = Math.sin(t), ru = M.shade(rc, 0.8);
        for (var cu = bu - w2 / 2 + 1.5; cu < bu + w2 / 2 - 1; cu += 4.2) bx(1.1, 0.7, sl - 1, ru, cu, yc + 0.9 * ct, vc + 0.9 * st, t);
        var nq = 1 + Math.floor(r() * 2);
        for (var q = 0; q < nq; q++) {
          var s = (r() - 0.5) * sl * 0.5;
          bx(7 + r() * 9, 0.6, 6 + r() * 7, r() < 0.4 ? pick(tarps) : pick(irons), bu + (r() - 0.5) * w2 * 0.6, yc - s * st + 1.4 * ct, vc + s * ct + 1.4 * st, t, (r() - 0.5) * 0.3);
        }
      };
      if (r() < 0.65) {
        var th = 0.4 + r() * 0.14, hw = bd / 2 + ov, sl = hw / Math.cos(th), rh = (bd / 2) * Math.tan(th);
        for (j = -1; j <= 1; j += 2) slope(sl, j * th, wt + rh - (hw / 2) * Math.tan(th), bv + j * hw / 2, bl + 8);
        bx(bl + 9, 1.6, 3, M.shade(rc, 0.7), bu, wt + rh + 0.8, bv);
        for (j = -1; j <= 1; j += 2) gable(wc, bu + j * (bl / 2 - 0.4), wt, bv, bd, rh, 1.4);
        if (r() < 0.35) at(TIRE, '#211e1c', bu + (r() - 0.5) * bl * 0.5, wt + rh + 2, bv, 1, 1, 1, HP);
        top = wt + rh;
      } else {
        var ts = 0.2 + r() * 0.08, sg = r() < 0.5 ? 1 : -1, hw2 = bd / 2 + ov, rise = hw2 * Math.tan(ts);
        slope(hw2 * 2 / Math.cos(ts), sg * ts, wt - 1 + rise, bv, bl + 8);
        bx(bl, rise * 2, 1.2, wc, bu, wt + rise - 1, bv - sg * bd / 2);
        for (j = -1; j <= 1; j += 2) bx(1.2, rise * 1.6, bd * 0.5, wc, bu + j * bl / 2, wt + rise * 0.8 - 1, bv - sg * bd / 4);
        top = wt + rise * 2;
      }
      if (r() < 0.55) {
        var pu = bu + (r() < 0.5 ? 1 : -1) * bl * 0.3;
        at(C(1.3, 1.3, 13, 6), '#3d3f42', pu, top + 2, bv - bd * 0.15);
        bx(4, 0.8, 4, '#2a2826', pu, top + 8.8, bv - bd * 0.15);
      }
      at(C(4, 4, 8, 8), pick(['#7a3b2a', '#2f5560', '#8a6a2f']), bu + (r() - 0.5) * bl * 0.6, 4, dv ? -dv * (D / 2 - 9) : (r() - 0.5) * 8);
      if (window.NewYear) NewYear.hut(add, ax, bu, bv, bl, bd, wt);
      occ.push([-w.w / 2, w.w / 2, top]);
    } else if (w.kind === 'pier') {
      var dk = 6.5, out = du || 1;
      for (su = -L / 2 + 5; su < L / 2; su += 20) for (j = -1; j <= 1; j += 2) at(C(1.4, 1.7, 15, 5), '#4a3a2c', su, 0, j * (D / 2 - 2.5));
      for (j = -1; j <= 1; j += 2) bx(L - 2, 1.8, 1.8, '#5a4636', 0, dk - 1.6, j * (D / 2 - 3.5));
      for (su = -L / 2 + 2.2; su < L / 2 - 1; su += 4.4) {
        if (r() < 0.07) continue;
        bx(3.7, 1.2, D - 1 + (r() - 0.5) * 2.4, pick(woods.concat(greys)), su, dk + (r() - 0.5) * 0.3, (r() - 0.5) * 1.2, (r() - 0.5) * 0.06, (r() - 0.5) * 0.06);
      }
      var eu = out * (L / 2 - 5);
      for (j = -1; j <= 1; j += 2) at(C(1.8, 1.8, 6, 6), '#3d3f42', eu, dk + 2.5, j * (D / 2 - 3));
      at(M.tpl('Tr', function () { return M.T(2.4, 0.6, 4, 10); }), '#c8b48a', eu - out * 9, dk + 1.2, -D * 0.2, 1, 1, 1, HP);
      bx(6, 5, 6, '#6b4a2a', eu - out * 20, dk + 3, D * 0.2, 0, 0.4);
      if (r() < 0.6) at(C(1.8, 1.5, 3, 7), '#5d5752', eu - out * 28, dk + 2, -D * 0.25);
      occ.push([-w.w / 2, w.w / 2, 9]);
    } else if (w.kind === 'bwall') {
      var gp = w.gap || [0, 0], u0 = -L / 2, TW = M.tpl('Tw', function () { return M.T(3, 0.35, 3, 8); });
      while (u0 < L / 2 - 0.5) {
        var seg = Math.min(L / 2 - u0, 34 + r() * 30);
        if (L / 2 - u0 - seg < 14) seg = L / 2 - u0;
        var uc = u0 + seg / 2;
        if (r() < 0.6) {
          bx(seg, 3, 14, '#6f6c64', uc, 1.5, 0);
          for (su = u0; su < u0 + seg - 0.5; su += 11) {
            var sw = Math.min(11, u0 + seg - su), hh = 27 + r() * 6;
            bx(sw - 0.7, hh, 9, pick(slabs), su + sw / 2, hh / 2, (r() - 0.5) * 1.2, r() < 0.12 ? (r() - 0.5) * 0.25 : 0, (r() - 0.5) * 0.04);
            if (r() < 0.25) bx(sw * 0.5, 6 + r() * 10, 9.4, '#5a4a3a', su + sw / 2, 8 + r() * 10, 0);
          }
        } else {
          for (su = u0 + 2; su <= u0 + seg - 1; su += 16) at(C(1.2, 1.5, 31, 5), '#3d3f42', su, 15.5, 0);
          bx(seg, 1.4, 1.4, '#3d3f42', uc, 26, 1.4);
          bx(seg, 1.4, 1.4, '#3d3f42', uc, 7, 1.4);
          for (su = u0; su < u0 + seg - 1; su += 6.5) {
            var shh = 21 + r() * 7;
            bx(7.6, shh, 1.1, pick(sheets), su + 3.8, shh / 2 + 1 + r() * 2, 2.6 + (r() - 0.5) * 1.2, (r() - 0.5) * 0.1, 0, (r() - 0.5) * 0.1);
          }
        }
        if (r() < 0.6) for (su = u0 + 2.5; su < u0 + seg; su += 5) at(TW, '#4a4640', su, 33, 0, 1, 1, 1, 0, ax ? HP : 0, 0);
        u0 += seg;
      }
      for (j = 0; j < 2; j++) {
        if (!gp[j]) continue;
        var ge = j ? L / 2 : -L / 2, gs = j ? 1 : -1;
        bx(10, 3.5, 9, pick(slabs), ge + gs * 7, 2, (r() - 0.5) * 4, (r() - 0.5) * 0.5, r(), (r() - 0.5) * 0.4);
        for (i = 0; i < 4; i++) at(TD, pick(slabs), ge + gs * (2 + r() * 14), 1.5, (r() - 0.5) * 16, 2.5 + r() * 2.5, 1.6 + r() * 1.5, 2.5 + r() * 2.5, r(), r(), r());
        for (i = 0; i < 3; i++) bx(0.7, 10 + r() * 8, 0.7, '#4a3e34', ge - gs * (1 + r() * 3), 22 + r() * 6, (r() - 0.5) * 6, (r() - 0.5) * 0.8, 0, (r() - 0.5) * 0.8);
      }
      occ.push([-w.w / 2, w.w / 2, 32]);
    } else if (w.kind === 'jwall') {
      var rusts = ['#7a3b2a', '#8a4a2a', '#6b4232', '#5a3a2c', '#8a6a2f'], paints = ['#4a5a5e', '#6e6a64', '#7a6a3a', '#5a3f4a', '#2f5560'];
      var TWj = M.tpl('Tw', function () { return M.T(3, 0.35, 3, 8); }), ju = -L / 2, gp = w.gap || [0, 0];
      var TJ = M.tpl('Tj', function () { return M.T(3.2, 1.3, 4, 7); });
      while (ju < L / 2 - 0.5) {
        var js = Math.min(L / 2 - ju, 36 + r() * 26);
        if (L / 2 - ju - js < 14) js = L / 2 - ju;
        var jc = ju + js / 2, jk = r();
        if (jk < 0.4) {
          var pc0 = pick(paints), tl = (r() - 0.5) * 0.08;
          bx(js - 2, 12, 15, pc0, jc, 6, 0, tl, (r() - 0.5) * 0.06);
          bx(js * 0.5, 7, 13, M.shade(pc0, 0.85), jc + (r() - 0.5) * js * 0.2, 15.5, 0, tl);
          bx(js * 0.48, 3, 13.4, '#1c1a18', jc + (r() - 0.5) * js * 0.2, 15.5, 0, tl);
          bx(js * 0.3, 8, 15.6, M.RUST, jc + (r() - 0.5) * js * 0.5, 6, 0);
          if (js > 30) {
            var pc1 = pick(paints);
            bx(js * 0.82, 7, 14, pc1, jc + (r() - 0.5) * 6, 22.5, (r() - 0.5) * 2, (r() - 0.5) * 0.12, (r() - 0.5) * 0.18, (r() - 0.5) * 0.06);
            bx(js * 0.3, 2, 14.4, M.RUST, jc + (r() - 0.5) * js * 0.3, 26.2, 0);
          }
          for (i = 0; i < 2; i++) at(TJ, '#211e1c', jc + (i ? 1 : -1) * js * 0.3, 3.4, 8, 1.1, 1.1, 1.1);
        } else if (jk < 0.7) {
          for (su = ju + 2; su <= ju + js - 1; su += 15) at(C(1.2, 1.5, 30, 5), '#3d3f42', su, 15, 0);
          bx(js, 1.4, 1.4, '#4a3e34', jc, 24, 1.4);
          bx(js, 1.4, 1.4, '#4a3e34', jc, 7, 1.4);
          for (su = ju; su < ju + js - 1; su += 7) {
            var jh = 20 + r() * 9;
            bx(8.4, jh, 1.2, pick(rusts), su + 4, jh / 2 + r() * 2, 2.6 + (r() - 0.5) * 1.4, (r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.14);
          }
          if (r() < 0.5) bx(10, 6 + r() * 6, 1.4, pick(paints), jc + (r() - 0.5) * js * 0.5, 12, 3.6, 0, 0, (r() - 0.5) * 0.3);
        } else {
          for (su = ju + 7; su < ju + js - 5; su += 14) {
            var nt = 4 + Math.floor(r() * 3);
            for (i = 0; i < nt; i++) at(TJ, '#211e1c', su + (r() - 0.5) * 1.2, 2.2 + i * 4.3, (r() - 0.5) * 1.2, 1.55, 1.55, 1.55, HP, r());
            if (su + 7 < ju + js - 4) {
              at(C(4.2, 4.2, 13, 8), pick(['#7a3b2a', '#2f5560', '#8a6a2f', '#4a4f58']), su + 7, 6.5, (r() - 0.5) * 3);
              if (r() < 0.5) at(C(4.2, 4.2, 13, 8), pick(rusts), su + 7, 19.5, (r() - 0.5) * 3);
            }
          }
        }
        if (r() < 0.45) for (su = ju + 2.5; su < ju + js; su += 5) at(TWj, '#4a4640', su, 31, 0, 1, 1, 1, 0, ax ? HP : 0, 0);
        else if (r() < 0.5) for (su = ju + 4; su < ju + js - 2; su += 9) bx(1.2, 16, 1.2, '#5d5752', su, 26, (r() < 0.5 ? -1 : 1) * 3, (r() < 0.5 ? -1 : 1) * 0.6);
        ju += js;
      }
      for (j = 0; j < 2; j++) {
        if (!gp[j]) continue;
        var je = j ? L / 2 : -L / 2, jg = j ? 1 : -1;
        bx(12, 5, 9, pick(paints), je + jg * 8, 2.5, (r() - 0.5) * 6, (r() - 0.5) * 0.4, r(), (r() - 0.5) * 0.4);
        at(TIRE, '#211e1c', je + jg * (6 + r() * 10), 1.6, (r() - 0.5) * 18, 1.3, 1.3, 1.3, HP);
        for (i = 0; i < 4; i++) at(TD, pick(rusts), je + jg * (2 + r() * 14), 1.5, (r() - 0.5) * 16, 2.5 + r() * 2.5, 1.2 + r() * 1.5, 2.5 + r() * 2.5, r(), r(), r());
      }
      occ.push([-w.w / 2, w.w / 2, 30]);
    } else if (w.kind === 'tower') {
      var tw = 46 + r() * 8, lg = '#5d5752';
      for (i = 0; i < 4; i++) {
        var lu = (i & 1 ? 1 : -1) * 11, lv = (i & 2 ? 1 : -1) * 11;
        bx(2.4, tw + 2, 2.4, lg, lu, tw / 2, lv, -(lv > 0 ? 1 : -1) * 0.03, 0, -(lu > 0 ? 1 : -1) * 0.03);
      }
      for (j = -1; j <= 1; j += 2) {
        for (i = 0; i < 2; i++) {
          var yb = tw * (0.28 + i * 0.4);
          bx(1.2, 30, 1.2, lg, 0, yb, j * 11, 0, 0, (i ? 1 : -1) * 0.62);
          bx(1.2, 30, 1.2, lg, j * 11, yb, 0, (i ? 1 : -1) * 0.62);
        }
        bx(24, 1.4, 1.4, lg, 0, tw * 0.5, j * 11);
        bx(1.4, 1.4, 24, lg, j * 11, tw * 0.5, 0);
      }
      bx(30, 3, 30, '#6b4f33', 0, tw + 1.5, 0);
      for (j = -1; j <= 1; j += 2) {
        bx(30, 9, 1.2, pick(sheets), 0, tw + 7.5, j * 14.4);
        bx(1.2, 9, 30, pick(sheets), j * 14.4, tw + 7.5, 0);
        for (i = 0; i < 2; i++) bx(1.4, 14, 1.4, lg, j * 13, tw + 10, (i ? 1 : -1) * 13);
      }
      for (i = 0; i < 4; i++) {
        if (dv) bx(6.5, 3, 4, i % 2 ? '#b8a27a' : '#a8926a', -10 + i * 6.6, tw + 13.5, dv * 13.4, 0, (r() - 0.5) * 0.2);
        else bx(4, 3, 6.5, i % 2 ? '#b8a27a' : '#a8926a', du * 13.4, tw + 13.5, -10 + i * 6.6, 0, (r() - 0.5) * 0.2);
      }
      bx(34, 1.4, 34, '#6e6a64', 0, tw + 17.6, 0, 0.1);
      bx(14, 1.5, 12, '#8a4a2a', 5, tw + 18.1, -4, 0.1);
      var sx = du * 8, sz = dv * 8;
      bx(1.4, 5, 1.4, lg, sx, tw + 5.5, sz);
      lie(C(3.2, 3.6, 6, 8), '#3d3f42', sx, tw + 9, sz, du ? 0 : 1);
      lie(C(2.9, 2.9, 0.6, 8), '#2a2c30', sx + du * 3.2, tw + 9, sz + dv * 3.2, du ? 0 : 1);
      var lb = dv ? [0, -dv * 14.8] : [-du * 14.8, 0];
      for (i = 0; i < Math.floor(tw / 5); i++) bx(dv ? 5 : 0.8, 0.8, dv ? 0.8 : 5, lg, lb[0], 3 + i * 5, lb[1]);
      for (j = -1; j <= 1; j += 2) bx(0.9, tw, 0.9, lg, lb[0] + (dv ? j * 2.6 : 0), tw / 2, lb[1] + (dv ? 0 : j * 2.6));
      occ.push([-15, 15, tw + 18]);
    } else if (w.kind === 'mast') {
      var mh = w.mh || 110, sec = 12, ns = Math.ceil((mh - 5) / sec);
      bx(16, 5, 16, '#8a877f', 0, 2.5, 0);
      for (i = 0; i < ns; i++) {
        var ys = 5 + i * sec, mc = i % 2 ? '#cfc8b4' : '#9a4a34', ww = 7 - i * 3 / ns;
        for (j = 0; j < 4; j++) bx(1, sec + 0.4, 1, mc, (j & 1 ? 1 : -1) * ww / 2, ys + sec / 2, (j & 2 ? 1 : -1) * ww / 2);
        for (j = -1; j <= 1; j += 2) {
          bx(ww + 1, 0.8, 0.8, mc, 0, ys + sec, j * ww / 2);
          bx(0.8, 0.8, ww + 1, mc, j * ww / 2, ys + sec, 0);
        }
        bx(0.7, sec * 1.15, 0.7, mc, 0, ys + sec / 2, ww / 2, 0, 0, i % 2 ? 0.5 : -0.5);
      }
      at(C(4.5, 1.2, 1.6, 10), '#a8a49a', 0, mh * 0.6, 5, 1, 1, 1, 1.1);
      bx(0.6, 14, 0.6, '#3d3f42', 2, mh + 7, 0);
      bx(0.6, 10, 0.6, '#3d3f42', -2, mh + 5, 1);
      at(C(1.7, 1.7, 2.6, 8), '#5a1a14', 0, mh + 1.3, 0);
      occ.push([-8, 8, 6]);
    } else if (w.kind === 'bunker') {
      var bn = dv || 1;
      bx(L - 8, 24, D - 8, '#8d8a80', 0, 12, 0);
      bx(L, 4, D, '#9a978f', 0, 25.5, 0);
      bx(L - 10, 3, D - 12, '#a8a49a', 0, 29, 0);
      for (su = -L / 2 + 14; su < L / 2 - 8; su += 22) for (j = -1; j <= 1; j += 2) bx(12, 2.4, 1, '#1c1a18', su, 17, j * (D / 2 - 3.6));
      for (j = -1; j <= 1; j += 2) bx(1, 2.4, 10, '#1c1a18', j * (L / 2 - 3.6), 17, 0);
      var dpos = (r() - 0.5) * L * 0.4;
      bx(14, 18, 1.2, '#4a4f58', dpos, 9, bn * (D / 2 - 3.4));
      bx(16, 1.6, 2, '#3d3f42', dpos, 18.6, bn * (D / 2 - 3.2));
      bx(14.2, 1.6, 1.4, '#8a3a2a', dpos, 13, bn * (D / 2 - 3.1));
      for (su = -L / 2 + 6; su < L / 2 - 4; su += 7) bx(6.2, 3, 4, r() < 0.5 ? '#b8a27a' : '#a8926a', su, 32, -bn * (D / 2 - 6), 0, (r() - 0.5) * 0.2);
      at(C(2, 2, 8, 6), '#5d5752', L * 0.3, 33, 0);
      bx(5, 1, 5, '#3d3f42', L * 0.3, 37.2, 0);
      for (i = 0; i < 2; i++) bx(10 + r() * 14, 0.8, 8 + r() * 8, '#6f9a5a', (r() - 0.5) * L * 0.6, 30.6, (r() - 0.5) * D * 0.3);
      occ.push([-w.w / 2, w.w / 2, 30]);
    } else if (w.kind === 'blocks') {
      for (su = -L / 2 + 7; su < L / 2 - 5; su += 15 + r() * 4) {
        if (r() < 0.55) bx(12.5, 11 + r() * 3, 12.5, pick(slabs), su, 6.5, (r() - 0.5) * 3, (r() - 0.5) * 0.1, (r() - 0.5) * 0.5);
        else {
          var hc = r() < 0.5 ? '#3d3f42' : '#7a3b2a';
          bx(2.4, 22, 2.4, hc, su, 8, 0, 0.8);
          bx(2.4, 22, 2.4, hc, su, 8, 0, -0.8);
          bx(22, 2.4, 2.4, hc, su, 8, 0, 0, 0, 0.55);
        }
      }
      occ.push([-w.w / 2, w.w / 2, 14]);
    } else if (w.kind === 'hulk') {
      var rs = ['#5a3a2c', '#6b4232', '#4f3428'], bow = du || 1;
      var list = (r() < 0.5 ? 1 : -1) * (0.05 + r() * 0.05), pch = -bow * 0.045;
      var hl = L * 0.72, bwl = L * 0.24, hc2 = -bow * L * 0.1;
      var yy = function (u, y) { return y - u * pch; };
      bx(hl, 30, D, rs[0], hc2, yy(hc2, 9), 0, list, 0, pch);
      bx(hl + 0.6, 3, D + 0.8, '#8a3a2a', hc2, yy(hc2, 1.5), 0, list, 0, pch);
      bx(hl + 0.4, 1.6, D + 0.6, rs[2], hc2, yy(hc2, 23.5), 0, list, 0, pch);
      var bu2 = hc2 + bow * (hl / 2 + bwl / 3);
      add(TRI, rs[0], ax ? bu2 : 0, yy(bu2, 9), ax ? 0 : bu2, 0, ax ? (bow > 0 ? HP : -HP) : (bow > 0 ? 0 : Math.PI), 0, D / 1.732, 30, bwl / 1.5);
      bx(hl - 4, 1.6, D - 5, '#4a4038', hc2, yy(hc2, 24.4), 0, list, 0, pch);
      for (j = -1; j <= 1; j += 2) bx(hl - 2, 4, 1.2, rs[1], hc2, yy(hc2, 26.6), j * (D / 2 - 0.8), list, 0, pch);
      for (i = 0; i < 3; i++) {
        var hu = hc2 + (i - 1) * hl * 0.2 + bow * hl * 0.1;
        bx(15, 3, D * 0.45, i === 1 ? '#141210' : '#3a3430', hu, yy(hu, 26.2), 0, list, 0, pch);
      }
      var sc = hc2 - bow * (hl / 2 - L * 0.11);
      bx(L * 0.17, 20, D * 0.72, '#a8a294', sc, yy(sc, 34.5), 0, list, 0, pch);
      bx(L * 0.175, 3, D * 0.74, '#1c1a18', sc, yy(sc, 40), 0, list, 0, pch);
      bx(L * 0.19, 2, D * 0.8, '#6e6a64', sc, yy(sc, 45.5), 0, list, 0, pch);
      bx(2.4, 13, D * 0.73, '#8a4a2a', sc + bow * 5, yy(sc, 32), 0, list, 0, pch);
      var fu = sc - bow * L * 0.03;
      at(C(4.6, 5.4, 15, 8), '#7a3424', fu, yy(fu, 53), 0);
      at(C(4.7, 4.7, 2.5, 8), '#1f1c1a', fu, yy(fu, 59.6), 0);
      for (j = -1; j <= 1; j += 2) {
        for (i = 0; i < 2; i++) {
          var ho = hc2 + (r() - 0.5) * hl * 0.7;
          bx(8 + r() * 8, 6 + r() * 6, 1, '#141210', ho, yy(ho, 12), j * (D / 2 + 0.4), list, 0, pch);
        }
        for (i = 0; i < 4; i++) {
          var hs = hc2 + (r() - 0.5) * hl * 0.9;
          bx(2 + r() * 2, 8 + r() * 10, 0.8, '#8a4a2a', hs, yy(hs, 15), j * (D / 2 + 0.45), list, 0, pch);
        }
      }
      var mu = hc2 + bow * hl * 0.18;
      add(C(1.5, 2.1, 52, 6), '#5d5752', ax ? mu : 4, yy(mu, 29), ax ? 4 : mu, ax ? 0 : HP, 0.5, ax ? HP : 0);
      if (r() < 0.5) bx(34, 16, 15, pick(['#2f5560', '#7a3424', '#6b6a3a']), hc2 + bow * hl * 0.02, yy(hc2, 33.5), (r() - 0.5) * 6, list + 0.06, 0.15, pch);
      occ.push([-w.w / 2, w.w / 2, 40]);
    }
  },

  turret: function () {
    var B = this.B, C = this.C, M = this;
    var base = this.build(function (add) {
      for (var i = 0; i < 3; i++) {
        var a = i / 3 * Math.PI * 2;
        add(B(0.9, 0.1, 0.1), M.DARK, Math.cos(a) * 0.4, 0.35, -Math.sin(a) * 0.4, 0, a, -0.7);
      }
      add(C(0.3, 0.35, 0.3, 6), '#2a2140', 0, 0.75, 0);
    });
    var head = this.build(function (add) {
      add(B(0.7, 0.4, 0.55), '#3a2f58', 0, 0, 0);
      add(C(0.07, 0.09, 0.8, 6), '#1a1426', 0.6, 0.02, 0, 0, 0, -Math.PI / 2);
      add(B(0.08, 0.1, 0.4), CFG.col.tech, 0.36, 0.12, 0, 0, 0, 0, 1, 1, 1, 'glow');
    });
    return { base: base, head: head };
  },

  droneHull: function () {
    var M = this, B = M.B, C = M.C, HALF = Math.PI / 2;
    return this.build(function (a) {
      var hw = 0.48, R = hw / 0.866, len = 1.4, x = -0.3, h = 0.36, bow = 0.8, bz = bow / (1.5 * R), x1 = x + len / 2;
      a(B(len, h, hw * 2), '#2a2140', x, h / 2, 0);
      a(C(R, R, h, 3), '#2a2140', x1 + bow / 3, h / 2, 0, 0, HALF, 0, 1, 1, bz);
      a(B(len - 0.06, 0.05, hw * 2 - 0.12), '#3a2f58', x, h + 0.02, 0);
      a(C(R * 0.84, R * 0.84, 0.05, 3), '#3a2f58', x1 - 0.03 + bow * 0.84 / 3, h + 0.02, 0, 0, HALF, 0, 1, 1, bz);
      a(B(1.3, 0.06, 0.04), CFG.col.tech, x + 0.05, h * 0.62, hw + 0.01, 0, 0, 0, 1, 1, 1, 'glow');
      a(B(1.3, 0.06, 0.04), CFG.col.tech, x + 0.05, h * 0.62, -hw - 0.01, 0, 0, 0, 1, 1, 1, 'glow');
      a(B(0.26, 0.34, 0.3), M.DARK, x - len / 2 - 0.08, 0.3, 0);
      a(B(0.1, 0.3, 0.1), M.METAL, x - len / 2 - 0.12, 0.05, 0);
    });
  },

  tireRoll: function () {
    var M = this;
    return this.build(function (a) {
      var i, q;
      a(M.T(0.7, 0.3, 8, 18), '#34383e', 0, 0, 0, 0, 0, 0, 1, 1, 1.15);
      for (i = 0; i < 12; i++) { q = i / 12 * Math.PI * 2; a(M.B(0.1, 0.16, 0.52), '#1b1d21', Math.cos(q) * 0.97, Math.sin(q) * 0.97, 0, 0, 0, q); }
      a(M.C(0.44, 0.44, 0.3, 12), '#aeb5bb', 0, 0, 0, Math.PI / 2, 0, 0);
      for (i = 0; i < 5; i++) { q = i / 5 * Math.PI * 2; a(M.C(0.09, 0.09, 0.34, 6), '#2b2f34', Math.cos(q) * 0.27, Math.sin(q) * 0.27, 0, Math.PI / 2, 0, 0); }
      a(M.C(0.12, 0.12, 0.38, 8), '#ffb04a', 0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
      a(M.T(0.7, 0.42, 6, 18), '#ffb04a', 0, 0, 0, 0, 0, 0, 1, 1, -1.15, 'glow');
    });
  },

  buddy: function (alt) {
    var M = this, B = M.B, C = M.C, K = M.K, S = M.S, H = Math.PI / 2, g = 'glow';
    var body = alt ? '#e0601c' : '#f5821f', dk = alt ? '#a8400f' : '#c25a10', wing = alt ? '#c8281e' : '#2560c8', cab = alt ? '#2560c8' : '#c8281e';
    var GR = '#3dff8c', RIM = '#22d873', o = 0.095;
    var car = this.build(function (a) {
      for (var sx = -1; sx <= 1; sx += 2) for (var sz = -1; sz <= 1; sz += 2) {
        a(C(0.33, 0.33, 0.28, 8), M.DARK, sx * 0.56, 0.33, sz * 0.58, H, 0, 0);
        a(C(0.15, 0.15, 0.3, 6), wing, sx * 0.56, 0.33, sz * 0.58, H, 0, 0);
        a(B(0.5, 0.1, 0.26), wing, sx * 0.56, 0.7, sz * 0.62);
      }
      a(B(1.7, 0.42, 0.98), body, -0.02, 0.57, 0);
      a(B(0.5, 0.2, 0.84), body, 0.62, 0.72, 0, 0, 0, -0.12);
      a(B(0.5, 0.02, 0.12), '#f4ead8', 0.62, 0.835, 0, 0, 0, -0.12);
      a(B(0.7, 0.36, 0.76), body, -0.2, 0.94, 0);
      a(B(0.6, 0.08, 0.6), cab, -0.22, 1.15, 0);
      a(B(0.05, 0.2, 0.6), '#151b22', 0.16, 0.95, 0);
      a(B(0.26, 0.12, 0.9), dk, -0.76, 0.82, 0);
      a(C(0.3, 0.36, 0.22, 10), '#3a4046', 0.9, 0.55, 0, 0, 0, -H);
      for (var pz = -1; pz <= 1; pz += 2) {
        a(C(0.09, 0.07, 0.42, 6), '#8d949a', -0.82, 1.02, pz * 0.3, 0, 0, 0.5);
        a(C(0.07, 0.07, 0.03, 6), GR, -0.925, 1.21, pz * 0.3, 0, 0, 0.5, 1, 1, 1, g);
        a(B(0.8, 0.07, 0.02), GR, 0, 0.6, pz * 0.5, 0, 0, 0, 1, 1, 1, g);
        a(B(0.34, 0.02, 0.06), GR, 0.6, 0.845, pz * 0.27, 0, pz * 0.35, -0.12, 1, 1, 1, g);
        a(B(0.05, 0.1, 0.16), '#fff1c2', 0.85, 0.72, pz * 0.28, 0, 0, 0, 1, 1, 1, g);
      }
      a(B(0.5, 0.02, 0.09), GR, -0.2, 1.195, 0, 0, 0, 0, 1, 1, 1, g);
      a(B(1.7 + o * 2, 0.42 + o * 2, 0.98 + o * 2), RIM, -0.02, 0.57, 0, 0, 0, 0, 1, 1, -1, g);
      a(B(0.74 + o * 2, 0.45 + o * 2, 0.78 + o * 2), RIM, -0.2, 0.97, 0, 0, 0, 0, 1, 1, -1, g);
      for (sx = -1; sx <= 1; sx += 2) a(B(0.66 + o * 2, 0.6 + o, 1.5 + o * 2), RIM, sx * 0.56, 0.45, 0, 0, 0, 0, 1, 1, -1, g);
      a(K(0.44 + o * 1.3, 1.28 + o * 3, 10), RIM, 1.6, 0.55, 0, 0, 0, -H, 1, 1, -1, g);
    });
    var drill = this.build(function (a) {
      a(K(0.42, 1.2, 10), '#b9c2c9', 0.6, 0, 0, 0, 0, -H);
      for (var i = 0; i < 24; i++) {
        var u = i / 24, x = 0.06 + u * 1.0, r = 0.42 * (1 - x / 1.2) + 0.03, an = u * 2.6 * Math.PI * 2, w = 0.13 * (1 - u * 0.55);
        a(B(0.1, w * 0.9, w), GR, x, Math.cos(an) * r, Math.sin(an) * r, an, 0, 0, 1, 1, 1, g);
      }
      a(S(0.07, 6, 4), '#eafff2', 1.17, 0, 0, 0, 0, 0, 1, 1, 1, g);
    });
    return { geo: car.geo, glow: car.glow, drill: drill, dx: 1.0, dy: 0.55 };
  },

  blade: function () {
    var M = this, C = M.C, B = M.B;
    return this.build(function (add) {
      add(C(1, 1, 0.12, 16), '#8f8a84', 0, 0, 0);
      add(C(0.3, 0.3, 0.22, 8), '#3d3f42', 0, 0, 0);
      for (var i = 0; i < 10; i++) {
        var a = i / 10 * Math.PI * 2;
        add(B(0.38, 0.1, 0.22), '#c4beb4', Math.cos(a) * 1.05, 0, -Math.sin(a) * 1.05, 0, a + 0.5, 0);
      }
      add(M.T(0.82, 0.05, 3, 20), CFG.col.tech, 0, 0.08, 0, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
    });
  },

  drill: function () {
    var M = this, C = M.C, K = M.K;
    return this.build(function (add) {
      add(K(0.9, 2.4, 8), '#aab2ba', 1.2, 0, 0, 0, 0, -Math.PI / 2);
      add(C(1.05, 1.05, 0.42, 10), '#ffb07a', 0, 0, 0, 0, 0, -Math.PI / 2);
      for (var i = 0; i < 3; i++) {
        var x = 0.45 + i * 0.6, rr = 0.9 * (1 - x / 2.4) + 0.04;
        add(M.T(rr, 0.08, 3, 12), '#3a3530', x, 0, 0, 0, Math.PI / 2, 0);
      }
      add(K(0.24, 0.5, 6), '#fff1c2', 2.25, 0, 0, 0, 0, -Math.PI / 2, 1, 1, 1, 'glow');
    });
  },

  saw: function () {
    var M = this, C = M.C, K = M.K;
    return this.build(function (add) {
      add(C(1, 1, 0.14, 16), '#6e6862', 0, 0, 0);
      add(C(0.32, 0.32, 0.26, 8), '#2b2826', 0, 0, 0);
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2;
        add(K(0.2, 0.42, 3), '#e8e2d6', Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1, 0, a, -Math.PI / 2);
      }
      add(M.T(0.66, 0.07, 3, 20), '#ff9a3c', 0, 0.09, 0, Math.PI / 2, 0, 0, 1, 1, 1, 'glow');
    });
  },

  xbarrel: function () {
    var C = this.C;
    return this.build(function (add) {
      add(C(0.55, 0.55, 1.5, 10), '#b3301c', 0, 0.75, 0);
      add(C(0.58, 0.58, 0.14, 10), '#2a1d16', 0, 0.42, 0);
      add(C(0.58, 0.58, 0.14, 10), '#2a1d16', 0, 1.12, 0);
      add(C(0.565, 0.565, 0.24, 10), '#e8ab2f', 0, 0.78, 0);
      add(C(0.45, 0.45, 0.04, 10), '#7a2014', 0, 1.51, 0);
      add(C(0.09, 0.09, 0.12, 6), '#ffb347', 0.25, 1.57, 0, 0, 0, 0, 1, 1, 1, 'glow');
    });
  },

  prop: function (kind) {
    var M = this, B = M.B, C = M.C, T = M.T;
    return this.build(function (add) {
      if (kind === 'tire') {
        add(T(0.75, 0.32, 5, 10), '#211e1c', 0, 0.3, 0, Math.PI / 2);
      } else if (kind === 'barrel') {
        add(C(0.55, 0.55, 1.5, 9), '#ffffff', 0, 0.75, 0);
        add(C(0.58, 0.58, 0.1, 9), '#3a3632', 0, 0.45, 0);
        add(C(0.58, 0.58, 0.1, 9), '#3a3632', 0, 1.1, 0);
      } else if (kind === 'barrelDown') {
        add(C(0.55, 0.55, 1.5, 9), '#ffffff', 0, 0.55, 0, Math.PI / 2, 0, 0);
        add(C(0.58, 0.58, 0.1, 9), '#3a3632', 0, 0.55, 0.4, Math.PI / 2, 0, 0);
      } else if (kind === 'plate') {
        add(B(2.2, 0.12, 1.4), '#ffffff', 0, 0.06, 0);
        add(B(0.5, 0.14, 0.4), '#5d3a22', 0.5, 0.1, 0.3);
      } else if (kind === 'pipe') {
        add(C(0.22, 0.22, 3.0, 7), '#ffffff', 0, 0.22, 0, 0, 0, Math.PI / 2);
        add(C(0.28, 0.28, 0.2, 7), '#3a3632', 1.4, 0.22, 0, 0, 0, Math.PI / 2);
      } else if (kind === 'rock') {
        add(new THREE.DodecahedronGeometry(0.8), '#ffffff', 0, 0.3, 0, 0.3, 0.5, 0.2, 1.2, 0.6, 1);
      } else if (kind === 'bush') {
        var bush = ['#7f8a48', '#99904f', '#6c7a3e', '#a39a5c'];
        for (var b = 0; b < 6; b++) {
          var ba = b / 6 * Math.PI * 2;
          add(new THREE.IcosahedronGeometry(0.45 + (b % 3) * 0.1), bush[b % 4],
            Math.cos(ba) * 0.45, 0.35 + (b % 2) * 0.2, Math.sin(ba) * 0.45, b, b * 2, 0);
        }
        add(new THREE.IcosahedronGeometry(0.5), bush[1], 0, 0.7, 0);
      } else if (kind === 'grass') {
        for (var gq = 0; gq < 7; gq++) {
          var ga = gq / 7 * Math.PI * 2;
          add(M.K(0.08, 1.0 + (gq % 3) * 0.3, 3), gq % 2 ? '#c2a65e' : '#a8964e',
            Math.cos(ga) * 0.2, 0.5, Math.sin(ga) * 0.2, Math.sin(ga) * 0.4, 0, Math.cos(ga) * 0.4);
        }
      } else if (kind === 'yucca') {
        add(C(0.16, 0.24, 2.2, 6), '#7a5f44', 0, 1.1, 0, 0, 0, 0.08);
        add(C(0.1, 0.14, 1.0, 5), '#7a5f44', 0.35, 2.0, 0, 0, 0, -0.7);
        var crowns = [[0.1, 2.3, 0], [0.75, 2.45, 0]];
        for (var c = 0; c < crowns.length; c++) {
          for (var s = 0; s < 9; s++) {
            var sa = s / 9 * Math.PI * 2;
            add(M.K(0.07, 0.75, 3), s % 2 ? '#6f7f3e' : '#87924c', crowns[c][0] + Math.cos(sa) * 0.15, crowns[c][1] + 0.2,
              Math.sin(sa) * 0.15, Math.sin(sa) * 0.9, 0, -Math.cos(sa) * 0.9);
          }
        }
      } else if (kind === 'deadtree') {
        add(C(0.14, 0.26, 2.6, 6), '#8a7764', 0, 1.3, 0, 0, 0, 0.05);
        var br = [[0.4, 2.0, 0.6, 0.9], [-0.3, 2.3, -0.5, -0.8], [0.1, 2.6, 0.4, 0.3], [-0.2, 1.5, 0.3, -1.1]];
        for (var t = 0; t < br.length; t++) {
          add(C(0.05, 0.09, 1.1, 5), '#8a7764', br[t][0], br[t][1], br[t][2] * 0.5, br[t][2], 0, br[t][3]);
        }
      } else if (kind === 'pole') {
        add(C(0.18, 0.24, 10, 6), '#6e5a44', 0, 5, 0);
        add(B(2.4, 0.22, 0.22), '#6e5a44', 0, 9.2, 0);
        add(B(1.6, 0.18, 0.18), '#6e5a44', 0, 8.4, 0, 0, 0, 0.12);
        add(C(0.1, 0.1, 0.35, 5), '#d8d0c0', -1.0, 9.5, 0);
        add(C(0.1, 0.1, 0.35, 5), '#d8d0c0', 1.0, 9.5, 0);
      } else if (kind === 'buoy') {
        add(C(0.55, 0.7, 0.5, 8), '#ffffff', 0, 0.2, 0);
        add(C(0.58, 0.58, 0.12, 8), '#e6ded0', 0, 0.48, 0);
        add(M.K(0.5, 1.0, 8), '#ffffff', 0, 1.0, 0);
        add(B(0.07, 0.9, 0.07), '#3a3632', 0, 1.85, 0);
        add(B(0.2, 0.2, 0.2), '#ffe9a8', 0, 2.3, 0);
      } else if (kind === 'palm') {
        var tk = '#8a6a48';
        add(C(0.2, 0.27, 1.3, 6), tk, 0, 0.65, 0, 0, 0, -0.1);
        add(C(0.17, 0.2, 1.3, 6), tk, 0.18, 1.85, 0, 0, 0, -0.2);
        add(C(0.14, 0.17, 1.2, 6), tk, 0.48, 3.0, 0, 0, 0, -0.3);
        for (var pf = 0; pf < 8; pf++) {
          var pfa = pf / 8 * Math.PI * 2 + 0.2;
          add(B(1.8, 0.07, 0.46), pf % 2 ? '#3f9a4a' : '#5cb85c', 0.68 + Math.cos(pfa) * 0.85, 3.42, Math.sin(pfa) * 0.85, 0, -pfa, -0.4);
        }
        add(M.S(0.34, 6, 4), '#4a8f48', 0.68, 3.7, 0);
        add(M.S(0.16, 5, 4), '#5a3f28', 0.56, 3.38, 0.17);
        add(M.S(0.16, 5, 4), '#5a3f28', 0.8, 3.36, -0.12);
      } else if (kind === 'fern') {
        for (var fl = 0; fl < 7; fl++) {
          var fla = fl / 7 * Math.PI * 2 + 0.3;
          add(B(1.1, 0.05, 0.36), fl % 2 ? '#4fa24e' : '#70c05c', Math.cos(fla) * 0.5, 0.36, Math.sin(fla) * 0.5, 0, -fla, 0.5);
        }
        add(M.S(0.2, 5, 4), '#ffffff', 0, 0.62, 0);
      } else if (kind === 'star') {
        add(C(0.3, 0.34, 0.12, 10), '#ffffff', 0, 0.06, 0);
        for (var sl = 0; sl < 5; sl++) {
          var sla = sl / 5 * Math.PI * 2;
          add(M.K(0.17, 0.85, 4), '#ffffff', Math.cos(sla) * 0.5, 0.06, Math.sin(sla) * 0.5, 0, -sla, -Math.PI / 2, 0.45, 1, 1);
          add(M.S(0.05, 4, 3), '#fff4e0', Math.cos(sla) * 0.35, 0.13, Math.sin(sla) * 0.35);
        }
      } else if (kind === 'shell') {
        add(M.S(0.6, 8, 4), '#ffffff', 0, 0, 0, 0, 0, 0, 1, 0.3, 0.85);
        for (var sr = 0; sr < 5; sr++) {
          var sra = -0.9 + sr * 0.45;
          add(B(0.6, 0.06, 0.07), '#e8dccb', Math.cos(sra) * 0.28 - 0.05, 0.15, Math.sin(sra) * 0.28, 0, -sra, 0);
        }
        add(B(0.22, 0.1, 0.4), '#e8dccb', -0.5, 0.05, 0);
      } else if (kind === 'drift') {
        add(C(0.2, 0.27, 3.0, 6), '#ffffff', 0, 0.12, 0, 0, 0, Math.PI / 2);
        add(C(0.09, 0.12, 0.9, 5), '#ffffff', 0.5, 0.42, 0.2, 0.5, 0, 0.9);
      } else if (kind === 'fire') {
        add(C(0.95, 1, 0.06, 12), '#3a3632', 0, 0.03, 0);
        for (var fs = 0; fs < 8; fs++) {
          var fa = fs / 8 * Math.PI * 2;
          add(new THREE.DodecahedronGeometry(0.26), fs % 2 ? '#6f7b80' : '#58656e', Math.cos(fa) * 1.05, 0.14, Math.sin(fa) * 1.05, fa, fs, 0, 1, 0.7, 1);
        }
        for (var fg = 0; fg < 3; fg++) {
          var ga2 = fg / 3 * Math.PI * 2 + 0.4;
          add(C(0.09, 0.11, 1.1, 5), fg ? '#2a211c' : '#3a2a20', Math.cos(ga2) * 0.3, 0.16, Math.sin(ga2) * 0.3, 0, -ga2, Math.PI / 2 - 0.25);
        }
        add(B(0.3, 0.06, 0.3), '#7a2a14', 0.05, 0.1, -0.1);
        for (var ft = 0; ft < 3; ft++) {
          var ta = ft / 3 * Math.PI * 2;
          add(C(0.035, 0.035, 1.9, 4), '#5a4636', Math.cos(ta) * 0.42, 0.9, Math.sin(ta) * 0.42, -Math.sin(ta) * 0.24, 0, Math.cos(ta) * 0.24);
        }
        add(B(0.03, 0.6, 0.03), '#3a3632', 0, 1.45, 0);
        add(C(0.26, 0.2, 0.3, 8), '#3d3f42', 0, 1.0, 0);
      } else if (kind === 'net') {
        for (var nsd = -1; nsd <= 1; nsd += 2) add(B(0.12, 2.3, 0.12), '#6b5a48', nsd * 1.35, 1.15, 0, 0, 0, nsd * 0.04);
        add(B(2.8, 0.05, 0.05), '#c8b48a', 0, 2.15, 0);
        for (var nx = -1.2; nx <= 1.21; nx += 0.3) add(B(0.03, 1.35, 0.03), '#3f4a3a', nx, 1.45, 0.02, 0, 0, nx * 0.07);
        for (var ny = 0.85; ny <= 2.06; ny += 0.24) add(B(2.45, 0.03, 0.03), '#3f4a3a', 0, ny, 0.02);
        for (var nf = -1; nf <= 1; nf++) add(B(0.16, 0.12, 0.12), '#e8a82e', nf * 0.8, 2.12, 0.06);
        add(new THREE.IcosahedronGeometry(0.45), '#3f4a3a', 0.6, 0.12, 0.45, 0, 0, 0, 1.2, 0.35, 0.9);
        add(B(0.5, 0.3, 0.4), '#8a6a45', -0.7, 0.15, 0.5, 0, 0.5, 0);
      } else if (kind === 'skiff') {
        var sr = 0.14;
        add(B(2.2, 0.16, 0.86), '#6b4f33', -0.1, 0.18, 0, sr);
        for (var sk = -1; sk <= 1; sk += 2) {
          add(B(2.2, 0.5, 0.08), '#7a5c3a', -0.1, 0.45 + sk * 0.06, sk * 0.45, sr);
          add(B(2.24, 0.09, 0.11), '#2f5560', -0.1, 0.72 + sk * 0.06, sk * 0.46, sr);
        }
        add(C(0.5, 0.5, 0.62, 3), '#7a5c3a', 1.05, 0.46, 0, 0, Math.PI / 2, 0, 1, 1, 0.8);
        add(B(0.08, 0.5, 0.92), '#6b4f33', -1.2, 0.45, 0, sr);
        add(B(0.24, 0.06, 0.84), '#8a6a45', 0.2, 0.55, 0, sr);
        add(B(0.24, 0.06, 0.84), '#8a6a45', -0.7, 0.55, 0, sr);
        add(B(2.2, 0.05, 0.1), '#a07c52', -0.1, 0.62, 0.15, sr, 0.12, 0);
        add(B(0.4, 0.05, 0.16), '#a07c52', 1.0, 0.62, 0.27, sr, 0.12, 0);
      } else if (kind === 'laundry') {
        for (var lp = -1; lp <= 1; lp += 2) add(B(0.1, 2.0, 0.1), '#6b5a48', lp * 1.7, 1.0, 0, 0, 0, -lp * 0.05);
        for (var lh = -1; lh <= 1; lh += 2) add(B(1.72, 0.03, 0.03), '#c8b48a', lh * 0.85, 1.83, 0, 0, 0, lh * 0.06);
        var rag = ['#d8d0c0', '#8a4a3a', '#5a7a8a', '#b8a27a', '#4d6a4a'];
        for (var lr = 0; lr < 5; lr++) {
          var lx = -1.3 + lr * 0.62, lw = 0.32 + (lr % 3) * 0.1, lhh = 0.45 + (lr % 2) * 0.3;
          add(B(lw, lhh, 0.03), rag[lr], lx, 1.78 + Math.abs(lx) * 0.06 - lhh / 2, 0, 0, lr % 2 ? 0.15 : -0.1, 0);
        }
        add(B(0.5, 0.03, 0.4), '#d8d0c0', 0.6, 0.02, 0.5, 0, 0.6, 0);
      } else if (kind === 'garden') {
        var gp2 = [[-0.7, -0.3], [0.5, -0.5], [0.1, 0.6], [1.1, 0.4]];
        for (var gi = 0; gi < gp2.length; gi++) {
          var gx = gp2[gi][0], gz = gp2[gi][1];
          add(T(0.55, 0.24, 5, 10), '#211e1c', gx, 0.22, gz, Math.PI / 2);
          add(C(0.46, 0.46, 0.12, 8), '#4a3a2a', gx, 0.32, gz);
          for (var gs = 0; gs < 3; gs++) {
            var ga3 = gs * 2.1 + gi;
            add(new THREE.IcosahedronGeometry(0.16 + (gs % 2) * 0.06), gs ? '#4f9a4a' : '#6bb45a', gx + Math.cos(ga3) * 0.2, 0.48, gz + Math.sin(ga3) * 0.2);
          }
          if (gi % 2) add(M.S(0.07, 5, 4), '#c8402c', gx + 0.15, 0.6, gz);
        }
        add(C(0.2, 0.16, 0.35, 7), '#5d5752', -0.3, 0.17, 1.0);
      } else if (kind === 'stack') {
        add(C(0.5, 0.5, 1.3, 9), '#7a3b2a', -0.6, 0.65, -0.3);
        add(C(0.53, 0.53, 0.08, 9), '#3a3632', -0.6, 1.0, -0.3);
        add(C(0.5, 0.5, 1.3, 9), '#2f5560', 0.35, 0.65, -0.55);
        add(C(0.5, 0.5, 1.3, 9), '#8a6a2f', -0.1, 0.5, 0.7, Math.PI / 2, 0, 0);
        add(B(1.0, 0.8, 0.9), '#6b4a2a', 0.9, 0.4, 0.3, 0, 0.3, 0);
        add(B(0.7, 0.55, 0.65), '#7a5530', 0.85, 1.07, 0.3, 0, 0.7, 0);
        add(new THREE.DodecahedronGeometry(0.6), '#2f5f7a', -1.2, 0.3, 0.5, 0.2, 0.4, 0, 1.1, 0.5, 0.9);
        add(T(0.3, 0.1, 4, 10), '#c8b48a', 0.2, 0.06, 1.2, Math.PI / 2);
      } else if (kind === 'sandbag') {
        var sbc = ['#b8a27a', '#a8926a', '#c8b48a'];
        for (var sb = 0; sb < 9; sb++) {
          var up = sb >= 5, si = up ? sb - 5 + 0.5 : sb, sa2 = (si / 4 - 0.5) * 1.1;
          add(B(0.72, 0.3, 0.42), sbc[sb % 3], Math.sin(sa2) * 2, up ? 0.44 : 0.15, -(1 - Math.cos(sa2)) * 2, 0, sa2, 0);
        }
      } else if (kind === 'sign') {
        add(B(0.14, 3.2, 0.14), '#5d5752', -0.7, 1.6, 0);
        add(B(0.14, 3.2, 0.14), '#5d5752', 0.7, 1.6, 0);
        add(B(2.0, 1.1, 0.08), '#b8452e', 0, 2.8, 0, 0, 0, 0.06);
        add(B(1.6, 0.18, 0.1), '#e8d8b8', 0, 2.85, 0, 0, 0, 0.06);
      }
    });
  }
};
