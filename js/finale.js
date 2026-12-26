var Finale = {
  stage: 'bosses',
  t: 0,
  frozenAt: -1,
  frozenDur: 0,
  eliteT: 0,
  red: 0,
  marks: null,
  t0: 0,
  reps: [],
  repN: 0,
  repWait: 0,
  chaosT: 0,
  chaosN: 0,
  storm: 0, flash: 0, bolt: null, boltT: 0, thT: 0, sw: [], swT: 0, hinted: false,
  calmT: 0,
  deep: 0,
  wxr: null,
  S: { wait: 0.3, lo: 0.7, fin: 1, up: 0.3, down: 0.25, fight: 0.6, fightDown: 0.08, boltFight: 1.6, deepUp: 0.4,
    every: [8, 2.4], n: [2, 6], d: [700, 300], dJ: 70, r: [62, 110], life: [5, 7],
    pull: 36, swirl: 0.4, pullFrom: 0.45, eyeFrom: 0.6, hintAt: 0.7, calm: 20, calmGap: 3.5, calmEnd: 6,
    bolt: [7, 14], boltK: 0.5, flashK: 3.5, thunder: [0.3, 1.4], boltD: [420, 760] },

  start: function () {
    this.stage = 'bosses'; this.t = 0; this.frozenAt = -1; this.frozenDur = 0;
    this.eliteT = 0; this.red = 0; this.marks = {};
    this.t0 = 0; this.reps = []; this.repN = 0; this.repWait = 0;
    this.chaosT = 0; this.chaosN = 0;
    this.storm = 0; this.deep = 0; this.flash = 0; this.bolt = null; this.boltT = 0; this.thT = 0; this.sw = []; this.swT = 0; this.hinted = false;
    this.wxr = this.rng(Date.now() & 0xffffff);
    Game.endless = false; Game.won = false; Game.pendingWin = false;
    var sd = this.seedNext != null ? this.seedNext : (Date.now() ^ ((Save.data && Save.data.runs) | 0) * 7919);
    this.seedNext = null;
    Game.bossOrder = Bosses.order(Save.data && Save.data.runs ? null : 'crusher', this.rng(sd));
    var sp = Maps.def().sp, own = sp && sp.bosses;
    if (own) for (var k in own) Game.bossOrder[k] = own[k];
  },

  rng: function (a) {
    a = a >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },

  frenzy: function () { return this.stage === 'frenzy'; },
  crowd: function () { return this.stage === 'frenzy' || this.stage === 'endless'; },
  calm: function () { return this.stage === 'frenzy' && this.stormy() && Game.time >= this.t - this.S.calm; },
  quiet: function () { return Bosses.krHush('') || this.calm(); },
  hush: function (dt) {
    if (!this.calm()) return Bosses.krHush('');
    if (Game.time < this.t - this.S.calmEnd && (this.calmT -= dt) <= 0) {
      this.calmT = this.S.calmGap;
      var k = Enemies.pickType(true);
      Enemies.spawnAround(Enemies.defs[k].nest ? 'grunt' : k);
    }
    return true;
  },
  chaosLv: function () { return this.stage === 'endless' ? 1 + Math.floor((Game.time - this.chaosT) / CFG.finale.chaos.every) : 0; },
  foeK: function (k) {
    var F = CFG.finale;
    if (this.stage === 'frenzy') return F.hot[k];
    if (this.stage === 'endless') return 1 + F.chaos[k] * this.chaosLv();
    return 1;
  },
  growT: function () { return this.frozenAt >= 0 ? this.frozenAt : Game.time - this.frozenDur; },
  freeze: function () { if (this.frozenAt < 0) this.frozenAt = Game.time - this.frozenDur; },
  thaw: function () { if (this.frozenAt >= 0) { this.frozenDur = Game.time - this.frozenAt; this.frozenAt = -1; } },

  bossLeft: function () {
    var list = Game.enemies;
    for (var i = 0; i < list.length; i++) if (list[i].boss && list[i].bd && !list[i].dead) return true;
    return false;
  },

  tick: function (dt) {
    dt = dt || Game.fixed;
    var hot = this.stage === 'frenzy' || this.stage === 'queen';
    var redTo = hot ? 1 : (Game.endless ? Math.min(1, 0.2 + 0.1 * this.chaosLv()) : 0);
    this.red = this.red < redTo ? Math.min(redTo, this.red + dt * 0.5) : Math.max(redTo, this.red - dt * 0.35);
    this.stormStep(dt); if (World.forest) Forest.alStep(dt);
    if (Game.endless) { this.chaosTick(); return false; }
    if (this.stage === 'bosses') {
      if (Game.bossIndex < Bosses.list.length) return false;
      if (!this.bossLeft()) {
        this.stage = 'wait';
        this.t = Game.time + CFG.finale.delay;
        Game.stageN = (Game.stageN || 0) + 1;
        Game.stageT0 = Game.time; Game.nextBoss = this.t; Game.flags = [];
      } else if (!Bosses.fighting && Game.time >= Game.nextBoss) {
        var w = Bosses.waiting();
        if (w.length) Bosses.wake(w[0], true);
        Game.nextBoss = Game.time + CFG.boss.every;
      }
      return true;
    }
    if (this.stage === 'wait') {
      if (Game.time >= this.t) this.startFrenzy();
      return true;
    }
    if (this.stage === 'frenzy') {
      this.eliteT -= dt;
      if (this.eliteT <= 0 && !this.calm()) { this.eliteT = CFG.finale.eliteEvery / (Nakal.elite() ? CFG.nakal.eliteK : 1); this.elite(null); }
      var alive = this.repAlive();
      if (alive) this.repWait = Game.time + CFG.nakal.repGap;
      else if (this.repN < this.reps.length && Game.time >= Math.max(this.t0 + CFG.nakal.repAt[this.repN], this.repWait)) { this.spawnRep(this.reps[this.repN++]); alive = true; }
      if (Game.time >= this.t && !alive && this.repN >= this.reps.length && (!World.forest || Forest.alReady())) this.spawnFinal();
      return true;
    }
    return true;
  },

  elite: function (type) {
    var pool = Enemies.flagPool();
    type = type || pool[Math.floor(Math.random() * Math.min(4, pool.length))];
    var p = Game.player, pos = U.ring(p.x, p.y, Enemies.ringMin(), Enemies.ringMax());
    var e = Enemies.summon(type, pos.x, pos.y, true);
    if (e) e.wave = true;
    return e;
  },

  startFrenzy: function () {
    var F = CFG.finale;
    this.stage = 'frenzy';
    var six = Nakal.has(6);
    this.t0 = Game.time;
    this.t = Game.time + (six ? CFG.nakal.frenzy : F.frenzy);
    this.reps = six ? this.repPicks(CFG.nakal.repeats) : [];
    this.repN = 0; this.repWait = 0;
    this.marks.frenzy = Math.round(Game.time);
    if (six) this.marks.rep = [];
    this.freeze();
    this.eliteT = 4; this.calmT = this.S.calmGap;
    Game.stageN++; Game.stageT0 = Game.time; Game.nextBoss = this.t; Game.flags = [];
    var p = Game.player;
    for (var i = 0; i < F.heavies && Enemies.nRoll < Enemies.K.roller.max; i++) {
      var pos = U.ring(p.x, p.y, Enemies.ringMin(), Enemies.ringMax());
      var e = Enemies.summon('roller', pos.x, pos.y);
      if (e) e.wave = true;
    }
    var wet = this.stormy();
    if (wet) { this.flash = 1; this.boltT = 2.5; this.swT = 3; this.hinted = false; } if (World.forest) Forest.alStart();
    FX.shake(14);
    Snd.play(wet ? 'storm' : 'frenzy');
    UI.banner(I18N.t('frenzyKind'), I18N.t(wet ? 'stormName' : (World.forest ? 'alertName' : 'frenzyName')));
  },

  stormy: function () { return World.sea && Bosses.finals.sea === 'kraken'; },
  stormF: function () { return this.stage === 'frenzy' ? U.clamp((Game.time - this.t0) / Math.max(1, this.t - this.t0), 0, 1) : (this.stage === 'queen' ? 1 : 0); },
  swA: function (w) { return Math.min(1, w.t) * U.clamp((w.T - w.t) / 0.8, 0, 1); },
  swR: function (w) { return w.r * (0.35 + 0.65 * Math.min(1, w.t)) * (0.7 + 0.3 * U.clamp((w.T - w.t) / 0.8, 0, 1)); },
  stormStep: function (dt) {
    var S = this.S, st = this.stage, f = this.stormF(), to = 0, i;
    if (this.stormy()) {
      if (st === 'wait') to = S.wait;
      else if (st === 'frenzy') to = S.lo + (S.fin - S.lo) * f;
      else if (st === 'queen') to = S.fight;
    }
    this.storm = this.storm < to ? Math.min(to, this.storm + dt * S.up) : Math.max(to, this.storm - dt * (st === 'queen' ? S.fightDown : S.down));
    var dp = st === 'queen' && to > 0 ? 1 : 0;
    this.deep = this.deep < dp ? Math.min(dp, this.deep + dt * S.deepUp) : Math.max(dp, this.deep - dt * S.down);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * S.flashK);
    if (this.bolt && (this.bolt.t -= dt) <= 0) this.bolt = null;
    if (this.thT > 0 && (this.thT -= dt) <= 0) Snd.play('stormThunder');
    var sw = this.sw, p = Game.player;
    for (i = sw.length - 1; i >= 0; i--) {
      var w = sw[i];
      w.t += dt; w.spin += dt * 3.2;
      if (w.t >= w.T) { sw.splice(i, 1); continue; }
      if (w.gx !== undefined) {
        var gd = U.dist(w.x, w.y, w.gx, w.gy);
        if (gd > 1) { var gs = Math.min(gd, 260 * dt); w.x += (w.gx - w.x) / gd * gs; w.y += (w.gy - w.y) / gd * gs; }
        continue;
      }
      if (!w.k || !p || !p.alive || p.dashT > 0 || p.krGrab) continue;
      var R = this.swR(w), dx = w.x - p.x, dy = w.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > R) continue;
      var k = S.pull * w.k * this.swA(w) * (0.4 + 0.6 * (1 - d / R));
      p.x += (dx / d + dy / d * S.swirl) * k * dt;
      p.y += (dy / d - dx / d * S.swirl) * k * dt;
      World.resolve(p);
    }
    if (this.storm < 0.05 || !p) return;
    if ((this.boltT -= dt) <= 0) {
      var rr = this.wxr || (this.wxr = this.rng(7));
      this.boltT = (S.bolt[0] + rr() * (S.bolt[1] - S.bolt[0])) * (st === 'frenzy' ? 1 - (1 - S.boltK) * f : S.boltFight);
      var ba = rr() * 6.28, bd = S.boltD[0] + rr() * (S.boltD[1] - S.boltD[0]);
      this.strike(p.x + Math.cos(ba) * bd, p.y + Math.sin(ba) * bd, S.thunder[0] + rr() * (S.thunder[1] - S.thunder[0]));
    }
    if (st !== 'frenzy' || !p.alive || (this.swT -= dt) > 0) return;
    this.swT = (S.every[0] + (S.every[1] - S.every[0]) * f) * (0.75 + Math.random() * 0.5);
    if (sw.length >= Math.round(S.n[0] + (S.n[1] - S.n[0]) * f)) return;
    var d0 = S.d[0] + (S.d[1] - S.d[0]) * Math.pow(f, 0.8), r = S.r[0] + (S.r[1] - S.r[0]) * f;
    for (var tr = 0; tr < 8; tr++) {
      var a = Math.random() * 6.28, dd = d0 + (Math.random() * 2 - 1) * S.dJ;
      var x = p.x + Math.cos(a) * dd, y = p.y + Math.sin(a) * dd, near = false;
      for (i = 0; i < sw.length && !near; i++) near = U.dist2(x, y, sw[i].x, sw[i].y) < (r + sw[i].r) * (r + sw[i].r);
      if (near || World.land(x, y, r * 0.6)) continue;
      sw.push({ x: x, y: y, r: r, t: 0, T: S.life[0] + Math.random() * (S.life[1] - S.life[0]), spin: Math.random() * 6.28,
        k: U.clamp((f - S.pullFrom) / (1 - S.pullFrom), 0, 1), eye: U.clamp((f - S.eyeFrom) / (1 - S.eyeFrom), 0, 1) });
      if (dd < 760) Snd.play('krWhirl');
      break;
    }
    if (!this.hinted && f >= S.hintAt) { this.hinted = true; UI.toast(I18N.t('stormHint')); }
  },
  strike: function (x, y, th) {
    var rr = this.wxr || (this.wxr = this.rng(7));
    this.flash = 1;
    this.bolt = { x: x, y: y, t: 0.32, T: 0.32, sd: Math.floor(rr() * 1e6) };
    if (th > 0) this.thT = th; else { this.thT = 0; Snd.play('stormThunder'); }
  },

  stormDraw: function (ctx) {
    var sw = this.sw, B = this.bolt, i;
    ctx.save();
    for (i = 0; i < sw.length; i++) {
      var w = sw[i], fa = this.swA(w), R = this.swR(w);
      ctx.globalAlpha = 0.4 * fa; ctx.fillStyle = '#0a3040';
      ctx.beginPath(); ctx.arc(w.x, w.y, R, 0, Math.PI * 2); ctx.fill();
      Bosses.spiral2d(ctx, w.x, w.y, R, 3, w.spin, '#8fe8ff', 3, 0.7 * fa);
      ctx.globalAlpha = 0.8 * fa; ctx.fillStyle = '#041018';
      ctx.beginPath(); ctx.arc(w.x, w.y, Bosses.K.kraken.wCore * R / 110, 0, Math.PI * 2); ctx.fill();
      if (w.eye > 0) {
        ctx.globalAlpha = fa * w.eye * (0.6 + 0.4 * Math.sin(Game.time * 4 + w.spin));
        GlowCache.draw(ctx, 'rgba(255,59,92,.6)', w.x, w.y, 26, 1);
      }
    }
    if (B) {
      var k = B.t / B.T, sd = B.sd + Math.floor(Game.time / 0.05), x = B.x, y = B.y, n = 9;
      var top = y - 700, fr = function (q) { var v = Math.sin((sd + q) * 127.1) * 43758.5453; return v - Math.floor(v); };
      ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#dfe8ff';
      ctx.beginPath(); ctx.arc(x, y, 90, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = 'round';
      for (var pass = 0; pass < 2; pass++) {
        ctx.globalAlpha = (pass ? 1 : 0.45) * Math.min(1, k * 2);
        ctx.strokeStyle = pass ? '#ffffff' : '#9fb8ff'; ctx.lineWidth = pass ? 3 : 9;
        ctx.beginPath(); ctx.moveTo(x + (fr(0) - 0.5) * 120, top);
        for (i = 1; i < n; i++) ctx.lineTo(x + (fr(i) - 0.5) * 90 * (1 - i / n), top + (y - top) * i / n);
        ctx.lineTo(x, y); ctx.stroke();
      }
    }
    ctx.restore();
  },

  queenPicks: function () {
    var kill = Game.player.trKill || {}, T = CFG.finale.tiers, Q = CFG.finale.queenTiers || [1, 1, 3];
    var rest = this.picks(), out = [], ti = 0, i, j;
    for (var ph = 0; ph < 3; ph++) {
      var pool = [];
      for (j = 0; j < Q[ph]; j++, ti++) for (i = 0; T[ti] && i < T[ti].length; i++) if (kill[T[ti][i]] && out.indexOf(T[ti][i]) < 0) pool.push(T[ti][i]);
      out.push(pool.length ? pool[Math.floor(Math.random() * pool.length)] : null);
    }
    for (ph = 0; ph < 3; ph++) {
      if (out[ph]) continue;
      for (i = 0; i < rest.length && out.indexOf(rest[i]) >= 0; i++);
      out[ph] = rest[i] || rest[0];
    }
    return out;
  },

  picks: function () {
    var kill = Game.player.trKill || {}, pool = [], i;
    for (i = 0; i < Bosses.list.length; i++) if (kill[Bosses.list[i].id]) pool.push(Bosses.list[i].id);
    for (i = 0; pool.length < 3 && i < Bosses.list.length; i++) if (pool.indexOf(Bosses.list[i].id) < 0) pool.push(Bosses.list[i].id);
    for (i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = pool[i]; pool[i] = pool[j]; pool[j] = x; }
    return pool.slice(0, 3);
  },

  repPicks: function (n) {
    var pool = this.picks();
    return pool.slice(0, n);
  },
  repAlive: function () {
    var list = Game.enemies;
    for (var i = 0; i < list.length; i++) if (list[i].rep && !list[i].dead) return true;
    return false;
  },
  spawnRep: function (id) {
    var bd = Bosses.byId(id), p = Game.player, N = CFG.nakal;
    var pos = Bosses.spot(p.x, p.y, 520, 640);
    var e = Enemies.spawn('boss', pos.x, pos.y, false);
    e.bd = bd; e.rep = true;
    e.r = bd.r * 1.2;
    e.speed = bd.speed;
    var auto = Bosses.auto(bd);
    e.dmg *= bd.dmgMul * auto;
    e.hp = e.maxHp = e.maxHp * bd.hpMul * N.repHp * auto;
    e.coins = Math.floor(e.coins * N.repCoin);
    e.anchorX = pos.x; e.anchorY = pos.y;
    e.state = 'sleep'; e.zz = true; e.hunt = false;
    e.lairT = Game.time; e.sleepT = 0; e.riseT = 0; e.farT = 0; e.hk = 1;
    e.baseHp = e.maxHp; e.baseDmg = e.dmg;
    e.ang = e.sleepAng = U.angleTo(pos.x, pos.y, p.x, p.y);
    e.aim = 0; e.charge = 0; e.chargeAng = 0; e.shield = 0; e.beamA = Math.random() * 6.28;
    e.idx = -1;
    e.ph = 0; e.m = {}; e.pyl = [];
    FX.ring(e.x, e.y, 10, 320, bd.trim, 0.9, 6, true);
    Bosses.emit('lair', e);
    Bosses.wake(e, true);
    UI.banner(I18N.t('repKind'), I18N.name(bd));
    this.marks.rep.push(Math.round(Game.time));
    return e;
  },
  repDead: function () { this.marks.rep.push(-Math.round(Game.time)); },

  spawnFinal: function () { Refight.snap(); return World.sea && Bosses.finals.sea === 'kraken' ? this.spawnKraken() : (World.forest && Bosses.finals.forest === 'hybrid' ? Forest.hySpawn() : this.spawnQueen()); },
  spawnKraken: function () {
    var bd = Bosses.kraken, p = Game.player, i;
    this.stage = 'queen';
    this.marks.queen = Math.round(Game.time);
    var a = World.deepSea(p.x, p.y);
    var e = Enemies.spawn('boss', a.x, a.y, false);
    e.bd = bd;
    e.r = bd.r * 1.2;
    e.speed = bd.speed;
    var auto = Bosses.auto(bd);
    e.dmg *= bd.dmgMul * auto;
    e.hp = e.maxHp = e.maxHp * bd.hpMul * auto;
    e.coins = Math.floor(e.coins * 3);
    e.anchorX = a.x; e.anchorY = a.y;
    e.zz = false; e.state = 'rise'; e.riseT = 2.2; e.hunt = true;
    e.arena = a; a.boss = e;
    Bosses.fit(e);
    e.lairT = Game.time; e.sleepT = 0; e.farT = 0; e.hk = 1;
    e.baseHp = e.maxHp; e.baseDmg = e.dmg;
    e.ang = e.sleepAng = U.angleTo(a.x, a.y, p.x, p.y);
    e.t1 = 2; e.t2 = 4; e.aim = 0; e.charge = 0; e.chargeAng = 0; e.shield = 0; e.beamA = 0;
    e.idx = -1;
    e.ph = 0; e.m = {}; e.pyl = []; e.twin = null;
    Bosses.krInit(e);
    FX.ring(a.x, a.y, 80, Bosses.K.kraken.flow[1], Bosses.K.kraken.foam, World.sinkT, 16, true);
    if (this.stormy()) {
      this.strike(a.x, a.y, 0);
      for (i = 0; i < this.sw.length; i++) { var w = this.sw[i]; w.gx = a.x; w.gy = a.y; w.k = 0; w.T = Math.min(w.T, w.t + 1.6); }
    }
    FX.ring(e.x, e.y, 10, 460, bd.trim, 1.1, 8, true);
    FX.shake(16);
    Snd.play('queen');
    Snd.play('quake');
    UI.banner(I18N.t('queenKind'), I18N.name(bd));
    UI.toast(I18N.t('krHint'));
    Bosses.emit('lair', e);
    Bosses.emit('wake', e);
    return e;
  },

  spawnQueen: function () {
    var Q = CFG.finale.queen, bd = Bosses.queen, p = Game.player;
    this.stage = 'queen';
    this.marks.queen = Math.round(Game.time);
    var pos = Bosses.spot(p.x, p.y, Q.dist, Q.dist + 120);
    var e = Enemies.spawn('boss', pos.x, pos.y, false);
    e.bd = bd;
    e.r = bd.r * 1.2;
    e.speed = bd.speed;
    var qa = Bosses.auto(Bosses.queen);
    e.dmg *= Q.dmgMul * qa;
    e.hp = e.maxHp = e.maxHp * Q.hpMul * qa;
    e.coins = Math.floor(e.coins * 3);
    e.anchorX = pos.x; e.anchorY = pos.y;
    e.zz = false; e.state = 'rise'; e.riseT = 2.2; e.hunt = true;
    Bosses.fit(e);
    e.lairT = Game.time; e.sleepT = 0; e.farT = 0; e.hk = 1;
    e.baseHp = e.maxHp; e.baseDmg = e.dmg;
    e.ang = e.sleepAng = U.angleTo(pos.x, pos.y, p.x, p.y);
    e.t1 = 2; e.t2 = 4; e.aim = 0; e.charge = 0; e.chargeAng = 0; e.shield = 0; e.beamA = Math.random() * 6.28;
    e.idx = -1;
    e.ph = 0; e.m = {}; e.pyl = []; e.twin = null;
    e.qs = 0; e.q1 = Bosses.K.queen.first;
    e.qm = this.queenPicks(); e.qph = -1; e.mech = e.qm[0];
    FX.ring(e.x, e.y, 10, 420, bd.trim, 1.1, 8, true);
    FX.burst(e.x, e.y, 40, bd.trim, 320, 0.8, 5);
    FX.shake(16);
    Snd.play('queen');
    UI.banner(I18N.t('queenKind'), I18N.name(bd));
    Bosses.emit('lair', e);
    Bosses.emit('wake', e);
    return e;
  },

  queenPhase: function (e, ph) {
    var first = e.qph < 0;
    e.qph = ph;
    e.mech = e.qm[ph] || e.qm[0];
    var m = Bosses.byId(e.mech);
    e.speed = Math.max(40, m.speed * 1.1);
    e.t1 = U.rand(1.2, 2); e.t2 = U.rand(3, 5);
    e.aim = 0; e.charge = 0; e.shield = 0; e.burst = undefined; e.trail = null; e.beams = 1;
    Bosses.reset(e);
    if (first) return;
    e.q1 = Bosses.K.queen.again;
    FX.ring(e.x, e.y, e.r, e.r + 300, m.trim, 0.8, 7, true);
    FX.burst(e.x, e.y, 30, m.trim, 280, 0.6, 4);
    FX.shake(ph === 3 ? 18 : 12);
    if (ph === 3) { e.q1 = 1.2; FX.ring(e.x, e.y, e.r, e.r + 520, '#ff8a3a', 1.1, 9, true); this.marks.q4 = Math.round(Game.time); }
    Snd.play(ph === 3 ? 'collapse' : 'phase');
    Bosses.open(e, 1.2, 1, 'phase');
  },

  win: function () {
    var d = Save.data;
    this.stage = 'won';
    this.marks.win = Math.round(Game.time);
    Game.won = true;
    Game.score += CFG.score.winBonus;
    Game.scoreParts.win = CFG.score.winBonus;
    Game.mapUp = Game.refight ? '' : Maps.win();
    Game.nakalUp = Game.refight ? 0 : Nakal.win();
    Save.flush(true);
    FX.shake(18);
    Snd.play('win');
    Game.pendingWin = true;
  },

  cont: function () {
    this.stage = 'endless';
    Game.endless = true;
    this.thaw();
    Game.stageT0 = Game.time;
    this.chaosT = Game.time; this.chaosN = 1;
    this.chaosRing();
  },

  chaosRing: function () {
    var C = CFG.finale.chaos, p = Game.player, n = C.ring, pool = Enemies.flagPool(), i;
    for (i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, d = U.rand(300, 380);
      var e = Enemies.summon(pool[Math.floor(Math.random() * pool.length)], p.x + Math.cos(a) * d, p.y + Math.sin(a) * d);
      if (e) e.wave = true;
    }
    for (i = 0; i < C.elites; i++) this.elite(null);
    FX.ring(p.x, p.y, 40, 420, '#ff4a2a', 0.9, 8, true);
    FX.shake(14);
    Snd.play('frenzy');
    UI.banner(I18N.t('chaosKind'), I18N.t('chaosName', { n: 1 }));
  },

  chaosTick: function () {
    var lv = this.chaosLv();
    if (lv <= this.chaosN) return;
    this.chaosN = lv;
    var p = Game.player;
    FX.ring(p.x, p.y, 30, 300, '#ff4a2a', 0.6, 5, true);
    FX.shake(6);
    Snd.play('phase');
    UI.toast(I18N.t('chaosUp', { n: lv, k: Math.round(this.foeK('hp') * 100) }));
  },

  goal: function () {
    if (this.stage === 'endless') {
      var C = CFG.finale.chaos, next = this.chaosT + this.chaosLv() * C.every;
      return I18N.t('chaosGoal', { n: this.chaosLv(), t: U.time(Math.max(0, Math.ceil(next - Game.time))) });
    }
    if (this.stage !== 'wait' && this.stage !== 'frenzy') return null;
    var left = U.time(Math.max(0, Math.ceil(this.t - Game.time))), wet = this.stormy(), fo = World.forest;
    return I18N.t(this.stage === 'wait' ? (wet ? 'stormSoon' : (fo ? 'alertSoon' : 'frenzySoon')) : (wet ? 'stormLeft' : (fo ? 'alertLeft' : 'frenzyLeft')), { t: left });
  },

  words: function () {
    var W = {
      ru: { repKind: 'Повтор', frenzyKind: 'Финал', frenzyName: 'ЖАРИШКА', frenzySoon: 'ЖАРИШКА через {t}', frenzyLeft: 'ЖАРИШКА, держись {t}', stormName: 'ШТОРМ', stormSoon: 'ШТОРМ через {t}', stormLeft: 'ШТОРМ, держись {t}', stormHint: 'Из бездны поднимается нечто древнее',
        queenKind: 'Финал', winTitle: 'ПОБЕДА', winSub: 'Королева лома повержена', winSubSea: 'Кракен ушёл на дно', krHint: 'Режь щупальца - голова всплывёт', krFlow: 'Течение тянет к центру: чем дальше, тем сильнее', krUp: 'ВСПЛЫЛ!', krFree: 'СВОБОДА', winNext: 'Дальше', winTake: 'Забрать добычу',
        winsN: 'Побед: {n}', breakWin: 'Победа', winLootX: 'лом x2', overWon: 'Рейд окончен',
        chaosKind: 'После победы', chaosName: 'ХАОС', chaosUp: 'ХАОС {n}: враги крепче, здоровье {k}%', chaosGoal: 'ХАОС {n}, злее через {t}' },
      en: { repKind: 'Rematch', frenzyKind: 'Finale', frenzyName: 'SCORCHER', frenzySoon: 'SCORCHER in {t}', frenzyLeft: 'SCORCHER, hold on {t}', stormName: 'TEMPEST', stormSoon: 'TEMPEST in {t}', stormLeft: 'TEMPEST, hold on {t}', stormHint: 'Something ancient rises from the abyss',
        queenKind: 'Finale', winTitle: 'VICTORY', winSub: 'The Scrap Queen has fallen', winSubSea: 'The Kraken has sunk', krHint: 'Cut the tentacles - the head will surface', krFlow: 'The current pulls you to the center: the farther, the stronger', krUp: 'SURFACED!', krFree: 'FREE', winNext: 'Keep going', winTake: 'Take the loot',
        winsN: 'Wins: {n}', breakWin: 'Victory', winLootX: 'scrap x2', overWon: 'Raid over',
        chaosKind: 'After victory', chaosName: 'CHAOS', chaosUp: 'CHAOS {n}: enemies tougher, health {k}%', chaosGoal: 'CHAOS {n}, angrier in {t}' },
      tr: { repKind: 'Rövanş', frenzyKind: 'Final', frenzyName: 'KAVURUCU', frenzySoon: 'KAVURUCU {t} sonra', frenzyLeft: 'KAVURUCU, dayan {t}', stormName: 'KASIRGA', stormSoon: 'KASIRGA {t} sonra', stormLeft: 'KASIRGA, dayan {t}', stormHint: 'Derinlerden kadim bir şey yükseliyor',
        queenKind: 'Final', winTitle: 'ZAFER', winSub: 'Hurda Kraliçesi düştü', winSubSea: 'Kraken dibe battı', krHint: 'Dokunaçları kes - kafa yüzeye çıkacak', krFlow: 'Akıntı merkeze çekiyor: uzaklaştıkça güçlenir', krUp: 'YÜZEYDE!', krFree: 'SERBEST', winNext: 'Devam et', winTake: 'Ganimeti al',
        winsN: 'Zafer: {n}', breakWin: 'Zafer', winLootX: 'hurda x2', overWon: 'Baskın bitti',
        chaosKind: 'Zaferden sonra', chaosName: 'KAOS', chaosUp: 'KAOS {n}: düşmanlar daha güçlü, can %{k}', chaosGoal: 'KAOS {n}, {t} sonra daha sert' },
      de: { repKind: 'Revanche', frenzyKind: 'Finale', frenzyName: 'GLUTHITZE', frenzySoon: 'GLUTHITZE in {t}', frenzyLeft: 'GLUTHITZE, halte durch {t}', stormName: 'STURM', stormSoon: 'STURM in {t}', stormLeft: 'STURM, halte durch {t}', stormHint: 'Aus der Tiefe erhebt sich etwas Uraltes',
        queenKind: 'Finale', winTitle: 'SIEG', winSub: 'Die Schrottkönigin ist gefallen', winSubSea: 'Der Krake ist versunken', krHint: 'Schneide die Tentakel ab - der Kopf taucht auf', krFlow: 'Die Strömung zieht zur Mitte: je weiter weg, desto stärker', krUp: 'AUFGETAUCHT!', krFree: 'FREI', winNext: 'Weiter', winTake: 'Beute nehmen',
        winsN: 'Siege: {n}', breakWin: 'Sieg', winLootX: 'Schrott x2', overWon: 'Raid vorbei',
        chaosKind: 'Nach dem Sieg', chaosName: 'CHAOS', chaosUp: 'CHAOS {n}: Gegner zäher, Leben {k}%', chaosGoal: 'CHAOS {n}, härter in {t}' },
      es: { repKind: 'Revancha', frenzyKind: 'Final', frenzyName: 'INFIERNO', frenzySoon: 'INFIERNO en {t}', frenzyLeft: 'INFIERNO, aguanta {t}', stormName: 'TEMPORAL', stormSoon: 'TEMPORAL en {t}', stormLeft: 'TEMPORAL, aguanta {t}', stormHint: 'Algo primigenio surge del abismo',
        queenKind: 'Final', winTitle: 'VICTORIA', winSub: 'La Reina Chatarra ha caído', winSubSea: 'El Kraken se hundió', krHint: 'Corta los tentáculos: la cabeza saldrá a flote', krFlow: 'La corriente te arrastra al centro: cuanto más lejos, más fuerte', krUp: '¡A FLOTE!', krFree: 'LIBRE', winNext: 'Seguir', winTake: 'Llevar el botín',
        winsN: 'Victorias: {n}', breakWin: 'Victoria', winLootX: 'chatarra x2', overWon: 'Incursión terminada',
        chaosKind: 'Tras la victoria', chaosName: 'CAOS', chaosUp: 'CAOS {n}: enemigos más duros, vida {k}%', chaosGoal: 'CAOS {n}, más duro en {t}' },
      pt: { repKind: 'Revanche', frenzyKind: 'Final', frenzyName: 'FORNALHA', frenzySoon: 'FORNALHA em {t}', frenzyLeft: 'FORNALHA, aguente {t}', stormName: 'TORMENTA', stormSoon: 'TORMENTA em {t}', stormLeft: 'TORMENTA, aguente {t}', stormHint: 'Algo ancestral emerge do abismo',
        queenKind: 'Final', winTitle: 'VITÓRIA', winSub: 'A Rainha da Sucata caiu', winSubSea: 'O Kraken afundou', krHint: 'Corte os tentáculos: a cabeça vai emergir', krFlow: 'A correnteza puxa para o centro: quanto mais longe, mais forte', krUp: 'EMERGIU!', krFree: 'LIVRE', winNext: 'Continuar', winTake: 'Pegar o saque',
        winsN: 'Vitórias: {n}', breakWin: 'Vitória', winLootX: 'sucata x2', overWon: 'Incursão encerrada',
        chaosKind: 'Após a vitória', chaosName: 'CAOS', chaosUp: 'CAOS {n}: inimigos mais duros, vida {k}%', chaosGoal: 'CAOS {n}, mais duro em {t}' }
    };
    for (var l in W) {
      if (!I18N[l]) continue;
      for (var k in W[l]) if (I18N[l][k] === undefined) I18N[l][k] = W[l][k];
    }
  }
};
Finale.words();
Bosses.on('kill', function (e) { if (Bosses.isFin(e.bd) && !Game.won) Finale.win(); });
