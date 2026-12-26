(function () {
  'use strict';
  var F = Forest;
  F.K.net = { skew: 0.4, off: 280, keep: 150, dry: 300, cross: 900, share: 700, apart: 340, ramp: 70, bw: 104, lip: 32, max: 360 };

  var unit = function (x, y) { var l = Math.sqrt(x * x + y * y) || 1; return { x: x / l, y: y / l }; };

  F.netEdge = function (gx, gy, east, salt, p, side) {
    var e = this.edge(gx, gy, east, salt, p); if (!e) return null;
    var K = this.K, N = K.net, S = K.cell * World.block, r = World.rng(gx * 5 + (east ? 3 : 1) + salt * 211, gy * 7 - salt * 89), a = (r() - 0.5) * 2 * N.skew;
    if (salt) {
      var w = this.edge(gx, gy, east, 0, K.river);
      if (w) {
        var o = east ? gy * S : gx * S, v = (east ? e.y : e.x) - o, u = (east ? w.y : w.x) - o, s = v < u ? -1 : 1;
        if (Math.abs(v - u) < N.off) { v = u + s * N.off; if (v < S * 0.1 || v > S * 0.9) { s = -s; v = u + s * N.off; } }
        a *= 0.15; if (east) e.y = o + v; else e.x = o + v;
      }
    } else a *= 0.6;
    var tx = east ? Math.cos(a) : Math.sin(a), ty = east ? Math.sin(a) : Math.cos(a);
    return { x: e.x, y: e.y, t: { x: -tx * side, y: -ty * side }, w: K.rw[0] + r() * (K.rw[1] - K.rw[0]) };
  };
  F.netEdges = function (gx, gy, salt, p) {
    var L = [this.netEdge(gx, gy, 1, salt, p, 1), this.netEdge(gx - 1, gy, 1, salt, p, -1), this.netEdge(gx, gy, 0, salt, p, 1), this.netEdge(gx, gy - 1, 0, salt, p, -1)], o = [];
    for (var i = 0; i < 4; i++) if (L[i]) o.push(L[i]);
    return o;
  };

  F.netCurve = function (a, ta, b, tb, step, lat, mea, ph) {
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy) || 1, m = L * 0.9, n = Math.max(2, Math.ceil(L * 1.04 / step)), nx = -dy / L, ny = dx / L, o = [], i;
    for (i = 0; i <= n; i++) {
      var t = i / n, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = (t3 - 2 * t2 + t) * m, h2 = 3 * t2 - 2 * t3, h3 = (t3 - t2) * m;
      var q = Math.sin(t * Math.PI), s = q * q * ((lat || 0) * L + (mea || 0) * L * Math.sin(t * 6.2832) + (ph === undefined ? 0 : 14 * Math.sin(t * 9 + ph)));
      o.push({ x: h0 * a.x + h1 * ta.x + h2 * b.x + h3 * tb.x + nx * s, y: h0 * a.y + h1 * ta.y + h2 * b.y + h3 * tb.y + ny * s });
    }
    o[0].x = a.x; o[0].y = a.y; o[n].x = b.x; o[n].y = b.y;
    return o;
  };

  F.netField = function (W, gx, gy) {
    var S = this.K.cell * World.block, g = 40, pad = 160, n = Math.ceil((S + pad * 2) / g) + 1, a = new Float32Array(n * n).fill(340), x0 = gx * S - pad, y0 = gy * S - pad, k, i, j;
    for (k = 0; k < W.length; k++) {
      var q = W[k], R = q.r + 340, i0 = Math.max(0, Math.ceil((q.x - R - x0) / g)), i1 = Math.min(n - 1, Math.floor((q.x + R - x0) / g)), j0 = Math.max(0, Math.ceil((q.y - R - y0) / g)), j1 = Math.min(n - 1, Math.floor((q.y + R - y0) / g));
      for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) {
        var dx = x0 + i * g - q.x, dy = y0 + j * g - q.y, v = a[j * n + i] + q.r;
        if (v > 0 && dx * dx + dy * dy < v * v) a[j * n + i] = Math.sqrt(dx * dx + dy * dy) - q.r;
      }
    }
    return { a: a, n: n, g: g, x: x0, y: y0 };
  };
  F.netClear = function (f, x, y) {
    var u = U.clamp((x - f.x) / f.g, 0, f.n - 1.001), v = U.clamp((y - f.y) / f.g, 0, f.n - 1.001), i = Math.floor(u), j = Math.floor(v), k = j * f.n + i, a = f.a;
    u -= i; v -= j;
    return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + f.n] * (1 - u) + a[k + f.n + 1] * u) * v;
  };
  F.netCost = function (f, P) {
    var N = this.K.net, c = 0, n = 0, w = 0, run = 0, i, a = 0, px = 0, py = 0;
    for (i = 0; i < P.length; i++) {
      var p = P[i], d = this.netClear(f, p.x, p.y), L = 0;
      if (i) {
        var dx = p.x - P[i - 1].x, dy = p.y - P[i - 1].y; L = Math.sqrt(dx * dx + dy * dy) || 1; c += L;
        if (i > 1) { a = Math.acos(U.clamp((dx * px + dy * py) / L, -1, 1)); if (a > 0.45) c += (a - 0.45) * 500; }
        px = dx / L; py = dy / L;
      }
      if (d < 0) { if (!run) n++; run += L || 1; w = Math.max(w, run); c += L * (run > 160 ? 14 : 3); } else { run = 0; if (d < N.keep) c += L * 2 * (1 - d / N.keep); }
    }
    return { c: c + n * N.cross, n: n, w: w };
  };

  F.netHub = function (f, pe, hub, gx, gy, a0) {
    var N = this.K.net, S = this.K.cell * World.block, best = null, bc = 1e12, i, j, k;
    for (i = 0; i < 12; i++) for (j = 0; j < 4; j++) {
      var a = a0 + i * Math.PI / 6, R = 330 + j * 130, x = hub.x + Math.cos(a) * R, y = hub.y + Math.sin(a) * R;
      if (x < (gx + 0.15) * S || x > (gx + 0.85) * S || y < (gy + 0.15) * S || y > (gy + 0.85) * S) continue;
      var d = this.netClear(f, x, y), c = Math.max(0, N.dry - d) * 12, L = [];
      for (k = 0; k < pe.length; k++) {
        var P = [], n = Math.max(3, Math.ceil(U.dist(pe[k].x, pe[k].y, x, y) / 70)), q;
        for (q = 0; q <= n; q++) P.push({ x: U.lerp(pe[k].x, x, q / n), y: U.lerp(pe[k].y, y, q / n) });
        c += this.netCost(f, P).c; L.push(Math.atan2(pe[k].y - y, pe[k].x - x));
      }
      for (k = 0; k < L.length; k++) for (q = 0; q < k; q++) { var g = Math.abs(Math.atan2(Math.sin(L[k] - L[q]), Math.cos(L[k] - L[q]))); c += L.length === 2 ? (Math.PI - g) * 260 : Math.max(0, 0.9 - g) * 700; }
      if (c < bc) { bc = c; best = { x: x, y: y }; }
    }
    return best || { x: hub.x, y: hub.y };
  };

  F.netWay = function (E, H, V, lat, ph) {
    var P = [], a = E, ta = E.t, i, j, L;
    for (i = 0; i < V.length; i++) {
      var v = V[i], A = { x: v.x - v.t.x * v.h, y: v.y - v.t.y * v.h }, B = { x: v.x + v.t.x * v.h, y: v.y + v.t.y * v.h };
      L = this.netCurve(a, ta, A, v.t, 60, 0, 0);
      for (j = P.length ? 1 : 0; j < L.length; j++) P.push(L[j]);
      for (j = 1; j < 4; j++) P.push({ x: U.lerp(A.x, B.x, j / 4), y: U.lerp(A.y, B.y, j / 4) });
      P.push(B); a = B; ta = v.t;
    }
    L = this.netCurve(a, ta, H, unit(H.x - a.x, H.y - a.y), 60, lat, 0, V.length ? undefined : ph);
    for (j = P.length ? 1 : 0; j < L.length; j++) P.push(L[j]);
    return P;
  };
  F.netPath = function (W, f, D, arms, E, H, lat, ph, used) {
    var N = this.K.net, best = null, i, j, k, self = this;
    var go = function (V, l) {
      var P = self.netWay(E, H, V, l, ph), c = self.netCost(f, P), q, u, own = V.length && V[V.length - 1].own;
      for (q = 1; q < P.length && !own; q++) if (U.dist2(P[q].x, P[q].y, H.x, H.y) > 160000) for (u = 0; u < D.length; u++) if (self.pathD2(D[u], P[q].x, P[q].y) < 40000) c.c += 90;
      for (q = 0; q < V.length; q++) { if (V[q].own) c.c -= N.share; else for (u = 0; u < used.length; u++) if (U.dist(V[q].x, V[q].y, used[u].x, used[u].y) < N.apart) c.c += N.cross; }
      if (!best || c.c < best.c) best = { P: P, c: c.c, n: c.n, w: c.w, V: V };
    };
    if (!W.length) return this.netWay(E, H, [], lat, ph);
    var B = [lat, 0, 0.12, -0.12, 0.25, -0.25, 0.38, -0.38];
    for (i = 0; i < B.length; i++) go([], B[i]);
    if (!best.n) return best.P;
    var X = [];
    for (i = 0; i < arms.length; i++) {
      var A = arms[i], st = Math.max(2, Math.round(A.length / 9));
      for (j = 2; j < A.length - 2; j += st) {
        var p = A[j]; if (!this.wetIn(W, p.x, p.y, 0)) continue;
        var t = unit(A[j + 1].x - A[j - 1].x, A[j + 1].y - A[j - 1].y), s = -t.y * (H.x - E.x) + t.x * (H.y - E.y) < 0 ? -1 : 1;
        X.push({ x: p.x, y: p.y, t: { x: -t.y * s, y: t.x * s }, h: p.r + N.ramp, arm: i });
      }
    }
    for (i = 0; i < used.length; i++) { var q = used[i], sg = q.t.x * (H.x - E.x) + q.t.y * (H.y - E.y) < 0 ? -1 : 1; X.push({ x: q.x, y: q.y, t: { x: q.t.x * sg, y: q.t.y * sg }, h: q.h, arm: q.arm, own: q.own || q }); }
    for (i = 0; i < X.length; i++) go([X[i]], 0);
    if (best.n > 1 || best.w > 200) for (i = 0; i < X.length; i += 2) for (j = 0; j < X.length; j += 2) if (X[i].arm !== X[j].arm && U.dist2(X[i].x, X[i].y, X[j].x, X[j].y) > 90000) go([X[i], X[j]], 0);
    for (k = 0; k < best.V.length; k++) if (!best.V[k].own) used.push(best.V[k]);
    return best.P;
  };

  F.netBridges = function (d, W) {
    var i, j, k;
    for (i = 0; i < d.paths.length; i++) {
      var P = d.paths[i], a = null, z = null;
      for (j = 0; j < P.length - 1; j++) {
        var p = P[j], q = P[j + 1], n = Math.max(1, Math.ceil(U.dist(p.x, p.y, q.x, q.y) / 6));
        for (k = 0; k < n; k++) {
          var x = U.lerp(p.x, q.x, k / n), y = U.lerp(p.y, q.y, k / n);
          if (this.wetIn(W, x, y, 0)) { if (!a) a = { x: x, y: y }; z = { x: x, y: y }; } else if (a) { this.netBridge(d, a, z); a = null; }
        }
      }
    }
  };
  F.netBridge = function (d, a, z) {
    var N = this.K.net, L = U.dist(a.x, a.y, z.x, z.y), x = (a.x + z.x) / 2, y = (a.y + z.y) / 2, i;
    if (L < 14 || L > N.max) return;
    for (i = 0; i < d.bridges.length; i++) if (U.dist(d.bridges[i].x, d.bridges[i].y, x, y) < 60) return;
    var lip = N.lip + (this.bioAt(x, y).summer > 0.4 ? 38 : 0);
    d.bridges.push({ x: x, y: y, a: Math.atan2(z.y - a.y, z.x - a.x), L: L + lip * 2, w: N.bw });
  };

  F.waters = {};
  F.netWater = function (gx, gy) {
    var key = gx + ':' + gy, d = this.waters[key]; if (d) return d;
    var K = this.K, S = K.cell * World.block, r = World.rng(gx * 13 + 5, gy * 29 - 11), i, j; d = this.waters[key] = { pools: [], arms: [], hub: null };
    var hub = { x: (gx + 0.32 + r() * 0.36) * S, y: (gy + 0.32 + r() * 0.36) * S };
    var rv = this.netEdges(gx, gy, 0, K.river), rw = K.rw[0] + r() * (K.rw[1] - K.rw[0]); d.hub = hub;
    if (rv.length) {
      var lakeR = rv.length !== 2 || r() < 0.3 ? K.lake[0] + r() * (K.lake[1] - K.lake[0]) : 0;
      for (i = 0; i < rv.length; i++) {
        var E = rv[i], to = lakeR ? hub : rv[1 - i], pts = this.netCurve(E, E.t, hub, unit(to.x - E.x, to.y - E.y), rw * 0.8, (r() - 0.5) * 0.3, (r() - 0.5) * 0.24, r() * 6);
        for (j = 0; j < pts.length; j++) { pts[j].r = U.lerp(E.w, rw, j / (pts.length - 1)) * (0.98 + 0.12 * Math.sin(j * 0.55 + i * 2) * Math.sin(j / (pts.length - 1) * Math.PI)); d.pools.push(pts[j]); }
        d.arms.push(pts);
      }
      if (lakeR) {
        d.pools.push({ x: hub.x, y: hub.y, r: lakeR });
        for (i = 0; i < 4; i++) {
          var la = r() * 6.28, ld = lakeR * (0.45 + r() * 0.35);
          d.pools.push({ x: hub.x + Math.cos(la) * ld, y: hub.y + Math.sin(la) * ld, r: lakeR * (0.45 + r() * 0.3) });
        }
      }
      d.pools = d.pools.filter(function (q) { return Math.sqrt(q.x * q.x + q.y * q.y) > K.clear + q.r; });
    }
    return d;
  };
  F.netCell = function (gx, gy) {
    if (!this.nCells) this.waters = {};
    var K = this.K, S = K.cell * World.block, r = World.rng(gx * 17 - 3, gy * 23 + 41), i, j, k, w = this.netWater(gx, gy), W = w.pools.slice(), near = 200;
    var d = { pools: w.pools, paths: [], bridges: [], glade: null, gx: gx, gy: gy, bases: null };
    for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) if (i || j) {
      var L = this.netWater(gx + i, gy + j).pools;
      for (k = 0; k < L.length; k++) if (L[k].x > gx * S - near && L[k].x < (gx + 1) * S + near && L[k].y > gy * S - near && L[k].y < (gy + 1) * S + near) W.push(L[k]);
    }
    var pe = this.netEdges(gx, gy, 1, K.path), a0 = r() * 6.28, f = W.length && pe.length ? this.netField(W, gx, gy) : null, ph = f ? this.netHub(f, pe, w.hub, gx, gy, a0) : w.hub, used = [];
    for (i = 0; i < pe.length; i++) d.paths.push(this.netPath(W, f, d.paths, w.arms, pe[i], ph, (r() - 0.5) * 0.36, r() * 6, used));
    if (pe.length && r() < K.glade && !this.wetIn(d.pools, ph.x, ph.y, K.gladeR)) d.glade = { x: ph.x, y: ph.y, r: K.gladeR * (0.85 + r() * 0.3) };
    if (W.length) this.netBridges(d, W);
    return d;
  };

  World.bridges = [];
  F.onBridge = function (L, x, y, pad) {
    for (var i = 0; i < L.length; i++) {
      var b = L[i], dx = x - b.x, dy = y - b.y; if (dx * dx + dy * dy > 90000) continue;
      if (b.c === undefined) { b.c = Math.cos(b.a); b.s = Math.sin(b.a); }
      if (Math.abs(dx * b.c + dy * b.s) < b.L / 2 + pad && Math.abs(dy * b.c - dx * b.s) < b.w / 2 + pad) return true;
    }
    return false;
  };
  F.wetRoad = function (wet, x, y) { return this.wetIn(wet, x, y, 0) && !(wet.br && wet.br.length && this.onBridge(wet.br, x, y, 0)); };

  F.drawRoads = function (ctx) {
    var p = Game.player; if (!p) return;
    var A = this.around(Math.floor(p.x / World.block), Math.floor(p.y / World.block)), i, j, k;
    ctx.save(); ctx.strokeStyle = 'rgba(150,112,72,0.3)'; ctx.lineWidth = 104; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath();
    for (i = 0; i < A.length; i++) for (j = 0; j < A[i].paths.length; j++) { var P = A[i].paths[j]; for (k = 0; k < P.length; k++) if (k) ctx.lineTo(P[k].x, P[k].y); else ctx.moveTo(P[k].x, P[k].y); }
    ctx.stroke(); ctx.restore();
  };
  F.drawBridges = function (ctx) {
    var L = World.bridges, i, j;
    for (i = 0; i < L.length; i++) {
      var b = L[i]; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
      ctx.fillStyle = '#4a3826'; ctx.fillRect(-b.L / 2, -b.w * 0.45, b.L, b.w * 0.9);
      ctx.fillStyle = '#8a6a48'; for (j = 0; j < 12; j++) ctx.fillRect(-b.L / 2 + b.L * (j + 0.08) / 12, -b.w * 0.44, b.L * 0.84 / 12, b.w * 0.88);
      ctx.fillStyle = b.el ? '#ffd23a' : '#5c6650'; ctx.fillRect(-b.L / 2, -b.w / 2, b.L, 6); ctx.fillRect(-b.L / 2, b.w / 2 - 6, b.L, 6);
      ctx.restore();
    }
  };

  var X = F.V;
  X.bridgeM = function () {
    var M = Models, B = M.B, W = F.K.net.bw, y = function (h) { return h / W; };
    return M.build(function (a) {
      var flat = function (x0, x1, z0, z1, h, c) { a(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), c, (x0 + x1) / 2, y(h), (z0 + z1) / 2); };
      var T = ['#8a6b4a', '#7c5e40', '#957653', '#70543a', '#86684a'], i, s;
      flat(-0.5, 0.5, -0.47, 0.47, 0.87, '#2b241c');
      for (i = 0; i < 16; i++) { var j = (i * 7 % 5 - 2) * 0.006; flat(-0.5 + (i + 0.07) / 16, -0.5 + (i + 0.93) / 16, -0.455 + j, 0.455 + j, 0.94 + (i % 3) * 0.02, T[i * 3 % 5]); }
      for (s = -1; s <= 1; s += 2) {
        for (i = 0; i < 4; i++) flat(-0.49 + i * 0.245, -0.49 + i * 0.245 + 0.238, s * 0.21 - 0.075, s * 0.21 + 0.075, 1.05, i % 2 ? '#6d7568' : '#78806f');
        a(B(1, y(5), 0.05), '#59634a', 0, y(2.5), s * 0.475);
        a(B(1, y(1.4), 0.03), '#7c8766', 0, y(5.6), s * 0.475);
        for (i = -1; i <= 1; i += 2) {
          a(B(0.035, y(13), 0.062), '#3a4034', i * 0.48, y(6.5), s * 0.475);
          a(B(0.047, y(4), 0.07), '#f0a83a', i * 0.48, y(9.5), s * 0.475);
          a(B(0.17, y(4), 0.13), '#4f5b48', i * 0.17, y(2), s * 0.545);
          a(B(0.13, y(1), 0.09), '#6e7b60', i * 0.17, y(4.4), s * 0.545);
          a(B(0.11, y(3), 0.05), '#434d3d', i * 0.17, y(1.5), s * 0.63);
        }
      }
    }).geo;
  };
  var deco0 = X.deco, KEEP = /^f_(rim|rimb|trunk\d+)$/, OVER = /^f_(floe|pad|leaf|reed)$/;
  X.deco = function (cx, cy, res, r) {
    deco0.call(this, cx, cy, res, r);
    var c = World.chunk(cx, cy), B = c.wet && c.wet.br, i;
    if (B && B.length) {
      res.near = res.near.filter(function (q) { return KEEP.test(q.k) || !F.onBridge(B, q.x, q.y, Math.min(10, q.s * 0.6)); });
      res.props = res.props.filter(function (q) { return !OVER.test(q.k) || !F.onBridge(B, q.x, q.y, Math.min(12, q.s)); });
      for (i = 0; i < c.bridges.length; i++) { var b = c.bridges[i]; res.props.push({ k: 'f_bridge', x: b.x, y: b.y, a: b.a, s: b.L, sq: b.w, dy: 0, c: Models.color('#ffffff') }); }
    }
    return res;
  };
})();
