var Game = {
  canvas: null, ctx: null,
  w: 0, h: 0, dpr: 1, scale: 1,
  running: false, paused: false, over: false,
  fit: null,
  time: 0, spawnT: 0, nextBoss: 0,
  kills: 0, score: 0, runCoins: 0, pendingLevels: 0, pendingEvo: 0, bossKills: 0, nb: false, nbAt: -1,
  scoreParts: { kills: 0, levels: 0, bosses: 0, time: 0 },
  rerollsLeft: 0, reviveLeft: 0, adLevelCounter: 0,
  enemies: [], bullets: [], ebullets: [], gems: [], heals: [], turrets: [], clouds: [], drops: [],
  mines: [], waves: [],
  rails: [], bomblets: [],
  grid: null, player: null,
  cam: { x: 0, y: 0 },
  lastTs: 0, acc: 0,
  fixed: 1 / 60,

  init: function (canvas) {
    this.canvas = canvas;
    var c3 = document.getElementById('game3d');
    if (View3D.init(c3)) canvas.classList.add('overlay');
    else if (c3) c3.style.display = 'none';
    this.ctxAlpha = View3D.on || View3D.flatBy === 'set' || View3D.flatBy === 'url';
    this.ctx = canvas.getContext('2d', { alpha: this.ctxAlpha });
    this.grid = new HashGrid(CFG.grid);
    var self = this;
    window.addEventListener('resize', function () { self.resize(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { self.resize(); }, 250); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && self.running && !self.paused) UI.togglePause();
      if (window.Snd && Snd.bgMute) Snd.bgMute(document.hidden);
      if (document.hidden && Save.dirty) Save.flush(true);
    });
    window.addEventListener('pagehide', function () { if (Save.dirty) Save.flush(true); });
    this.resize();
  },

  resize: function () {
    var w = window.innerWidth, h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, Save.data && Save.data.lowRes ? 1 : 2);
    this.w = w; this.h = h;
    this.canvas.width = Math.floor(w * this.dpr);
    this.canvas.height = Math.floor(h * this.dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.rescale();
    View3D.resize(w, h, this.dpr);
    this.redraw = true;
    this.mmBox(true);
    if (window.PF && document.body) document.body.classList.toggle('pf-fsbtn', PF.kind === 'pikabu' && PF.isFull(w, h));
  },

  rescale: function () {
    var V = CFG.view, zoom = (Save.data && Save.data.set.zoom) || 1;
    var touch = window.Input && Input.isTouch && Input.isTouch();
    var sw = this.w, sh = this.h;
    if (touch && sw > sh) { sw = this.h; sh = this.w; }
    var base = Math.min(sh / V.targetH, sw / V.targetW) * (touch ? V.touchK : 1);
    this.scale = U.clamp(base, V.minScale, V.maxScale) * zoom * (this.zf || 1);
  },

  zoomBy: function (dir) {
    this.setZoom(((Save.data.set.zoom) || 1) * (dir > 0 ? 0.94 : 1.06), true);
  },

  setZoom: function (z, keep) {
    var s = Save.data.set, was = s.zoom || 1;
    s.zoom = U.clamp(z, CFG.view.zoomMin, CFG.view.zoomMax);
    if (keep) Save.flush(false);
    if (s.zoom === was) return;
    this.rescale();
    View3D.resize(this.w, this.h, this.dpr);
    this.redraw = true;
  },

  zoomPct: function () {
    var V = CFG.view, z = (Save.data && Save.data.set.zoom) || 1;
    return Math.round(U.clamp((V.zoomMax - z) / (V.zoomMax - V.zoomMin), 0, 1) * 20) * 5;
  },
  setZoomPct: function (pct) {
    var V = CFG.view;
    this.setZoom(V.zoomMax - (V.zoomMax - V.zoomMin) * U.clamp(pct / 100, 0, 1), true);
  },

  mmBox: function (now) {
    if (now || !this._mm || (this._mmN = (this._mmN || 0) + 1) > 30) {
      this._mmN = 0;
      var el = this._mmEl || (this._mmEl = document.getElementById('mmBox'));
      var r = el ? el.getBoundingClientRect() : null;
      if (r && r.width > 8) this._mm = { x: Math.round(r.left), y: Math.round(r.top), s: Math.round(r.width) };
    }
    return this._mm || { x: this.w - 102, y: 46, s: 92 };
  },

  viewRadius: function () {
    return View3D.on ? View3D.radius : View3D.reach(this.w, this.h, this.scale);
  },

  start: function () {
    var d = Save.data;
    if (this.fit) Fit.end();
    Maps.begin();
    View3D.setTheme(Maps.theme());
    Nakal.begin();
    Refight.begin();
    this.mapUp = '';
    this.nakalUp = 0;
    var B = Save.data.bosses || {}, nB = 0;
    for (var bid in B) if (B[bid]) nB++;
    if (!Save.data.nb3 && (nB >= 3 || Save.data.wins > 0)) Save.data.nb3 = 1;
    this.nb = !Save.data.nb3; this.nbAt = -1;
    this.time = 0; this.spawnT = 0.5; this.nextBoss = CFG.boss.first;
    this.kills = 0; this.score = 0; this.runCoins = 0; this.pendingLevels = 0; this.pendingEvo = 0; this.bossKills = 0;
    this.scoreParts = { kills: 0, levels: 0, bosses: 0, time: 0 };
    this.rerollsLeft = Nakal.run >= 7 ? 0 : CFG.ads.rerollPerRun;
    this.skipsFree = CFG.ads.skipFree;
    this.reviveLeft = CFG.ads.revivePerRun;
    this.doubled = false;
    this.adLevelCounter = 0;
    this.bossIndex = 0;
    Finale.start();
    this.enemies.length = 0; this.bullets.length = 0; this.ebullets.length = 0;
    this.gems.length = 0; this.heals.length = 0; this.turrets.length = 0; this.clouds.length = 0;
    this.drops.length = 0; this.mines.length = 0; this.waves.length = 0;
    this.rails.length = 0; this.railK = 1; this.bomblets.length = 0;
    Trophy.reset();
    Spells.reset();
    Bosses.clear();
    Bosses.start();
    Enemies.clear();
    World.reset();
    FX.reset();
    Skills.look(World.sea);
    Evo.look(World.sea);

    this.player = Player.create(d.char, d.gun, d.skin);
    this.player.x = 0; this.player.y = 0;
    this.cam.x = 0; this.cam.y = 0;
    Enemies.opening();
    this.stageN = 0;
    Enemies.newStage();
    View3D.prewarm();

    this.over = false;
    this.paused = false;
    this.hold = false;
    this.running = true;
    this.settled = false;
    this.committed = false;
    this.payout = 0;
    this.res = null;
    Snd.musicStop();
    PF.banner(false);
    PF.gameplayStart();
    LB.runStart();
    Refight.apply();
  },

  pause: function (v) {
    if (this.fit) return;
    this.paused = v;
    if (v) PF.gameplayStop(); else PF.gameplayStart();
  },

  onDeath: function () {
    if (this.over || this.fit) return;
    this.over = true;
    this.paused = true;
    PF.gameplayStop();
    Snd.play('over');
    FX.shake(18);
    FX.burst(this.player.x, this.player.y, 30, '#e2503a', 260, 0.8, 4);
    UI.showGameOver();
  },

  revive: function () {
    this.player.alive = true;
    this.player.hp = this.player.st.maxHp;
    this.player.sh = Player.shCap(this.player);
    this.player.inv = 3;
    this.player.fireT = 0;
    this.over = false;
    var blast = 420;
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (U.dist2(this.player.x, this.player.y, e.x, e.y) < blast * blast && !e.boss) Enemies.kill(e);
    }
    FX.ring(this.player.x, this.player.y, 20, blast, '#ffd27d', 0.7, 6);
    FX.shake(12);
    Snd.play('boom');
    this.pause(false);
  },

  easeK: function () {
    var E = CFG.scale.easy, nb = 0, A = E.all;
    if (this.nb) nb = this.nbAt < 0 ? 1 : U.clamp(1 - (this.time - this.nbAt) / E.fade, 0, 1);
    return A[Math.min(Maps.idx(), A.length - 1)] - E.newbie * nb;
  },
  bossThree: function () {
    if (this.nb && this.nbAt < 0) this.nbAt = this.time;
    if (!Save.data.nb3) { Save.data.nb3 = 1; Save.flush(false); }
  },
  finalScore: function () {
    return Math.floor((this.score + this.time * CFG.score.perSec + Perk.kladPts(this.player)) * Nakal.scoreK() * Maps.k('score'));
  },

  settle: function () {
    if (this.fit) return null;
    if (this.settled) return this.res;
    this.settled = true;
    var bonus = Math.floor(this.time * CFG.coins.timeBonus + this.player.level * CFG.coins.lvlBonus);
    bonus = Math.floor(bonus * Save.mult().loot * this.player.char.loot);
    this.payout = this.runCoins + bonus;
    if (this.won) this.payout = Math.floor(this.payout * CFG.finale.winLoot);
    if (this.doubled) this.payout *= CFG.ads.lootX;
    if (this.player.klad) this.payout = Math.floor(this.payout * (1 + CFG.r2.klad.loot * this.player.klad));
    if (this.refight) this.payout = 0;
    this.scoreParts.time = Math.floor(this.time * CFG.score.perSec); this.scoreParts.klad = Math.floor(Perk.kladPts(this.player));
    this.res = {
      score: this.finalScore(), time: this.time,
      level: this.player.level, kills: this.kills,
      won: !!this.won, bosses: this.bossKills, nakal: Nakal.tier(), map: Maps.cur()
    };
    return this.res;
  },

  unsettle: function () { this.settled = false; this.pendDrop(); },

  pendSave: function () {
    if (this.fit || this.refight || this.committed || !this.settled || !this.res) return;
    var r = this.res, p = this.player;
    Save.data.runPend = {
      f: { score: r.score, time: r.time, level: r.level, kills: r.kills, map: r.map, car: p.char.id, kit: Content.kitOf(p) },
      c: this.payout | 0,
      r: { score: r.score, time: r.time, level: r.level, kills: r.kills, won: r.won, bosses: r.bosses, nakal: r.nakal, map: r.map },
      lb: LB.body(r) || null
    };
    Save.flush(true);
  },
  pendDrop: function () {
    if (!Save.data || !Save.data.runPend) return;
    Save.data.runPend = null;
    Save.flush(true);
  },
  pendApply: function () {
    var P = Save.data && Save.data.runPend;
    if (!P) return;
    Save.data.runPend = null;
    try {
      if (P.f) Save.finishRun(P.f);
      if (P.c > 0) Save.addCoins(P.c);
      if (P.r) Metrics.run(P.r);
      if (P.lb && !PF.noSave) LB._pend(P.lb);
      if (P.r && P.r.score > 0) { PF.lbSubmit(P.r.score); PF.reportScore(P.r.score); }
    } catch (e) {}
    Save.flush(true);
  },

  commit: function () {
    if (this.fit || this.committed || !this.settled) return;
    this.committed = true;
    if (this.refight) return;
    Save.data.runPend = null;
    this.res.coins = this.payout;
    this.res.best = Save.finishRun({
      score: this.res.score, time: this.res.time,
      level: this.res.level, kills: this.res.kills, map: this.res.map,
      car: this.player.char.id, kit: Content.kitOf(this.player)
    });
    Save.addCoins(this.payout);
    PF.lbSubmit(this.res.score);
    PF.reportScore(this.res.score);
    Metrics.run(this.res);
    LB.submit(this.res);
  },

  quit: function () {
    this.running = false; if ((this.zf || 1) !== 1) Forest.hyZoom(1); Forest.alClean();
    this.paused = false;
    Snd.musicStop();
    PF.gameplayStop();
    PF.banner(true);
  },

  focusBoss: function (rg) {
    var A = CFG.boss.aim, p = this.player;
    if (!A || this.time % A.cyc >= A.cyc * A.share) return null;
    var b = this.activeBoss();
    if (!b || b.state !== 'fight' || b.zz || b.inv || b.krSub || b.air) return null;
    return U.dist2(p.x, p.y, b.x, b.y) < rg * rg ? b : null;
  },

  activeBoss: function () {
    var best = null, bd = 1e9;
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (!e.boss || e.dead || (e.state !== 'fight' && e.state !== 'rise')) continue;
      var d = U.dist2(this.player.x, this.player.y, e.x, e.y);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  },

  nearestEnemy: function (x, y, range, skip) {
    var best = null, bd = range * range;
    var list = this.enemies;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.dead || e.zz || e.inv || (e.air && !Forest.aa)) continue;
      if (skip && skip.indexOf(e) >= 0) continue;
      var d = U.dist2(x, y, e.x, e.y);
      if (e.calm && d > Enemies.K.sea.frigate.aimR * Enemies.K.sea.frigate.aimR) continue;
      if (e.pylon) d *= 0.36;
      else if (e.openT > 0 && e.openK > 1) d *= 0.25;
      else if (e.def.medic) d *= 0.49;
      else if (e.def.hshell) d *= Bosses.K.hermit.aimK;
      else if (e.krSub) d *= Bosses.K.kraken.aimK;
      else if (e.def.kt && e.kr && !e.kr.krSub) d *= Bosses.K.kraken.tAim;
      if (d < bd && e.lk && e.lk.st === 2 && e.type === 'shellback' && Enemies.ropeBlock(x, y, e.x, e.y)) continue;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  },

  gemCap: 140,
  spawnGem: function (x, y, value) {
    if (this.gems.length >= this.gemCap) {
      var g = this.gems[(Math.random() * this.gems.length) | 0];
      g.v += value;
      g.r = Math.min(13, g.r + 0.25);
      return;
    }
    this.gems.push({ x: x, y: y, vx: U.rand(-40, 40), vy: U.rand(-40, 40), v: value, r: 5 + Math.min(4, value), age: 0 });
  },

  spawnCloud: function (x, y, r, dmg, life, evo, gen) {
    this.clouds.push({ x: x, y: y, r: r, dmg: dmg, life: life || 7, tick: 0, evo: !!evo, gen: gen || 0 });
  },

  updateClouds: function (dt) {
    for (var i = this.clouds.length - 1; i >= 0; i--) {
      var c = this.clouds[i];
      c.life -= dt;
      if (c.life <= 0) { this.clouds.splice(i, 1); continue; }
      c.tick -= dt;
      if (c.tick > 0) continue;
      c.tick = 0.5;
      var near = [];
      this.grid.query(c.x, c.y, c.r, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j];
        if (e.dead || e.zz) continue;
        if (U.dist2(c.x, c.y, e.x, e.y) < c.r * c.r) {
          e.slowT = 0.6;
          Enemies.damage(e, c.dmg, false, c.x, c.y, 0);
        }
      }
    }
  },

  healMax: 6, healP: 0.07,
  spawnHeal: function (x, y) {
    if (this.heals.length >= this.healMax) this.heals.shift();
    this.heals.push({ x: x, y: y, r: 9, life: 20 });
  },

  shooter: null,
  spawnEnemyBullet: function (x, y, ang, speed, dmg, color, opts) {
    opts = opts || {};
    var sh = this.shooter, bd = sh && sh.boss ? sh.bd : null;
    this.ebullets.push({
      x: x, y: y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      r: opts.r || 6, dmg: dmg, life: opts.life || 4.5, c: bd ? bd.trim : (color || CFG.col.spit),
      pw: !!opts.pw,
      cur: opts.cur || null,
      spear: !!opts.spear,
      ang: ang,
      bc: bd ? bd.trim : null, bk: bd ? (bd.id === 'phantom' ? 1 : bd.id === 'queen' ? 2 : 0) : 0
    });
  },

  update: function (dt) {
    var fit = this.fit;
    this.time += dt;
    Input.update();
    if (fit) Fit.step(dt);
    else UI.tickCtrlHint(dt);
    World.refresh(this.player.x, this.player.y, this.viewRadius() + 400);
    if (World.camps.length && !fit && !World.shut && !Bosses.krE) World.campTick();
    Player.update(this.player, dt);
    if (!fit) Enemies.director(dt);
    Enemies.update(dt);
    Bosses.update(dt);
    if (World.sea) World.mineTick();
    Player.updateBullets(dt);
    Player.updateTurrets(dt);
    Player.updateEvo(dt);
    Spells.update(this.player, dt);
    Forest.rem = 1; Trophy.update(this.player, dt); Forest.rem = 0;
    this.updateEnemyBullets(dt);
    this.updateClouds(dt);
    this.updateDrops(dt);
    this.updateMines(dt);
    this.updateWaves(dt);
    this.updatePickups(dt);
    FX.update(dt);
    Snd.duck();
    Save.tick();

    var cx = fit ? fit.cx : this.player.x + Forest.camX, cy = fit ? fit.cy : this.player.y + Forest.camY;
    this.cam.x = U.lerp(this.cam.x, cx, U.clamp(CFG.view.camLerp * dt, 0, 1));
    this.cam.y = U.lerp(this.cam.y, cy, U.clamp(CFG.view.camLerp * dt, 0, 1));
    if (fit) return;

    if (this.pendingWin && !this.over) {
      this.pendingWin = false;
      UI.showWin();
    } else if (this.pendingEvo > 0 && !this.over) {
      this.pendingEvo--;
      UI.showEvo();
    } else if (this.pendingLevels > 0 && !this.over && Perk.ready(this.player)) {
      this.pendingLevels--;
      UI.showLevelUp();
    }
  },

  updateEnemyBullets: function (dt) {
    var p = this.player;
    for (var i = this.ebullets.length - 1; i >= 0; i--) {
      var b = this.ebullets[i];
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.life <= 0) { this.ebullets.splice(i, 1); continue; }
      if (!b.pw && World.blocked(b.x, b.y)) { FX.spray(b.x, b.y, 0, 2, b.c, 90); this.ebullets.splice(i, 1); continue; }
      var rr = b.r + p.r;
      if (U.dist2(b.x, b.y, p.x, p.y) < rr * rr) {
        if (b.cur) Enemies.curseHit(p, b.cur);
        p.hurt(b.dmg);
        FX.burst(b.x, b.y, 5, b.c, 140, 0.3, 3);
        this.ebullets.splice(i, 1);
      }
    }
  },

  updatePickups: function (dt) {
    var p = this.player, i, g, d;
    for (i = this.gems.length - 1; i >= 0; i--) {
      g = this.gems[i];
      d = U.dist(g.x, g.y, p.x, p.y);
      if (d < p.st.pickup) {
        var pull = 340 * (1 - d / p.st.pickup) + 120;
        var a = U.angleTo(g.x, g.y, p.x, p.y);
        g.x += Math.cos(a) * pull * dt;
        g.y += Math.sin(a) * pull * dt;
      } else {
        if (this.turrets.length && Spells.N.drone.pick > 0) {
          var dp = Spells.dronePull(g, dt);
          if (dp === 2) {
            Player.addXp(p, g.v);
            FX.burst(g.x, g.y, 4, CFG.col.tech, 90, 0.25, 2);
            this.gems.splice(i, 1);
            Snd.play('pick');
            continue;
          }
          if (dp === 1) continue;
        }
        g.x += g.vx * dt; g.y += g.vy * dt;
        g.vx *= 1 - 3 * dt; g.vy *= 1 - 3 * dt;
        g.age += dt;
        if (g.age > 2.5 || this.gems.length > 25) {
          var pull = Math.min(300, 70 + g.age * 26);
          var a2 = U.angleTo(g.x, g.y, p.x, p.y);
          g.x += Math.cos(a2) * pull * dt;
          g.y += Math.sin(a2) * pull * dt;
        }
      }
      if (d < p.r + 6) {
        Player.addXp(p, g.v);
        this.gems.splice(i, 1);
        Snd.play('pick');
      }
    }
    for (i = this.heals.length - 1; i >= 0; i--) {
      var h = this.heals[i];
      h.life -= dt;
      if (h.life <= 0) { this.heals.splice(i, 1); continue; }
      if (p.hp >= p.st.maxHp && !p.evo.siphon) continue;
      if (p.st.scoop > 0) this.healPull(h, p, dt, p.r + h.r + 6 + p.st.scoop);
      var hd = this.turrets.length && Spells.N.drone.pickHeal > 0 ? Spells.droneNear(h.x, h.y, Spells.N.drone.pickHeal + h.r) : null;
      if (hd) FX.burst(hd.x, hd.y, 6, CFG.col.heal, 120, 0.35, 3);
      if (hd || U.dist2(h.x, h.y, p.x, p.y) < (p.r + h.r + 6) * (p.r + h.r + 6)) {
        p.heal(p.st.maxHp * this.healP);
        FX.text(p.x, p.y - 20, '+' + Math.round(p.st.maxHp * this.healP * p.healK), CFG.col.heal, 15);
        if (Player.pk(p) === 'heal') Player.cleanse(p);
        this.heals.splice(i, 1);
        Snd.play('coin');
      }
    }
  },

  updateDrops: function (dt) {
    var p = this.player;
    if (p.fullT > 0) p.fullT -= dt;
    for (var i = this.drops.length - 1; i >= 0; i--) {
      var d = this.drops[i];
      d.life -= dt;
      d.bob += dt * 3;
      if (d.life <= 0) { this.drops.splice(i, 1); continue; }
      var crateHeal = d.t === 'heal' && d.crate, hk = d.t === 'heal' ? p.st.scoop : 0;
      var rr = p.r + d.r + 8, full = p.hp >= p.st.maxHp && !p.evo.siphon;
      if ((p.st.grab > 0 || crateHeal) && !(d.t === 'heal' && full)) this.pull(d, p, dt, crateHeal ? 230 : 0, hk);
      else if (hk > 0 && !full) this.healPull(d, p, dt, rr + hk);
      if (U.dist2(d.x, d.y, p.x, p.y) > rr * rr) continue;
      if (d.t === 'heal' && full) {
        if (!(p.fullT > 0)) { p.fullT = 5; FX.text(p.x, p.y - 30, I18N.t('hpFull'), CFG.col.heal, 15); }
        continue;
      }
      this.applyDrop(d);
      this.drops.splice(i, 1);
    }
  },

  pull: function (o, p, dt, min, add) {
    this.healPull(o, p, dt, Math.max(p.st.grab > 0 ? 70 + 80 * p.st.grab : 0, p.st.pickup, min || 0) + (add || 0));
  },
  healPull: function (o, p, dt, R) {
    var d = U.dist(o.x, o.y, p.x, p.y);
    if (d >= R || d < 1) return;
    var sp = 420 * (1 - d / R) + 260, a = U.angleTo(o.x, o.y, p.x, p.y);
    o.x += Math.cos(a) * sp * dt;
    o.y += Math.sin(a) * sp * dt;
  },

  applyDrop: function (d) {
    var p = this.player;
    if (d.t === 'scrap') {
      var n = Math.round(30 * Save.mult().loot * p.char.loot);
      this.runCoins += n;
      FX.text(p.x, p.y - 26, '+' + n, CFG.col.ally, 15);
      Snd.play('coin');
    } else if (d.t === 'heal') {
      p.heal(p.st.maxHp * 0.25);
      FX.text(p.x, p.y - 26, '+' + Math.round(p.st.maxHp * 0.25 * p.healK), CFG.col.heal, 15);
      Snd.play('coin');
    } else {
      var B = p.bf;
      if (d.t === 'shield') { p.buffs.shield = Math.max(p.buffs.shield, B.hits); p.buffs.shieldT = CFG.player.shieldT; }
      else p.buffs[d.t] = Math.min(28 * B.t, Math.max(0, p.buffs[d.t]) + 14 * B.t);
      FX.ring(p.x, p.y, 10, 70, CFG.col.buff[d.t], 0.35, 3);
      FX.text(p.x, p.y - 26, I18N.t('buff_' + d.t), CFG.col.buff[d.t], 15);
      Snd.play('level');
    }
  },

  drawDrops: function (ctx) {
    var B = CFG.col.buff, colors = { scrap: '#ffd27d', heal: '#7ee08a', rage: B.rage, haste: B.haste, shield: B.shield };
    for (var i = 0; i < this.drops.length; i++) {
      var d = this.drops[i];
      var c = colors[d.t] || '#ffd27d';
      var yy = d.y + Math.sin(d.bob) * 3;
      if (d.life < 5 && Math.floor(d.life * 6) % 2 === 0) continue;
      GlowCache.draw(ctx, 'rgba(255,255,255,.18)', d.x, yy, d.r * 2.2, 1);
      ctx.fillStyle = c;
      ctx.save();
      ctx.translate(d.x, yy);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-d.r * 0.6, -d.r * 0.6, d.r * 1.2, d.r * 1.2);
      ctx.restore();
    }
  },

  spawnMine: function (x, y, dmg, delay) {
    if (this.mines.length >= 14) this.mines.shift();
    this.mines.push({ x: x, y: y, t: delay || 2.4, dmg: dmg, r: 110, age: 0 });
  },

  updateMines: function (dt) {
    var p = this.player, M = this.mines, B = this.bullets, ch = Bosses.K.sapper.chain;
    for (var i = M.length - 1; i >= 0; i--) {
      var m = M[i];
      m.t -= dt;
      m.age += dt;
      if (m.t > 0 && m.age > 0.4) {
        for (var b = 0; b < B.length; b++) {
          var dx = B[b].x - m.x, dy = B[b].y - m.y;
          if (dx * dx + dy * dy < 400) { m.t = 0; B[b].dead = true; break; }
        }
      }
      if (m.t > 0) continue;
      FX.ring(m.x, m.y, 10, m.r, CFG.col.enemyShot, 0.35, 4);
      FX.blast(m.x, m.y, m.r * 0.8, '#ff4d6d');
      FX.burst(m.x, m.y, 12, CFG.col.enemyShot, 220, 0.45, 3);
      Snd.play('mine');
      if (U.dist2(m.x, m.y, p.x, p.y) < m.r * m.r) p.hurt(m.dmg);
      M.splice(i, 1);
      for (var j = 0; j < M.length; j++) {
        if (M[j].t > ch && U.dist2(M[j].x, M[j].y, m.x, m.y) < m.r * m.r) M[j].t = ch;
      }
      Bosses.mineBlast(m);
      i = Math.min(i, M.length);
    }
  },

  spawnWave: function (x, y, max, speed, dmg) {
    this.waves.push({ x: x, y: y, r: 20, max: max, sp: speed, dmg: dmg, hit: false });
  },

  updateWaves: function (dt) {
    var p = this.player;
    for (var i = this.waves.length - 1; i >= 0; i--) {
      var w = this.waves[i];
      var prev = w.r;
      w.r += w.sp * dt;
      if (!w.hit) {
        var d = U.dist(w.x, w.y, p.x, p.y);
        if (d > prev - 22 && d < w.r + 22) { p.hurt(w.dmg); w.hit = true; }
      }
      if (w.r >= w.max) this.waves.splice(i, 1);
    }
  },

  drawMines: function (ctx) {
    var i;
    for (i = 0; i < this.mines.length; i++) {
      var m = this.mines[i];
      var blink = m.t < 0.8 ? (Math.floor(m.t * 12) % 2 === 0) : (Math.floor(m.t * 4) % 2 === 0);
      GlowCache.draw(ctx, CFG.col.enemyShotGlow, m.x, m.y, 22, blink ? 1 : 0.4);
      ctx.fillStyle = blink ? '#ffffff' : CFG.col.enemyShot;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = CFG.col.enemyShot;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (i = 0; i < this.waves.length; i++) {
      var w = this.waves[i];
      ctx.strokeStyle = CFG.col.shock;
      ctx.globalAlpha = Math.min(1, (1 - w.r / w.max) * 3);
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  },

  render: function () {
    var ctx = this.ctx;
    if (View3D.on) {
      var ph = this.perfHud;
      if (ph) {
        var p3 = performance.now();
        View3D.render(ph.off.g3);
        ph.r3 += performance.now() - p3;
        if (!ph.off.g3 && ph.n % 4 === 0) this.perfGpu(ph);
      } else View3D.render();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      if (ph && ph.off.lay) return;
      if (Finale.storm > 0.02) this.drawRain(ctx);
      View3D.drawOverlay(ctx);
      this.drawVignette(ctx);
      if (!this.fit) { this.drawMinimap(ctx); this.drawBossMarker(ctx); }
      Input.draw(ctx);
      return;
    }
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = Maps.theme() === 'sea' ? '#06203a' : (World.forest ? Forest.tone2('floor2') : '#0a1216');
    ctx.fillRect(0, 0, this.w, this.h);

    ctx.save();
    ctx.translate(this.w / 2 + FX.shakeX, this.h / 2 + FX.shakeY);
    ctx.scale(this.scale, this.scale);
    ctx.translate(-this.cam.x, -this.cam.y);

    this.drawFloor(ctx);
    World.draw(ctx);
    var sk = World.sea ? Finale.storm * (1 - Finale.deep) : 0;
    if (sk > 0.02) {
      var hw = this.w / 2 / this.scale + 40, hh = this.h / 2 / this.scale + 40;
      ctx.fillStyle = 'rgba(4,12,28,' + (Math.round(sk * 40) / 100) + ')';
      ctx.fillRect(this.cam.x - hw, this.cam.y - hh, hw * 2, hh * 2);
    }
    if (Finale.sw.length || Finale.bolt) Finale.stormDraw(ctx);
    if (Bosses.oils.length) Bosses.oilDraw(ctx, Bosses.oils);
    if (Spells.fires.length) Bosses.oilDraw(ctx, Spells.fires);
    if (Bosses.zaps.length || Bosses.mats.length) Bosses.stormFloor(ctx);
    this.drawClouds(ctx);
    this.drawDrops(ctx);
    this.drawPickups(ctx);
    Player.drawTurrets(ctx);
    Enemies.draw(ctx);
    Player.draw(ctx, this.player);
    if (!this.fit) this.drawPlayerHp(ctx);
    Player.drawBullets(ctx);
    this.drawEnemyBullets(ctx);
    this.drawMines(ctx);
    Bosses.drawMarks(ctx);
    Trophy.draw(ctx);
    Spells.draw(ctx);
    FX.draw(ctx);
    FX.drawText(ctx);

    ctx.restore();

    if (World.sea && Finale.storm > 0.02) this.drawRain(ctx);
    this.drawVignette(ctx);
    if (!this.fit) { this.drawMinimap(ctx); this.drawBossMarker(ctx); }
    Input.draw(ctx);
  },

  rain: null,
  drawRain: function (ctx) {
    var F = Finale, s = Game.running && World.sea ? F.storm : 0;
    if (s < 0.02 || this.w < 2 || this.h < 2) return;
    var R = this.rain, i, j;
    if (!R) {
      R = this.rain = { x: [], p: [], v: [], q: [] };
      for (i = 0; i < 400; i++) {
        var fr = function (k) { var v = Math.sin((i * 7 + k) * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
        R.x.push(fr(1)); R.p.push(fr(2)); R.v.push(0.8 + 0.4 * fr(3)); R.q.push(fr(4));
      }
    }
    var w = this.w, h = this.h, t = performance.now() / 1000, low = Save.data.set.low;
    var area = U.clamp(w * h / 640000, 0.45, 1.5), sc = View3D.on ? View3D.ppu || this.scale : this.scale;
    var cx = this.cam.x * sc, cy = this.cam.y * sc * (View3D.on ? 0.75 : 1);
    var slant = 0.28, pad = h * slant + 20, Wp = w + pad + 20;
    var n = Math.round(s * (low ? 80 : 170) * area);
    ctx.save();
    ctx.lineCap = 'round';
    for (var L = 0; L < 2; L++) {
      var len = (L ? 0.04 : 0.022) * h, sp = (L ? 1.7 : 1.15) * h, par = L ? 1 : 0.8, H = h + len;
      var a0 = L ? n * 0.4 : n * 0.6, off = L ? 200 : 0;
      ctx.beginPath();
      for (i = 0; i < a0; i++) {
        var k = i + off, y = ((R.p[k] * H + t * sp * R.v[k] - cy * par) % H + H) % H - len;
        var x = ((R.x[k] * Wp - cx * par + slant * y) % Wp + Wp) % Wp - pad;
        ctx.moveTo(x, y); ctx.lineTo(x + slant * len, y + len);
      }
      ctx.strokeStyle = L ? 'rgba(200,218,240,' + (0.2 + 0.25 * s).toFixed(2) + ')' : 'rgba(170,190,215,' + (0.12 + 0.16 * s).toFixed(2) + ')';
      ctx.lineWidth = L ? 1.6 : 1;
      ctx.stroke();
    }
    var m = Math.round(s * (low ? 14 : 34) * area), sy = View3D.on ? 0.5 : 1;
    for (j = 0; j < 3; j++) {
      ctx.beginPath();
      for (i = 0; i < m; i++) {
        var cyc = t * (1.4 + R.v[i] * 0.6) + R.q[i], ci = Math.floor(cyc), g = cyc - ci;
        if (Math.floor(g * 3) !== j) continue;
        var hx = Math.sin((i * 13 + ci * 7.7) * 91.3) * 43758.5453, hy = Math.sin((i * 17 + ci * 3.1) * 57.9) * 24634.6345;
        var px = ((hx - Math.floor(hx)) * Wp - cx) % Wp, py = ((hy - Math.floor(hy)) * h - cy) % h;
        if (px < 0) px += Wp; if (py < 0) py += h;
        var rr = 2 + 8 * g;
        ctx.moveTo(px + rr, py);
        ctx.ellipse(px, py, rr, rr * sy, 0, 0, Math.PI * 2);
      }
      ctx.strokeStyle = 'rgba(205,225,245,' + ((0.42 - j * 0.13) * s).toFixed(2) + ')';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    if (F.flash > 0.02) { ctx.fillStyle = 'rgba(214,226,255,' + (0.24 * F.flash).toFixed(2) + ')'; ctx.fillRect(0, 0, w, h); }
    ctx.restore();
  },

  idleFlat: function () {
    if (this.w < 2 || this.h < 2) return;
    var now = performance.now() / 1000;
    if (now - (this.idleLast || 0) < 1 / 31) return;
    this.idleLast = now;
    var ctx = this.ctx, cam = this.cam || (this.cam = { x: 0, y: 0 });
    var ox = cam.x, oy = cam.y;
    cam.x = 900 + now * 16; cam.y = -300 - now * 6;
    World.refresh(cam.x, cam.y, this.viewRadius() + 400);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#0a1216';
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.save();
    ctx.translate(this.w / 2, this.h / 2);
    ctx.scale(this.scale, this.scale);
    ctx.translate(-cam.x, -cam.y);
    this.drawFloor(ctx);
    World.draw(ctx);
    ctx.restore();
    cam.x = ox; cam.y = oy;
    this.drawVignette(ctx);
  },

  mapRange: 2400,
  drawMinimap: function (ctx) {
    var box = this.mmBox();
    var size = box.s, x0 = box.x, y0 = box.y;
    var k = size / (this.mapRange * 2);
    var p = this.player;

    var iron = View3D.on;
    ctx.save();
    ctx.globalAlpha = iron ? 0.8 : 0.72;
    ctx.fillStyle = iron ? '#1c150f' : '#081418';
    ctx.strokeStyle = iron ? '#7a6a58' : '#1d4550';
    ctx.lineWidth = iron ? 2 : 1;
    ctx.fillRect(x0, y0, size, size);
    ctx.strokeRect(x0, y0, size, size);

    ctx.beginPath();
    ctx.rect(x0, y0, size, size);
    ctx.clip();

    var cx = x0 + size / 2, cy = y0 + size / 2;
    var i, o, mx, my;

    if (World.isles.length) {
      ctx.fillStyle = '#c9b480';
      for (i = 0; i < World.isles.length; i++) {
        o = World.isles[i];
        ctx.beginPath();
        ctx.arc(cx + (o.x - p.x) * k, cy + (o.y - p.y) * k, Math.max(2, o.r * k), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = iron ? '#a08566' : '#4e8496';
    for (i = 0; i < World.near.length; i++) {
      o = World.near[i];
      ctx.fillRect(cx + (o.x - p.x) * k, cy + (o.y - p.y) * k,
        Math.max(2, o.w * k), Math.max(2, o.h * k));
    }

    for (i = 0; i < World.crates.length; i++) {
      o = World.crates[i];
      ctx.fillStyle = o.ex ? '#ff5a3c' : (o.loot === 'heal' ? CFG.col.heal : CFG.col.ally);
      if (o.chest) { ctx.fillRect(cx + (o.x - p.x) * k - 3, cy + (o.y - p.y) * k - 3, 6, 6); continue; }
      ctx.fillRect(cx + (o.x - p.x) * k - 1.5, cy + (o.y - p.y) * k - 1.5, 3, 3);
    }

    if (World.forest) Forest.beeMap(ctx, cx, cy, k); for (i = 0; i < World.camps.length; i++) {
      o = World.camps[i];
      if (o.st >= 3) continue;
      mx = cx + (o.x - p.x) * k;
      my = cy + (o.y - p.y) * k;
      ctx.strokeStyle = World.campCard(o) ? '#ffd27d' : '#ff5a3c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(mx - 3, my - 3); ctx.lineTo(mx + 3, my + 3);
      ctx.moveTo(mx + 3, my - 3); ctx.lineTo(mx - 3, my + 3);
      ctx.stroke();
    }

    for (i = 0; i < World.arenas.length; i++) {
      o = World.arenas[i];
      if (o.st === 2 || !o.boss) continue;
      mx = cx + (o.x - p.x) * k;
      my = cy + (o.y - p.y) * k;
      if (o.open) {
        var fl = Bosses.K.kraken.flow;
        ctx.strokeStyle = 'rgba(143,232,255,.26)';
        ctx.lineWidth = (fl[1] - fl[0]) * k;
        ctx.beginPath(); ctx.arc(mx, my, (fl[0] + fl[1]) / 2 * k, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(143,232,255,.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(mx, my, fl[1] * k, 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      ctx.strokeStyle = o.boss.bd.trim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (o.st === 0) ctx.arc(mx, my, Math.max(5, o.ring * k), o.gateA + 0.35, o.gateA + Math.PI * 2 - 0.35);
      else ctx.arc(mx, my, Math.max(5, o.ring * k), 0, Math.PI * 2);
      ctx.stroke();
    }

    for (i = 0; i < this.enemies.length; i++) {
      o = this.enemies[i];
      if (o.dead) continue;
      mx = cx + (o.x - p.x) * k;
      my = cy + (o.y - p.y) * k;
      if (mx < x0 || mx > x0 + size || my < y0 || my > y0 + size) continue;
      if (o.boss) {
        ctx.fillStyle = o.bd ? o.bd.trim : '#f0a24a';
        if (o.bd && !o.arena && (o.state === 'sleep' || o.state === 'return')) {
          var ga = ctx.globalAlpha;
          ctx.globalAlpha = 0.6 + 0.35 * Math.sin(this.time * 4 + o.phase);
          ctx.strokeStyle = ctx.fillStyle;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx + (o.anchorX - p.x) * k, cy + (o.anchorY - p.y) * k, Math.max(5, CFG.boss.lair.r * k), 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = ga;
        }
        ctx.fillRect(mx - 3, my - 3, 6, 6);
      } else if (o.def.ship || o.def.mb) {
        ctx.save();
        ctx.translate(mx, my); ctx.rotate(o.ang);
        ctx.fillStyle = o.calm ? '#e8e0c8' : '#ff5a3c';
        ctx.beginPath();
        ctx.moveTo(6, 0); ctx.lineTo(2, -2.5); ctx.lineTo(-5, -2.5); ctx.lineTo(-5, 2.5); ctx.lineTo(2, 2.5);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (o.elite || o.wave) {
        ctx.fillStyle = '#e45cff';
        var s = o.elite ? 4 : 3;
        ctx.fillRect(mx - s / 2, my - s / 2, s, s);
      } else {
        ctx.fillStyle = '#c9563a';
        ctx.fillRect(mx - 1, my - 1, 2, 2);
      }
    }

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(p.ang) * 8, cy + Math.sin(p.ang) * 8);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.globalAlpha = 1;
  },

  drawPlayerHp: function (ctx) {
    var p = this.player;
    if (!p || !p.alive) return;
    var w = 44, k = U.clamp(p.hp / p.st.maxHp, 0, 1);
    var x = p.x - w / 2, y = p.y - p.r - 16;
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(x - 1, y - 1, w + 2, 6);
    ctx.fillStyle = k > 0.3 ? '#e2503a' : (Math.floor(this.time * 6) % 2 ? '#ff9a7a' : '#e2503a');
    ctx.fillRect(x, y, w * k, 4);
    ctx.fillStyle = 'rgba(0,0,0,.4)';
    for (var t = 1; t < 5; t++) ctx.fillRect(x + w * t / 5, y, 1, 4);
    var shc = Player.shCap(p);
    if (shc > 0) {
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.fillRect(x - 1, y + 5, w + 2, 4);
      ctx.fillStyle = CFG.col.shield;
      ctx.fillRect(x, y + 6, w * U.clamp(p.sh / shc, 0, 1), 2);
    }
    if (p.shHit > 0) {
      ctx.globalAlpha = p.shHit / 0.35;
      ctx.strokeStyle = CFG.col.shield; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 10, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    this.overBars(ctx, p, x, y - 1, w, false);
    this.buffIcons(ctx, p, x, y + 2, 10);
  },

  _bfIds: ['rage', 'haste', 'shield'],
  buffIcons: function (ctx, p, x, cy, s) {
    var B = p.buffs, ids = this._bfIds, M = p.bfM || (p.bfM = {}), n = 0;
    ctx.save();
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i], t = B[id];
      if (!(t > 0)) { M[id] = 0; continue; }
      var path = Icons.buffPath(id), col = CFG.col.buff[id];
      var bx = x - (n + 1) * (s + 6), by = cy - s / 2;
      n++;
      ctx.fillStyle = 'rgba(20,14,9,.8)';
      ctx.fillRect(bx - 2, by - 2, s + 4, s + 4);
      var timed = id !== 'shield';
      if (timed && t < 3 && Math.sin(this.time * 14) < 0) ctx.globalAlpha = 0.45;
      if (path) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.scale(s / 24, s / 24);
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.lineJoin = ctx.lineCap = 'round';
        ctx.stroke(path);
        ctx.restore();
      } else {
        ctx.fillStyle = col;
        ctx.fillRect(bx + s * 0.25, by + s * 0.25, s * 0.5, s * 0.5);
      }
      ctx.globalAlpha = 1;
      if (timed) {
        if (!(M[id] >= t)) M[id] = t;
        ctx.fillStyle = col;
        ctx.fillRect(bx - 1, by + s + 1, (s + 2) * U.clamp(t / M[id], 0, 1), Math.max(1, s * 0.12));
      } else {
        ctx.font = '900 ' + Math.round(s * 0.75) + 'px Verdana, sans-serif';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(0,0,0,.85)';
        ctx.strokeText(String(t), bx + s + 3, by + s + 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(String(t), bx + s + 3, by + s + 2);
      }
    }
    ctx.restore();
  },

  _obIds: ['mute', 'frz', 'slow', 'net', 'zap', 'hook', 'harp', 'fire', 'oil', 'jam', 'acid'],
  overBars: function (ctx, p, x, y, w, label) {
    var dmax = Spells.dashMax(p), cd = Spells.dashCd(p) || 1, i;
    var dn = (p.dashCdT <= 0 ? 1 : 0) + (dmax > 1 ? p.dashQ : 0);
    var prog = dn >= dmax ? 0 : U.clamp(1 - (p.dashCdT > 0 ? p.dashCdT : p.dashQT) / cd, 0, 1);
    var mute = p.muteT > 0, gap = dmax > 1 ? 2 : 0, sw = Math.floor((w - gap * (dmax - 1)) / dmax), x0 = Math.round(x);
    ctx.fillStyle = 'rgba(20,14,9,.8)';
    ctx.fillRect(x - 2, y - 4, w + 4, 4);
    for (i = 0; i < dmax; i++) {
      var sx = x0 + i * (sw + gap);
      if (i < dn) { ctx.fillStyle = mute ? '#8a7a9c' : '#6fe3c3'; ctx.fillRect(sx, y - 3, sw, 3); }
      else if (i === dn && prog > 0) { ctx.fillStyle = mute ? 'rgba(138,122,156,.6)' : 'rgba(111,227,195,.5)'; ctx.fillRect(sx, y - 3, sw * prog, 3); }
    }

    var d = Player.debuffs(p), M = p.dbfM || (p.dbfM = {}), ids = this._obIds, row = 0;
    for (i = 0; i < ids.length; i++) {
      var id = ids[i], at = d.indexOf(id);
      if (at < 0) { M[id] = 0; continue; }
      var t = d[at + 1], k = 1;
      if (t > 0) { if (!(M[id] >= t)) M[id] = t; k = t / M[id]; }
      var top = y - 9 - (label ? 10 : 5) * row, col = CFG.col.debuffs[id] || CFG.col.debuff;
      row++;
      ctx.fillStyle = 'rgba(20,14,9,.8)';
      ctx.fillRect(x - 2, top, w + 4, 5);
      if (!(t > 0)) ctx.globalAlpha = 0.55 + 0.45 * Math.sin(this.time * 10);
      ctx.fillStyle = col;
      ctx.fillRect(x, top + 1, w * k, 3);
      ctx.globalAlpha = 1;
      if (label) {
        ctx.font = '700 9px Verdana, sans-serif';
        ctx.textAlign = 'left';
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(0,0,0,.75)';
        var nm = I18N.t('debuff_' + id);
        ctx.strokeText(nm, x + w + 6, top + 5);
        ctx.fillText(nm, x + w + 6, top + 5);
      }
    }
  },

  drawBossMarker: function (ctx) {
    var list = this.enemies, s = this._bm || (this._bm = {});
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!b.boss || b.dead) continue;
      var ar = b.arena, pl = this.player;
      if (ar && b.state === 'sleep' && U.dist2(pl.x, pl.y, ar.x, ar.y) > ar.ring * ar.ring) {
        var ag = this._ag || (this._ag = { x: 0, y: 0, r: 0, bd: null, state: 'sleep', phase: 0 });
        ag.x = ar.x + Math.cos(ar.gateA) * (ar.ring + 150); ag.y = ar.y + Math.sin(ar.gateA) * (ar.ring + 150);
        ag.r = b.r; ag.bd = b.bd; ag.phase = b.phase;
        this.bossArrow(ctx, ag, s);
      } else this.bossArrow(ctx, b, s);
    }
    var LK = Enemies.locks, ls = this._lm || (this._lm = { x: 0, y: 0, r: 70, bd: { trim: '' }, state: 'lair', phase: 0 });
    for (i = 0; i < LK.length; i++) {
      if (LK[i].st !== 1 && LK[i].hx.length < Enemies.K.lock.big) continue;
      ls.x = LK[i].x; ls.y = LK[i].y; ls.bd.trim = LK[i].st === 1 ? '#7ae0ff' : Enemies.heatHex(LK[i].heat);
      this.bossArrow(ctx, ls, s);
    }
  },

  HUD_SEL: '.hp-wrap, #buffStrip > *, #skillStrip > *, #abilityBar > *, .hud-row > *, #bossBar, #stageBar, #hudRight > *, #dashBtn',
  hudBoxes: function () {
    var now = performance.now(), B = this._hb || (this._hb = []);
    if (now - (this._hbT || -1e9) < 400) return B;
    this._hbT = now;
    B.length = 0;
    var cr = this.canvas.getBoundingClientRect();
    if (!cr.width || !cr.height) return B;
    var kx = this.w / cr.width, ky = this.h / cr.height, L = document.querySelectorAll(this.HUD_SEL);
    for (var i = 0; i < L.length; i++) {
      var q = L[i].getBoundingClientRect();
      if (q.width < 2 || q.height < 2) continue;
      B.push((q.left - cr.left) * kx, (q.top - cr.top) * ky, (q.right - cr.left) * kx, (q.bottom - cr.top) * ky);
    }
    return B;
  },
  arrowClear: function (cx, cy, a, r) {
    var B = this.hudBoxes(), m = 16, ca = Math.cos(a), sa = Math.sin(a);
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < B.length; i += 4) {
        var x0 = B[i] - m, y0 = B[i + 1] - m, x1 = B[i + 2] + m, y1 = B[i + 3] + m;
        var px = cx + ca * r, py = cy + sa * r;
        if (px < x0 || px > x1 || py < y0 || py > y1) continue;
        if (cx > x0 && cx < x1 && cy > y0 && cy < y1) continue;
        var tx = Math.abs(ca) > 1e-6 ? ((ca > 0 ? x0 : x1) - cx) / ca : -1e9;
        var ty = Math.abs(sa) > 1e-6 ? ((sa > 0 ? y0 : y1) - cy) / sa : -1e9;
        r = Math.max(30, Math.max(tx, ty) - 1);
      }
    }
    return r;
  },

  bossArrow: function (ctx, boss, s) {
    var sx, sy;
    if (View3D.on) {
      View3D.toScreen(boss.x, boss.y, boss.r, s);
      sx = s.x; sy = s.y;
    } else {
      sx = (boss.x - this.cam.x) * this.scale + this.w / 2;
      sy = (boss.y - this.cam.y) * this.scale + this.h / 2;
    }
    var pad = 42;
    if (sx > pad && sx < this.w - pad && sy > pad && sy < this.h - pad) {
      var pl = this.player, H = CFG.boss.hint;
      if (boss.boss && boss.state === 'fight' && pl && pl.alive && U.dist2(boss.x, boss.y, pl.x, pl.y) > H * H) {
        var s2 = this._bp || (this._bp = {}), px, py;
        if (View3D.on) { View3D.toScreen(pl.x, pl.y, pl.r, s2); px = s2.x; py = s2.y; }
        else { px = (pl.x - this.cam.x) * this.scale + this.w / 2; py = (pl.y - this.cam.y) * this.scale + this.h / 2; }
        var ha = Math.atan2(sy - py, sx - px), hr = 60 + 3 * Math.sin(this.time * 5);
        ctx.save();
        ctx.translate(px + Math.cos(ha) * hr, py + Math.sin(ha) * hr);
        ctx.rotate(ha);
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#ff3524';
        ctx.strokeStyle = '#fff3e0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-9, -9);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-9, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      return;
    }

    var cx = this.w / 2, cy = this.h / 2;
    var a = Math.atan2(sy - cy, sx - cx);
    var rx = Math.min(cx - pad, Math.abs(Math.cos(a)) > 0.001 ? Math.abs((cx - pad) / Math.cos(a)) : 1e9);
    var ry = Math.min(cy - pad, Math.abs(Math.sin(a)) > 0.001 ? Math.abs((cy - pad) / Math.sin(a)) : 1e9);
    var r = this.arrowClear(cx, cy, a, Math.min(rx, ry));
    var mx = cx + Math.cos(a) * r, my = cy + Math.sin(a) * r;
    var lair = boss.bd && boss.state !== 'fight' && boss.state !== 'rise';

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(a);
    ctx.fillStyle = lair ? boss.bd.trim : '#ff3524';
    ctx.globalAlpha = lair ? 0.6 + 0.35 * Math.sin(this.time * 4 + boss.phase) : 0.95;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-10, -9);
    ctx.lineTo(-10, 9);
    ctx.closePath();
    ctx.fill();
    if (lair) {
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = '#1c150f';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#fff3e0';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  },

  drawFloor: function (ctx) {
    var step = CFG.grid;
    var halfW = this.w / 2 / this.scale, halfH = this.h / 2 / this.scale;
    var x0 = Math.floor((this.cam.x - halfW) / step) * step;
    var x1 = this.cam.x + halfW;
    var y0 = Math.floor((this.cam.y - halfH) / step) * step;
    var y1 = this.cam.y + halfH;

    ctx.strokeStyle = 'rgba(42,88,99,.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = x0; x < x1 + step; x += step) {
      ctx.moveTo(x, y0); ctx.lineTo(x, y1 + step);
    }
    for (var y = y0; y < y1 + step; y += step) {
      ctx.moveTo(x0, y); ctx.lineTo(x1 + step, y);
    }
    ctx.stroke();

    ctx.fillStyle = 'rgba(30,62,72,.55)';
    for (var gx = x0; gx < x1 + step; gx += step) {
      for (var gy = y0; gy < y1 + step; gy += step) {
        var hash = ((gx * 73856093) ^ (gy * 19349663)) >>> 0;
        if ((hash % 11) !== 0) continue;
        var ox = (hash % 61) - 30, oy = ((hash >> 6) % 61) - 30;
        var size = 8 + (hash % 17);
        ctx.fillRect(gx + ox, gy + oy, size, size * 0.7);
      }
    }
  },

  drawClouds: function (ctx) {
    for (var i = 0; i < this.clouds.length; i++) {
      var c = this.clouds[i];
      var a = Math.min(1, c.life / 2) * 0.22;
      GlowCache.draw(ctx, 'rgba(126,224,138,.5)', c.x, c.y, c.r, a);
      ctx.globalAlpha = a + 0.1;
      ctx.strokeStyle = CFG.col.heal;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r * 0.92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  },

  drawPickups: function (ctx) {
    var i, t = this.time;
    for (i = 0; i < this.gems.length; i++) {
      var g = this.gems[i];
      GlowCache.draw(ctx, 'rgba(111,227,195,.22)', g.x, g.y, g.r * 1.9, 1);
      ctx.fillStyle = '#6fe3c3';
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(t * 2 + g.x);
      ctx.fillRect(-g.r / 2, -g.r / 2, g.r, g.r);
      ctx.restore();
    }
    for (i = 0; i < this.heals.length; i++) {
      var h = this.heals[i];
      var blink = h.life < 4 && Math.floor(h.life * 6) % 2 === 0;
      if (blink) continue;
      GlowCache.draw(ctx, 'rgba(126,224,138,.4)', h.x, h.y, 22, 1);
      ctx.fillStyle = '#7ee08a';
      ctx.fillRect(h.x - 9, h.y - 3, 18, 6);
      ctx.fillRect(h.x - 3, h.y - 9, 6, 18);
    }
  },

  drawEnemyBullets: function (ctx) {
    for (var i = 0; i < this.ebullets.length; i++) {
      var b = this.ebullets[i];
      GlowCache.draw(ctx, b.c === CFG.col.spit ? 'rgba(182,224,122,.35)' : CFG.col.enemyShotGlow, b.x, b.y, b.r * 2.6, 1);
      ctx.fillStyle = b.c;
      if (b.spear) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.ang);
        ctx.fillRect(-b.r * 3, -b.r * 0.42, b.r * 6, b.r * 0.84);
        ctx.beginPath();
        ctx.moveTo(b.r * 3, -b.r * 0.9);
        ctx.lineTo(b.r * 4.6, 0);
        ctx.lineTo(b.r * 3, b.r * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  vignetteCache: null,
  drawVignette: function (ctx) {
    if (this.w < 2 || this.h < 2) return;
    var rgb = View3D.on ? View3D.vig.rgb : '0,0,0';
    var a = View3D.on ? Math.round(View3D.vig.k * 20) / 20 : 0.55;
    var sea = Maps.theme() === 'sea', fr = sea ? Math.max(Finale.storm, Game.endless ? Finale.red : 0) : (World.forest && !Game.endless ? Forest.al : Finale.red);
    var dpk = sea ? Math.round(Finale.deep * 4) / 4 : 0;
    if (dpk > fr) fr = dpk;
    if (fr > 0.05) { rgb = sea ? Math.round(4 + 2 * dpk) + ',' + Math.round(12 + 10 * dpk) + ',' + Math.round(34 + 36 * dpk) : (World.forest && !Game.endless ? '58,6,18' : '120,16,0'); a = Math.max(a, Math.round((0.3 + 0.35 * fr) * 10) / 10); }
    var key = this.w + 'x' + this.h + ':' + rgb + ':' + a;
    if (!this.vignetteCache || this.vignetteCache.key !== key) {
      var c = document.createElement('canvas');
      c.width = this.w; c.height = this.h;
      var g = c.getContext('2d');
      var grad = g.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.35,
        this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.75);
      grad.addColorStop(0, 'rgba(' + rgb + ',0)');
      grad.addColorStop(1, 'rgba(' + rgb + ',' + a + ')');
      g.fillStyle = grad;
      g.fillRect(0, 0, this.w, this.h);
      this.vignetteCache = { c: c, key: key };
    }
    ctx.drawImage(this.vignetteCache.c, 0, 0, this.w, this.h);
  },

  frame: function (ts) {
    var self = this;
    requestAnimationFrame(function (t) { self.frame(t); });
    if (this.broken) return;
    try {
      this.tick(ts);
      this.errRun = 0;
    } catch (e) {
      this.errRun = (this.errRun || 0) + 1;
      Metrics.error(e, 'frame');
      if (this.errRun >= 30) {
        this.broken = true;
        UI.crash();
      }
    }
  },

  tick: function (ts) {
    var dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    if (!(dt > 0)) return;
    if (dt > 0.25) dt = 0.25;

    if (window.innerWidth !== this.w || window.innerHeight !== this.h) this.resize();

    if (this.fit) this.paused = Fit.held();
    var live = this.running && !this.paused && !this.hold && !PF.hold;
    if (live && View3D.on && !this.fit) this.watchPerf(dt);

    var ph = this.perfHud === undefined ? this.perfInit() : this.perfHud, pt0 = ph ? performance.now() : 0;
    var steps = 0;
    if (live) {
      this.acc += dt;
      while (this.acc >= this.fixed && steps < 5 && !this.paused && !this.over) {
        this.update(this.fixed);
        this.acc -= this.fixed;
        steps++;
      }
      if (steps === 5) this.acc = 0;
      if (!this.fit) UI.updateHud();
    } else Save.tick();
    var pt1 = ph ? performance.now() : 0;
    if (this.running) {
      if (!live || steps > 0 || this.redraw) this.render();
      this.redraw = false;
    } else if (View3D.on) View3D.idle();
    else this.idleFlat();
    if (ph) this.perfTick(ph, dt, pt1 - pt0, performance.now() - pt1);
    if (ph) { var pm = performance.now(); Snd.music(); ph.mus += performance.now() - pm; }
    else Snd.music();
    Snd.weather(this.running && !this.paused && !this.over && World.sea ? Finale.storm : 0);
  },

  perf: { t: 0, n: 0, bad: 0 },
  perfInit: function () {
    var on = /[?&]fps=1/.test(location.search) || (Save.data && Save.data.set && Save.data.set.fps);
    var top = document.querySelector('#hud .hud-top');
    if (!on || !top) return (this.perfHud = null);
    var el = document.createElement('div');
    el.className = 'perf-hud';
    el.innerHTML = '<pre></pre><div><button data-k="g3">3D</button><button data-k="lay">слой</button><button data-k="snd">звук</button></div>';
    top.appendChild(el);
    var h = { el: el, txt: el.firstChild, t: 0, n: 0, lg: 0, r3: 0, rd: 0, snd: 0, mus: 0, gpu: 0, gn: 0, low: 0, cpu: 0, off: {}, px: new Uint8Array(4) };
    var play = h.play = Snd.play;
    Snd.play = function () {
      var t = performance.now(), r = play.apply(Snd, arguments);
      h.snd += performance.now() - t;
      return r;
    };
    var self = this;
    el.addEventListener('click', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-k');
      if (!k) return;
      h.off[k] = !h.off[k];
      e.target.classList.toggle('off', h.off[k]);
      if (k === 'snd') self.perfMute(h, h.off.snd);
      self.redraw = true;
    });
    return (this.perfHud = h);
  },
  perfMute: function (h, off) {
    if (off) {
      h.sndWas = Snd.on;
      Snd.on = false;
      if (Snd.ctx && Snd.ctx.state === 'running') Snd.ctx.suspend();
    } else {
      Snd.on = h.sndWas;
      if (Snd.ctx && Snd.ctx.state !== 'running') Snd.ctx.resume();
    }
  },
  perfGpu: function (h) {
    var gl = View3D.renderer.getContext(), t = performance.now();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, h.px);
    h.gpu += performance.now() - t;
    h.gn++;
  },
  perfSet: function (on) {
    Save.data.set.fps = on ? 1 : 0;
    Save.flush(true);
    var h = this.perfHud;
    if (h) {
      h.el.parentNode.removeChild(h.el);
      Snd.play = h.play;
      if (h.off.snd) this.perfMute(h, false);
    }
    this.perfHud = undefined;
  },
  perfCpu: function (h) {
    var t = performance.now(), x = h.sink || 1;
    for (var i = 1; i < 8000; i++) x = (x * 1.0000001 + i) % 1e7;
    h.sink = x;
    h.cpu += performance.now() - t;
  },
  perfTick: function (h, dt, lg, rd) {
    h.t += dt; h.n++; h.lg += lg; h.rd += rd;
    if (dt * 1000 > 40) h.low++;
    this.perfCpu(h);
    if (h.t < 1) return;
    var n = h.n, f = h.t / n * 1000, px = View3D.renderer ? View3D.renderer.getPixelRatio() : 0;
    var cpu = h.cpu / n;
    if (cpu > 0) h.cpu0 = h.cpu0 ? Math.min(h.cpu0, cpu) : cpu;
    var lay = Math.max(0, h.rd - h.r3 - h.gpu) / n, rest = Math.max(0, f - (h.lg + h.rd + h.mus + h.cpu) / n);
    h.txt.textContent = [
      Math.round(n / h.t) + ' fps, кадр ' + f.toFixed(1) + ' мс, долгих ' + h.low,
      'логика ' + ((h.lg - h.snd) / n).toFixed(1) + ' 3D ' + (h.r3 / n).toFixed(1) + ' слой ' + lay.toFixed(1) + ' звук ' + ((h.snd + h.mus) / n).toFixed(1),
      'видеокарта ' + (h.gn ? h.gpu / h.gn : 0).toFixed(1) + ', браузер ' + rest.toFixed(1) + ', проц x' + (h.cpu0 ? cpu / h.cpu0 : 1).toFixed(1),
      'q' + Quality.level() + ' ' + ((Save.data && Save.data.set.q) || '?') + ', 3D x' + px + ', слой x' + this.dpr + ', экран x' + (window.devicePixelRatio || 1) + ', врагов ' + this.enemies.length
    ].join('\n');
    h.t = 0; h.n = 0; h.lg = 0; h.r3 = 0; h.rd = 0; h.snd = 0; h.mus = 0; h.gpu = 0; h.gn = 0; h.low = 0; h.cpu = 0;
  },

  watchPerf: function (dt) {
    var p = this.perf;
    p.t += dt; p.n++;
    if (p.t < 2) return;
    var avg = p.t / p.n;
    p.t = 0; p.n = 0;
    var l = Quality.level();
    if (Save.data.set.q !== 'auto' || l < 0) { p.bad = 0; return; }
    p.bad = avg > (l > 0 ? 0.025 : 0.038) ? p.bad + 1 : 0;
    if (p.bad < 2) return;
    p.bad = 0;
    if (Quality.down() && l === 1) UI.toast(I18N.t('lowAuto'));
  },

  run: function () {
    var self = this;
    this.lastTs = performance.now();
    requestAnimationFrame(function (t) { self.frame(t); });
  }
};
