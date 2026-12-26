
Forest.skN = {
  snare: { cd: function () { return 7; }, n: function (L) { return L >= 5 ? 3 : (L >= 3 ? 2 : 1); }, R: function (L) { return 84 + 6 * L; },
    dmg: function (L) { return 35 + 25 * L; }, hold: 4, tell: 0.3, out: 0.4, in: 0.84, near: [50, 520], wait: 0.5, c: '#ffd27d',
    barb: { r: 40, life: 4, hold: 0.7, gap: 1.2, dmg: function (L) { return 30 + 18 * L; }, cap: 14 } },
  liftoff: { cd: function (L) { return 4 - 0.2 * (L - 1); }, n: function (L) { return L >= 5 ? 3 : (L >= 3 ? 2 : 1); }, r: 28, R: function (L) { return 74 + 6 * L; }, dmg: function (L) { return 60 + 40 * L; },
    T: 1, h: 92, gunK: 2, back: 36, fan: 0.95, arm: 0.25, fuse: 0.25, life: 12, cap: 14, c: '#7fe6ff', blast: { R: 170, k: 0.55, push: 520 },
    over: { n: 3, gap: 0.8, wave: function (L) { return 20 + 16 * L; }, r: 70 } },
  plasma: { cd: function () { return 6; }, sp: 105, turn: 1.6, life: function (L) { return 5 + 0.3 * L; }, reach: function (L) { return 140 + 10 * L; },
    dmg: function (L) { return 11 + 11 * L; }, tick: 0.4, n: 3, h: 30, r: 16, c: '#8f6bff', c2: '#e6dcff',
    fuse: { pull: 900, sp: 260, max: 3, kD: 1.3, kS: 1.3, lifeK: 1.7, c: '#ff8ad8' } },
  stealth: { cd: function (L) { return 15 - L; }, first: 2.5, t: function (L) { return 1.75 + 0.25 * L; }, k: function (L) { return 2.25 + 0.25 * L; },
    win: 0.6, near: 520, touch: 44, c: '#7fe7ff', co: '#ff8a4a', amb: { add: 0.3, max: 4 } },
  zenit: { big: 0.2, every: 4, sp: 620, h: 84, R: function (L) { return 74 + 6 * L; }, air: function (L) { return 30 + 20 * L; }, n: function (L) { return L >= 5 ? 5 : (L >= 3 ? 4 : 3); }, dmg: function (L) { return 12 + 18 * L; },
    out: 52, fall: 0.35, r: 54, c: '#ff9d3c', c2: '#ffe2a0', rain: { n: 6, seek: 300, T: 0.5 } },
  twin: { k: function (L) { return [0, 0.33, 0.66, 1][L] || 0; }, slow: 0.6, c: '#ffd27d' },
  locator: { rng: function (L) { return [0, 0.18, 0.32, 0.45][L] || 0; }, rate: function (L) { return [0, 0.12, 0.22, 0.32][L] || 0; }, c: '#5aa8ff' },
  wreck: { dmg: function (L) { return [0, 60, 105, 155][L] || 0; }, R: function (L) { return 92 + 14 * L; }, T: 0.5, boss: 0.5, max: 24, stun: function (L) { return 0.6 + 0.2 * L; }, bolts: 8, c: '#8fd8ff' },
  cover: { k: function (L) { return [0, 0.1, 0.16, 0.22][L] || 0; }, R: 80, c: '#8dff7a' },
  rover: { k: function (L) { return [0, 0.15, 0.25, 0.35][L] || 0; }, t: 4, c: '#d6f26a' }
};

Forest.sks = []; Forest.sk = {};
Forest.skAdd = function (s) { this.sks.push(s); this.sk[s.id] = s; };
Forest.tossed = [];
Forest.skClean = function () { this.tossed.length = 0; for (var i = 0; i < this.sks.length; i++) this.sks[i].reset(); };
Forest.skStep = function (p, dt, cdt, k, mute) {
  for (var i = 0; i < this.sks.length; i++) { var s = this.sks[i], L = p.skills[s.id] || 0; if (L || (s.busy && s.busy())) s.step(p, L, k, cdt, mute, dt); }
};

Forest.skStay = function (e) {
  return !!(e.boss || e.mini || e.air || e.hop || e.sub || e.lk || e.chain || e.net > 0 || e.lift > 0 || e.kon || e.def.nest || e.def.pylon || e.def.dummy || e.def.air || e.def.mb || e.def.tpg);
};
Forest.skFoe = function (e) { return !(e.dead || e.zz || e.calm || e.sub || e.inv || e.def.decoy); };
Forest.skNear = function (x, y, R) {
  var q = this._skq || (this._skq = []), out = this._sko || (this._sko = []), i, e;
  out.length = 0;
  Game.grid.query(x, y, R + 40, q);
  for (i = 0; i < q.length; i++) { e = q[i]; if (e.dead || e.zz || e.calm || e.air) continue; var rr = R + e.r * 0.5; if (U.dist2(x, y, e.x, e.y) < rr * rr) out.push(e); }
  return out;
};
Forest.skDense = function (p, n0, n1, R, cand, avoid, gap) {
  var list = Game.enemies, n = list.length, near = this._skd || (this._skd = []), best = null, bs = 0, tried = 0, i, j;
  var step = Math.max(1, Math.floor(n / (cand * 2))), VW = Game.w / Game.scale, VH = Game.h / Game.scale;
  for (i = 0; i < n && tried < cand; i += step) {
    var e = list[i], d2 = U.dist2(p.x, p.y, e.x, e.y);
    if (!this.skFoe(e) || e.air || e.hid || d2 < n0 * n0 || d2 > n1 * n1 || this.hyNo(e)) continue;
    if (Math.abs(e.x - p.x) > VW * 0.5 || Math.abs(e.y - p.y) > VH * 0.5) continue;
    for (j = 0; j < avoid.length; j++) if (U.dist2(avoid[j].x, avoid[j].y, e.x, e.y) < gap * gap) break;
    if (j < avoid.length) continue;
    tried++;
    Game.grid.query(e.x, e.y, R * 0.8, near);
    var s = near.length + (e.boss ? 1.5 : 0) + 0.5 * (1 - d2 / (n1 * n1));
    if (s > bs) { bs = s; best = e; }
  }
  return best;
};

Forest.toss = function (e, T, h, q) {
  e.air = 1; e.toss = T; e.lift = 0.01; e.frz = Math.max(e.frz || 0, 0.1);
  q.e = e; q.t = 0; q.T = T; q.h = h;
  this.tossed.push(q);
};
Forest.skTick = function (dt) {
  for (var i = this.tossed.length - 1; i >= 0; i--) {
    var q = this.tossed[i], e = q.e, k;
    if (e.dead) { this.tossed.splice(i, 1); continue; }
    q.t += dt; k = q.t / q.T;
    if (k < 1) { e.toss = q.T - q.t + 0.001; e.lift = Math.max(0.01, 4 * q.h * k * (1 - k)); e.frz = Math.max(e.frz, 0.1); continue; }
    this.tossed.splice(i, 1);
    e.toss = 0; e.air = 0; e.lift = 0;
    if (q.by) q.by.land(q, e);
  }
};
Forest.airK = function (e) { return e.toss > 0 ? this.skN.liftoff.gunK : 1; };

