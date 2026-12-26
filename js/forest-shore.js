(function () {
  var F = Forest;
  F.K.shore = {
    pad: 0.3,
    hop: 235, v: 400, h: 40,
    wait: [0.25, 0.6], T: [0.32, 0.62],
    legs: { patrol: 1, bunker: 1, howitzer: 1, runner: 1, beetle: 1 },
    brMax: 1900, brT: 16, brV: 1.2,
    span: { max: 420, w: 70, build: 1.3, T: 16, k: 0.7, gap: 0.55, n: 5, wait: 2.5, every: 45, rush: 3.2, c: '#ffd23a' },
    poke: { range: 430, tell: 0.75, cd: [2.8, 4.4], first: [0.2, 1.2], max: [3, 4, 5, 6], gap: 0.22, v: 235, k: 0.6, r: 6, c: '#ff8a5a' }
  };
  F.pWet = false; F.pokeN = 0; F.pokeT = 0;
  F.tbr = [];
  F.spT = 0; F.spW = 0; F.spN = 0;

  F.poolAt = function (x, y, pad) {
    var P = World.pools, best = null, bg = 0, i, q, rr, dx, dy, d2, g;
    for (i = 0; i < P.length; i++) {
      q = P[i]; rr = q.r - pad; dx = x - q.x; dy = y - q.y; d2 = dx * dx + dy * dy;
      if (rr > 0 && d2 < rr * rr && (g = rr - Math.sqrt(d2)) > bg) { bg = g; best = q; }
    }
    return best && World.bridges.length && this.onBridge(World.bridges, x, y, 0) ? null : best;
  };
  F.dryPos = function (x, y, r) {
    var i, q, dx, dy, L;
    for (i = 0; i < 8 && (q = this.poolAt(x, y, -r)); i++) {
      dx = x - q.x; dy = y - q.y; L = Math.sqrt(dx * dx + dy * dy);
      if (L < 1) { dx = 1; dy = 0; L = 1; }
      x = q.x + dx / L * (q.r + r + 4); y = q.y + dy / L * (q.r + r + 4);
    }
    return { x: x, y: y };
  };
  F.dry = function (e) {
    var d = e.def;
    return !(d.swim || e.boss || e.mini || e.air || e.lk || e.chain || e.sub || e.toss > 0 || e.kon || d.mb || d.pylon || d.nest || d.dummy || d.larva || e.fuse > 0 || e.roll === 2 || e.charge > 0 ||
      (e.type === 'patrol' && e.fly && e.fly.s === 2) || (e.fly && e.fly.drop > 0));
  };

  F.shoreTick = function (dt) {
    var L = Game.enemies, p = Game.player, n = 0, i;
    this.pWet = !!(p && p.alive && !this.sl && !this.eye && World.pools.length && this.poolAt(p.x, p.y, 8));
    for (i = 0; i < L.length; i++) if (L[i].pk && !L[i].dead && L[i].aim > 0) n++;
    this.pokeN = n; if (this.pokeT > 0) this.pokeT -= dt;
    this.spanTick(dt, L, p);
  };
  F.shoreClean = function () { this.tbr.length = 0; this.spT = 20; this.spW = 0; this.spN = 0; };

  F.wetSeg = function (x0, y0, x1, y1, max) {
    var L = Math.min(max, U.dist(x0, y0, x1, y1)), a = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(a), s = Math.sin(a), q;
    for (q = 20; q < L; q += 36) if (this.poolAt(x0 + c * q, y0 + s * q, 4)) return true;
    return false;
  };
  F.bridgeFor = function (e, p) {
    var B = World.bridges, best = null, bs = this.K.shore.brMax, i, s, b, h, q, x0, y0, x1, y1;
    for (i = 0; i < B.length; i++) for (b = B[i], h = b.L / 2 + 14, s = -1; s <= 1; s += 2) {
      x0 = b.x - Math.cos(b.a) * h * s; y0 = b.y - Math.sin(b.a) * h * s; x1 = b.x + Math.cos(b.a) * h * s; y1 = b.y + Math.sin(b.a) * h * s;
      if (U.dist2(x1, y1, p.x, p.y) > U.dist2(x0, y0, p.x, p.y)) continue;
      q = U.dist(e.x, e.y, x0, y0) + b.L + U.dist(x1, y1, p.x, p.y);
      if (q < bs) { bs = q; best = { x0: x0, y0: y0, x1: x1, y1: y1, s: 0, t: 0, ck: 0.6, b: b }; }
    }
    return best;
  };
  F.brStep = function (e, x0, y0, dt, sp, d) {
    var K = this.K.shore, G = e.br, p = Game.player, v = Math.sqrt(e.vx * e.vx + e.vy * e.vy), tx, ty, L, b = G.b, c, s, o;
    G.t += dt; G.ck -= dt;
    if (G.t > K.brT || b.dead || this.pWet || (G.s === 0 && G.ck <= 0 && !this.wetSeg(e.x, e.y, p.x, p.y, 420))) { e.br = null; return; }
    if (G.ck <= 0) G.ck = 0.6;
    if (v < 5 || e.cast || e.aim > 0) return;
    tx = (G.s ? G.x1 : G.x0) - x0; ty = (G.s ? G.y1 : G.y0) - y0; L = Math.sqrt(tx * tx + ty * ty) || 1;
    if (L < 26) { if (G.s) { e.br = null; return; } G.s = 1; tx = G.x1 - x0; ty = G.y1 - y0; L = Math.sqrt(tx * tx + ty * ty) || 1; }
    v = Math.max(v, sp) * (d > Game.viewRadius() * 1.1 ? K.brV : 1);
    e.vx = tx / L * v; e.vy = ty / L * v; e.x = x0 + e.vx * dt; e.y = y0 + e.vy * dt;
    if (!G.s) return;
    c = Math.cos(b.a); s = Math.sin(b.a); o = (e.y - b.y) * c - (e.x - b.x) * s; L = b.w / 2 - 8;
    if (Math.abs((e.x - b.x) * c + (e.y - b.y) * s) < b.L / 2 && Math.abs(o) > L) { o -= o > 0 ? L : -L; e.x += s * o; e.y -= c * o; }
  };

  F.spanSpot = function (e, a) {
    var K = this.K.shore.span, c = Math.cos(a), s = Math.sin(a), q, w0 = -1, x, y, i;
    for (q = e.r * 0.5; q < 90 + K.max; q += 10) {
      x = e.x + c * q; y = e.y + s * q;
      if (this.poolAt(x, y, -4)) { if (w0 < 0) w0 = q; continue; }
      if (w0 < 0) { if (q > 90) return null; continue; }
      if (q - w0 > K.max || World.blocked(x + c * 30, y + s * 30)) return null;
      q = { L: q - w0 + 64, a: a, x: e.x + c * (w0 + q) / 2, y: e.y + s * (w0 + q) / 2 };
      for (i = 0; i < World.bridges.length; i++) if (U.dist2(World.bridges[i].x, World.bridges[i].y, q.x, q.y) < 170 * 170) return null;
      return q;
    }
    return null;
  };
  F.spanPlan = function (e, f, dt, d, dx, dy) {
    var K = this.K.shore.span, s;
    if (this.sl || this.tbr.length > 1 || (f.sc = (f.sc || 0) - dt) > 0) return false;
    f.sc = 0.2;
    if (d < 120 || d > 1100 || this.poolAt(e.x, e.y, 0) || !(s = this.spanSpot(e, Math.atan2(dy, dx)))) return false;
    this.tbr.push({ x: s.x, y: s.y, a: s.a, L: s.L, w: K.w, el: 1, t: 0, T: K.build + K.T, cd: 0, dmg: e.dmg * K.k, src: e, on: false });
    f.s = 4; f.t = K.build; f.a = s.a; f.L = 0; f.rush = 0; e.vx = e.vy = 0;
    Snd.play('rollTell');
    return true;
  };
  F.spanTick = function (dt, E, p) {
    var K = this.K.shore.span, L = this.tbr, i, j, b, n = 0, sx = 0, sy = 0, a, m, c, s;
    for (i = L.length - 1; i >= 0; i--) {
      b = L[i]; b.t += dt;
      if (!b.on && b.src && b.src.dead) b.t = b.T;
      if (!b.on && b.t >= K.build && b.t < b.T) { b.on = true; this.spN++; FX.shake(2); FX.ring(b.x, b.y, 10, b.L * 0.6, K.c, 0.5, 5); Snd.play('rockLand'); }
      if (b.t >= b.T) {
        c = Math.cos(b.a); s = Math.sin(b.a); b.dead = true; L.splice(i, 1); Snd.play('crack');
        for (j = -2; j <= 2; j++) FX.burst(b.x + c * b.L * j / 5, b.y + s * b.L * j / 5, 6, '#8a6b4a', 170, 0.5, 5);
        continue;
      }
      if (b.cd > 0) b.cd -= dt;
      if (!b.on || b.cd > 0 || !p || !p.alive || p.dashT > 0 || !this.onBridge([b], p.x, p.y, p.r * 0.5)) continue;
      b.cd = K.gap; p.hurt(b.dmg * (1 - p.st.parry));
      FX.bolt(p.x + U.rand(-50, 50), p.y + U.rand(-50, 50), p.x, p.y, K.c); FX.ring(p.x, p.y, 8, 44, K.c, 0.3, 4); Snd.play('zap');
    }
    if (this.spT > 0) this.spT -= dt;
    if (!p || !p.alive || this.pWet || this.sl || this.spT > 0 || L.length || World.shut || Game.fit) { this.spW = 0; return; }
    for (i = 0; i < E.length; i++) if (!E[i].dead && E[i].bank > 0 && !E[i].br && !E[i].def.swim && U.dist2(E[i].x, E[i].y, p.x, p.y) < 900 * 900) { n++; sx += E[i].x; sy += E[i].y; }
    this.spW = n >= K.n ? this.spW + dt : 0;
    if (this.spW < K.wait || this.n.pontoon >= 2) return;
    this.spW = 0; this.spT = K.every;
    a = Math.atan2(sy / n - p.y, sx / n - p.x); m = Enemies.ringMin();
    s = this.dryPos(p.x + Math.cos(a) * m, p.y + Math.sin(a) * m, 26);
    m = Enemies.spawn('pontoon', s.x, s.y, false, true);
    if (m && m.fly) m.fly.rush = 1;
  };

  F.hopSpot = function (e, a, max) {
    var c = Math.cos(a), s = Math.sin(a), wet = false, q, x, y;
    for (q = 12; q <= max; q += 16) {
      x = e.x + c * q; y = e.y + s * q;
      if (this.poolAt(x, y, -e.r * 0.4)) { wet = true; continue; }
      if (wet) return World.blocked(x, y) ? null : { x: x, y: y, L: q };
    }
    return null;
  };
  F.hopTo = function (e, x, y, L) {
    var K = this.K.shore, f = e.fly;
    if (f && f.mk) { f.mk.t = 0; f.mk = null; }
    if (f && f.s) f.s = 0;
    e.aim = 0; e.pk = 0;
    e.wj = { x0: e.x, y0: e.y, x: x, y: y, t: 0, T: U.clamp(L / K.v, K.T[0], K.T[1]) };
    e.hop = 1; e.lift = 0;
    FX.burst(e.x, e.y, 5, '#dff6ff', 120, 0.3, 3);
  };
  F.hopStep = function (e, dt) {
    var J = e.wj, k;
    J.t += dt; k = Math.min(1, J.t / J.T);
    e.vx = e.vy = 0;
    e.x = J.x0 + (J.x - J.x0) * k; e.y = J.y0 + (J.y - J.y0) * k;
    e.ang = Math.atan2(J.y - J.y0, J.x - J.x0);
    e.lift = Math.sin(Math.PI * k) * this.K.shore.h;
    if (k < 1) return;
    e.wj = null; e.hop = 0; e.lift = 0; e.bank = 0;
    FX.burst(e.x, e.y, 5, '#b8a27a', 110, 0.3, 3);
  };

  F.shore = function (e, x0, y0, dt, sp, d) {
    var K = this.K.shore, p = Game.player, pad = e.r > 20 ? -e.r * 0.4 : e.r * K.pad, q, i, a, s, best, nx, ny, L, vn, tx, ty, tl, v;
    if (e.bank > 0) e.bank -= dt;
    if (!this.dry(e)) return;
    if (this.pWet || e.pk) this.poke(e, x0, y0, dt, d);
    if (e.br) this.brStep(e, x0, y0, dt, sp, d);
    if (!(q = this.poolAt(e.x, e.y, pad))) return;
    e.bank = 0.6; e.wjT = (e.wjT || 0) - dt;
    if (this.poolAt(x0, y0, pad)) {
      if (e.wjT > 0 || e.cast) return;
      e.wjT = 0.3; best = null;
      for (i = 0; i < 8; i++) { a = e.ang + i * Math.PI / 4; s = this.hopSpot(e, a, 330); if (s && (!best || s.L < best.L)) best = s; }
      if (best) this.hopTo(e, best.x, best.y, best.L);
      else { s = this.dryPos(e.x, e.y, e.r); a = Math.atan2(s.y - e.y, s.x - e.x); e.x += Math.cos(a) * sp * dt; e.y += Math.sin(a) * sp * dt; }
      return;
    }
    v = Math.sqrt(e.vx * e.vx + e.vy * e.vy);
    a = K.legs[e.type] || d > Game.viewRadius() * 1.1;
    if (!a && !e.br && e.wjT <= 0 && !this.pWet && !e.cast && v > 5) { e.wjT = 0.5; e.br = this.bridgeFor(e, p); }
    if (a && e.wjT <= 0 && !this.pWet && !e.cast && v > 5) {
      e.wjT = U.rand(K.wait[0], K.wait[1]); a = Math.atan2(e.vy, e.vx);
      s = this.hopSpot(e, a, K.hop) || this.hopSpot(e, a + 0.6, K.hop) || this.hopSpot(e, a - 0.6, K.hop);
      if (s) { e.x = x0; e.y = y0; this.hopTo(e, s.x, s.y, s.L); return; }
    }
    nx = x0 - q.x; ny = y0 - q.y; L = Math.sqrt(nx * nx + ny * ny) || 1; nx /= L; ny /= L;
    vn = e.vx * nx + e.vy * ny; tx = e.vx - nx * Math.min(0, vn); ty = e.vy - ny * Math.min(0, vn); tl = Math.sqrt(tx * tx + ty * ty);
    if (!this.pWet && tl < v * 0.35) { s = e.phase > 3.14 ? 1 : -1; tx = -ny * s * v; ty = nx * s * v; tl = v; }
    s = tl > 1 ? Math.min(v, tl * 1.5) / tl : 0;
    e.vx = tx * s; e.vy = ty * s;
    e.x = x0 + e.vx * dt; e.y = y0 + e.vy * dt;
    if (this.poolAt(e.x, e.y, pad)) { e.x = x0; e.y = y0; e.vx = e.vy = 0; }
  };

  F.poke = function (e, x0, y0, dt, d) {
    var K = this.K.shore.poke, p = Game.player, t = e.def;
    if (t.ranged || t.heavy || t.caster || t.roller || t.beetle || t.charger || e.camp && e.zz || e.frz > 0 || (e.fly && e.fly.s)) return;
    if (!e.pk) e.pk = U.rand(K.first[0], K.first[1]);
    if (e.aim > 0) {
      e.aim -= dt; e.x = x0; e.y = y0; e.vx = e.vy = 0;
      if (e.aim > 0) return;
      e.aim = 0; e.pk = U.rand(K.cd[0], K.cd[1]);
      if (!p.alive || d > K.range * 1.3) return;
      Game.spawnEnemyBullet(e.x + Math.cos(e.ang) * e.r, e.y + Math.sin(e.ang) * e.r, e.ang, K.v, e.dmg * K.k, K.c, { r: K.r });
      FX.spray(e.x + Math.cos(e.ang) * e.r, e.y + Math.sin(e.ang) * e.r, e.ang, 4, K.c, 150);
      return;
    }
    if (!this.pWet) { e.pk = 0; return; }
    if ((e.pk -= dt) > 0) return;
    e.pk = 0.15;
    if (d > K.range || (e.bank <= 0 && d > 240) || this.pokeT > 0 || this.pokeN >= K.max[this.belt(p.x, p.y)] || this.hiSeg(e.x, e.y, p.x, p.y)) return;
    e.aim = K.tell; this.pokeN++; this.pokeT = K.gap;
  };
})();
