var Spells = {
  N: {
    disc: { cd: function (L) { return 2.6 - 0.2 * (L - 1); }, n: function (L) { return L >= 5 ? 4 : (L >= 4 ? 3 : (L >= 2 ? 2 : 1)); },
      dmg: function (L) { return 28 + 10 * L; }, hops: 5, sp: 620, r: 13, seek: 300, life: 2.6,
      circN: function () { return 3; }, circSp: 540, hitCd: 0.3 },
    rocket: { cd: function (L) { return 3.5 - 0.5 * (L - 1); }, n: function (L) { return L >= 5 ? 5 : (L >= 3 ? 4 : (L >= 2 ? 3 : 2)); },
      dmg: function (L) { return 28 + 16 * L; }, blast: function (L) { return 60 + 8 * L; },
      range: 650, sp0: 300, sp1: 560, turn: 6, life: 3,
      hailN: 10, hailCd: 5, hailK: 1.5, hailFan: 1.2, cap: 40 },
    ram: { dmg: function (L) { return 100 + 40 * L; }, knock: function (L) { return 50 + 8 * L; },
      w: function (L) { return 34 + 6 * L; }, cdK: 0.94, cdMin: 0.8, gap: 0.3,
      waveR: function (L) { return 150 + 10 * L; }, waveDmg: function (L) { return 20 + 12 * L; }, waveKnock: 55 },
    dome: { cd: function (L) { return 9 - 0.75 * (L - 1); }, dur: function (L) { return 2 + 0.25 * (L - 1); },
      r: function (L) { return 120 + 16 * L; }, dmg: function (L) { return 80 * L; }, knock: 60,
      mirK: 3, mirSp: 520 },
    mortar: { fly0: 0.45, flyV: 1100, flyMax: 1.05, lock: 0.3, arc: 230, spread: 0.4, gap: 0.09, c: '#ffd27d' },
    shove: { cd: function (L) { return 8 - 0.75 * (L - 1); }, r: function (L) { return 225 + 30 * L; },
      dmg: function (L) { return 20 * L; }, push: 840, heavyK: 0.45, T: 0.4, life: 0.35, mineK: 0.8, wait: 0.25, c: '#8fdcff' },
    net: { life: function (L) { return 1 + 0.5 * L; }, w: 14, slow: 0.35, tick: 0.1, gap: 0.2, cap: 36, c: '#b07ef5' },
    drone: { dmg: 14, rk: 18, cd: 0.5, cdFast: 0.36, fanL: 2, fanEvery: 3, fanN: 3, fanA: 0.2, wallL: 3, wallMax: 260, wallW: 10,
      fastL: 4, pierceL: 5, pick: 110, pickHeal: 45, every: 10, life: 20, lifeTech: 30, ring: 92, sp: 1.3, fetch: 240, max: 4 },
    torp: { cd: function (L) { return 3 - 0.3 * (L - 1); }, n: function (L) { return Math.min(5, L); },
      dmg: function (L) { return 56 + 22 * L; }, R: function (L) { return 66 + 8 * L; }, sp: 420, range: 560, over: 60, stun: 0.45, c: '#7fe7ff' },
    ghost: { n: function (L) { return L >= 3 ? 2 : 1; }, dmgK: function (L) { return 0.45 + 0.07 * L; }, hpK: 0.5,
      takeK: function (L) { return 2.6 - 0.15 * L; }, back: function (L) { return 7 - 0.6 * L; }, ring: 105, leash: 260,
      dodge: 120, sp: 1.15, r: 16, hitCd: 0.8, boom: 110, boomR: 130, nEvo: 2, c: '#7fe7ff' },
    swirl: { cd: 5, near: 170, far: 470, fly: 0.4, life: 2.6, R: 240, pull: 90, pull0: 250, heavyK: 0.45, tickT: 0.5, tick: 14,
      boom: 60, boomK: 0.55, cand: 14, c: '#e0c48a', cSea: '#8fe8ff' }
  },

  saws: [], rockets: [],
  shells: [], pushes: [], surge: null, nets: [], netNext: 0, netTk: 0,
  walls: [], wallTk: 0, torps: [], ghosts: [], ghN: 0, swirls: [], dHead: 0, px: 0, py: 0,
  reset: function () {
    this.saws.length = 0; this.rockets.length = 0;
    this.shells.length = 0; this.pushes.length = 0; this.surge = null; this.nets.length = 0; this.netNext = 0;
    this.walls.length = 0; this.torps.length = 0; this.ghosts.length = 0; this.ghN = 0; this.swirls.length = 0; this.dHead = 0; this.px = this.py = 0;
  },

  lv: function (p, id) { return p.skills[id] || 0; },
  on: function (p) {
    return this.saws.length || this.rockets.length || p.domeT > 0 || (p.skills.ram && p.dashT > 0) ||
      this.shells.length || this.nets.length || this.surge || this.walls.length || this.torps.length ||
      this.ghosts.length || this.swirls.length;
  },

  update: function (p, dt) {
    if (!p.alive) return;
    this.track(p, dt);
    var mute = p.muteT > 0, k = p.st.dmg * p.st.tech, L, cdt = Player.gcdt(p, dt);
    if ((L = this.lv(p, 'disc'))) {
      if (p.evo.disc) this.circ(p, L, mute);
      else if (!mute && (p.discCd -= cdt) <= 0) p.discCd = this.throwSaws(p, L) ? this.N.disc.cd(L) : 0.5;
    }
    if ((L = this.lv(p, 'rocket')) && !mute && (p.rocketCd -= cdt) <= 0) {
      p.rocketCd = (World.sea ? this.lob(p, L) : this.launch(p, L)) ? (p.evo.rocket ? this.N.rocket.hailCd : this.N.rocket.cd(L)) : 0.5;
    }
    if ((L = this.lv(p, 'dome'))) this.dome(p, L, dt, mute, k);
    if ((L = this.lv(p, 'ram'))) this.ram(p, L, k);
    if ((L = this.lv(p, 'shove')) && !mute && (p.shoveCd -= cdt) <= 0) p.shoveCd = this.shove(p, L) ? this.N.shove.cd(L) : this.N.shove.wait;
    if ((L = this.lv(p, 'torpedo')) && World.sea && !mute && (p.torpCd -= cdt) <= 0) p.torpCd = this.fireTorps(p, L) ? this.N.torp.cd(L) : 0.4;
    if (World.sea && (p.st.burn > 0 || this.ghosts.length)) this.stepGhosts(p, dt, mute);
    if (this.torps.length) this.stepTorps(p, dt, k);
    if (this.swirls.length) this.stepSwirls(p, dt, k);
    if (this.saws.length) this.stepSaws(p, dt, k, mute);
    if (this.rockets.length) this.stepRockets(p, dt, k);
    if (this.shells.length) this.stepShells(p, dt, k);
    if (this.surge) this.stepSurge(p, dt, k);
    if (this.pushes.length) this.stepPushes(dt);
    if (this.nets.length) this.stepNets(dt);
  },

  throwSaws: function (p, L) {
    var N = this.N.disc, n = N.n(L), tg = Game.nearestEnemy(p.x, p.y, 520);
    if (!tg) return false;
    var a0 = U.angleTo(p.x, p.y, tg.x, tg.y);
    for (var i = 0; i < n; i++) {
      var a = a0 + (i - (n - 1) / 2) * 0.5;
      this.saws.push({ x: p.x, y: p.y, vx: Math.cos(a) * N.sp, vy: Math.sin(a) * N.sp, hops: N.hops, life: N.life,
        last: null, circ: false, hit: null, spin: Math.random() * 6 });
    }
    Snd.play('saw');
    return true;
  },

  circ: function (p, L, mute) {
    var N = this.N.disc, want = N.circN(L), have = 0, i, s;
    for (i = 0; i < this.saws.length; i++) if (this.saws[i].circ) have++;
    for (i = this.saws.length - 1; i >= 0; i--) {
      s = this.saws[i];
      if (s.circ) continue;
      if (have < want) {
        var sa = Math.atan2(s.vy, s.vx);
        s.circ = true; s.life = 1e9; s.hops = 0; s.hit = []; s.last = null;
        s.vx = Math.cos(sa) * N.circSp; s.vy = Math.sin(sa) * N.circSp;
        have++;
      } else this.saws.splice(i, 1);
    }
    while (have < want && !mute) {
      var a = Math.random() * 6.28;
      this.saws.push({ x: p.x, y: p.y, vx: Math.cos(a) * N.circSp, vy: Math.sin(a) * N.circSp, hops: 0, life: 1e9,
        last: null, circ: true, hit: [], spin: 0 });
      have++;
      Snd.play('saw');
    }
  },

  stepSaws: function (p, dt, k, mute) {
    var N = this.N.disc, L = this.lv(p, 'disc'), dmg = N.dmg(L) * k, near = this._near || (this._near = []);
    var hw = Math.min(Game.viewRadius(), Game.w / 2 / Game.scale) * 0.9;
    var hh = Math.min(Game.viewRadius(), Game.h / 2 / Game.scale) * 0.9;
    for (var i = this.saws.length - 1; i >= 0; i--) {
      var s = this.saws[i];
      s.off = s.circ && mute;
      if (s.off) continue;
      s.spin += dt * 22;
      if ((s.life -= dt) <= 0) { this.saws.splice(i, 1); continue; }
      var nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
      if (World.blocked(nx, ny) && !(s.circ && World.blocked(s.x, s.y))) {
        if (World.blocked(nx, s.y)) s.vx = -s.vx;
        if (World.blocked(s.x, ny)) s.vy = -s.vy;
        if (!World.blocked(nx, s.y) && !World.blocked(s.x, ny)) { s.vx = -s.vx; s.vy = -s.vy; }
        FX.spray(s.x, s.y, Math.atan2(s.vy, s.vx), 3, '#ffd27d', 160);
        if (!s.circ && --s.hops < 0) { this.saws.splice(i, 1); continue; }
        nx = s.x; ny = s.y;
      }
      s.x = nx; s.y = ny;
      if (s.circ) {
        var cx = Game.cam.x, cy = Game.cam.y;
        if (s.x < cx - hw && s.vx < 0 || s.x > cx + hw && s.vx > 0) s.vx = -s.vx;
        if (s.y < cy - hh && s.vy < 0 || s.y > cy + hh && s.vy > 0) s.vy = -s.vy;
        if (U.dist2(s.x, s.y, p.x, p.y) > 900 * 900) { s.x = p.x; s.y = p.y; }
      }
      Game.grid.query(s.x, s.y, N.r + 40, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j];
        if (e.dead || e.zz) continue;
        var rr = e.r + N.r;
        if (U.dist2(s.x, s.y, e.x, e.y) > rr * rr) continue;
        if (s.circ) {
          if ((e.sawCd || 0) > Game.time) continue;
          e.sawCd = Game.time + N.hitCd;
          Enemies.damage(e, dmg, false, s.x, s.y, 10);
          continue;
        }
        if (e === s.last) continue;
        Enemies.damage(e, dmg, false, s.x, s.y, 14);
        FX.spray(e.x, e.y, Math.atan2(s.vy, s.vx), 3, '#ffd27d', 180);
        s.last = e;
        if (--s.hops < 0) { s.life = 0; break; }
        var nb = Game.nearestEnemy(s.x, s.y, N.seek, [e]), sp = N.sp;
        if (nb) { var a = U.angleTo(s.x, s.y, nb.x, nb.y); s.vx = Math.cos(a) * sp; s.vy = Math.sin(a) * sp; }
        else { var b = Math.atan2(-s.vy, -s.vx) + U.rand(-0.8, 0.8); s.vx = Math.cos(b) * sp; s.vy = Math.sin(b) * sp; }
        Snd.play('saw');
        break;
      }
      if (s.life <= 0) this.saws.splice(i, 1);
    }
  },

  fattest: function (p, n) {
    var R2 = this.N.rocket.range * this.N.rocket.range, list = Game.enemies, best = this._best || (this._best = []);
    best.length = 0;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.dead || e.zz || e.inv || U.dist2(p.x, p.y, e.x, e.y) > R2) continue;
      if (best.length < n) best.push(e);
      else if (e.hp > best[n - 1].hp) best[n - 1] = e;
      else continue;
      for (var j = best.length - 1; j > 0 && best[j].hp > best[j - 1].hp; j--) { var t = best[j]; best[j] = best[j - 1]; best[j - 1] = t; }
    }
    return best;
  },

  launch: function (p, L) {
    var N = this.N.rocket, hail = !!p.evo.rocket, n = hail ? N.hailN : N.n(L);
    var tg = this.fattest(p, hail ? n : 1);
    if (!tg.length) return false;
    var a0 = U.angleTo(p.x, p.y, tg[0].x, tg[0].y);
    for (var i = 0; i < n && this.rockets.length < N.cap; i++) {
      var a = a0 + (n > 1 ? (i / (n - 1) - 0.5) : 0) * (hail ? N.hailFan * 2 : 0.9);
      this.rockets.push({ x: p.x, y: p.y, a: a, sp: N.sp0, tg: tg[i % tg.length], life: N.life, t: 0, h: hail });
    }
    FX.spray(p.x, p.y, a0, hail ? 14 : 10, '#ffe09a', 320);
    FX.burst(p.x, p.y, hail ? 8 : 5, '#9a9088', 70, 0.8, 5);
    FX.ring(p.x, p.y, 10, hail ? 60 : 44, '#ffd27d', 0.25, 3, true);
    Snd.play('rocket');
    return true;
  },

  stepRockets: function (p, dt, k) {
    var N = this.N.rocket, L = Math.max(1, this.lv(p, 'rocket')), near = this._near2 || (this._near2 = []);
    for (var i = this.rockets.length - 1; i >= 0; i--) {
      var r = this.rockets[i], boom = false;
      r.t += dt;
      if ((r.life -= dt) <= 0) boom = true;
      var tg = r.tg;
      if (!tg || tg.dead || tg.zz) {
        tg = r.tg = Game.nearestEnemy(r.x, r.y, 360);
      }
      if (tg) {
        var want = U.angleTo(r.x, r.y, tg.x, tg.y);
        r.a = U.turn(r.a, want, N.turn * dt);
      }
      r.sp = Math.min(N.sp1, r.sp + 600 * dt);
      r.x += Math.cos(r.a) * r.sp * dt;
      r.y += Math.sin(r.a) * r.sp * dt;
      if (World.blocked(r.x, r.y)) boom = true;
      if (!boom) {
        Game.grid.query(r.x, r.y, 40, near);
        for (var j = 0; j < near.length; j++) {
          var e = near[j], rr = e.r + 6;
          if (!e.dead && !e.zz && U.dist2(r.x, r.y, e.x, e.y) < rr * rr) { boom = true; break; }
        }
      }
      if (!boom) continue;
      this.rockets.splice(i, 1);
      this.blast(r.x, r.y, N.blast(L) * p.st.radius, N.dmg(L) * k * (r.h ? N.hailK : 1));
    }
  },

  lob: function (p, L) {
    var N = this.N.rocket, M = this.N.mortar, hail = !!p.evo.rocket, n = hail ? N.hailN : N.n(L);
    var tg = this.fattest(p, hail ? n : 1);
    if (!tg.length) return false;
    var R = N.blast(L) * p.st.radius;
    for (var i = 0; i < n && this.shells.length < N.cap; i++) {
      var e = tg[i % tg.length], rep = Math.floor(i / tg.length);
      var T = Math.min(M.flyMax, M.fly0 + U.dist(p.x, p.y, e.x, e.y) / M.flyV) + rep * M.gap + (hail ? i * 0.03 : 0);
      var oa = Math.random() * 6.28, or = rep ? R * M.spread : 0;
      this.shells.push({ x0: p.x, y0: p.y, x: p.x, y: p.y, tx: e.x + Math.cos(oa) * or, ty: e.y + Math.sin(oa) * or,
        ox: Math.cos(oa) * or, oy: Math.sin(oa) * or, tg: e, t: 0, T: T, k: 0, h: 0, R: R, hail: hail });
    }
    FX.burst(p.x, p.y, hail ? 10 : 6, '#9a9088', 90, 0.8, 5);
    FX.ring(p.x, p.y, 10, hail ? 56 : 40, M.c, 0.25, 3, true);
    Snd.play('rocket');
    return true;
  },

  stepShells: function (p, dt, k) {
    var N = this.N.rocket, M = this.N.mortar, L = Math.max(1, this.lv(p, 'rocket'));
    for (var i = this.shells.length - 1; i >= 0; i--) {
      var s = this.shells[i], e = s.tg;
      s.t += dt;
      if (e && s.T - s.t > M.lock) {
        if (e.dead || e.zz) s.tg = null;
        else { s.tx = e.x + s.ox; s.ty = e.y + s.oy; }
      }
      s.k = Math.min(1, s.t / s.T);
      s.x = s.x0 + (s.tx - s.x0) * s.k; s.y = s.y0 + (s.ty - s.y0) * s.k;
      s.h = Math.sin(Math.PI * s.k) * M.arc * Math.min(1, 0.4 + s.T / M.flyMax * 0.6);
      if (s.k < 1) continue;
      this.shells.splice(i, 1);
      if (!World.land(s.tx, s.ty)) {
        FX.burst(s.tx, s.ty, 12, '#e8fbff', 230, 0.5, 4);
        FX.ring(s.tx, s.ty, 8, s.R * 0.8, '#e8fbff', 0.4, 3, true);
      }
      this.blast(s.tx, s.ty, s.R, N.dmg(L) * k * (s.hail ? N.hailK : 1));
    }
  },

  shove: function (p, L) {
    var N = this.N.shove, R = N.r(L) * p.st.radius, R2 = (R + 60) * (R + 60), i, ok = false;
    var near = this._near6 || (this._near6 = []), eb = Game.ebullets;
    Game.grid.query(p.x, p.y, R + 60, near);
    for (i = 0; i < near.length && !ok; i++) if (!near[i].dead && !near[i].zz && U.dist2(p.x, p.y, near[i].x, near[i].y) < R2) ok = true;
    for (i = 0; i < eb.length && !ok; i++) if (U.dist2(p.x, p.y, eb[i].x, eb[i].y) < R2) ok = true;
    if (!ok) return false;
    this.surge = { x: p.x, y: p.y, r: p.r, R: R, t: 0, L: L, hit: [] };
    FX.ring(p.x, p.y, p.r, R, N.c, N.life, 7);
    FX.ring(p.x, p.y, p.r, R * 0.8, '#ffffff', N.life * 1.2, 3, true);
    if (World.sea && !World.land(p.x, p.y)) FX.burst(p.x, p.y, 14, '#e8fbff', 260, 0.45, 4);
    Snd.play('wardPush');
    return true;
  },

  stepSurge: function (p, dt, k) {
    var N = this.N.shove, W = this.surge, i, d2, a;
    W.t += dt;
    var r0 = W.r, r = W.r = p.r + (W.R - p.r) * Math.min(1, W.t / N.life);
    var near = this._near6 || (this._near6 = []), dmg = N.dmg(W.L) * k;
    Game.grid.query(W.x, W.y, r + 70, near);
    for (i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.zz || W.hit.indexOf(e) >= 0) continue;
      d2 = U.dist2(W.x, W.y, e.x, e.y);
      if (d2 > (r + e.r * 0.5) * (r + e.r * 0.5)) continue;
      W.hit.push(e);
      Enemies.damage(e, dmg, false, W.x, W.y, 0);
      if (e.dead) continue;
      if (e.boss || e.mini || e.def.nest || e.def.pylon || e.def.dummy || (e.def.ranged && e.aim > 0) || e.fuse > 0 || e.ward > 0 || e.cast || e.lk) continue;
      a = Math.atan2(e.y - W.y, e.x - W.x);
      this.push(e, a, N.push * (e.def.heavy ? N.heavyK : 1), false);
    }
    var eb = Game.ebullets, rr = r * r, q0 = Math.max(0, r0 - 30), rr0 = q0 * q0;
    for (i = 0; i < eb.length; i++) {
      var b = eb[i];
      d2 = U.dist2(W.x, W.y, b.x, b.y);
      if (d2 > rr || d2 < rr0) continue;
      a = Math.atan2(b.y - W.y, b.x - W.x);
      var sp = Math.hypot(b.vx, b.vy);
      if (b.vx * Math.cos(a) + b.vy * Math.sin(a) >= sp * 0.7) continue;
      b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.ang = a;
      FX.spray(b.x, b.y, a, 2, N.c, 140);
    }
    var G = Bosses.globs;
    for (i = G.length - 1; i >= 0; i--) {
      if (U.dist2(W.x, W.y, G[i].x, G[i].y) > rr) continue;
      FX.burst(G[i].x, G[i].y, 6, '#9fe05a', 120, 0.3, 3);
      G.splice(i, 1);
    }
    var C = World.crates;
    if (World.sea) {
      for (i = 0; i < C.length; i++) {
        var c = C[i];
        if (!c.ex || c.dead || W.hit.indexOf(c) >= 0 || World.land(c.x, c.y)) continue;
        if (U.dist2(W.x, W.y, c.x, c.y) > rr) continue;
        W.hit.push(c);
        this.push(c, Math.atan2(c.y - W.y, c.x - W.x), N.push * N.mineK, true);
      }
    }
    if (W.t >= N.life) this.surge = null;
  },

  push: function (o, a, v, mine) {
    var P = this.pushes, T = this.N.shove.T;
    for (var i = 0; i < P.length; i++) if (P[i].o === o) { P.splice(i, 1); break; }
    P.push({ o: o, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: T, T: T, mine: mine });
  },
  stepPushes: function (dt) {
    var P = this.pushes;
    for (var i = P.length - 1; i >= 0; i--) {
      var q = P[i], o = q.o;
      if ((q.t -= dt) <= 0 || o.dead) { P.splice(i, 1); continue; }
      var k = q.t / q.T, nx = o.x + q.vx * k * dt, ny = o.y + q.vy * k * dt;
      if (q.mine) {
        if (World.land(nx, ny) || World.blocked(nx, ny)) { P.splice(i, 1); continue; }
        o.x = nx; o.y = ny;
        continue;
      }
      if ((o.def.sea || o.wb) && World.land(nx, ny, o.r * 0.5)) { P.splice(i, 1); continue; }
      o.x = nx; o.y = ny;
      World.resolve(o);
    }
  },

  netOk: function () {
    if (Game.time < this.netNext) return false;
    this.netNext = Game.time + this.N.net.gap;
    return true;
  },
  netAdd: function (x0, y0, x1, y1, L) {
    var N = this.N.net;
    if (World.land(x0, y0) || World.land(x1, y1) || World.land((x0 + x1) / 2, (y0 + y1) / 2)) return;
    if (this.nets.length >= N.cap) this.nets.shift();
    this.nets.push({ x0: x0, y0: y0, x1: x1, y1: y1, t: N.life(L), T: N.life(L) });
  },
  stepNets: function (dt) {
    var N = this.N.net, S = this.nets, i;
    for (i = S.length - 1; i >= 0; i--) if ((S[i].t -= dt) <= 0) S.splice(i, 1);
    if ((this.netTk -= dt) > 0) return;
    this.netTk = N.tick;
    var near = this._near7 || (this._near7 = []);
    for (i = 0; i < S.length; i++) {
      var n = S[i], dx = n.x1 - n.x0, dy = n.y1 - n.y0, len2 = dx * dx + dy * dy || 1;
      Game.grid.query((n.x0 + n.x1) / 2, (n.y0 + n.y1) / 2, Math.sqrt(len2) / 2 + 40, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j];
        if (e.dead || e.zz) continue;
        var u = U.clamp(((e.x - n.x0) * dx + (e.y - n.y0) * dy) / len2, 0, 1), w = N.w + e.r;
        if (U.dist2(e.x, e.y, n.x0 + dx * u, n.y0 + dy * u) > w * w) continue;
        if (!(e.slowT > 0)) FX.burst(e.x, e.y, 2, N.c, 70, 0.25, 2);
        e.slowT = Math.max(e.slowT || 0, N.slow);
      }
    }
  },

  track: function (p, dt) {
    var dx = p.x - this.px, dy = p.y - this.py, d2 = dx * dx + dy * dy;
    if (d2 > 0.25 && d2 < 160000 * dt * dt + 1) this.dHead = Math.atan2(dy, dx);
    this.px = p.x; this.py = p.y;
  },

  droneN: function (p) {
    return Math.min(this.N.drone.max, p.st.turret + (p.st.turretLife > 0 ? 1 : 0)) * (p.evo.turret ? 2 : 1);
  },

  droneL: function (p) { return (p.skills.turret || 0) + (p.char.turret ? 1 : 0); },

  boatN: function () {
    var T = Game.turrets, n = 0;
    for (var i = 0; i < T.length; i++) if (T[i].boat) n++;
    return n;
  },
  droneKeep: function (p, cdt) {
    if ((p.turretCd -= cdt) > 0) return;
    p.turretCd = 0.8;
    var T = Game.turrets;
    if (this.boatN() >= this.droneN(p) || World.land(p.x, p.y, 4)) return;
    var h = this.dHead, bx = p.x - Math.cos(h) * 26, by = p.y - Math.sin(h) * 26;
    if (World.land(bx, by, 4)) { bx = p.x; by = p.y; }
    T.push({ x: bx, y: by, vx: 0, vy: 0, r: 10, hd: h, life: 1e9, cd: 0.3, ang: h, rk: !!p.evo.turret, n: 0, boat: true, fx: null, look2: 0 });
    FX.burst(bx, by, 8, '#e8fbff', 160, 0.4, 3);
    FX.ring(bx, by, 6, 40, CFG.col.tech, 0.3, 2);
    Snd.play('bubble');
  },

  stepDrones: function (p, dt) {
    var D = this.N.drone, T = Game.turrets, n = T.length, i, j;
    var head = this.dHead, spd = p.st.speed * D.sp, onW = !World.land(p.x, p.y, 4), rk = !!p.evo.turret;
    for (i = 0; i < n; i++) {
      var t = T[i];
      if (!t.boat) continue;
      t.rk = rk;
      if (onW && U.dist2(t.x, t.y, p.x, p.y) > 700 * 700) {
        t.x = p.x; t.y = p.y; t.vx = t.vy = 0; t.fx = null;
        FX.burst(t.x, t.y, 8, '#e8fbff', 160, 0.4, 3);
      }
      if ((t.look2 -= dt) <= 0) {
        t.look2 = 0.3;
        if (t.fx && Game.gems.indexOf(t.fx) < 0) t.fx = null;
        if (!t.fx) t.fx = this.fetchGem(p, t);
      }
      var tx, ty;
      if (t.fx) { tx = t.fx.x; ty = t.fx.y; }
      else {
        var a = head + Math.PI + (i - (n - 1) / 2) * (n > 2 ? 0.75 : 0.9), rr = D.ring + (i % 2) * 18;
        tx = p.x + Math.cos(a) * rr; ty = p.y + Math.sin(a) * rr;
      }
      var dx = tx - t.x, dy = ty - t.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var want = Math.min(spd * (t.fx ? 1.15 : 1), d * 3.5), sx = 0, sy = 0;
      for (j = 0; j < n; j++) {
        if (j === i) continue;
        var ox = t.x - T[j].x, oy = t.y - T[j].y, od = ox * ox + oy * oy;
        if (od < 900 && od > 0.01) { od = Math.sqrt(od); sx += ox / od * (30 - od) * 5; sy += oy / od * (30 - od) * 5; }
      }
      var k = Math.min(1, dt * 6);
      t.vx += (dx / d * want + sx - t.vx) * k;
      t.vy += (dy / d * want + sy - t.vy) * k;
      var nx = t.x + t.vx * dt, ny = t.y + t.vy * dt;
      if (World.land(nx, ny, 6)) {
        if (!World.land(nx, t.y, 6)) ny = t.y;
        else if (!World.land(t.x, ny, 6)) nx = t.x;
        else { nx = t.x; ny = t.y; t.vx = t.vy = 0; }
      }
      t.x = nx; t.y = ny;
      World.resolve(t);
      if (t.vx * t.vx + t.vy * t.vy > 100) t.hd = U.turn(t.hd, Math.atan2(t.vy, t.vx), 8 * dt);
    }
  },

  fetchGem: function (p, t) {
    var G = Game.gems, D = this.N.drone, F2 = D.fetch * D.fetch, P2 = p.st.pickup * p.st.pickup, T = Game.turrets, best = null, bd = 1e12;
    for (var i = 0; i < G.length; i++) {
      var g = G[i], d2 = U.dist2(g.x, g.y, p.x, p.y);
      if (d2 > F2 || d2 < P2) continue;
      var dd = U.dist2(g.x, g.y, t.x, t.y);
      if (dd >= bd || World.land(g.x, g.y, 4)) continue;
      var taken = false;
      for (var j = 0; j < T.length && !taken; j++) if (T[j] !== t && T[j].fx === g) taken = true;
      if (!taken) { bd = dd; best = g; }
    }
    return best;
  },

  dronePull: function (g, dt) {
    var T = Game.turrets, R = this.N.drone.pick, best = null, bd = R * R;
    for (var i = 0; i < T.length; i++) { var d2 = U.dist2(g.x, g.y, T[i].x, T[i].y); if (d2 < bd) { bd = d2; best = T[i]; } }
    if (!best) return 0;
    var d = Math.sqrt(bd);
    if (d < 14) return 2;
    var pull = 340 * (1 - d / R) + 160, a = U.angleTo(g.x, g.y, best.x, best.y);
    g.x += Math.cos(a) * pull * dt; g.y += Math.sin(a) * pull * dt;
    return 1;
  },
  droneNear: function (x, y, R) {
    var T = Game.turrets;
    for (var i = 0; i < T.length; i++) if (U.dist2(x, y, T[i].x, T[i].y) < R * R) return T[i];
    return null;
  },

  stepWalls: function (dt) {
    var D = this.N.drone, T = Game.turrets, W = this.walls, i, j;
    W.length = 0;
    for (i = 0; i < T.length; i++) {
      var best = -1, bd = D.wallMax * D.wallMax;
      for (j = 0; j < T.length; j++) {
        if (j === i) continue;
        var d2 = U.dist2(T[i].x, T[i].y, T[j].x, T[j].y);
        if (d2 < bd) { bd = d2; best = j; }
      }
      if (best < 0) continue;
      var a = Math.min(i, best), b = Math.max(i, best), dup = false;
      for (j = 0; j < W.length && !dup; j++) if (W[j].a === a && W[j].b === b) dup = true;
      if (!dup && !World.segBlocked(T[a].x, T[a].y, T[b].x, T[b].y)) W.push({ a: a, b: b, x0: T[a].x, y0: T[a].y, x1: T[b].x, y1: T[b].y });
    }
    if (!W.length) return;
    var eb = Game.ebullets;
    for (i = eb.length - 1; i >= 0; i--) {
      var q = eb[i], qr = D.wallW + (q.r || 4);
      for (j = 0; j < W.length; j++) {
        if (this.segD2(q.x, q.y, W[j]) > qr * qr) continue;
        FX.spray(q.x, q.y, Math.atan2(-q.vy, -q.vx), 2, CFG.col.tech, 120);
        eb.splice(i, 1);
        break;
      }
    }
    if ((this.wallTk -= dt) > 0) return;
    this.wallTk = 0.1;
    var near = this._near8 || (this._near8 = []);
    for (j = 0; j < W.length; j++) {
      var w = W[j], len = Math.sqrt(U.dist2(w.x0, w.y0, w.x1, w.y1));
      Game.grid.query((w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, len / 2 + 40, near);
      for (i = 0; i < near.length; i++) {
        var e = near[i], rr = D.wallW + e.r;
        if (e.dead || e.zz || e.boss || this.segD2(e.x, e.y, w) > rr * rr) continue;
        e.slowT = Math.max(e.slowT || 0, 0.25);
      }
    }
  },
  segD2: function (x, y, w) {
    var dx = w.x1 - w.x0, dy = w.y1 - w.y0, L2 = dx * dx + dy * dy || 1;
    var u = U.clamp(((x - w.x0) * dx + (y - w.y0) * dy) / L2, 0, 1);
    return U.dist2(x, y, w.x0 + dx * u, w.y0 + dy * u);
  },

  wetPath: function (x0, y0, x1, y1) {
    var n = Math.ceil(U.dist(x0, y0, x1, y1) / 36);
    for (var i = 1; i <= n; i++) {
      var k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
      if (World.land(x, y, 2) || World.blocked(x, y)) return false;
    }
    return true;
  },

  fireTorps: function (p, L) {
    var N = this.N.torp, n = N.n(L);
    if (World.land(p.x, p.y, 4)) return false;
    var tg = this._tg || (this._tg = []), skip = this._tsk || (this._tsk = []);
    tg.length = 0; skip.length = 0;
    for (var k = 0; k < 10 && tg.length < n; k++) {
      var e = Game.nearestEnemy(p.x, p.y, N.range, skip);
      if (!e) break;
      skip.push(e);
      if (World.land(e.x, e.y, 0) || !this.wetPath(p.x, p.y, e.x, e.y)) continue;
      tg.push(e);
    }
    if (!tg.length) return false;
    for (var i = 0; i < n; i++) {
      var t = tg[i % tg.length], rep = Math.floor(i / tg.length);
      var T = U.dist(p.x, p.y, t.x, t.y) / N.sp * 0.8, ax = t.x + (t.vx || 0) * T, ay = t.y + (t.vy || 0) * T;
      var a = U.angleTo(p.x, p.y, ax, ay) + (rep ? (rep % 2 ? 0.14 : -0.14) * Math.ceil(rep / 2) : 0);
      this.torps.push({ x: p.x, y: p.y, x0: p.x, y0: p.y, a: a, tg: t, left: Math.min(N.range, U.dist(p.x, p.y, ax, ay)) + N.over, t: 0, L: L });
    }
    FX.burst(p.x, p.y, 8, '#e8fbff', 150, 0.4, 3);
    Snd.play('torpGo');
    return true;
  },

  stepTorps: function (p, dt, k) {
    var N = this.N.torp;
    for (var i = this.torps.length - 1; i >= 0; i--) {
      var o = this.torps[i], s = N.sp * dt, boom = false;
      o.t += dt;
      var nx = o.x + Math.cos(o.a) * s, ny = o.y + Math.sin(o.a) * s;
      if (World.land(nx, ny, 2) || World.blocked(nx, ny)) boom = true;
      else { o.x = nx; o.y = ny; if ((o.left -= s) <= 0) boom = true; }
      var e = o.tg;
      if (e && (e.dead || e.zz)) e = o.tg = null;
      if (!boom && e && U.dist2(o.x, o.y, e.x, e.y) < (e.r + 12) * (e.r + 12)) boom = true;
      if (!boom) continue;
      this.torps.splice(i, 1);
      this.torpBoom(o.x, o.y, o.L, k);
    }
  },

  torpBoom: function (x, y, L, k) {
    var N = this.N.torp, R = N.R(L) * Game.player.st.radius, dmg = N.dmg(L) * k, near = this._near9 || (this._near9 = []);
    Game.grid.query(x, y, R + 40, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i], rr = R + e.r * 0.5;
      if (e.dead || e.zz || U.dist2(x, y, e.x, e.y) > rr * rr) continue;
      Enemies.damage(e, dmg, false, x, y, 0);
      if (e.dead) continue;
      if (e.boss || e.mini || e.elite || e.def.heavy || e.def.nest) e.slowT = Math.max(e.slowT || 0, 0.8);
      else e.frz = Math.max(e.frz || 0, N.stun);
    }
    World.damageArea(x, y, R, dmg);
    if (Bosses.oils.length) Bosses.oilBlast(x, y, R);
    FX.burst(x, y, 16, '#e8fbff', 280, 0.65, 4);
    FX.ring(x, y, 10, R, N.c, 0.4, 5);
    FX.ring(x, y, 6, R * 0.7, '#ffffff', 0.3, 3, true);
    Snd.play('splash');
  },

  ghostMax: function (p) { return p.st.burn > 0 ? (p.evo.burn ? this.N.ghost.nEvo : this.N.ghost.n(p.st.burn)) : 0; },

  stepGhosts: function (p, dt, mute) {
    var N = this.N.ghost, G = this.ghosts, L = Math.max(1, p.st.burn), want = this.ghostMax(p), n = 0;
    while (G.length < want) G.push({ on: false, back: 0.6, x: p.x, y: p.y, vx: 0, vy: 0, r: N.r, hd: p.ang, ang: p.ang, hp: 0, max: 1, cd: 0.4, fl: 0, tg: null, look: 0 });
    if (G.length > want) G.length = want;
    var spd = p.st.speed * N.sp, take = N.takeK(L);
    for (var i = 0; i < G.length; i++) {
      var g = G[i];
      if (!g.on) {
        if ((g.back -= dt) > 0 || !p.alive) continue;
        g.on = true; g.max = g.hp = p.st.maxHp * N.hpK; g.x = p.x; g.y = p.y; g.vx = g.vy = 0; g.hd = this.dHead; g.fl = 0; g.tg = null;
        FX.ring(p.x, p.y, 8, 60, N.c, 0.35, 3);
        FX.burst(p.x, p.y, 10, N.c, 160, 0.4, 3);
      }
      if (g.fl > 0) g.fl -= dt;
      this.ghostMove(p, g, i, dt, spd);
      this.ghostHits(g, take);
      if (g.hp <= 0) { this.ghostDie(p, g, L); continue; }
      n++;
      if (!mute && p.alive) this.ghostShoot(p, g, dt);
    }
    this.ghN = n;
  },

  ghostMove: function (p, g, i, dt, spd) {
    var N = this.N.ghost, t = Game.time, j;
    var off = [-1.57, 1.57, 3.14][i % 3] + Math.sin(t * 0.8 + i * 2.1) * 0.45, rr = N.ring + Math.sin(t * 1.1 + i * 1.7) * 25;
    var ax = (p.x + Math.cos(this.dHead + off) * rr - g.x) * 3, ay = (p.y + Math.sin(this.dHead + off) * rr - g.y) * 3;
    var near = this._near10 || (this._near10 = []);
    Game.grid.query(g.x, g.y, N.dodge + 30, near);
    for (j = 0; j < near.length; j++) {
      var e = near[j];
      if (e.dead || e.zz) continue;
      var dx = g.x - e.x, dy = g.y - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1, w = N.dodge + e.r - d;
      if (w <= 0) continue;
      w = w / N.dodge * spd * 2.2;
      ax += dx / d * w; ay += dy / d * w;
    }
    var eb = Game.ebullets;
    for (j = 0; j < eb.length; j++) {
      var b = eb[j], bx = g.x - b.x, by = g.y - b.y;
      if (bx * bx + by * by > 110 * 110 || b.vx * bx + b.vy * by <= 0) continue;
      var bv = Math.hypot(b.vx, b.vy) || 1, sg = b.vx * by - b.vy * bx > 0 ? 1 : -1;
      ax += -b.vy / bv * sg * spd * 1.5; ay += b.vx / bv * sg * spd * 1.5;
    }
    var dl = Math.hypot(g.x - p.x, g.y - p.y) || 1;
    if (dl > 700) { g.x = p.x; g.y = p.y; g.vx = g.vy = 0; return; }
    if (dl > N.leash) { ax += (p.x - g.x) / dl * spd * 3; ay += (p.y - g.y) / dl * spd * 3; }
    var al = Math.hypot(ax, ay);
    if (al > spd) { ax = ax / al * spd; ay = ay / al * spd; }
    var k = Math.min(1, dt * 5);
    g.vx += (ax - g.vx) * k; g.vy += (ay - g.vy) * k;
    var nx = g.x + g.vx * dt, ny = g.y + g.vy * dt;
    if (World.sea && !World.land(p.x, p.y, 4) && World.land(nx, ny, 6)) {
      if (!World.land(nx, g.y, 6)) ny = g.y;
      else if (!World.land(g.x, ny, 6)) nx = g.x;
      else { nx = g.x; ny = g.y; }
    }
    g.x = nx; g.y = ny;
    World.resolve(g);
    if (g.vx * g.vx + g.vy * g.vy > 200) g.hd = U.turn(g.hd, Math.atan2(g.vy, g.vx), 7 * dt);
  },

  ghostHits: function (g, take) {
    var N = this.N.ghost, near = this._near10 || (this._near10 = []), t = Game.time, j;
    Game.grid.query(g.x, g.y, N.r + 60, near);
    for (j = 0; j < near.length; j++) {
      var e = near[j], rr = e.r + N.r;
      if (e.dead || e.zz || e.def.ranged || e.def.pylon || e.def.larva || e.frz > 0 || e.calm || (e.ghT || 0) > t) continue;
      if (U.dist2(g.x, g.y, e.x, e.y) > rr * rr) continue;
      e.ghT = t + N.hitCd;
      g.hp -= e.dmg * take; g.fl = 0.15;
    }
    var eb = Game.ebullets;
    for (j = eb.length - 1; j >= 0; j--) {
      var b = eb[j], br = (b.r || 4) + N.r;
      if (U.dist2(g.x, g.y, b.x, b.y) > br * br) continue;
      g.hp -= b.dmg * take; g.fl = 0.15;
      FX.burst(b.x, b.y, 4, N.c, 120, 0.25, 2);
      eb.splice(j, 1);
    }
  },

  ghostDie: function (p, g, L) {
    var N = this.N.ghost;
    g.on = false; g.back = N.back(L); g.tg = null;
    FX.burst(g.x, g.y, 14, N.c, 220, 0.5, 3);
    FX.ring(g.x, g.y, 6, 70, N.c, 0.35, 3);
    if (!p.evo.burn) { Snd.play('snap'); return; }
    var R = N.boomR * p.st.radius, dmg = N.boom * p.st.dmg * p.st.tech, near = this._near10;
    Game.grid.query(g.x, g.y, R + 40, near);
    for (var j = 0; j < near.length; j++) {
      var e = near[j], rr = R + e.r * 0.5;
      if (!e.dead && !e.zz && U.dist2(g.x, g.y, e.x, e.y) < rr * rr) Enemies.damage(e, dmg, false, g.x, g.y, 30);
    }
    World.damageArea(g.x, g.y, R, dmg);
    FX.ring(g.x, g.y, 10, R, N.c, 0.45, 6);
    FX.ring(g.x, g.y, 6, R * 0.6, '#ffffff', 0.3, 3, true);
    Snd.play('splash');
  },

  ghostShoot: function (p, g, dt) {
    var N = this.N.ghost;
    if ((g.look -= dt) <= 0 || (g.tg && (g.tg.dead || g.tg.zz))) { g.look = 0.2; g.tg = Game.nearestEnemy(g.x, g.y, p.gun.range + 60); }
    var e = g.tg;
    if (!e) { g.ang = U.turn(g.ang, g.hd, 6 * dt); return; }
    g.ang = U.turn(g.ang, U.angleTo(g.x, g.y, e.x, e.y), 12 * dt);
    if ((g.cd -= dt) > 0) return;
    g.cd = p.gun.cd * p.st.rate * (p.buffs.haste > 0 ? 1 - p.bf.haste : 1);
    var count = p.gun.count + p.st.count, fan = (p.gun.spread + p.st.spread) * Math.min(1, (count - 1) / 3);
    var K = N.dmgK(Math.max(1, p.st.burn));
    for (var i = 0; i < count; i++) {
      var off = count < 3 ? 0 : (i / (count - 1) - 0.5) * fan * 2, side = count === 2 ? (i ? 5 : -5) : 0;
      var a = g.ang + off, b = Player.bullet(p, a, K, 0, false);
      b.x = g.x + Math.cos(a) * 16 - Math.sin(a) * side; b.y = g.y + Math.sin(a) * 16 + Math.cos(a) * side;
      b.fresh = false; b.gh = true; b.c = N.c;
      if (b.rail) { b.rail.x1 = b.rail.x2 = b.x; b.rail.y1 = b.rail.y2 = b.y; }
    }
    FX.spray(g.x + Math.cos(g.ang) * 18, g.y + Math.sin(g.ang) * 18, g.ang, 2, N.c, 140);
  },

  decoy: function (e, d) {
    var G = this.ghosts, best = null, bd = d * d * 0.64;
    for (var i = 0; i < G.length; i++) {
      var g = G[i];
      if (!g.on) continue;
      var d2 = U.dist2(e.x, e.y, g.x, g.y);
      if (d2 < bd) { bd = d2; best = g; }
    }
    return best;
  },

  swirlCast: function (p) {
    var N = this.N.swirl, list = Game.enemies, n = list.length, near = this._near11 || (this._near11 = []);
    var R = N.R * p.st.radius, best = null, bs = 0, step = Math.max(1, Math.floor(n / (N.cand * 3))), tried = 0;
    var N2 = N.near * N.near, F2 = N.far * N.far;
    var VW = Game.w / Game.scale, VH = Game.h / Game.scale;
    for (var i = 0; i < n && tried < N.cand; i += step) {
      var e = list[i];
      if (e.dead || e.zz || e.sub || e.calm) continue;
      var sdy = e.y - p.y;
      if (Math.abs(e.x - p.x) > VW * 0.28 || sdy < -VH * 0.45 || sdy > VH * 0.28) continue;
      var d2 = U.dist2(p.x, p.y, e.x, e.y);
      if (d2 < N2 || d2 > F2) continue;
      tried++;
      Game.grid.query(e.x, e.y, R * 0.6, near);
      var s = near.length + d2 / F2;
      if (s > bs) { bs = s; best = e; }
    }
    if (!best) return false;
    this.swirls.push({ x0: p.x, y0: p.y, x: p.x, y: p.y, tx: best.x, ty: best.y, t: 0, on: false, R: R, tk: 0, L: p.st.nova, sea: false, spin: 0 });
    FX.ring(p.x, p.y, 8, 40, World.sea ? N.cSea : N.c, 0.25, 2);
    Snd.play('dash');
    return true;
  },

  stepSwirls: function (p, dt, k) {
    var N = this.N.swirl, near = this._near11 || (this._near11 = []), i, j, e;
    for (i = this.swirls.length - 1; i >= 0; i--) {
      var s = this.swirls[i];
      s.t += dt; s.spin += dt * 5;
      if (!s.on) {
        var f = Math.min(1, s.t / N.fly);
        s.x = s.x0 + (s.tx - s.x0) * f; s.y = s.y0 + (s.ty - s.y0) * f;
        if (f < 1) continue;
        s.on = true; s.t = 0;
        s.sea = World.sea && !World.land(s.x, s.y, 0);
        FX.ring(s.x, s.y, 10, s.R, s.sea ? N.cSea : N.c, 0.45, 4);
        FX.burst(s.x, s.y, 12, s.sea ? '#e8fbff' : '#c9a46a', 220, 0.5, 4);
        Snd.play(s.sea ? 'bubble' : 'wardPush');
        continue;
      }
      var R = s.R, hit = (s.tk -= dt) <= 0, dmg = N.tick * s.L * k;
      if (hit) s.tk = N.tickT;
      Game.grid.query(s.x, s.y, R + 30, near);
      for (j = 0; j < near.length; j++) {
        e = near[j];
        if (e.dead || e.zz) continue;
        var dx = s.x - e.x, dy = s.y - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d > R + e.r * 0.5) continue;
        if (hit) Enemies.damage(e, dmg, false, s.x, s.y, 0);
        if (e.dead || e.boss || e.mini || e.def.nest || e.def.roller || e.def.pylon || e.def.anchor || e.def.ship || e.def.dummy || e.cast || e.lk || e.calm) continue;
        var v = (N.pull + (N.pull0 - N.pull) * Math.max(0, 1 - d / R)) * (e.def.heavy ? N.heavyK : 1);
        var ux = dx / d, uy = dy / d, mv = Math.min(v * dt, d), nx = e.x + (ux - uy * 0.55) * mv, ny = e.y + (uy + ux * 0.55) * mv;
        if ((e.def.sea || e.wb) && World.land(nx, ny, e.r * 0.5)) continue;
        e.x = nx; e.y = ny;
        e.slowT = Math.max(e.slowT || 0, 0.3);
      }
      if (hit) World.damageArea(s.x, s.y, R, dmg);
      if (s.t < N.life) continue;
      var BR = R * N.boomK, bd = N.boom * s.L * k;
      Game.grid.query(s.x, s.y, BR + 30, near);
      for (j = 0; j < near.length; j++) {
        e = near[j];
        if (!e.dead && !e.zz && U.dist2(s.x, s.y, e.x, e.y) < (BR + e.r * 0.5) * (BR + e.r * 0.5)) Enemies.damage(e, bd, false, s.x, s.y, 30);
      }
      World.damageArea(s.x, s.y, BR, bd);
      if (Bosses.oils.length) Bosses.oilBlast(s.x, s.y, BR);
      FX.ring(s.x, s.y, 10, BR + 30, s.sea ? N.cSea : N.c, 0.35, 5);
      FX.burst(s.x, s.y, 16, s.sea ? '#e8fbff' : '#c9a46a', 260, 0.6, 4);
      Snd.play('boom');
      this.swirls.splice(i, 1);
    }
  },

  blast: function (x, y, R, dmg) {
    var near = this._near3 || (this._near3 = []);
    Game.grid.query(x, y, R, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.zz) continue;
      if (U.dist2(x, y, e.x, e.y) < (R + e.r * 0.5) * (R + e.r * 0.5)) Enemies.damage(e, dmg, false, x, y, 18);
    }
    World.damageArea(x, y, R, dmg);
    if (Bosses.oils.length) Bosses.oilBlast(x, y, R);
    FX.rocket(x, y, R);
    Snd.play('splash');
  },

  dome: function (p, L, dt, mute, k) {
    var N = this.N.dome;
    if (p.domeT > 0) {
      if (mute) { p.domeT = 0; FX.ring(p.x, p.y, p.domeR * 0.6, p.domeR, '#b07ef5', 0.3, 3); return; }
      p.domeT -= dt;
      this.eat(p, p.domeR);
      if (p.domeT <= 0) FX.ring(p.x, p.y, p.domeR, p.domeR + 30, '#7ee0ff', 0.3, 2);
      return;
    }
    if (mute) return;
    if ((p.domeCd -= Player.gcdt(p, dt)) > 0) return;
    p.domeCd = N.cd(L);
    p.domeT = N.dur(L);
    p.domeR = N.r(L) * p.st.radius;
    var near = this._near4 || (this._near4 = []), R = p.domeR;
    Game.grid.query(p.x, p.y, R, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.zz) continue;
      if (U.dist2(p.x, p.y, e.x, e.y) < R * R) Enemies.damage(e, N.dmg(L) * k, false, p.x, p.y, N.knock);
    }
    FX.ring(p.x, p.y, 20, R, p.evo.dome ? '#e8f4ff' : '#7ee0ff', 0.4, 5);
    Snd.play('dome');
  },

  eat: function (p, R) {
    var eb = Game.ebullets, R2 = R * R, mir = !!p.evo.dome, N = this.N.dome;
    for (var i = eb.length - 1; i >= 0; i--) {
      var b = eb[i];
      if (U.dist2(p.x, p.y, b.x, b.y) > R2) continue;
      eb.splice(i, 1);
      if (mir) {
        var a = Math.atan2(-b.vy, -b.vx), q = Player.bullet(p, a, N.mirK, 0, false);
        q.x = b.x; q.y = b.y; q.vx = Math.cos(a) * N.mirSp; q.vy = Math.sin(a) * N.mirSp;
        q.life = 1.4; q.c = '#e8f4ff';
        FX.spray(b.x, b.y, a, 2, '#e8f4ff', 160);
        Snd.play('shot', true);
      } else FX.spray(b.x, b.y, Math.atan2(b.vy, b.vx) + Math.PI, 2, '#7ee0ff', 100);
    }
    var G = Bosses.globs;
    for (var j = G.length - 1; j >= 0; j--) {
      var g = G[j];
      if (U.dist2(p.x, p.y, g.x, g.y) > R2) continue;
      G.splice(j, 1);
      FX.burst(g.x, g.y, 6, '#9fe05a', 120, 0.3, 3);
    }
  },

  ram: function (p, L, k) {
    var N = this.N.ram, dashing = p.dashT > 0;
    if (dashing && !p.ramOn) { p.ramN++; (p.ramHit || (p.ramHit = [])).length = 0; }
    if (dashing) this.plow(p, L, k);
    if (!dashing && p.ramOn && p.evo.ram) this.wave(p, L, k);
    p.ramOn = dashing;
  },

  plow: function (p, L, k) {
    var N = this.N.ram, near = this._near5 || (this._near5 = []), hit = p.ramHit, W = N.w(L);
    var dmg = N.dmg(L) * k, knock = N.knock(L);
    var ca = Math.cos(p.dashAng), sa = Math.sin(p.dashAng);
    Game.grid.query(p.x, p.y, p.r + W + 90, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.zz || hit.indexOf(e) >= 0) continue;
      var rr = p.r + e.r + W;
      if (U.dist2(p.x, p.y, e.x, e.y) > rr * rr) continue;
      hit.push(e);
      var side = (e.x - p.x) * -sa + (e.y - p.y) * ca >= 0 ? 1 : -1;
      Enemies.damage(e, dmg, false, p.x - ca * 30 + sa * side * 30, p.y - sa * 30 - ca * side * 30, e.boss ? 0 : knock);
      FX.spray(e.x, e.y, p.dashAng + side * 0.8, 3, '#ffb35c', 220);
    }
    if (hit.length && !p.ramSnd) { p.ramSnd = true; Snd.play('ram'); FX.shake(3); }
  },

  wave: function (p, L, k) {
    var N = this.N.ram, R = N.waveR(L) * p.st.radius, dmg = N.waveDmg(L), near = this._near5 || (this._near5 = []);
    p.ramSnd = false;
    var slam = p.tr.titan && window.Trophy ? Trophy.N.slam : null;
    if (slam && p.ramN % slam.every === 0) { R = Math.max(R, slam.r * p.st.radius); dmg += slam.dmg; }
    dmg *= k;
    Game.grid.query(p.x, p.y, R, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead || e.zz) continue;
      if (U.dist2(p.x, p.y, e.x, e.y) < R * R) Enemies.damage(e, dmg, false, p.x, p.y, e.boss ? 0 : N.waveKnock);
    }
    World.damageArea(p.x, p.y, R, dmg);
    FX.ring(p.x, p.y, 16, R, '#ffb35c', 0.4, 7);
    FX.ring(p.x, p.y, 8, R * 0.6, '#ffffff', 0.25, 3, true);
    FX.shake(5);
    Snd.play('boom');
  },

  dashCd: function (p) { return p.skills.ram ? Math.max(this.N.ram.cdMin, p.st.dashCd) : p.st.dashCd; },
  dashMax: function (p) { return p.skills.ram && p.evo.ram ? 2 : 1; },

  draw: function (ctx) {
    var p = Game.player, i;
    if (!p || !this.on(p)) return;
    ctx.save();
    for (i = 0; i < this.saws.length; i++) {
      var s = this.saws[i], sr = s.circ ? 17 : 13;
      ctx.save();
      ctx.translate(s.x, s.y); ctx.rotate(s.spin);
      ctx.fillStyle = s.off ? '#8a6fae' : (s.circ ? '#f2c46a' : '#c4beb4');
      ctx.beginPath();
      for (var t = 0; t < 16; t++) { var ra = t % 2 ? sr * 0.72 : sr, aa = t / 16 * Math.PI * 2; ctx.lineTo(Math.cos(aa) * ra, Math.sin(aa) * ra); }
      ctx.fill();
      ctx.fillStyle = '#3d3f42'; ctx.beginPath(); ctx.arc(0, 0, sr * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ff9a3c';
    for (i = 0; i < this.rockets.length; i++) {
      var r = this.rockets[i];
      ctx.strokeStyle = 'rgba(255,154,60,.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - Math.cos(r.a) * 26, r.y - Math.sin(r.a) * 26); ctx.stroke();
      ctx.beginPath(); ctx.arc(r.x, r.y, 4, 0, Math.PI * 2); ctx.fill();
    }
    if (p.domeT > 0) {
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = p.evo.dome ? '#e8f4ff' : '#7ee0ff';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.domeR, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.8; ctx.lineWidth = 3; ctx.strokeStyle = ctx.fillStyle;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (p.skills.ram && p.dashT > 0) {
      ctx.strokeStyle = '#ffb35c'; ctx.lineWidth = 5; ctx.globalAlpha = 0.8;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + this.N.ram.w(this.lv(p, 'ram')), p.dashAng - 1, p.dashAng + 1); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (this.nets.length) {
      ctx.strokeStyle = this.N.net.c; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
      for (i = 0; i < this.nets.length; i++) {
        var n = this.nets[i], nx = -(n.y1 - n.y0), ny = n.x1 - n.x0, nl = Math.hypot(nx, ny) || 1;
        nx *= 4 / nl; ny *= 4 / nl;
        ctx.globalAlpha = 0.85 * Math.min(1, n.t / 0.5);
        ctx.beginPath();
        ctx.moveTo(n.x0 + nx, n.y0 + ny); ctx.lineTo(n.x1 + nx, n.y1 + ny);
        ctx.moveTo(n.x0 - nx, n.y0 - ny); ctx.lineTo(n.x1 - nx, n.y1 - ny);
        ctx.stroke();
      }
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    for (i = 0; i < this.shells.length; i++) {
      var sh = this.shells[i], mr = sh.R * (1 - 0.45 * sh.k);
      ctx.strokeStyle = this.N.mortar.c; ctx.lineWidth = 2; ctx.globalAlpha = 0.45 + 0.45 * sh.k;
      ctx.beginPath(); ctx.arc(sh.tx, sh.ty, mr, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      for (var q = 0; q < 4 && !sh.ox && !sh.oy; q++) {
        var qa = q * Math.PI / 2 + 0.785;
        ctx.moveTo(sh.tx + Math.cos(qa) * mr * 0.55, sh.ty + Math.sin(qa) * mr * 0.55);
        ctx.lineTo(sh.tx + Math.cos(qa) * mr * 1.15, sh.ty + Math.sin(qa) * mr * 1.15);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#2b2826';
      ctx.beginPath(); ctx.arc(sh.x, sh.y - sh.h * 0.5, sh.hail ? 5 : 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = this.N.mortar.c; ctx.lineWidth = 1.5; ctx.stroke();
    }
    var TN = this.N.torp;
    for (i = 0; i < this.torps.length; i++) {
      var tp = this.torps[i], ca = Math.cos(tp.a), sa = Math.sin(tp.a), run = U.dist(tp.x0, tp.y0, tp.x, tp.y);
      ctx.fillStyle = '#e8fbff';
      for (var bq = run - run % 12; bq > 0 && bq > run - 150; bq -= 12) {
        var bk = Math.round(bq / 12), bw = ((bk * 37) % 7 - 3) * 1.2;
        ctx.globalAlpha = 0.6 * (1 - (run - bq) / 150);
        ctx.beginPath(); ctx.arc(tp.x0 + ca * bq - sa * bw, tp.y0 + sa * bq + ca * bw, 1.6 + (bk % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save(); ctx.translate(tp.x, tp.y); ctx.rotate(tp.a);
      ctx.globalAlpha = 0.7; ctx.fillStyle = '#16232b';
      ctx.beginPath(); ctx.ellipse(0, 0, 12, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95; ctx.fillStyle = TN.c;
      ctx.beginPath(); ctx.arc(10, 0, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    var SW = this.N.swirl;
    for (i = 0; i < this.swirls.length; i++) {
      var sw = this.swirls[i], sc = sw.sea ? SW.cSea : SW.c;
      if (!sw.on) {
        GlowCache.draw(ctx, 'rgba(255,255,255,.25)', sw.x, sw.y, 22, 1);
        ctx.fillStyle = '#3a3f45'; ctx.strokeStyle = sc; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        continue;
      }
      var fade = Math.min(1, sw.t / 0.3) * U.clamp((SW.life - sw.t) / 0.4 + 0.25, 0, 1);
      GlowCache.draw(ctx, sw.sea ? 'rgba(143,232,255,.16)' : 'rgba(224,196,138,.14)', sw.x, sw.y, sw.R, fade);
      ctx.strokeStyle = sc; ctx.lineWidth = 3;
      for (var arm = 0; arm < 3; arm++) {
        ctx.globalAlpha = 0.75 * fade;
        ctx.beginPath();
        for (var st = 0; st <= 18; st++) {
          var f = st / 18, ra = sw.R * (1 - f * 0.93), aa = -sw.spin + arm * 2.094 - f * 4.4;
          if (st) ctx.lineTo(sw.x + Math.cos(aa) * ra, sw.y + Math.sin(aa) * ra);
          else ctx.moveTo(sw.x + Math.cos(aa) * ra, sw.y + Math.sin(aa) * ra);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.5 * fade; ctx.fillStyle = sw.sea ? '#0d3a4a' : '#4a3a24';
      ctx.beginPath(); ctx.arc(sw.x, sw.y, 14, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (i = 0; i < this.ghosts.length; i++) {
      var gh = this.ghosts[i];
      if (!gh.on) continue;
      var gi = this.ghostImg(p), gs = gi.width / 4;
      GlowCache.draw(ctx, 'rgba(127,231,255,.2)', gh.x, gh.y, p.r * 2.6, 1);
      ctx.save(); ctx.translate(gh.x, gh.y); ctx.rotate(gh.ang);
      ctx.globalAlpha = gh.fl > 0 ? 0.9 : 0.5 + 0.1 * Math.sin(Game.time * 6 + i * 2);
      ctx.drawImage(gi, -gs, -gs, gs * 2, gs * 2);
      ctx.restore();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(gh.x - 14, gh.y - p.r - 14, 28, 4);
      ctx.fillStyle = this.N.ghost.c; ctx.fillRect(gh.x - 14, gh.y - p.r - 14, 28 * U.clamp(gh.hp / gh.max, 0, 1), 4);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  },

  ghostImg: function (p) {
    var key = p.char.id + '|' + p.skin + '|' + p.r;
    if (this._ghKey === key) return this._ghCv;
    var S = Math.ceil(p.r * 5) * 2, c = this._ghCv || (this._ghCv = document.createElement('canvas'));
    c.width = c.height = S;
    var g = c.getContext('2d');
    g.setTransform(2, 0, 0, 2, S / 2, S / 2);
    Content.drawChar(g, 0, 0, p.r, p.char.id, p.skin, 0, false);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(127,231,255,.62)';
    g.fillRect(0, 0, S, S);
    g.globalCompositeOperation = 'source-over';
    this._ghKey = key;
    return c;
  }
};