Forest.skAdd({
  id: 'snare', tags: ['step'], list: [], barbs: [],
  reset: function () { this.list.length = this.barbs.length = 0; },
  busy: function () { return this.list.length || this.barbs.length; },
  step: function (p, L, k, cdt, mute, dt) {
    var N = Forest.skN.snare, T = this.list, i, j, o, e;
    if (L && !mute && (p.snareCd = (p.snareCd === undefined ? 1.5 : p.snareCd) - cdt) <= 0) p.snareCd = this.cast(p, L) ? N.cd(L) : N.wait;
    for (i = T.length - 1; i >= 0; i--) {
      o = T[i]; o.t += dt;
      if (o.s === 0) { if (o.t >= N.tell) this.shut(p, o, k); continue; }
      if (o.s === 1) {
        for (j = o.held.length - 1; j >= 0; j--) {
          e = o.held[j];
          if (!e.dead) { e.skT = Game.time + 0.1; continue; }
          o.held.splice(j, 1);
          if (p.evo.snare) this.barb(e.x, e.y, o.L);
        }
        if (o.t >= N.hold) { o.s = 2; o.t = 0; o.held.length = 0; Snd.play('latch', true); }
        else if ((o.look -= dt) <= 0) { o.look = 0.1; if (this.grab(p, o, k, true)) { o.jt = Game.time; Snd.play('anchorHit'); } }
        continue;
      }
      if (o.t >= N.out) T.splice(i, 1);
    }
    if (this.barbs.length) this.stepBarbs(dt, k);
  },
  cast: function (p, L) {
    var N = Forest.skN.snare, n = N.n(L), R = N.R(L) * p.st.radius, P = [], i, e;
    for (i = 0; i < n; i++) {
      e = Forest.skDense(p, N.near[0], N.near[1], R, 24, P, R * 1.7);
      if (!e) break;
      var o = { x: e.x + e.vx * N.tell, y: e.y + e.vy * N.tell, R: R, L: L, t: 0, s: 0, a: i * 0.4, held: [], hit: [], look: 0.1, jt: -9 };
      P.push(o); this.list.push(o);
    }
    if (P.length) Snd.play('latch');
    return P.length;
  },
  shut: function (p, o, k) {
    var N = Forest.skN.snare, j, a;
    o.s = 1; o.t = 0;
    this.grab(p, o, k);
    World.damageArea(o.x, o.y, o.R, N.dmg(o.L) * k);
    for (j = 0; j < 6; j++) { a = o.a + (j + 0.5) * Math.PI / 3; FX.burst(o.x + Math.cos(a) * o.R * 0.86, o.y + Math.sin(a) * o.R * 0.86, 3, '#c6b08c', 130, 0.7, 8); }
    FX.burst(o.x, o.y, 9, N.c, 260, 0.35, 3);
    FX.ring(o.x, o.y, o.R * 1.35, o.R * 0.92, '#fff1cf', 0.22, 5, true);
    FX.shake(3);
    Snd.play('gaffSlam'); Snd.play('buddyBreak');
  },
  grab: function (p, o, k, late) {
    var N = Forest.skN.snare, A = Forest.skNear(o.x, o.y, late ? o.R * N.in : o.R).slice(), dmg = N.dmg(o.L) * k, n = 0, i, e;
    for (i = 0; i < A.length; i++) {
      e = A[i];
      if (o.hit.indexOf(e) >= 0) continue;
      o.hit.push(e); n++;
      if (!Forest.skStay(e)) { o.held.push(e); e.frz = Math.max(e.frz || 0, N.hold - o.t); e.skT = Game.time + 0.15; e.snT = Game.time; }
      Enemies.damage(e, dmg, false, o.x, o.y, 0);
      if (late) FX.spray(e.x, e.y, Math.atan2(o.y - e.y, o.x - e.x), 3, N.c, 180);
    }
    return n;
  },
  barb: function (x, y, L) {
    var B = Forest.skN.snare.barb;
    if (this.barbs.length >= B.cap) this.barbs.shift();
    this.barbs.push({ x: x, y: y, L: L, t: 0, a: x + y });
  },
  stepBarbs: function (dt, k) {
    var B = Forest.skN.snare.barb, i, j, b, A, e;
    for (i = this.barbs.length - 1; i >= 0; i--) {
      b = this.barbs[i];
      if ((b.t += dt) >= B.life) { this.barbs.splice(i, 1); continue; }
      A = Forest.skNear(b.x, b.y, B.r);
      for (j = 0; j < A.length; j++) {
        e = A[j];
        if (e.barbU > Game.time) continue;
        e.barbU = Game.time + B.gap;
        if (!Forest.skStay(e)) { e.frz = Math.max(e.frz || 0, B.hold); e.skT = Game.time + B.hold; }
        Enemies.damage(e, B.dmg(b.L) * k, false, b.x, b.y, 0);
        FX.spray(e.x, e.y, Math.atan2(e.y - b.y, e.x - b.x), 3, Forest.skN.snare.c, 160);
        Snd.play('tireHit');
      }
    }
  },
  build: function (V, add, P) {
    var M = Models, X = Forest.V, TAU = Math.PI * 2;
    var frame = M.build(function (raw) {
      var a = X.kit(raw), i, q, x, y;
      for (i = 0; i < 6; i++) {
        q = (i + 0.5) * TAU / 6; x = Math.cos(q) * 86.6; y = Math.sin(q) * 86.6;
        a(M.B(98, 9, 15), '#414c56', x, 4.5, y, 0, -(q + TAU / 4), 0); a(M.B(90, 3, 6), '#8795a1', x * 0.97, 10, y * 0.97, 0, -(q + TAU / 4), 0);
        q = i * TAU / 6; x = Math.cos(q) * 98; y = Math.sin(q) * 98;
        a.cy(6, 12, 10.5, 13, '#2f373f', x, 6.5, y); a.cy(6, 5.5, 4.5, 4, '#ffd27d', x, 14, y, 0, 'glow');
        if (i % 2) a(M.B(66, 3.5, 7), '#4c5863', Math.cos(q) * 56, 2.4, Math.sin(q) * 56, 0, -q, 0);
      }
      a.cy(6, 27, 24, 6, '#59646e', 0, 3, 0); a.cy(6, 17, 15, 4, '#262d33', 0, 7.5, 0); a.cy(6, 20.5, 19.5, 2, '#ffd27d', 0, 6.6, 0, 0, 'glow');
      a.seg(6, 4.5, 6, '#aeb8bf', 0, 6, 0, 0, 27, 0); a(M.T(6.5, 2.2, 4, 8), '#cfd8de', 0, 30, 0);
    });
    var jaw = M.build(function (raw) {
      var a = X.kit(raw), i, h;
      a(M.B(86, 9, 9), '#59646e', 0, 0, 0); a(M.C(4, 4, 96, 6), '#2f373f', 0, 0, 0, 0, 0, TAU / 4);
      for (i = -1; i <= 1; i++) {
        h = i ? 32 : 40;
        a(M.K(12, h, 4), '#8e9ba6', i * 28, h / 2 + 3, 0, 0, 0, 0, 1, 1, 0.55);
        a(M.K(3.9, h * 0.32, 4), '#ffe2a6', i * 28, h * 0.86 + 3, 0, 0, 0, 0, 1.06, 1, 0.62, 'glow');
      }
    });
    var link = M.build(function (raw) { var a = X.kit(raw); a(M.T(0.5, 0.15, 3, 6), '#b9c4cc', -0.25, 0, 0, TAU / 4, 0, 0, 0.62, 1, 1); a(M.T(0.5, 0.15, 3, 6), '#8f9ca7', 0.25, 0, 0, 0, 0, 0, 0.62, 1, 1); });
    var coil = M.build(function (raw) {
      var a = X.kit(raw), n = 60, i, q = function (i) { var u = i / n * TAU, v = u * 12; return [Math.cos(u) * (0.76 + 0.17 * Math.cos(v)), 0.24 + 0.21 * Math.sin(v), Math.sin(u) * (0.76 + 0.17 * Math.cos(v))]; };
      for (i = 0; i < n; i++) {
        var A = q(i), B = q(i + 1);
        a.seg(0.036, 0.036, 3, '#8d99a3', A[0], A[1], A[2], B[0], B[1], B[2]);
        if (i % 4 === 0) a.seg(0.05, 0.004, 3, '#ffd27d', A[0], A[1], A[2], A[0] * 1.16, A[1] + (A[1] > 0.26 ? 0.16 : 0.04), A[2] * 1.16, 'glow');
      }
    });
    P.trap = add(new View3D.Batch(frame.geo, V.matLit, 16, false)); P.trapG = add(new View3D.Batch(frame.glow, V.matGlow, 16, false, P.trap));
    P.jaw = add(new View3D.Batch(jaw.geo, V.matLit, 96, false)); P.jawG = add(new View3D.Batch(jaw.glow, V.matGlow, 96, false, P.jaw));
    P.link = add(new View3D.Batch(link.geo, V.matLit, 260, false));
    P.coil = add(new View3D.Batch(coil.geo, V.matLit, 16, false)); P.coilG = add(new View3D.Batch(coil.glow, V.matGlow, 16, false, P.coil));
  },
  sync: function (V, P, t) {
    var N = Forest.skN.snare, B = N.barb, G = V.markCol(N.c), DK = V.markCol('#241d12'), T = Game.time, i, j, s, o, q, a, x, y;
    for (i = 0; i < this.list.length; i++) {
      o = this.list[i];
      var m = o.s === 0 ? Math.min(1, o.t / N.tell) : 1, end = o.s === 2 ? Math.min(1, o.t / N.out) : 0, R = o.R * (o.s === 0 ? 1.35 - 0.35 * m : 1), al = m * (1 - end), z = o.R / 100, y0 = -24 * z * (o.s === 0 ? Math.max(0, 1 - m * 1.6) : end * end), sh = o.t / 0.08, jt = T - o.jt;
      var ax = o.s === 0 ? 1.5 : (o.s === 2 ? -0.5 + 2 * end : (sh < 1 ? 1.5 - 2 * sh * sh : -0.5 + 0.22 * Math.exp((0.08 - o.t) * 11) * Math.abs(Math.sin((o.t - 0.08) * 30)) + (jt < 0.25 ? 0.1 * Math.sin(jt * 70) * (1 - jt * 4) : 0)));
      q = V.shadows.put(o.x, 0.6, o.y, 0, o.R * 1.04, 1, o.R * 1.04); V.shadows.disc(q, null, 0, 0.82, 1, 0.5 * al);
      for (j = 0; j < 6; j++) {
        a = o.a + j * Math.PI / 3; var a2 = a + Math.PI / 3, x0 = o.x + Math.cos(a) * R * 1.1, z0 = o.y + Math.sin(a) * R * 1.1, x1 = o.x + Math.cos(a2) * R * 1.1, z1 = o.y + Math.sin(a2) * R * 1.1;
        q = V.lines.line(x0, z0, x1, z1, 8, 1.6); V.lines.strip(q, DK, R, 0, 0, 0.55 * al);
        q = V.lines.line(x0, z0, x1, z1, 3.4, 2); V.lines.strip(q, G, R, o.s ? 0 : 14, 0, 0.95 * al);
        a += Math.PI / 6;
        q = P.jaw.putR(o.x + Math.cos(a) * o.R * 0.866, y0 + 9 * z, o.y + Math.sin(a) * o.R * 0.866, ax, Math.PI / 2 - a, 0, 1);
        if (q >= 0) for (var J = P.jaw.m, b = q * 16, h = 0.7 + 0.3 * z; b < q * 16 + 3; b++) { J[b] *= z; J[b + 4] *= h; J[b + 8] *= h; }
      }
      P.trap.put(o.x, y0, o.y, o.a, z, z, z);
      for (j = 0; j < o.held.length && j < 12; j++) {
        var e = o.held[j], u = Math.min(1, (T - (e.snT || 0)) / 0.12), h0 = y0 + 28 * z, h1 = Math.max(6, e.r * 0.8), ex = U.lerp(o.x, e.x, u), ey = U.lerp(o.y, e.y, u), n = Math.max(1, Math.min(6, Math.round(U.dist(o.x, o.y, ex, ey) / 19))), px = o.x, py = o.y, ph = h0, jig = 1.5 * Math.sin(T * 34 + j * 2);
        for (s = 1; s <= n; s++) {
          var f = s / n, qx = U.lerp(o.x, ex, f), qy = U.lerp(o.y, ey, f), qh = Math.max(3, U.lerp(h0, h1, f) - (22 + jig) * f * (1 - f));
          P.link.putSeg(px, ph, py, qx, qh, qy, 9, 9); px = qx; py = qy; ph = qh;
        }
        var er = e.r * (1.3 + 1.2 * (1 - u));
        q = V.rings.put(e.x, 2.1, e.y, 0, er, 1, er); V.rings.disc(q, G, 0.18, 0, 0, 0.9 * u);
      }
    }
    for (i = 0; i < this.barbs.length; i++) {
      o = this.barbs[i];
      var k = Math.min(1, o.t * 6) * Math.min(1, (B.life - o.t) * 3);
      P.coil.put(o.x, 0.5, o.y, o.a, B.r * k, B.r * k, B.r * k);
      q = V.shadows.put(o.x, 0.7, o.y, 0, B.r * 1.1 * k, 1, B.r * 1.1 * k); V.shadows.disc(q, null, 0, 0.7, 1, 0.45);
    }
  },
  draw: function (ctx, t) {
    var N = Forest.skN.snare, B = N.barb, i, j, o, a;
    for (i = 0; i < this.list.length; i++) {
      o = this.list[i]; var m = o.s === 0 ? Math.min(1, o.t / N.tell) : 1, R = o.R * (o.s === 0 ? 1.35 - 0.35 * m : 1);
      ctx.globalAlpha = o.s === 2 ? Math.max(0, 1 - o.t / N.out) : 0.4 + 0.6 * m;
      ctx.strokeStyle = N.c; ctx.lineWidth = 3; ctx.beginPath();
      for (j = 0; j < 6; j++) { a = o.a + j * Math.PI / 3; ctx.lineTo(o.x + Math.cos(a) * R, o.y + Math.sin(a) * R); }
      ctx.closePath(); ctx.stroke();
      if (!o.s) continue;
      var ju = Math.min(1, o.t / 0.08), jd = o.s === 2 ? 1 - Math.min(1, o.t / N.out) : ju;
      ctx.fillStyle = '#a3b0ba'; ctx.strokeStyle = '#39424a'; ctx.lineWidth = 1.5;
      for (j = 0; j < 18; j++) {
        var sd = o.a + (Math.floor(j / 3) + 0.5) * Math.PI / 3, of = (j % 3 - 1) * R * 0.28, c = Math.cos(sd), s = Math.sin(sd), bx = o.x + c * R * 0.86 - s * of, by = o.y + s * R * 0.86 + c * of, ln = R * (j % 3 === 1 ? 0.4 : 0.32) * (2 * jd - 1);
        ctx.beginPath(); ctx.moveTo(bx - s * 9, by + c * 9); ctx.lineTo(bx + s * 9, by - c * 9); ctx.lineTo(bx - c * ln, by - s * ln); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.strokeStyle = '#c6d0d7'; ctx.lineWidth = 3.5; ctx.setLineDash([7, 4]); ctx.beginPath();
      for (j = 0; j < o.held.length && j < 12; j++) { ctx.moveTo(o.x, o.y); ctx.lineTo(o.held[j].x, o.held[j].y); }
      ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = N.c; ctx.lineWidth = 2; ctx.beginPath();
      for (j = 0; j < o.held.length && j < 12; j++) { ctx.moveTo(o.held[j].x + o.held[j].r * 1.3, o.held[j].y); ctx.arc(o.held[j].x, o.held[j].y, o.held[j].r * 1.3, 0, Math.PI * 2); }
      ctx.stroke(); ctx.fillStyle = '#59646e'; ctx.beginPath(); ctx.arc(o.x, o.y, R * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    for (i = 0; i < this.barbs.length; i++) {
      o = this.barbs[i]; ctx.globalAlpha = Math.min(1, (B.life - o.t) * 3); ctx.strokeStyle = '#c9d2da'; ctx.lineWidth = 2; ctx.beginPath();
      for (j = 0; j <= 48; j++) { a = j / 48 * Math.PI * 2; var rr = B.r * (0.78 + 0.2 * Math.cos(a * 8)); ctx.lineTo(o.x + Math.cos(a) * rr, o.y + Math.sin(a) * rr); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
});

Forest.skAdd({
  id: 'liftoff', tags: ['step', 'land'], pads: [], waves: [],
  reset: function () { this.pads.length = this.waves.length = 0; },
  busy: function () { return this.pads.length || this.waves.length || Forest.tossed.length; },
  step: function (p, L, k, cdt, mute, dt) {
    var N = Forest.skN.liftoff, P = this.pads, i, j, o, e, A;
    if (L && !mute && (p.liftCd = (p.liftCd === undefined ? 1 : p.liftCd) - cdt) <= 0) { p.liftCd = N.cd(L); for (i = N.n(L), j = 0; j < i; j++) this.drop(p, L, (j - (i - 1) / 2) * N.fan); Snd.play('anchorDrop'); }
    for (i = P.length - 1; i >= 0; i--) {
      o = P[i]; o.age += dt; o.t += dt;
      if (o.n <= 0 ? o.t > 0.45 : o.age > N.life) { P.splice(i, 1); continue; }
      if (o.n <= 0 || o.t < (o.n < o.n0 ? N.over.gap : N.arm)) continue;
      if (o.f > 0) { if ((o.f -= dt) <= 0) this.fire(p, o, k); continue; }
      A = Forest.skNear(o.x, o.y, N.r);
      for (j = 0; j < A.length; j++) if (!A[j].hid) break;
      if (j < A.length) { o.f = N.fuse; Snd.play('latch', true); }
    }
    for (i = this.waves.length - 1; i >= 0; i--) if ((this.waves[i].t += dt) > 0.3) this.waves.splice(i, 1);
  },
  drop: function (p, L, da) {
    var N = Forest.skN.liftoff, a = Forest.hd + Math.PI + (da || 0), x = p.x + Math.cos(a) * (p.r + N.back), y = p.y + Math.sin(a) * (p.r + N.back), n = p.evo.liftoff ? N.over.n : 1;
    if (World.blocked(x, y)) { x = p.x; y = p.y; }
    if (this.pads.length >= N.cap) this.pads.shift();
    this.pads.push({ x: x, y: y, L: L, R: N.R(L) * p.st.radius, t: 0, f: 0, age: 0, n: n, n0: n });
  },
  fire: function (p, o, k) {
    var N = Forest.skN.liftoff, W = N.blast, BR = W.R * p.st.radius, A = Forest.skNear(o.x, o.y, o.R).slice(), B = Forest.skNear(o.x, o.y, BR).slice(), dmg = N.dmg(o.L) * k, w = p.evo.liftoff ? { hit: [], d: N.over.wave(o.L) * k } : null, i, e, a, d;
    o.n--; o.t = 0; o.f = 0;
    for (i = 0; i < A.length; i++) {
      e = A[i];
      if (Forest.skStay(e) || e.def.heavy || e.cast || e.fuse > 0 || (e.fly && e.fly.s)) { Enemies.damage(e, dmg, false, o.x, o.y, 0); continue; }
      Forest.toss(e, N.T * (0.92 + 0.16 * ((i * 7) % 5) / 4), N.h * (0.8 + 0.4 * ((i * 3) % 5) / 4), { by: this, dmg: dmg, w: w });
    }
    for (i = 0; i < B.length; i++) {
      e = B[i];
      if (A.indexOf(e) >= 0) continue;
      a = Math.atan2(e.y - o.y, e.x - o.x); d = U.dist(e.x, e.y, o.x, o.y);
      Enemies.damage(e, dmg * W.k, false, o.x, o.y, 0);
      if (e.dead || Forest.skStay(e) || e.def.heavy || Spells.fixed(e)) continue;
      Spells.push(e, a, W.push * (1.25 - 0.6 * d / BR), false, null, 0);
      FX.spray(e.x, e.y, a, 1, '#d8cfb4', 200);
    }
    World.damageArea(o.x, o.y, o.R, dmg);
    FX.ring(o.x, o.y, N.r, BR, '#dff8ff', 0.34, 9, true); FX.ring(o.x, o.y, N.r, o.R, N.c, 0.35, 5);
    FX.burst(o.x, o.y, 12, N.c, 240, 0.45, 4);
    for (i = 0; i < 12; i++) { a = i / 12 * 6.283 + o.x; FX.spray(o.x + Math.cos(a) * o.R * 0.8, o.y + Math.sin(a) * o.R * 0.8, a, 2, '#cdbf9c', 380); }
    Snd.play('leap'); Snd.play('wardBlast');
  },
  land: function (q, e) {
    var N = Forest.skN.liftoff, w = q.w, x = e.x, y = e.y, A, j, o;
    Enemies.damage(e, q.dmg, false, x, y, 0);
    FX.burst(x, y, 5, '#cfd8c8', 140, 0.35, 4);
    Snd.play('domino');
    if (!w) return;
    A = Forest.skNear(x, y, N.over.r).slice();
    for (j = 0; j < A.length; j++) { o = A[j]; if (o === e || w.hit.indexOf(o) >= 0) continue; w.hit.push(o); Enemies.damage(o, w.d, false, x, y, 14); }
    if (this.waves.length < 16) this.waves.push({ x: x, y: y, t: 0 });
  },
  build: function (V, add, P) {
    var M = Models, X = Forest.V, C = Forest.skN.liftoff.c;
    var base = M.build(function (raw) {
      var a = X.kit(raw), i;
      a.cy(8, 1, 0.9, 0.16, '#39434c', 0, 0.08, 0); a.cy(8, 0.8, 0.8, 0.05, '#1d2327', 0, 0.17, 0);
      for (i = 0; i < 4; i++) a(M.B(0.24, 0.1, 0.2), '#aeb8bf', Math.cos(i * Math.PI / 2 + Math.PI / 4) * 0.88, 0.16, Math.sin(i * Math.PI / 2 + Math.PI / 4) * 0.88, 0, -(i * Math.PI / 2 + Math.PI / 4), 0);
    });
    var plate = M.build(function (raw) {
      var a = X.kit(raw), i, s;
      a.cy(8, 0.74, 0.7, 0.12, '#8b98a3', 0, 0, 0);
      a(M.C(0.16, 0.16, 1.4, 6), '#59646e', 0, -0.72, 0);
      for (i = 0; i < 2; i++) for (s = -1; s <= 1; s += 2) a.g(M.B(0.5, 0.05, 0.15), C, s * 0.17, 0.08, 0.3 - 0.36 * i, 0, s * -0.78, 0);
    });
    P.pad = add(new View3D.Batch(base.geo, V.matLit, 16, false));
    P.plate = add(new View3D.Batch(plate.geo, V.matLit, 16, false)); P.plateG = add(new View3D.Batch(plate.glow, V.matGlow, 16, false, P.plate));
  },
  sync: function (V, P, t) {
    var N = Forest.skN.liftoff, C = V.markCol(N.c), W = V.markCol('#e4f8ff'), DK = V.markCol('#12222b'), OR = V.markCol('#ffb04a'), i, j, o, q;
    for (i = 0; i < this.pads.length; i++) {
      o = this.pads[i];
      var used = o.n < o.n0, f = used ? Math.max(0, 1 - o.t / 0.4) : 0, k = Math.min(1, o.age * 6) * (o.n <= 0 ? Math.min(1, (0.45 - o.t) * 6) : 1), ev = o.n0 > 1, r = N.r * k, w = o.f > 0 ? (Math.sin(t * 50) > 0 ? 2.4 : 0.6) : 0.5 + 0.5 * Math.sin(t * 5);
      P.pad.put(o.x, 0.5, o.y, 0, r, r, r);
      P.plate.put(o.x, r * (o.f > 0 ? 0.14 : 0.24) + 30 * f, o.y, 0, r, r, r);
      if (o.n > 0) {
        q = V.rings.put(o.x, 1.4, o.y, 0, o.R + 2, 1, o.R + 2); V.rings.disc(q, DK, 5 / o.R, 0, 0, 0.35 * k);
        q = V.rings.put(o.x, 1.7, o.y, 0, o.R, 1, o.R); V.rings.disc(q, C, 2.4 / o.R, 0, 0, Math.min(1, 0.3 + 0.28 * w) * k);
        V.halo(o.x, 8, o.y, N.r * 1.5, C, 0.3 + 0.2 * w);
      }
      if (ev) for (j = 0; j < o.n; j++) V.halo(o.x + (j - 1) * N.r * 0.62, 12, o.y + N.r * 0.95, 9, OR, 1);
      if (f > 0) for (j = 0; j < 7; j++) {
        var a = j / 7 * 6.283, rr = o.R * (0.35 + 0.3 * (j % 3)), x = o.x + Math.cos(a) * rr, y = o.y + Math.sin(a) * rr, h = 110 * (1 - f) + 26;
        q = V.lines.putSeg(x, h * 0.3, y, x, h + 34, y + 0.01, 6 * f + 1); V.lines.strip(q, j % 2 ? C : W, 60, 0, 1, 0.85 * f);
      }
    }
    for (i = 0; i < Forest.tossed.length; i++) {
      var g = Forest.tossed[i], e = g.e, u = g.t / g.T, R = e.r * (2.1 - 0.9 * u);
      if (g.by !== this || e.dead) continue;
      q = V.rings.put(e.x, 1.8, e.y, 0, R, 1, R); V.rings.disc(q, C, 0.14, 0, 0, 0.8);
      V.halo(e.x, e.lift * 0.8, e.y, e.r * 1.5, C, 0.4);
    }
    for (i = 0; i < this.waves.length; i++) {
      var v = this.waves[i], z = v.t / 0.3, zr = N.over.r * (0.35 + 0.65 * z);
      q = V.rings.put(v.x, 2.2, v.y, 0, zr, 1, zr); V.rings.disc(q, OR, 0.16, 0, 0, 0.9 * (1 - z));
    }
  },
  draw: function (ctx, t) {
    var N = Forest.skN.liftoff, TAU = Math.PI * 2, i, j, o;
    for (i = 0; i < this.pads.length; i++) {
      o = this.pads[i]; var r = N.r * (o.n < o.n0 && o.t < 0.3 ? 1.3 : 1);
      if (o.n <= 0) ctx.globalAlpha = Math.max(0, 1 - o.t / 0.45);
      ctx.fillStyle = '#39434c'; ctx.strokeStyle = N.c; ctx.lineWidth = 3; ctx.beginPath();
      for (j = 0; j < 8; j++) ctx.lineTo(o.x + Math.cos((j + 0.5) / 8 * TAU) * r, o.y + Math.sin((j + 0.5) / 8 * TAU) * r);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      for (j = 0; j < 2; j++) { ctx.beginPath(); ctx.moveTo(o.x - 10, o.y + 8 - j * 9); ctx.lineTo(o.x, o.y - 2 - j * 9); ctx.lineTo(o.x + 10, o.y + 8 - j * 9); ctx.stroke(); }
      ctx.lineWidth = 1.5; if (o.n > 0) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(o.x, o.y, o.R, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.fillStyle = '#ffb04a';
      if (o.n0 > 1) for (j = 0; j < o.n; j++) { ctx.beginPath(); ctx.arc(o.x + (j - 1) * 13, o.y + r + 7, 3.5, 0, TAU); ctx.fill(); }
    }
    for (i = 0; i < Forest.tossed.length; i++) {
      var e = Forest.tossed[i].e; if (e.dead) continue;
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(e.x + e.lift * 0.25, e.y + e.lift * 0.4, e.r * 0.9, e.r * 0.6, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; ctx.strokeStyle = N.c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.4, 0, TAU); ctx.moveTo(e.x - 6, e.y - e.r * 1.4 - 4); ctx.lineTo(e.x, e.y - e.r * 1.4 - 11); ctx.lineTo(e.x + 6, e.y - e.r * 1.4 - 4); ctx.stroke();
    }
    ctx.strokeStyle = '#ffb04a'; ctx.lineWidth = 4;
    for (i = 0; i < this.waves.length; i++) { o = this.waves[i]; ctx.globalAlpha = 1 - o.t / 0.3; ctx.beginPath(); ctx.arc(o.x, o.y, N.over.r * (0.35 + 0.65 * o.t / 0.3), 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
});

Forest.skAdd({
  id: 'plasma', tags: ['step'], balls: [],
  reset: function () { this.balls.length = 0; },
  busy: function () { return this.balls.length; },
  step: function (p, L, k, cdt, mute, dt) {
    var N = Forest.skN.plasma, F = N.fuse, B = this.balls, ev = p.evo.plasma, i, j, o, q;
    if (L && !mute && (p.plasmaCd = (p.plasmaCd === undefined ? 1.2 : p.plasmaCd) - cdt) <= 0) p.plasmaCd = this.cast(p, L) ? N.cd(L) : 0.5;
    for (i = B.length - 1; i >= 0; i--) {
      o = B[i];
      if ((o.t -= dt) <= 0) { FX.burst(o.x, o.y, 8, N.c, 120, 0.4, 3); B.splice(i, 1); continue; }
      var sp = N.sp, mate = null, bd = F.pull * F.pull, d;
      if (ev && o.m < F.max) for (j = 0; j < B.length; j++) { q = B[j]; if (q !== o && q.m < F.max && (d = U.dist2(o.x, o.y, q.x, q.y)) < bd) { bd = d; mate = q; } }
      if ((o.look -= dt) <= 0) { o.look = 0.2; o.tg = this.pick(o, N.reach(o.L) * 2.4, 1)[0] || null; }
      var tx = mate || (o.tg && !o.tg.dead ? o.tg : null);
      if (tx) o.a = U.turn(o.a, Math.atan2(tx.y - o.y, tx.x - o.x), N.turn * (mate ? 3 : 1) * dt);
      if (mate) { sp = F.sp; if (bd < 900) { this.fuse(p, o, mate); B.splice(B.indexOf(mate), 1); i = Math.min(i, B.length); continue; } }
      else if (tx && U.dist2(o.x, o.y, tx.x, tx.y) < 1600) sp *= 0.35;
      o.x += Math.cos(o.a) * sp * dt; o.y += Math.sin(o.a) * sp * dt;
      for (j = o.arcs.length - 1; j >= 0; j--) if ((o.arcs[j].t -= dt) <= 0) o.arcs.splice(j, 1);
      if ((o.tk -= dt) <= 0) { o.tk += N.tick; this.zap(p, o, k); }
    }
  },
  cast: function (p, L) {
    var N = Forest.skN.plasma, e = Forest.skDense(p, 0, 560, 90, 20, [], 0), a, T = N.life(L) * (p.evo.plasma ? N.fuse.lifeK : 1);
    if (!e) { e = this.pick(p, 560, 1)[0]; if (!e) return 0; }
    a = Math.atan2(e.y - p.y, e.x - p.x);
    this.balls.push({ x: p.x + Math.cos(a) * (p.r + 14), y: p.y + Math.sin(a) * (p.r + 14), a: a, L: L, t: T, T: T, m: 0, tk: 0.2, look: 0.4, tg: e, arcs: [], ph: Game.time * 7 % 6.28 });
    Snd.play('zapLive');
    return 1;
  },
  pick: function (o, R, n) {
    var L = Game.enemies, out = this._o || (this._o = []), i, j, e, d;
    out.length = 0;
    for (i = 0; i < L.length; i++) {
      e = L[i];
      if (!Forest.skFoe(e) || e.hid) continue;
      d = Math.sqrt(U.dist2(o.x, o.y, e.x, e.y)) - e.r;
      if (d > R) continue;
      e.plD = d;
      for (j = out.length; j > 0 && out[j - 1].plD > d; j--);
      if (j < n) { out.splice(j, 0, e); if (out.length > n) out.length = n; }
    }
    return out;
  },
  zap: function (p, o, k) {
    var N = Forest.skN.plasma, F = N.fuse, A = this.pick(o, N.reach(o.L) * p.st.radius * (1 + 0.08 * o.m), N.n + o.m).slice(), dmg = N.dmg(o.L) * Math.pow(F.kD, o.m) * k, i;
    Forest.aa = 1;
    for (i = 0; i < A.length; i++) { o.arcs.push({ e: A[i], t: 0.2, s: i * 1.7 + o.t }); Enemies.damage(A[i], dmg, false, o.x, o.y, 0); }
    Forest.aa = 0;
    if (A.length) Snd.play('zap', true);
  },
  fuse: function (p, o, q) {
    var N = Forest.skN.plasma, F = N.fuse;
    o.m = Math.min(F.max, o.m + q.m + 1); o.L = Math.max(o.L, q.L); o.x = (o.x + q.x) / 2; o.y = (o.y + q.y) / 2; o.t = o.T = Math.max(o.T, q.T);
    FX.ring(o.x, o.y, 14, 90 + 20 * o.m, F.c, 0.45, 6);
    FX.burst(o.x, o.y, 14, F.c, 220, 0.5, 4);
    Snd.play('overload');
  },
  build: function (V, add, P) {
    var g = new THREE.IcosahedronGeometry(1, 1);
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
    P.ball = add(new View3D.Batch(g, V.matGlow, 48, true));
  },
  sync: function (V, P, t) {
    var N = Forest.skN.plasma, F = N.fuse, C = V.markCol(N.c), C2 = V.markCol(N.c2), CF = V.markCol(F.c), i, j, s, o, q;
    for (i = 0; i < this.balls.length; i++) {
      o = this.balls[i];
      var on = Math.min(1, (o.T - o.t) * 5, o.t * 3), r = N.r * Math.pow(F.kS, o.m) * on * (1 + 0.06 * Math.sin(t * 13 + o.ph)), h = N.h + 6 * o.m + Math.sin(t * 3 + o.ph) * 3, col = o.m ? CF : C, R = N.reach(o.L) * (Game.player.st.radius || 1) * (1 + 0.08 * o.m);
      q = P.ball.putR(o.x, h, o.y, t * 1.3, t * 2 + o.ph, 0, r * 0.62); P.ball.tint(q, C2, 1);
      for (j = 0; j < 3; j++) { s = t * 5 + j * 2.094 + o.ph; q = P.ball.putR(o.x + Math.cos(s) * r * 0.5, h + Math.sin(s * 1.7) * r * 0.45, o.y + Math.sin(s) * r * 0.5, s, s, 0, r * 0.62); P.ball.tint(q, col, 0.85); }
      for (j = 0; j < o.m; j++) { s = t * 3.4 + j / o.m * 6.283; q = P.ball.putR(o.x + Math.cos(s) * r * 1.9, h, o.y + Math.sin(s) * r * 1.9, s, s, 0, r * 0.26); P.ball.tint(q, C2, 1); }
      V.halo(o.x, h, o.y, r * 3, col, 0.75 * on);
      q = V.shadows.put(o.x, 0.7, o.y, 0, r * 1.6, 1, r * 1.6); V.shadows.disc(q, null, 0, 1, 1, 0.55);
      q = V.glows.put(o.x, 1, o.y, 0, r * 4, 1, r * 4); V.glows.disc(q, col, 0, 1.4, 1, 0.35 * on);
      q = V.rings.put(o.x, 1.5, o.y, 0, R, 1, R); V.rings.disc(q, col, 2.2 / R, 0, 0.03, 0.5 * on);
      for (j = 0; j < o.arcs.length; j++) {
        var c = o.arcs[j], e = c.e, u = c.t / 0.2, eh = e.air ? (e.toss > 0 ? e.lift : Forest.V.alt(e, t)) : e.r * 0.7, x0 = o.x, y0 = o.y, z0 = h, dx = e.x - o.x, dy = e.y - o.y, D = Math.sqrt(dx * dx + dy * dy) || 1, sd = Math.floor(t * 30) * 1.7 + c.s * 5;
        for (s = 1; s <= 4; s++) {
          var w = s < 4 ? (Math.sin(sd + s * 2.4) * 0.5) * Math.min(34, D * 0.25) : 0, x1 = o.x + dx * s / 4 - dy / D * w, y1 = o.y + dy * s / 4 + dx / D * w, z1 = U.lerp(h, eh, s / 4) + (s < 4 ? Math.cos(sd + s * 3.1) * 7 : 0);
          q = V.lines.putSeg(x0, z0 - 1, y0, x1, z1 - 1, y1, 9 * u + 3); V.lines.strip(q, col, D / 4, 0, 1, 0.8 * u);
          q = V.lines.putSeg(x0, z0, y0, x1, z1, y1, 2.6); V.lines.strip(q, C2, D / 4, 0, 0, 0.95 * u);
          x0 = x1; y0 = y1; z0 = z1;
        }
        V.halo(e.x, eh, e.y, e.r * 1.2, col, 0.6 * u);
      }
    }
  },
  draw: function (ctx, t) {
    var N = Forest.skN.plasma, F = N.fuse, TAU = Math.PI * 2, i, j, s, o;
    for (i = 0; i < this.balls.length; i++) {
      o = this.balls[i]; var r = N.r * Math.pow(F.kS, o.m), col = o.m ? F.c : N.c;
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineJoin = 'bevel';
      for (j = 0; j < o.arcs.length; j++) {
        var c = o.arcs[j], dx = c.e.x - o.x, dy = c.e.y - o.y; ctx.globalAlpha = c.t / 0.2; ctx.beginPath(); ctx.moveTo(o.x, o.y);
        for (s = 1; s <= 4; s++) { var w = s < 4 ? Math.sin(Math.floor(t * 30) + s * 2.4 + c.s) * 0.1 : 0; ctx.lineTo(o.x + dx * s / 4 - dy * w, o.y + dy * s / 4 + dx * w); }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.3; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(o.x, o.y, r * 2, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, TAU); ctx.fill();
      ctx.fillStyle = N.c2; ctx.beginPath(); ctx.arc(o.x, o.y, r * 0.55, 0, TAU); ctx.fill();
      for (j = 0; j < o.m; j++) { s = t * 3.4 + j / o.m * TAU; ctx.beginPath(); ctx.arc(o.x + Math.cos(s) * r * 1.8, o.y + Math.sin(s) * r * 1.8, 4, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
});

Forest.eye = null;
Forest.see = function () { return this.eye || Game.player; };
Forest.blind = function (e, dt, d) {
  var p = Game.player, G = this.eye, m = e.bd && e.bd.map === 'forest';
  if (m) { Bosses.step(e, dt, d); return; }
  var x = p.x, y = p.y, h = p.hurt, on = G.on(), D = Player.DBF, was = this._bl || (this._bl = {}), k;
  for (k in D) was[k] = p[D[k]];
  was.pinch = p.pinchT;
  p.x = G.x; p.y = G.y; p.hurt = function (n, dot) { if (on) { p.x = x; p.y = y; h.call(p, n, dot); p.x = G.x; p.y = G.y; } };
  Bosses.step(e, dt, d);
  p.hurt = h; p.x = x + (p.x - G.x); p.y = y + (p.y - G.y);
  if (!on) { for (k in D) p[D[k]] = was[k]; p.pinchT = was.pinch; }
};
Forest.gunK = function (p, i) {
  var k = i ? 1 + this.skN.twin.k(p.skills.twin) : 1, S = this.sk.stealth;
  if (S.on > 0) {
    if (!S.v[i]) { S.v[i] = Game.time + this.skN.stealth.win; S.shot(p, i); }
    if (Game.time <= S.v[i]) k *= this.skN.stealth.k(S.L);
  }
  return k;
};
Forest.skAdd({
  id: 'stealth', tags: [], on: 0, T: 0, age: 0, L: 1, v: [0, 0], fl: 0, kl: 0, n: 0,
  reset: function () { this.on = 0; this.fl = 0; Forest.eye = null; },
  busy: function () { return this.on > 0; },
  step: function (p, L, k, cdt, mute, dt) {
    var N = Forest.skN.stealth;
    if (this.fl > 0) this.fl -= dt;
    if (this.on > 0) {
      if (p.evo.stealth && Game.kills > this.kl) {
        var add = Math.min((Game.kills - this.kl) * N.amb.add, N.amb.max - this.T);
        if (add > 0) { this.on += add; this.T += add; this.fl = 0.25; }
      }
      this.kl = Game.kills; this.age += dt;
      if ((this.on -= dt) <= 0 || !p.alive) this.off(p);
    }
    if (!L || mute || (p.stealthCd = (p.stealthCd === undefined ? N.first : p.stealthCd) - cdt) > 0 || this.on > 0) return;
    if (this.seen(p)) { this.cast(p, L); p.stealthCd = N.cd(L); } else p.stealthCd = 0.25;
  },
  seen: function (p) {
    var L = Game.enemies, R = Forest.skN.stealth.near, i, e;
    if (p.gulp || p.krGrab) return false;
    for (i = 0; i < L.length; i++) { e = L[i]; if (Forest.skFoe(e) && U.dist2(p.x, p.y, e.x, e.y) < R * R) return true; }
    return false;
  },
  cast: function (p, L) {
    var N = Forest.skN.stealth;
    this.L = L; this.on = this.T = N.t(L); this.age = 0; this.v[0] = this.v[1] = 0; this.kl = Game.kills; this.n++;
    Forest.eye = { x: p.x, y: p.y, r: p.r, st: p.st, alive: true, ang: p.ang, hd: Forest.hd,
      on: function () { var q = Game.player; return U.dist2(q.x, q.y, this.x, this.y) < N.touch * N.touch; },
      hurt: function (n, dot) { if (this.on()) Game.player.hurt(n, dot); } };
    FX.burst(p.x, p.y, 16, N.c, 200, 0.45, 3);
    FX.ring(p.x, p.y, 70, p.r, N.c, 0.3, 4);
    Snd.play('blink');
  },
  off: function (p) {
    this.on = 0; Forest.eye = null;
    FX.ring(p.x, p.y, p.r, p.r + 46, Forest.skN.stealth.c, 0.35, 4);
    Snd.play('blinkTell');
  },
  shot: function (p, i) {
    var N = Forest.skN.stealth;
    FX.ring(p.x, p.y, p.r, p.r + 34, N.c, 0.25, 5);
    if (!i) FX.text(p.x, p.y - 44, 'x' + N.k(this.L), N.c, 20);
  },
  build: function (V, add, P) {
    var mat = this.mat || (this.mat = new THREE.MeshLambertMaterial({ emissive: 0x2c2c2c, transparent: true, opacity: 0.7, depthWrite: false })), i;
    this.key = null; P.holo = [];
    for (i = 0; i < 3; i++) {
      P.holo.push(add(new View3D.Batch(new THREE.BoxGeometry(1, 1, 1), mat, 2, true))); P.holo[i].mesh.renderOrder = 3;
    }
  },
  sync: function (V, P, t) {
    var N = Forest.skN.stealth, v = V.pl, p = Game.player, G = Forest.eye, C = V.markCol(N.c), O = V.markCol(N.co), DK = V.markCol('#10242b'), i, j, q, a;
    if (!G || !p.alive) return;
    if (v && v.geo) {
      if (this.key !== v.key) { this.key = v.key; var gs = [v.geo.chassis, v.geo.turret, v.geo.barrel]; for (i = 0; i < 3; i++) P.holo[i].mesh.geometry = gs[i]; }
      for (i = 0; i < 2; i++) {
        var o = i ? G : p, hd = i ? G.hd : v.heading, an = o.ang, r = p.r, h = i ? 0 : (p.talon || 0);
        var f = i ? 1.15 + 0.3 * Math.sin(t * 9) : (this.on < 0.5 && Math.sin(t * 40) > 0 ? 2.6 : 1.2 + 0.15 * Math.sin(t * 6));
        q = P.holo[0].putR(o.x, h + 1, o.y, 0, -hd, 0, r); P.holo[0].tint(q, i ? O : C, f);
        q = P.holo[1].putR(o.x, h + 1, o.y, 0, -an, 0, r); P.holo[1].tint(q, i ? O : C, f);
        q = P.holo[2].putR(o.x + Math.cos(an) * v.geo.bx * r, h + 1, o.y + Math.sin(an) * v.geo.bx * r, 0, -an, 0, r); P.holo[2].tint(q, i ? O : C, f);
      }
    }
    q = V.glows.put(p.x, 1.1, p.y, 0, p.r * 2.6, 1, p.r * 2.6); V.glows.disc(q, C, 0, 1.4, 1, 0.4);
    q = V.glows.put(G.x, 1.1, G.y, 0, p.r * 2.6, 1, p.r * 2.6); V.glows.disc(q, O, 0, 1.4, 1, 0.35 + 0.1 * Math.sin(t * 7));
    var M = 28, R = p.r + 22, lit = this.on / this.T * M, hot = this.fl > 0;
    q = V.rings.put(p.x, 1.6, p.y, 0, R + 5, 1, R + 5); V.rings.disc(q, DK, 10 / R, 0, 0, 0.5);
    for (i = 0; i < M && i < lit; i++) {
      a = -Math.PI / 2 + i / M * Math.PI * 2; var a1 = a + Math.PI * 2 / M * 0.8;
      q = V.lines.line(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, p.x + Math.cos(a1) * R, p.y + Math.sin(a1) * R, hot ? 9 : 5.5, 2.6);
      V.lines.strip(q, C, 8, 0, 0, Math.min(1, lit - i));
    }
    var gr = p.r + 20 + 4 * Math.sin(t * 7);
    q = V.rings.put(G.x, 1.5, G.y, 0, gr + 3, 1, gr + 3); V.rings.disc(q, DK, 9 / gr, 0, 0, 0.55);
    q = V.rings.put(G.x, 1.8, G.y, 0, gr, 1, gr); V.rings.disc(q, O, 4 / gr, 0, 0.1, 0.95);
    for (j = 0; j < 4; j++) {
      a = j * Math.PI / 2 + Math.PI / 4; var u = 1 - (t * 1.6) % 1, r0 = gr + 5 + 22 * u;
      q = V.lines.line(G.x + Math.cos(a) * r0, G.y + Math.sin(a) * r0, G.x + Math.cos(a) * (r0 + 15), G.y + Math.sin(a) * (r0 + 15), 5, 2.8); V.lines.strip(q, O, 15, 0, 0, 0.95 * (1 - u * 0.6));
    }
  },
  draw: function (ctx, t) {
    var N = Forest.skN.stealth, p = Game.player, G = Forest.eye, i, j, TAU = Math.PI * 2;
    if (!G || !p.alive) return;
    for (i = 0; i < 2; i++) {
      var o = i ? G : p, r = p.r, hd = i ? G.hd : Forest.hd;
      ctx.save(); ctx.translate(o.x, o.y); ctx.globalAlpha = i ? 0.45 : (this.on < 0.5 && Math.sin(t * 40) > 0 ? 0.9 : 0.5);
      ctx.fillStyle = ctx.strokeStyle = i ? N.co : N.c; ctx.lineWidth = 2;
      ctx.save(); ctx.rotate(hd); ctx.fillRect(-r, -r * 0.75, r * 2, r * 1.5); ctx.restore();
      ctx.globalAlpha = 0.9; ctx.rotate(o.ang); ctx.strokeRect(-r * 0.4, -r * 0.4, r * 0.8, r * 0.8); ctx.strokeRect(r * 0.4, -2, r * 0.9, 4);
      ctx.restore();
    }
    ctx.globalAlpha = 1; ctx.strokeStyle = N.c; ctx.lineWidth = this.fl > 0 ? 7 : 4;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 22, -Math.PI / 2, -Math.PI / 2 + TAU * this.on / this.T); ctx.stroke();
    ctx.strokeStyle = N.co; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(G.x, G.y, p.r + 20 + 4 * Math.sin(t * 7), 0, TAU); ctx.stroke();
    for (j = 0; j < 4; j++) { var a = j * Math.PI / 2 + Math.PI / 4, r0 = p.r + 26 + 22 * (1 - (t * 1.6) % 1); ctx.beginPath(); ctx.moveTo(G.x + Math.cos(a) * r0, G.y + Math.sin(a) * r0); ctx.lineTo(G.x + Math.cos(a) * (r0 + 14), G.y + Math.sin(a) * (r0 + 14)); ctx.stroke(); }
  }
});

Forest.skAdd({
  id: 'zenit', tags: ['step'], shells: [], pops: [], sparks: [], q: -1,
  reset: function () { this.shells.length = this.pops.length = this.sparks.length = 0; this.q = -1; },
  busy: function () { return this.shells.length || this.pops.length || this.sparks.length; },
  step: function (p, L, k, cdt, mute, dt) {
    var N = Forest.skN.zenit, G = p.g2, S = this.shells, i, o, n;
    if (L && G) {
      n = Math.floor(G.n / N.every + 1e-6);
      if (this.q < 0 || mute) this.q = n;
      else if (n > this.q) { this.q = n; if (G.tg && !G.tg.dead) this.fire(p, G, L); }
    }
    for (i = S.length - 1; i >= 0; i--) {
      o = S[i]; o.t += dt;
      if (o.e && !o.e.dead) { o.x1 = o.e.x; o.y1 = o.e.y; }
      if (o.t >= o.T) { S.splice(i, 1); this.pop(p, o, k); }
    }
    for (i = this.pops.length - 1; i >= 0; i--) if ((this.pops[i].t += dt) > 0.35) this.pops.splice(i, 1);
    for (i = this.sparks.length - 1; i >= 0; i--) {
      o = this.sparks[i];
      if ((o.t += dt) < 0) continue;
      if (o.e) { if (o.e.dead) o.e = null; else { o.x = o.e.x; o.y = o.e.y; } }
      if (o.t >= o.T) { this.sparks.splice(i, 1); this.land(p, o, k); }
    }
  },
  fire: function (p, G, L) {
    var N = Forest.skN.zenit, e = G.tg, a = G.a, x0 = p.x + Math.cos(a) * 14, y0 = p.y + Math.sin(a) * 14, h = Forest.alt2(e);
    this.shells.push({ x0: x0, y0: y0, x1: e.x, y1: e.y, z0: p.r * 1.3, z1: e.air ? h : N.h, t: 0, T: U.clamp(U.dist(x0, y0, e.x, e.y) / N.sp, 0.12, 0.6), L: L, e: e });
    FX.spray(x0, y0, a, 6, N.c, 220);
    Snd.play('shotBig', true);
  },
  pop: function (p, o, k) {
    var N = Forest.skN.zenit, ev = p.evo.zenit, R = N.R(o.L) * p.st.radius, A = Forest.air, n = ev ? N.rain.n : N.n(o.L), i, e, T, big = [];
    Forest.aa = 1;
    for (i = 0; i < A.length; i++) { e = A[i]; if (!e.dead && U.dist2(o.x1, o.y1, e.x, e.y) < (R + e.r) * (R + e.r)) { Enemies.damage(e, N.air(o.L) * k * Forest.airK(e), false, o.x1, o.y1, 0); this.bigK(big, e); } }
    Forest.aa = 0;
    this.pops.push({ x: o.x1, y: o.y1, z: o.z1, R: R, t: 0 });
    FX.burst(o.x1, o.y1, 8, N.c, 240, 0.4, 3);
    Snd.play('pop');
    T = ev ? this.find(o, N.rain.seek * p.st.radius, n) : null;
    var a0 = o.x1 * 0.37 + o.y1 * 0.21;
    for (i = 0; i < n; i++) {
      var a = a0 + i / n * 6.283, d = i || ev ? N.out * p.st.radius * (0.75 + 0.25 * (i % 2)) : 0, tg = T && T.length ? T[i % T.length] : null;
      this.sparks.push({ x0: o.x1, y0: o.y1, z0: o.z1, x: tg ? tg.x : o.x1 + Math.cos(a) * d, y: tg ? tg.y : o.y1 + Math.sin(a) * d, a: a, t: -0.03 * i, T: ev ? N.rain.T : N.fall, L: o.L, e: tg, ev: !!ev, big: big });
    }
  },
  find: function (o, R, n) {
    var L = Game.enemies, out = [], i, e, d;
    for (i = 0; i < L.length; i++) { e = L[i]; if (!Forest.skFoe(e) || e.hid) continue; d = U.dist2(o.x1, o.y1, e.x, e.y); if (d < R * R) out.push({ e: e, d: d }); }
    out.sort(function (a, b) { return a.d - b.d; });
    if (out.length > n) out.length = n;
    return out.map(function (q) { return q.e; });
  },
  bigK: function (big, e) {
    if (!(e.boss || e.mini || e.pylon || e.kon || e.def.mb)) return 1;
    if (big.indexOf(e) >= 0) return Forest.skN.zenit.big;
    big.push(e); return 1;
  },
  land: function (p, o, k) {
    var N = Forest.skN.zenit, r = N.r * p.st.radius, dmg = N.dmg(o.L) * k, A, i; Forest.rem = 1;
    if (o.e && o.e.air) { Forest.aa = 1; Enemies.damage(o.e, dmg * this.bigK(o.big, o.e), false, o.x, o.y, 0); Forest.aa = Forest.rem = 0; FX.burst(o.x, o.y, 5, N.c, 160, 0.3, 3); return; }
    A = Forest.skNear(o.x, o.y, r).slice();
    for (i = 0; i < A.length; i++) Enemies.damage(A[i], dmg * this.bigK(o.big, A[i]), false, o.x, o.y, 6);
    Forest.rem = 0;
    FX.burst(o.x, o.y, 6, N.c2, 190, 0.35, 3);
  },
  sync: function (V, P, t) {
    var N = Forest.skN.zenit, C = V.markCol(N.c), C2 = V.markCol(N.c2), i, j, o, q, u, w, a;
    for (i = 0; i < this.shells.length; i++) {
      o = this.shells[i]; u = Math.min(1, o.t / o.T); w = Math.max(0, u - 0.3);
      var x = U.lerp(o.x0, o.x1, u), y = U.lerp(o.y0, o.y1, u), z = U.lerp(o.z0, o.z1, u), xw = U.lerp(o.x0, o.x1, w), yw = U.lerp(o.y0, o.y1, w), zw = U.lerp(o.z0, o.z1, w);
      q = V.lines.putSeg(xw, zw, yw, x, z, y, 7); V.lines.strip(q, C, 60, 0, 1, 0.9);
      q = P.ball.putR(x, z, y, t * 9, t * 7, 0, 6.5); P.ball.tint(q, C2, 1);
      V.halo(x, z, y, 24, C, 0.9);
    }
    for (i = 0; i < this.pops.length; i++) {
      o = this.pops[i]; u = o.t / 0.35; w = 1 - u;
      for (j = 0; j < 10; j++) {
        a = j / 10 * 6.283 + o.x; var r0 = o.R * (0.15 + 0.55 * u), r1 = o.R * (0.35 + 0.65 * u), zz = o.z + Math.sin(j * 2.4) * 16;
        q = V.lines.putSeg(o.x + Math.cos(a) * r0, zz, o.y + Math.sin(a) * r0, o.x + Math.cos(a) * r1, zz, o.y + Math.sin(a) * r1, 6 * w + 1); V.lines.strip(q, j % 2 ? C : C2, 40, 0, 0, w);
      }
      V.halo(o.x, o.z, o.y, o.R * (0.5 + 0.4 * u), C, 0.6 * w);
    }
    var r = N.r * (Game.player.st.radius || 1);
    for (i = 0; i < this.sparks.length; i++) {
      o = this.sparks[i]; if (o.t < 0) continue;
      u = Math.min(1, o.t / o.T); w = Math.max(0, u - 0.22);
      var h = function (s) { return o.ev ? o.z0 * (1 - s) + 46 * Math.sin(Math.PI * s) : o.z0 * (1 - s * s); }, out = function (s) { return o.ev ? 34 * Math.sin(Math.PI * s) : 0; }, e1 = o.e && o.e.air ? Forest.alt2(o.e) : 4;
      var hx = U.lerp(o.x0, o.x, u) + Math.cos(o.a) * out(u), hy = U.lerp(o.y0, o.y, u) + Math.sin(o.a) * out(u), hz = h(u) + e1 * u;
      q = V.lines.putSeg(U.lerp(o.x0, o.x, w) + Math.cos(o.a) * out(w), h(w) + e1 * w, U.lerp(o.y0, o.y, w) + Math.sin(o.a) * out(w), hx, hz, hy, o.ev ? 7 : 5); V.lines.strip(q, C, 40, 0, 1, 0.95);
      V.halo(hx, hz, hy, 15, C2, 1);
      if (!(o.e && o.e.air)) V.halo(o.x, 3, o.y, 10 + r * 0.4 * u, C2, 0.35 * u);
    }
  },
  draw: function (ctx, t) {
    var N = Forest.skN.zenit, TAU = Math.PI * 2, i, o, u;
    for (i = 0; i < this.shells.length; i++) { o = this.shells[i]; u = Math.min(1, o.t / o.T); ctx.globalAlpha = 1; ctx.fillStyle = N.c; ctx.beginPath(); ctx.arc(U.lerp(o.x0, o.x1, u), U.lerp(o.y0, o.y1, u), 6, 0, TAU); ctx.fill(); }
    for (i = 0; i < this.pops.length; i++) { o = this.pops[i]; u = o.t / 0.35; ctx.globalAlpha = 1 - u; ctx.strokeStyle = N.c; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(o.x, o.y, o.R * (0.4 + 0.6 * u), 0, TAU); ctx.stroke(); }
    for (i = 0; i < this.sparks.length; i++) {
      o = this.sparks[i]; if (o.t < 0) continue; u = Math.min(1, o.t / o.T);
      ctx.globalAlpha = 1; ctx.fillStyle = N.c2; ctx.beginPath(); ctx.arc(U.lerp(o.x0, o.x, u), U.lerp(o.y0, o.y, u), 4, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
});

Forest.twinT = function (p, t, R, thru) {
  var q = p.target;
  if (t === q || t.air || !q || q.dead || q.zz || q.air || U.dist2(p.x, p.y, q.x, q.y) > R * R || (!thru && this.hiSeg(p.x, p.y, q.x, q.y))) return t;
  return q;
};
Forest.skAdd({
  id: 'locator', tags: [], reset: function () {}, busy: function () { return false; }, step: function () {},
  sync: function (V, P, t) {
    var p = Game.player, G = p.g2; if (!G || !Forest.air.length || !p.skills.locator) return;
    var R = G.g.range * Forest.g2rng(p, G), C = V.markCol(Forest.skN.locator.c), q = V.rings.put(p.x, 1.4, p.y, 0, R, 1, R), i, a;
    V.rings.disc(q, C, 2.5 / R, 0, 0, 0.35);
    for (i = 0; i < 7; i++) { a = t * 1.6 - i * 0.045; V.lines.strip(V.lines.line(p.x + Math.cos(a) * 46, p.y + Math.sin(a) * 46, p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, 6, 1.3), C, R, 0, 0, 0.26 * (1 - i / 7)); }
  },
  draw: function (ctx) {
    var p = Game.player, G = p.g2; if (!G || !Forest.air.length || !p.skills.locator) return;
    var R = G.g.range * Forest.g2rng(p, G), a = Game.time * 1.6;
    ctx.globalAlpha = 0.3; ctx.strokeStyle = Forest.skN.locator.c; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 6.283); ctx.moveTo(p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 40); ctx.lineTo(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R); ctx.stroke(); ctx.globalAlpha = 1;
  }
});
Forest.skAdd({
  id: 'wreck', tags: ['add'], D: [],
  reset: function () { this.D.length = 0; },
  busy: function () { return this.D.length > 0; },
  add: function (e) {
    var N = Forest.skN.wreck; if (this.D.length >= N.max) return;
    var h = Math.max(26, Forest.alt2(e) || 60), v = Math.sqrt(e.vx * e.vx + e.vy * e.vy) || 1, m = Math.min(70, v * N.T) / v;
    this.D.push({ x0: e.x, y0: e.y, x: e.x + e.vx * m, y: e.y + e.vy * m, h: h, t: 0, r: e.r, c: e.def.body });
  },
  step: function (p, L, k, cdt, mute, dt) {
    var N = Forest.skN.wreck, nb = this.nb || (this.nb = []), i, j, n, o, e, R = N.R(L) * p.st.radius;
    for (i = this.D.length - 1; i >= 0; i--) {
      o = this.D[i]; if ((o.t += dt) < N.T) continue;
      this.D.splice(i, 1); if (!L) continue;
      Game.grid.query(o.x, o.y, R + 40, nb);
      for (j = 0, n = 0; j < nb.length; j++) {
        e = nb[j]; if (e.dead || e.zz || e.hid || e.air || U.dist2(o.x, o.y, e.x, e.y) >= (R + e.r * 0.5) * (R + e.r * 0.5)) continue;
        if (n++ < N.bolts) FX.bolt(o.x, o.y, e.x, e.y, N.c);
        if (!e.boss && !e.mini && !e.pylon && !e.kon) { e.frz = Math.max(e.frz || 0, N.stun(L)); if (Spells.stuns.length < 40) Spells.stuns.push({ e: e, t: N.stun(L) }); }
        Enemies.damage(e, N.dmg(L) * k * (e.boss ? N.boss : 1), false, o.x, o.y, 0);
      }
      World.damageArea(o.x, o.y, R, N.dmg(L) * k);
      if (!(this.wrS > Game.time - 0.3 && this.wrS <= Game.time)) { this.wrS = Game.time; FX.strike(o.x, o.y); }
      FX.boom(o.x, o.y, R, N.c); FX.shake(3); Snd.play('wreckFall');
      this.hits = (this.hits || 0) + n; this.falls = (this.falls || 0) + 1;
    }
  },
  sync: function (V, P, t) {
    var N = Forest.skN.wreck, HOT = V.markCol('#ffb050'), SM = V.markCol('#4a4f56'), C = V.markCol(N.c), i, j, o, k, x, y, z, q, R = N.R(Game.player.skills.wreck || 1) * Game.player.st.radius;
    for (i = 0; i < this.D.length; i++) {
      o = this.D[i]; k = Math.min(1, o.t / N.T); x = U.lerp(o.x0, o.x, k); y = U.lerp(o.y0, o.y, k); z = 6 + o.h * (1 - k * k);
      V.halo(o.x, 3, o.y, 12 + R * 0.45 * k, C, 0.45 * k);
      for (j = 0; j < 3; j++) { q = V.debris.put(x + Math.cos(j * 2.1 + t * 9) * o.r * 0.4, z + Math.sin(j * 2 + t * 11) * 5, y + Math.sin(j * 2.1 + t * 9) * o.r * 0.4, t * 12 + j, o.r * (0.9 - j * 0.2), o.r * 0.35, o.r * 0.45); if (q >= 0) V.debris.tint(q, V.markCol(o.c), 1); }
      V.halo(x, z, y, o.r * 1.5, HOT, 0.9);
      for (j = 1; j < 5; j++) V.halo(x - (o.x - o.x0) * j * 0.12, z + j * 11, y - (o.y - o.y0) * j * 0.12, o.r * (0.7 + j * 0.16), j < 2 ? HOT : SM, 0.5 - j * 0.09);
    }
  },
  draw: function (ctx) {
    for (var i = 0; i < this.D.length; i++) { var o = this.D[i], k = o.t / Forest.skN.wreck.T; ctx.fillStyle = o.c; ctx.beginPath(); ctx.arc(U.lerp(o.x0, o.x, k), U.lerp(o.y0, o.y, k) - o.h * (1 - k * k) * 0.5, o.r * 0.7, 0, 6.283); ctx.fill(); }
  }
});
Forest.coverK = function (p) { var c = this.sk.cover; if (!c.w || !p.skills.cover) return 1; c.fl = 0.35; return 1 - this.skN.cover.k(p.skills.cover); };
Forest.skAdd({
  id: 'cover', tags: [], w: null, a: null, look: 0, fl: 0,
  reset: function () { this.w = this.a = null; this.look = this.fl = 0; },
  busy: function () { return !!this.w && Game.player.alive; },
  step: function (p, L, k, cdt, mute, dt) {
    if (!L) { this.w = null; return; }
    if (this.fl > 0) this.fl -= dt;
    if ((this.look -= dt) > 0) return;
    this.look = 0.1;
    var had = !!this.w, W = World.near, bd = Forest.skN.cover.R, i, w, d;
    this.w = null;
    for (i = 0; i < W.length; i++) {
      w = W[i];
      if (w.kind !== 'trunk' && w.kind !== 'stump' && w.kind !== 'blog' && w.kind !== 'tproot') continue;
      if (w.rw) d = Forest.barkGap(p, w);
      else { var dx = Math.max(w.x - p.x, 0, p.x - w.x - w.w), dy = Math.max(w.y - p.y, 0, p.y - w.y - w.h); d = Math.sqrt(dx * dx + dy * dy) - p.r; }
      if (d < bd) { bd = d; this.w = w; }
    }
    if (!this.w) this.a = null; else if (!had) this.fl = 1.2;
  },
  arc: function (p) {
    var w = this.w, a = Math.atan2(w.y + w.h / 2 - p.y, w.x + w.w / 2 - p.x);
    this.a = this.a === null ? a : U.turn(this.a, a, 0.25);
    return this.a;
  },
  sync: function (V, P, t) {
    var p = Game.player, C = V.markCol(Forest.skN.cover.c), DK = V.markCol('#12301c'), a = this.arc(p), R = p.r + 20, n = 7, b = 0.4 + 0.6 * U.clamp(this.fl / 0.35, 0, 1), i, j, q;
    for (i = 0; i < n; i++) {
      var a0 = a + (i / n - 0.5) * 2.4, a1 = a0 + 2.4 / n, x0 = p.x + Math.cos(a0) * R, y0 = p.y + Math.sin(a0) * R, x1 = p.x + Math.cos(a1) * R, y1 = p.y + Math.sin(a1) * R;
      for (j = 0; j < 2; j++) {
        q = V.lines.line(x0, y0, x1, y1, 14, 3 + j * 14); V.lines.strip(q, DK, 14, 0, 0, 0.8 * b);
        q = V.lines.line(x0, y0, x1, y1, 5 + 3 * b, 3.4 + j * 14); V.lines.strip(q, C, 14, 0, 0, b);
      }
    }
  },
  draw: function (ctx) {
    var p = Game.player, a = this.arc(p);
    ctx.globalAlpha = 0.4 + 0.6 * U.clamp(this.fl / 0.35, 0, 1); ctx.strokeStyle = Forest.skN.cover.c; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 18, a - 1.2, a + 1.2); ctx.stroke(); ctx.globalAlpha = 1;
  }
});
Forest.roverK = function (p) { var o = this.sk.rover; return o.t > 0 && p.skills.rover ? 1 + this.skN.rover.k(p.skills.rover) : 1; };
Forest.skAdd({
  id: 'rover', tags: [], t: 0, wet: null,
  reset: function () { this.t = 0; this.wet = null; },
  busy: function () { return this.t > 0 && Game.player.alive; },
  step: function (p, L, k, cdt, mute, dt) {
    if (this.t > 0) this.t -= dt;
    if (!L) return;
    var w = Forest.hullWet(p.x, p.y, Forest.hullIn[this.wet ? 1 : 0]);
    if (this.wet !== null && w !== this.wet) {
      if (this.t <= 0) Snd.play('turbo');
      this.t = Forest.skN.rover.t;
      FX.ring(p.x, p.y, p.r, p.r + 36, Forest.skN.rover.c, 0.3, 4);
    }
    this.wet = w;
  },
  sync: function (V, P, t) {
    var N = Forest.skN.rover, p = Game.player, C = V.markCol(N.c), DK = V.markCol('#1c2c14'), h = Forest.hd, c = Math.cos(h), s = Math.sin(h), al = Math.min(1, this.t), i, j, q;
    for (i = 0; i < 3; i++) {
      var u = (t * 2.2 + i / 3) % 1, d = p.r + 8 + u * 38, w = 13 * (1 - 0.35 * u), f = al * Math.min(1, (1 - u) * 2.5);
      for (j = -1; j <= 1; j += 2) {
        var x0 = p.x - c * d, y0 = p.y - s * d, x1 = x0 - c * 10 - s * w * j, y1 = y0 - s * 10 + c * w * j;
        q = V.lines.line(x0, y0, x1, y1, 9, 2.2); V.lines.strip(q, DK, 16, 0, 0, 0.5 * f);
        q = V.lines.line(x0, y0, x1, y1, 5, 2.6); V.lines.strip(q, C, 16, 0, 0, 0.95 * f);
      }
    }
  },
  draw: function (ctx, t) {
    var N = Forest.skN.rover, p = Game.player, i;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Forest.hd); ctx.strokeStyle = N.c; ctx.lineWidth = 4;
    for (i = 0; i < 3; i++) { var u = (t * 2.2 + i / 3) % 1, d = -(p.r + 8 + u * 38); ctx.globalAlpha = Math.min(1, this.t) * (1 - u); ctx.beginPath(); ctx.moveTo(d - 10, -12); ctx.lineTo(d, 0); ctx.lineTo(d - 10, 12); ctx.stroke(); }
    ctx.restore();
  }
});

Forest.V.skBatches = function (V, add) { var P = this.skb = {}; Forest.sks.forEach(function (s) { if (s.build) s.build(V, add, P); }); };
Forest.V.skSync = function (V) {
  var P = this.skb, t = Game.time;
  if (P) for (var i = 0; i < Forest.sks.length; i++) { var s = Forest.sks[i]; if (s.sync && s.busy()) s.sync(V, P, t); }
};
Forest.skDraw = function (ctx) {
  ctx.save();
  for (var i = 0; i < this.sks.length; i++) { var s = this.sks[i]; if (s.draw && s.busy()) s.draw(ctx, Game.time); }
  ctx.restore();
};
