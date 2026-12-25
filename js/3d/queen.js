'use strict';
(function () {
  var M = Models, H = Math.PI / 2, PI = Math.PI, G = 'glow', SH = 0.6;
  var P = { body: '#5a2c40', deep: '#3b1c2b', red: '#8c2f34', gold: '#dd9838', trim: '#ffcf4a', fire: '#ff7a2a', dark: '#1f1c1a', metal: '#6a635c', steel: '#9aa3a8', bone: '#d8ccb4',
    junk: ['#8a4a2c', '#3d6f78', '#6b6a3a', '#5a2c40', '#44598a', '#a0552e', '#7a7268'] };
  var LEGS = [[0.62, 1.55, 2.15], [0.15, 0.25, 0.45], [-0.25, -1.15, -1.75]];

  function line(add, geo, turn, p, q, c, lit) {
    var x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], f = Math.sqrt(x * x + z * z);
    add(geo, c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, 0, Math.atan2(-z, x), Math.atan2(y, f) - turn, 1, 1, 1, lit);
  }
  function len(p, q) { var x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2]; return Math.sqrt(x * x + y * y + z * z); }
  function bar(add, p, q, w, h, c, lit) { line(add, M.B(len(p, q), h, w), 0, p, q, c, lit); }
  function pipe(add, p, q, r0, r1, c, lit) { line(add, M.C(r1, r0, len(p, q), 7), H, p, q, c, lit); }
  function cone(add, p, q, r, c, lit, n) { line(add, M.K(r, len(p, q), n || 5), H, p, q, c, lit); }
  function mid(p, q, k) { return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; }
  function part(add, x, y, z, ry, rz) {
    var cz = Math.cos(rz), sz = Math.sin(rz), cy = Math.cos(ry), sy = Math.sin(ry);
    return function (geo, c, lx, ly, lz, lit) { var a = lx * cz - ly * sz, b = lx * sz + ly * cz; add(geo, c, x + a * cy + lz * sy, y + b, z - a * sy + lz * cy, 0, ry, rz, 1, 1, 1, lit); };
  }

  function body(add0) {
    var i, s, f, add = function (geo, c, x, y, z, rx, ry, rz, sx, sy, sz, lit) { add0(geo, c, x + SH, y, z, rx, ry, rz, sx, sy, sz, lit); };
    [[0.6, -0.5, 1.3], [0.86, -1.02, 1.48], [0.98, -1.62, 1.55], [0.84, -2.22, 1.4], [0.55, -2.68, 1.12]].forEach(function (q, n) {
      add(M.S(q[0], 11, 8), n % 2 ? P.deep : P.body, q[1], q[2], 0, 0, 0, 0, 0.55, 0.95, 1);
      add(M.T(q[0] * 0.8, 0.07, 5, 18), P.fire, q[1] - 0.29, q[2], 0, 0, H, 0, 1, 0.97, 1, G);
      add(M.T(q[0] * 0.86, 0.05, 4, 18), P.gold, q[1] - 0.2, q[2], 0, 0, H, 0, 1, 0.97, 1);
      cone(add, [q[1] + 0.08, q[2] + q[0] * 0.82, 0], [q[1] - 0.34, q[2] + q[0] * 0.95 + 0.42, 0], 0.13, P.bone);
      for (var t = -1; t <= 1; t += 2) {
        var k = n * 2 + t + 1, d = 0.3 + q[0] * 0.12, c = part(add, q[1] - 0.02, q[2] + q[0] * 0.66, t * q[0] * 0.55, 0.4 * n, 0.2);
        c(M.B(d, d * 0.8, d), P.junk[k % 7], 0, 0, 0); c(M.B(d * 1.04, d * 0.14, d * 0.7), P.junk[(k + 2) % 7], 0, d * 0.16, 0.03); c(M.B(d * 0.7, d * 0.12, d * 1.05), P.dark, 0.02, -d * 0.12, 0);
        cone(add, [q[1], q[2] + 0.1, t * q[0] * 0.9], [q[1] - 0.2, q[2] + 0.2, t * (q[0] + 0.34)], 0.09, P.bone);
      }
    });
    bar(add, [-2.9, 1.1, 0], [-3.4, 1.55, 0], 0.2, 0.2, P.metal); bar(add, [-3.4, 1.5, 0], [-3.35, 2.2, 0], 0.18, 0.18, P.metal);
    bar(add, [-3.37, 2.15, 0], [-2.95, 2.55, 0], 0.16, 0.16, P.gold); cone(add, [-3.0, 2.52, 0], [-2.4, 2.3, 0], 0.13, P.trim, G);
    add(M.C(0.62, 0.7, 0.95, 8), P.body, 0.25, 1.32, 0, 0, 0, H, 1, 1, 1.05);
    for (i = 0; i < 3; i++) { f = part(add, 0.55 - i * 0.36, 1.92 - i * 0.03, 0, 0, 0.25); f(M.B(0.42, 0.08, 1.05 - i * 0.12), i % 2 ? P.metal : P.red, 0, 0, 0); f(M.B(0.06, 0.1, 1.08 - i * 0.12), P.gold, 0.2, 0.01, 0); }
    for (s = -1; s <= 1; s += 2) for (i = 0; i < 2; i++) {
      var y = 2.55 - i * 0.2, x = -0.25 - i * 0.36;
      pipe(add, [-i * 0.3, 1.7, s * 0.42], [x, y, s * 0.62], 0.09, 0.11, P.dark); pipe(add, [x, y - 0.02, s * 0.62], [x - 0.02, y + 0.05, s * 0.625], 0.09, 0.09, P.fire, G);
    }
    add(M.C(0.3, 0.38, 0.4, 8), P.dark, 0.86, 1.36, 0, 0, 0, H); add(M.S(0.5, 9, 7), P.body, 1.25, 1.42, 0, 0, 0, 0, 1, 0.86, 1);
    f = part(add, 1.6, 1.42, 0, 0, 0.2); f(M.B(0.2, 0.56, 0.62), P.red, 0, 0, 0); f(M.B(0.1, 0.1, 0.66), P.gold, 0.08, 0.2, 0);
    for (s = -1; s <= 1; s += 2) { f(M.B(0.06, 0.13, 0.2), P.trim, 0.11, 0.06, s * 0.17, G); f(M.B(0.06, 0.07, 0.1), P.fire, 0.11, -0.09, s * 0.24, G); }
    var r = 0.36, cx = 1.2, cy = 1.92;
    add(M.C(r * 1.08, r * 0.9, r * 0.42, 10), P.gold, cx, cy, 0); add(M.T(r * 1.04, r * 0.07, 4, 14), P.trim, cx, cy + r * 0.2, 0, H, 0, 0, 1, 1, 1, G);
    for (i = 0; i < 8; i++) {
      var a = i / 8 * PI * 2, ca = Math.cos(a), sa = Math.sin(a), h = (i % 2 ? 0.36 : 0.66) * (1 + 0.28 * ca);
      cone(add, [cx + ca * r * 0.98, cy + r * 0.12, sa * r * 0.98], [cx + ca * r * 1.4, cy + r * 0.12 + h, sa * r * 1.4], r * (i % 2 ? 0.16 : 0.23), P.trim, G, 4);
      if (!(i % 2)) add(M.O(r * 0.13), P.red, cx + ca * r * 1.1, cy, sa * r * 1.1);
    }
  }

  function hip(n, s) { return [LEGS[n][0] + SH, 1.25, s * 0.6]; }
  function leg(add, n, s) {
    var q = LEGS[n], a = [0, 0, 0], k = [q[1] - q[0], 1.1 - n * 0.08, s * 1.02], ft = [q[2] - q[0], -1.2, s * 1.75], m = mid(k, ft, 0.6), b = mid(a, k, 0.5);
    bar(add, a, k, 0.2, 0.26, P.gold); bar(add, [0, 0.22, 0], [k[0], k[1] + 0.12, k[2] - s * 0.1], 0.07, 0.07, P.dark);
    add(M.C(0.2, 0.2, 0.3, 9), P.metal, k[0], k[1], k[2], H, 0, 0); add(M.C(0.12, 0.12, 0.34, 8), P.trim, k[0], k[1], k[2], H, 0, 0, 1, 1, 1, G);
    bar(add, k, m, 0.18, 0.22, P.body); cone(add, m, ft, 0.15, P.steel, '', 6);
    b[1] -= 0.12; var c = mid(b, m, 0.5); pipe(add, b, c, 0.065, 0.065, P.dark); pipe(add, c, m, 0.035, 0.035, P.steel);
  }

  Models.queenM = function () {
    var self = this, legs = [], n, s;
    for (n = 0; n < 3; n++) for (s = -1; s <= 1; s += 2) (function (n, s) { var m = self.build(function (add) { leg(add, n, s); }); m.n = n; m.s = s; m.at = hip(n, s); legs.push(m); })(n, s);
    return {
      main: this.build(function (add) {
        body(add);
        legs.forEach(function (l) { leg(function (geo, c, x, y, z, rx, ry, rz, sx, sy, sz, lit) { add(geo, c, x + l.at[0], y + l.at[1], z + l.at[2], rx, ry, rz, sx, sy, sz, lit); }, l.n, l.s); });
      }),
      walk: { body: this.build(body), legs: legs },
      spin: null, fit: 2.75
    };
  };

  var A = 0.27;
  View3D.queenStep = function (e, c, g, ms, dt) {
    var W = c.walk || (c.walk = { x: e.x, y: e.y, a: e.ang, ph: 0, k: 0, up: 0 });
    var dx = e.x - W.x, dy = e.y - W.y, da = Math.abs(Math.atan2(Math.sin(e.ang - W.a), Math.cos(e.ang - W.a))), way = Math.sqrt(dx * dx + dy * dy), back = dx * Math.cos(e.ang) + dy * Math.sin(e.ang) < -0.3 * way ? -1 : 1;
    W.x = e.x; W.y = e.y; W.a = e.ang;
    if (way > 90) way = 0;
    var go = way + da * ms * 1.6, on = dt > 0 && go / dt > 6;
    W.ph += back * Math.min(go / (4 * A * ms * 1.9), dt * 4.5);
    var ez = Math.min(1, dt * 8);
    W.k += ((on ? 1 : 0) - W.k) * ez; W.up += ((e.qs ? 1 : 0) - W.up) * Math.min(1, dt * 5);
    for (var i = 0; i < c.legs.length; i++) {
      var L = c.legs[i], n = L.userData.n, s = L.userData.s, p = W.ph + ((n + (s > 0 ? 1 : 0)) % 2 ? 0.5 : 0), yaw, lift = 0;
      p -= Math.floor(p);
      if (p < 0.5) yaw = A * (1 - 4 * p); else { yaw = A * (4 * p - 3); lift = Math.sin((p - 0.5) * 2 * PI); }
      yaw *= W.k; lift *= 0.3 * W.k;
      if (n === 0 && W.up > 0.01) { yaw = yaw * (1 - W.up) + W.up * 0.45; lift = lift * (1 - W.up) + W.up * (0.75 + 0.1 * Math.sin(Game.time * 13 + s)); }
      L.rotation.set(-s * lift, s * yaw, 0, 'YXZ');
    }
    g.position.y += ms * (0.035 * W.k * Math.abs(Math.sin(W.ph * 2 * PI)) + 0.02 * (1 - W.k) * Math.sin(Game.time * 1.9));
    g.rotation.z += 0.09 * W.up;
  };
})();
