(function () {
  var F = Forest, X = F.V, TAU = Math.PI * 2;

  F.inDome = function (x, y) {
    var D = this.domes, r2 = this.K.barrier.r * this.K.barrier.r, i;
    for (i = 0; i < D.length; i++) if (!D[i].dead && U.dist2(x, y, D[i].x, D[i].y) <= r2) return true;
    return false;
  };
  F.domeLit = function (q) {
    var D = this.domes, R = this.K.barrier.r * 2, S = [q], i, j;
    q.domeHit = Game.time;
    for (i = 0; i < S.length; i++) for (j = 0; j < D.length; j++) if (S.indexOf(D[j]) < 0 && U.dist2(S[i].x, S[i].y, D[j].x, D[j].y) < R * R) { D[j].domeHit = Game.time; S.push(D[j]); }
  };
  F.K.barrier.seg = 40;
  F.domeEdge = function (e, fn) {
    var D = this.domes, R = this.K.barrier.r, N = this.K.barrier.seg, O = [], i, j, a, x, y, x0, y0, q, on;
    for (i = 0; i < D.length; i++) if (D[i] !== e && !D[i].dead && U.dist2(e.x, e.y, D[i].x, D[i].y) < 4 * R * R) O.push(D[i]);
    if (!O.length || !fn) return O.length;
    x0 = e.x + R; y0 = e.y;
    for (i = 1; i <= N; i++) {
      a = i / N * TAU; x = e.x + Math.cos(a) * R; y = e.y + Math.sin(a) * R; on = true;
      for (j = 0; j < O.length && on; j++) { q = O[j]; if (U.dist2((x + x0) / 2, (y + y0) / 2, q.x, q.y) < (R - 2) * (R - 2)) on = false; }
      if (on) fn(x0, y0, x, y);
      x0 = x; y0 = y;
    }
    return O.length;
  };

  F.K.crush = { walk: { barricade: 1, sluice: 1, teleport: 1, blackout: 1 }, pad: 22, every: 0.5 };
  F.crT = 0;
  F.crushTick = function (dt) {
    var K = this.K.crush, L = Game.enemies, N = World.near, i, j, e, w, R;
    if ((this.crT -= dt) > 0) return;
    this.crT = 0.12;
    for (i = 0; i < L.length; i++) {
      e = L[i];
      if (!e.boss || e.dead || e.air || !e.bd || !K.walk[e.bd.id] || e.state !== 'fight') continue;
      R = e.r + K.pad;
      for (j = 0; j < N.length; j++) {
        w = N[j];
        if (w.kind !== 'trunk' || U.dist(w.x + w.w / 2, w.y + w.h / 2, e.x, e.y) > R + (w.rw ? w.rw.m : w.w / 2)) continue;
        this.hyClear(e, R); this.crT = K.every; FX.shake(3);
        break;
      }
    }
  };
  X.meltFor = function (cx, cy) {
    var L = Game.enemies, M = this.U.fB.value, n = 0, i, e;
    for (i = 0; i < L.length && n < 2; i++) {
      e = L[i];
      if (!(e.boss || e.mini) || e.dead || e.zz || e.state === 'sleep' || U.dist2(e.x, e.y, cx, cy) > 1100 * 1100) continue;
      M[n++].set(e.x, e.y, e.air ? e.r * 2.1 : e.r * 1.5);
    }
    for (; n < 2; n++) M[n].set(0, 0, 0);
  };

  X.hovM = function (type, v) {
    var self = this, B = Models.B, d = Enemies.defs[type];
    return this.crowdM(type, d, function (a) {
      var s, i;
      if (v === 1) {
        for (s = -1; s <= 1; s += 2) for (i = -1; i <= 1; i += 2) { a.cy(6, 0.2, 0.3, 0.2, '#59646e', i * 0.62, 0.36, s * 0.56, 0); a.cy(6, 0.17, 0.17, 0.05, '#3ff2dc', i * 0.62, 0.25, s * 0.56, 0, 'glow'); }
        return;
      }
      a.s(self.nose(2.3, 0.9, 0.7, 0.25), self.nose(2.75, 1.42, 0.8, 0.22), 0.5, '#e9edf0', 0.1, 0.24, 0);
      a.s(self.nose(2.79, 1.46, 0.8, 0.22), 0, 0.1, '#2f7fd0', 0.1, 0.5, 0, 3);
      for (s = -1; s <= 1; s += 2) { a.cx(6, 0.13, 0.13, 0.4, '#353b42', -1.2, 0.42, s * 0.38, 0); a.g(B(0.12, 0.1, 0.16), s > 0 ? '#ff4a3a' : '#4aa8ff', 0.62, 0.6, s * 0.44); }
    });
  };
  X.hovBatches = function (V, add) {
    var B = View3D.Batch, self = this;
    var mk = function (g, n) { var b = add(new B(g.geo, V.matLit, n, true)); b.mesh.castShadow = true; b.mesh.renderOrder = 2; if (g.glow) add(new B(g.glow, V.matGlow, n, false, b)).mesh.renderOrder = 2; return b; };
    this.hov = { link: mk(self.hovM('link', 1), 40), shellback: mk(self.hovM('shellback', 1), 12), boat: mk(self.hovM('link', 2), 40) };
    this.domL = add(View3D.makeStrips(240, THREE.NormalBlending, 5));
  };
  X.LIFT = 15;
  X.hovY = 0;
  X.hovOf = function (V, e, t) {
    var H = this.hov, k, r = e.r, q;
    this.hovY = 0;
    if (!H || !(e.lk || e.chain)) { e.hvT = 0; return null; }
    if (e.lk && e.lkIn) {
      if (!H[e.type]) return null;
      if (!e.hvT) e.hvT = t;
      k = Math.min(1, (t - e.hvT) / 0.6); k = k * k * (3 - 2 * k);
      this.hovY = k * (this.LIFT + 2.5 * Math.sin(t * 2.1));
      q = V.glows.put(e.x, 1, e.y, 0, r * 2, 1, r * 2);
      V.glows.disc(q, this.cHv || (this.cHv = Models.color('#3ff2dc')), 0, 1.5, 1, 0.55 * k);
      return H[e.type];
    }
    e.hvT = 0;
    if (e.type !== 'link' || !F.poolAt(e.x, e.y, 2)) return null;
    this.hovY = Math.sin(t * 2.3 + e.phase) * 1.4 - 2;
    q = V.rings.put(e.x, 1.4, e.y, 0, r * 1.3, 1, r * 1.3);
    if (q >= 0) V.rings.disc(q, this.cFo || (this.cFo = Models.color('#e8fbff')), 0.3, 0, 0.1, 0.35);
    if (e.vx || e.vy) {
      k = Math.sqrt(e.vx * e.vx + e.vy * e.vy); var c = e.vx / k, s = e.vy / k, wl = r * 3.4;
      q = V.strips.line(e.x - c * r * 0.8, e.y - s * r * 0.8, e.x - c * (r * 0.8 + wl), e.y - s * (r * 0.8 + wl), r * 1.1, 1.2);
      V.strips.strip(q, this.cFo, wl, -wl * 0.8, 1, 0.5);
    }
    return H.boat;
  };
})();
