(function () {
  var F = Forest, X = F.V, TAU = Math.PI * 2, HALF = Math.PI / 2, cos = Math.cos, sin = Math.sin;

  F.K.squad = {
    T: [22, 32], rest: [7, 11], first: 45, inK: 3, out: 0.18, mob: 0.4, share: 0.17, sh: { shellback: 0, brute: 0.1, charger: 0.12, spitter: 0.1 }, any: [6, 7, 8, 9], air: [12, 5, 8],
    cap: { grunt: [7, 8, 9, 10], spitter: [4, 5, 5, 6], shellback: [2, 2, 3, 3], runner: [12, 14, 16, 18], patrol: [6, 9, 9, 12] },
    more: { jelly: 3, flock: 6, bayonet: 2 }, cnt: { air: 0.7, steel: 0.72, lab: 0.85, hunt: 0.95 },
    sets: {
      air: { probe: 1, courier: 1, spotter: 0.8, bayonet: 1.1, airdrop: 0.8, flock: 1.1, manta: 1.2 },
      lab: { brute: 1.4, jelly: 1.2, charger: 1.3, hooker: 1 },
      steel: { bunker: 1.3, howitzer: 1.2, barrier: 1, shellback: 0.8, roller: 1 },
      hunt: { patrol: 1.3, runner: 1, recon: 1.1, amphibian: 1.1, pontoon: 1, beetle: 1 }
    }
  };
  F.sq = { k: '', t: 0, bag: [], c: {}, all: 0, ct: 0, n: 0 };
  F.sqCap = function (k) {
    var K = this.K.squad, p = Game.player;
    return Math.max((K.cap[k] || K.any)[p ? this.belt(p.x, p.y) : 0] * (k === 'shellback' ? 1 : this.startK()), this.sq.all * (K.sh[k] === undefined ? K.share : K.sh[k]));
  };
  F.K.start = { rate: 1.5, cap: 1.15, hold: 90, end: 180 };
  F.startK = function (k) {
    var K = this.K.start;
    return 1 + (K[k || 'rate'] - 1) * U.clamp((K.end - Game.time) / (K.end - K.hold), 0, 1);
  };
  F.sqN = function (k, n) {
    var c = this.sq.c, t = this.lab[k] || k, was = c[t] || 0;
    n = Math.max(1, Math.min(n, Math.ceil(this.sqCap(k) - was)));
    c[t] = was + n;
    return n;
  };
  F.sqK = function (k) {
    var K = this.K.squad, S = this.sq, T = S.k && K.sets[S.k];
    if ((S.c[this.lab[k] || k] || 0) >= this.sqCap(k)) return 0;
    if (!T) return 1;
    if (T[k]) return K.inK * T[k];
    return this.crowd[k] && k !== 'nest' ? K.mob : K.out;
  };
  F.sqMax = function (k) {
    var K = this.K.squad, T = this.sq.k && K.sets[this.sq.k], p = Game.player;
    return T && T[k] && p && this.belt(p.x, p.y) > 0 ? K.more[k] || 1 : 0;
  };
  F.sqCnt = function () { return this.K.squad.cnt[this.sq.k] || 1; };
  F.sqTick = function (dt) {
    var K = this.K.squad, S = this.sq, L = Game.enemies, i, j, k;
    if ((S.ct -= dt) <= 0) {
      S.ct = 0.4; S.c = {}; S.all = 0;
      for (i = 0; i < L.length; i++) if (!L[i].dead && !L[i].camp && !L[i].boss) { S.c[L[i].type] = (S.c[L[i].type] || 0) + 1; S.all++; }
    }
    if (Game.time < K.first || (S.t -= dt) > 0) return;
    if (S.k) { S.k = ''; S.t = U.rand(K.rest[0], K.rest[1]); this.K.airMax = K.air[2]; return; }
    if (!S.bag.length) { for (k in K.sets) S.bag.push(k); for (i = S.bag.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); k = S.bag[i]; S.bag[i] = S.bag[j]; S.bag[j] = k; } if (S.bag[S.bag.length - 1] === S.last) S.bag.unshift(S.bag.pop()); }
    S.k = S.last = S.bag.pop(); S.t = U.rand(K.T[0], K.T[1]); S.n++;
    this.K.airMax = K.air[S.k === 'air' ? 0 : 1];
  };

  F.K.ark = {
    from: 240, every: [70, 95], fall: 1.7, h: 1100, hit: 84, k: 1.4, sh: 0.55, wait: 1.6, open: 1.5, gap: [6, 7.5], waves: 6, up: 1.5, at: [0.64, 0.56], first: [0, 0], max: [1, 1, 1, 1], c: '#ff5a3a',
    crew: [['brute'], ['charger', 'charger'], ['amphibian', 'patrol'], ['jelly'], ['howitzer'], ['bunker'], ['barrier', 'charger']]
  };
  F.foes.ark = { hp: 320, speed: 0, dmg: 20, r: 38, coins: 14, xp: 46, body: '#f0f3f5', trim: '#3ff2dc', from: 1e9, w: 0, fo: 26, lab: 1, swim: 2, heavy: true, ranged: true, ark: true, ru: 'Ковчег', en: 'Ark' };
  F.n.ark = 0;
  F.arkF = null;
  F.arkT = 0; F.arkE = null; F.arkI = 0;

  F.arkSpot = function () {
    var K = this.K.ark, p = Game.player, w = Game.w / Game.scale / 2, h = Game.h / Game.scale / 2, R = Game.viewRadius(), i, a, x, y;
    if (!(w > 100) || w > R) { w = R * 0.85; h = R * 0.55; }
    for (i = 0; i < 18; i++) {
      a = this.hd + U.rand(-1, 1) * (0.5 + i * 0.16);
      x = p.x + cos(a) * w * K.at[0]; y = p.y + sin(a) * h * K.at[1] - h * 0.06;
      if (U.dist2(x, y, p.x, p.y) < 210 * 210 || this.poolAt(x, y, -76) || this.offBase({ x: x, y: y }).x !== x) continue;
      return { x: x, y: y };
    }
    return null;
  };
  F.arkCall = function (s) {
    var K = this.K.ark;
    this.hyClear(s, 90);
    this.arkF = { x: s.x, y: s.y, t: K.fall, T: K.fall, up: 0, mk: Bosses.mark({ k: 'disc', x: s.x, y: s.y, r: K.hit, t: K.fall, c: K.c, o: null, foe: true }) };
    Snd.play('hiveTell');
  };
  F.arkTick = function (dt) {
    var K = this.K.ark, p = Game.player, o = this.arkF, e = this.arkE, s, i, L = Game.enemies, w;
    if (o) {
      o.t -= dt;
      if (!o.up && Math.random() < dt * 30) FX.burst(o.x, o.y, 1, '#ffb35c', 160, 0.4, 4);
      if (o.t > 0) return;
      this.arkF = null;
      if (o.up) return;
      FX.blast(o.x, o.y, K.hit, K.c); FX.ring(o.x, o.y, 20, 210, '#fff0d8', 0.55, 7, true); FX.burst(o.x, o.y, 26, '#b8a27a', 330, 0.7, 6); FX.shake(9); Snd.play('quake');
      if (p.alive && U.dist2(p.x, p.y, o.x, o.y) < Math.pow(K.hit + p.r * 0.5, 2)) p.hurt(this.foes.ark.dmg * Enemies.dmgMult() * K.k);
      e = this.arkE = Enemies.spawn('ark', o.x, o.y, false, true);
      if (e) { e.x = o.x; e.y = o.y; e.esh = e.eshMax = e.maxHp * K.sh; }
      return;
    }
    if (e) { if (!e.dead && L.indexOf(e) >= 0) return; this.arkE = null; this.arkT = U.rand(K.every[0], K.every[1]); return; }
    if (!p || !p.alive || Game.time < K.from || Game.fit) return;
    if (this.arkT === -1) this.arkT = U.rand(0, 35);
    if ((this.arkT = Math.max(0, this.arkT - dt)) > 0) return;
    w = !!(World.shut || this.sl || this.hy || !this.alReady()) || L.length > CFG.scale.capHard - 12 || Game.nextBoss - Game.time < 14;
    for (i = 0; i < L.length && !w; i++) if (L[i].boss && !L[i].zz || L[i].mini) w = true;
    if (w || !(s = this.arkSpot())) { this.arkT = 3; return; }
    this.arkCall(s);
  };
  F.step_ark = function (e, f, dt, d) {
    var K = this.K.ark, p = Game.player, C, i, a, m;
    e.vx = e.vy = 0; e.ang = 0.5;
    if (f.L === 0) { f.L = 1; f.n = 0; f.t = K.wait; f.op = 0; f.crew = []; }
    if (p.alive && p.dashT <= 0 && (m = e.r + p.r * 0.7) > d && d > 1) { p.x = e.x + (p.x - e.x) / d * m; p.y = e.y + (p.y - e.y) / d * m; }
    f.op = U.clamp(f.op + (f.s === 1 ? 1 : -1) * dt / 0.4, 0, 1);
    if (f.t > 0) {
      if (f.s === 1 && !f.hit && f.t < K.open - 0.55) {
        f.hit = true; f.n++;
        if (!f.crew.length) { f.crew = K.crew.slice(); f.crew.sort(function () { return Math.random() - 0.5; }); }
        C = f.crew.pop();
        for (i = 0; i < C.length; i++) {
          a = Math.atan2(p.y - e.y, p.x - e.x) + (C.length > 1 ? (i ? 0.7 : -0.7) : 0);
          m = Enemies.spawn(C[i] === 'barrier' && !this.may('barrier') ? 'charger' : C[i], e.x + cos(a) * (e.r + 34), e.y + sin(a) * (e.r + 34), false, true);
          if (m) { FX.ring(m.x, m.y, 6, 46, '#3ff2dc', 0.4, 4); m.ang = a; }
        }
        Snd.play('leapTell');
      }
      return;
    }
    if (f.s === 0) {
      if (f.n >= K.waves) {
        e.dead = true; this.arkF = { x: e.x, y: e.y, t: K.up, T: K.up, up: 1, mk: null };
        FX.burst(e.x, e.y, 22, '#ffb35c', 300, 0.6, 5); FX.ring(e.x, e.y, 20, 170, '#ffd27d', 0.5, 6, true); Snd.play('jet');
        return;
      }
      f.s = 1; f.t = K.open; f.hit = false; Snd.play('rollTell');
    } else { f.s = 0; f.t = U.rand(K.gap[0], K.gap[1]) - K.open; }
  };

  var clean0 = F.labClean, tick0 = F.labTick, draw0 = F.labDraw;
  F.labClean = function () {
    clean0.call(this);
    this.sq.k = this.sq.last = ''; this.sq.t = 0; this.sq.bag.length = 0; this.sq.c = {}; this.sq.all = 0; this.sq.ct = 0; this.sq.n = 0; this.K.airMax = this.K.squad.air[2];
    this.arkF = this.arkE = null; this.arkT = -1; this.shoreClean();
  };
  F.labTick = function (dt) { tick0.call(this, dt); this.sqTick(dt); this.arkTick(dt); };
  F.labDraw = function (ctx) {
    var e = this.arkE, o = this.arkF, k; draw0.call(this, ctx);
    if (o) { k = o.t / o.T; if (o.up) k = 1 - k; ctx.globalAlpha = 0.9; ctx.fillStyle = '#f0f3f5'; ctx.beginPath(); ctx.arc(o.x, o.y - k * k * 500, 26, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    if (e && !e.dead && e.esh > 0) { ctx.strokeStyle = '#3ff2dc'; ctx.globalAlpha = 0.3 + 0.6 * e.esh / e.eshMax; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.75, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
  };

  X.LAB.ark = 'arkM';
  X.arkM = function (d) {
    var M = Models, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), W = d.body, G = '#59646e', D = '#23282e', T = d.trim, O = '#ff8a3a', i, an, c, s;
      a.cy(12, 0.72, 0.6, 0.3, D, 0, 0.42, 0, 0);
      a.cy(12, 0.86, 0.8, 0.6, G, 0, 0.86, 0, 1);
      a.cy(12, 0.8, 0.88, 1.35, W, 0, 1.82, 0, 2);
      a.cy(12, 0.46, 0.8, 0.62, '#dfe5e8', 0, 2.8, 0, 2);
      a.cy(12, 0.16, 0.44, 0.26, G, 0, 3.24, 0, 1); a.g(M.S(0.15, 7, 5), O, 0, 3.42, 0);
      a.g(new THREE.TorusGeometry(0.85, 0.05, 3, 18), T, 0, 1.26, 0, HALF); a.g(new THREE.TorusGeometry(0.81, 0.04, 3, 18), T, 0, 2.46, 0, HALF);
      for (i = 0; i < 4; i++) {
        an = i * TAU / 4 + TAU / 8; c = cos(an); s = sin(an);
        a.cy(7, 0.17, 0.2, 1.15, O, c * 0.98, 1.62, s * 0.98, 1); a.cy(7, 0.05, 0.17, 0.24, D, c * 0.98, 2.3, s * 0.98, 0); a.g(M.C(0.14, 0.1, 0.1, 7), '#ffcf6a', c * 0.98, 1.0, s * 0.98);
        a.seg(0.1, 0.08, 5, G, c * 0.74, 0.95, s * 0.74, c * 1.42, 0.12, s * 1.42); a.cy(6, 0.2, 0.26, 0.1, D, c * 1.45, 0.06, s * 1.45, 1);
        an = i * TAU / 4; c = cos(an); s = sin(an);
        a(M.B(0.1, 0.62, 0.52), D, c * 0.8, 1.86, s * 0.8, 0, -an, 0); a.g(M.B(0.06, 0.34, 0.3), '#8fe8ff', c * 0.84, 1.95, s * 0.84, 0, -an, 0);
      }
      a.num('#59646e', 0, 3.0, 0.52, 7);
    });
  };
  X.rampM = function () {
    var M = Models, self = this;
    return M.build(function (raw) {
      var a = self.kit(raw), i;
      a.s([[0, -0.3], [1.05, -0.4], [1.05, 0.4], [0, 0.3]], 0, 0.07, '#8d99a3', 0, 0, 0);
      for (i = 0; i < 4; i++) a(M.B(0.06, 0.05, 0.6), '#ffb02e', 0.24 + i * 0.22, 0.05, 0);
      a.g(M.B(0.05, 0.05, 0.7), '#3ff2dc', 1.02, 0.05, 0);
    });
  };
  var batch0 = X.labBatches, fx0 = X.labFx;
  X.labFx = function (V) { fx0.call(this, V); this.arkSync(V, Game.time); this.spanSync(V, Game.time); };
  X.labBatches = function (V, add) {
    batch0.call(this, V, add);
    var B = View3D.Batch, P = this.lab, M = Models, g = this.arkM(F.foes.ark), r = this.rampM(), sh = new THREE.IcosahedronGeometry(1, 2);
    P.pod = add(new B(g.geo, V.matLit, 1, true)); P.pod.mesh.castShadow = true; add(new B(g.glow, V.matGlow, 1, false, P.pod));
    P.ramp = add(new B(r.geo, V.matLit, 4, true)); P.ramp.mesh.renderOrder = 2; add(new B(r.glow, V.matGlow, 4, false, P.ramp));
    P.dome = add(new B(sh, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false }), 1, true)); P.dome.mesh.renderOrder = 5;
    P.domeW = add(new B(sh, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }), 1, true)); P.domeW.mesh.renderOrder = 5;
    P.span = add(new B(this.bridgeM(), V.matLit, 3, true)); P.span.mesh.renderOrder = -0.5;
  };
  X.arkSync = function (V, t) {
    var o = F.arkF, P = this.lab, r = F.foes.ark.r, K = F.K.ark, k, y, i, q, C = V.markCol('#ffb35c');
    if (!o || !P) return;
    k = U.clamp(o.t / o.T, 0, 1); y = o.up ? K.h * Math.pow(1 - k, 2.2) : K.h * Math.pow(k, 1.6);
    P.pod.putR(o.x, y, o.y, 0, -0.5, 0, r);
    q = V.shadows.put(o.x, 0.8, o.y, 0, r * 1.9, 1, r * 1.9); if (q >= 0) V.shadows.disc(q, null, 0, 1.1, 1, 0.7 * (1 - y / K.h));
    for (i = 0; i < 5; i++) V.halo(o.x + sin(t * 40 + i) * 3, Math.max(2, y - r * (0.1 + i * 0.5)), o.y, r * (1.5 - i * 0.2), C, 0.9 - i * 0.14);
  };
  X.spanSync = function (V, t) {
    var L = F.tbr, P = this.lab, K = F.K.shore.span, W = this.labW || (this.labW = Models.color('#ffffff')), C = V.markCol(K.c), i, j, b, k, q, c, s, h, x0, y0, x1, y1, n;
    if (!P) return;
    for (i = 0; i < L.length; i++) {
      b = L[i]; k = Math.min(1, b.t / K.build); c = cos(b.a); s = sin(b.a);
      q = P.span.put(b.x, 0, b.y, b.a, b.L * k, b.w, b.w); if (q >= 0) P.span.tint(q, W, 1);
      if (!b.on || (b.T - b.t < 1.5 && Math.floor(t * 10) % 2)) continue;
      for (h = -1; h <= 1; h += 2) {
        n = 7; x0 = b.x - c * b.L / 2 - s * h * b.w * 0.45; y0 = b.y - s * b.L / 2 + c * h * b.w * 0.45;
        for (j = 1; j <= n; j++) {
          q = j < n ? sin(t * 31 + j * 2.7 + h) * 7 : 0; x1 = b.x + c * b.L * (j / n - 0.5) - s * (h * b.w * 0.45 + q); y1 = b.y + s * b.L * (j / n - 0.5) + c * (h * b.w * 0.45 + q);
          k = V.lines.line(x0, y0, x1, y1, 4, 11); V.lines.strip(k, C, 30, 0, 0, 0.95);
          x0 = x1; y0 = y1;
        }
        for (j = -1; j <= 1; j += 2) V.halo(b.x + c * j * b.L * 0.47 - s * h * b.w * 0.45, 13, b.y + s * j * b.L * 0.47 + c * h * b.w * 0.45, 20, C, 0.6 + 0.3 * sin(t * 13 + j + h));
      }
    }
  };
  X.foe_ark = function (V, e, b, k, r, t) {
    var P = this.lab, f = e.fly, W = this.labW || (this.labW = Models.color('#ffffff')), i, a, q, h, C, u;
    u = f.op || 0; u = u * u * (3 - 2 * u);
    for (i = 0; i < 4; i++) {
      a = i * TAU / 4 + e.ang;
      q = P.ramp.putR(e.x + cos(a) * r * 0.86, r * (0.62 - 0.1 * u), e.y + sin(a) * r * 0.86, 0, -a, 1.5 - 1.98 * u, r); if (q >= 0) P.ramp.tint(q, W, e.flash > 0 ? 6 : 1);
      if (u > 0.3) V.halo(e.x + cos(a) * r * 0.95, r * 0.7, e.y + sin(a) * r * 0.95, r * 0.9 * u, V.markCol('#8fe8ff'), 0.7 * u);
    }
    V.halo(e.x, r * 3.45, e.y, r * 0.7, V.markCol('#ff8a3a'), 0.5 + 0.4 * sin(t * 5));
    if (!(e.esh > 0)) return;
    h = e.esh / e.eshMax; C = V.markCol(h > 0.5 ? '#3ff2dc' : (h > 0.25 ? '#ffd23a' : '#ff5a3a'));
    a = r * 1.95 * (1 + 0.012 * sin(t * 4)); u = (h < 0.3 ? 0.55 + 0.45 * Math.abs(sin(t * 11)) : 1) * (e.flash > 0 ? 2.4 : 1);
    q = P.dome.putR(e.x, r * 1.35, e.y, 0, t * 0.12, 0, a); if (q >= 0) P.dome.tint(q, C, u);
    q = P.domeW.putR(e.x, r * 1.35, e.y, 0, t * 0.12, 0, a * 1.005); if (q >= 0) P.domeW.tint(q, C, u);
  };
})();
