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
    dom: { dmg: function (L) { return 20 + 12 * L; }, links: 18, frame: 4, q: 40, gen: 4, decay: 0.8, fast: 0.35, stop: 0.3 },
    net: { life: function (L) { return 1 + 0.5 * L; }, w: 14, slow: 0.35, tick: 0.1, gap: 0.2, cap: 36, c: '#b07ef5' },
    drone: { dmg: 14, rk: 18, cd: 0.5, cdFast: 0.36, fanL: 2, fanEvery: 3, fanN: 3, fanA: 0.2, wallL: 3, wallMax: 260, wallW: 10,
      fastL: 4, pierceL: 5, pick: 110, pickHeal: 45, every: 10, life: 20, lifeTech: 30, ring: 92, sp: 1.3, fetch: 240, max: 4 },
    torp: { cd: function (L) { return 3 - 0.3 * (L - 1); }, n: function (L) { return Math.min(5, L); },
      dmg: function (L) { return 56 + 22 * L; }, R: function (L) { return 66 + 8 * L; }, sp: 420, range: 560, over: 60, stun: 0.45, c: '#7fe7ff' },
    barra: { bites: 3, bite: 0.45, seek: 300, turn: 7, sp: 470, stun: 0.3, c: '#cfe6ee' },
    ovf: { thr: 0.05, cap: 3, max: 6, gap: 0.5, R: function (L) { return 170 + 30 * L; }, dmg: function (L) { return 50 + 50 * L; },
      knock: 40, c: '#b07ef5' },
    boom: { ch: function (L) { return 0.08 + 0.04 * L; }, R: function (L) { return 60 + 10 * L; }, dmg: function (L) { return 20 + 12 * L; },
      knock: 14, fuse: 0.08, link: 0.1, chain: 8, linkK: 0.4, cap: 40, frame: 6, c: '#ff8a3c',
      cs: ['#ff5a7a', '#ffd27d', '#7ee08a', '#7fc8ff', '#d08cff'] },
    gaff: { cd: function (L) { return 6 - 0.75 * (L - 1); }, R: function (L) { return 380 + 20 * L; },
      dmg: function (L) { return 60 + 60 * L; }, path: function (L) { return 40 + 30 * L; },
      fly: 2400, reel: 1400, reelT: 0.5, stun: 1, gap: 34, w: 30, pathK: 26, hold: 1, drag: 0.5, wait: 0.4,
      n: 3, slamR: function (L) { return 120 + 10 * L; }, slam: function (L) { return 40 + 30 * L; }, slamK: 40, c: '#b6f06a' },
    anchor: { cd: function (L) { return 5 - 0.5 * (L - 1); }, R: function (L) { return 170 + 20 * L; }, dmg: function (L) { return 70 + 40 * L; },
      T: 0.75, out: 0.12, back: 0.2, w: 32, chK: 0.45, chP: 0.6, push: 620, heavyK: 0.45, tan: 0.6, wait: 0.3, c: '#9fd0e6',
      fly: 0.32, near: 150, far: 460, cand: 14, landR: 230, land: function (L) { return 60 + 40 * L; }, gripR: 230,
      pull: 760, pullT: 0.4, slow: 0.6, cap: 40 },
    buddy: { dmg: function (L) { return 60 + 40 * L; }, hpK: function (L) { return 0.5 + 0.1 * L; }, back: function (L) { return 7 - 0.8 * (L - 1); },
      cd: function (L) { return 0.5 - 0.08 * (L - 1); }, crashR: function (L) { return 60 + 8 * L; }, crashK: 0.6, r: 11, w: 14, sp0: 140, sp: 680, acc: 3200, runT: 0.7, over: 40,
      seek: 340, reach: 380, leash: 300, ring: 80, tele: 700, push: 520, heavyK: 0.45, recoil: 0.12, stuck: 1.2, hitCd: 0.8, take: 1, regen: 0.03, look: 0.12,
      nEvo: 2, every: 3, waveR: function (L) { return 90 + 6 * L; }, waveDmg: function (L) { return 20 + 12 * L; }, wavePush: 330,
      c: '#d98a4a', dust: '#c9a46a' },
    ghost: { n: function (L) { return L >= 3 ? 2 : 1; }, dmgK: function (L) { return 0.45 + 0.07 * L; }, hpK: 0.5,
      takeK: function (L) { return 2.6 - 0.15 * L; }, back: function (L) { return 7 - 0.6 * L; }, ring: 105, leash: 260,
      dodge: 120, sp: 1.15, r: 16, hitCd: 0.8, boom: 110, boomR: 130, nEvo: 2, c: '#7fe7ff' },
    swirl: { cd: 5, near: 170, far: 470, fly: 0.4, life: 2.6, R: 240, pull: 90, pull0: 250, heavyK: 0.45, tickT: 0.5, tick: 14,
      boom: 60, boomK: 0.55, cand: 14, c: '#e0c48a', cSea: '#8fe8ff' }
  },

  saws: [], rockets: [],
  shells: [], pushes: [], surge: null, nets: [], netNext: 0, netTk: 0,
  walls: [], wallTk: 0, torps: [], ghosts: [], ghN: 0, swirls: [], dHead: 0, px: 0, py: 0,
  bangs: [], boomG: 0, bangN: 0,
  gaffs: [],
  anc: null, ancN: 0,
  buds: [], budN: 0,
  reset: function () {
    this.saws.length = 0; this.rockets.length = 0;
    this.shells.length = 0; this.pushes.length = 0; this.surge = null; this.nets.length = 0; this.netNext = 0;
    this.walls.length = 0; this.torps.length = 0; this.ghosts.length = 0; this.ghN = 0; this.swirls.length = 0; this.dHead = 0; this.px = this.py = 0;
    this.bangs.length = 0; this.boomG = 0; this.bangN = 0;
    this.gaffs.length = 0;
    this.anc = null; this.ancN = 0;
    this.buds.length = 0; this.budN = 0;
  },

  lv: function (p, id) { return p.skills[id] || 0; },
  on: function (p) {
    return this.saws.length || this.rockets.length || p.domeT > 0 || (p.skills.ram && p.dashT > 0) ||
      this.shells.length || this.nets.length || this.surge || this.walls.length || this.torps.length ||
      this.ghosts.length || this.swirls.length ||
      (p.evo.shove && this.pushes.length) || (p.evo.siphon && p.ovf > 0) ||
      (p.skills.boom && (this.bangs.length || FX.blasts.length)) ||
      this.gaffs.length ||
      this.anc ||
      this.buds.length;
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
    if (p.evo.siphon && p.ovf > 0) this.overflow(p, dt, mute, k);
    if (this.bangs.length) this.stepBangs(p, dt, k);
    if ((L = this.lv(p, 'gaff')) && !mute && (p.gaffCd = (p.gaffCd || 0) - cdt) <= 0) p.gaffCd = this.gaff(p, L) ? this.N.gaff.cd(L) : this.N.gaff.wait;
    if (this.gaffs.length) this.stepGaffs(p, dt, k);
    if ((L = this.lv(p, 'anchor')) && World.sea && !mute && (p.ancCd = (p.ancCd || 0) - cdt) <= 0 && !this.anc) p.ancCd = this.anchor(p, L) ? this.N.anchor.cd(L) : this.N.anchor.wait;
    if (this.anc) this.stepAnchor(p, dt, k);
    if (!World.sea && (this.lv(p, 'buddy') || this.buds.length)) this.stepBuds(p, dt, mute, k);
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
    if (p.evo.shove) this.surge.dw = { n: this.N.dom.links, L: L };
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
      if (W.dw) e.shW = W.dw;
      Enemies.damage(e, dmg, false, W.x, W.y, 0);
      if (e.dead) continue;
      if (this.fixed(e)) continue;
      a = Math.atan2(e.y - W.y, e.x - W.x);
      this.push(e, a, N.push * (e.def.heavy ? N.heavyK : 1), false, W.dw, 0);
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

  fixed: function (e) {
    return e.boss || e.mini || e.def.nest || e.def.pylon || e.def.dummy || (e.def.ranged && e.aim > 0) || e.fuse > 0 || e.ward > 0 || e.cast || e.lk;
  },

  push: function (o, a, v, mine, dw, gen) {
    var P = this.pushes, T = this.N.shove.T;
    for (var i = 0; i < P.length; i++) if (P[i].o === o) { P.splice(i, 1); break; }
    P.push({ o: o, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: T, T: T, mine: mine, dw: dw || null, gen: gen | 0 });
  },
  stepPushes: function (dt) {
    var P = this.pushes;
    this.domL = this.domQ = 0;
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
      if (q.dw && q.dw.n > 0) this.domino(q, o, k);
    }
    if (this.domHits && this.domHits.length) this.dominoHit();
  },

  domino: function (q, o, k) {
    var D = this.N.dom, dw = q.dw;
    if (k < D.fast || q.gen >= D.gen || this.domQ >= D.q || this.domL >= D.frame) return;
    this.domQ++;
    var near = this._near10 || (this._near10 = []);
    Game.grid.query(o.x, o.y, o.r + 40, near);
    for (var j = 0; j < near.length; j++) {
      var e = near[j];
      if (e === o || e.dead || e.zz || e.shW === dw) continue;
      var rr = o.r + e.r;
      if (U.dist2(o.x, o.y, e.x, e.y) > rr * rr) continue;
      e.shW = dw; dw.n--; this.domL++;
      var sp = Math.hypot(q.vx, q.vy) || 1, dx = e.x - o.x, dy = e.y - o.y, dl = Math.hypot(dx, dy) || 1;
      var H = this.domHits || (this.domHits = []);
      H.push({ a: o, b: e, ang: Math.atan2(q.vy / sp + dy / dl, q.vx / sp + dx / dl), gen: q.gen + 1, dw: dw });
      q.dw = null; q.vx *= D.stop; q.vy *= D.stop;
      return;
    }
  },

  dominoHit: function () {
    var H = this.domHits, D = this.N.dom, N = this.N.shove, p = Game.player, k = p.st.dmg * p.st.tech;
    for (var i = 0; i < H.length; i++) {
      var h = H[i], a = h.a, b = h.b, dmg = D.dmg(h.dw.L) * k, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      Enemies.damage(b, dmg, false, a.x, a.y, 0);
      if (!a.dead) Enemies.damage(a, dmg, false, b.x, b.y, 0);
      FX.spray(mx, my, h.ang, 4, N.c, 220);
      FX.ring(mx, my, 6, 26 + b.r, '#ffffff', 0.22, 3, true);
      Snd.play('domino');
      if (b.dead || this.fixed(b)) continue;
      this.push(b, h.ang, N.push * Math.pow(D.decay, h.gen) * (b.def.heavy ? N.heavyK : 1), false,
        h.gen < D.gen && h.dw.n > 0 ? h.dw : null, h.gen);
    }
    H.length = 0;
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
      if (p.evo.torpedo) { var bo = this.torps[this.torps.length - 1]; bo.b = this.N.barra.bites; bo.bit = []; bo.left = N.range + N.over; }
    }
    FX.burst(p.x, p.y, 8, '#e8fbff', 150, 0.4, 3);
    Snd.play('torpGo');
    return true;
  },

  stepTorps: function (p, dt, k) {
    var N = this.N.torp;
    for (var i = this.torps.length - 1; i >= 0; i--) {
      if (this.torps[i].b) { this.stepBarra(this.torps[i], i, dt, k); continue; }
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

  stepBarra: function (o, i, dt, k) {
    var B = this.N.barra, s = B.sp * dt, e = o.tg, boom = false;
    o.t += dt;
    if (e && (e.dead || e.zz)) e = o.tg = this.barraNext(o.x, o.y, o.bit);
    if (e) o.a = U.turn(o.a, U.angleTo(o.x, o.y, e.x, e.y), B.turn * dt);
    var nx = o.x + Math.cos(o.a) * s, ny = o.y + Math.sin(o.a) * s;
    if (World.land(nx, ny, 2) || World.blocked(nx, ny)) boom = true;
    else { o.x = nx; o.y = ny; if ((o.left -= s) <= 0) boom = true; }
    if (!boom && e && U.dist2(o.x, o.y, e.x, e.y) < (e.r + 12) * (e.r + 12)) {
      o.bit.push(e);
      this.barraBite(o, e, k);
      if (--o.b <= 0) boom = true;
      else if ((e = o.tg = this.barraNext(o.x, o.y, o.bit))) { o.left = B.seek + this.N.torp.over; o.x0 = o.x; o.y0 = o.y; }
      else boom = true;
    }
    if (!boom) return;
    this.torps.splice(i, 1);
    this.torpBoom(o.x, o.y, o.L, k);
  },

  barraNext: function (x, y, bit) {
    var sk = this._bsk || (this._bsk = []), seek = this.N.barra.seek;
    sk.length = 0;
    for (var j = 0; j < bit.length; j++) sk.push(bit[j]);
    for (var n = 0; n < 4; n++) {
      var e = Game.nearestEnemy(x, y, seek, sk);
      if (!e) return null;
      if (!World.land(e.x, e.y, 0) && this.wetPath(x, y, e.x, e.y)) return e;
      sk.push(e);
    }
    return null;
  },

  barraBite: function (o, e, k) {
    var B = this.N.barra, ca = Math.cos(o.a), sa = Math.sin(o.a);
    Enemies.damage(e, this.N.torp.dmg(o.L) * B.bite * k, false, o.x - ca * 20, o.y - sa * 20, 0);
    if (!e.dead) {
      if (e.boss || e.mini || e.elite || e.def.heavy || e.def.nest) e.slowT = Math.max(e.slowT || 0, 0.5);
      else e.frz = Math.max(e.frz || 0, B.stun);
    }
    FX.spray(e.x, e.y, o.a, 5, '#e8fbff', 200);
    FX.ring(e.x, e.y, 6, e.r + 18, B.c, 0.25, 3, true);
    Snd.play('bite');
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
    var G = this.ghosts, best = null, bd = d * d * 0.64, i, g, d2;
    for (i = 0; i < G.length; i++) {
      g = G[i];
      if (!g.on) continue;
      d2 = U.dist2(e.x, e.y, g.x, g.y);
      if (d2 < bd) { bd = d2; best = g; }
    }
    for (G = this.buds, i = 0; i < G.length; i++) {
      g = G[i];
      if (!g.on) continue;
      d2 = U.dist2(e.x, e.y, g.x, g.y);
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

  overflow: function (p, dt, mute, k) {
    var O = this.N.ovf, thr = O.thr * p.st.maxHp;
    if (p.ovfT > 0) p.ovfT -= dt;
    if (mute || p.ovfT > 0 || p.ovf < thr) return;
    var amt = Math.min(p.ovf, O.cap * thr), L = Math.min(3, this.lv(p, 'siphon') || 1);
    var R = O.R(L) * p.st.radius, dmg = O.dmg(L) * k * amt / thr, near = this._near11 || (this._near11 = []);
    p.ovf -= amt; p.ovfT = O.gap;
    Game.grid.query(p.x, p.y, R + 40, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i], rr = R + e.r * 0.5;
      if (e.dead || e.zz || U.dist2(p.x, p.y, e.x, e.y) > rr * rr) continue;
      Enemies.damage(e, dmg, false, p.x, p.y, e.boss ? 0 : O.knock);
    }
    World.damageArea(p.x, p.y, R, dmg);
    FX.ring(p.x, p.y, p.r, R, O.c, 0.45, 8);
    FX.ring(p.x, p.y, p.r, R * 0.7, '#ffffff', 0.35, 3, true);
    FX.burst(p.x, p.y, 18, '#d9b8ff', 260, 0.5, 4);
    Snd.play('overflow');
  },

  boomKill: function (p, e) {
    var B = this.N.boom, g = this.boomG;
    if (!p.alive || p.muteT > 0 || this.bangs.length >= B.cap) return;
    if (e.boss || e.mini || e.def.ship || e.def.kt || e.def.hshell || e.def.decoy) return;
    if (g) { if (!p.evo.boom || g >= B.chain) return; }
    else if (Math.random() >= B.ch(p.skills.boom)) return;
    this.bangs.push({ x: e.x, y: e.y, g: g + 1, t: g ? B.link : B.fuse });
  },

  stepBangs: function (p, dt, k) {
    var B = this.N.boom, list = this.bangs, n0 = list.length, keep = 0, n = 0, L = Math.max(1, p.skills.boom || 0), i;
    for (i = 0; i < n0; i++) {
      var b = list[i];
      if ((b.t -= dt) <= 0 && n < B.frame) { n++; this.bang(p, b, L, k); continue; }
      list[keep++] = b;
    }
    for (i = n0; i < list.length; i++) list[keep++] = list[i];
    list.length = keep;
  },

  bang: function (p, b, L, k) {
    var B = this.N.boom, R = B.R(L) * p.st.radius, dmg = B.dmg(L) * k * Math.pow(B.linkK, b.g - 1), near = this._near12 || (this._near12 = []);
    Game.grid.query(b.x, b.y, R + 40, near);
    this.boomG = b.g;
    for (var i = 0; i < near.length; i++) {
      var e = near[i], rr = R + e.r * 0.5;
      if (e.dead || e.zz || U.dist2(b.x, b.y, e.x, e.y) > rr * rr) continue;
      Enemies.damage(e, dmg, false, b.x, b.y, B.knock);
    }
    this.boomG = 0;
    World.damageArea(b.x, b.y, R, dmg);
    if (Bosses.oils.length) Bosses.oilBlast(b.x, b.y, R);
    FX.boom(b.x, b.y, R, b.g > 1 ? B.cs[this.bangN++ % B.cs.length] : B.c);
    Snd.play('kaboom');
  },

  gaffStay: function (e) {
    return this.fixed(e) || e.def.kt || e.def.hshell || e.def.lamp || e.def.ship || e.def.roller || e.def.anchor || e.chain || e.krk;
  },
  gaffOn: function (e) {
    for (var i = 0; i < this.gaffs.length; i++) if (this.gaffs[i].e === e) return true;
    return false;
  },

  gaffPick: function (p, n, R) {
    var best = this._gfb || (this._gfb = []), list = Game.enemies, R2 = R * R, A = World.shut, i, j;
    best.length = 0;
    if (p.gulp) { if (!p.gulp.dead && !this.gaffOn(p.gulp)) best.push(p.gulp); return best; }
    var AR2 = A ? A.ring * A.ring : 0, pin = A ? U.dist2(p.x, p.y, A.x, A.y) < AR2 : false;
    for (i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.dead || e.zz || e.inv || e.sub || e.calm || e.def.decoy) continue;
      if (best.length >= n && e.hp <= best[n - 1].hp) continue;
      if (U.dist2(p.x, p.y, e.x, e.y) > R2 || this.gaffOn(e)) continue;
      if (A && (U.dist2(e.x, e.y, A.x, A.y) < AR2) !== pin) continue;
      if (World.segBlocked(p.x, p.y, e.x, e.y)) continue;
      if (best.length < n) best.push(e); else best[n - 1] = e;
      for (j = best.length - 1; j > 0 && best[j].hp > best[j - 1].hp; j--) { var t = best[j]; best[j] = best[j - 1]; best[j - 1] = t; }
    }
    return best;
  },

  gaff: function (p, L) {
    var G = this.N.gaff, n = Math.min(p.evo.gaff ? G.n : 1, G.n - this.gaffs.length);
    if (n <= 0) return false;
    var tg = this.gaffPick(p, n, G.R(L));
    if (!tg.length) return false;
    for (var i = 0; i < tg.length; i++) {
      var e = tg[i];
      this.gaffs.push({ e: e, ph: 0, d: 0, a: U.angleTo(p.x, p.y, e.x, e.y), hx: p.x, hy: p.y, t: 0, L: L, hit: [], bx: 0, by: 0 });
    }
    FX.spray(p.x, p.y, U.angleTo(p.x, p.y, tg[0].x, tg[0].y), 4, G.c, 260);
    Snd.play('gaff');
    return true;
  },

  gaffAt: function (p, c) {
    var e = c.e, d = U.dist(p.x, p.y, e.x, e.y) || 1, k = Math.min(e.r * 0.7, d);
    c.hx = e.x + (p.x - e.x) / d * k; c.hy = e.y + (p.y - e.y) / d * k;
  },
  gaffBack: function (p, c) {
    c.ph = 3; c.d = U.dist(p.x, p.y, c.hx, c.hy); c.a = U.angleTo(p.x, p.y, c.hx, c.hy);
  },

  stepGaffs: function (p, dt, k) {
    var G = this.N.gaff, list = this.gaffs;
    for (var i = list.length - 1; i >= 0; i--) {
      var c = list[i], e = c.e, gone = e.dead || e.zz || e.sub;
      c.t += dt;
      if (c.ph === 0) {
        if (gone) { this.gaffBack(p, c); continue; }
        c.d += G.fly * dt; c.a = U.angleTo(p.x, p.y, e.x, e.y);
        if (c.d < U.dist(p.x, p.y, e.x, e.y) - e.r * 0.7) { c.hx = p.x + Math.cos(c.a) * c.d; c.hy = p.y + Math.sin(c.a) * c.d; continue; }
        this.gaffCatch(p, c, k);
        continue;
      }
      if (c.ph === 1) { this.gaffReel(p, c, dt, k); continue; }
      if (c.ph === 2) {
        if (gone) { this.gaffBack(p, c); continue; }
        if (e.boss && !p.gulp && !e.krk && !(e.lift > 0)) {
          var mx = e.x - c.bx, my = e.y - c.by, lim = 900 * dt;
          if (mx * mx + my * my < lim * lim) { e.x = c.bx + mx * G.drag; e.y = c.by + my * G.drag; }
        }
        c.bx = e.x; c.by = e.y;
        this.gaffAt(p, c);
        if (c.t >= G.hold) this.gaffBack(p, c);
        continue;
      }
      c.d -= G.fly * 1.2 * dt;
      if (c.d <= 0) { list.splice(i, 1); continue; }
      c.hx = p.x + Math.cos(c.a) * c.d; c.hy = p.y + Math.sin(c.a) * c.d;
    }
  },

  gaffCatch: function (p, c, k) {
    var G = this.N.gaff, e = c.e;
    this.gaffAt(p, c);
    FX.burst(c.hx, c.hy, 6, G.c, 180, 0.3, 3);
    c.t = 0;
    if (this.gaffStay(e)) {
      Enemies.damage(e, G.dmg(c.L) * k, false, p.x, p.y, 0);
      if (e.dead) { this.gaffBack(p, c); return; }
      c.ph = 2; c.bx = e.x; c.by = e.y;
      if (!e.boss) e.slowT = Math.max(e.slowT || 0, G.hold);
      return;
    }
    c.ph = 1; c.hit.length = 0;
    e.frz = Math.max(e.frz || 0, 0.1);
  },

  gaffReel: function (p, c, dt, k) {
    var G = this.N.gaff, e = c.e;
    if (e.dead || e.zz) { this.gaffBack(p, c); return; }
    var dx = p.x - e.x, dy = p.y - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1, stop = p.r + e.r + G.gap;
    var mv = G.reel * dt, done = c.t >= G.reelT;
    if (d - mv <= stop) { mv = Math.max(0, d - stop); done = true; }
    var nx = e.x + dx / d * mv, ny = e.y + dy / d * mv;
    if ((e.def.sea || e.wb) && World.land(nx, ny, e.r * 0.5)) done = true;
    else if (mv > 0) {
      var ox = e.x, oy = e.y;
      e.x = nx; e.y = ny;
      World.resolve(e);
      if (mv > 2 && U.dist2(ox, oy, e.x, e.y) < mv * mv * 0.09) done = true;
    }
    e.frz = Math.max(e.frz || 0, 0.1);
    this.gaffAt(p, c);
    var near = this._near13 || (this._near13 = []), pd = G.path(c.L) * k;
    Game.grid.query(e.x, e.y, e.r + G.w + 40, near);
    for (var j = 0; j < near.length; j++) {
      var o = near[j];
      if (o === e || o.dead || o.zz || c.hit.indexOf(o) >= 0) continue;
      var rr = e.r + o.r + G.w;
      if (U.dist2(e.x, e.y, o.x, o.y) > rr * rr) continue;
      c.hit.push(o);
      Enemies.damage(o, pd, false, e.x, e.y, G.pathK);
      FX.spray(o.x, o.y, U.angleTo(e.x, e.y, o.x, o.y), 2, G.c, 160);
    }
    if (!done || e.dead) { if (e.dead) this.gaffBack(p, c); return; }
    e.frz = Math.max(e.frz, G.stun);
    if (p.evo.gaff) this.gaffSlam(p, c, k);
    Enemies.damage(e, G.dmg(c.L) * k, false, p.x, p.y, 0);
    this.gaffBack(p, c);
  },

  gaffSlam: function (p, c, k) {
    var G = this.N.gaff, e = c.e, x = e.x, y = e.y, R = G.slamR(c.L) * p.st.radius, dmg = G.slam(c.L) * k;
    var near = this._near13 || (this._near13 = []);
    Game.grid.query(x, y, R + 40, near);
    for (var j = 0; j < near.length; j++) {
      var o = near[j], rr = R + o.r * 0.5;
      if (o.dead || o.zz || U.dist2(x, y, o.x, o.y) > rr * rr) continue;
      Enemies.damage(o, dmg, false, x, y, o === e ? 0 : G.slamK);
    }
    World.damageArea(x, y, R, dmg);
    var wet = World.sea && !World.land(x, y, 0), dc = wet ? '#e8fbff' : '#c9a46a';
    FX.ring(x, y, e.r, R, dc, 0.4, 6);
    FX.burst(x, y, 14, wet ? '#e8fbff' : '#9a8460', 240, 0.5, 4);
    FX.shake(2);
    Snd.play('gaffSlam');
  },

  anchor: function (p, L) {
    var N = this.N.anchor, R = N.R(L) * p.st.radius, reach = R + N.w + 40, best = null, bd = reach * reach;
    if (p.gulp) best = p.gulp.dead ? null : p.gulp;
    else {
      var near = this._near14 || (this._near14 = []);
      Game.grid.query(p.x, p.y, reach, near);
      for (var i = 0; i < near.length; i++) {
        var e = near[i], d2 = U.dist2(p.x, p.y, near[i].x, near[i].y);
        if (e.dead || e.zz || e.sub || d2 >= bd) continue;
        bd = d2; best = e;
      }
    }
    if (!best) return false;
    var dir = this.ancN++ % 2 ? -1 : 1, a0 = U.angleTo(p.x, p.y, best.x, best.y) - dir * 0.6;
    this.anc = { ph: 0, t: 0, a: a0, a0: a0, dir: dir, R: R, r: 0, L: L, hit: [], hx: p.x, hy: p.y, h: 8,
      x0: 0, y0: 0, tx: 0, ty: 0, held: [], wet: World.sea && !World.land(p.x, p.y, 0) };
    Snd.play('anchor');
    return true;
  },

  stepAnchor: function (p, dt, k) {
    var N = this.N.anchor, o = this.anc;
    o.t += dt;
    if (o.ph === 0) {
      var prev = o.a, f = Math.min(1, o.t / N.T);
      o.a = o.a0 + o.dir * Math.PI * 2 * f;
      o.r = o.R * Math.min(1, 0.3 + 0.7 * o.t / N.out);
      o.hx = p.x + Math.cos(o.a) * o.r; o.hy = p.y + Math.sin(o.a) * o.r;
      o.wet = World.sea && !World.land(o.hx, o.hy, 0);
      this.ancSweep(p, o, prev, k);
      if (f < 1) return;
      if (!p.evo.anchor || p.gulp || !this.ancDrop(p, o)) this.ancBack(o);
      return;
    }
    if (o.ph === 1) {
      var g = Math.min(1, o.t / N.fly);
      o.hx = o.x0 + (o.tx - o.x0) * g; o.hy = o.y0 + (o.ty - o.y0) * g; o.h = 8 + Math.sin(g * Math.PI) * 60;
      if (g >= 1) this.ancLand(p, o, k);
      return;
    }
    if (o.ph === 2) {
      this.ancPull(o, dt);
      if (o.t >= N.pullT || (!o.held.length && o.t >= 0.2)) this.ancBack(o);
      return;
    }
    var b = Math.min(1, o.t / N.back);
    o.hx = o.x0 + (p.x - o.x0) * b; o.hy = o.y0 + (p.y - o.y0) * b; o.h = 8 + (o.h0 - 8) * (1 - b);
    if (b >= 1) this.anc = null;
  },

  ancBack: function (o) {
    o.ph = 3; o.t = 0; o.x0 = o.hx; o.y0 = o.hy; o.h0 = o.h;
    o.held.length = 0;
  },

  ancSweep: function (p, o, prev, k) {
    var N = this.N.anchor, dmg = N.dmg(o.L) * k, e;
    if (p.gulp) {
      e = p.gulp;
      if (!e.dead && o.t >= N.T * 0.5 && o.hit.indexOf(e) < 0) { o.hit.push(e); Enemies.damage(e, dmg, false, p.x, p.y, 0); Snd.play('anchorHit'); }
      return;
    }
    var near = this._near14 || (this._near14 = []), r = o.r, span = Math.abs(o.a - prev), TAU = Math.PI * 2;
    var A = World.shut, AR2 = A ? A.ring * A.ring : 0, pin = A ? U.dist2(p.x, p.y, A.x, A.y) < AR2 : false;
    Game.grid.query(p.x, p.y, r + N.w + 40, near);
    for (var i = 0; i < near.length; i++) {
      e = near[i];
      if (e.dead || e.zz || e.sub || o.hit.indexOf(e) >= 0) continue;
      var dx = e.x - p.x, dy = e.y - p.y, d = Math.sqrt(dx * dx + dy * dy), band = N.w + e.r, ch = d < r - band;
      if (!ch && Math.abs(d - r) > band) continue;
      var tol = ch ? (e.r + 6) / Math.max(d, e.r + 6) : band / Math.max(r, 1), q = ((Math.atan2(dy, dx) - prev) * o.dir + tol) % TAU;
      if (q < 0) q += TAU;
      if (q > span + 2 * tol) continue;
      if (A && (U.dist2(e.x, e.y, A.x, A.y) < AR2) !== pin) continue;
      if (World.segBlocked(p.x, p.y, e.x, e.y)) continue;
      o.hit.push(e);
      this.ancHit(p, o, e, dmg, ch);
    }
    World.damageArea(o.hx, o.hy, N.w, dmg, N.T + 0.1);
  },

  ancHit: function (p, o, e, dmg, ch) {
    var N = this.N.anchor, ra = Math.atan2(e.y - p.y, e.x - p.x);
    Enemies.damage(e, ch ? dmg * N.chK : dmg, false, p.x, p.y, 0);
    FX.spray(e.x, e.y, ra + o.dir * 1.2, ch ? 2 : 4, o.wet ? '#e8fbff' : '#c9a46a', 220);
    if (!ch) Snd.play('anchorHit');
    if (e.dead || this.gaffStay(e)) return;
    this.push(e, ra + o.dir * N.tan, N.push * (ch ? N.chP : 1) * (e.def.heavy ? N.heavyK : 1), false, null, 0);
  },

  ancDrop: function (p, o) {
    var N = this.N.anchor, list = Game.enemies, n = list.length, near = this._near15 || (this._near15 = []);
    var GR = N.gripR * p.st.radius, best = null, bs = 0, step = Math.max(1, Math.floor(n / (N.cand * 3))), tried = 0;
    var N2 = N.near * N.near, F2 = N.far * N.far, VW = Game.w / Game.scale, VH = Game.h / Game.scale;
    var A = World.shut, AR2 = A ? A.ring * A.ring : 0, pin = A ? U.dist2(p.x, p.y, A.x, A.y) < AR2 : false;
    for (var i = 0; i < n && tried < N.cand; i += step) {
      var e = list[i];
      if (e.dead || e.zz || e.sub || e.calm) continue;
      var sdy = e.y - p.y;
      if (Math.abs(e.x - p.x) > VW * 0.28 || sdy < -VH * 0.45 || sdy > VH * 0.28) continue;
      var d2 = U.dist2(p.x, p.y, e.x, e.y);
      if (d2 < N2 || d2 > F2) continue;
      if (A && (U.dist2(e.x, e.y, A.x, A.y) < AR2) !== pin) continue;
      if (World.segBlocked(p.x, p.y, e.x, e.y)) continue;
      tried++;
      Game.grid.query(e.x, e.y, GR * 0.6, near);
      var s = near.length + d2 / F2;
      if (s > bs) { bs = s; best = e; }
    }
    if (!best) return false;
    o.ph = 1; o.t = 0; o.x0 = o.hx; o.y0 = o.hy; o.tx = best.x; o.ty = best.y;
    return true;
  },

  gripStay: function (e) {
    return e.boss || e.mini || e.def.nest || e.def.roller || e.def.pylon || e.def.anchor || e.def.ship || e.def.dummy || e.cast || e.lk || e.calm ||
      e.def.kt || e.def.hshell || e.def.lamp || e.chain || e.krk;
  },

  ancLand: function (p, o, k) {
    var N = this.N.anchor, x = o.tx, y = o.ty, R = N.landR * p.st.radius, G = N.gripR * p.st.radius, dmg = N.land(o.L) * k;
    var near = this._near15 || (this._near15 = []), A = World.shut, AR2 = A ? A.ring * A.ring : 0, pin = A ? U.dist2(x, y, A.x, A.y) < AR2 : false;
    o.ph = 2; o.t = 0; o.hx = x; o.hy = y; o.h = 4; o.held.length = 0;
    o.wet = World.sea && !World.land(x, y, 0);
    Game.grid.query(x, y, G + 40, near);
    for (var j = 0; j < near.length; j++) {
      var e = near[j];
      if (e.dead || e.zz || e.sub) continue;
      var d2 = U.dist2(x, y, e.x, e.y), rr = R + e.r * 0.5, gg = G + e.r * 0.5;
      if (d2 > gg * gg) continue;
      if (A && (U.dist2(e.x, e.y, A.x, A.y) < AR2) !== pin) continue;
      if (World.segBlocked(x, y, e.x, e.y)) continue;
      if (d2 < rr * rr) Enemies.damage(e, dmg, false, x, y, 0);
      if (e.dead || this.gripStay(e) || o.held.length >= N.cap) continue;
      o.held.push(e);
    }
    World.damageArea(x, y, R, dmg);
    var dc = o.wet ? '#e8fbff' : '#c9a46a';
    FX.ring(x, y, 10, R, dc, 0.35, 6);
    FX.ring(x, y, G, 30, N.c, 0.4, 4, true);
    FX.burst(x, y, 16, o.wet ? '#e8fbff' : '#9a8460', 260, 0.55, 4);
    FX.shake(3);
    Snd.play('anchorDrop');
  },

  ancPull: function (o, dt) {
    var N = this.N.anchor, mv = N.pull * dt, H = o.held;
    for (var i = H.length - 1; i >= 0; i--) {
      var e = H[i];
      if (e.dead || e.zz) { H.splice(i, 1); continue; }
      var dx = o.tx - e.x, dy = o.ty - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1, stop = e.r + 18;
      if (d <= stop + 1) { e.slowT = Math.max(e.slowT || 0, N.slow); H.splice(i, 1); continue; }
      var m = Math.min(mv, d - stop), nx = e.x + dx / d * m, ny = e.y + dy / d * m;
      if ((e.def.sea || e.wb) && World.land(nx, ny, e.r * 0.5)) { e.slowT = Math.max(e.slowT || 0, N.slow); H.splice(i, 1); continue; }
      var ox = e.x, oy = e.y;
      e.x = nx; e.y = ny;
      World.resolve(e);
      e.frz = Math.max(e.frz || 0, 0.1);
      if (m > 2 && U.dist2(ox, oy, e.x, e.y) < m * m * 0.09) { e.slowT = Math.max(e.slowT || 0, N.slow); H.splice(i, 1); }
    }
  },

  stepBuds: function (p, dt, mute, k) {
    var N = this.N.buddy, B = this.buds, lv = this.lv(p, 'buddy'), L = Math.max(1, lv), n = 0, i;
    var want = lv ? (p.evo.buddy ? N.nEvo : 1) : 0, max = p.st.maxHp * N.hpK(L);
    while (B.length < want) B.push({ on: false, back: 0.6 + B.length * 0.4, x: p.x, y: p.y, vx: 0, vy: 0, r: N.r, hd: this.dHead, hp: 0, max: 1, fl: 0,
      st: 0, t: 0, cd: 0, tg: null, look: 0, hit: [], n: 0, sp: 0, run: -1 });
    if (B.length > want) B.length = want;
    for (i = 0; i < B.length; i++) {
      var b = B[i];
      if (!b.on) {
        if ((b.back -= dt) > 0) continue;
        b.on = true; b.max = b.hp = max; b.fl = 0;
        this.budTele(p, b);
        FX.ring(p.x, p.y, 8, 50, N.c, 0.3, 3);
      }
      if (b.max !== max) { b.hp *= max / b.max; b.max = max; }
      if (b.hp < b.max) b.hp = Math.min(b.max, b.hp + b.max * N.regen * dt);
      if (b.fl > 0) b.fl -= dt;
      if (U.dist2(b.x, b.y, p.x, p.y) > N.tele * N.tele || World.blocked(b.x, b.y)) this.budTele(p, b);
      if (b.st === 1) this.budRun(p, b, dt, L, k);
      else this.budMove(p, b, i, dt, L, mute);
      this.budHurt(b);
      if (b.hp <= 0) { this.budDie(p, b, L); continue; }
      n++;
    }
    this.budN = n;
  },

  budTele: function (p, b) {
    b.x = p.x; b.y = p.y; b.vx = b.vy = 0; b.hd = this.dHead; b.st = 0; b.tg = null; b.cd = 0.3; b.run = -1;
    FX.burst(p.x, p.y, 8, this.N.buddy.dust, 140, 0.4, 3);
  },

  budMove: function (p, b, i, dt, L, mute) {
    var N = this.N.buddy, t = Game.time, spd = p.st.speed * 1.35;
    if (b.cd > 0) b.cd -= dt;
    if (b.st === 2) {
      var f = Math.exp(-6 * dt);
      b.vx *= f; b.vy *= f;
      if ((b.t -= dt) <= 0) b.st = 0;
    } else {
      if (!mute && b.cd <= 0 && (b.look -= dt) <= 0) {
        b.look = N.look;
        var e = this.budPick(p, b);
        if (e) {
          b.st = 1; b.t = 0; b.tg = e; b.hit.length = 0; b.run = -1;
          b.sp = Math.max(N.sp0, Math.hypot(b.vx, b.vy));
          return;
        }
      }
      var off = (i % 2 ? 2.2 : -2.2) + Math.sin(t * 0.9 + i * 2.3) * 0.35, rr = N.ring + Math.sin(t * 1.3 + i * 1.9) * 15;
      var ax = (p.x + Math.cos(this.dHead + off) * rr - b.x) * 3, ay = (p.y + Math.sin(this.dHead + off) * rr - b.y) * 3;
      var dl = Math.hypot(b.x - p.x, b.y - p.y) || 1;
      if (dl > N.leash) { ax += (p.x - b.x) / dl * spd * 3; ay += (p.y - b.y) / dl * spd * 3; }
      var al = Math.hypot(ax, ay);
      if (al > spd) { ax = ax / al * spd; ay = ay / al * spd; }
      var kk = Math.min(1, dt * 5);
      b.vx += (ax - b.vx) * kk; b.vy += (ay - b.vy) * kk;
    }
    var x0 = b.x, y0 = b.y;
    b.x += b.vx * dt; b.y += b.vy * dt;
    World.resolve(b);
    this.budOut(b);
    if (b.st === 0 && b.vx * b.vx + b.vy * b.vy > 200) b.hd = U.turn(b.hd, Math.atan2(b.vy, b.vx), 7 * dt);
    var far = U.dist2(b.x, b.y, p.x, p.y) > N.leash * N.leash, slow = U.dist2(b.x, b.y, x0, y0) < spd * spd * dt * dt * 0.04;
    b.stk = far && slow ? (b.stk || 0) + dt : 0;
    if (b.stk > N.stuck) { b.stk = 0; this.budTele(p, b); }
  },

  budPick: function (p, b) {
    var N = this.N.buddy, near = this._near13 || (this._near13 = []), best = null, bs = 1e9, L2 = N.reach * N.reach;
    Game.grid.query(b.x, b.y, N.seek, near);
    for (var j = 0; j < near.length; j++) {
      var e = near[j];
      if (e.dead || e.zz || e.inv || e.calm || e.sub || e.def.decoy) continue;
      var dp2 = U.dist2(p.x, p.y, e.x, e.y);
      if (dp2 > L2) continue;
      var s = Math.sqrt(U.dist2(b.x, b.y, e.x, e.y)) + Math.sqrt(dp2) * 0.5;
      if (s >= bs || World.segBlocked(b.x, b.y, e.x, e.y)) continue;
      bs = s; best = e;
    }
    return best;
  },

  budRun: function (p, b, dt, L, k) {
    var N = this.N.buddy, e = b.tg, j;
    b.t += dt;
    if (b.run < 0 && e && !e.dead && !e.zz) b.hd = U.turn(b.hd, U.angleTo(b.x, b.y, e.x, e.y), 9 * dt);
    b.sp = Math.min(N.sp, b.sp + N.acc * dt);
    var ca = Math.cos(b.hd), sa = Math.sin(b.hd);
    b.vx = ca * b.sp; b.vy = sa * b.sp;
    var nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
    b.x = nx; b.y = ny;
    World.resolve(b);
    var wall = Math.abs(b.x - nx) + Math.abs(b.y - ny) > 0.5;
    if (b.run >= 0) b.run += b.sp * dt;
    var near = this._near13 || (this._near13 = []), solid = null, first = !b.hit.length;
    Game.grid.query(b.x, b.y, b.r + N.w + 90, near);
    for (j = 0; j < near.length; j++) {
      var o = near[j];
      if (o.dead || o.zz || o.inv || o.calm || o.sub || o.def.decoy || b.hit.indexOf(o) >= 0) continue;
      var rr = b.r + o.r + N.w;
      if (U.dist2(b.x, b.y, o.x, o.y) > rr * rr) continue;
      b.hit.push(o);
      if (this.budHit(p, b, o, L, k)) solid = o;
    }
    if (first && b.hit.length) {
      var hx = b.x + ca * b.r, hy = b.y + sa * b.r;
      b.run = 0; b.n++;
      this.budCrash(p, b, hx, hy, L, k);
      FX.burst(hx, hy, 8, N.dust, 180, 0.4, 3);
      Snd.play('buddy');
      if (p.evo.buddy && b.n % N.every === 0) this.budWave(p, hx, hy, L, k);
    }
    if (solid) { this.budBounce(b, solid, L); return; }
    this.budOut(b);
    if (b.run < 0 && (!e || e.dead || e.zz) && !(b.tg = e = this.budPick(p, b))) b.t = N.runT + 1;
    if (wall || b.t > N.runT || b.run > N.over) {
      b.st = 2; b.t = N.recoil; b.vx *= 0.35; b.vy *= 0.35; b.tg = null; b.cd = b.run >= 0 ? N.cd(L) : 0.1;
    }
  },

  budCrash: function (p, b, x, y, L, k) {
    var N = this.N.buddy, R = N.crashR(L) * p.st.radius, dmg = N.dmg(L) * N.crashK * k, near = this._near14 || (this._near14 = []);
    Game.grid.query(x, y, R + 40, near);
    for (var j = 0; j < near.length; j++) {
      var e = near[j], rr = R + e.r * 0.5;
      if (e.dead || e.zz || e.inv || e.calm || e.sub || e.def.decoy || b.hit.indexOf(e) >= 0 || U.dist2(x, y, e.x, e.y) > rr * rr) continue;
      b.hit.push(e);
      Enemies.damage(e, dmg, false, x, y, 0);
      if (!e.dead && !this.gaffStay(e)) this.push(e, U.angleTo(x, y, e.x, e.y), N.wavePush * (e.def.heavy ? N.heavyK : 1), false, null, 0);
    }
  },

  budHit: function (p, b, e, L, k) {
    var N = this.N.buddy, a = b.hd, side = (e.x - b.x) * -Math.sin(a) + (e.y - b.y) * Math.cos(a) >= 0 ? 1 : -1;
    Enemies.damage(e, N.dmg(L) * k, false, b.x, b.y, 0);
    FX.spray(e.x, e.y, a + side * 0.7, 3, N.c, 200);
    var solid = this.gaffStay(e);
    if (!solid && !e.dead) this.push(e, a + side * 0.5, N.push * (e.def.heavy ? N.heavyK : 1), false, null, 0);
    return solid;
  },

  budBounce: function (b, e, L) {
    var N = this.N.buddy, d = U.dist(b.x, b.y, e.x, e.y) || 1, rr = e.r + b.r + 2;
    if (d < rr) { b.x = e.x + (b.x - e.x) / d * rr; b.y = e.y + (b.y - e.y) / d * rr; World.resolve(b); }
    var a = U.angleTo(e.x, e.y, b.x, b.y);
    b.vx = Math.cos(a) * b.sp * 0.45; b.vy = Math.sin(a) * b.sp * 0.45;
    b.st = 2; b.t = N.recoil * 1.5; b.tg = null; b.cd = N.cd(L);
    FX.shake(2);
  },

  budOut: function (b) {
    var near = this._near14 || (this._near14 = []);
    Game.grid.query(b.x, b.y, b.r + 90, near);
    for (var j = 0; j < near.length; j++) {
      var e = near[j];
      if (e.dead || e.sub || !this.gaffStay(e)) continue;
      var dx = b.x - e.x, dy = b.y - e.y, rr = e.r + b.r, d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr) continue;
      var d = Math.sqrt(d2);
      if (d < 0.01) { dx = 1; dy = 0; d = 1; }
      b.x = e.x + dx / d * rr; b.y = e.y + dy / d * rr;
    }
  },

  budWave: function (p, x, y, L, k) {
    var N = this.N.buddy, R = N.waveR(L) * p.st.radius, dmg = N.waveDmg(L) * k, near = this._near14 || (this._near14 = []);
    Game.grid.query(x, y, R + 40, near);
    for (var j = 0; j < near.length; j++) {
      var e = near[j], rr = R + e.r * 0.5;
      if (e.dead || e.zz || U.dist2(x, y, e.x, e.y) > rr * rr) continue;
      Enemies.damage(e, dmg, false, x, y, 0);
      if (!e.dead && !this.gaffStay(e)) this.push(e, U.angleTo(x, y, e.x, e.y), N.wavePush * (e.def.heavy ? N.heavyK : 1), false, null, 0);
    }
    World.damageArea(x, y, R, dmg);
    FX.ring(x, y, 10, R, N.c, 0.4, 6);
    FX.ring(x, y, 6, R * 0.6, '#ffffff', 0.25, 3, true);
    FX.burst(x, y, 14, N.dust, 240, 0.5, 4);
    Snd.play('gaffSlam');
  },

  budHurt: function (b) {
    var N = this.N.buddy, near = this._near14 || (this._near14 = []), t = Game.time, j;
    Game.grid.query(b.x, b.y, b.r + 60, near);
    for (j = 0; j < near.length; j++) {
      var e = near[j], rr = e.r + b.r;
      if (e.dead || e.zz || e.def.ranged || e.def.pylon || e.def.larva || e.frz > 0 || e.calm || (e.bdT || 0) > t) continue;
      if (U.dist2(b.x, b.y, e.x, e.y) > rr * rr) continue;
      e.bdT = t + N.hitCd;
      b.hp -= e.dmg * N.take; b.fl = 0.15;
    }
    var eb = Game.ebullets;
    for (j = eb.length - 1; j >= 0; j--) {
      var q = eb[j], br = (q.r || 4) + b.r;
      if (U.dist2(b.x, b.y, q.x, q.y) > br * br) continue;
      b.hp -= q.dmg * N.take; b.fl = 0.15;
      FX.burst(q.x, q.y, 4, N.c, 120, 0.25, 2);
      eb.splice(j, 1);
    }
  },

  budDie: function (p, b, L) {
    var N = this.N.buddy;
    b.on = false; b.back = N.back(L); b.tg = null; b.st = 0;
    FX.burst(b.x, b.y, 14, N.c, 220, 0.5, 3);
    FX.burst(b.x, b.y, 8, '#3d3f42', 160, 0.6, 4);
    FX.ring(b.x, b.y, 6, 50, N.dust, 0.3, 3);
    Snd.play('buddyBreak');
  },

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
      var tx0 = tp.b ? tp.x - ca * run : tp.x0, ty0 = tp.b ? tp.y - sa * run : tp.y0;
      ctx.fillStyle = '#e8fbff';
      for (var bq = run - run % 12; bq > 0 && bq > run - 150; bq -= 12) {
        var bk = Math.round(bq / 12), bw = ((bk * 37) % 7 - 3) * 1.2;
        ctx.globalAlpha = 0.6 * (1 - (run - bq) / 150);
        ctx.beginPath(); ctx.arc(tx0 + ca * bq - sa * bw, ty0 + sa * bq + ca * bw, 1.6 + (bk % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
      }
      if (tp.b) {
        ctx.save(); ctx.translate(tp.x, tp.y); ctx.rotate(tp.a + Math.sin(tp.t * 22) * 0.12);
        ctx.globalAlpha = 0.85; ctx.fillStyle = '#3c5662';
        ctx.beginPath(); ctx.ellipse(0, 0, 15, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(-20, -4.5); ctx.lineTo(-20, 4.5); ctx.fill();
        ctx.fillStyle = this.N.barra.c; ctx.globalAlpha = 0.95;
        ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(9, -3); ctx.lineTo(9, 3); ctx.fill();
        ctx.fillStyle = TN.c;
        for (var bb = 0; bb < tp.b; bb++) { ctx.beginPath(); ctx.arc(4 - bb * 5, 0, 1.4, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
        continue;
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
    for (i = 0; i < this.buds.length; i++) if (this.buds[i].on) this.drawBud(ctx, this.buds[i]);
    if (p.evo.shove) {
      ctx.strokeStyle = this.N.shove.c; ctx.lineCap = 'round';
      for (i = 0; i < this.pushes.length; i++) {
        var dq = this.pushes[i], dk = dq.t / dq.T;
        if (dq.mine || !(dq.dw || dq.gen) || dk < 0.15) continue;
        var dsp = Math.hypot(dq.vx, dq.vy) || 1, dl = Math.min(70, dsp * dk * 0.09);
        ctx.globalAlpha = 0.7 * dk; ctx.lineWidth = dq.o.r * (dq.gen ? 0.9 : 0.6);
        ctx.beginPath(); ctx.moveTo(dq.o.x, dq.o.y); ctx.lineTo(dq.o.x - dq.vx / dsp * dl, dq.o.y - dq.vy / dsp * dl); ctx.stroke();
      }
      ctx.lineCap = 'butt'; ctx.globalAlpha = 1;
    }
    if (p.evo.siphon && p.ovf > 0) {
      var of = U.clamp(p.ovf / (this.N.ovf.thr * p.st.maxHp), 0, 1), oR = p.r + 12;
      ctx.strokeStyle = this.N.ovf.c; ctx.lineWidth = 3;
      ctx.globalAlpha = of >= 1 ? 0.6 + 0.3 * Math.sin(Game.time * 14) : 0.75;
      ctx.beginPath(); ctx.arc(p.x, p.y, oR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * of); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (p.skills.boom) {
      var FB = FX.blasts;
      for (i = 0; i < FB.length; i++) {
        var fb = FB[i];
        if (!fb.bm) continue;
        var fk = 1 - fb.life / fb.max;
        ctx.globalAlpha = 0.5 * (1 - fk) * (1 - fk);
        ctx.drawImage(GlowCache.get(fb.c, 48), fb.x - fb.r, fb.y - fb.r, fb.r * 2, fb.r * 2);
        ctx.globalAlpha = 0.9 * (1 - fk); ctx.strokeStyle = fb.c; ctx.lineWidth = 3 * (1 - fk * 0.6);
        ctx.beginPath(); ctx.arc(fb.x, fb.y, fb.r * (0.75 + 0.25 * Math.min(1, fk * 4)), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#fff3c4';
      for (i = 0; i < this.bangs.length; i++) {
        var bn = this.bangs[i];
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(Game.time * 60 + i);
        ctx.beginPath(); ctx.arc(bn.x, bn.y, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (this.gaffs.length) {
      var GF = this.N.gaff;
      ctx.lineCap = 'round';
      for (i = 0; i < this.gaffs.length; i++) {
        var gc = this.gaffs[i], gt = gc.ph === 1 || gc.ph === 2, gx = gc.hx - p.x, gy = gc.hy - p.y, gl = Math.hypot(gx, gy);
        if (gl < 4) continue;
        var gca = gx / gl, gsa = gy / gl;
        ctx.globalAlpha = 0.9; ctx.strokeStyle = '#2a3038'; ctx.lineWidth = gt ? 5 : 3.5;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(gc.hx, gc.hy); ctx.stroke();
        ctx.globalAlpha = 1; ctx.strokeStyle = GF.c; ctx.lineWidth = gt ? 2.2 : 1.5;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(gc.hx, gc.hy); ctx.stroke();
        ctx.strokeStyle = '#d8dde2'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(gc.hx - gca * 9 + gsa * 6, gc.hy - gsa * 9 - gca * 6); ctx.lineTo(gc.hx, gc.hy);
        ctx.lineTo(gc.hx - gca * 9 - gsa * 6, gc.hy - gsa * 9 + gca * 6);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
    if (this.anc && !p.gulp) this.drawAnchor(ctx, p, this.anc);
    ctx.restore();
  },

  drawAnchor: function (ctx, p, o) {
    var N = this.N.anchor, ax = o.hx, ay = o.hy - (o.h - 8) * 0.5, i;
    ctx.lineCap = 'round';
    if (o.ph === 0) {
      ctx.globalAlpha = 0.2; ctx.strokeStyle = N.c; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, o.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = o.wet ? '#e8fbff' : '#c9a46a';
      for (i = 0; i < 5; i++) {
        var s0 = o.a - o.dir * i * 0.2, s1 = o.a - o.dir * (i + 1) * 0.2;
        ctx.globalAlpha = 0.6 * (1 - i / 5); ctx.lineWidth = 8 - i * 1.3;
        ctx.beginPath(); ctx.arc(p.x, p.y, o.r, Math.min(s0, s1), Math.max(s0, s1)); ctx.stroke();
      }
    } else if (o.ph === 2) {
      var pk = Math.min(1, o.t / N.pullT), G = N.gripR * p.st.radius * (1 - 0.8 * pk);
      ctx.globalAlpha = 0.6 * (1 - pk * 0.5); ctx.strokeStyle = N.c; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ax, ay, G, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.45; ctx.lineWidth = 2;
      ctx.beginPath();
      for (i = 0; i < o.held.length && i < 16; i++) { ctx.moveTo(o.held[i].x, o.held[i].y); ctx.lineTo(ax, ay); }
      ctx.stroke();
    }
    if (o.ph === 1) {
      ctx.globalAlpha = 0.35; ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(o.hx, o.hy, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
    var dx = ax - p.x, dy = ay - p.y, dl = Math.hypot(dx, dy);
    if (dl > 6) {
      ctx.globalAlpha = 0.95; ctx.strokeStyle = '#262b31'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.strokeStyle = '#8d969f'; ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.setLineDash([]); ctx.lineCap = 'round';
    }
    var aa = o.ph === 1 ? Math.atan2(o.ty - o.y0, o.tx - o.x0) : (dl > 4 ? Math.atan2(dy, dx) : o.a);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(aa);
    ctx.globalAlpha = 1; ctx.strokeStyle = '#3b434c'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-13, 0); ctx.lineTo(13, 0);
    ctx.moveTo(-11, -9); ctx.lineTo(-11, 9);
    ctx.moveTo(4, -12); ctx.quadraticCurveTo(16, 0, 4, 12);
    ctx.stroke();
    ctx.fillStyle = '#3b434c';
    for (var sg = -1; sg <= 1; sg += 2) { ctx.beginPath(); ctx.moveTo(4, 12 * sg); ctx.lineTo(-3, 10 * sg); ctx.lineTo(5, 5 * sg); ctx.fill(); }
    ctx.strokeStyle = N.c; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-16, 0, 3.5, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.lineCap = 'butt'; ctx.globalAlpha = 1;
  },

  drawBud: function (ctx, b) {
    var N = this.N.buddy, r = b.r, ca = Math.cos(b.hd), sa = Math.sin(b.hd), q;
    if (b.st === 1) {
      ctx.fillStyle = N.dust;
      for (q = 1; q <= 3; q++) {
        ctx.globalAlpha = 0.4 * (1 - q / 4);
        ctx.beginPath(); ctx.arc(b.x - ca * (r + q * 7), b.y - sa * (r + q * 7), 3 + q * 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.hd);
    ctx.fillStyle = '#1f1c1a';
    ctx.fillRect(-r * 0.8, -r * 0.75, r * 0.5, r * 1.5);
    ctx.fillRect(r * 0.3, -r * 0.75, r * 0.5, r * 1.5);
    ctx.fillStyle = b.fl > 0 ? '#f0c8a0' : '#8a4a2a';
    ctx.fillRect(-r * 0.9, -r * 0.55, r * 1.75, r * 1.1);
    ctx.fillStyle = '#5e3420';
    ctx.fillRect(-r * 0.55, -r * 0.42, r * 0.65, r * 0.84);
    ctx.fillStyle = '#a86a3a';
    ctx.fillRect(r * 0.25, -r * 0.3, r * 0.35, r * 0.3);
    ctx.fillStyle = '#3d3f42';
    ctx.fillRect(r * 0.85, -r * 0.65, r * 0.22, r * 1.3);
    ctx.fillStyle = '#ffd27d';
    ctx.fillRect(r * 0.72, -r * 0.45, r * 0.12, r * 0.2); ctx.fillRect(r * 0.72, r * 0.25, r * 0.12, r * 0.2);
    ctx.restore();
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(b.x - 12, b.y - r - 12, 24, 4);
    ctx.fillStyle = N.c; ctx.fillRect(b.x - 12, b.y - r - 12, 24 * U.clamp(b.hp / b.max, 0, 1), 4);
    ctx.globalAlpha = 1;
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
