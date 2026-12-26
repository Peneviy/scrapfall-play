var Player = {

  create: function (charId, gunId, skinId) {
    var ch = Content.char(charId), gun = Content.gun(gunId), m = Save.mult();
    var p = {
      x: 0, y: 0, vx: 0, vy: 0,
      r: CFG.player.radius,
      ang: 0,
      char: ch, gun: gun, skin: skinId,
      skills: {},
      level: 1, xp: 0, xpNeed: 0,
      fireCd: 0, frzT: 0, dashT: 0, dashCdT: 0, inv: 0, slowT: 0, novaCd: 6, burnCd: 0, killCount: 0,
      muteT: 0, hook: null,
      pinchT: 0,
      krGrab: null,
      netT: 0,
      zapT: 0,
      jamT: 0, acidT: 0,
      fireT: 0, fireD: 0, fireTk: 0,
      oilT: 0, ovx: 0, ovy: 0, oilF: 0,
      orbA: 0, turretCd: 6, fragN: 0,
      evo: {}, evoN: 0, gunN: 0, sporeCd: 3,
      orbR: 62, millT: 3, millK: 0,
      stormCd: 4,
      tethers: [],
      trail: [], trailT: 0,
      discCd: 1, rocketCd: 1.5, domeCd: 3, domeT: 0, domeR: 0, shoveCd: 2,
      torpCd: 1,
      ovf: 0, ovfT: 0, ovBrk: 0, ovT0: -9, ovS: 0,
      sh: 0, shWait: 0, shHit: 0,
      ramN: 0, ramOn: false, ramHit: null, ramSnd: false, dashQ: 0, dashQT: 0, dashGapT: 0,
      tr: {}, trN: 0, trKill: {}, trs: null,
      alive: true,
      st: {
        dmg: ch.dmg * m.dmg,
        rate: (1 / ch.rate) * m.cd,
        speed: CFG.player.speed * ch.speed * m.spd,
        maxHp: Math.round(CFG.player.hp * ch.hp * m.hp) + (Save.data.hon | 0) * 2,
        regen: CFG.player.regen + (m.regen || 0),
        pickup: CFG.player.pickup * ch.pickup,
        scoop: m.scoop || 0,
        hold: m.hold || 0,
        xp: m.xp,
        count: 0, spread: 0, pierce: 0, splash: 0, ricochet: 0, chain: 0,
        crit: 0.05, arcs: 0, orbit: 0, turret: 0, frost: 0, thorns: 0, vamp: 0,
        nova: 0, tether: 0, spore: 0, siphon: 0, burn: 0, turretLife: 0, grab: 0,
        dashCd: CFG.player.dashCd * (ch.dash || 1), armor: ch.armor,
        radius: m.radius * (ch.radius || 1), tech: m.tech,
        shMax: (m.shield || 0) + (ch.shield || 0), shK: 0,
        range: ch.range || 1, gcd: ch.gcd || 1, parry: ch.parry || 0
      },
      buffs: { rage: 0, haste: 0, shield: 0, shieldT: 0 },
      bf: m.bf || Save.bf(0),
      healK: Nakal.healK(),
      heal: function (n) {
        var h = this.hp + n * this.healK;
        if (h > this.st.maxHp && this.evo.siphon) Player.overfill(this, h - this.st.maxHp);
        this.hp = Math.min(this.st.maxHp, h);
      },
      hurt: function (n, dot) { Player.hurt(this, n, dot); }
    };
    if (World.sea) { p.st.speed *= m.helmSpd || 1; p.st.dashCd *= m.helmDash || 1; }
    p.hp = p.st.maxHp;
    p.sh = Player.shCap(p);
    p.xpNeed = Player.xpFor(1);
    if (ch.turret) p.st.turret = 1;

    if (!Game.fit) this.nkPerk(p, Nakal.tier());
    p.hp = p.st.maxHp;
    p.sh = Player.shCap(p);
    return p;
  },

  nkPerk: function (p, n) {
    var k = p.char.nk, v = k && n > 0 ? k[1] * n : 0;
    if (!v) return;
    var st = p.st;
    if (k[0] === 'xp') st.xp *= 1 + v;
    else if (k[0] === 'hp') st.maxHp = Math.round(st.maxHp * (1 + v));
    else if (k[0] === 'dash') st.dashCd *= 1 - v;
    else if (k[0] === 'dmg') st.dmg *= 1 + v;
    else if (k[0] === 'blade') st.bladeK = 1 + v;
    else if (k[0] === 'tech') st.tech *= 1 + v;
    else if (k[0] === 'gcd') st.gcd *= 1 - v;
    else if (k[0] === 'sh') st.shMax += v;
  },
  nkText: function (ch, n, num) {
    var k = ch.nk;
    if (!k) return '';
    var v = k[1] * n;
    var s = I18N.t('nkP_' + k[0], { v: k[0] === 'sh' ? v : Math.round(v * 100) });
    var m = num && /[+-]?%?\d[\d.,]*%?$/.exec(s);
    return m ? m[0] : s;
  },

  xpFor: function (level) {
    var x = CFG.xp, s = x.soft, lt = x.late;
    if (lt && level > lt.from) return Math.round(this.xpFor(lt.from) * Math.pow(lt.growth, level - lt.from));
    if (s && level > s.from) return Math.round(this.xpFor(s.from) * Math.pow(s.growth, level - s.from));
    return Math.round(x.base * Math.pow(x.growth, level - 1) + x.flat * level);
  },

  take: function (p, skill) {
    p.skills[skill.id] = (p.skills[skill.id] || 0) + 1;
    skill.apply(p, p.skills[skill.id]);
    Perk.check(p);
  },
  need: function (p) { return p.built ? Perk.price(p) : this.xpFor(p.level); },

  SH: { wait: 4, rate: 0.25 },
  TH: { r0: 120, rL: 50, dmg: 40, knock: 90 },
  shCap: function (p) { return p.st.shMax + p.st.shK * p.st.maxHp; },
  shAdd: function (p, n) { var c = this.shCap(p); if (c > 0) p.sh = Math.min(c, p.sh + n); },
  overfill: function (p, n) {
    var O = Spells.N.ovf;
    if (p.ovBrk > Game.time) return;
    if (!(Game.time - p.ovT0 < 1)) { p.ovT0 = Game.time; p.ovS = 0; }
    n = Math.min(n * O.gain, O.rate * p.st.maxHp - p.ovS);
    if (n <= 0) return;
    p.ovS += n; this.shAdd(p, n);
  },

  grantLevel: function (p) {
    p.level++;
    PF.reportLevel(p.level);
    p.xpNeed = this.need(p);
    Game.score += CFG.score.perLvl;
    Game.scoreParts.levels += CFG.score.perLvl;
    Game.pendingLevels++;
  },

  addXp: function (p, n) {
    if (Game.fit) return;
    p.xp += n * p.st.xp;
    while (p.xp >= p.xpNeed) {
      p.xp -= p.xpNeed;
      p.level++;
      PF.reportLevel(p.level);
      p.xpNeed = this.need(p);
      Game.score += CFG.score.perLvl;
    Game.scoreParts.levels += CFG.score.perLvl;
      Game.pendingLevels++;
    }
  },

  _dbf: [],
  cdt: function (p, dt) { return p.zapT > 0 ? dt * Enemies.K.sea.scope.cdK : dt; },
  gcdt: function (p, dt) { return this.cdt(p, dt) / p.st.gcd; },
  debuffs: function (p) {
    var a = this._dbf;
    a.length = 0;
    if (p.muteT > 0) a.push('mute', p.muteT);
    if (p.frzT > 0) a.push('frz', p.frzT);
    else if (p.slowT > 0) a.push('slow', p.slowT);
    if (p.netT > 0) a.push('net', p.netT);
    if (p.zapT > 0) a.push('zap', p.zapT);
    if (p.hook) a.push(p.hook.wet ? 'harp' : 'hook', 0);
    if (p.fireT > 0) a.push('fire', p.fireT);
    else if (p.oilF > 0) a.push('fire', 0);
    if (p.oilT > 0) a.push('oil', 0);
    if (p.krGrab) a.push('grab', 0);
    if (p.jamT > 0) a.push('jam', p.jamT);
    if (p.acidT > 0) a.push('acid', p.acidT);
    return a;
  },
  debuffText: function (p, id) {
    var T = p.dbfAt || (p.dbfAt = {}), now = Date.now();
    if (now - (T[id] || 0) < 1500) return;
    T[id] = now;
    FX.text(p.x, p.y - 34, I18N.t('debuff_' + id), CFG.col.debuffs[id] || CFG.col.debuff, 15);
  },

  hurt: function (p, dmg, dot) {
    if (Game.fit) return;
    dmg *= Game.easeK(); if (World.forest) dmg *= Forest.coverK(p);
    if (dot) {
      if (!p.alive || p.dashT > 0) return;
      p.hp -= dmg * (1 - p.st.armor);
      if (p.hp <= 0) { p.hp = 0; p.alive = false; Game.onDeath(); }
      return;
    }
    if (!p.alive || p.inv > 0 || p.dashT > 0) return;
    if (p.buffs.shield > 0) {
      p.buffs.shield--;
      p.inv = CFG.player.iframes;
      FX.ring(p.x, p.y, p.r, p.r + 40, CFG.col.tech, 0.3, 3);
      Snd.play('dash');
      return;
    }
    if (p.tr.hermit && Trophy.shellHit(p)) return;
    dmg = dmg * (1 - p.st.armor);
    p.inv = CFG.player.iframes;
    p.shWait = this.SH.wait;
    if (p.sh > 0) {
      var ab = Math.min(p.sh, dmg);
      p.sh -= ab; dmg -= ab; p.shHit = 0.35; if (p.evo.siphon) p.ovf += ab; if (p.skills.bilge) Spells.jet(p);
      if (p.sh <= 0.01) {
        p.sh = 0; if (p.evo.siphon) { p.ovBrk = Game.time + Spells.N.ovf.brk; Spells.overflow(p); }
        FX.burst(p.x, p.y, 10, CFG.col.shield, 200, 0.4, 3);
        FX.ring(p.x, p.y, p.r, p.r + 50, CFG.col.shield, 0.35, 4);
        Snd.play('snap');
      } else if (dmg <= 0) {
        FX.ring(p.x, p.y, p.r, p.r + 44, CFG.col.shield, 0.3, 4);
        FX.burst(p.x, p.y, 6, CFG.col.shield, 170, 0.3, 3);
        FX.shake(3);
        Snd.play('shHit');
      }
      FX.text(p.x, p.y - 26, '-' + Math.max(1, Math.round(ab)), CFG.col.shield, 13);
    }
    if (dmg > 0) {
      p.hp -= dmg;
      FX.shake(6 + Math.min(10, dmg * 0.2));
      FX.burst(p.x, p.y, 8, '#e2503a', 160, 0.4, 3);
      Snd.play('hurt');
    }

    if (p.st.thorns > 0) {
      var TH = this.TH, rad = (TH.r0 + p.st.thorns * TH.rL) * p.st.radius;
      FX.ring(p.x, p.y, 10, rad, '#f0a24a', 0.35, 4);
      var near = [];
      Game.grid.query(p.x, p.y, rad, near);
      for (var i = 0; i < near.length; i++) {
        var e = near[i];
        if (e.dead) continue;
        if (U.dist2(p.x, p.y, e.x, e.y) < rad * rad) {
          Enemies.damage(e, TH.dmg * p.st.thorns * p.st.dmg, false, p.x, p.y, TH.knock);
        }
      }
    }

    if (p.hp <= 0) {
      p.hp = 0;
      p.alive = false;
      Game.onDeath();
    } else if (dmg > 0 && p.hp < p.st.maxHp * this.PK.low && this.pk(p) === 'low') this.perkRage(p, this.PK.lowT, this.PK.lowCd);
  },

  PK: { low: 0.35, lowT: 4, lowCd: 20, hitT: 2, hitCd: 8 },
  DBF: { slow: 'slowT', net: 'netT', zap: 'zapT', mute: 'muteT', frz: 'frzT', fire: 'fireT', jam: 'jamT', acid: 'acidT' },
  pk: function (p) { var k = p.char.pk; return k && k.on; },
  shrug: function (p, dt) {
    var k = p.char.pk, D = k && k.dbf, sh = k && k.on === 'shield' && p.sh > 0;
    if (!D && !sh) return;
    for (var id in this.DBF) {
      var f = this.DBF[id], m = sh ? 2 : (D && D[id]) || 1;
      if (!(p[f] > 0) || m === 1) continue;
      p[f] = Math.max(p[f] - dt * (m - 1), Math.min(p[f], 1e-3));
    }
  },
  cleanse: function (p) {
    var n = 0;
    for (var id in this.DBF) if (p[this.DBF[id]] > 1e-3) { p[this.DBF[id]] = 1e-3; n++; }
    if (n) { FX.ring(p.x, p.y, p.r, p.r + 40, '#ffffff', 0.3, 3); FX.text(p.x, p.y - 34, I18N.t('pkClean'), '#ffffff', 14); }
  },
  perkRage: function (p, t, cd) {
    if (Game.time < (p.pkAt || 0)) return;
    p.pkAt = Game.time + cd;
    p.buffs.rage = Math.max(p.buffs.rage, t);
    FX.text(p.x, p.y - 34, I18N.t('buff_rage'), CFG.col.buff.rage, 15);
    FX.ring(p.x, p.y, p.r, p.r + 50, CFG.col.buff.rage, 0.35, 4);
  },

  update: function (p, dt) {
    if (!p.alive) return;

    if (p.inv > 0) p.inv -= dt;
    var cdt = this.cdt(p, dt);
    if (p.dashCdT > 0) p.dashCdT -= cdt;
    if (p.dashGapT > 0) p.dashGapT -= dt;
    if (p.dashCdT <= 0 && p.dashQ < Spells.dashMax(p) - 1 && (p.dashQT -= cdt) <= 0) { p.dashQ++; p.dashQT = Spells.dashCd(p); }
    if (p.slowT > 0) p.slowT -= dt;
    if (p.netT > 0) p.netT -= dt;
    if (p.zapT > 0) p.zapT -= dt;
    if (p.jamT > 0) p.jamT -= dt;
    if (p.acidT > 0) p.acidT -= dt;
    this.shrug(p, dt);
    if (p.buffs.rage > 0) p.buffs.rage -= dt;
    if (p.buffs.haste > 0) p.buffs.haste -= dt;
    if (p.kipT > 0) p.kipT -= dt;
    if (p.buffs.shield > 0 && (p.buffs.shieldT -= dt) <= 0) {
      p.buffs.shield = 0;
      FX.ring(p.x, p.y, p.r + 30, p.r + 6, CFG.col.buff.shield, 0.35, 2);
    }
    if (p.st.regen > 0) p.heal(p.st.regen * dt);
    if (p.shHit > 0) p.shHit -= dt;
    var shc = this.shCap(p);
    if (p.sh > shc) p.sh = shc;
    else if (p.sh < (p.evo.siphon ? p.st.shMax : shc)) {
      if (p.shWait > 0) p.shWait -= dt;
      else p.sh = Math.min(p.st.shMax, p.sh + p.st.shMax * this.SH.rate * dt);
    }
    if (p.fireT > 0) {
      p.fireT -= dt;
      if ((p.fireTk -= dt) <= 0) {
        p.fireTk = 0.25;
        FX.burst(p.x, p.y, 3, '#ff9a3a', 90, 0.4, 3);
        p.hurt(p.fireD * 0.25, true);
        if (!p.alive) return;
      }
    }

    if (p.oilF > 0) p.oilF -= dt;
    if (p.oilT > 0) p.oilT -= dt;
    if (Bosses.oils.length && p.dashT <= 0 && !p.gulp && Bosses.oilAt(p.x, p.y, p.r * 0.35)) {
      if (!(p.oilT > 0)) {
        var sp0 = p.st.speed * (p.slowT > 0 ? 0.55 : 1);
        p.ovx = Input.move.x * sp0; p.ovy = Input.move.y * sp0;
        Player.debuffText(p, 'oil');
      }
      p.oilT = Bosses.K.tanker.stick;
    }

    var mv = Input.move;
    if (p.frzT > 0) { p.frzT -= dt; mv = Bosses.still; Input.takeDash(); }
    if (p.gulp && Bosses.gulpTick(p, dt)) { mv = Bosses.still; Input.takeDash(); }
    if (p.pinchT > 0) { p.pinchT -= dt; mv = Bosses.still; Input.takeDash(); }
    if (p.krGrab) { mv = Bosses.still; if (Input.takeDash() && (p.dashCdT <= 0 || (p.dashQ > 0 && p.dashGapT <= 0))) Bosses.krTug(p); }
    var mute = p.muteT > 0, hooked = !!p.hook && p.frzT <= 0;
    if (mute && (p.muteT -= dt) <= 0) Snd.play('unmute');
    if (p.dashT > 0) {
      p.dashT -= dt;
      p.x += Math.cos(p.dashAng) * CFG.player.dashSpeed * dt;
      p.y += Math.sin(p.dashAng) * CFG.player.dashSpeed * dt;
      World.resolve(p);
      World.touchCrates(p);
      if (!Save.data.set.low) FX.burst(p.x, p.y, 2, Content.skin(p.skin).trail, 40, 0.3, 3);
    } else {
      var spd = p.st.speed * (World.forest ? Forest.roverK(p) : 1) * (p.slowT > 0 ? 0.55 : 1) * (p.netT > 0 ? Enemies.K.sea.net.slow : 1) * (p.zapT > 0 ? Enemies.K.sea.scope.slow : 1);
      if (p.oilT > 0) {
        var KO = Bosses.K.tanker, ov = Math.sqrt(p.ovx * p.ovx + p.ovy * p.ovy), ml = Math.sqrt(mv.x * mv.x + mv.y * mv.y);
        var want = ml * spd * KO.slow, oa = ov > 4 ? Math.atan2(p.ovy, p.ovx) : Math.atan2(mv.y, mv.x), na = oa;
        if (ml > 0.05) {
          var wa = Math.atan2(mv.y, mv.x), df = Math.atan2(Math.sin(wa - oa), Math.cos(wa - oa));
          na = ov > 4 ? U.turn(oa, wa, KO.turn * dt) : wa;
          want *= Math.max(0.35, Math.cos(df));
        }
        ov += (want - ov) * Math.min(1, KO.inert * dt);
        p.ovx = Math.cos(na) * ov; p.ovy = Math.sin(na) * ov;
        if (!hooked) { p.x += p.ovx * dt; p.y += p.ovy * dt; }
      } else if (!hooked) {
        p.x += mv.x * spd * dt;
        p.y += mv.y * spd * dt;
      }
      World.resolve(p);
      World.touchCrates(p);
      var dashOk = p.dashCdT <= 0 || (p.dashQ > 0 && p.dashGapT <= 0);
      if (p.frzT <= 0 && !mute && Input.takeDash() && dashOk && (mv.x || mv.y)) {
        if (hooked) Enemies.unhook(p);
        p.dashT = CFG.player.dashTime;
        if (p.dashCdT <= 0) { p.dashCdT = Spells.dashCd(p); p.dashQT = Spells.dashCd(p); }
        else p.dashQ--;
        p.dashGapT = CFG.player.dashTime + Spells.N.ram.gap;
        p.dashAng = Math.atan2(mv.y, mv.x);
        if (p.oilT > 0) { p.ovx = Math.cos(p.dashAng) * spd * Bosses.K.tanker.slow; p.ovy = Math.sin(p.dashAng) * spd * Bosses.K.tanker.slow; }
        if (this.pk(p) === 'dash') this.cleanse(p);
        Snd.play('dash');
        FX.ring(p.x, p.y, 8, 50, Content.skin(p.skin).trail, 0.25, 2);
      } else {
        Input.takeDash();
      }
    }

    if (p.st.frost > 0) {
      var fr = this.SK.frost.r(p.st.frost) * p.st.radius;
      var near = [];
      Game.grid.query(p.x, p.y, fr, near);
      for (var i = 0; i < near.length; i++) {
        if (U.dist2(p.x, p.y, near[i].x, near[i].y) < fr * fr) near[i].slowT = 0.2;
      }
    }

    if (p.char.blade) this.blades(p);

    var manual = Save.data.set.aim === 'mouse' && !Input.touch && !Game.fit;
    var rg = p.gun.range * p.st.range + 120, target = this.seeTarget(p.x, p.y, rg, 6) || Game.nearestEnemy(p.x, p.y, rg);
    if (target && !target.boss && !manual) {
      var fb = Game.focusBoss(rg);
      if (fb && !World.segBlocked(p.x, p.y, fb.x, fb.y)) target = fb;
    }
    if (p.gulp) target = p.gulp;
    p.target = target;
    if (manual) {
      var m = Input.worldMouse();
      p.ang = U.turn(p.ang, U.angleTo(p.x, p.y, m.x, m.y), 20 * dt);
    } else if (target) {
      p.ang = U.turn(p.ang, U.angleTo(p.x, p.y, target.x, target.y), 12 * dt);
    } else if (mv.x || mv.y) {
      p.ang = U.turn(p.ang, Math.atan2(mv.y, mv.x), 10 * dt);
    }

    p.fireCd -= dt;
    if ((manual || target) && p.fireCd <= 0) {
      p.fireCd = p.gun.cd * p.st.rate * (p.buffs.haste > 0 ? 1 - p.bf.haste : 1) / (p.jamT > 0 ? Enemies.K.cur.jam.k : 1) * (p.kipT > 0 ? 0.5 : 1);
      this.shoot(p, p.ang);
    }
    if (World.forest) Forest.gun2(p, dt);

    if (p.st.orbit > 0) {
      var om = 1, OB = this.SK.orbit;
      if (p.evo.orbit) {
        if (p.millK > 0) {
          p.millK += dt / OB.fly;
          if (p.millK >= 1) { p.millK = 0; p.millT = OB.millT; }
        } else if ((p.millT -= dt) <= 0) p.millK = 0.001;
        if (p.millK > 0) om = OB.millK;
      }
      p.orbR = OB.r + (p.millK > 0 ? OB.out * Math.sin(Math.PI * p.millK) : 0);
      p.orbA += dt * (om > 1 ? 4.2 + Math.PI * 2 / 1.2 : 2.6);
      var rad = p.orbR, orr = om > 1 ? 24 : 18;
      for (var k = 0; k < p.st.orbit; k++) {
        var a = p.orbA + k / p.st.orbit * Math.PI * 2;
        var ox = p.x + Math.cos(a) * rad, oy = p.y + Math.sin(a) * rad;
        var hits = [];
        Game.grid.query(ox, oy, orr, hits);
        for (var j = 0; j < hits.length; j++) {
          var e = hits[j];
          if (e.dead || (e.orbCd || 0) > Game.time) continue;
          if (U.dist2(ox, oy, e.x, e.y) < (orr + e.r) * (orr + e.r)) {
            e.orbCd = Game.time + OB.gap;
            Enemies.damage(e, OB.dmg * om * p.st.dmg * p.st.tech, false, p.x, p.y, 16);
          }
        }
        World.damageArea(ox, oy, orr, OB.dmg * om * p.st.dmg * p.st.tech, OB.gap);
        if (World.forest) Forest.airArea(ox, oy, orr, OB.dmg * om * p.st.dmg * p.st.tech, 0, OB.gap);
      }
    }

    if (p.st.nova > 0) {
      if (!mute) p.novaCd -= this.gcdt(p, dt);
      if (mute) {
      } else if (p.novaCd <= 0 && p.evo.nova) {
        p.novaCd = Spells.swirlCast(p) ? Spells.N.swirl.cd : 0.5;
      } else if (p.novaCd <= 0) {
        p.novaCd = this.SK.nova.cd;
        var nr = this.SK.nova.r(p.st.nova) * p.st.radius;
        FX.ring(p.x, p.y, 20, nr, CFG.col.ally, 0.5, 5);
        var hit = [];
        Game.grid.query(p.x, p.y, nr, hit);
        for (var n = 0; n < hit.length; n++) {
          if (hit[n].dead) continue;
          if (U.dist2(p.x, p.y, hit[n].x, hit[n].y) < nr * nr) {
            Enemies.damage(hit[n], this.SK.nova.dmg(p.st.nova) * p.st.dmg * p.st.tech, false, p.x, p.y, 40);
          }
        }
        World.damageArea(p.x, p.y, nr, this.SK.nova.dmg(p.st.nova) * p.st.dmg * p.st.tech);
      }
    }

    if (!mute && p.evo.chain && p.st.chain > 0 && (p.stormCd -= cdt) <= 0) {
      p.stormCd = this.SK.storm.cd;
      this.storm(p);
    }

    if (!mute && p.st.spore > 0 && (p.sporeCd -= cdt) <= 0) {
      p.sporeCd = p.evo.spore ? this.SK.spore.evoCd : this.SK.spore.cd;
      this.spores(p);
    }

    if (p.st.burn > 0 && !mute && !World.sea) {
      if (p.evo.burn) this.exhaust(p, dt);
      p.burnCd -= dt;
      if (p.burnCd <= 0) {
        p.burnCd = this.SK.burn.tick;
        var br = this.SK.burn.r(p.st.burn) * p.st.radius;
        var bh = [];
        Game.grid.query(p.x, p.y, br, bh);
        for (var q = 0; q < bh.length; q++) {
          if (bh[q].dead) continue;
          if (U.dist2(p.x, p.y, bh[q].x, bh[q].y) < br * br) {
            bh[q].burnAt = Game.time;
            Enemies.damage(bh[q], this.SK.burn.dmg(p.st.burn) * p.st.dmg * p.st.tech, false, p.x, p.y, 0);
          }
        }
        FX.ring(p.x, p.y, br * 0.75, br, '#ff7a5c', 0.3, 2);
        World.damageArea(p.x, p.y, br, this.SK.burn.dmg(p.st.burn) * p.st.dmg * p.st.tech);
        if (p.evo.burn) this.burnTrail(p);
      }
    }

    p.tetherTarget = null;
    if (mute) {
    } else if (p.st.tether > 0 && p.evo.tether) this.web(p, dt);
    else if (p.st.tether > 0) {
      Forest.aa = World.forest ? 1 : 0;
      var tg = this.seeTarget(p.x, p.y, this.SK.tether.R(p.st.tether), 4);
      if (tg) {
        p.tetherTarget = tg;
        tg.slowT = 0.3;
        Enemies.damage(tg, this.SK.tether.dps(p.st.tether) * p.st.dmg * p.st.tech * dt, false, p.x, p.y, 0);
      }
      Forest.aa = 0;
    }

    if (p.st.turret > 0 && !mute) {
      if (World.sea && !World.land(p.x, p.y, 4)) Spells.droneKeep(p, cdt);
      else {
        var DN = Spells.N.drone;
        p.turretCd -= cdt;
        var bat = p.evo.turret ? 2 : 1;
        if (p.turretCd <= 0 && Game.turrets.length - Spells.boatN() < (p.st.turret + 1) * bat) {
          p.turretCd = DN.every;
          for (var ti = 0; ti < bat; ti++) {
            var tx = bat > 1 ? (ti ? 34 : -34) : 0;
            Game.turrets.push({
              x: p.x + tx + U.rand(-30, 30), y: p.y + U.rand(-30, 30),
              life: ((p.char.turret ? DN.lifeTech : DN.life) + p.st.turretLife) * bat, cd: ti * 0.35, ang: 0, rk: bat > 1, n: 0
            });
          }
          FX.ring(p.x, p.y, 6, 40, CFG.col.tech, 0.3, 2);
        }
      }
    }
  },

  trl: 1, SK: {
    orbit: { dmg: 14, r: 62, gap: 0.45, millT: 3, fly: 1.2, out: 158, millK: 2 },
    frost: { slow: 40, r: function (L) { return 140 + L * 60; } },
    nova: { cd: 6, r: function (L) { return 180 + L * 70; }, dmg: function (L) { return 34 * L; } },
    storm: { cd: 4, n: 6, dmg: function (L) { return 36 * L; } },
    spore: { cd: 5, evoCd: 7.5, life: 7, tick: 0.5, r: function (L) { return 120 + L * 40; }, dmg: function (L) { return 14 * L; } },
    burn: { tick: 0.5, trail: 3, r: function (L) { return 130 + L * 45; }, dmg: function (L) { return 11 * L; } },
    tether: { n: 4, R: function (L) { return 240 + L * 40; }, dps: function (L) { return 26 * L; } },
    chain: { k: 0.45 },
    whirl: { n: 16 },
    cluster: { n: 3, k: 0.45, r: 44 },
    rail: { life: 1.3, tick: 0.2, k: 0.25, full: 12, fk: 1.25, cap: 72, rico: 48 }
  },

  BL: { dmg: 12, lv: 0.06, cd: 0.4, reach: 24, knock: 30, c: '#ff5a7a', swing: 0.13, span: 2.3 },
  blades: function (p) {
    var B = this.BL, R = p.r + B.reach + 90, near = [], t = Game.time, n = 0, sx = 0, sy = 0;
    var dmg = B.dmg * (1 + B.lv * (p.level - 1)) * p.st.dmg * (p.st.bladeK || 1);
    Game.grid.query(p.x, p.y, R, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i], rr = p.r + e.r + B.reach;
      if (e.dead || e.zz || e.sub || (e.bladeAt || 0) > t) continue;
      if (p.gulp && e !== p.gulp) continue;
      var d2 = U.dist2(p.x, p.y, e.x, e.y);
      if (d2 >= rr * rr) continue;
      e.bladeAt = t + B.cd;
      var d = Math.sqrt(d2) || 1;
      sx += (e.x - p.x) / d; sy += (e.y - p.y) / d; n++;
      Enemies.damage(e, dmg, false, p.x, p.y, B.knock);
      FX.burst(e.x, e.y, 5, B.c, 150, 0.25, 2);
    }
    if (n && !p.gulp && t >= (p.slashT || 0)) {
      p.slashT = t + B.swing;
      p.slashDir = p.slashDir === 1 ? -1 : 1;
      var m = Math.sqrt(sx * sx + sy * sy) / n;
      FX.slash(p, Math.atan2(sy, sx), m < 0.4 ? Math.PI * 2 : B.span, p.r + B.reach, p.slashDir, B.c);
    }
  },

  shoot: function (p, ang) {
    var angles = [{ a: ang, k: 1 }];
    if (p.st.arcs >= 1) angles.push({ a: ang + Math.PI, k: CFG.aim.arcDamage });
    if (p.st.arcs >= 2) {
      angles.push({ a: ang + Math.PI / 2, k: CFG.aim.arcDamage });
      angles.push({ a: ang - Math.PI / 2, k: CFG.aim.arcDamage });
    }

    var count = p.gun.count + p.st.count;
    var fan = (p.gun.spread + p.st.spread) * Math.min(1, (count - 1) / 3);
    var frag = -1;
    if (p.st.splash > 0 && ++p.fragN >= CFG.frag.every) { p.fragN = 0; frag = count >> 1; }
    var g = p.gun.id, dbl = g === 'pistol' && p.evo.pistol, n = p.evo[g] ? ++p.gunN : 0;
    var thru = dbl && n % 4 === 0;
    for (var a = 0; a < angles.length; a++) {
      for (var i = 0; i < count; i++) {
        var off = count < 3 ? 0 : (i / (count - 1) - 0.5) * fan * 2;
        var side = count === 2 ? (i ? 5 : -5) : 0;
        var ba = angles[a].a + off + U.rand(-0.02, 0.02); this.trl = count * angles.length <= 6 ? 1 : i === count >> 1 ? count : 0;
        if (dbl && a === 0) {
          var b1 = this.bullet(p, ba, angles[a].k, side - 6, a === 0 && i === frag);
          var b2 = this.bullet(p, ba, angles[a].k, side + 6, false);
          if (thru) { b1.pierce = b2.pierce = 99; b1.r = b2.r = p.gun.size + 1.5; }
        } else this.bullet(p, ba, angles[a].k, side, a === 0 && i === frag);
      }
    }
    if (g === 'scatter' && p.evo.scatter && n % 3 === 0) {
      for (var q = 0, wn = this.SK.whirl.n; q < wn; q++) this.bullet(p, ang + q / wn * Math.PI * 2 + 0.1, 1, 0, false);
    }
    this.trl = 1; FX.spray(p.x + Math.cos(ang) * 18, p.y + Math.sin(ang) * 18, ang, 3, this.flashCol(p), 160);
    Snd.play(p.gun.sfx, true);
  },

  flashCol: function (p) {
    var ti = Cos.cur('tints');
    if (ti.id === Cos.base.tints) return '#ffd27d';
    if (ti.hue) return 'hsl(' + Math.round(Cos.shotHue(Game.time, p.x, p.y) / 30) * 30 + ',100%,66%)';
    return ti.halo || ti.col;
  },

  bullet: function (p, ang, power, side, frag) {
    var crit = U.chance(p.st.crit);
    var dmg = p.gun.dmg * p.st.dmg * (crit ? 2 : 1) * (power === undefined ? 1 : power);
    if (p.buffs.rage > 0) dmg *= 1 + p.bf.rage; if (World.forest) dmg *= Forest.gunK(p, 0);
    var t = p.target;
    var close = t && !t.dead && U.dist2(p.x, p.y, t.x, t.y) < (p.r + t.r) * (p.r + t.r);
    var off = close ? 0 : 16;
    side = side || 0;
    var g = p.gun.id, ev = p.evo[g];
    var b = {
      dead: false, fresh: !!close,
      x: p.x + Math.cos(ang) * off - Math.sin(ang) * side, y: p.y + Math.sin(ang) * off + Math.cos(ang) * side,
      vx: Math.cos(ang) * p.gun.speed, vy: Math.sin(ang) * p.gun.speed,
      r: p.gun.size, dmg: dmg, crit: crit, c: CFG.col.ally,
      pierce: ev && g === 'rail' ? 999 : p.gun.pierce + p.st.pierce,
      splash: (p.gun.splash || 0) * p.st.radius,
      frag: frag ? (CFG.frag.r0 + CFG.frag.rPer * p.st.splash) * p.st.radius : 0,
      ricochet: p.st.ricochet + (ev && g === 'smg' ? 1 : 0), chain: p.st.chain,
      life: p.gun.range * p.st.range / p.gun.speed,
      hits: [],
      rail: null, cluster: ev && g === 'flak'
    };
    if (ev && g === 'rail' && this.trl) this.railAdd(b, dmg * this.SK.rail.k * this.trl, this.trl);
    if (p.tr && p.tr.squall && World.sea && !World.land(p.x, p.y, 0)) { b.vx *= Trophy.N.tail.k; b.vy *= Trophy.N.tail.k; }
    Game.bullets.push(b);
    return b;
  },

  updateBullets: function (dt) {
    var list = Game.bullets, near = [];
    for (var i = list.length - 1; i >= 0; i--) {
      var b = list[i];
      if (b.dead) { list.splice(i, 1); continue; }
      b.life -= dt;
      if (b.life <= 0) { list.splice(i, 1); continue; }
      var ox = b.x, oy = b.y;
      if (Bosses.winds.length) Bosses.windShot(b, dt);
      if (b.fresh) b.fresh = false;
      else { b.x += b.vx * dt; b.y += b.vy * dt; }
      if (b.rail) { b.rail.x2 = b.x; b.rail.y2 = b.y; }

      var st2 = (b.x - ox) * (b.x - ox) + (b.y - oy) * (b.y - oy);
      if (st2 > 196 ? World.segBlocked(ox, oy, b.x, b.y) : World.blocked(b.x, b.y)) {
        FX.spray(b.x, b.y, Math.atan2(-b.vy, -b.vx), 3, '#9ec7d6', 120);
        list.splice(i, 1);
        continue;
      }
      if (World.forest && Forest.blt(b, ox, oy)) { list.splice(i, 1); continue; }
      var cr = World.crates, hitCrate = false;
      for (var q = 0; q < cr.length; q++) {
        if (cr[q].dead) continue;
        if (cr[q].safe > Game.time) continue;
        var rc = cr[q].r + b.r;
        if (U.dist2(b.x, b.y, cr[q].x, cr[q].y) < rc * rc) {
          World.hitCrate(cr[q], b.dmg);
          hitCrate = true;
          break;
        }
      }
      if (hitCrate) { list.splice(i, 1); continue; }
      if (Enemies.locks.length && Enemies.ropeBlock(b.x - b.vx * dt, b.y - b.vy * dt, b.x, b.y)) {
        Enemies.ropeHit(Math.atan2(-b.vy, -b.vx));
        list.splice(i, 1);
        continue;
      }

      Game.grid.query(b.x, b.y, b.r + 30, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j];
        if (e.dead || e.hid || b.hits.indexOf(e) >= 0) continue;
        var rr = e.r + b.r;
        if (U.dist2(b.x, b.y, e.x, e.y) > rr * rr) continue;

        b.hits.push(e);
        var ex = e.x, ey = e.y;
        if (World.sea || World.forest) { Enemies.damage(e, b.dmg, b.crit, b.x, b.y, 0); e.hitT = Enemies.HIT.t; }
        else Enemies.damage(e, b.dmg, b.crit, b.x, b.y, 12);

        if (b.splash > 0) this.blast(ex, ey, b.splash, b.dmg * 0.6);
        if (b.cluster) this.cluster(ex, ey, b.dmg);
        if (b.frag > 0) { this.blast(ex, ey, b.frag, b.dmg * CFG.frag.dmg); b.frag = 0; }
        if (b.chain > 0) this.arc(ex, ey, b.chain, b.dmg * this.SK.chain.k * Game.player.st.tech, b.hits);

        var next = b.ricochet > 0 ? Game.nearestEnemy(b.x, b.y, 260, b.hits) : null;
        if (next) {
          b.ricochet--;
          var a = U.angleTo(b.x, b.y, next.x, next.y);
          var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
          b.vx = Math.cos(a) * sp;
          b.vy = Math.sin(a) * sp;
          b.life = Math.max(b.life, 0.5);
          if (b.rail) {
            var rd = b.rail.dmg, rw = b.rail.w;
            b.rail.x2 = b.x; b.rail.y2 = b.y; b.rail = null;
            if (Game.rails.length < this.SK.rail.rico) this.railAdd(b, rd, rw);
          }
        } else if (b.pierce > 0 && !(e.kon && e.kon.sh)) {
          b.pierce--;
        } else {
          b.dead = true;
        }
        if (b.dead) break;
      }
      if (b.dead) list.splice(i, 1);
    }
  },

  blast: function (x, y, radius, dmg) {
    if (FX.pop(x, y, radius)) {
      FX.ring(x, y, radius * 0.2, radius * 0.75, '#ffb35c', 0.25, 2, true);
      FX.burst(x, y, 3, '#f0a24a', 180, 0.3, 2.5);
    }
    Snd.play('splash');
    var near = [];
    Game.grid.query(x, y, radius, near);
    for (var i = 0; i < near.length; i++) {
      var e = near[i];
      if (e.dead) continue;
      if (U.dist2(x, y, e.x, e.y) < radius * radius) Enemies.damage(e, dmg, false, x, y, 20);
    }
    World.damageArea(x, y, radius, dmg);
    if (Bosses.oils.length) Bosses.oilBlast(x, y, radius);
  },

  arc: function (x, y, jumps, dmg, skip) {
    var from = { x: x, y: y };
    var nl = World.sea ? Spells.lv(Game.player, 'chain') : 0, net = nl >= 2 && Spells.netOk();
    Forest.aa = World.forest ? 1 : 0;
    for (var n = 0; n < jumps; n++) {
      var e = Game.nearestEnemy(from.x, from.y, 170, skip);
      if (!e) break;
      FX.bolt(from.x, from.y, e.x, e.y, CFG.col.tech);
      if (net) Spells.netAdd(from.x, from.y, e.x, e.y, nl);
      Enemies.damage(e, dmg, false, from.x, from.y, 0);
      skip.push(e);
      from = { x: e.x, y: e.y };
    }
    Forest.aa = 0;
  },

  storm: function (p) {
    var list = Game.enemies, R2 = 560 * 560, best = [], keys = [], i, j, e;
    Forest.aa = World.forest ? 1 : 0;
    for (i = 0; i < list.length; i++) {
      e = list[i];
      if (e.dead || e.zz || e.inv || Forest.hyNo(e)) continue;
      var d2 = U.dist2(p.x, p.y, e.x, e.y);
      if (d2 > R2) continue;
      var key = (e.boss ? 0 : (e.elite ? 1 : 2)) * 1e7 + d2;
      if (best.length < 6) { best.push(e); keys.push(key); j = best.length - 1; }
      else if (key < keys[5]) { best[5] = e; keys[5] = key; j = 5; }
      else continue;
      while (j > 0 && keys[j - 1] > keys[j]) {
        var tk = keys[j]; keys[j] = keys[j - 1]; keys[j - 1] = tk;
        var te = best[j]; best[j] = best[j - 1]; best[j - 1] = te;
        j--;
      }
    }
    if (!best.length) { Forest.aa = 0; return; }
    var dmg = this.SK.storm.dmg(p.st.chain) * p.st.dmg * p.st.tech, near = [];
    for (i = 0; i < best.length; i++) {
      e = best[i];
      var x = e.x, y = e.y;
      FX.strike(x, y);
      Enemies.damage(e, dmg, false, x, y, 0);
      Game.grid.query(x, y, 50, near);
      for (j = 0; j < near.length; j++) {
        var n = near[j];
        if (n === e || n.dead || n.zz) continue;
        if (U.dist2(x, y, n.x, n.y) < 50 * 50) Enemies.damage(n, dmg * 0.5, false, x, y, 10);
      }
      World.damageArea(x, y, 50, dmg * 0.5);
    }
    Forest.aa = 0;
    FX.shake(3);
    Snd.play('splash');
  },

  spores: function (p) {
    var list = Game.enemies, n = list.length, step = Math.max(1, Math.floor(n / 48)), near = [];
    var best = null, bn = -1, tried = 0;
    for (var i = (Math.random() * step) | 0; i < n && tried < 16; i += step) {
      var e = list[i];
      if (e.dead || e.zz || U.dist2(p.x, p.y, e.x, e.y) > 520 * 520 || Forest.hyNo(e)) continue;
      tried++;
      Game.grid.query(e.x, e.y, 90, near);
      if (near.length > bn) { bn = near.length; best = e; }
    }
    if (!best) { p.sporeCd = 1; return; }
    Game.spawnCloud(best.x, best.y, this.SK.spore.r(p.st.spore) * p.st.radius, this.SK.spore.dmg(p.st.spore) * p.st.dmg, this.SK.spore.life, false);
  },

  epiGens: 7,
  epidemic: function (e) {
    var p = Game.player, cl = Game.clouds;
    if (!p.evo.spore || !p.st.spore || cl.length >= 14) return;
    if (U.dist2(p.x, p.y, e.x, e.y) > 640 * 640) return;
    var par = null;
    for (var i = 0; i < cl.length; i++) {
      var d2 = U.dist2(e.x, e.y, cl[i].x, cl[i].y), r = cl[i].r;
      if (d2 < r * r * 0.36) return;
      if (d2 < r * r && (!par || cl[i].gen < par.gen)) par = cl[i];
    }
    var g = par ? (par.gen || 0) + 1 : 0;
    if (!par || g >= this.epiGens) return;
    Game.spawnCloud(e.x, e.y, par.r * 0.5, par.dmg * 0.5, 4.5, true, g);
  },

  web: function (p, dt) {
    var ts = p.tethers, R = this.SK.tether.R(p.st.tether), i, e;
    for (i = ts.length - 1; i >= 0; i--) {
      e = ts[i];
      if (e.dead || e.zz || e.inv || U.dist2(p.x, p.y, e.x, e.y) > R * R * 1.3 || World.segBlocked(p.x, p.y, e.x, e.y)) {
        ts.splice(i, 1);
        if (e.dead) {
          var nx = Game.nearestEnemy(e.x, e.y, R, ts);
          if (nx && U.dist2(p.x, p.y, nx.x, nx.y) < R * R && !World.segBlocked(p.x, p.y, nx.x, nx.y)) { ts.push(nx); FX.bolt(e.x, e.y, nx.x, nx.y, CFG.col.tech); }
        }
      }
    }
    while (ts.length < this.SK.tether.n) {
      e = this.seeTarget(p.x, p.y, R, 4, ts);
      if (!e) break;
      ts.push(e);
    }
    var dmg = this.SK.tether.dps(p.st.tether) * p.st.dmg * p.st.tech * dt;
    for (i = 0; i < ts.length; i++) {
      ts[i].slowT = 0.3;
      Enemies.damage(ts[i], dmg, false, p.x, p.y, 0);
    }
    p.tetherTarget = ts[0] || null;
  },

  exhaust: function (p, dt) {
    var tr = p.trail;
    while (tr.length && tr[0].t <= Game.time - this.SK.burn.trail) tr.shift();
    if ((p.trailT -= dt) > 0) return;
    var last = tr[tr.length - 1];
    if (!last || U.dist2(last.x, last.y, p.x, p.y) > 400) { tr.push({ x: p.x, y: p.y, t: Game.time }); p.trailT = 0.1; }
  },

  burnTrail: function (p) {
    var tr = p.trail, seen = this._seen || (this._seen = []), near = this._near || (this._near = []);
    var dmg = this.SK.burn.dmg(p.st.burn) * p.st.dmg * p.st.tech, R = 34;
    seen.length = 0;
    for (var i = 0; i < tr.length; i++) {
      Game.grid.query(tr[i].x, tr[i].y, R, near);
      for (var j = 0; j < near.length; j++) {
        var e = near[j];
        if (e.dead || e.zz || seen.indexOf(e) >= 0) continue;
        if (U.dist2(tr[i].x, tr[i].y, e.x, e.y) < (R + e.r) * (R + e.r)) {
          seen.push(e);
          e.burnAt = Game.time;
          Enemies.damage(e, dmg, false, tr[i].x, tr[i].y, 0);
        }
      }
    }
  },

  cluster: function (x, y, dmg) {
    var list = Game.bomblets;
    for (var i = 0, C = this.SK.cluster; i < C.n && list.length < 18; i++) {
      var a = Math.random() * 6.28, sp = U.rand(150, 230);
      list.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0.35, max: 0.35, dmg: dmg * C.k });
    }
  },

  railAdd: function (b, dmg, w) {
    var R = this.SK.rail, L = Game.rails;
    if (L.length >= R.cap) L.shift();
    L.push(b.rail = { x1: b.x, y1: b.y, x2: b.x, y2: b.y, life: R.life, tick: 0.1, dmg: dmg, w: w || 1 });
  },
  railA: function (L) { return U.clamp(L.life / this.SK.rail.life, 0, 1) * (Game.railK || 1); },

  updateEvo: function (dt) {
    var i, j, list = Game.rails, en = Game.enemies, RF = this.SK.rail, W = 0;
    for (i = 0; i < list.length; i++) W += list[i].w;
    var rk = W > RF.full ? Math.pow(RF.full / W, RF.fk) : 1, vk = Game.railK || 1, v1 = list.length > RF.full ? Math.sqrt(RF.full / list.length) : 1;
    Game.railK = Math.abs(v1 - vk) < 0.02 ? v1 : vk + (v1 - vk) * Math.min(1, dt * 4);
    for (i = list.length - 1; i >= 0; i--) {
      var L = list[i];
      if ((L.life -= dt) <= 0) { list.splice(i, 1); continue; }
      if ((L.tick -= dt) > 0) continue;
      L.tick = this.SK.rail.tick;
      var dx = L.x2 - L.x1, dy = L.y2 - L.y1, len2 = dx * dx + dy * dy || 1;
      for (j = 0; j < en.length; j++) {
        var e = en[j];
        if (e.dead || e.zz) continue;
        var k = U.clamp(((e.x - L.x1) * dx + (e.y - L.y1) * dy) / len2, 0, 1);
        var qx = L.x1 + dx * k - e.x, qy = L.y1 + dy * k - e.y, rr = e.r + 12;
        if (qx * qx + qy * qy < rr * rr) { e.burnAt = Game.time; Enemies.damage(e, L.dmg * rk, false, e.x, e.y, 0, true); }
      }
    }
    var bl = Game.bomblets, rad = this.SK.cluster.r * Game.player.st.radius;
    for (i = bl.length - 1; i >= 0; i--) {
      var b = bl[i];
      b.x += b.vx * dt; b.y += b.vy * dt;
      if ((b.t -= dt) > 0) continue;
      bl.splice(i, 1);
      this.blast(b.x, b.y, rad, b.dmg);
    }
  },

  _tsk: [],
  seeTarget: function (x, y, R, n, skip0) {
    var skip = this._tsk, k;
    skip.length = 0;
    if (skip0) for (k = 0; k < skip0.length; k++) skip.push(skip0[k]);
    for (k = 0; k < n; k++) {
      var e = Game.nearestEnemy(x, y, R, skip);
      if (!e) return null;
      if (!World.segBlocked(x, y, e.x, e.y)) return e;
      skip.push(e);
    }
    return null;
  },
  turretTarget: function (t) {
    if (World.forest) { Forest.aa = 1; var ta = this.seeTarget(t.x, t.y, 420, 4); Forest.aa = 0; return ta; }
    return this.seeTarget(t.x, t.y, 420, 4);
  },

  updateTurrets: function (dt) {
    var p = Game.player, D = Spells.N.drone, L = Spells.droneL(p);
    if (World.sea && Game.turrets.length) Spells.stepDrones(p, dt);
    if (L >= D.wallL && Game.turrets.length > 1) Spells.stepWalls(dt);
    else if (Spells.walls.length) Spells.walls.length = 0;
    for (var i = Game.turrets.length - 1; i >= 0; i--) {
      var t = Game.turrets[i];
      if (!t.boat) t.life -= dt;
      if (t.life <= 0) {
        FX.burst(t.x, t.y, 8, CFG.col.tech, 140, 0.4, 3);
        Game.turrets.splice(i, 1);
        continue;
      }
      t.cd -= dt;
      if ((t.look = (t.look || 0) - dt) <= 0 || (t.tg && (t.tg.dead || t.tg.zz))) { t.look = 0.15; t.tg = this.turretTarget(t); }
      var e = t.tg;
      if (!e) continue;
      t.ang = U.angleTo(t.x, t.y, e.x, e.y);
      if (t.cd <= 0) {
        var rk = t.rk, sp = rk ? 430 : 560, fast = L >= D.fastL ? D.cdFast / D.cd : 1;
        t.cd = (rk ? 0.7 : D.cd) * fast;
        var fan = L >= D.fanL && ++t.n % D.fanEvery === 0 ? D.fanN : 1;
        if (e.air) { Forest.pew(t.x, t.y, t.ang, (rk ? D.rk : D.dmg) * p.st.dmg * p.st.tech * fan * 0.5, false, e, 30); Snd.play('shot', true); continue; }
        for (var fi = 0; fi < fan; fi++) {
          var fa = t.ang + (fi - (fan - 1) / 2) * D.fanA;
          Game.bullets.push({
            dead: false, fresh: false,
            x: t.x, y: t.y,
            vx: Math.cos(fa) * sp, vy: Math.sin(fa) * sp,
            r: rk ? 5 : 3.5, dmg: (rk ? D.rk : D.dmg) * p.st.dmg * p.st.tech, crit: false, c: CFG.col.tech,
            pierce: !rk && L >= D.pierceL ? 1 : 0, splash: rk ? D.rkR * p.st.radius : 0, frag: 0, ricochet: 0, chain: 0,
            life: rk ? 1.05 : 0.8, hits: [],
            rail: null, cluster: false
          });
        }
        Snd.play('shot', true);
      }
    }
  },

  draw: function (ctx, p) {
    if (p.gulp || Forest.eye) return;
    var sk = Content.skin(p.skin);

    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = sk.trail;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.st.pickup, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    if (p.st.frost > 0) {
      var fr = this.SK.frost.r(p.st.frost) * p.st.radius;
      GlowCache.draw(ctx, 'rgba(110,200,255,.10)', p.x, p.y, fr, 1);
    }

    if (p.st.burn > 0 && !World.sea) {
      var brr = this.SK.burn.r(p.st.burn) * p.st.radius;
      GlowCache.draw(ctx, 'rgba(255,122,92,.10)', p.x, p.y, brr, 1);
      ctx.strokeStyle = 'rgba(255,122,92,.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, brr, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (p.st.nova > 0 && !p.evo.nova) {
      var nr2 = this.SK.nova.r(p.st.nova) * p.st.radius;
      var k = U.clamp(1 - p.novaCd / 6, 0, 1);
      GlowCache.draw(ctx, 'rgba(255,210,125,.13)', p.x, p.y, nr2, 0.25 + k * 0.75);
      ctx.strokeStyle = 'rgba(255,210,125,' + (0.2 + k * 0.5).toFixed(2) + ')';
      ctx.lineWidth = 1 + k * 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, nr2, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (var tq = 0; tq < p.trail.length; tq++) {
      var tp = p.trail[tq], ta = U.clamp(1 - (Game.time - tp.t) / 3, 0, 1);
      GlowCache.draw(ctx, 'rgba(255,122,92,.35)', tp.x, tp.y, 30, ta);
    }

    var au = Cos.cur('auras');
    if (au.col && p.alive) this.drawAura(ctx, p, au, Math.min(p.st.pickup, p.r * 2.6));

    GlowCache.draw(ctx, 'rgba(255,210,125,.22)', p.x, p.y, p.r * 3.2, 1);
    ctx.strokeStyle = 'rgba(255,255,255,.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 6, 0, Math.PI * 2);
    ctx.stroke();

    if (p.inv > 0 && Math.floor(p.inv * 20) % 2 === 0) ctx.globalAlpha = 0.45;
    Content.drawChar(ctx, p.x, p.y, p.r, p.char.id, p.skin, p.ang, p.dashT > 0);
    Content.drawKit(ctx, p.x, p.y, p.r, p.ang, p.skills, p.evo, p.gun.id);
    if (window.Models && Models.xmas()) {
      var hr = p.r * 0.42, hx = p.x - p.r * 0.1, hy = p.y - p.r * 0.15;
      ctx.fillStyle = '#d22f27';
      ctx.beginPath(); ctx.moveTo(hx - hr, hy); ctx.lineTo(hx + hr, hy); ctx.lineTo(hx - hr * 0.9, hy - hr * 1.9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4f1ea';
      ctx.fillRect(hx - hr * 1.1, hy - hr * 0.15, hr * 2.2, hr * 0.38);
      ctx.beginPath(); ctx.arc(hx - hr * 0.9, hy - hr * 1.9, hr * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    var tl = p.evo.tether ? p.tethers : (p.tetherTarget ? [p.tetherTarget] : null);
    if (tl && tl.length) {
      ctx.save();
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = CFG.col.tech;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (var ti = 0; ti < tl.length; ti++) {
        if (tl[ti].dead) continue;
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(tl[ti].x, tl[ti].y);
      }
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    if (p.st.orbit > 0) {
      var mill = p.millK > 0, oc = mill ? '#f2c46a' : CFG.col.tech, bs = mill ? 8 : 6;
      for (var k = 0; k < p.st.orbit; k++) {
        var a = p.orbA + k / p.st.orbit * Math.PI * 2;
        var ox = p.x + Math.cos(a) * p.orbR, oy = p.y + Math.sin(a) * p.orbR;
        var pu = 1 + 0.14 * Math.sin(Game.time * 11 + k * 1.7);
        GlowCache.draw(ctx, mill ? 'rgba(242,196,106,.55)' : CFG.col.techGlow, ox, oy, (mill ? 24 : 18) * pu, 1);
        ctx.strokeStyle = oc; ctx.lineCap = 'round'; ctx.globalAlpha = 0.45; ctx.lineWidth = bs * 1.3;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.orbR, a - 0.4, a); ctx.stroke();
        ctx.globalAlpha = 1; ctx.lineCap = 'butt';
        ctx.fillStyle = oc;
        ctx.beginPath(); ctx.arc(ox, oy, bs * pu, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f4ecff';
        ctx.beginPath(); ctx.arc(ox, oy, bs * pu * 0.55, 0, Math.PI * 2); ctx.fill();
      }
    }
  },

  drawAura: function (ctx, p, au, aR) {
    var tr = ctx.getTransform ? ctx.getTransform() : null, sc = tr ? Math.max(0.25, Math.sqrt(tr.a * tr.a + tr.b * tr.b)) : 1;
    var half = aR * 1.12 + 6, W = Math.ceil(half * 2 * sc);
    var c = this.auraCv || (this.auraCv = document.createElement('canvas'));
    if (c.width !== W) { c.width = c.height = W; }
    var g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, W);
    g.setTransform(sc, 0, 0, sc, W / 2, W / 2);
    Cos.aura(g, 0, 0, aR, au, Game.time);
    ctx.globalAlpha = 0.5;
    ctx.drawImage(c, p.x - half, p.y - half, half * 2, half * 2);
    ctx.globalAlpha = 1;
  },

  drawTurrets: function (ctx) {
    var W = Spells.walls, T = Game.turrets;
    if (W.length) {
      ctx.strokeStyle = CFG.col.tech; ctx.lineWidth = 2;
      for (var wi = 0; wi < W.length; wi++) {
        var w = W[wi], nx = -(w.y1 - w.y0), ny = w.x1 - w.x0, nl = Math.hypot(nx, ny) || 1;
        nx *= 5 / nl; ny *= 5 / nl;
        ctx.globalAlpha = 0.55 + 0.2 * Math.sin(Game.time * 7 + wi);
        ctx.beginPath();
        ctx.moveTo(w.x0 + nx, w.y0 + ny); ctx.lineTo(w.x1 + nx, w.y1 + ny);
        ctx.moveTo(w.x0 - nx, w.y0 - ny); ctx.lineTo(w.x1 - nx, w.y1 - ny);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    for (var i = 0; i < T.length; i++) {
      var t = T[i];
      ctx.save();
      ctx.translate(t.x, t.y); if (World.forest) Forest.raft2(ctx, t);
      if (t.boat) {
        ctx.rotate(t.hd);
        var sp2 = Math.hypot(t.vx, t.vy);
        if (sp2 > 30) {
          ctx.globalAlpha = Math.min(0.6, sp2 / 300);
          ctx.fillStyle = '#e8fbff';
          ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-30, -11); ctx.lineTo(-30, 11); ctx.lineTo(-12, 6); ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = '#2a2140'; ctx.strokeStyle = CFG.col.tech; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(16, 0); ctx.lineTo(6, -8); ctx.lineTo(-12, -8); ctx.lineTo(-14, 0); ctx.lineTo(-12, 8); ctx.lineTo(6, 8);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.rotate(t.ang - t.hd);
        ctx.fillStyle = CFG.col.tech;
        ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(3, -2, 12, 4);
        ctx.restore();
        continue;
      }
      ctx.globalAlpha = t.life < 3 ? (0.35 + 0.65 * Math.abs(Math.sin(t.life * 8))) : 1;
      ctx.fillStyle = '#2a2140';
      ctx.strokeStyle = CFG.col.tech;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.rotate(t.ang);
      ctx.fillStyle = CFG.col.tech;
      ctx.fillRect(4, -2.5, 14, 5);
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  },

  drawBullets: function (ctx) {
    var list = Game.bullets;
    var i, rl = Game.rails;
    ctx.lineWidth = 6;
    for (i = 0; i < rl.length; i++) {
      ctx.globalAlpha = this.railA(rl[i]) * 0.7;
      ctx.strokeStyle = '#ff9a4a';
      ctx.beginPath();
      ctx.moveTo(rl[i].x1, rl[i].y1);
      ctx.lineTo(rl[i].x2, rl[i].y2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffb35c';
    for (i = 0; i < Game.bomblets.length; i++) {
      ctx.beginPath();
      ctx.arc(Game.bomblets[i].x, Game.bomblets[i].y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    var glow = list.length < 90 && !Save.data.set.low;
    var tint = Cos.cur('tints'), shape = Cos.cur('shapes').id, tail = Cos.cur('tails').id;
    var own = tint.id === Cos.base.tints ? null : tint.col, t = Game.time;
    var H = tint.hue ? this.hueCols() : null;
    var bolt = shape === Cos.base.shapes, tailOn = tail !== Cos.base.tails && glow;
    var j, ux = 1, uy = 0;
    for (i = 0; i < list.length; i++) {
      var b = list[i];
      var isTech = b.c === CFG.col.tech;
      var col = isTech || !own ? (b.c || CFG.col.ally) : (H ? H[Math.round(Cos.shotHue(t, b.x, b.y) / 15)] : own);
      if (b.ten) {
        var ta = Math.atan2(b.vy, b.vx), tc = Math.cos(ta) * b.r, ts = Math.sin(ta) * b.r;
        if (glow) GlowCache.draw(ctx, b.ten, b.x, b.y, b.r * 3, 0.4);
        ctx.lineCap = 'round'; ctx.strokeStyle = b.ten;
        ctx.globalAlpha = 0.45; ctx.lineWidth = b.r * 1.1; ctx.beginPath(); ctx.moveTo(b.x - tc * 7, b.y - ts * 7); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.globalAlpha = 1; ctx.lineWidth = b.r * 1.7; ctx.beginPath(); ctx.moveTo(b.x - tc * 1.8, b.y - ts * 1.8); ctx.lineTo(b.x + tc * 2, b.y + ts * 2); ctx.stroke();
        ctx.lineCap = 'butt';
        continue;
      }
      if (glow) {
        if (isTech || !own) GlowCache.draw(ctx, isTech ? CFG.col.techGlow : CFG.col.allyGlow, b.x, b.y, b.r * 3, 1);
        else GlowCache.draw(ctx, tint.halo || col, b.x, b.y, b.r * 3, tint.halo ? 0.7 : 0.45);
      }
      if (!bolt || tailOn) {
        var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1;
        ux = b.vx / sp; uy = b.vy / sp;
      }
      if (tailOn) {
        if (tail === 'comet') {
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(b.x - uy * b.r * 0.8, b.y + ux * b.r * 0.8);
          ctx.lineTo(b.x - ux * b.r * 8, b.y - uy * b.r * 8);
          ctx.lineTo(b.x + uy * b.r * 0.8, b.y - ux * b.r * 0.8);
          ctx.fill();
        } else {
          for (j = 0; j < 2; j++) {
            var ph = t * 4 + j * 0.5 + b.vx * 0.0137 + b.vy * 0.0091, age = ph - Math.floor(ph);
            var d = b.r * (1.5 + age * 7), side = j ? 1 : -1, qx = b.x - ux * d, qy = b.y - uy * d, qs;
            ctx.globalAlpha = 1 - age;
            if (tail === 'smoke') {
              ctx.globalAlpha = 0.45 * (1 - age);
              ctx.fillStyle = '#b9b3aa';
              ctx.beginPath();
              ctx.arc(qx, qy, b.r * (0.6 + age), 0, Math.PI * 2);
              ctx.fill();
            } else if (tail === 'sparks') {
              ctx.fillStyle = age < 0.4 ? '#fff3c4' : '#ffb347';
              ctx.fillRect(qx - uy * side * b.r * 3 * age - 1, qy + ux * side * b.r * 3 * age - 1, 2, 2);
            } else if (tail === 'ash') {
              ctx.fillStyle = age < 0.35 ? '#ffd27a' : (age < 0.7 ? '#ff7a2e' : '#9a3118');
              ctx.fillRect(qx - 1.2, qy - age * age * b.r * 3 - 1.2, 2.4, 2.4);
            } else {
              qs = 1 + 1.6 * Math.abs(Math.sin(t * 9 + j * 2.4 + b.vx));
              ctx.fillStyle = j ? '#ffffff' : '#bcd4ff';
              ctx.fillRect(qx - uy * side * b.r - qs / 2, qy + ux * side * b.r - qs / 2, qs, qs);
            }
          }
        }
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = b.crit ? '#fff2cc' : col;
      if (bolt) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      } else this.shotPath(ctx, shape, b.x, b.y, ux, uy, b.r, t);
    }
  },

  hueCols: function () {
    if (!this._hues) {
      this._hues = [];
      for (var i = 0; i <= 24; i++) this._hues.push('hsl(' + i * 15 + ',100%,66%)');
    }
    return this._hues;
  },

  shotPath: function (ctx, id, x, y, ux, uy, r, t) {
    var nx = -uy * r, ny = ux * r, fx = ux * r, fy = uy * r, i, a, k;
    ctx.beginPath();
    if (id === 'sting') {
      ctx.moveTo(x + fx * 2.8, y + fy * 2.8);
      ctx.lineTo(x - fx * 1.6 + nx * 0.45, y - fy * 1.6 + ny * 0.45);
      ctx.lineTo(x - fx * 2.3, y - fy * 2.3);
      ctx.lineTo(x - fx * 1.6 - nx * 0.45, y - fy * 1.6 - ny * 0.45);
    } else if (id === 'shard') {
      ctx.moveTo(x + fx * 2, y + fy * 2);
      ctx.lineTo(x + nx, y + ny);
      ctx.lineTo(x - fx * 2, y - fy * 2);
      ctx.lineTo(x - nx, y - ny);
    } else if (id === 'fang') {
      ctx.moveTo(x + fx * 1.9, y + fy * 1.9);
      ctx.lineTo(x - fx * 1.4 + nx * 1.3, y - fy * 1.4 + ny * 1.3);
      ctx.lineTo(x - fx * 0.6, y - fy * 0.6);
      ctx.lineTo(x - fx * 1.4 - nx * 1.3, y - fy * 1.4 - ny * 1.3);
    } else if (id === 'star') {
      for (i = 0; i < 8; i++) {
        a = t * 5 + i * Math.PI / 4; k = i % 2 ? r * 0.55 : r * 2;
        if (i) ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); else ctx.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
      }
    } else if (id === 'tear') {
      a = Math.atan2(uy, ux);
      ctx.arc(x + fx * 0.6, y + fy * 0.6, r * 1.1, a - Math.PI / 2, a + Math.PI / 2);
      ctx.lineTo(x - fx * 2.8, y - fy * 2.8);
    } else {
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill();
    if (id === 'tear') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x + fx * 0.7, y + fy * 0.7, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};
